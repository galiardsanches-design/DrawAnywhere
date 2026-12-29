package app.soz

import androidx.activity.compose.BackHandler
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.roundToInt

/** Все записи: поиск, папки, выбор нескольких */
@Composable internal fun MainActivity.Home() {
    val notes by Repo.notes.collectAsStateWithLifecycle(); val fs by Repo.folders.collectAsStateWithLifecycle(); val list = rememberLazyListState()
    var find by remember { mutableStateOf<String?>(null) }; var folder by remember { mutableStateOf(App.prefs.getString("at", "")!!) }; var sel by remember { mutableStateOf<List<String>>(emptyList()) }; var move by remember { mutableStateOf(false) }
    BackHandler(find != null || sel.isNotEmpty()) { if (sel.isNotEmpty()) sel = emptyList() else find = null }
    val used = fs.filter { f -> notes.any { it.folder == f } }; if (folder.isNotEmpty() && folder !in used && notes.isNotEmpty()) folder = ""
    val q = Txt.loose((find ?: "").trim())
    val show = remember(notes, folder, q) { notes.filter { (folder.isEmpty() || it.folder == folder) && (q.length < 2 || q in Txt.loose(it.title + " " + label(it) + " " + it.text)) } }
    Box(Modifier.fillMaxSize()) {
        LazyColumn(Modifier.fillMaxSize(), list, contentPadding = PaddingValues(20.dp, 0.dp, 20.dp, 230.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            item("head") {
                Column(Modifier.statusBarsPadding()) {
                    AnimatedContent(find != null, Modifier.fillMaxWidth().padding(top = 26.dp, bottom = 14.dp).height(48.dp), transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(120)) }, label = "find") { f ->
                        if (f) Row(Modifier.fillMaxSize().clip(CircleShape).background(C.card).padding(start = 18.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically) { I(R.drawable.i_search, 18.dp, C.dim); Spacer(Modifier.width(12.dp)); Field(find ?: "", "Искать в записях", Modifier.weight(1f), focus = true) { find = it }; Round(R.drawable.i_close, "Закрыть поиск", 40.dp, bg = Color.Transparent) { find = null } }
                        else Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically) { T("Сөз", 38.sp, FontWeight.Bold, m = Modifier.padding(start = 4.dp).weight(1f)); if (notes.isNotEmpty()) { Round(R.drawable.i_search, "Поиск") { find = "" }; Spacer(Modifier.width(8.dp)) }; Round(R.drawable.i_gear, "Настройки") { screen = "set" } }
                    }
                    AnimatedVisibility(used.isNotEmpty()) { Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(bottom = 6.dp), Arrangement.spacedBy(8.dp)) { (listOf("") + used).forEach { f -> Chip(f.ifEmpty { "Все" }, folder == f) { folder = f; App.prefs.edit().putString("at", f).apply() } } } }
                }
            }
            if (find == null) item("setup") { Setup() }
            val pk = pack.filter { p -> notes.any { it.id == p } }
            if (pk.size > 1 && find == null) item("pack") {
                Row(Modifier.animateItem().fillMaxWidth().clip(Shape).background(C.card).padding(20.dp, 14.dp, 10.dp, 14.dp), verticalAlignment = Alignment.CenterVertically) { T("Прислано вместе: ${pk.size}", 15.sp, FontWeight.SemiBold, m = Modifier.weight(1f)); Chip("В один текст", true, R.drawable.i_join) { pack = emptyList(); screen = "note:" + Engine.join(pk) }; Round(R.drawable.i_close, "Не надо", 40.dp, bg = Color.Transparent, tint = C.dim) { pack = emptyList() } }
            }
            items(show, { it.id }) { n -> Box(Modifier.animateItem()) { Swipe(sel.isEmpty(), { drop(n) }) { Card(n, q, n.id in sel, sel.isNotEmpty(), { if (sel.isNotEmpty()) sel = if (n.id in sel) sel - n.id else sel + n.id else screen = "note:${n.id}" + if (q.length > 1) "?${find!!.trim()}" else "" }) { sel = if (n.id in sel) sel - n.id else sel + n.id } } } }
            if (show.isEmpty() && notes.isNotEmpty() && q.length > 1) item("nothing") { T("Ничего не нашлось", 16.sp, c = C.dim, m = Modifier.padding(4.dp, 18.dp)) }
            if (notes.isEmpty()) item("empty") {
                Column(Modifier.padding(4.dp, 22.dp, 24.dp, 0.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    T("Голосовое из WhatsApp", 17.sp, FontWeight.SemiBold)
                    T("Удержи голосовое, нажми «Поделиться» и выбери «Сөз». Текст начнёт появляться сразу.", 15.sp, c = C.dim, lh = 23.sp)
                }
            }
        }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(210.dp).background(Brush.verticalGradient(listOf(C.bg.copy(alpha = 0f), C.bg.copy(alpha = .92f), C.bg))))
        AnimatedContent(sel.isNotEmpty(), Modifier.align(Alignment.BottomCenter).navigationBarsPadding(), transitionSpec = { (fadeIn(tween(160)) + slideInVertically { it / 3 }) togetherWith fadeOut(tween(120)) }, label = "bar") { s ->
            if (s) Row(Modifier.fillMaxWidth().padding(20.dp, 0.dp, 20.dp, 26.dp), Arrangement.spacedBy(8.dp), Alignment.CenterVertically) {
                Round(R.drawable.i_close, "Снять выбор", 52.dp) { sel = emptyList() }
                val can = sel.size > 1; Pill(if (can) "В один текст" else "Выбери ещё", R.drawable.i_join, Modifier.weight(1f).graphicsLayer { alpha = if (can) 1f else .5f }) { if (can) { val l = notes.filter { it.id in sel }.sortedBy { it.at }.map { it.id }; sel = emptyList(); screen = "note:" + Engine.join(l) } }
                Round(R.drawable.i_folder, "В папку", 52.dp) { move = true }
                Round(R.drawable.i_trash, "Удалить выбранные", 52.dp) { val l = notes.filter { it.id in sel }; sel = emptyList(); l.forEach { Engine.halt(it.id); Repo.hide(it) }; say("Удалено: ${l.size}", "Вернуть", { l.forEach { Repo.wipe(it) } }) { l.forEach { Repo.back(it); Engine.revive(it) } } }
            } else Row(Modifier.fillMaxWidth().padding(30.dp, 0.dp, 30.dp, 6.dp), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Round(R.drawable.i_file, "Открыть аудиофайл", 56.dp) { files() }
                Orb(false, 0f, 84.dp, "Начать диктовку") { mic { screen = "dict" } }
                Round(R.drawable.i_book, "Словарь", 56.dp) { screen = "lex" }
            }
        }
        Sheet(move, { move = false }) {
            var add by remember { mutableStateOf("") }; val put = { f: String -> sel.forEach { i -> Repo.edit(i, true) { it.copy(folder = f) } }; sel = emptyList(); move = false }
            T("В папку", 20.sp, FontWeight.Bold); Spacer(Modifier.height(14.dp))
            Row(Modifier.horizontalScroll(rememberScrollState()), Arrangement.spacedBy(8.dp)) { fs.forEach { f -> Chip(f, bg = C.line) { put(f) } }; Chip("Без папки", bg = C.line) { put("") } }
            Row(Modifier.padding(top = 14.dp).fillMaxWidth().clip(CircleShape).background(C.line).padding(start = 20.dp, end = 6.dp).height(50.dp), verticalAlignment = Alignment.CenterVertically) { val go = { val f = add.trim(); if (f.isNotEmpty()) { Repo.folders(fs + f); put(f); add = "" } }; Field(add, "Новая папка", Modifier.weight(1f), done = go) { add = it }; Round(R.drawable.i_check, "Добавить папку", 38.dp, bg = C.ink, tint = C.inv, on = go) }
            Spacer(Modifier.height(8.dp))
        }
    }
}

