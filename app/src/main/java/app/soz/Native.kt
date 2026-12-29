package app.soz

/** Движки: TinyASR (в APK) и Whisper (скачивается). Все вызовы тяжёлые, только не с главного потока. */
object Native {
    init { System.loadLibrary("soz") }
    external fun init(dir: String): String?
    external fun pin()
    external fun error(): String
    external fun warm(lang: String)
    external fun fileNew(mode: String, lex: String, bias: Float): Long
    external fun filePush(h: Long, x: FloatArray, n: Int): ByteArray
    external fun fileFinish(h: Long): ByteArray
    external fun fileFree(h: Long)
    external fun liveNew(mode: String, first: String, low: Boolean, lex: String, bias: Float, soft: Boolean): Long
    external fun livePush(h: Long, x: FloatArray, n: Int): ByteArray
    external fun liveFinish(h: Long): ByteArray
    external fun liveFree(h: Long)
    external fun phrase(lang: String, x: FloatArray, lex: String, bias: Float): ByteArray
    external fun rsNew(rate: Int, ch: Int): Long
    external fun rsPush(h: Long, x: ShortArray, n: Int): FloatArray
    external fun rsFree(h: Long)
    external fun wLoad(path: String): Long
    external fun wFree(h: Long)
    external fun wCancel(on: Boolean)
    external fun wTune(h: Long): Int
    external fun wRun(h: Long, x: FloatArray, lang: String, threads: Int, ctx: Int, beam: Int): ByteArray
}
