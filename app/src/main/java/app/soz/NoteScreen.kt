package app.soz

import android.content.Intent
import android.media.MediaPlayer
import androidx.activity.compose.BackHandler
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.delay

/** Запись: текст, прослушивание, правка */
@Composable internal fun MainActivity.NoteView(id: String, find: String, back: () -> Unit) {
    val all by Repo.notes.collectAsStateWithLifecycle(); val n = all.firstOrNull { it.id == id } ?: run { LaunchedEffect(Unit) { back() }; return }
    val hap = LocalHapticFeedback.current; val pl = remember(id) { Player(Repo.audio(n)) }
    DisposableEffect(id) { onDispose { pl.free() } }; LaunchedEffect(pl.on) { while (pl.on) { withFrameNanos { }; pl.tick(); delay(24) } }
    var sel by remember { mutableStateOf<Tok?>(null) }; var last by remember { mutableStateOf<Tok?>(null) }; if (sel != null) last = sel
    var menu by remember { mutableStateOf(false) }; var save by remember { mutableStateOf(false) }; var name by remember { mutableStateOf(false) }; var voice by remember { mutableIntStateOf(0) }; var redo by remember { mutableStateOf(false) }
    var edit by remember { mutableStateOf(false) }; val drafts = remember { mutableStateMapOf<Int, String>() }
    fun finish() {
        val ps = parts(n); val got = ArrayList<Edit.Done>()
        // С конца, чтобы номера кусков не сдвигались
        ps.reversed().forEach { g -> drafts[g[0].index]?.let { t -> Edit.para(id, g.map { it.index }, t)?.let { got += it } } }
        edit = false; drafts.clear(); val l = got.mapNotNull { it.learned }.reversed()
        if (got.isNotEmpty()) say(if (l.isEmpty()) "Исправлено" else "В словаре: ${l.joinToString(", ")}", "Вернуть") { got.reversed().forEach { it.undo() } }
    }
    BackHandler { if (edit) finish() else back() }
    fun fix(t: Tok, s: String) { val d = Edit.word(id, t.piece, t.word, s); sel = null; pl.pause(); if (d != null) say(if (d.learned != null) "«${d.learned}» теперь в словаре" else "Исправлено", "Вернуть") { d.undo() } }

    Box(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize().statusBarsPadding()) {
            Row(Modifier.fillMaxWidth().padding(14.dp, 10.dp, 16.dp, 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Round(R.drawable.i_back, "Назад", bg = Color.Transparent) { if (edit) finish() else back() }
                Column(Modifier.weight(1f).press("Назвать запись") { name = true }.padding(start = 4.dp, end = 10.dp)) { T(label(n), 17.sp, FontWeight.SemiBold, lines = 1); T(listOfNotNull(n.folder.ifEmpty { null }, whenAt(n.at)).joinToString("  ·  "), 12.5.sp, c = C.dim, tnum = true, lines = 1) }
                AnimatedContent(edit, transitionSpec = { (scaleIn(initialScale = .8f) + fadeIn()) togetherWith (scaleOut(targetScale = .8f) + fadeOut()) }, label = "ed") { e ->
                    if (e) Pill("Готово", R.drawable.i_check, Modifier.height(44.dp)) { finish() }
                    else Row { if (n.shown.isNotEmpty() && n.st == St.DONE) Round(R.drawable.i_pencil, "Править текст", 44.dp) { pl.pause(); edit = true }; Spacer(Modifier.width(8.dp)); Round(R.drawable.i_more, "Ещё", 44.dp) { menu = true } }
                }
            }
            AnimatedVisibility(n.busy || n.st == St.ERROR) { Column(Modifier.padding(24.dp, 8.dp)) { if (n.busy) Bar(n.p); Spacer(Modifier.height(8.dp)); T(status(n), 13.sp, c = if (n.st == St.ERROR) C.hot else C.dim, tnum = true, lh = 19.sp) } }
            val ps = parts(n); val list = rememberLazyListState(); val many = n.voices.size > 1
            // Открыли из поиска: сразу к найденному месту
            LaunchedEffect(id) { if (find.length > 1) { val f = Txt.loose(find); val k = parts(n).indexOfFirst { g -> f in Txt.loose(g.joinToString(" ") { it.value.text }) }; if (k > 0) list.scrollToItem(k) } }
            LazyColumn(Modifier.weight(1f).fillMaxWidth().imePadding(), list, contentPadding = PaddingValues(24.dp, 12.dp, 24.dp, 30.dp)) {
                if (ps.isEmpty() && n.draft.isNotBlank()) item("draft") { T(n.draft, 18.sp, lh = 30.sp) }
                if (ps.isEmpty() && n.draft.isBlank() && n.st == St.DONE) item("none") { T("Речи не слышно", 18.sp, c = C.dim) }
                itemsIndexed(ps, { _, g -> g[0].index }) { k, g ->
                    val a = g[0].value; val dim = n.busy && g.any { !it.value.done || n.st == St.WHISPER && !it.value.exact }
                    Column(Modifier.animateItem(fadeInSpec = tween(260)).fillMaxWidth().padding(top = if (k == 0) 0.dp else 20.dp)) {
                        Row(Modifier.fillMaxWidth().padding(bottom = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                            if (many && a.spk > 0) { Box(Modifier.press("Имя: ${n.voice(a.spk)}") { voice = a.spk }.padding(end = 10.dp, top = 2.dp, bottom = 2.dp)) { T(n.voice(a.spk), 13.sp, FontWeight.SemiBold, tint(a.spk)) } }
                            Box(Modifier.press("Слушать с ${clock(a.a / 16)}") { pl.from(a.a / 16) }.padding(vertical = 2.dp)) { T(clock(a.a / 16), 11.5.sp, FontWeight.SemiBold, C.dim.copy(alpha = .8f), tnum = true) }
                            if (edit && g.any { it.value.edited && it.value.orig.isNotEmpty() }) { Spacer(Modifier.weight(1f)); Box(Modifier.press("Вернуть как было") { drafts.remove(g[0].index); Edit.back(id, g.map { it.index }) }.padding(4.dp)) { T("Как было", 12.sp, FontWeight.SemiBold, C.dim) } }
                        }
                        if (edit) Field(drafts[g[0].index] ?: g.joinToString(" ") { it.value.text }, "", Modifier.fillMaxWidth(), 18.sp, one = false, label = "Абзац ${k + 1}") { drafts[g[0].index] = it }
                        else Paper(g, { if (pl.on || pl.at > 0) pl.at else -1L }, dim, find, n.st == St.DONE, { t -> if (t.w.unsure && !pl.on) { sel = t; pl.from(t.w.a - 250L, t.w.b + 250L) } else pl.from(t.w.a.toLong()) }, { t -> hap.performHapticFeedback(HapticFeedbackType.LongPress); sel = t; pl.from(t.w.a - 250L, t.w.b + 250L) })
                    }
                }
            }
            AnimatedVisibility(!edit, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(16.dp, 4.dp, 16.dp, 12.dp)) {
                    if (n.st != St.LOAD && n.st != St.ERROR && n.ms > 0) { Track(pl, n.ms); Spacer(Modifier.height(10.dp)) }
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        var ok by remember { mutableStateOf(false) }; LaunchedEffect(ok) { if (ok) { delay(1600); ok = false } }
                        AnimatedContent(ok, Modifier.weight(1f), transitionSpec = { fadeIn(tween(160)) togetherWith fadeOut(tween(160)) }, label = "ok") { o -> Pill(if (o) "Скопировано" else "Скопировать", if (o) R.drawable.i_check else R.drawable.i_copy, Modifier.fillMaxWidth()) { if (n.text.isNotBlank()) { copy(n.text); ok = true } } }
                        Spacer(Modifier.width(10.dp)); Round(R.drawable.i_share, "Поделиться и сохранить", 52.dp) { save = true }
                    }
                }
            }
        }

        // Слово: послушать, выбрать другое, вписать своё
        Sheet(sel != null, { sel = null; pl.pause() }) { val t = last; if (t != null) {
            var own by remember(t) { mutableStateOf("") }
            Row(verticalAlignment = Alignment.CenterVertically) { Column(Modifier.weight(1f)) { T(t.w.t.trim { !it.isLetterOrDigit() }.ifEmpty { t.w.t }, 26.sp, FontWeight.Bold, lines = 2); if (t.w.unsure) T(if (t.w.tip && t.w.alt.isNotEmpty()) "Похоже, здесь «${t.w.alt[0]}»" else "Здесь я не уверен", 13.sp, c = C.dim) }; Round(R.drawable.i_play, "Послушать слово", 52.dp, bg = C.hot, tint = Color.White) { pl.from(t.w.a - 250L, t.w.b + 250L) } }
            val opts = remember(t) { (t.w.alt + Lex.near(t.w.t)).distinctBy { Txt.norm(it) }.filter { Txt.norm(it) != Txt.norm(t.w.t) }.take(5) }
            if (opts.isNotEmpty()) { Spacer(Modifier.height(16.dp)); Row(Modifier.horizontalScroll(rememberScrollState()), Arrangement.spacedBy(8.dp)) { opts.forEachIndexed { i, o -> Chip(o, i == 0 && t.w.tip, bg = C.line) { fix(t, o) } } } }
            Spacer(Modifier.height(16.dp))
            Row(Modifier.fillMaxWidth().clip(CircleShape).background(C.line).padding(start = 20.dp, end = 6.dp).height(52.dp), verticalAlignment = Alignment.CenterVertically) { Field(own, "Другое слово", Modifier.weight(1f), done = { if (own.isNotBlank()) fix(t, own) }) { own = it }; Round(R.drawable.i_check, "Заменить слово", 40.dp, bg = C.ink, tint = C.inv) { if (own.isNotBlank()) fix(t, own) else { Edit.ok(id, t.piece, t.word); sel = null } } }
            Spacer(Modifier.height(8.dp))
            if (t.w.unsure) Line(R.drawable.i_check, "Всё верно") { Edit.ok(id, t.piece, t.word); sel = null }
            Line(R.drawable.i_again, "Расшифровать этот кусок заново") { redo = true }
            AnimatedVisibility(redo) { Langs("", Modifier.padding(bottom = 6.dp)) { l -> redo = false; sel = null; Engine.redo(id, t.piece, l) } }
            Line(R.drawable.i_trash, "Убрать слово", c = C.dim) { fix(t, "") }
        } }

        Sheet(menu, { menu = false }) {
            if (n.st != St.LOAD && !n.busy) {
                T("Язык записи", 13.sp, c = C.dim); Spacer(Modifier.height(8.dp)); Langs(n.mode) { if (it != n.mode) { menu = false; pl.pause(); Engine.again(id, it) } }; Spacer(Modifier.height(10.dp))
                Line(R.drawable.i_voices, if (n.voices.isEmpty()) "Разделить по голосам" else "Не делить по голосам", if (n.voices.isEmpty() && !Store.voices.have) "Нужна модель «Кто говорит», она в настройках" else "") { menu = false; if (n.voices.isNotEmpty()) Engine.unite(id) else if (Store.voices.have) Engine.voices(id) else screen = "set" }
                Line(R.drawable.i_again, "Расшифровать заново", if (Store.giga.have || Store.whisper.have) "Правки этой записи заменятся" else "") { menu = false; pl.pause(); Engine.again(id, n.mode) }
            }
            Line(R.drawable.i_pencil, "Название и папка") { menu = false; name = true }
            Line(R.drawable.i_trash, "Удалить", c = C.hot) { menu = false; pl.free(); drop(n); back() }
        }

        Sheet(name, { name = false }) {
            var t by remember(name) { mutableStateOf(n.title) }; val fs by Repo.folders.collectAsStateWithLifecycle(); var add by remember { mutableStateOf<String?>(null) }
            fun keep() { Repo.edit(id, true) { it.copy(title = t.trim()) }; name = false }
            Row(Modifier.fillMaxWidth().clip(CircleShape).background(C.line).padding(start = 20.dp, end = 6.dp).height(52.dp), verticalAlignment = Alignment.CenterVertically) { Field(t, kind(n), Modifier.weight(1f), label = "Название", done = { keep() }) { t = it }; Round(R.drawable.i_check, "Сохранить название", 40.dp, bg = C.ink, tint = C.inv) { keep() } }
            Spacer(Modifier.height(18.dp)); T("Папка", 13.sp, c = C.dim); Spacer(Modifier.height(8.dp))
            Row(Modifier.horizontalScroll(rememberScrollState()), Arrangement.spacedBy(8.dp)) {
                fs.forEach { f -> Chip(f, n.folder == f, bg = C.line) { Repo.edit(id, true) { it.copy(folder = if (it.folder == f) "" else f) } } }
                Chip("", icon = R.drawable.i_plus, bg = C.line, m = Modifier) { add = if (add == null) "" else null }
            }
            AnimatedVisibility(add != null) { Row(Modifier.padding(top = 10.dp).fillMaxWidth().clip(CircleShape).background(C.line).padding(start = 20.dp, end = 6.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically) { val go = { val f = (add ?: "").trim(); if (f.isNotEmpty()) { Repo.folders(fs + f); Repo.edit(id, true) { it.copy(folder = f) } }; add = null }; Field(add ?: "", "Новая папка", Modifier.weight(1f), focus = add != null, done = go) { add = it }; Round(R.drawable.i_check, "Добавить папку", 38.dp, bg = C.ink, tint = C.inv, on = go) } }
            Spacer(Modifier.height(8.dp))
        }

        Sheet(voice > 0, { voice = 0 }) {
            var t by remember(voice) { mutableStateOf(n.who[voice] ?: "") }; val v = remember { mutableIntStateOf(1) }; if (voice > 0) v.intValue = voice
            fun keep() { val k = v.intValue; Repo.edit(id, true) { it.copy(who = if (t.isBlank()) it.who - k else it.who + (k to t.trim())) }; voice = 0 }
            T("Кто это?", 20.sp, FontWeight.Bold); Spacer(Modifier.height(12.dp))
            Row(Modifier.fillMaxWidth().clip(CircleShape).background(C.line).padding(start = 20.dp, end = 6.dp).height(52.dp), verticalAlignment = Alignment.CenterVertically) { Field(t, "Голос ${v.intValue}", Modifier.weight(1f), label = "Имя говорящего", focus = voice > 0, done = { keep() }) { t = it }; Round(R.drawable.i_check, "Сохранить имя", 40.dp, bg = C.ink, tint = C.inv) { keep() } }
            Spacer(Modifier.height(8.dp))
        }

        Sheet(save, { save = false }) {
            var times by remember { mutableStateOf(App.prefs.getBoolean("times", false)) }
            Line(R.drawable.i_share, "Отправить текстом") { save = false; if (n.text.isNotBlank()) startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, n.text), null)) }
            listOf(Triple(R.drawable.i_doc, "Word", "docx"), Triple(R.drawable.i_text, "Простой текст", "txt"), Triple(R.drawable.i_subs, "Субтитры", "srt")).forEach { (ic, nm, ext) ->
                Row(Modifier.fillMaxWidth().height(58.dp), verticalAlignment = Alignment.CenterVertically) { I(ic, 21.dp); Spacer(Modifier.width(16.dp)); T(nm, 16.sp, FontWeight.SemiBold, m = Modifier.weight(1f)); Round(R.drawable.i_down, "Сохранить: $nm", 42.dp, bg = C.line) { save = false; store(n, ext, times) }; Spacer(Modifier.width(8.dp)); Round(R.drawable.i_share, "Отправить: $nm", 42.dp, bg = C.line) { save = false; send(n, ext, times) } }
            }
            Switch("Время у абзацев", "", times) { times = !times; App.prefs.edit().putBoolean("times", times).apply() }
        }
    }
}

