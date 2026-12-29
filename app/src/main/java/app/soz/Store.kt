package app.soz

import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import kotlinx.coroutines.flow.MutableStateFlow
import java.io.File
import java.io.RandomAccessFile
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.concurrent.thread

/** Одна скачиваемая модель: один раз, с докачкой после обрыва и проверкой по контрольной сумме. */
class Model(val id: String, val name: String, val hint: String, val path: String, val url: String, val size: Long, val sha: String) {
    sealed interface S { object None : S; data class Down(val have: Long, val all: Long, val wait: Boolean = false) : S; data class Fail(val why: String, val have: Long) : S; object Have : S }
    val file by lazy { File(App.ctx.filesDir, path).apply { parentFile!!.mkdirs() } }
    private val part by lazy { File(file.path + ".part") }
    val state by lazy { MutableStateFlow(if (file.exists()) S.Have else if (part.exists()) S.Fail("Загрузка остановлена", part.length()) else S.None) }
    val have get() = state.value is S.Have
    val going get() = state.value is S.Down
    val mb get() = size / 1000000
    @Volatile private var go = 0
    /** Остановленная загрузка больше не меняет состояние, даже если дописывает последний кусок */
    private fun set(me: Int, s: S) = synchronized(this) { if (me == go) state.value = s }

    fun start(url: String = this.url, size: Long = this.size, sha: String = this.sha) {
        if (going) return
        if (Store.space() < size - part.length() + (200L shl 20)) { state.value = S.Fail("Не хватает места: нужно ${(size - part.length()) / 1000000 + 200} МБ", part.length()); return }
        val me = synchronized(this) { (++go).also { state.value = S.Down(part.length(), size) } }; WorkService.poke()
        thread(name = "download") {
            var tries = 0
            while (me == go) {
                try {
                    get(me, url, size); break
                } catch (e: Exception) {
                    if (me != go) return@thread
                    if (++tries > 40) { set(me, S.Fail("Сеть пропала. Продолжить можно с того же места.", part.length())); WorkService.poke(); return@thread }
                    set(me, S.Down(part.length(), size, true)); Thread.sleep(minOf(30_000L, 1500L * tries))
                }
            }
            if (me != go) return@thread
            val d = MessageDigest.getInstance("SHA-256"); part.inputStream().use { i -> val b = ByteArray(1 shl 20); while (true) { val n = i.read(b); if (n < 0) break; d.update(b, 0, n) } }
            if (d.digest().joinToString("") { "%02x".format(it) } == sha && part.renameTo(file)) set(me, S.Have)
            else { part.delete(); set(me, S.Fail("Файл пришёл повреждённым, скачай ещё раз", 0)) }
            WorkService.poke()
        }
    }

    private fun get(me: Int, url: String, size: Long) {
        if (part.length() >= size) return
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 20_000; c.readTimeout = 30_000; c.setRequestProperty("User-Agent", "Mozilla/5.0"); c.setRequestProperty("Accept-Encoding", "identity")
        var have = part.length(); if (have > 0) c.setRequestProperty("Range", "bytes=$have-")
        try {
            if (c.responseCode == 200) have = 0 else if (c.responseCode != 206) throw java.io.IOException("HTTP ${c.responseCode}")
            RandomAccessFile(part, "rw").use { o ->
                o.setLength(have); o.seek(have)
                c.inputStream.use { i -> val b = ByteArray(1 shl 17); var t = 0L
                    while (me == go) { val n = i.read(b); if (n < 0) break; o.write(b, 0, n); have += n
                        val now = System.currentTimeMillis(); if (now - t > 200) { t = now; set(me, S.Down(have, size)); WorkService.poke(true) } } }
            }
            if (me == go && have < size) throw java.io.IOException("обрыв")
        } finally { c.disconnect() }
    }

    fun stop() { synchronized(this) { go++; state.value = S.Fail("Загрузка остановлена", part.length()) }; WorkService.poke() }
    fun wipe() { synchronized(this) { go++; state.value = S.None }; Heavy.drop(); file.delete(); part.delete() }
}

object Store {
    private const val HF = "https://huggingface.co"
    val giga = Model("giga", "Точный текст", "Русский, казахский и английский, даже вперемешку", "giga/gigaam-multilingual-v2-Q8_0.gguf",
        "$HF/handy-computer/gigaam-multilingual-v2-e2e-rnnt-gguf/resolve/main/gigaam-multilingual-v2-e2e-rnnt-Q8_0.gguf", 827548800L, "7918692c4479aef98a73df426df7d0487919676880f5ce667d8c484413cfaf03")
    val whisper = Model("whisper", "Whisper", "Второе мнение для русского и английского", "whisper/ggml-large-v3-turbo-q8_0.bin",
        "$HF/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q8_0.bin", 874188075L, "317eb69c11673c9de1e1f0d459b253999804ec71ac4c23c17ecf5fbe24e259a1")
    val voices = Model("voices", "Кто говорит", "Разделяет запись по голосам, до восьми человек", "voices/nemotron3-diar-Q8_0.gguf",
        "$HF/handy-computer/Nemotron-3-Diarization-gguf/resolve/main/Nemotron-3-Diarization-Q8_0.gguf", 108664384L, "8bb6dbb3de10c94f2b413e83e0219f6a7c4a86e3a9be3074e2b46e17b9770028")
    val llm = Model("llm", "ИИ для слов", "Советует замену там, где движок колебался между двумя словами", "llm/qwen3.5-0.8b-Q4_K_M.gguf",
        "$HF/unsloth/Qwen3.5-0.8B-GGUF/resolve/main/Qwen3.5-0.8B-Q4_K_M.gguf", 532517120L, "bd258782e35f7f458f8aced1adc053e6e92e89bc735ba3be89d38a06121dc517")
    val all = listOf(giga, whisper, voices, llm)
    val down get() = all.firstOrNull { it.going }

    fun wifi(): Boolean { val c = App.ctx.getSystemService(ConnectivityManager::class.java); return c.getNetworkCapabilities(c.activeNetwork)?.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED) == true }
    fun space() = App.ctx.filesDir.usableSpace
}
