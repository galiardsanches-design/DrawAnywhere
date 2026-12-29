package app.soz

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/** Работа со словами: сравнение, выравнивание, похожесть, числа. Без Android, чтобы проверять на компьютере. */
object Txt {
    private const val KK = "әғқңөұүіһӘҒҚҢӨҰҮІҺ"
    fun norm(s: String): String { val o = StringBuilder(s.length); for (c in s.lowercase()) if (c.isLetterOrDigit()) o.append(if (c == 'ё') 'е' else c); return o.toString() }
    /** Для поиска: казахские буквы находятся и по русским, ё = е */
    fun loose(s: String): String { val o = StringBuilder(s.length); for (c in s.lowercase()) o.append(when (c) { 'ё' -> 'е'; 'ә' -> 'а'; 'ғ' -> 'г'; 'қ' -> 'к'; 'ң' -> 'н'; 'ө' -> 'о'; 'ұ', 'ү' -> 'у'; 'і' -> 'и'; 'һ' -> 'х'; else -> c }); return o.toString() }
    fun kazakh(s: String) = s.any { it in KK }
    /** Язык текста по буквам: казахские буквы, латиница или обычная кириллица */
    fun lang(s: String, was: String): String {
        val l = s.filter { it.isLetter() }; if (l.length < 4) return was
        val lat = l.count { it in 'a'..'z' || it in 'A'..'Z' }; val kk = l.count { it in KK }
        return when { lat > l.length * .6 -> "en"; kk > l.length * .03 -> "kk"; l.length > 24 || was != "kk" -> "ru"; else -> was }
    }

    fun dist(a: String, b: String): Int {
        if (a == b) return 0; var p = IntArray(b.length + 1) { it }
        for (i in a.indices) { val q = IntArray(b.length + 1); q[0] = i + 1; for (j in b.indices) q[j + 1] = min(min(p[j + 1], q[j]) + 1, p[j] + if (a[i] == b[j]) 0 else 1); p = q }
        return p[b.length]
    }
    /** Непохожесть 0…1 с учётом того, что глухие и звонкие, о/а, и/е на слух близки */
    fun far(a: String, b: String): Float { val x = sound(a); val y = sound(b); val m = max(x.length, y.length); return if (m == 0) 1f else dist(x, y).toFloat() / m }
    private fun sound(s: String): String { val o = StringBuilder(); for (c in loose(norm(s))) { val k = when (c) { 'о' -> 'а'; 'е', 'э', 'ы', 'й' -> 'и'; 'б' -> 'п'; 'в' -> 'ф'; 'г' -> 'к'; 'д' -> 'т'; 'з' -> 'с'; 'ж' -> 'ш'; 'щ' -> 'ш'; 'я' -> 'а'; 'ю' -> 'у'; 'ь', 'ъ' -> null; else -> c }; if (k != null && (o.isEmpty() || o.last() != k)) o.append(k) }; return o.toString() }

    /** Пары (номер в a или -1, номер в b или -1): кто кому соответствует */
    fun align(a: List<String>, b: List<String>): List<Pair<Int, Int>> {
        val n = a.size; val m = b.size; val d = Array(n + 1) { FloatArray(m + 1) }
        for (i in 0..n) d[i][0] = i.toFloat(); for (j in 0..m) d[0][j] = j.toFloat()
        val c = Array(n) { i -> FloatArray(m) { j -> if (a[i] == b[j]) 0f else if (a[i].isEmpty() || b[j].isEmpty()) 1.2f else .35f + .85f * min(1f, dist(a[i], b[j]).toFloat() / max(a[i].length, b[j].length)) } }
        for (i in 1..n) for (j in 1..m) d[i][j] = min(d[i - 1][j - 1] + c[i - 1][j - 1], min(d[i - 1][j], d[i][j - 1]) + 1f)
        val o = ArrayList<Pair<Int, Int>>(); var i = n; var j = m
        while (i > 0 || j > 0) when {
            i > 0 && j > 0 && abs(d[i][j] - d[i - 1][j - 1] - c[i - 1][j - 1]) < 1e-4 -> { o += --i to --j }
            i > 0 && abs(d[i][j] - d[i - 1][j] - 1f) < 1e-4 -> o += --i to -1
            else -> o += -1 to --j
        }
        return o.reversed()
    }

