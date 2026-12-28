package app.soz

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.provider.OpenableColumns
import kotlinx.coroutines.flow.MutableStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger
import kotlin.concurrent.thread

/** Расшифровка записей: сначала быстрый проход по мере загрузки, потом Whisper уточняет по кускам. */
object Engine {
    private val fast = Executors.newSingleThreadExecutor { Thread(it, "fast") }
    private val slow = Executors.newSingleThreadExecutor { Thread(it, "whisper").apply { priority = Thread.NORM_PRIORITY - 1 } }
    private val stop = ConcurrentHashMap.newKeySet<String>()
    private val waiting = AtomicInteger()

    fun open(uri: Uri): String {
        val r = App.ctx.contentResolver
        val id = java.lang.Long.toString(System.currentTimeMillis(), 36) + "%02d".format((0..99).random())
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
    fun halt(id: String) { val n = Repo.get(id); if (n == null || n.busy) { stop.add(id); if (n?.st == St.WHISPER) Whisper.cancel() } }

    fun submit(id: String, g: Growing) {
        waiting.incrementAndGet(); WorkService.poke()
        fast.execute {
            stop.remove(id)
            try { pass(id, g) } catch (e: Throwable) {
                val m = if (e is NoAudio || e is IllegalStateException) e.message!! else "Не получилось прочитать запись (${e.javaClass.simpleName})"
                Repo.edit(id, true) { it.copy(st = St.ERROR, err = m) }; pcm(id).delete()
            } finally { runCatching { g.close() }; waiting.decrementAndGet(); WorkService.poke() }
        }
    }

    private fun pcm(id: String) = File(App.ctx.cacheDir, "$id.pcm")

    private fun pass(id: String, g: Growing) {
        val note = Repo.get(id) ?: return
        App.engine(); Native.pin()
        val h = Native.fileNew(note.mode); if (h == 0L) throw IllegalStateException(Native.error())
        val list = ArrayList<Piece>(note.pieces); list.clear()
        var total = 0L; var len = 0L; var work = 0L
        fun apply(js: ByteArray) {
            val a = JSONArray(String(js))
            for (k in 0 until a.length()) a.getJSONObject(k).run {
                val x = Piece(getLong("a"), getLong("b"), getString("lang"), getString("text"), done = getBoolean("done")); val i = getInt("i")
                if (i < list.size) list[i] = x else list.add(x)
            }
            val copy = list.toList(); val ms = total / 16
            Repo.edit(id) { it.copy(pieces = copy, ms = maxOf(len, ms), st = if (g.done) St.FAST else St.LOAD, p = if (len > 0) (ms.toFloat() / len).coerceAtMost(1f) else 0f) }
        }
        val alive = { id !in stop && Repo.get(id) != null }
        try {
            pcm(id).outputStream().buffered(1 shl 16).use { o ->
                // Накапливаем по полсекунды: чаще экран не обновить, а работы меньше
                var buf = FloatArray(8000); var k = 0
                fun flush() { if (k == 0) return; val t = System.nanoTime(); val r = Native.filePush(h, buf, k); work += System.nanoTime() - t; k = 0; apply(r) }
                Decoder.run(g, alive, { len = it }) { x ->
                    val b = ByteBuffer.allocate(x.size * 2).order(ByteOrder.LITTLE_ENDIAN); x.forEach { b.putShort((it * 32767).coerceIn(-32768f, 32767f).toInt().toShort()) }; o.write(b.array())
                    total += x.size; var i = 0
                    while (i < x.size) { val m = minOf(x.size - i, buf.size - k); System.arraycopy(x, i, buf, k, m); k += m; i += m; if (k == buf.size) flush() }
                }
                flush()
            }
            if (alive()) { val t = System.nanoTime(); val r = Native.fileFinish(h); work += System.nanoTime() - t; len = total / 16; apply(r) }
        } finally { Native.fileFree(h) }
        if (!alive()) { pcm(id).delete(); if (Repo.get(id)?.st == St.FAST) Repo.edit(id, true) { it.copy(st = St.DONE) }; return }
        App.speed("fast", work / 1e9, total / 16000.0)
        val better = Whisper.ready() && list.any { wants(it) }
        Repo.edit(id, true) { it.copy(st = if (better) St.QUEUE else St.DONE, p = 0f, ms = total / 16, pieces = list.filter { x -> x.text.isNotBlank() || better }) }
        if (better) refine(id) else pcm(id).delete()
    }

    /** Whisper берёт те языки, где он точнее (см. замеры в README) */
    private fun wants(x: Piece) = x.lang in Whisper.LANGS

    /** Whisper всегда слушает окно в 30 секунд, поэтому собираем соседние куски одного языка почти до полного окна */
    private fun groups(l: List<Piece>): List<IntRange> {
        val o = ArrayList<IntRange>(); var i = 0
        while (i < l.size) {
            if (!wants(l[i])) { i++; continue }
            var k = i; while (k + 1 < l.size && l[k + 1].lang == l[i].lang && l[k + 1].b - l[i].a <= 27 * 16000 && l[k + 1].a - l[k].b < 4 * 16000) k++
            o += i..k; i = k + 1
        }
        return o
    }

    private fun refine(id: String) {
        waiting.incrementAndGet(); WorkService.poke()
        slow.execute {
            var work = 0.0; var audio = 0.0
            try {
                val w = Whisper.take() ?: return@execute
                val all = Repo.get(id)?.pieces ?: return@execute
                val need = all.filter { wants(it) }.sumOf { it.b - it.a }.coerceAtLeast(1); var got = 0L
                Repo.edit(id) { it.copy(st = St.WHISPER, p = 0f) }
                RandomAccessFile(pcm(id), "r").use { f ->
                    for (g in groups(all)) {
                        if (id in stop || Repo.get(id) == null) return@use
                        val i = g.first; val k = g.last
                        val a = (all[i].a - 1600).coerceAtLeast(if (i > 0) all[i - 1].b else 0); val n = (minOf(all[k].b + 1600, f.length() / 2) - a).toInt(); if (n < 1600) continue
                        val b = ByteArray(n * 2); f.seek(a * 2); f.readFully(b)
                        val s = ByteBuffer.wrap(b).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer(); val fl = FloatArray(n) { s.get(it) / 32768f }
                        val was = (i..k).joinToString(" ") { all[it].text }
                        val r = w.run(fl, all[i].lang, was); if (r.getInt("code") != 0) continue
                        work += r.getDouble("ms") / 1000; audio += n / 16000.0; got += (i..k).sumOf { all[it].b - all[it].a }
                        val t = r.getString("text").trim()
                        // Пустой или подозрительно раздутый ответ не заменяет то, что уже есть
                        val ok = t.isNotEmpty() && !(was.isNotBlank() && t.length > was.length * 2 + 60)
                        // Фразы Whisper раскладываем по кускам, которым они принадлежат по времени
                        val txt = HashMap<Int, StringBuilder>(); val sg = r.getJSONArray("segs")
                        for (q in 0 until sg.length()) sg.getJSONObject(q).run { val mid = a + (getLong("a") + getLong("b")) * 80; val j = (i..k).minByOrNull { x -> maxOf(all[x].a - mid, mid - all[x].b, 0L) }!!; txt.getOrPut(j) { StringBuilder() }.append(getString("t")) }
                        Repo.edit(id) { q -> q.copy(p = got.toFloat() / need, pieces = if (!ok) q.pieces else q.pieces.mapIndexed { x, y -> if (x in g) y.copy(text = txt[x]?.toString()?.trim() ?: "", whisper = true) else y }) }
                    }
                }
                App.speed("whisper", work, audio)
            } catch (_: Throwable) { } finally {
                Repo.edit(id, true) { if (it.st == St.WHISPER || it.st == St.QUEUE) it.copy(st = St.DONE, pieces = it.pieces.filter { x -> x.text.isNotBlank() }) else it }
                pcm(id).delete(); waiting.decrementAndGet(); Whisper.rest(waiting.get() == 0); WorkService.poke()
            }
        }
    }

    val busy get() = waiting.get() > 0

    /** Диктовка из приложения: живой текст остаётся, пока запись не пройдёт полный проход */
    fun keep(wav: File, draft: String, ms: Long, mode: String): String {
        val id = wav.nameWithoutExtension
        Repo.add(Note(id, System.currentTimeMillis(), "", "dict", wav.name, ms, mode, draft = draft))
        submit(id, Growing(wav).ready()); return id
    }
    /** Недоделанное после перезапуска телефона или приложения; один раз на запуск */
    private var resumed = false
    fun resume() { if (resumed) return; resumed = true; Repo.notes.value.filter { it.busy }.forEach { if (Repo.audio(it).exists()) { val n = it; Repo.edit(n.id) { x -> x.copy(pieces = emptyList()) }; submit(n.id, Growing(Repo.audio(n)).ready()) } } }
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
        try { if (Build.VERSION.SDK_INT >= 30) startForeground(1, note(), type) else startForeground(1, note()) } catch (e: Exception) { if (!Engine.busy) stopSelf() }
        if (!on()) { stopForeground(STOP_FOREGROUND_REMOVE); lock?.release(); lock = null; stopSelf(); return START_NOT_STICKY }
        if (lock == null) lock = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "soz:work").apply { acquire(3 * 3600_000L) }
        return START_NOT_STICKY
    }
    override fun onDestroy() { lock?.release(); lock = null; super.onDestroy() }

    private fun note(): Notification {
        val p = Store.state.value
        val b = Notification.Builder(this, "work").setSmallIcon(R.drawable.i_mic).setOngoing(true).setOnlyAlertOnce(true)
            .setContentIntent(PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
        when {
            Mic.active -> b.setContentTitle("Слушаю")
            Engine.busy -> b.setContentTitle("Расшифровываю запись")
            p is Store.S.Down -> b.setContentTitle("Скачиваю Whisper").setContentText("${p.have shr 20} из ${p.all shr 20} МБ").setProgress(1000, (p.have * 1000 / p.all.coerceAtLeast(1)).toInt(), false)
            else -> b.setContentTitle("Сөз")
        }
        return b.build()
    }

    companion object {
        private fun on() = Engine.busy || Mic.active || Store.state.value is Store.S.Down
        private var last = 0L
        fun poke(soft: Boolean = false) {
            val t = System.currentTimeMillis(); if (soft && t - last < 1000) return; last = t
            try { App.ctx.startForegroundService(Intent(App.ctx, WorkService::class.java)) } catch (_: Exception) { /* из фона новую службу не поднять, работа продолжится и так */ }
        }
    }
}

