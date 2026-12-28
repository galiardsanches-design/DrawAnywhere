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

/** Модель Whisper: скачивается один раз, докачивается после обрыва, проверяется по контрольной сумме. */
object Store {
    const val SIZE = 874188075L
    const val SHA = "317eb69c11673c9de1e1f0d459b253999804ec71ac4c23c17ecf5fbe24e259a1"
    private const val NAME = "ggml-large-v3-turbo-q8_0.bin"
    private const val URL_ = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/$NAME"

    sealed interface S { object None : S; data class Down(val have: Long, val all: Long, val wait: Boolean = false) : S; data class Fail(val why: String, val have: Long) : S; object Have : S }
    val file by lazy { File(App.ctx.filesDir, "whisper/$NAME").apply { parentFile!!.mkdirs() } }
    private val part by lazy { File(file.path + ".part") }
    val state by lazy { MutableStateFlow(if (file.exists()) S.Have else if (part.exists()) S.Fail("Загрузка остановлена", part.length()) else S.None) }
    @Volatile private var go = 0

    fun wifi(): Boolean { val c = App.ctx.getSystemService(ConnectivityManager::class.java); return c.getNetworkCapabilities(c.activeNetwork)?.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED) == true }
    fun space() = App.ctx.filesDir.usableSpace

    fun start(url: String = URL_, size: Long = SIZE, sha: String = SHA) {
        if (state.value is S.Down) return
        if (space() < size - part.length() + (200L shl 20)) { state.value = S.Fail("Не хватает места: нужно ${(size - part.length()) / 1000000 + 200} МБ", part.length()); return }
        val me = ++go; state.value = S.Down(part.length(), size); WorkService.poke()
        thread(name = "download") {
            var tries = 0
            while (me == go) {
                try {
                    get(me, url, size); break
                } catch (e: Exception) {
                    if (me != go) return@thread
                    if (++tries > 40) { state.value = S.Fail("Сеть пропала. Продолжить можно с того же места.", part.length()); WorkService.poke(); return@thread }
                    state.value = S.Down(part.length(), size, true); Thread.sleep(minOf(30_000L, 1500L * tries))
                }
            }
            if (me != go) return@thread
            val d = MessageDigest.getInstance("SHA-256"); part.inputStream().use { i -> val b = ByteArray(1 shl 20); while (true) { val n = i.read(b); if (n < 0) break; d.update(b, 0, n) } }
            if (d.digest().joinToString("") { "%02x".format(it) } == sha && part.renameTo(file)) state.value = S.Have
            else { part.delete(); state.value = S.Fail("Файл пришёл повреждённым, скачай ещё раз", 0) }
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
                        val now = System.currentTimeMillis(); if (now - t > 200) { t = now; state.value = S.Down(have, size); WorkService.poke(true) } } }
            }
            if (me == go && have < size) throw java.io.IOException("обрыв")
        } finally { c.disconnect() }
    }

    fun stop() { go++; state.value = S.Fail("Загрузка остановлена", part.length()); WorkService.poke() }
    fun wipe() { go++; Whisper.drop(); file.delete(); part.delete(); App.prefs.edit().remove("threads").apply(); state.value = S.None }
}
