package app.soz

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.provider.OpenableColumns
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.OutputStream
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger
import kotlin.concurrent.thread

/** Расшифровка записей: сначала быстрый проход по мере загрузки, потом точные движки уточняют по кускам. */
object Engine {
    private val fast = Executors.newSingleThreadExecutor { Thread(it, "fast") }
    private val slow = Executors.newSingleThreadExecutor { Thread(it, "exact").apply { priority = Thread.NORM_PRIORITY - 1 } }
    /** Номер работы над записью: растёт при остановке, и всё начатое раньше само заканчивается */
    private val ver = ConcurrentHashMap<String, Int>()
    private val waiting = AtomicInteger()
    val busy get() = waiting.get() > 0
    private fun newId() = java.lang.Long.toString(System.currentTimeMillis(), 36) + "%02d".format((0..99).random())

    fun open(uri: Uri): String {
        val r = App.ctx.contentResolver; val id = newId()
        Repo.add(Note(id, System.currentTimeMillis(), "", "file", "$id.a", mode = App.lang))
        val g = Growing(File(Repo.dir, "$id.a"))
        // Всё, что зависит от чужого приложения, в стороне от экрана: оно может отвечать долго
        thread(name = "copy") {
            var name = ""; var type = ""
            runCatching { type = r.getType(uri) ?: "" }
            runCatching { r.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) name = it.getString(0) ?: "" } }
            if (name.startsWith("PTT") || name.startsWith("AUD-") || name.endsWith(".opus") || "ogg" in type) Repo.edit(id) { it.copy(name = name, kind = "voice") } else Repo.edit(id) { it.copy(name = name) }
            val s = try { r.openInputStream(uri) } catch (e: Exception) { null }
            if (s == null) g.lose(NoAudio("Файл не открылся. Поделись им ещё раз.")) else g.fill(s)
        }
        submit(id, g)
        return id
    }

    fun again(id: String, mode: String) {
        val n = Repo.get(id) ?: return
        halt(id)
        Repo.edit(id, true) { it.copy(mode = mode, st = St.LOAD, pieces = emptyList(), draft = "", err = "", p = 0f) }
        submit(id, Growing(Repo.audio(n)).ready())
    }

    /** Останавливает работу над записью */
    fun halt(id: String) { val n = Repo.get(id); if (n == null || n.busy) { ver.merge(id, 1, Int::plus); if (n?.st == St.WHISPER) Heavy.cancel() } }

    private inline fun job(ex: java.util.concurrent.ExecutorService, id: String, crossinline f: (alive: () -> Boolean) -> Unit) {
        waiting.incrementAndGet(); WorkService.poke(); val my = ver[id] ?: 0; val alive = { (ver[id] ?: 0) == my && Repo.get(id) != null }
        ex.execute {
            try { if (alive()) f(alive) } catch (e: Throwable) {
                val m = if (e is NoAudio || e is IllegalStateException) e.message!! else "Не получилось прочитать запись (${e.javaClass.simpleName})"
                if (alive()) { Repo.edit(id, true) { it.copy(st = St.ERROR, err = m) }; pcm(id).delete() }
            } finally { waiting.decrementAndGet(); WorkService.poke() }
        }
    }
    fun submit(id: String, g: Growing) = job(fast, id) { alive -> try { pass(id, g, alive) } finally { runCatching { g.close() } } }

    private fun pcm(id: String) = File(App.ctx.cacheDir, "$id.pcm")
    private fun put(o: OutputStream, x: FloatArray) { val b = ByteBuffer.allocate(x.size * 2).order(ByteOrder.LITTLE_ENDIAN); x.forEach { b.putShort((it * 32767).coerceIn(-32768f, 32767f).toInt().toShort()) }; o.write(b.array()) }
    /** Разобранный звук записи; если временного файла уже нет, разбирает заново */
    private fun sound(id: String): File { val f = pcm(id); if (!f.exists()) { val t = File(f.path + ".t"); t.outputStream().buffered(1 shl 16).use { o -> Growing(Repo.audio(Repo.get(id)!!)).ready().use { g -> Decoder.run(g, { true }, {}) { put(o, it) } } }; t.renameTo(f) }; return f }
    private fun cut(f: RandomAccessFile, a: Long, b: Long): FloatArray { val n = (minOf(b, f.length() / 2) - a).toInt(); if (n <= 0) return FloatArray(0); val x = ByteArray(n * 2); f.seek(a * 2); f.readFully(x); val s = ByteBuffer.wrap(x).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer(); return FloatArray(n) { s.get(it) / 32768f } }

    internal fun pieces(a: JSONArray, each: (Int, Piece) -> Unit) { for (k in 0 until a.length()) a.getJSONObject(k).run {
        val w = getJSONArray("ws"); each(getInt("i"), Piece(getLong("a"), getLong("b"), getString("lang"), getString("text"), done = getBoolean("done"), words = List(w.length()) { q -> w.getJSONArray(q).run { Word(getString(0), getInt(1), getInt(2), getDouble(3).toFloat()) } })) } }

    private fun pass(id: String, g: Growing, alive: () -> Boolean) {
        val note = Repo.get(id) ?: return
        App.engine(); Native.pin()
        val h = Native.fileNew(note.mode, if (Lex.soft) "" else Lex.lines(), Lex.BIAS); if (h == 0L) throw IllegalStateException(Native.error())
        val list = ArrayList<Piece>()
        var total = 0L; var len = 0L; var work = 0L
        fun apply(js: ByteArray) {
            if (!alive()) return
            pieces(JSONArray(String(js))) { i, x -> if (i < list.size) list[i] = x else list.add(x) }
            val copy = list.toList(); val ms = total / 16
            Repo.edit(id) { it.copy(pieces = copy, ms = maxOf(len, ms), st = if (g.done) St.FAST else St.LOAD, p = if (len > 0) (ms.toFloat() / len).coerceAtMost(1f) else 0f) }
        }
        try {
            pcm(id).outputStream().buffered(1 shl 16).use { o ->
                // Накапливаем по полсекунды: чаще экран не обновить, а работы меньше
                val buf = FloatArray(8000); var k = 0
                fun flush() { if (k == 0) return; val t = System.nanoTime(); val r = Native.filePush(h, buf, k); work += System.nanoTime() - t; k = 0; apply(r) }
                Decoder.run(g, alive, { len = it }) { x ->
                    put(o, x); total += x.size; var i = 0
                    while (i < x.size) { val m = minOf(x.size - i, buf.size - k); System.arraycopy(x, i, buf, k, m); k += m; i += m; if (k == buf.size) flush() }
                }
                flush()
            }
            if (alive()) { val t = System.nanoTime(); val r = Native.fileFinish(h); work += System.nanoTime() - t; len = total / 16; apply(r) }
        } finally { Native.fileFree(h) }
        if (!alive()) return
        App.speed("fast", work / 1e9, total / 16000.0)
        // Мягкий словарь для быстрого текста: только если точного движка не будет, и только куски, где есть сомнения
        if (Lex.soft && !Heavy.exact && Lex.all().isNotEmpty()) RandomAccessFile(pcm(id), "r").use { f -> val lex = Lex.lines(); for (i in list.indices) { if (!alive()) return; list[i] = softly(list[i], f, lex) } }
        val more = (list.isNotEmpty() || Heavy.exact) && (Heavy.exact || Heavy.second || Heavy.tips || App.split && Store.voices.have)
        Repo.edit(id, true) { it.copy(st = if (more) St.QUEUE else St.DONE, p = 0f, ms = total / 16, pieces = if (more) list.toList() else tidy(list)) }
        if (more) refine(id) else { pcm(id).delete(); Alerts.done(id) }
    }

    private fun softly(p: Piece, f: RandomAccessFile, lex: String): Piece {
        if (p.words.none { it.p < Lex.SURE }) return p
        val w = Lex.soft(p.words, Heard.pairs(JSONArray(String(Native.phrase(p.lang, cut(f, p.a, p.b), lex, Lex.SOFT))))); return if (w === p.words) p else p.with(w)
    }

    /** Последний штрих: пустое убрать, числа записать цифрами */
    private fun tidy(l: List<Piece>) = l.filter { it.text.isNotBlank() }.map { if (it.edited || it.words.isEmpty()) it else { val w = if (Fix.doNum) Num.fix(it.words, it.lang) else it.words; if (w === it.words) it else it.with(w) } }

    /** Точный движок слышит до 25 секунд за раз, поэтому собираем соседние куски почти до полного окна */
    private fun groups(l: List<Piece>, max: Int, fit: (Piece) -> Boolean, same: Boolean): List<IntRange> {
        val o = ArrayList<IntRange>(); var i = 0
        while (i < l.size) {
            if (!fit(l[i])) { i++; continue }
            var k = i; while (k + 1 < l.size && fit(l[k + 1]) && (!same || l[k + 1].lang == l[i].lang) && l[k + 1].b - l[i].a <= max * 16000L && l[k + 1].a - l[k].b < 4 * 16000) k++
            o += i..k; i = k + 1
        }
        return o
    }

    /** Поиск речи в сильном шуме пропускает слова. Точный движок на шуме не выдумывает, поэтому даём ему и промежутки, если там не тишина. */
    private fun gaps(l: List<Piece>, f: RandomAccessFile): List<Piece> {
        val n = f.length() / 2; fun loud(a: Long, b: Long): Double { var e = 0.0; var c = 0L; var x = a; while (x < b) { val s = cut(f, x, minOf(b, x + 160000)); if (s.isEmpty()) break; for (v in s) e += v * v; c += s.size; x += s.size }; return if (c == 0L) 0.0 else kotlin.math.sqrt(e / c) }
        val voice = l.map { loud(it.a, it.b) }.filter { it > 0 }.sorted().let { if (it.isEmpty()) 0.0 else it[it.size / 2] }; val o = ArrayList<Piece>(); var at = 0L
        fun add(a: Long, b: Long) { if (b - a < 6400 || loud(a, b) < maxOf(voice * .12, .0008)) return; var x = a; while (x < b) { val e = if (b - x < 24 * 16000) b else x + 20 * 16000; o += Piece(x, e, l.firstOrNull()?.lang ?: App.lastLang, "", done = false); x = e } }
        l.forEach { add(at, it.a); o += it; at = maxOf(at, it.b) }; add(at, n); return o
    }

    /** Слова раскладываем по кускам, которым они принадлежат по времени */
    private fun lay(old: List<Piece>, w: List<Word>, eng: Char, mode: String): List<Piece> {
        val m = Array(old.size) { ArrayList<Word>() }
        w.forEach { x -> val mid = (x.a + x.b) * 8L; m[old.indices.minByOrNull { maxOf(old[it].a - mid, mid - old[it].b, 0L) }!!] += x }
        return old.mapIndexed { i, p -> val t = m[i].joinToString(" ") { it.t }; p.copy(text = t, words = m[i], eng = eng, done = true, lang = if (mode == "auto") Txt.lang(t, p.lang) else p.lang) }
    }

    private fun refine(id: String) = job(slow, id) { alive ->
        try {
            val n = Repo.get(id) ?: return@job; Repo.edit(id) { it.copy(st = St.WHISPER, p = 0f) }
            val first = n.pieces; val steps = listOf(Heavy.exact, Heavy.second, Heavy.tips, App.split && Store.voices.have).count { it }; var step = 0
            RandomAccessFile(sound(id), "r").use { f ->
                if (Heavy.exact) { exact(id, f, first, n.mode, alive) { p -> Repo.edit(id) { it.copy(p = (step + p) / steps) } }; step++ }
                if (Heavy.second && alive()) { whisper(id, f, n.mode, alive) { p -> Repo.edit(id) { it.copy(p = (step + p) / steps) } }; step++ }
                if (Heavy.tips && alive()) { tips(id, alive) { p -> Repo.edit(id) { it.copy(p = (step + p) / steps) } }; step++ }
                if (App.split && Store.voices.have && alive()) runCatching { split(id, f) }
            }
        } finally {
            if (alive()) { Repo.edit(id, true) { it.copy(st = St.DONE, p = 0f, pieces = tidy(it.pieces)) }; Alerts.done(id); pcm(id).delete() }
            Heavy.rest { waiting.get() <= 1 }
        }
    }

    private fun exact(id: String, f: RandomAccessFile, before: List<Piece>, mode: String, alive: () -> Boolean, step: (Float) -> Unit) {
        val h = Heavy.giga() ?: return; var work = 0.0; var audio = 0.0; val first = gaps(before, f); if (first.size != before.size) Repo.edit(id) { it.copy(pieces = first) }; val gs = groups(first, 24, { true }, false); val lex = Lex.lines()
        for ((k, g) in gs.withIndex()) {
            if (!alive()) return
            val i = g.first; val j = g.last; val a = (first[i].a - 2400).coerceAtLeast(if (i > 0) first[i - 1].b else 0); val x = cut(f, a, first[j].b + 2400); if (x.size < 1600) continue
            val r = JSONObject(String(Exact.run(h, x, if (mode == "auto") "" else mode, lex, Lex.bias, Lex.soft, 4, 4))); if (r.getInt("code") != 0) continue
            work += r.getDouble("ms") / 1000; audio += x.size / 16000.0
            val was = (i..j).map { first[it] }; val old = was.flatMap { it.words }; var w = Heard.exact(r, (a / 16).toInt(), old)
            // Точный движок иногда замолкает посреди записи и теряет целую фразу. Слушаем это место отдельно, а если снова молчит, оставляем быстрый текст
            for (l in Heard.lost(w, old, (a / 16).toInt(), ((a + x.size) / 16).toInt())) {
                if (!alive()) return
                val c = (l.first().a * 16L - 3200).coerceAtLeast(a); val y = cut(f, c, minOf(l.last().b * 16L + 3200, a + x.size)); var got: List<Word> = emptyList()
                if (y.size >= 1600) { val q = JSONObject(String(Exact.run(h, y, if (mode == "auto") "" else mode, lex, Lex.bias, Lex.soft, 4, 4))); if (q.getInt("code") == 0) { work += q.getDouble("ms") / 1000; got = Heard.exact(q, (c / 16).toInt(), l) } }
                w = (w + if (got.size * 10 >= l.size * 6) got else l).sortedBy { it.a }
            }
            // Пустой или подозрительно раздутый ответ не заменяет то, что уже есть
            val ok = w.isNotEmpty() && (old.isEmpty() || w.sumOf { it.t.length } <= old.sumOf { it.t.length } * 2 + 60)
            val now = if (ok) lay(was, w, 'g', mode) else was
            Repo.edit(id) { n -> n.copy(pieces = n.pieces.mapIndexed { q, y -> if (q in g && !y.edited) now[q - i] else y }) }; step((k + 1f) / gs.size)
        }
        App.speed("giga", work, audio)
    }

    private fun whisper(id: String, f: RandomAccessFile, mode: String, alive: () -> Boolean, step: (Float) -> Unit) {
        val h = Heavy.whisper() ?: return; var work = 0.0; var audio = 0.0; val all = Repo.get(id)?.pieces ?: return; val gs = groups(all, 27, { it.lang in Heavy.WHISPER }, true)
        for ((k, g) in gs.withIndex()) {
            if (!alive()) return
            val i = g.first; val j = g.last; val a = (all[i].a - 1600).coerceAtLeast(if (i > 0) all[i - 1].b else 0); val x = cut(f, a, all[j].b + 1600); if (x.size < 1600) continue
            val r = JSONObject(String(Native.wRun(h, x, all[i].lang, Heavy.threads, -1, 1))); if (r.getInt("code") != 0) continue
            work += r.getDouble("ms") / 1000; audio += x.size / 16000.0; val was = (i..j).map { all[it] }; val old = was.flatMap { it.words }; val t = r.getString("text").trim()
            if (t.isNotEmpty() && !(old.isNotEmpty() && t.length > old.sumOf { it.t.length + 1 } * 2 + 60)) { val now = lay(was, Heard.whisper(r, old, was[0].eng == 'g'), if (was[0].eng == 'g') 'g' else 'w', mode); Repo.edit(id) { n -> n.copy(pieces = n.pieces.mapIndexed { q, y -> if (q in g && !y.edited) now[q - i].copy(lang = y.lang) else y }) } }
            step((k + 1f) / gs.size)
        }
        App.speed("whisper", work, audio)
    }

    /** Языковая модель слов не придумывает: она выбирает из того, что услышал движок, и только советует. Текст не меняется. */
    private fun tips(id: String, alive: () -> Boolean, step: (Float) -> Unit) {
        val ps = Repo.get(id)?.pieces ?: return; val jobs = ps.indices.flatMap { k -> if (ps[k].edited || ps[k].lang !in Lex.TIPS) emptyList() else ps[k].words.indices.filter { ps[k].words[it].run { ad.isNotEmpty() && !ok } }.map { k to it } }; if (jobs.isEmpty()) return
        val big = Heavy.llm() ?: return; val all = ps.map { it.text }
        for ((n, j) in jobs.withIndex()) {
            if (!alive()) return
            val (k, i) = j; val w = ps[k].words[i]; val l = ps[k].words
            val left = (all.subList(0, k).joinToString(" ").takeLast(400) + " " + l.subList(0, i).joinToString(" ") { it.t }).trim(); val right = (l.subList(i + 1, l.size).joinToString(" ") { it.t } + " " + (all.getOrNull(k + 1) ?: "")).trim().take(160)
            val sp = if (left.isEmpty()) "" else " "; val c = (listOf(w.t) + w.alt.take(w.ad.size).map { Txt.dress(w.t, it) }).map { (sp + it).toByteArray() }.toTypedArray()
            val s = Llm.score(left.toByteArray(), c, (if (right.isEmpty()) "" else " $right").toByteArray(), big) ?: return
            val q = (1 until s.size).maxByOrNull { s[it] - s[0] + w.ad[it - 1] } ?: continue
            if (s[q] - s[0] + w.ad[q - 1] > .5f) Repo.edit(id) { x -> x.copy(pieces = x.pieces.mapIndexed { a, y -> if (a != k || y.edited) y else y.copy(words = y.words.mapIndexed { b, v -> if (b == i && v.t == w.t) v.copy(p = minOf(v.p, .5f), tip = true, alt = listOf(w.alt[q - 1]) + (v.alt - w.alt[q - 1])) else v }) }) }
            step((n + 1f) / jobs.size)
        }
    }

    // ---------- голоса

    private fun split(id: String, f: RandomAccessFile) {
        val h = Heavy.voices() ?: return; val x = cut(f, 0, f.length() / 2); val t = System.nanoTime(); val s = Exact.split(h, x) ?: return; App.speed("voices", (System.nanoTime() - t) / 1e9, x.size / 16000.0)
        val seg = List(s.size / 3) { Triple(s[it * 3], s[it * 3 + 1], s[it * 3 + 2]) }.sortedBy { it.first }; if (seg.isEmpty()) return
        Repo.edit(id, true) { n -> n.copy(pieces = Heard.voices(n.pieces, seg)) }
    }
    fun voices(id: String) = heavyJob(id) { f -> split(id, f) }
    fun unite(id: String) = Repo.edit(id, true) { n -> n.copy(pieces = n.pieces.map { it.copy(spk = 0) }, who = emptyMap()) }

    private fun heavyJob(id: String, f: (RandomAccessFile) -> Unit) {
        Repo.edit(id) { it.copy(st = St.QUEUE, p = 0f) }
        job(slow, id) { alive ->
            // Текст уже есть, поэтому неудача здесь его не портит
            try { Repo.edit(id) { it.copy(st = St.WHISPER, p = 0f) }; RandomAccessFile(sound(id), "r").use(f) } catch (_: Throwable) { }
            if (alive()) { Repo.edit(id, true) { it.copy(st = St.DONE, pieces = it.pieces.map { x -> x.copy(done = true) }) }; pcm(id).delete() }; Heavy.rest { waiting.get() <= 1 }
        }
    }

    /** Один кусок заново: другим языком или внимательнее */
    fun redo(id: String, k: Int, lang: String) {
        val x = Repo.get(id)?.pieces?.getOrNull(k) ?: return; Repo.edit(id) { n -> n.copy(pieces = n.pieces.mapIndexed { i, y -> if (i == k) y.copy(done = false) else y }) }
        heavyJob(id) { f ->
            val a = (x.a - 3200).coerceAtLeast(0); val s = cut(f, a, x.b + 3200); var w: List<Word> = emptyList(); var e = 't'
            if (Store.giga.have) Heavy.giga()?.let { h -> val r = JSONObject(String(Exact.run(h, s, if (lang == "auto") "" else lang, Lex.lines(), Lex.bias, Lex.soft, 6, 5))); if (r.getInt("code") == 0) { w = Heard.exact(r, (a / 16).toInt(), x.words); e = 'g' } }
            else if (Store.whisper.have && lang in Heavy.WHISPER) Heavy.whisper()?.let { h -> val r = JSONObject(String(Native.wRun(h, s, lang, Heavy.threads, -1, 5))); if (r.getInt("code") == 0) { w = Heard.whisper(r, x.words, false); e = 'w' } }
            if (w.isEmpty()) { App.engine(); val h = Native.fileNew(lang, if (Lex.soft) "" else Lex.lines(), Lex.BIAS); try { Native.filePush(h, s, s.size); pieces(JSONArray(String(Native.fileFinish(h)))) { _, p -> w = w + p.words.map { it.copy(a = it.a + (a / 16).toInt(), b = it.b + (a / 16).toInt()) } } } finally { Native.fileFree(h) }; e = 't' }
            if (w.isNotEmpty()) { val t = w.joinToString(" ") { it.t }; val l = if (lang == "auto") Txt.lang(t, x.lang) else lang; Repo.edit(id) { n -> n.copy(pieces = n.pieces.mapIndexed { i, y -> if (i == k) y.copy(text = t, words = (if (Fix.doNum) Num.fix(w, l) else w), lang = l, eng = e, edited = false, orig = "").let { it.with(it.words) } else y }) } }
        }
    }

    // ---------- несколько записей в одну

    /** Записи по порядку в один текст: звук склеивается, готовый текст и правки сохраняются */
    fun join(ids: List<String>): String {
        val id = newId(); var l = ids.mapNotNull { Repo.get(it) }
        // Голосовые WhatsApp ставим по их собственным номерам
        val wa = Regex("(\\d{8})-WA(\\d+)"); val k = l.map { wa.find(it.name)?.value }; if (k.none { it == null }) l = l.sortedBy { wa.find(it.name)!!.value }
        Repo.add(Note(id, System.currentTimeMillis(), "", "join", "$id.wav", mode = App.lang, from = l.map { it.id }, folder = l.map { it.folder }.distinct().singleOrNull() ?: "")); glue(id); return id
    }
    private fun glue(id: String) {
        waiting.incrementAndGet(); WorkService.poke()
        thread(name = "join") {
            try {
                val from = Repo.get(id)?.from ?: return@thread
                // Ждём, пока каждая будет готова
                while (from.any { Repo.get(it)?.busy == true }) { if (Repo.get(id) == null) return@thread; val d = from.count { Repo.get(it)?.busy != true }; Repo.edit(id) { it.copy(p = d.toFloat() / (from.size + 1)) }; Thread.sleep(200) }
                val out = ArrayList<Piece>(); var at = 0L; val wav = File(Repo.dir, "$id.wav")
                RandomAccessFile(wav, "rw").use { o ->
                    o.setLength(0); o.write(ByteArray(44)); val os = object : OutputStream() { override fun write(b: Int) = o.write(b); override fun write(b: ByteArray, a: Int, n: Int) = o.write(b, a, n) }
                    for (k in from) {
                        val n = Repo.get(k) ?: continue; val s = at; runCatching { Growing(Repo.audio(n)).ready().use { g -> Decoder.run(g, { true }, {}) { put(os, it); at += it.size } } }
                        n.shown.forEach { p -> out += p.copy(a = p.a + s, b = p.b + s, words = p.words.map { it.copy(a = it.a + (s / 16).toInt(), b = it.b + (s / 16).toInt()) }) }
                        // Полсекунды тишины и новый абзац между записями
                        put(os, FloatArray(40000)); at += 40000
                    }
                    val n = (o.length() - 44).toInt(); o.seek(0); o.write(Wav.head(n))
                }
                Repo.edit(id, true) { it.copy(pieces = out, st = St.DONE, ms = at / 16) }; Alerts.done(id)
            } catch (e: Throwable) { Repo.edit(id, true) { it.copy(st = St.ERROR, err = "Не получилось соединить записи") } }
            finally { waiting.decrementAndGet(); WorkService.poke() }
        }
    }

    /** Диктовка из приложения: живой текст остаётся, пока запись не пройдёт полный проход */
    fun keep(wav: File, draft: String, ms: Long, mode: String): String {
        val id = wav.nameWithoutExtension
        Repo.add(Note(id, System.currentTimeMillis(), "", "dict", wav.name, ms, mode, draft = draft))
        submit(id, Growing(wav).ready()); return id
    }
    /** Недоделанное после перезапуска телефона или приложения; один раз на запуск */
    private var resumed = false
    fun resume() { if (resumed) return; resumed = true; Repo.notes.value.filter { it.busy }.forEach { revive(it) } }
    /** Продолжить запись, работу над которой оборвали */
    fun revive(n: Note) = when {
        !n.busy -> { }
        n.pieces.isNotEmpty() && (n.pieces.any { it.edited } || n.pieces.all { it.exact }) -> Repo.edit(n.id, true) { it.copy(st = St.DONE) }
        n.from.isNotEmpty() -> glue(n.id)
        Repo.audio(n).exists() -> { Repo.edit(n.id) { x -> x.copy(pieces = emptyList()) }; submit(n.id, Growing(Repo.audio(n)).ready()) }
        else -> { }
    }
}

