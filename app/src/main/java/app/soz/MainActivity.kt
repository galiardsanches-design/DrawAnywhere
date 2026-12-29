package app.soz

import android.Manifest
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.delay
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.concurrent.thread

class MainActivity : ComponentActivity() {
    /** home, set, lex, dict, note:id или note:id?искомое */
    internal var screen by mutableStateOf("home")
    internal var tick by mutableIntStateOf(0)
    /** Последние вместе присланные записи: их предлагаем соединить */
    internal var pack by mutableStateOf<List<String>>(emptyList())
    private var then: (() -> Unit)? = null
    private val ask = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { r -> tick++; if (r[Manifest.permission.RECORD_AUDIO] == true) then?.invoke(); then = null }
    private val pick = registerForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { l -> open(l) }
    private var out: ByteArray? = null
    private val write = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val u = r.data?.data; val b = out; out = null
        if (r.resultCode == RESULT_OK && u != null && b != null) thread { val ok = runCatching { contentResolver.openOutputStream(u, "wt")!!.use { it.write(b) } }.isSuccess; runOnUiThread { say(if (ok) "Сохранено" else "Не получилось сохранить") } }
    }

    /** Строка внизу: что случилось и как это отменить */
    internal class Toast(val text: String, val act: String?, val end: () -> Unit, val f: () -> Unit)
    internal var toast by mutableStateOf<Toast?>(null)
    internal fun say(text: String, act: String? = null, end: () -> Unit = {}, f: () -> Unit = {}) { toast?.end?.invoke(); toast = Toast(text, act, end, f) }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b); enableEdgeToEdge(); window.isNavigationBarContrastEnforced = false
        Engine.resume(); if (b == null) take(intent)
        setContent { Theme { Root() } }
    }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); take(i) }
    override fun onConfigurationChanged(c: android.content.res.Configuration) { super.onConfigurationChanged(c); enableEdgeToEdge() }
    override fun onResume() { super.onResume(); tick++; seen = true; Alerts.clear() }
    override fun onPause() { super.onPause(); seen = false }

    private fun open(l: List<Uri>) { if (l.isEmpty()) return; val ids = l.map { Engine.open(it) }; if (ids.size == 1) screen = "note:${ids[0]}" else { screen = "home"; pack = ids } }

    @Suppress("DEPRECATION")
    private fun take(i: Intent?) {
        if (i == null) return
        i.getStringExtra("note")?.let { if (Repo.get(it) != null) screen = "note:$it"; return }
        if (i.getBooleanExtra("mic", false)) { mic {}; return }
        open(when (i.action) {
            Intent.ACTION_SEND -> listOfNotNull(i.getParcelableExtra<Uri>(Intent.EXTRA_STREAM))
            Intent.ACTION_SEND_MULTIPLE -> i.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM) ?: emptyList()
            Intent.ACTION_VIEW -> listOfNotNull(i.data)
            else -> return
        })
        i.action = null
    }

    internal fun files() { runCatching { pick.launch(arrayOf("audio/*", "video/*", "application/ogg")) } }
    internal fun mic(go: () -> Unit) {
        val need = buildList { add(Manifest.permission.RECORD_AUDIO); if (Build.VERSION.SDK_INT >= 33) add(Manifest.permission.POST_NOTIFICATIONS) }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) go() else { then = go; ask.launch(need.toTypedArray()) }
    }
    internal fun copy(s: String) = getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Сөз", s))
    internal fun drop(n: Note) { Engine.halt(n.id); Repo.hide(n); say("Удалено", "Вернуть", { Repo.wipe(n) }) { Repo.back(n); Engine.revive(n) } }

    // ---------- сохранение

    private val mime = mapOf("docx" to "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "txt" to "text/plain", "srt" to "application/x-subrip")
    private fun bytes(n: Note, ext: String, times: Boolean) = when (ext) { "docx" -> Export.docx(n, label(n), listOfNotNull(if (n.title.isNotEmpty()) kind(n) else null, whenAt(n.at), if (n.ms > 0) clock(n.ms) else null).joinToString("  ·  "), times); "srt" -> Export.srt(n); else -> Export.txt(n, times) }
    private fun name(n: Note, ext: String) = (n.title.ifEmpty { kind(n) + " " + SimpleDateFormat("d MMMM HH-mm", Locale("ru")).format(Date(n.at)) }).replace(Regex("[\\\\/:*?\"<>|\\n]"), " ").trim().take(80) + "." + ext
    internal fun store(n: Note, ext: String, times: Boolean) { out = bytes(n, ext, times); runCatching { write.launch(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime[ext]).putExtra(Intent.EXTRA_TITLE, name(n, ext))) } }
    internal fun send(n: Note, ext: String, times: Boolean) {
        val d = File(cacheDir, "out").apply { deleteRecursively(); mkdirs() }; val f = File(d, name(n, ext)); f.writeBytes(bytes(n, ext, times)); val u = FileProvider.getUriForFile(this, "app.soz.files", f)
        startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType(mime[ext]).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).apply { clipData = ClipData.newRawUri("", u) }, null))
    }

    // ---------- подписи

    internal fun whenAt(t: Long): String {
        val d = Date(t); val f = { p: String -> SimpleDateFormat(p, Locale("ru")).format(d) }; val day = { x: Long -> SimpleDateFormat("yyyyMMdd", Locale.ROOT).format(Date(x)) }; val now = System.currentTimeMillis()
        return when (day(t)) { day(now) -> "сегодня ${f("HH:mm")}"; day(now - 86400000) -> "вчера ${f("HH:mm")}"; else -> f("d MMMM, HH:mm") }
    }
    internal fun kind(n: Note) = when (n.kind) { "voice" -> "Голосовое"; "dict" -> "Диктовка"; "join" -> "Общий текст"; else -> if (n.name.length in 1..28) n.name else "Аудио" }
    internal fun label(n: Note) = n.title.ifEmpty { kind(n) }
    internal fun status(n: Note) = when (n.st) {
        St.LOAD -> if (n.kind == "join") "Соединяю записи" else if (n.pieces.isEmpty()) "Открываю запись" else "Загружается, текст уже идёт"
        St.FAST -> "Расшифровываю"; St.QUEUE -> "Жду очереди на уточнение"; St.WHISPER -> "Уточняю, ${(n.p * 100).toInt()}%"; St.ERROR -> n.err; St.DONE -> ""
    }

    @Composable private fun Root() {
        Box(Modifier.fillMaxSize().background(C.bg)) {
            AnimatedContent(screen, transitionSpec = {
                val into = initialState == "home" || targetState == "lex"
                (slideInHorizontally(spring(1f, 380f)) { if (into) it / 5 else -it / 5 } + fadeIn(tween(180))) togetherWith (slideOutHorizontally(spring(1f, 380f)) { if (into) -it / 8 else it / 5 } + fadeOut(tween(120)))
            }, label = "screen") { s ->
                when {
                    s.startsWith("note:") -> NoteView(s.drop(5).substringBefore('?'), s.substringAfter('?', "")) { screen = "home" }
                    s == "set" -> SetView { screen = "home" }
                    s == "lex" -> LexView { screen = "set" }
                    s == "dict" -> DictView()
                    else -> Home()
                }
            }
            val g = toast; var was by remember { mutableStateOf(g) }; if (g != null) was = g
            LaunchedEffect(g) { if (g != null) { delay(if (g.act != null) 5000 else 2200); if (toast === g) { toast = null; g.end() } } }
            AnimatedVisibility(g != null, Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(24.dp, 0.dp, 24.dp, 150.dp), enter = fadeIn() + slideInVertically { it / 2 }, exit = fadeOut()) {
                Row(Modifier.clip(CircleShape).background(C.ink).padding(start = 22.dp, end = if (was?.act == null) 22.dp else 8.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically) {
                    T(was?.text ?: "", 14.sp, c = C.inv, lines = 1, m = Modifier.weight(1f, false))
                    was?.act?.let { a -> Spacer(Modifier.width(10.dp)); Box(Modifier.press(a) { val x = toast; toast = null; x?.f?.invoke() }.padding(14.dp, 10.dp)) { T(a, 14.sp, FontWeight.SemiBold, C.hot) } }
                }
            }
        }
    }

    // ---------- диктовка

    @Composable private fun DictView() {
        var text by remember { mutableStateOf("") }; var open by remember { mutableStateOf("") }; var lang by remember { mutableStateOf("") }; var err by remember { mutableStateOf<String?>(null) }
        val mode by remember { mutableStateOf(App.lang) }; var going by remember { mutableStateOf(true) }
        val wav = remember { File(Repo.dir, java.lang.Long.toString(System.currentTimeMillis(), 36) + ".wav") }
        val d = remember {
            Dictation(mode, wav, { c, p, l -> runOnUiThread { if (c.isNotEmpty()) text = (text + " " + c).trim(); open = p; lang = l } }, { e -> runOnUiThread { err = e; going = false } }).also { it.start(DictIme.source?.invoke() ?: MicSource()) }
        }
        var save by remember { mutableStateOf(false) }; var leave by remember { mutableStateOf(false) }
        LaunchedEffect(going) {
            if (going) return@LaunchedEffect
            if (leave) { wav.delete(); screen = "home" }
            else if (err == null || text.isNotBlank()) { val id = Engine.keep(wav, text, d.ms, mode); screen = "note:$id" }
        }
        val close = { if (err != null) screen = "home" else { leave = true; d.cancel() } }
        BackHandler { close() }
        DisposableEffect(Unit) { window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); onDispose { window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); d.stop() } }
        val lv by d.level.collectAsStateWithLifecycle(); var ms by remember { mutableLongStateOf(0L) }; LaunchedEffect(Unit) { while (true) { ms = d.ms; delay(200) } }
        val sc = rememberScrollState(); LaunchedEffect(text, open) { sc.animateScrollTo(Int.MAX_VALUE, tween(260)) }
        Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding(), horizontalAlignment = Alignment.CenterHorizontally) {
            Row(Modifier.fillMaxWidth().padding(14.dp, 10.dp, 24.dp, 0.dp), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Round(R.drawable.i_close, "Отменить запись", bg = Color.Transparent) { close() }
                T(clock(ms), 15.sp, FontWeight.SemiBold, C.dim, tnum = true)
            }
            Column(Modifier.weight(1f).fillMaxWidth().verticalScroll(sc).padding(26.dp, 18.dp)) {
                val c = C
                if (text.isEmpty() && open.isEmpty()) T(err ?: "Говори, текст появится здесь", 24.sp, c = if (err != null) C.hot else C.dim, lh = 34.sp)
                else androidx.compose.foundation.text.BasicText(buildAnnotatedString { append(text); if (text.isNotEmpty() && open.isNotEmpty()) append(" "); withStyle(SpanStyle(color = c.dim)) { append(open) } },
                    style = TextStyle(color = c.ink, fontSize = 24.sp, lineHeight = 36.sp, fontFamily = Mont))
            }
            T(if (save) "Дописываю последние слова" else when (if (text.isEmpty() && open.isEmpty()) "" else lang) { "ru" -> "Слышу русский"; "kk" -> "Қазақша тыңдап тұрмын"; "en" -> "Listening in English"; else -> "" }, 13.sp, c = C.dim)
            Spacer(Modifier.height(8.dp))
            Orb(going && !save, lv, 96.dp, "Закончить диктовку") { if (err != null) screen = "home" else { save = true; d.stop() } }
            Spacer(Modifier.height(10.dp))
        }
    }
    companion object { /** Экран приложения сейчас перед глазами */ @Volatile var seen = false }
}
