package app.soz

import androidx.compose.animation.core.*
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Слово на экране: где лежит в записи и какие знаки абзаца занимает */
class Tok(val piece: Int, val word: Int, val w: Word, val s: Int, val e: Int)

/** Абзац, в котором можно коснуться каждого слова. Текущее слово подсвечено, сомнительные подчёркнуты точками. */
@Composable fun Paper(ps: List<IndexedValue<Piece>>, at: () -> Long, dim: Boolean, find: String, marks: Boolean, onTap: (Tok) -> Unit, onHold: (Tok) -> Unit) {
    val c = C
    val toks = remember(ps) {
        val o = ArrayList<Tok>(); var k = 0
        ps.forEach { (i, x) -> x.words.ifEmpty { Export.spread(x) }.forEachIndexed { j, w -> o += Tok(i, j, w, k, k + w.t.length); k += w.t.length + 1 } }; o
    }
    val text = remember(toks, find, c) {
        buildAnnotatedString {
            toks.forEachIndexed { i, t -> if (i > 0) append(' '); append(t.w.t) }
            if (find.length > 1) { val h = Txt.loose(this.toAnnotatedString().text); val n = Txt.loose(find); var i = h.indexOf(n); while (i >= 0) { addStyle(SpanStyle(background = c.hot.copy(alpha = .28f)), i, i + n.length); i = h.indexOf(n, i + n.length) } }
        }
    }
    var lay by remember { mutableStateOf<TextLayoutResult?>(null) }
    val now by remember(toks) { derivedStateOf { val t = at(); if (t < 0) -1 else { var l = 0; var h = toks.size - 1; var r = -1; while (l <= h) { val m = (l + h) / 2; if (toks[m].w.a <= t) { r = m; l = m + 1 } else h = m - 1 }; if (r >= 0 && t < toks[r].w.b + 350) r else -1 } } }
    val box = remember { Animatable(Rect.Zero, Rect.VectorConverter) }; val seen by animateFloatAsState(if (now >= 0) 1f else 0f, tween(160), label = "w")
    LaunchedEffect(now, lay) { val l = lay; if (now >= 0 && l != null && toks[now].e <= l.layoutInput.text.length) { val r = l.span(toks[now]); if (box.value == Rect.Zero || kotlin.math.abs(box.value.top - r.top) > 4) box.snapTo(r) else box.animateTo(r, spring(.9f, 1400f)) } }
    val tap by rememberUpdatedState(onTap); val hold by rememberUpdatedState(onHold)
    fun hit(p: Offset): Tok? { val i = lay?.getOffsetForPosition(p) ?: return null; return toks.firstOrNull { i <= it.e } }
    val al by animateFloatAsState(if (dim) .55f else 1f, tween(400), label = "al")
    BasicText(text, Modifier.fillMaxWidth().semantics { contentDescription = text.text }.pointerInput(toks) { detectTapGestures(onTap = { hit(it)?.let(tap) }, onLongPress = { hit(it)?.let(hold) }) }.drawBehind {
        val l = lay ?: return@drawBehind; if (l.layoutInput.text.text != text.text) return@drawBehind
        if (seen > 0.01f && box.value != Rect.Zero) { val r = box.value.inflate(3.dp.toPx()); drawRoundRect(c.hot.copy(alpha = .22f * seen), r.topLeft, r.size, CornerRadius(8.dp.toPx())) }
        if (marks) toks.forEach { t -> if (t.w.unsure) { val r = l.span(t); val y = r.bottom - 1.dp.toPx(); drawLine(c.hot.copy(alpha = .85f), Offset(r.left + 1, y), Offset(r.right - 1, y), 1.8.dp.toPx(), StrokeCap.Round, if (t.w.tip) null else PathEffect.dashPathEffect(floatArrayOf(.1f, 4.4.dp.toPx()))) } }
    }, TextStyle(color = c.ink.copy(alpha = al), fontSize = 18.sp, lineHeight = 30.sp, fontFamily = Mont), onTextLayout = { lay = it })
}

private fun TextLayoutResult.span(t: Tok): Rect {
    val n = layoutInput.text.length; val a = getBoundingBox(t.s.coerceIn(0, n - 1)); val b = getBoundingBox((t.e - 1).coerceIn(0, n - 1))
    // длинное слово, перенесённое на другую строку, подсвечиваем по первой
    val r = if (b.top > a.top + 2) getLineRight(getLineForOffset(t.s)) else b.right; val mid = (a.top + a.bottom) / 2; val h = 13f * layoutInput.density.density
    return Rect(a.left, mid - h * .92f, r, mid + h * .92f)
}