/** Тяжёлые модели. В памяти телефона помещается одна, поэтому перед загрузкой следующей прежняя уходит. */
object Heavy {
    val WHISPER = setOf("ru", "en")
    val exact get() = Store.giga.have && Fix.exact
    /** Whisper нужен, если точнее ничего нет или просили максимум */
    val second get() = Store.whisper.have && Fix.exact && (!Store.giga.have || App.best && Fix.doMarks)
    val tips get() = Store.llm.have && Fix.doTips
    private var h = 0L; private var kind = ""; private var idle = 0
    var threads = 0; private set

    @Synchronized private fun take(k: String, load: () -> Long): Long? {
        idle++; Native.wCancel(false); Exact.stop(false)
        if (kind != k) { release(); App.engine(); h = load(); if (h == 0L) return null; kind = k }
        return h
    }
    private fun release() { if (h != 0L) when (kind) { "w" -> Native.wFree(h); "g" -> Exact.free(h); "v" -> Exact.quiet(h); "l" -> Llm.free() }; h = 0L; kind = "" }
    fun whisper() = take("w") { Native.wLoad(Store.whisper.file.path).also { x -> if (x != 0L) { threads = App.prefs.getInt("threads", 0); if (threads == 0) { threads = Native.wTune(x); App.prefs.edit().putInt("threads", threads).apply() } } } }
    fun giga() = take("g") { val t = App.prefs.getInt("gthreads", 0); Exact.load(Store.giga.file.path, t).also { x -> if (x != 0L && t == 0) App.prefs.edit().putInt("gthreads", Exact.tune(x)).apply() } }
    fun voices() = take("v") { Exact.voices(Store.voices.file.path, kotlin.math.abs(App.prefs.getInt("gthreads", 4)).coerceAtLeast(2)) }
    /** Ответ: стоит ли держаться быстрых ядер */
    fun llm(): Boolean? { val t = App.prefs.getInt("gthreads", 4); return take("l") { if (Llm.load(Store.llm.file.path.toByteArray(), t)) 1L else 0L }?.let { t < 0 } }
    fun cancel() { Native.wCancel(true); Exact.stop(true); if (kind == "l") Llm.stop() }
    /** Минуту без работы держим модель: вдруг придёт ещё одно голосовое */
    fun rest(free: () -> Boolean) { if (!free()) return; val k = idle; thread { Thread.sleep(60_000); synchronized(this) { if (k == idle) release() } } }
    @Synchronized fun drop() = release()
}