/** Whisper: одна загруженная модель, живёт, пока есть работа, и ещё минуту. */
object Whisper {
    /** Языки, которые отдаём Whisper */
    val LANGS = setOf("ru", "en")
    private var h = 0L; private var thr = 0; private var idle = 0
    fun ready() = Store.state.value is Store.S.Have && App.prefs.getBoolean("whisper", true)

    /** Короткую речь пробуем в укороченном окне: вдвое быстрее. Turbo в нём иногда сбивается, поэтому ответ сверяем с быстрым текстом и при расхождении слушаем заново целиком. */
    private const val CROP = 384; private const val NEAR = .4
    class Run(private val h: Long, private val thr: Int) {
        fun run(x: FloatArray, lang: String, was: String): JSONObject {
            var ms = 0.0
            if (x.size < 14 * 16000 && was.length > 12) {
                val r = JSONObject(String(Native.wRun(h, x, lang, thr, CROP, 1))); ms = r.optDouble("ms", 0.0)
                if (r.getInt("code") != 0 || far(was, r.getString("text")) <= NEAR) return r
            }
            return JSONObject(String(Native.wRun(h, x, lang, thr, -1, 1))).apply { put("ms", optDouble("ms", 0.0) + ms) }
        }
    }
    /** Насколько разошлись два текста: доля правок от длины первого */
    fun far(a: String, b: String): Double {
        val x = a.lowercase().filter { it.isLetterOrDigit() }.replace('ё', 'е'); val y = b.lowercase().filter { it.isLetterOrDigit() }.replace('ё', 'е')
        if (x.isEmpty()) return if (y.isEmpty()) 0.0 else 1.0
        var p = IntArray(y.length + 1) { it }
        for (i in 1..x.length) { val q = IntArray(y.length + 1); q[0] = i; for (j in 1..y.length) q[j] = minOf(p[j] + 1, q[j - 1] + 1, p[j - 1] + if (x[i - 1] == y[j - 1]) 0 else 1); p = q }
        return p[y.length].toDouble() / x.length
    }

    @Synchronized fun take(): Run? {
        idle++
        if (h == 0L) {
            App.engine()
            h = Native.wLoad(Store.file.path); if (h == 0L) return null
            thr = App.prefs.getInt("threads", 0)
            if (thr == 0) { thr = Native.wTune(h); App.prefs.edit().putInt("threads", thr).apply() }
        }
        Native.wCancel(false)
        return Run(h, thr)
    }
    fun cancel() = Native.wCancel(true)
    fun rest(free: Boolean) { if (!free) return; val k = idle; thread { Thread.sleep(60_000); synchronized(this) { if (k == idle && h != 0L && !Engine.busy) { Native.wFree(h); h = 0L } } } }
    @Synchronized fun drop() { if (h != 0L) { Native.wFree(h); h = 0L } }
}
