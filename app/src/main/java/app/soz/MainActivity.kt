package app.soz

import android.Manifest
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.media.MediaPlayer
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.WindowManager
import android.view.inputmethod.InputMethodManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.concurrent.thread
import kotlin.math.abs
import kotlin.math.roundToInt

class MainActivity : ComponentActivity() {
    private var screen by mutableStateOf("home")
    private var gone by mutableStateOf<Note?>(null)
    private var tick by mutableIntStateOf(0)
    private var then: (() -> Unit)? = null
    private val ask = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { r -> tick++; if (r[Manifest.permission.RECORD_AUDIO] == true) then?.invoke(); then = null }
    private val pick = registerForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { l -> l.forEachIndexed { i, u -> val id = Engine.open(u); if (i == 0) screen = "note:$id" } }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b); enableEdgeToEdge(); window.isNavigationBarContrastEnforced = false
        Engine.resume(); if (b == null) take(intent)
        setContent { Theme { Root() } }
    }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); take(i) }
    override fun onConfigurationChanged(c: android.content.res.Configuration) { super.onConfigurationChanged(c); enableEdgeToEdge() }
    override fun onResume() { super.onResume(); tick++ }

    @Suppress("DEPRECATION")
    private fun take(i: Intent?) {
        if (i == null) return
        if (i.getBooleanExtra("mic", false)) { mic {}; return }
        val l = when (i.action) {
            Intent.ACTION_SEND -> listOfNotNull(i.getParcelableExtra<Uri>(Intent.EXTRA_STREAM))
            Intent.ACTION_SEND_MULTIPLE -> i.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM) ?: emptyList()
            Intent.ACTION_VIEW -> listOfNotNull(i.data)
            else -> emptyList()
        }
        if (l.isEmpty()) return
        val ids = l.map { Engine.open(it) }
        screen = if (ids.size == 1) "note:${ids[0]}" else "home"
        i.action = null
    }

    private fun mic(go: () -> Unit) {
        val need = buildList { add(Manifest.permission.RECORD_AUDIO); if (Build.VERSION.SDK_INT >= 33) add(Manifest.permission.POST_NOTIFICATIONS) }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) go() else { then = go; ask.launch(need.toTypedArray()) }
    }

    @Composable private fun Root() {
        Box(Modifier.fillMaxSize().background(C.bg)) {
            AnimatedContent(screen, transitionSpec = {
                val into = initialState == "home"
                (slideInHorizontally(spring(1f, 380f)) { if (into) it / 5 else -it / 5 } + fadeIn(tween(180))) togetherWith (slideOutHorizontally(spring(1f, 380f)) { if (into) -it / 8 else it / 5 } + fadeOut(tween(120)))
            }, label = "screen") { s ->
                when {
                    s.startsWith("note:") -> NoteView(s.drop(5)) { screen = "home" }
                    s == "set" -> SetView { screen = "home" }
                    s == "dict" -> DictView()
                    else -> Home()
                }
            }
            // Удалённое можно вернуть
            val g = gone
            LaunchedEffect(g) { if (g != null) { delay(5000); if (gone == g) { gone = null; Repo.wipe(g) } } }
            AnimatedVisibility(g != null, Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 132.dp), enter = fadeIn() + slideInVertically { it / 2 }, exit = fadeOut()) {
                Row(Modifier.clip(CircleShape).background(C.ink).padding(start = 22.dp, end = 8.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically) {
                    T("Удалено", 14.sp, c = C.inv); Spacer(Modifier.width(14.dp))
                    Box(Modifier.press("Вернуть") { gone?.let { Repo.back(it) }; gone = null }.padding(14.dp, 10.dp)) { T("Вернуть", 14.sp, FontWeight.SemiBold, C.hot) }
                }
            }
        }
    }

    // ---------- главный экран

    @Composable private fun Home() {
        val notes by Repo.notes.collectAsStateWithLifecycle()
        Box(Modifier.fillMaxSize()) {
            LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp, 0.dp, 20.dp, 190.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                item("top") {
                    Row(Modifier.fillMaxWidth().statusBarsPadding().padding(4.dp, 26.dp, 0.dp, 14.dp), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                        T("Сөз", 38.sp, FontWeight.Bold); Round(R.drawable.i_gear, "Настройки") { screen = "set" }
                    }
                }
                item("setup") { Setup(notes.isEmpty()) }
                items(notes, { it.id }) { n -> Box(Modifier.animateItem()) { Swipe({ gone?.let { Repo.wipe(it) }; Engine.halt(n.id); Repo.hide(n); gone = n }) { Card(n) } } }
                if (notes.isEmpty()) item("empty") {
                    Column(Modifier.padding(4.dp, 22.dp, 24.dp, 0.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        T("Голосовое из WhatsApp", 17.sp, FontWeight.SemiBold)
                        T("Удержи голосовое, нажми «Поделиться» и выбери «Сөз». Текст начнёт появляться сразу.", 15.sp, c = C.dim, lh = 23.sp)
                    }
                }
            }
            Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(210.dp).background(Brush.verticalGradient(listOf(C.bg.copy(alpha = 0f), C.bg.copy(alpha = .92f), C.bg))))
            Row(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().fillMaxWidth().padding(30.dp, 0.dp, 30.dp, 6.dp), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Round(R.drawable.i_file, "Открыть аудиофайл", 56.dp) { runCatching { pick.launch(arrayOf("audio/*", "video/*", "application/ogg")) } }
                Orb(false, 0f, 84.dp, "Начать диктовку") { mic { screen = "dict" } }
                Round(R.drawable.i_keyboard, "Диктовка в другие приложения", 56.dp) { screen = "set" }
            }
        }
    }

    @Composable private fun Setup(first: Boolean) {
        val s by Store.state.collectAsStateWithLifecycle()
        var hide by remember { mutableStateOf(App.prefs.getBoolean("later", false)) }
        AnimatedVisibility(s !is Store.S.Have && (!hide || s is Store.S.Down)) {
            Column(Modifier.fillMaxWidth().clip(Shape).background(C.card).padding(20.dp)) { ModelBody(s) { hide = true; App.prefs.edit().putBoolean("later", true).apply() } }
        }
    }

    @Composable private fun ModelBody(s: Store.S, later: (() -> Unit)?) {
        T("Whisper для точного текста", 17.sp, FontWeight.SemiBold)
        Spacer(Modifier.height(6.dp))
        when (s) {
            is Store.S.Down -> {
                T(if (s.wait) "Жду сеть, продолжу с того же места" else "${s.have / 1000000} из ${s.all / 1000000} МБ", 14.sp, c = C.dim, tnum = true)
                Spacer(Modifier.height(16.dp)); Bar(s.have.toFloat() / s.all); Spacer(Modifier.height(14.dp))
                Pill("Остановить", bg = C.line, fg = C.ink) { Store.stop() }
            }
            is Store.S.Have -> T("Скачан и работает без интернета", 14.sp, c = C.dim)
            else -> {
                T((if (s is Store.S.Fail) s.why + ". " else "") + "Диктовка и быстрый текст работают уже сейчас. Whisper скачивается один раз, ${Store.SIZE / 1000000} МБ" + (if (Store.wifi()) "." else ". Сейчас ты не в Wi-Fi."), 14.sp, c = C.dim, lh = 21.sp)
                Spacer(Modifier.height(16.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Pill(if (s is Store.S.Fail && s.have > 0) "Продолжить" else "Скачать", R.drawable.i_down) { Store.start() }
                    if (later != null) { Spacer(Modifier.width(6.dp)); Box(Modifier.press("Позже", on = later).padding(16.dp, 14.dp)) { T("Позже", 15.sp, FontWeight.SemiBold, C.dim) } }
                }
            }
        }
    }

    /** Свайп влево удаляет */
    @Composable private fun Swipe(del: () -> Unit, body: @Composable () -> Unit) {
        val x = remember { Animatable(0f) }; val go = rememberCoroutineScope(); val h = LocalHapticFeedback.current; var armed by remember { mutableStateOf(false) }
        Box {
            Box(Modifier.matchParentSize().padding(end = 26.dp), Alignment.CenterEnd) { val k = (abs(x.value) / 260f).coerceIn(0f, 1f); Box(Modifier.graphicsLayer { alpha = k; val q = if (armed) 1.15f else .7f + .3f * k; scaleX = q; scaleY = q }) { I(R.drawable.i_trash, 24.dp, C.hot) } }
            Box(Modifier.offset { IntOffset(x.value.roundToInt(), 0) }.pointerInput(Unit) {
                detectHorizontalDragGestures(onDragEnd = { go.launch { if (armed) { x.animateTo(-size.width * 1.1f, tween(180)); del() } else x.animateTo(0f, spring(.75f, 500f)) } }, onDragCancel = { go.launch { x.animateTo(0f) } }) { ch, dx ->
                    ch.consume(); go.launch { x.snapTo((x.value + dx).coerceIn(-size.width.toFloat(), 0f)) }
                    val a = x.value < -size.width * .32f; if (a != armed) { armed = a; h.performHapticFeedback(HapticFeedbackType.LongPress) }
                }
            }) { body() }
        }
    }

    private fun whenAt(t: Long): String {
        val d = Date(t); val f = { p: String -> SimpleDateFormat(p, Locale("ru")).format(d) }; val day = { x: Long -> SimpleDateFormat("yyyyMMdd", Locale.ROOT).format(Date(x)) }; val now = System.currentTimeMillis()
        return when (day(t)) { day(now) -> "сегодня ${f("HH:mm")}"; day(now - 86400000) -> "вчера ${f("HH:mm")}"; else -> f("d MMMM, HH:mm") }
    }
    private fun kind(n: Note) = when (n.kind) { "voice" -> "Голосовое"; "dict" -> "Диктовка"; else -> if (n.name.length in 1..28) n.name else "Аудио" }
    private fun status(n: Note) = when (n.st) {
        St.LOAD -> if (n.pieces.isEmpty()) "Открываю запись" else "Загружается, текст уже идёт"
        St.FAST -> "Расшифровываю"; St.QUEUE -> "Жду очереди к Whisper"; St.WHISPER -> "Whisper уточняет, ${(n.p * 100).toInt()}%"; St.ERROR -> n.err; St.DONE -> ""
    }

    @Composable private fun Card(n: Note) {
        Column(Modifier.press { screen = "note:${n.id}" }.fillMaxWidth().clip(Shape).background(C.card).padding(20.dp, 18.dp)) {
            val t = n.text.replace('\n', ' ')
            T(t.ifBlank { if (n.busy) "…" else if (n.st == St.ERROR) "Не получилось" else "Речи не слышно" }, 16.sp, lines = 3, lh = 24.sp, c = if (t.isBlank()) C.dim else C.ink)
            Spacer(Modifier.height(10.dp))
            T(listOfNotNull(kind(n), if (n.ms > 0) clock(n.ms) else null, whenAt(n.at)).joinToString("  ·  "), 12.5.sp, c = C.dim, lines = 1, tnum = true)
            AnimatedVisibility(n.busy || n.st == St.ERROR) { Column(Modifier.padding(top = 12.dp)) { if (n.busy) { Bar(n.p); Spacer(Modifier.height(8.dp)) }; T(status(n), 12.5.sp, c = if (n.st == St.ERROR) C.hot else C.dim, tnum = true) } }
        }
    }

    // ---------- запись и её текст

    @Composable private fun NoteView(id: String, back: () -> Unit) {
        BackHandler(onBack = back)
        val all by Repo.notes.collectAsStateWithLifecycle(); val n = all.firstOrNull { it.id == id } ?: run { LaunchedEffect(Unit) { back() }; return }
        val ctx = LocalContext.current; val hap = LocalHapticFeedback.current
        val pl = remember(id) { mutableStateOf<MediaPlayer?>(null) }; var play by remember { mutableStateOf(false) }; var at by remember { mutableLongStateOf(0L) }
        DisposableEffect(id) { onDispose { pl.value?.release(); pl.value = null } }
        LaunchedEffect(play) { while (play) { at = runCatching { pl.value?.currentPosition?.toLong() }.getOrNull() ?: at; delay(60) } }
        fun toggle(from: Long? = null) {
            val p = pl.value ?: runCatching { MediaPlayer().apply { setDataSource(Repo.audio(n).path); prepare(); setOnCompletionListener { play = false; at = 0 } } }.getOrNull() ?: return
            pl.value = p
            if (from != null) { p.seekTo(from, MediaPlayer.SEEK_CLOSEST); at = from; p.start(); play = true } else if (play) { p.pause(); play = false } else { p.start(); play = true }
        }
        val list = rememberLazyListState()
        Column(Modifier.fillMaxSize().statusBarsPadding()) {
            Row(Modifier.fillMaxWidth().padding(14.dp, 10.dp, 20.dp, 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Round(R.drawable.i_back, "Назад", bg = Color.Transparent, on = back)
                Column(Modifier.weight(1f).padding(start = 4.dp)) { T(kind(n), 17.sp, FontWeight.SemiBold, lines = 1); T(whenAt(n.at), 12.5.sp, c = C.dim, tnum = true) }
                if (n.st != St.LOAD && n.st != St.ERROR) Row(Modifier.press("Слушать") { toggle() }.clip(CircleShape).background(C.card).height(44.dp).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically) {
                    AnimatedContent(play, transitionSpec = { (scaleIn() + fadeIn()) togetherWith (scaleOut() + fadeOut()) }, label = "pl") { I(if (it) R.drawable.i_pause else R.drawable.i_play, 18.dp) }
                    Spacer(Modifier.width(9.dp)); T(clock(if (play || at > 0) at else n.ms), 14.sp, FontWeight.SemiBold, tnum = true)
                }
            }
            AnimatedVisibility(n.busy || n.st == St.ERROR) { Column(Modifier.padding(24.dp, 8.dp)) { if (n.busy) Bar(n.p); Spacer(Modifier.height(8.dp)); T(status(n), 13.sp, c = if (n.st == St.ERROR) C.hot else C.dim, tnum = true, lh = 19.sp) } }
            LazyColumn(Modifier.weight(1f).fillMaxWidth(), list, contentPadding = PaddingValues(24.dp, 14.dp, 24.dp, 30.dp)) {
                val l = n.pieces.withIndex().filter { it.value.text.isNotBlank() }
                if (l.isEmpty() && n.draft.isNotBlank()) item("draft") { T(n.draft, 18.sp, lh = 29.sp) }
                if (l.isEmpty() && n.draft.isBlank() && n.st == St.DONE) item("none") { T("Речи не слышно", 18.sp, c = C.dim) }
                itemsIndexed(l, { _, x -> x.index }) { k, (_, x) ->
                    val cur = (play || at > 0) && at * 16 in x.a..x.b
                    val wait = n.st == St.WHISPER && !x.whisper && x.lang in Whisper.LANGS || !x.done && n.busy
                    val al by animateFloatAsState(if (wait) .58f else 1f, tween(400), label = "al")
                    val gap = k > 0 && (x.lang != l[k - 1].value.lang || x.a - l[k - 1].value.b > 32000)
                    Column(Modifier.animateItem(fadeInSpec = tween(260)).fillMaxWidth().padding(top = if (k == 0) 0.dp else if (gap) 22.dp else 12.dp).pointerInput(x.text) {
                        detectTapGestures(onTap = { toggle(x.a / 16) }, onLongPress = { copy(x.text); hap.performHapticFeedback(HapticFeedbackType.LongPress) })
                    }) {
                        T(clock(x.a / 16), 11.5.sp, FontWeight.SemiBold, if (cur) C.hot else C.dim.copy(alpha = .75f), tnum = true)
                        Spacer(Modifier.height(3.dp))
                        AnimatedContent(x.text, transitionSpec = { fadeIn(tween(240)) togetherWith fadeOut(tween(160)) using SizeTransform(false) }, label = "tx") { T(it, 18.sp, m = Modifier.alpha(al), lh = 29.sp) }
                    }
                }
            }
            Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(20.dp, 6.dp, 20.dp, 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                if (n.st != St.LOAD || n.err.isNotEmpty()) { Langs(n.mode, Modifier.padding(bottom = 14.dp)) { if (it != n.mode) { pl.value?.pause(); play = false; Engine.again(id, it) } } }
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    var ok by remember { mutableStateOf(false) }; LaunchedEffect(ok) { if (ok) { delay(1600); ok = false } }
                    AnimatedContent(ok, Modifier.weight(1f), transitionSpec = { fadeIn(tween(160)) togetherWith fadeOut(tween(160)) }, label = "ok") { o ->
                        Pill(if (o) "Скопировано" else "Скопировать", if (o) R.drawable.i_check else R.drawable.i_copy, Modifier.fillMaxWidth()) { if (n.text.isNotBlank()) { copy(n.text); ok = true } }
                    }
                    Spacer(Modifier.width(10.dp))
                    Round(R.drawable.i_share, "Поделиться текстом", 52.dp) { if (n.text.isNotBlank()) ctx.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, n.text), null)) }
                }
            }
        }
    }
    private fun copy(s: String) = getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("Сөз", s))

    // ---------- диктовка

    @Composable private fun DictView() {
        var text by remember { mutableStateOf("") }; var open by remember { mutableStateOf("") }; var lang by remember { mutableStateOf("") }; var err by remember { mutableStateOf<String?>(null) }
        var mode by remember { mutableStateOf(App.lang) }; var going by remember { mutableStateOf(true) }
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

    // ---------- настройки

    @Composable private fun SetView(back: () -> Unit) {
        BackHandler(onBack = back)
        val s by Store.state.collectAsStateWithLifecycle(); var lang by remember { mutableStateOf(App.lang) }
        val imm = getSystemService(InputMethodManager::class.java)
        val kb = remember(tick) { imm.enabledInputMethodList.any { it.packageName == packageName } }; val mc = remember(tick) { checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).statusBarsPadding().navigationBarsPadding().padding(20.dp, 10.dp, 20.dp, 30.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(Modifier.padding(bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) { Box(Modifier.offset(x = (-6).dp)) { Round(R.drawable.i_back, "Назад", bg = Color.Transparent, on = back) }; T("Настройки", 22.sp, FontWeight.Bold) }
            Block {
                T("Диктовка в других приложениях", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(6.dp))
                T(if (!mc) "Нужен микрофон." else if (!kb) "Включи «Сөз: диктовка» в списке клавиатур. Телефон предупредит о вводе текста, так он делает для любой клавиатуры." else "Готово. В любом поле переключи клавиатуру на «Сөз: диктовка» и говори. Свайп влево стирает слово, вправо возвращает.", 14.sp, c = C.dim, lh = 21.sp)
                Spacer(Modifier.height(16.dp))
                if (!mc) Pill("Разрешить микрофон", R.drawable.i_mic) { mic { tick++ } }
                else if (!kb) Pill("Включить", R.drawable.i_keyboard) { startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)) }
                else Pill("Выбрать клавиатуру", R.drawable.i_keyboard, bg = C.line, fg = C.ink) { imm.showInputMethodPicker() }
            }
            Block {
                ModelBody(s, null)
                if (s is Store.S.Have) {
                    var on by remember { mutableStateOf(App.prefs.getBoolean("whisper", true)) }; var sure by remember { mutableStateOf(false) }
                    Spacer(Modifier.height(14.dp))
                    Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) { T("Уточнять записи Whisper", 15.sp); Tog(on) { on = !on; App.prefs.edit().putBoolean("whisper", on).apply() } }
                    Spacer(Modifier.height(10.dp))
                    Box(Modifier.press("Удалить модель") { if (sure) thread { Store.wipe() } else sure = true }.padding(vertical = 8.dp)) { T(if (sure) "Точно удалить ${Store.SIZE / 1000000} МБ?" else "Удалить модель", 14.sp, FontWeight.SemiBold, if (sure) C.hot else C.dim) }
                }
            }
            Block { T("Язык по умолчанию", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(6.dp)); T("«Авто» сам различает казахский, русский и английский, в том числе внутри одной записи.", 14.sp, c = C.dim, lh = 21.sp); Spacer(Modifier.height(14.dp)); Box(Modifier.offset(x = (-2).dp)) { Langs(lang) { lang = it; App.lang = it } } }
            val sp = listOf("live" to "Диктовка", "fast" to "Быстрый текст", "whisper" to "Whisper").filter { App.rtf(it.first) > 0 }
            if (sp.isNotEmpty()) Block {
                T("Скорость на этом телефоне", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(10.dp))
                sp.forEach { (k, n) -> val r = App.rtf(k); Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), Arrangement.SpaceBetween) { T(n, 14.sp, c = C.dim); T(if (k == "live") (if (r < .9f) "успевает за речью" else "отстаёт от речи") else "минута за ${(r * 60).roundToInt().coerceAtLeast(1)} с", 14.sp, FontWeight.SemiBold, tnum = true) } }
            }
            T("Версия ${packageManager.getPackageInfo(packageName, 0).versionName}. Внутри Whisper (OpenAI, MIT), whisper.cpp (MIT), TinyASR (GPL-3.0), Silero VAD (MIT). Из-за TinyASR приложение распространяется по GPL-3.0: если отдаёшь его другим, открой исходный код.", 12.sp, c = C.dim, lh = 18.sp, m = Modifier.padding(6.dp, 10.dp))
        }
    }
    @Composable private fun Block(b: @Composable ColumnScope.() -> Unit) = Column(Modifier.fillMaxWidth().clip(Shape).background(C.card).padding(20.dp), content = b)
    @Composable private fun Tog(on: Boolean, f: () -> Unit) {
        val x by animateFloatAsState(if (on) 1f else 0f, spring(.7f, 600f), label = "tg")
        Box(Modifier.press("Переключатель", on = f).size(52.dp, 32.dp).clip(CircleShape).background(androidx.compose.ui.graphics.lerp(C.line, C.hot, x))) { Box(Modifier.offset(x = (4 + 20 * x).dp, y = 4.dp).size(24.dp).clip(CircleShape).background(Color.White)) }
    }
}
