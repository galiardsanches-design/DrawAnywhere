package app.soz

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*

import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

class Pal(val bg: Color, val card: Color, val ink: Color, val dim: Color, val line: Color, val hot: Color, val inv: Color)
val Night = Pal(Color(0xFF0E0D10), Color(0xFF1A191D), Color(0xFFF3F0EA), Color(0xFF918D96), Color(0x14FFFFFF), Color(0xFFFF5B35), Color(0xFF0E0D10))
val Day = Pal(Color(0xFFF5F3EF), Color(0xFFFFFFFF), Color(0xFF17151B), Color(0xFF736F78), Color(0x14000000), Color(0xFFF04A23), Color(0xFFF5F3EF))
val LocalPal = staticCompositionLocalOf { Night }
val C: Pal @Composable get() = LocalPal.current
val Mont = FontFamily(Font(R.font.montserrat_regular, FontWeight.Normal), Font(R.font.montserrat_semibold, FontWeight.SemiBold), Font(R.font.montserrat_bold, FontWeight.Bold))

@Composable fun Theme(content: @Composable () -> Unit) = CompositionLocalProvider(LocalPal provides if (isSystemInDarkTheme()) Night else Day, content = content)

@Composable fun T(s: String, size: TextUnit = 16.sp, w: FontWeight = FontWeight.Normal, c: Color = C.ink, m: Modifier = Modifier, lines: Int = Int.MAX_VALUE, lh: TextUnit = size * 1.4f, tnum: Boolean = false) =
    BasicText(s, m, TextStyle(color = c, fontSize = size, fontWeight = w, fontFamily = Mont, lineHeight = lh, letterSpacing = if (size.value > 24) (-0.6).sp else 0.sp, fontFeatureSettings = if (tnum) "tnum" else null), maxLines = lines, overflow = TextOverflow.Ellipsis)

@Composable fun I(id: Int, size: Dp = 22.dp, c: Color = C.ink) = Image(painterResource(id), null, Modifier.size(size), colorFilter = ColorFilter.tint(c))

/** Нажатие: лёгкое сжатие вместо серой заливки */
fun Modifier.press(label: String? = null, hap: Boolean = true, on: () -> Unit) = composed {
    var down by remember { mutableStateOf(false) }
    val k by animateFloatAsState(if (down) .94f else 1f, spring(.55f, 700f), label = "press")
    val h = LocalHapticFeedback.current; val f by rememberUpdatedState(on)
    graphicsLayer { scaleX = k; scaleY = k }
        .semantics { role = Role.Button; if (label != null) contentDescription = label; onClick { f(); true } }
        .pointerInput(Unit) { detectTapGestures(onPress = { down = true; tryAwaitRelease(); down = false }, onTap = { if (hap) h.performHapticFeedback(HapticFeedbackType.TextHandleMove); f() }) }
}

@Composable fun Round(icon: Int, label: String, size: Dp = 48.dp, bg: Color = C.card, tint: Color = C.ink, on: () -> Unit) =
    Box(Modifier.press(label, on = on).size(size).clip(CircleShape).background(bg), Alignment.Center) { I(icon, size * .44f, tint) }

@Composable fun Pill(text: String, icon: Int? = null, m: Modifier = Modifier, bg: Color = C.ink, fg: Color = C.inv, on: () -> Unit) =
    Row(m.press(text, on = on).height(52.dp).clip(CircleShape).background(bg).padding(horizontal = 22.dp), Arrangement.Center, Alignment.CenterVertically) {
        if (icon != null) { I(icon, 20.dp, fg); Spacer(Modifier.width(10.dp)) }
        T(text, 15.sp, FontWeight.SemiBold, fg, lines = 1)
    }

/** Выбор языка: метка перетекает под нажатый вариант */
@Composable fun Langs(cur: String, m: Modifier = Modifier, on: (String) -> Unit) {
    val all = listOf("auto" to "Авто", "kk" to "Қаз", "ru" to "Рус", "en" to "Eng"); val i = all.indexOfFirst { it.first == cur }.coerceAtLeast(0)
    val x by animateFloatAsState(i.toFloat(), spring(.8f, 500f), label = "lang"); val c = C
    Row(m.clip(CircleShape).background(c.card).drawBehind { val w = size.width / 4; val g = 4.dp.toPx(); drawRoundRect(c.ink, Offset(x * w + g, g), androidx.compose.ui.geometry.Size(w - 2 * g, size.height - 2 * g), androidx.compose.ui.geometry.CornerRadius(size.height)) }) {
        all.forEachIndexed { k, (code, n) ->
            val col by animateColorAsState(if (k == i) c.inv else c.dim, label = "c")
            Box(Modifier.press("Язык: $n") { on(code) }.width(58.dp).height(40.dp), Alignment.Center) { T(n, 13.sp, FontWeight.SemiBold, col) }
        }
    }
}

