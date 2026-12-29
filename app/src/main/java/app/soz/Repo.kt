package app.soz

import kotlinx.coroutines.flow.MutableStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

/** Слово: время в миллисекундах от начала записи, уверенность движка, запасные варианты. ok — проверено человеком, tip — первый вариант советует ИИ,
 *  ad — насколько каждый вариант движок слышал хуже (только пока идёт работа, в файл не пишется). */
data class Word(val t: String, val a: Int, val b: Int, val p: Float = 1f, val alt: List<String> = emptyList(), val ok: Boolean = false, val tip: Boolean = false, val ad: List<Float> = emptyList())

/** Кусок речи. a и b — отсчёты 16 кГц. eng: t — быстрый движок, w — Whisper, g — GigaAM. spk — кто говорит (0 — не делили). */
data class Piece(
    val a: Long, val b: Long, val lang: String, val text: String, val eng: Char = 't', val done: Boolean = true,
    val words: List<Word> = emptyList(), val spk: Int = 0, val edited: Boolean = false, val orig: String = "",
    /** Конец абзаца, который поставил человек */
    val end: Boolean = false,
) {
    val whisper get() = eng == 'w'
    val exact get() = eng != 't'
    /** Собрать кусок из слов заново */
    fun with(w: List<Word>, hand: Boolean = false) = copy(words = w, text = w.joinToString(" ") { it.t }, edited = edited || hand, orig = if (hand && !edited) text else orig)
}

/** Новый абзац: другой голос, долгая пауза, длинный текст или другой язык с новой фразы. Русское слово посреди казахской фразы абзац не рвёт. */
fun fresh(l: Piece, x: Piece, len: Int) = l.end || x.spk != l.spk || x.a - l.b > 32000 || (l.text.trimEnd().lastOrNull() ?: '.') in ".!?…»\"" && (x.lang != l.lang || len > 700) || len > 1600

enum class St { LOAD, FAST, QUEUE, WHISPER, DONE, ERROR }

data class Note(
    val id: String, val at: Long, val name: String, val kind: String, val file: String, val ms: Long = 0, val mode: String = "auto",
    val pieces: List<Piece> = emptyList(), val draft: String = "", val st: St = St.LOAD, val p: Float = 0f, val err: String = "",
    val title: String = "", val folder: String = "", val who: Map<Int, String> = emptyMap(), val from: List<String> = emptyList(),
) {
    val busy get() = st != St.DONE && st != St.ERROR
    val shown get() = pieces.filter { it.text.isNotBlank() }
    val voices get() = pieces.map { it.spk }.filter { it > 0 }.distinct().sorted()
    fun voice(k: Int) = who[k] ?: "Голос $k"

    /** Абзацы, см. fresh */
    fun paragraphs(): List<List<Piece>> {
        val o = ArrayList<MutableList<Piece>>()
        shown.forEach { x -> val l = o.lastOrNull()?.last(); if (l == null || fresh(l, x, o.last().sumOf { it.text.length })) o += mutableListOf(x) else o.last() += x }
        return o
    }
    val text: String get() {
        val l = paragraphs(); if (l.isEmpty()) return draft
        val many = voices.size > 1; var was = -1
        return l.joinToString("\n\n") { p -> val s = p[0].spk; (if (many && s > 0 && s != was) voice(s) + ": " else "").also { was = s } + p.joinToString(" ") { it.text } }
    }
}

object Repo {
    val notes = MutableStateFlow<List<Note>>(emptyList())
    val dir by lazy { File(App.ctx.filesDir, "notes").apply { mkdirs() } }
    private val io = Executors.newSingleThreadExecutor()

    fun load() {
        notes.value = (dir.listFiles { f -> f.name.endsWith(".json") } ?: emptyArray()).mapNotNull { runCatching { read(JSONObject(it.readText())) }.getOrNull() }.sortedByDescending { it.at }
    }

    fun get(id: String) = notes.value.firstOrNull { it.id == id }
    fun add(n: Note) { synchronized(this) { notes.value = listOf(n) + notes.value }; save(n) }

