package app.soz

import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.pow

/** Что услышали движки: сводим в слова с временем, уверенностью и вариантами */
object Heard {
    private fun MutableList<String>.offer(like: String, w: String): Boolean { val n = Txt.norm(w); return n.isNotEmpty() && n != Txt.norm(like) && none { Txt.norm(it) == n } && size < 4 && add(w.trim { !it.isLetterOrDigit() }) }

    /** Второй движок услышал то же — уверенности больше, другое — меньше, а его слово становится вариантом */
    fun second(l: List<Word>, other: List<Word>, yes: Float, no: Float): List<Word> {
        if (other.isEmpty() || l.isEmpty()) return l
        val o = l.toMutableList()
        for ((i, j) in Txt.align(l.map { Txt.norm(it.t) }, other.map { Txt.norm(it.t) })) if (i >= 0) {
            val w = o[i]; if (w.ok) continue; val x = if (j >= 0) other[j] else null
            o[i] = when { x == null -> w.copy(p = w.p * no); Txt.norm(x.t) == Txt.norm(w.t) -> w.copy(p = 1 - (1 - w.p) * yes); else -> { val a = w.alt.toMutableList(); if (Txt.far(w.t, x.t) < .7f) a.offer(w.t, x.t); w.copy(p = w.p * no, alt = a) } }
        }
        return o
    }

    /** «Ыыы», «эээ», «ммм» — не слова */
    private val hum = Regex("[\\p{P}]*(ы{2,}|э{2,}|м{2,}|m{2,}|ә{3,})[\\p{P}]*", RegexOption.IGNORE_CASE)
    fun words(a: JSONArray, at: Int) = List(a.length()) { a.getJSONObject(it).run { Word(getString("t"), at + getInt("a"), at + getInt("b"), getDouble("p").toFloat()) } }.filter { it.t.isNotBlank() && !hum.matches(it.t) }

    /** GigaAM: слова с точным временем и несколько прочтений всей фразы */
    fun exact(r: JSONObject, at: Int, old: List<Word>): List<Word> {
        val l = words(r.getJSONArray("words"), at); if (l.isEmpty()) return l; val v = l.map { it.alt.toMutableList() }; val ad = l.map { ArrayList<Float>() }; val al = r.optJSONArray("alts") ?: JSONArray()
        for (k in 0 until al.length()) { val x = al.getJSONObject(k); val d = x.optDouble("d").toFloat(); val t = words(x.getJSONArray("words"), 0).map { it.t }
            for ((i, j) in Txt.align(l.map { Txt.norm(it.t) }, t.map { Txt.norm(it) })) if (i >= 0 && j >= 0 && v[i].offer(l[i].t, t[j])) ad[i] += d }
        // Быстрый движок слышит хуже, поэтому на уверенность не влияет, но его слово идёт в варианты
        if (old.isNotEmpty()) for ((i, j) in Txt.align(l.map { Txt.norm(it.t) }, old.map { Txt.norm(it.t) })) if (i >= 0 && j >= 0 && Txt.far(l[i].t, old[j].t) < .7f) v[i].offer(l[i].t, old[j].t)
        // Этот движок почти всегда уверен больше чем на 0,95: растягиваем шкалу, чтобы порог был общий
        return l.mapIndexed { i, w -> w.copy(p = w.p.pow(11.6f), alt = v[i], ad = ad[i]) }.let { Lex.soft(it, lex(r)) }.map { w -> if (w.p < Lex.LIMIT) { val a = w.alt.toMutableList(); Lex.near(w.t).forEach { a.offer(w.t, it) }; w.copy(alt = a) } else w }
    }

    /** Слова второго прохода со словарём, если он был */
    fun lex(r: JSONObject) = r.optJSONArray("lex")?.let { words(it, 0) } ?: emptyList()
    fun pairs(a: JSONArray) = List(a.length()) { a.getJSONArray(it).run { Word(getString(0), 0, 0, getDouble(1).toFloat()) } }

    /** Три и больше слов подряд, которые быстрый движок услышал там, где точный промолчал */
    fun lost(w: List<Word>, old: List<Word>, from: Int, to: Int): List<List<Word>> = (0..w.size).mapNotNull { k ->
        val a = if (k > 0) w[k - 1].b else from; val b = if (k < w.size) w[k].a else to
        if (b - a < 900) null else old.filter { val m = (it.a + it.b) / 2; m > a + (if (k > 0) 250 else 0) && m < b - (if (k < w.size) 100 else 0) }.takeIf { it.size > 2 }
    }

    /** Whisper: своё время слов он знает плохо, берём его у прежнего текста. Если точный текст уже есть, Whisper только второе мнение. */
    fun whisper(r: JSONObject, old: List<Word>, opinion: Boolean): List<Word> {
        val at = old.firstOrNull()?.a ?: 0; val l = r.getJSONArray("words").let { a -> List(a.length()) { a.getJSONArray(it).run { Word(getString(0), at, at, getDouble(1).toFloat()) } } }
        if (opinion) return second(old, l, .6f, .58f)
        val t = Txt.retime(old, l.joinToString(" ") { it.t }, at, old.lastOrNull()?.b ?: at); if (t.size != l.size) return t
        return second(t.mapIndexed { i, w -> w.copy(p = l[i].p, ok = false, alt = emptyList()) }, old, .6f, .8f)
    }

    /** Отрезки (начало, конец в мс, номер) раскладываем по словам и режем куски там, где заговорил другой */
    fun voices(l: List<Piece>, seg: List<Triple<Int, Int, Int>>): List<Piece> {
        val num = HashMap<Int, Int>()
        fun who(a: Int, b: Int): Int { val s = HashMap<Int, Int>(); seg.forEach { (x, y, k) -> val o = minOf(b, y) - maxOf(a, x); if (o > 0) s[k] = (s[k] ?: 0) + o }; return s.maxByOrNull { it.value }?.key ?: seg.minByOrNull { (x, y, _) -> maxOf(x - b, a - y, 0) }!!.third }
        val out = ArrayList<Piece>()
        for (p in l) {
            if (p.words.isEmpty()) { out += p.copy(spk = who((p.a / 16).toInt(), (p.b / 16).toInt())); continue }
            val k = p.words.map { who(it.a, maxOf(it.b, it.a + 40)) }.toIntArray()
            // Одинокое слово чужим голосом посреди фразы — почти всегда ошибка на границе
            for (i in 1 until k.size - 1) if (k[i] != k[i - 1] && k[i - 1] == k[i + 1] && p.words[i].b - p.words[i].a < 700) k[i] = k[i - 1]
            var i = 0; while (i < k.size) { var j = i; while (j + 1 < k.size && k[j + 1] == k[i]) j++
                if (i == 0 && j == k.size - 1) out += p.copy(spk = k[0])
                else { val w = p.words.subList(i, j + 1).toList(); out += p.copy(a = if (i == 0) p.a else w[0].a * 16L, b = if (j == k.size - 1) p.b else w.last().b * 16L, words = w, text = w.joinToString(" ") { it.t }, spk = k[i], end = p.end && j == k.size - 1) }
                i = j + 1 }
        }
        out.sortBy { it.a }; val said = out.filter { it.text.isNotBlank() }; said.forEach { if (it.spk !in num) num[it.spk] = num.size + 1 }
        return out.map { it.copy(spk = num[it.spk] ?: 0) }.map { if (num.size < 2) it.copy(spk = 1) else it }
    }
}