/** Абзацы вместе с номерами кусков в записи */
internal fun parts(n: Note): List<List<IndexedValue<Piece>>> {
    val o = ArrayList<MutableList<IndexedValue<Piece>>>()
    n.pieces.withIndex().filter { it.value.text.isNotBlank() }.forEach { x -> val l = o.lastOrNull()?.last()?.value; if (l == null || fresh(l, x.value, o.last().sumOf { it.value.text.length })) o += mutableListOf(x) else o.last() += x }
    return o
}

@Composable internal fun tint(k: Int): Color = listOf(C.hot, Color(0xFF3E8E7E), Color(0xFF6C7BD9), Color(0xFFB0832F), Color(0xFFB65A8C), Color(0xFF5B8FB0), Color(0xFF7D8B45), Color(0xFF8B6F5E))[(k - 1).coerceAtLeast(0) % 8]

/** Полоса прослушивания: ведёшь пальцем — едешь по записи, справа скорость */
@Composable private fun Track(pl: Player, ms: Long) {
    val c = C; var drag by remember { mutableStateOf<Float?>(null) }; val p = drag ?: (pl.at.toFloat() / ms).coerceIn(0f, 1f); val h by animateFloatAsState(if (drag != null) 7f else 4f, label = "h")
    Row(Modifier.fillMaxWidth().clip(CircleShape).background(c.card).height(56.dp).padding(horizontal = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.press("Слушать") { pl.toggle() }.size(44.dp), Alignment.Center) { AnimatedContent(pl.on, transitionSpec = { (scaleIn() + fadeIn()) togetherWith (scaleOut() + fadeOut()) }, label = "pl") { I(if (it) R.drawable.i_pause else R.drawable.i_play, 20.dp) } }
        Canvas(Modifier.weight(1f).height(44.dp).pointerInput(ms) { detectTapGestures { pl.seek((it.x / size.width * ms).toLong()) } }.pointerInput(ms) {
            detectHorizontalDragGestures(onDragStart = { drag = (it.x / size.width).coerceIn(0f, 1f) }, onDragEnd = { drag?.let { pl.seek((it * ms).toLong()) }; drag = null }, onDragCancel = { drag = null }) { ch, d -> ch.consume(); drag = ((drag ?: 0f) + d / size.width).coerceIn(0f, 1f) }
        }) { val y = size.height / 2; val w = h.dp.toPx(); drawLine(c.line, Offset(w / 2, y), Offset(size.width - w / 2, y), w, StrokeCap.Round); if (p > 0) drawLine(c.hot, Offset(w / 2, y), Offset(w / 2 + (size.width - w) * p, y), w, StrokeCap.Round); drawCircle(c.hot, w * .5f + 4.dp.toPx() * (h / 5.5f), Offset(w / 2 + (size.width - w) * p, y)) }
        T(clock(if (pl.at > 0 || drag != null) (p * ms).toLong() else ms), 13.sp, FontWeight.SemiBold, m = Modifier.padding(start = 12.dp, end = 4.dp), tnum = true)
        Box(Modifier.press("Скорость") { pl.faster() }.height(44.dp).padding(horizontal = 10.dp), Alignment.Center) { T(if (pl.speed == 1.5f) "1,5×" else "${pl.speed.toInt()}×", 14.sp, FontWeight.Bold, if (pl.speed > 1f) c.hot else c.dim) }
    }
}
