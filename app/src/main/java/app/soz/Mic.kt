package app.soz

import android.annotation.SuppressLint
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import kotlinx.coroutines.flow.MutableStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.LinkedBlockingQueue
import kotlin.concurrent.thread
import kotlin.math.sqrt

/** Живая диктовка: микрофон → движок → готовые фразы и черновик следующей. Текст обновляется примерно три раза в секунду. */
class Dictation(private val mode: String, private val wav: File?, private val on: (commit: String, partial: String, lang: String) -> Unit, private val end: (String?) -> Unit) {
    val level = MutableStateFlow(0f)
    @Volatile private var go = true
    @Volatile private var drop = false
    private val q = LinkedBlockingQueue<ShortArray>()
    @Volatile var ms = 0L; private set

    /** Источник звука; в проверках подменяется */
    fun start(src: Source = MicSource()) {
        Mic.active = true; WorkService.poke()
        thread(name = "mic") {
            var err: String? = null
            try { src.run({ go }) { q.put(it); var e = 0.0; for (v in it) e += v.toDouble() * v; level.value = (sqrt(e / it.size) / 6000).toFloat().coerceAtMost(1f); ms += it.size / 16 } }
            catch (e: Throwable) { err = "Микрофон не включился. Возможно, его занимает другое приложение." }
            fault = err; q.put(ShortArray(0)); level.value = 0f
        }
        thread(name = "live") { work() }
    }
    @Volatile private var fault: String? = null

    private fun work() {
        var h = 0L; var err: String? = null; var out: RandomAccessFile? = null
        try {
            App.engine(); Native.pin()
            h = Native.liveNew(mode, App.lastLang, App.lowCpu, Lex.lines(), Lex.bias, Lex.soft); if (h == 0L) throw IllegalStateException(Native.error())
            out = wav?.let { RandomAccessFile(it, "rw").apply { setLength(0); write(ByteArray(44)) } }
            var busy = 0L; var audio = 0L; var fin = false
            while (!fin) {
                val l = arrayListOf(q.take()); if (q.size < 12) q.drainTo(l, 2) else q.drainTo(l, 9)
                fin = l.any { it.isEmpty() }
                val n = l.sumOf { it.size }
                if (n > 0) {
                    val x = FloatArray(n); val b = ByteBuffer.allocate(n * 2).order(ByteOrder.LITTLE_ENDIAN); var k = 0
                    for (s in l) for (v in s) { x[k++] = v / 32768f; b.putShort(v) }
                    out?.write(b.array())
                    if (!drop) { val t = System.nanoTime(); val r = Native.livePush(h, x, n); busy += System.nanoTime() - t; audio += n; give(r) }
                }
            }
            if (!drop) give(Native.liveFinish(h))
            App.speed("live", busy / 1e9, audio / 16000.0)
            // Не успевает за речью: в следующий раз считаем экономнее
            if (audio > 16000 * 8 && busy / 1e9 > audio / 16000.0 * .85) App.lowCpu = true
            err = fault
        } catch (e: Throwable) { err = e.message ?: e.toString() } finally {
            go = false
            if (h != 0L) Native.liveFree(h)
            out?.use { val n = (it.length() - 44).toInt(); it.seek(0); it.write(Wav.head(n)) }
            Mic.active = false; WorkService.poke()
            end(err)
        }
    }
    private val num = Num.Flow(); private val nums = Fix.doNum
    private val soft = Lex.soft
    private fun give(r: ByteArray) {
        val j = JSONObject(String(r)); val l = j.getString("lang"); if (l != App.lastLang) App.lastLang = l; val a = j.getJSONArray("said")
        val t = (0 until a.length()).flatMap { k -> a.getJSONObject(k).run { val w = Heard.pairs(getJSONArray("w")); if (soft) Lex.soft(w, Heard.pairs(getJSONArray("x"))) else w } }.joinToString(" ") { it.t }
        on(if (nums) num.fix(t, l) else t, j.getString("partial"), l)
    }
    fun stop() { go = false }
    fun cancel() { drop = true; go = false }
}

object Wav {
    fun head(n: Int) = ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN).apply {
        put("RIFF".toByteArray()); putInt(36 + n); put("WAVEfmt ".toByteArray()); putInt(16); putShort(1); putShort(1); putInt(16000); putInt(32000); putShort(2); putShort(16); put("data".toByteArray()); putInt(n) }.array()
}

fun interface Source { fun run(alive: () -> Boolean, out: (ShortArray) -> Unit) }

object Mic { @Volatile var active = false }

class MicSource : Source {
    @SuppressLint("MissingPermission")
    override fun run(alive: () -> Boolean, out: (ShortArray) -> Unit) {
        val min = AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
        val r = AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, 16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, maxOf(min, 32000))
        try {
            check(r.state == AudioRecord.STATE_INITIALIZED); r.startRecording(); check(r.recordingState == AudioRecord.RECORDSTATE_RECORDING)
            while (alive()) { val b = ShortArray(1600); val n = r.read(b, 0, b.size); if (n < 0) error("read $n"); if (n > 0) out(if (n == b.size) b else b.copyOf(n)) }
        } finally { runCatching { r.stop() }; r.release() }
    }
}