/** Выбор из нескольких: метка перетекает под нажатый вариант */
@Composable fun Pick(all: List<String>, i: Int, label: String, w: Dp = 68.dp, on: (Int) -> Unit) {
    val x by animateFloatAsState(i.toFloat(), spring(.8f, 500f), label = "pick"); val c = C
    Row(Modifier.clip(CircleShape).background(c.line).drawBehind { val s = size.width / all.size; val g = 3.dp.toPx(); drawRoundRect(c.ink, Offset(x * s + g, g), androidx.compose.ui.geometry.Size(s - 2 * g, size.height - 2 * g), androidx.compose.ui.geometry.CornerRadius(size.height)) }) {
        all.forEachIndexed { k, n -> val col by animateColorAsState(if (k == i) c.inv else c.dim, label = "c"); Box(Modifier.press("$label: $n") { on(k) }.width(w).height(38.dp), Alignment.Center) { T(n, 13.sp, FontWeight.SemiBold, col) } }
    }
}

/** Живой круг: дышит в покое, от голоса идёт волной */
@Composable fun Orb(on: Boolean, level: Float, size: Dp, label: String, tap: () -> Unit) {
    val c = C
    val v by animateFloatAsState(if (on) level else 0f, tween(110), label = "v")
    val a by animateFloatAsState(if (on) 1f else 0f, spring(.7f, 260f), label = "a")
    val t by rememberInfiniteTransition(label = "o").animateFloat(0f, (2 * PI).toFloat(), infiniteRepeatable(tween(if (on) 5200 else 9000, easing = LinearEasing)), label = "t")
    val fill by animateColorAsState(if (on) c.hot else c.ink, tween(260), label = "f")
    Box(Modifier.press(label, on = tap).size(size * 1.5f).drawBehind {
        val r = size.toPx() / 2; val o = center
        fun blob(k: Float, amp: Float, ph: Float) = Path().apply {
            val n = 72
            for (i in 0..n) { val q = i * 2 * PI.toFloat() / n
                val w = r * k * (1 + amp * (sin(3 * q + ph) * .5f + sin(5 * q - ph * 1.7f) * .3f + cos(2 * q + ph * .6f) * .4f))
                val x = o.x + w * cos(q); val y = o.y + w * sin(q); if (i == 0) moveTo(x, y) else lineTo(x, y) }
            close()
        }
        if (a > .01f) { drawPath(blob(1.12f + v * .34f, .05f + v * .12f, t), c.hot.copy(alpha = .16f * a)); drawPath(blob(1.04f + v * .18f, .04f + v * .08f, -t * 1.3f), c.hot.copy(alpha = .26f * a)) }
        drawPath(blob(.96f + v * .06f, .012f + .02f * a + v * .03f, t * .8f), fill)
    }, Alignment.Center) {
        // Микрофон складывается в квадрат «стоп»
        Canvas(Modifier.size(size * .34f)) { if (a > 0) { val s = this.size.width * .62f * a; drawRoundRect(Color.White, Offset(center.x - s / 2, center.y - s / 2), androidx.compose.ui.geometry.Size(s, s), androidx.compose.ui.geometry.CornerRadius(s * .26f)) } }
        Box(Modifier.graphicsLayer { alpha = (1 - a * 1.6f).coerceIn(0f, 1f); scaleX = 1 - a * .5f; scaleY = scaleX }) { I(R.drawable.i_mic, size * .38f, c.inv) }
    }
}

/** Тонкая полоса хода работы; если доля неизвестна, бежит */
@Composable fun Bar(p: Float, m: Modifier = Modifier, c: Color = C.hot) {
    val q by animateFloatAsState(p.coerceIn(0f, 1f), tween(300), label = "p"); val line = C.line
    val t by rememberInfiniteTransition(label = "b").animateFloat(0f, 1f, infiniteRepeatable(tween(1300, easing = FastOutSlowInEasing)), label = "t")
    Canvas(m.fillMaxWidth().height(3.dp)) {
        val h = size.height; drawLine(line, Offset(h / 2, h / 2), Offset(size.width - h / 2, h / 2), h, StrokeCap.Round)
        if (p > 0f) drawLine(c, Offset(h / 2, h / 2), Offset(h / 2 + (size.width - h) * q, h / 2), h, StrokeCap.Round)
        else { val w = size.width * .28f; val x = -w + (size.width + w) * t; drawLine(c, Offset(x.coerceAtLeast(h / 2), h / 2), Offset((x + w).coerceIn(h / 2, size.width - h / 2), h / 2), h, StrokeCap.Round) }
    }
}

fun clock(ms: Long): String { val s = ms / 1000; return if (s >= 3600) "%d:%02d:%02d".format(s / 3600, s / 60 % 60, s % 60) else "%d:%02d".format(s / 60, s % 60) }
val Shape = RoundedCornerShape(24.dp)