@Composable private fun MainActivity.Setup() {
    val s by Store.giga.state.collectAsStateWithLifecycle(); val w by Store.whisper.state.collectAsStateWithLifecycle()
    var hide by remember { mutableStateOf(App.prefs.getBoolean("later11", false)) }
    AnimatedVisibility(s !is Model.S.Have && (!hide || s is Model.S.Down)) {
        Column(Modifier.fillMaxWidth().clip(Shape).background(C.card).padding(20.dp)) { ModelBody(Store.giga, s, if (w is Model.S.Have) "Точнее, чем Whisper, а казахский теперь тоже уточняется. " else "Диктовка и быстрый текст работают уже сейчас. ") { hide = true; App.prefs.edit().putBoolean("later11", true).apply() } }
    }
}

/** Скачивание модели: одно и то же на главной и в настройках */
@Composable internal fun ModelBody(m: Model, s: Model.S, lead: String, later: (() -> Unit)?) {
    T(m.name, 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(6.dp))
    when (s) {
        is Model.S.Down -> {
            T(if (s.wait) "Жду сеть, продолжу с того же места" else "${s.have / 1000000} из ${s.all / 1000000} МБ", 14.sp, c = C.dim, tnum = true)
            Spacer(Modifier.height(16.dp)); Bar(s.have.toFloat() / s.all); Spacer(Modifier.height(14.dp))
            Pill("Остановить", bg = C.line, fg = C.ink) { m.stop() }
        }
        is Model.S.Have -> T(lead + m.hint + ". Скачано, работает без интернета.", 14.sp, c = C.dim, lh = 21.sp)
        else -> {
            T((if (s is Model.S.Fail) s.why + ". " else "") + lead + m.hint + ". Скачивается один раз, ${m.mb} МБ" + (if (Store.wifi()) "." else ". Сейчас ты не в Wi-Fi."), 14.sp, c = C.dim, lh = 21.sp)
            Spacer(Modifier.height(16.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Pill(if (s is Model.S.Fail && s.have > 0) "Продолжить" else "Скачать", R.drawable.i_down) { m.start() }
                if (later != null) { Spacer(Modifier.width(6.dp)); Box(Modifier.press("Позже", on = later).padding(16.dp, 14.dp)) { T("Позже", 15.sp, FontWeight.SemiBold, C.dim) } }
            }
        }
    }
}

/** Свайп влево удаляет */
@Composable private fun Swipe(on: Boolean, del: () -> Unit, body: @Composable () -> Unit) {
    val x = remember { Animatable(0f) }; val go = rememberCoroutineScope(); val h = LocalHapticFeedback.current; var armed by remember { mutableStateOf(false) }; val d by rememberUpdatedState(del)
    Box {
        Box(Modifier.matchParentSize().padding(end = 26.dp), Alignment.CenterEnd) { val k = (abs(x.value) / 260f).coerceIn(0f, 1f); Box(Modifier.graphicsLayer { alpha = k; val q = if (armed) 1.15f else .7f + .3f * k; scaleX = q; scaleY = q }) { I(R.drawable.i_trash, 24.dp, C.hot) } }
        Box(Modifier.offset { IntOffset(x.value.roundToInt(), 0) }.pointerInput(on) {
            if (on) detectHorizontalDragGestures(onDragEnd = { go.launch { if (armed) { x.animateTo(-size.width * 1.1f, tween(180)); d() } else x.animateTo(0f, spring(.75f, 500f)) } }, onDragCancel = { go.launch { x.animateTo(0f) } }) { ch, dx ->
                ch.consume(); go.launch { x.snapTo((x.value + dx).coerceIn(-size.width.toFloat(), 0f)) }
                val a = x.value < -size.width * .32f; if (a != armed) { armed = a; h.performHapticFeedback(HapticFeedbackType.LongPress) }
            }
        }) { body() }
    }
}

private fun Modifier.pressLong(label: String, tap: () -> Unit, long: () -> Unit) = composed {
    var down by remember { mutableStateOf(false) }; val k by animateFloatAsState(if (down) .97f else 1f, spring(.55f, 700f), label = "press"); val h = LocalHapticFeedback.current; val f by rememberUpdatedState(tap); val g by rememberUpdatedState(long)
    graphicsLayer { scaleX = k; scaleY = k }.semantics { contentDescription = label; onClick { f(); true } }.pointerInput(Unit) { detectTapGestures(onPress = { down = true; tryAwaitRelease(); down = false }, onLongPress = { h.performHapticFeedback(HapticFeedbackType.LongPress); g() }, onTap = { f() }) }
}

@Composable private fun MainActivity.Card(n: Note, q: String, on: Boolean, choosing: Boolean, tap: () -> Unit, long: () -> Unit) {
    val c = C; val line by animateFloatAsState(if (on) 1f else 0f, label = "on")
    Column(Modifier.pressLong("Запись: ${label(n)}", tap, long).fillMaxWidth().clip(Shape).background(androidx.compose.ui.graphics.lerp(c.card, c.hot, line * .16f)).padding(20.dp, 18.dp)) {
        val t = n.text.replace('\n', ' ').replace("  ", " ")
        if (n.title.isNotEmpty()) { T(n.title, 17.sp, FontWeight.SemiBold, lines = 1); Spacer(Modifier.height(4.dp)) }
        // Найденное показываем вместе с соседними словами
        val i = if (q.length > 1) Txt.loose(t).indexOf(q) else -1
        if (i >= 0 && i + q.length <= t.length) { val a = t.lastIndexOf(' ', (i - 40).coerceAtLeast(0)).coerceAtLeast(0); androidx.compose.foundation.text.BasicText(buildAnnotatedString { if (a > 0) append("…"); append(t.substring(a, i)); withStyle(SpanStyle(background = c.hot.copy(alpha = .28f))) { append(t.substring(i, i + q.length)) }; append(t.substring(i + q.length)) }, style = TextStyle(color = c.ink, fontSize = 16.sp, lineHeight = 24.sp, fontFamily = Mont), maxLines = 3, overflow = TextOverflow.Ellipsis) }
        else T(t.ifBlank { if (n.busy) "…" else if (n.st == St.ERROR) "Не получилось" else "Речи не слышно" }, 16.sp, lines = if (n.title.isEmpty()) 3 else 2, lh = 24.sp, c = if (t.isBlank()) C.dim else C.ink)
        Spacer(Modifier.height(10.dp))
        Row(verticalAlignment = Alignment.CenterVertically) { T(listOfNotNull(kind(n), n.folder.ifEmpty { null }, if (n.ms > 0) clock(n.ms) else null, whenAt(n.at)).joinToString("  ·  "), 12.5.sp, c = C.dim, lines = 1, tnum = true, m = Modifier.weight(1f)); if (choosing) Box(Modifier.size(20.dp).clip(CircleShape).background(if (on) C.hot else C.line), Alignment.Center) { if (on) I(R.drawable.i_check, 13.dp, Color.White) } }
        AnimatedVisibility(n.busy || n.st == St.ERROR) { Column(Modifier.padding(top = 12.dp)) { if (n.busy) { Bar(n.p); Spacer(Modifier.height(8.dp)) }; T(status(n), 12.5.sp, c = if (n.st == St.ERROR) C.hot else C.dim, tnum = true) } }
    }
}