/** Точный движок и голоса: вторая библиотека */
object Exact {
    init { System.loadLibrary("exact") }
    external fun load(path: String, threads: Int): Long
    external fun tune(h: Long): Int
    external fun run(h: Long, x: FloatArray, lang: String, lex: String, bias: Float, soft: Boolean, beam: Int, alts: Int): ByteArray
    external fun free(h: Long)
    external fun voices(path: String, threads: Int): Long
    external fun split(h: Long, x: FloatArray): IntArray?
    external fun quiet(h: Long)
    external fun stop(on: Boolean)
}

/** Маленькая языковая модель: третья библиотека */
object Llm {
    init { System.loadLibrary("sozllm") }
    external fun load(path: ByteArray, threads: Int): Boolean
    external fun score(left: ByteArray, cand: Array<ByteArray>, right: ByteArray, big: Boolean): FloatArray?
    external fun stop()
    external fun free()
}

/** Уведомление «Текст готов», когда приложение свёрнуто */
object Alerts {
    private val nm get() = App.ctx.getSystemService(NotificationManager::class.java)
    fun done(id: String) {
        if (MainActivity.seen) return
        val n = Repo.get(id) ?: return; if (n.st != St.DONE || n.text.isBlank()) return
        nm.createNotificationChannel(NotificationChannel("done", "Текст готов", NotificationManager.IMPORTANCE_DEFAULT))
        val f = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT; val t = n.text.replace('\n', ' ')
        val open = PendingIntent.getActivity(App.ctx, id.hashCode(), Intent(App.ctx, MainActivity::class.java).putExtra("note", id).setData(Uri.parse("soz:$id")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), f)
        val copy = PendingIntent.getBroadcast(App.ctx, id.hashCode(), Intent(App.ctx, CopyReceiver::class.java).putExtra("note", id).setData(Uri.parse("soz:$id")), f)
        runCatching { nm.notify(id, 2, Notification.Builder(App.ctx, "done").setSmallIcon(R.drawable.i_check).setContentTitle(if (n.title.isEmpty()) "Текст готов" else "Готово: ${n.title}").setContentText(t).setStyle(Notification.BigTextStyle().bigText(t.take(600))).setAutoCancel(true).setContentIntent(open)
            .addAction(Notification.Action.Builder(null as android.graphics.drawable.Icon?, "Скопировать", copy).build()).build()) }
    }
    fun clear() { runCatching { nm.activeNotifications.filter { it.id == 2 }.forEach { nm.cancel(it.tag, 2) } } }
}
class CopyReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) { val id = i.getStringExtra("note") ?: return; Repo.get(id)?.let { c.getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Сөз", it.text)) }; c.getSystemService(NotificationManager::class.java).cancel(id, 2) }
}

/** Держит приложение живым, пока идёт расшифровка, загрузка модели или запись. */
class WorkService : Service() {
    override fun onBind(i: Intent?): IBinder? = null
    private var lock: PowerManager.WakeLock? = null