/** Нижняя панель: выезжает снизу, закрывается касанием мимо, жестом вниз или кнопкой «Назад» */
@Composable fun Sheet(on: Boolean, close: () -> Unit, body: @Composable ColumnScope.() -> Unit) {
    val c = C; androidx.activity.compose.BackHandler(on, close)
    Box(Modifier.fillMaxSize()) {
        androidx.compose.animation.AnimatedVisibility(on, enter = androidx.compose.animation.fadeIn(tween(180)), exit = androidx.compose.animation.fadeOut(tween(180))) { Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = .42f)).pointerInput(Unit) { detectTapGestures { close() } }) }
        androidx.compose.animation.AnimatedVisibility(on, Modifier.align(Alignment.BottomCenter), enter = androidx.compose.animation.slideInVertically(spring(.88f, 520f)) { it }, exit = androidx.compose.animation.slideOutVertically(tween(200)) { it }) {
            var dy by remember { mutableFloatStateOf(0f) }; val y by animateFloatAsState(dy, spring(1f, 900f), label = "dy")
            Column(Modifier.graphicsLayer { translationY = y }.fillMaxWidth().imePadding().clip(RoundedCornerShape(topStart = 30.dp, topEnd = 30.dp)).background(c.card)
                .pointerInput(Unit) { detectVerticalDragGestures(onDragEnd = { if (dy > 180) close(); dy = 0f }, onDragCancel = { dy = 0f }) { ch, d -> ch.consume(); dy = (dy + d).coerceAtLeast(0f) } }
                .navigationBarsPadding().padding(22.dp, 10.dp, 22.dp, 18.dp)) {
                Box(Modifier.align(Alignment.CenterHorizontally).padding(bottom = 16.dp).size(38.dp, 4.dp).clip(CircleShape).background(c.line)); body()
            }
        }
    }
}

/** Строка меню */
@Composable fun Line(icon: Int, text: String, hint: String = "", c: Color = C.ink, on: () -> Unit) = Row(Modifier.press(text, on = on).fillMaxWidth().heightIn(min = 54.dp).padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
    I(icon, 21.dp, c); Spacer(Modifier.width(16.dp)); Column(Modifier.weight(1f)) { T(text, 16.sp, FontWeight.SemiBold, c, lines = 1); if (hint.isNotEmpty()) T(hint, 13.sp, c = C.dim, lh = 18.sp) }
}

/** Поле ввода без рамки */
@Composable fun Field(v: String, hint: String, m: Modifier = Modifier, size: TextUnit = 16.sp, focus: Boolean = false, one: Boolean = true, label: String = hint, done: (() -> Unit)? = null, on: (String) -> Unit) {
    val c = C; val f = remember { androidx.compose.ui.focus.FocusRequester() }; if (focus) LaunchedEffect(Unit) { runCatching { f.requestFocus() } }
    var t by remember { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue(v, androidx.compose.ui.text.TextRange(v.length))) }; if (t.text != v) t = androidx.compose.ui.text.input.TextFieldValue(v, androidx.compose.ui.text.TextRange(v.length))
    androidx.compose.foundation.text.BasicTextField(t, { val ch = it.text != t.text; t = it; if (ch) on(it.text) }, m.focusRequester(f).semantics { contentDescription = label }, textStyle = TextStyle(color = c.ink, fontSize = size, fontFamily = Mont, lineHeight = size * 1.6f), cursorBrush = SolidColor(c.hot), singleLine = one,
        keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences, imeAction = if (one) androidx.compose.ui.text.input.ImeAction.Done else androidx.compose.ui.text.input.ImeAction.Default),
        keyboardActions = androidx.compose.foundation.text.KeyboardActions(onDone = { done?.invoke() }), decorationBox = { b -> Box { if (t.text.isEmpty()) T(hint, size, c = c.dim, lines = 1); b() } })
}

@Composable fun Chip(text: String, on: Boolean = false, icon: Int? = null, m: Modifier = Modifier, bg: Color = C.card, tap: () -> Unit) {
    val b by animateColorAsState(if (on) C.ink else bg, label = "b"); val f by animateColorAsState(if (on) C.inv else C.ink, label = "f")
    Row(m.press(text, on = tap).height(40.dp).clip(CircleShape).background(b).padding(horizontal = 16.dp), Arrangement.Center, Alignment.CenterVertically) { if (icon != null) { I(icon, 16.dp, f); Spacer(Modifier.width(if (text.isEmpty()) 0.dp else 8.dp)) }; if (text.isNotEmpty()) T(text, 14.sp, FontWeight.SemiBold, f, lines = 1) }
}

@Composable fun Tog(on: Boolean, label: String = "Переключатель", f: () -> Unit) {
    val x by animateFloatAsState(if (on) 1f else 0f, spring(.7f, 600f), label = "tg")
    Box(Modifier.press(label, on = f).size(52.dp, 32.dp).clip(CircleShape).background(lerp(C.line, C.hot, x))) { Box(Modifier.offset(x = (4 + 20 * x).dp, y = 4.dp).size(24.dp).clip(CircleShape).background(Color.White)) }
}
@Composable fun Switch(text: String, hint: String, on: Boolean, size: TextUnit = 15.sp, f: () -> Unit) = Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
    Column(Modifier.weight(1f).padding(end = 14.dp)) { T(text, size, FontWeight.SemiBold); if (hint.isNotEmpty()) T(hint, 13.sp, c = C.dim, lh = 19.sp) }; Tog(on, text, f)
}
@Composable fun Block(b: @Composable ColumnScope.() -> Unit) = Column(Modifier.fillMaxWidth().clip(Shape).background(C.card).padding(20.dp), content = b)