    fun edit(id: String, keep: Boolean = false, f: (Note) -> Note) {
        val n = synchronized(this) {
            val old = get(id) ?: return
            f(old).also { x -> notes.value = notes.value.map { if (it.id == id) x else it } }
        }
        if (keep) save(n)
    }

    private fun save(n: Note) = io.execute {
        if (get(n.id) == null) return@execute
        val t = File(dir, n.id + ".tmp"); t.writeText(write(n).toString()); t.renameTo(File(dir, n.id + ".json"))
    }

    fun audio(n: Note) = File(dir, n.file)
    fun hide(n: Note) { synchronized(this) { notes.value = notes.value.filter { it.id != n.id } } }
    fun back(n: Note) { synchronized(this) { notes.value = (notes.value + n).sortedByDescending { it.at } }; save(n) }
    fun wipe(n: Note) = io.execute { if (get(n.id) == null) { File(dir, n.id + ".json").delete(); audio(n).delete() } }

    /** Папки: три готовые и свои */
    val folders = MutableStateFlow(listOf("Уроки", "Клиенты", "Личное"))
    fun loadFolders() { App.prefs.getString("folders", null)?.let { s -> folders.value = s.split('\n').filter { it.isNotBlank() } } }
    fun folders(l: List<String>) { folders.value = l.map { it.trim() }.filter { it.isNotEmpty() }.distinct(); App.prefs.edit().putString("folders", folders.value.joinToString("\n")).apply() }
    fun dropFolder(f: String) { folders(folders.value - f); notes.value.filter { it.folder == f }.forEach { edit(it.id, true) { n -> n.copy(folder = "") } } }

    fun write(n: Note) = JSONObject().put("id", n.id).put("at", n.at).put("name", n.name).put("kind", n.kind).put("file", n.file).put("ms", n.ms).put("mode", n.mode)
        .put("draft", n.draft).put("st", n.st.name).put("err", n.err).put("title", n.title).put("folder", n.folder)
        .put("who", JSONObject().apply { n.who.forEach { (k, v) -> put(k.toString(), v) } }).put("from", JSONArray(n.from))
        .put("pieces", JSONArray().apply { n.pieces.forEach { x -> put(JSONObject().put("a", x.a).put("b", x.b).put("l", x.lang).put("t", x.text).put("w", x.whisper).put("e", x.eng.toString()).put("s", x.spk).put("h", x.edited).put("o", x.orig).put("z", x.end)
            .put("ws", JSONArray().apply { x.words.forEach { w -> put(JSONArray().put(w.t).put(w.a).put(w.b).put((w.p * 1000).toInt()).put(if (w.ok) 1 else if (w.tip) 2 else 0).apply { w.alt.forEach { put(it) } }) } })) } })

    /** Читает и записи версии 1.0: чего в них нет, то пусто */
    fun read(j: JSONObject): Note {
        val a = j.getJSONArray("pieces")
        return Note(j.getString("id"), j.getLong("at"), j.getString("name"), j.getString("kind"), j.getString("file"), j.getLong("ms"), j.getString("mode"),
            List(a.length()) { a.getJSONObject(it).run {
                val w = optJSONArray("ws")
                Piece(getLong("a"), getLong("b"), getString("l"), getString("t"), optString("e").firstOrNull() ?: if (optBoolean("w")) 'w' else 't', true,
                    if (w == null) emptyList() else List(w.length()) { k -> w.getJSONArray(k).run { Word(getString(0), getInt(1), getInt(2), getInt(3) / 1000f, List(length() - 5) { q -> getString(5 + q) }, getInt(4) == 1, getInt(4) == 2) } },
                    optInt("s"), optBoolean("h"), optString("o"), optBoolean("z"))
            } },
            j.getString("draft"), St.valueOf(j.getString("st")), 0f, j.getString("err"), j.optString("title"), j.optString("folder"),
            j.optJSONObject("who")?.let { w -> w.keys().asSequence().associate { it.toInt() to w.getString(it) } } ?: emptyMap(),
            j.optJSONArray("from")?.let { f -> List(f.length()) { f.getString(it) } } ?: emptyList())
    }
}

/** Сомнительное: движок слышит слово неуверенно или движки услышали разное, а человек ещё не проверил */
val Word.unsure get() = !ok && p < Lex.LIMIT && Fix.doMarks