    override fun onStartCommand(i: Intent?, f: Int, id: Int): Int {
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel("work", "Расшифровка и загрузка", NotificationManager.IMPORTANCE_LOW))
        var type = ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
        if (Mic.active) type = type or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
        // Тип «микрофон» система разрешает не всегда. Без уведомления вообще она закрыла бы приложение, поэтому тогда показываем обычное
        try { if (Build.VERSION.SDK_INT >= 30) startForeground(1, note(), type) else startForeground(1, note()) } catch (e: Exception) { runCatching { if (Build.VERSION.SDK_INT >= 30) startForeground(1, note(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC) else startForeground(1, note()) } }
        if (!on()) { stopForeground(STOP_FOREGROUND_REMOVE); lock?.release(); lock = null; /* по номеру: если уже пришёл новый запуск, служба остаётся. Иначе система считает его брошенным и закрывает приложение */ stopSelf(id); return START_NOT_STICKY }
        if (lock == null) lock = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "soz:work").apply { acquire(3 * 3600_000L) }
        return START_NOT_STICKY
    }
    override fun onDestroy() { lock?.release(); lock = null; super.onDestroy() }

    private fun note(): Notification {
        val m = Store.down; val p = m?.state?.value
        val b = Notification.Builder(this, "work").setSmallIcon(R.drawable.i_mic).setOngoing(true).setOnlyAlertOnce(true)
            .setContentIntent(PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
        when {
            Mic.active -> b.setContentTitle("Слушаю")
            Engine.busy -> b.setContentTitle("Расшифровываю запись")
            p is Model.S.Down -> b.setContentTitle("Скачиваю: ${m.name}").setContentText("${p.have / 1000000} из ${p.all / 1000000} МБ").setProgress(1000, (p.have * 1000 / p.all.coerceAtLeast(1)).toInt(), false)
            else -> b.setContentTitle("Сөз")
        }
        return b.build()
    }

    companion object {
        private fun on() = Engine.busy || Mic.active || Store.down != null
        private var last = 0L
        fun poke(soft: Boolean = false) {
            val t = System.currentTimeMillis(); if (soft && t - last < 1000) return; last = t
            try { App.ctx.startForegroundService(Intent(App.ctx, WorkService::class.java)) } catch (_: Exception) { /* из фона новую службу не поднять, работа продолжится и так */ }
        }
    }
}
