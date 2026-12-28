package app.soz

import kotlinx.coroutines.flow.MutableStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

data class Piece(val a: Long, val b: Long, val lang: String, val text: String, val whisper: Boolean = false, val done: Boolean = true)

enum class St { LOAD, FAST, QUEUE, WHISPER, DONE, ERROR }

data class Note(
    val id: String, val at: Long, val name: String, val kind: String, val file: String, val ms: Long = 0, val mode: String = "auto",
    val pieces: List<Piece> = emptyList(), val draft: String = "", val st: St = St.LOAD, val p: Float = 0f, val err: String = "",
) {
    val busy get() = st != St.DONE && st != St.ERROR
    /** Новый абзац там, где пауза длиннее двух секунд или сменился язык */
    val text: String get() {
        val l = pieces.filter { it.text.isNotBlank() }
        if (l.isEmpty()) return draft
        val s = StringBuilder()
        l.forEachIndexed { i, x -> if (i > 0) s.append(if (x.lang != l[i - 1].lang || x.a - l[i - 1].b > 32000) "\n\n" else " "); s.append(x.text) }
        return s.toString()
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

    private fun write(n: Note) = JSONObject().put("id", n.id).put("at", n.at).put("name", n.name).put("kind", n.kind).put("file", n.file).put("ms", n.ms).put("mode", n.mode)
        .put("draft", n.draft).put("st", n.st.name).put("err", n.err)
        .put("pieces", JSONArray().apply { n.pieces.forEach { put(JSONObject().put("a", it.a).put("b", it.b).put("l", it.lang).put("t", it.text).put("w", it.whisper)) } })

    private fun read(j: JSONObject): Note {
        val a = j.getJSONArray("pieces")
        val st = St.valueOf(j.getString("st"))
        return Note(j.getString("id"), j.getLong("at"), j.getString("name"), j.getString("kind"), j.getString("file"), j.getLong("ms"), j.getString("mode"),
            List(a.length()) { a.getJSONObject(it).run { Piece(getLong("a"), getLong("b"), getString("l"), getString("t"), getBoolean("w")) } },
            j.getString("draft"), st, 0f, j.getString("err"))
    }
}
