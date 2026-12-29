package app.soz

import android.app.Application
import android.content.Context
import android.content.SharedPreferences
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.zip.GZIPInputStream
import kotlin.concurrent.thread

class App : Application() {
    override fun onCreate() {
        super.onCreate()
        ctx = this
        prefs = getSharedPreferences("soz", Context.MODE_PRIVATE)
        Lex.load(); Repo.loadFolders(); Repo.load()
        thread(name = "init") { boot() }
    }

    private fun boot() {
        try {
            val d = File(filesDir, "m1"); val ok = File(d, "ok")
            if (!ok.exists()) {
                d.mkdirs()
                // Модели лежат в APK сжатыми, распаковываем один раз
                listOf("en-ru-uk.tzf", "kk-ky.tzf", "silero_vad.onnx", "tinylid.bin", "vad.bin").map { n ->
                    thread { GZIPInputStream(assets.open("m/$n.z"), 1 shl 16).use { i -> File(d, n).outputStream().use { i.copyTo(it, 1 shl 16) } } }
                }.forEach { it.join() }
                ok.createNewFile()
            }
            fault = Native.init(d.path)
        } catch (e: Throwable) { fault = e.toString() }
        ready.countDown()
        if (fault == null) { Native.warm("ru"); Native.warm("kk") }
    }

    companion object {
        lateinit var ctx: App
        lateinit var prefs: SharedPreferences
        private val ready = CountDownLatch(1)
        @Volatile var fault: String? = null
        /** Ждёт движок; ошибка, если он не поднялся */
        fun engine() { ready.await(); fault?.let { throw IllegalStateException("Движок не запустился: $it") } }

        var lang: String
            get() = prefs.getString("lang", "auto")!!
            set(v) { prefs.edit().putString("lang", v).apply() }
        /** Уточнять точным движком; слушать обоими; делить каждую запись по голосам */
        var exact: Boolean get() = prefs.getBoolean("exact", true); set(v) { prefs.edit().putBoolean("exact", v).apply() }
        var best: Boolean get() = prefs.getBoolean("best", false); set(v) { prefs.edit().putBoolean("best", v).apply() }
        var ai: Boolean get() = prefs.getBoolean("ai", true); set(v) { prefs.edit().putBoolean("ai", v).apply() }
        var split: Boolean get() = prefs.getBoolean("split", false); set(v) { prefs.edit().putBoolean("split", v).apply() }
        var lastLang: String
            get() = prefs.getString("last", "ru")!!
            set(v) { prefs.edit().putString("last", v).apply() }
        var lowCpu: Boolean
            // Средние процессоры (быстрое ядро ниже 2,8 ГГц) сразу считают экономнее: черновик обновляется раз в 0,6 с вместо 0,3
            get() = prefs.getBoolean("low", slowCpu)
            set(v) { prefs.edit().putBoolean("low", v).apply() }
        private val slowCpu by lazy { ((0..15).mapNotNull { runCatching { File("/sys/devices/system/cpu/cpu$it/cpufreq/cpuinfo_max_freq").readText().trim().toLong() }.getOrNull() }.maxOrNull() ?: 0L) < 2_800_000L }
        /** Сколько секунд работы уходит на секунду звука: замерено на этом телефоне */
        fun speed(key: String, work: Double, audio: Double) {
            if (audio < 3) return
            val old = prefs.getFloat("rtf_$key", 0f); val now = (work / audio).toFloat()
            prefs.edit().putFloat("rtf_$key", if (old == 0f) now else old * .7f + now * .3f).apply()
        }
        fun rtf(key: String) = prefs.getFloat("rtf_$key", 0f)
    }
}