    /** Мягкий словарь. now — что услышал движок, lex — та же речь со словарём, dict — слова и фразы словаря.
     *  Берём из второго прохода только словарные слова и только там, где движок сам сомневался, а слова похожи на слух. Остальной текст не меняется. */
    fun soft(now: List<Word>, lex: List<Word>, dict: Set<List<String>>, sure: Float): List<Word> {
        if (now.isEmpty() || lex.isEmpty() || dict.isEmpty()) return now
        val a = now.map { norm(it.t) }; val b = lex.map { norm(it.t) }; val m = IntArray(b.size) { -1 }; align(a, b).forEach { (i, j) -> if (j >= 0) m[j] = i }
        val long = dict.maxOf { it.size }; val o = now.toMutableList(); val put = ArrayList<Triple<Int, Int, List<Word>>>(); var j = 0
        while (j < b.size) {
            val n = (minOf(long, b.size - j) downTo 1).firstOrNull { b.subList(j, j + it) in dict } ?: run { j++; 0 }; if (n == 0) continue
            val from = j; j += n; if ((from until j).all { m[it] >= 0 && a[m[it]] == b[it] }) continue
            val lo = ((0 until from).map { m[it] }.filter { it >= 0 }.maxOrNull() ?: -1) + 1; val hi = (j until b.size).firstOrNull { m[it] >= 0 }?.let { m[it] } ?: a.size
            if (hi <= lo || hi - lo > n + 1 || put.isNotEmpty() && lo < put.last().second) continue
            val was = now.subList(lo, hi); if (was.any { it.ok } || was.minOf { it.p } >= sure || far(was.joinToString("") { it.t }, b.subList(from, j).joinToString("")) > .5f) continue
            // Другое окончание того же обычного слова: человек сказал «разметку», а не «разметка»
            if (was.size == n && was.indices.all { k -> val s = a[lo + k]; val z = b[from + k]; s == z || !lex[from + k].t.trim { !it.isLetterOrDigit() }.first().isUpperCase() && s.commonPrefixWith(z).length >= maxOf(4, maxOf(s.length, z.length) - 3) }) continue
            // Прежние слова остаются вариантом, время и уверенность тоже прежние
            val s = was.joinToString(" ") { it.t }; val t = dress(s, lex.subList(from, j).joinToString(" ") { it.t.trim { c -> !c.isLetterOrDigit() } }).split(' '); val x = was.first().a; val y = was.last().b
            put += Triple(lo, hi, t.mapIndexed { k, w -> Word(w, x + (y - x) * k / t.size, x + (y - x) * (k + 1) / t.size, was.minOf { it.p }, if (t.size == 1 && was.size == 1) listOf(s.trim { !it.isLetterOrDigit() }) else emptyList()) })
        }
        put.reversed().forEach { (lo, hi, w) -> for (k in lo until hi) o.removeAt(lo); o.addAll(lo, w) }
        return if (put.isEmpty()) now else o
    }

    /** Новый текст на старое время: совпавшие слова остаются, заменённые наследуют место, вставленные делят промежуток */
    fun retime(old: List<Word>, text: String, a: Int, b: Int): List<Word> {
        val t = text.split(Regex("\\s+")).filter { it.isNotEmpty() }; if (t.isEmpty()) return emptyList()
        if (old.isEmpty()) { val all = t.sumOf { it.length + 1 }; var k = 0; return t.map { s -> val f = a + (b - a).toLong() * k / all; k += s.length + 1; Word(s, f.toInt(), (a + (b - a).toLong() * k / all).toInt(), 1f, ok = true) } }
        val o = arrayOfNulls<Word>(t.size)
        for ((i, j) in align(old.map { norm(it.t) }, t.map { norm(it) })) if (i >= 0 && j >= 0) o[j] = if (old[i].t == t[j]) old[i] else Word(t[j], old[i].a, old[i].b, 1f, ok = true)
        for (j in t.indices) if (o[j] == null) {
            var k = j; while (k < t.size && o[k] == null) k++
            val f = if (j > 0) o[j - 1]!!.b else a; val e = (if (k < t.size) o[k]!!.a else b).coerceAtLeast(f)
            if (e - f < 60 * (k - j) && j > 0) { val p = o[j - 1]!!; val q = (p.b - p.a) / (k - j + 1); o[j - 1] = p.copy(b = p.a + q); for (x in j until k) o[x] = Word(t[x], p.a + q * (x - j + 1), p.a + q * (x - j + 2), 1f, ok = true) }
            else for (x in j until k) o[x] = Word(t[x], f + (e - f) * (x - j) / (k - j), f + (e - f) * (x - j + 1) / (k - j), 1f, ok = true)
        }
        return o.map { it!! }
    }
    /** Знаки и заглавная буква вокруг слова остаются на месте */
    fun dress(like: String, w: String): String {
        val pre = like.takeWhile { !it.isLetterOrDigit() }; val post = like.takeLastWhile { !it.isLetterOrDigit() }.let { if (pre.length + it.length > like.length) "" else it }
        val core = like.substring(pre.length, like.length - post.length); val x = w.trim().trim { !it.isLetterOrDigit() }
        val y = if (core.length > 1 && core[0].isUpperCase() && !core[1].isUpperCase()) x.replaceFirstChar { it.uppercase() } else x
        return pre + y + post
    }
}
