package app.soz

import android.media.AudioFormat
import android.media.MediaCodec
import android.media.MediaDataSource
import android.media.MediaExtractor
import android.media.MediaFormat
import java.io.File
import java.io.InputStream
import java.io.RandomAccessFile

/** Файл, который ещё докачивается: читатель ждёт нужное место, а всё, что уже пришло, получает сразу. */
class Growing(private val f: File) : MediaDataSource() {
    private val lock = Object()
    private val r by lazy { RandomAccessFile(f, "r") }
    @Volatile var have = 0L; private set
    @Volatile private var full = false
    @Volatile private var fail: Throwable? = null

    fun fill(s: InputStream) {
        try {
            s.use { i -> f.outputStream().use { o ->
                val b = ByteArray(1 shl 16)
                while (true) { val n = i.read(b); if (n < 0) break; o.write(b, 0, n); synchronized(lock) { have += n; lock.notifyAll() } }
            } }
        } catch (e: Throwable) { fail = e }
        synchronized(lock) { full = true; lock.notifyAll() }
    }
    fun lose(e: Throwable) { fail = e; synchronized(lock) { full = true; lock.notifyAll() } }
    fun ready() = apply { have = f.length(); full = true }
    fun check() { fail?.let { throw it } }
    val done get() = full

    override fun getSize() = if (full) have else -1L
    override fun readAt(pos: Long, b: ByteArray, off: Int, n: Int): Int {
        if (n == 0) return 0
        synchronized(lock) { while (!full && have <= pos) lock.wait() }
        if (pos >= have) return -1
        synchronized(r) { r.seek(pos); return r.read(b, off, minOf(n.toLong(), have - pos).toInt()) }
    }
    override fun close() { synchronized(lock) { full = true; lock.notifyAll() } }
}

class NoAudio(m: String) : Exception(m)

object Decoder {
    /** Отдаёт звук кусками 16 кГц моно по мере разбора. Возвращает длину в мс, если файл её называет. */
    fun run(src: Growing, alive: () -> Boolean, dur: (Long) -> Unit, out: (FloatArray) -> Unit) {
        val ex = MediaExtractor()
        try {
            try { ex.setDataSource(src) } catch (e: Exception) { src.check(); throw NoAudio("Не получилось открыть этот файл как звук") }
            val t = (0 until ex.trackCount).firstOrNull { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true } ?: throw NoAudio("В этом файле нет звука")
            ex.selectTrack(t)
            val f = ex.getTrackFormat(t); val mime = f.getString(MediaFormat.KEY_MIME)!!
            if (f.containsKey(MediaFormat.KEY_DURATION)) dur(f.getLong(MediaFormat.KEY_DURATION) / 1000)
            val c = MediaCodec.createDecoderByType(mime)
            var rs = 0L; var rate = 0; var ch = 0; var flt = false
            try {
                c.configure(f, null, null, 0); c.start()
                val info = MediaCodec.BufferInfo(); var eof = false; var end = false
                while (!end && alive()) {
                    if (!eof) {
                        val i = c.dequeueInputBuffer(5000)
                        if (i >= 0) {
                            val n = ex.readSampleData(c.getInputBuffer(i)!!, 0)
                            if (n < 0) { eof = true; c.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM) }
                            else { c.queueInputBuffer(i, 0, n, ex.sampleTime.coerceAtLeast(0), 0); ex.advance() }
                        }
                    }
                    val o = c.dequeueOutputBuffer(info, 5000)
                    if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED || (o >= 0 && rate == 0)) {
                        val g = c.outputFormat; val r2 = g.getInteger(MediaFormat.KEY_SAMPLE_RATE); val c2 = g.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
                        flt = g.containsKey(MediaFormat.KEY_PCM_ENCODING) && g.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT
                        if (r2 != rate || c2 != ch) { if (rs != 0L) { out(Native.rsPush(rs, ShortArray(0), 0)); Native.rsFree(rs) }; rate = r2; ch = c2; rs = Native.rsNew(rate, ch) }
                    }
                    if (o >= 0) {
                        if (info.size > 0) {
                            val b = c.getOutputBuffer(o)!!; b.position(info.offset); b.limit(info.offset + info.size); b.order(java.nio.ByteOrder.nativeOrder())
                            val s = if (flt) { val q = b.asFloatBuffer(); ShortArray(q.remaining()) { (q.get() * 32767).coerceIn(-32768f, 32767f).toInt().toShort() } }
                            else { val q = b.asShortBuffer(); ShortArray(q.remaining()).also { q.get(it) } }
                            val x = Native.rsPush(rs, s, s.size); if (x.isNotEmpty()) out(x)
                        }
                        c.releaseOutputBuffer(o, false)
                        if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) end = true
                    }
                }
                if (rs != 0L && alive()) { val x = Native.rsPush(rs, ShortArray(0), 0); if (x.isNotEmpty()) out(x) }
            } finally { if (rs != 0L) Native.rsFree(rs); runCatching { c.stop() }; c.release() }
            src.check()
        } finally { ex.release() }
    }
}
