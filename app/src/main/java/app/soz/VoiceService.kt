package app.soz

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.os.Build
import android.os.Bundle
import android.os.ParcelFileDescriptor
import android.speech.RecognitionService
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.system.Os
import android.system.OsConstants
import android.system.StructPollfd
import kotlin.math.log10

/**
 * Голос «Сөз» для других клавиатур: стандартная служба распознавания Android, вызывается через SpeechRecognizer.
 * Отдаёт только текст текущего сеанса; записей не создаёт, прежние записи и словарь через неё не видны.
 * Разрешение на микрофон у вызывающего проверяет сам RecognitionService.
 */
class VoiceService : RecognitionService() {
    private class Run(val cb: Callback, val parts: Boolean, val hush: Long) { var d: Dictation? = null; var text = ""; var shown = ""; var mark = 0L; var spoke = false; @Volatile var dead = false }
    private var cur: Run? = null

    override fun onStartListening(i: Intent, cb: Callback) {
        cur?.let { it.dead = true; it.d?.cancel() }; cur = null
        val said = i.getStringExtra(RecognizerIntent.EXTRA_LANGUAGE)?.takeIf { it.isNotBlank() }
        val mode = if (said == null) "auto" else said.lowercase().split('-', '_')[0].takeIf { it in listOf("ru", "kk", "en") }
        if (mode == null) { cb.fail(SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED); return }
        if (Mic.active) { cb.fail(SpeechRecognizer.ERROR_RECOGNIZER_BUSY); return }
        val pipe = if (Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, ParcelFileDescriptor::class.java) else null
        val src: Source = if (pipe != null) {
            if (i.getIntExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, 16000) != 16000 || i.getIntExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1) != 1 || i.getIntExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT) != AudioFormat.ENCODING_PCM_16BIT) { pipe.close(); cb.fail(SpeechRecognizer.ERROR_AUDIO); return }
            PipeSource(pipe)
        } else {
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { cb.fail(SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS); return }
            DictIme.source?.invoke() ?: MicSource(true)
        }
        @Suppress("DEPRECATION") val hush = (i.extras?.get(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS) as? Number)?.toLong() ?: 0L
        val r = Run(cb, i.getBooleanExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false), hush); cur = r
        val d = Dictation(mode, null, { c, p, _ -> heard(r, c, p) }, { e -> done(r, e) }, guest = true)
        r.d = d; d.open = { r.go { readyForSpeech(Bundle()) } }; d.loud = { r.go { rmsChanged(db(it)) } }; d.closed = { r.go { endOfSpeech() } }
        d.start(src)
    }
    override fun onStopListening(cb: Callback) { cur?.d?.stop() }
    override fun onCancel(cb: Callback) { drop() }
    override fun onDestroy() { drop(); super.onDestroy() }
    private fun drop() { cur?.let { it.dead = true; it.d?.cancel() }; cur = null }

    /** Весь текст сеанса целиком: готовые фразы и черновик следующей */
    private fun heard(r: Run, commit: String, partial: String) {
        if (r.dead) return
        if (commit.isNotEmpty()) r.text = join(r.text, commit)
        val t = join(r.text, partial); val at = r.d!!.done
        if (t == r.shown) { if (r.hush > 0 && t.isNotEmpty() && at - r.mark >= r.hush) r.d!!.stop(); return }
        r.shown = t; r.mark = at
        if (!r.spoke) { r.spoke = true; r.go { beginningOfSpeech() } }
        if (r.parts) r.go { partialResults(pack(t)) }
    }
    private fun done(r: Run, err: String?) {
        if (r.dead) return
        r.dead = true; val t = r.text.ifEmpty { r.shown }
        when {
            t.isNotEmpty() -> runCatching { r.cb.results(pack(t)) }
            r.d!!.deaf -> r.cb.fail(SpeechRecognizer.ERROR_AUDIO)
            err != null -> r.cb.fail(SpeechRecognizer.ERROR_CLIENT)
            else -> r.cb.fail(SpeechRecognizer.ERROR_NO_MATCH)
        }
    }

    private fun Run.go(f: Callback.() -> Unit) { if (!dead) runCatching { cb.f() } }
    private fun Callback.fail(e: Int) { runCatching { error(e) } }
    private fun join(a: String, b: String) = if (a.isEmpty()) b else if (b.isEmpty()) a else "$a $b"
    private fun pack(t: String) = Bundle().apply { putStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION, arrayListOf(t)); putFloatArray(SpeechRecognizer.CONFIDENCE_SCORES, floatArrayOf(-1f)) }
    /** Как у остальных служб: от −2 в тишине до 10 на громкой речи */
    private fun db(level: Float) = ((20 * log10(level * 6000f / 32768f + 1e-6f) + 60) / 45 * 12 - 2).coerceIn(-2f, 10f)
}

/** Звук 16 кГц моно PCM16 от вызывающего. После остановки дочитывает то, что уже лежит в трубе */
class PipeSource(private val p: ParcelFileDescriptor) : Source {
    override fun run(alive: () -> Boolean, out: (ShortArray) -> Unit) = p.use {
        val fd = StructPollfd().apply { fd = p.fileDescriptor; events = OsConstants.POLLIN.toShort() }; val b = ByteArray(3200); var have = 0; var tail = 0
        while (true) {
            val on = alive(); if (!on && ++tail > 40) break
            if (Os.poll(arrayOf(fd), if (on) 100 else 0) == 0) { if (on) continue else break }
            val n = Os.read(p.fileDescriptor, b, have, b.size - have); if (n <= 0) break
            have += n; if (have == b.size) { out(pcm(b, have)); have = 0 }
        }
        if (have > 1) out(pcm(b, have))
    }
    private fun pcm(b: ByteArray, n: Int) = ShortArray(n / 2) { ((b[it * 2].toInt() and 255) or (b[it * 2 + 1].toInt() shl 8)).toShort() }
}
