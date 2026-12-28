package app.soz

import android.media.AudioFormat
import android.media.MediaCodec
import android.media.MediaDataSource
import android.media.MediaExtractor
import android.media.MediaFormat
import java.io.File
import java.io.InputStream
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder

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

/** Голосовые WhatsApp и Telegram: Ogg Opus. Разбираем сами, потому что системный разборщик ждёт почти весь файл. */
private class OggOpus(private val s: Growing) {
    private var at = 0L; private var serial = -1; private val ready = ArrayDeque<ByteArray>(); private var part = ByteArray(0); private var end = false
    val head: ByteArray
    init { head = packet() ?: throw NoAudio("Голосовое пустое"); packet() }

    private fun read(n: Int): ByteArray? { val b = ByteArray(n); var k = 0; while (k < n) { val r = s.readAt(at + k, b, k, n - k); if (r <= 0) return null; k += r }; at += n; return b }
    private fun page() {
        val h = read(27); if (h == null || String(h, 0, 4, Charsets.ISO_8859_1) != "OggS") { end = true; return }
        val b = ByteBuffer.wrap(h).order(ByteOrder.LITTLE_ENDIAN); val id = b.getInt(14); val seg = read(h[26].toInt() and 255); if (seg == null) { end = true; return }
        val body = read(seg.sumOf { it.toInt() and 255 }); if (body == null) { end = true; return }
        if (serial == -1) serial = id; if (id != serial) return
        if (h[5].toInt() and 1 == 0) part = ByteArray(0)
        var p = 0; var n = 0
        for (x in seg) { val l = x.toInt() and 255; n += l; if (l < 255) { ready.addLast(part + body.copyOfRange(p, p + n)); part = ByteArray(0); p += n; n = 0 } }
        if (n > 0) part += body.copyOfRange(p, p + n)
    }
    fun packet(): ByteArray? { while (ready.isEmpty() && !end) page(); return ready.removeFirstOrNull() }

    companion object { fun fits(s: Growing): Boolean { val b = ByteArray(36); var k = 0; while (k < 36) { val r = s.readAt(k.toLong(), b, k, 36 - k); if (r <= 0) return false; k += r }; val t = String(b, Charsets.ISO_8859_1); return t.startsWith("OggS") && "OpusHead" in t } }
}

object Decoder {
    /** Отдаёт звук кусками 16 кГц моно по мере разбора; dur — длина в мс, если файл её называет. */
    fun run(src: Growing, alive: () -> Boolean, dur: (Long) -> Unit, out: (FloatArray) -> Unit) {
        if (OggOpus.fits(src)) {
            val g = OggOpus(src); val h = ByteBuffer.wrap(g.head).order(ByteOrder.LITTLE_ENDIAN); val ns = { v: Long -> ByteBuffer.allocate(8).order(ByteOrder.nativeOrder()).putLong(v).apply { flip() } }
            val f = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_OPUS, 48000, g.head[9].toInt().coerceIn(1, 2))
            f.setByteBuffer("csd-0", ByteBuffer.wrap(g.head)); f.setByteBuffer("csd-1", ns((h.getShort(10).toLong() and 0xffff) * 1_000_000_000 / 48000)); f.setByteBuffer("csd-2", ns(80_000_000))
            var t = 0L
            decode(f, alive, { b -> val p = g.packet(); if (p == null) -1 else { b.clear(); b.put(p); p.size } }, { t += 20_000; t }, out)
            src.check(); return
        }
        val ex = MediaExtractor()
        try {
            try { ex.setDataSource(src) } catch (e: Exception) { src.check(); throw NoAudio("Не получилось открыть этот файл как звук") }
            val t = (0 until ex.trackCount).firstOrNull { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true } ?: throw NoAudio("В этом файле нет звука")
            ex.selectTrack(t); val f = ex.getTrackFormat(t)
            if (f.containsKey(MediaFormat.KEY_DURATION)) dur(f.getLong(MediaFormat.KEY_DURATION) / 1000)
            var pt = 0L
            decode(f, alive, { b -> val n = ex.readSampleData(b, 0); if (n >= 0) { pt = ex.sampleTime.coerceAtLeast(0); ex.advance() }; n }, { pt }, out)
            src.check()
        } finally { ex.release() }
    }

    private fun decode(f: MediaFormat, alive: () -> Boolean, next: (ByteBuffer) -> Int, time: () -> Long, out: (FloatArray) -> Unit) {
            val c = MediaCodec.createDecoderByType(f.getString(MediaFormat.KEY_MIME)!!)
            var rs = 0L; var rate = 0; var ch = 0; var flt = false
            try {
                c.configure(f, null, null, 0); c.start()
                val info = MediaCodec.BufferInfo(); var eof = false; var end = false
                while (!end && alive()) {
                    if (!eof) {
                        val i = c.dequeueInputBuffer(5000)
                        if (i >= 0) {
                            val n = next(c.getInputBuffer(i)!!)
                            if (n < 0) { eof = true; c.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM) }
                            else c.queueInputBuffer(i, 0, n, time(), 0)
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
                            val b = c.getOutputBuffer(o)!!; b.position(info.offset); b.limit(info.offset + info.size); b.order(ByteOrder.nativeOrder())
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
    }
}
