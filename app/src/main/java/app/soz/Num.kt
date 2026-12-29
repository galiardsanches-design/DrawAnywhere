package app.soz

/** Числа, даты и время цифрами: русский, казахский, английский. Мелкие числа без единиц («один из нас») остаются словами. */
object Num {
    /** v — значение, k: 'u' единицы, 'n' десять…девятнадцать, 't' десятки, 'h' сотни (hundred, жүз), 'c' готовые сотни, 'm' множитель; ord — порядковое */
    private class V(val v: Long, val k: Char, val ord: Boolean = false)
    private val dict = HashMap<String, HashMap<String, V>>().apply {
        val ru = HashMap<String, V>(); val kk = HashMap<String, V>(); val en = HashMap<String, V>(); put("ru", ru); put("kk", kk); put("en", en)
        fun HashMap<String, V>.f(k: Char, s: String, from: Long = 0, step: Long = 1, ord: Boolean = false) = s.split(' ').forEachIndexed { i, x -> x.split('/').forEach { put(Txt.norm(it), V(from + i * step, k, ord)) } }
        ru.f('u', "ноль один/одна/одну/одно два/две три четыре пять шесть семь восемь девять"); ru.f('n', "десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать", 10)
        ru.f('t', "двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто", 20, 10); ru.f('c', "сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот", 100, 100)
        ru.f('m', "тысяча/тысячи/тысяч/тысячу", 1000); ru.f('m', "миллион/миллиона/миллионов", 1000000); ru.f('m', "миллиард/миллиарда/миллиардов", 1000000000)
        val e = listOf("ого", "ое", "ый", "ом", "ому", "ая", "ой"); fun o(st: String, k: Char, from: Long, step: Long = 1) = st.split(' ').forEachIndexed { i, s -> e.forEach { x -> ru[Txt.norm(s + x)] = V(from + i * step, k, true) } }
        o("перв втор", 'u', 1); listOf("третий", "третье", "третьего", "третьем", "третьему", "третья", "третьей").forEach { ru[it] = V(3, 'u', true) }; o("четверт пят шест седьм восьм девят", 'u', 4); o("десят одиннадцат двенадцат тринадцат четырнадцат пятнадцат шестнадцат семнадцат восемнадцат девятнадцат", 'n', 10)
        o("двадцат тридцат сороков пятидесят шестидесят семидесят восьмидесят девяност", 't', 20, 10); o("двухтысячн", 'm', 2000)
        kk.f('u', "нөл бір екі үш төрт бес алты жеті сегіз тоғыз"); kk.f('t', "он жиырма отыз қырық елу алпыс жетпіс сексен тоқсан", 10, 10); kk.f('h', "жүз", 100); kk.f('m', "мың", 1000); kk.f('m', "миллион", 1000000); kk.f('m', "миллиард", 1000000000)
        kk.f('u', "бірінші екінші үшінші төртінші бесінші алтыншы жетінші сегізінші тоғызыншы", 1, 1, true); kk.f('t', "оныншы жиырмасыншы отызыншы қырқыншы елуінші алпысыншы жетпісінші сексенінші тоқсаныншы", 10, 10, true); kk.f('h', "жүзінші", 100, 1, true); kk.f('m', "мыңыншы", 1000, 1, true)
        en.f('u', "zero one two three four five six seven eight nine"); en.f('n', "ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen", 10); en.f('t', "twenty thirty forty fifty sixty seventy eighty ninety", 20, 10); en.f('h', "hundred", 100); en.f('m', "thousand", 1000); en.f('m', "million", 1000000); en.f('m', "billion", 1000000000)
        en.f('u', "first second third fourth fifth sixth seventh eighth ninth", 1, 1, true); en.f('n', "tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth", 10, 1, true); en.f('t', "twentieth thirtieth fortieth fiftieth sixtieth seventieth eightieth ninetieth", 20, 10, true); en.f('h', "hundredth", 100, 1, true)
    }
    private val month = ("января февраля марта апреля мая июня июля августа сентября октября ноября декабря қаңтар ақпан наурыз сәуір мамыр маусым шілде тамыз қыркүйек қазан қараша желтоқсан " +
        "january february march april may june july august september october november december").split(' ').map { Txt.norm(it) }.toSet()
    private fun isMonth(s: String): Boolean = s in month || s.length > 5 && month.any { it.length > 3 && s.startsWith(it) && s.length - it.length in 1..4 && Txt.kazakh(s + it) }
    private val year = Regex("год(а|у|ом)?|году|жыл(ы|дың|да|дан|ға|ғы)?|жылы")
    /** После таких слов цифрой пишут и маленькое число */
    private val unit = Regex("процент.*|пайыз.*|percent|тенге|тг|теңге.*|рубл.*|доллар.*|dollars?|евро|километр.*|метр(а|ов|е|ах|ге|де)?|сантиметр.*|кило|килограмм.*|грамм.*|литр.*|час|часа|часов|минут.*|секунд.*|сағат.*|балл.*|штук.*|лет|жас.*|kilomet.*|met(er|re)s?|minutes?|hours?|seconds?|degrees|градус.*|мегабайт.*|гигабайт.*|литр")
    private val lead = Regex("номер|пункт|глава|страница|билет|сағат|нөмір|нөмірі|number|page|chapter|room")
    private val at = Regex("в|к|до|с|около|после|at|by|until|сағат")

    private val tail = "ларда лерде дан ден тан тен нан нен да де та те ға ге қа ке ның нің дың дің тың тің ды ді ты ті".split(' ')
    /** «Онда» и «бірге» — не числа */
    private val not = setOf("онда", "оған", "бірге", "бірде", "бірден", "бірте", "онды", "бірді")

    private class Hit(val v: Long, val n: Int, val ord: Boolean, val big: Boolean, val parts: Int)
    private fun parse(k: List<String>, i: Int, d: Map<String, V>, lang: String): Hit? {
        var j = i; var sum = 0L; var cur = 0L; var last = 'x'; var lastM = Long.MAX_VALUE; var ord = false; var parts = 0; var any = false
        while (j < k.size && !ord) {
            if (lang == "en" && k[j] == "and" && last == 'h' && j + 1 < k.size && d[k[j + 1]]?.k in listOf('u', 'n', 't')) { j++; continue }
            val x = d[k[j]] ?: break
            val ok = when (x.k) {
                'u' -> last == 'x' || last == 't' && x.v > 0 || last == 'c' && x.v > 0 || last == 'h' && x.v > 0 || last == 'm' && x.v > 0
                'n' -> last in "xchm"; 't' -> last in "xchm"; 'c' -> last in "xm"
                'h' -> last == 'x' || last == 'u' && cur % 100 in 1..9 && cur < 10 || last == 'm'
                else -> x.v < lastM && (last != 'm' || false) || last == 'x'
            }
            if (!ok) break
            when (x.k) { 'h' -> cur = (if (cur == 0L) 1 else cur) * x.v; 'm' -> { if (x.v == 2000L) sum += 2000 else sum += (if (cur == 0L) 1 else cur) * x.v; cur = 0; lastM = x.v }; else -> cur += x.v }
            last = x.k; ord = x.ord; parts++; any = true; j++
        }
        if (!any) return null
        return Hit(sum + cur, j - i, ord, sum + cur >= 10, parts)
    }
    private fun show(v: Long, l: String = ""): String { val s = v.toString(); return if (s.length < (if (l == "en") 4 else 5)) s else s.reversed().chunked(3).joinToString(if (l == "en") "," else "\u00A0").reversed() }
    private fun th(v: Long) = v.toString() + if (v % 100 in 11..13) "th" else when (v % 10) { 1L -> "st"; 2L -> "nd"; 3L -> "rd"; else -> "th" }

    fun fix(w: List<Word>, lang: String): List<Word> {
        val base = dict[lang] ?: return w; val k = w.map { Txt.norm(it.t) }.toMutableList(); val end = w.map { it.t.isNotEmpty() && !it.t.last().isLetterOrDigit() }.toMutableList()
        // Казахское «отызда», «беске»: число цифрой, окончание через дефис
        val suf = arrayOfNulls<String>(w.size)
        if (lang == "kk") for (i in k.indices) if (k[i] !in base && k[i] !in not) tail.firstOrNull { k[i].endsWith(it) && k[i].dropLast(it.length) in base }?.let { suf[i] = it; k[i] = k[i].dropLast(it.length); end[i] = true }
        if (k.none { it in base }) return w
        val o = ArrayList<Word>(); var i = 0; var hit = false
        fun put(from: Int, n: Int, s: String) { val l = w.subList(from, from + n); val post = l.last().t.takeLastWhile { !it.isLetterOrDigit() }; val pre = l[0].t.takeWhile { !it.isLetterOrDigit() }; val q = suf[from + n - 1]; o += Word(pre + s + (if (q != null) (if (s.endsWith("-")) "" else "-") + q else "") + post, l[0].a, l.last().b, l.minOf { it.p }, listOf(l.joinToString(" ") { it.t }.trim { !it.isLetterOrDigit() }), l.all { it.ok }); hit = true }
        while (i < w.size) {
            // Знак препинания внутри числа обрывает его
            var lim = i; while (lim < w.size && !end[lim]) lim++; val h = if (k[i] in base) parse(k.subList(0, minOf(w.size, lim + 1)), i, base, lang) else null
            if (h == null) { o += w[i++]; continue }
            val j = i + h.n; val nx = if (j < w.size && !end[j - 1]) k[j] else ""; val pv = if (i > 0 && !end[i - 1]) k[i - 1] else ""
            // Номера телефонов и коды: подряд три и больше чисел
            var run = 1; var q = j; val seq = ArrayList<Pair<Int, Hit>>(); seq += i to h
            while (q < w.size && !end[q - 1]) { val g = parse(k.subList(0, w.size), q, base, lang) ?: break; if (g.ord) break; seq += q to g; q += g.n; run++ }
            when {
                h.ord -> when {
                    isMonth(nx) && h.v in 1..31 -> { put(i, h.n, show(h.v, lang)); i = j }
                    nx.isNotEmpty() && year.matches(nx) && (h.v in 1000..2999) -> { put(i, h.n, h.v.toString()); i = j }
                    nx.isNotEmpty() && year.matches(nx) && lang == "kk" && h.v in 10..99 -> { put(i, h.n, h.v.toString() + "-"); i = j }
                    lang == "en" && h.v >= 10 -> { put(i, h.n, th(h.v)); i = j }
                    isMonth(pv) && lang == "en" -> { put(i, h.n, h.v.toString()); i = j }
                    lang == "kk" && h.v >= 10 -> { put(i, h.n, show(h.v, lang) + "-"); i = j }
                    else -> { repeat(h.n) { o += w[i++] } }
                }
                seq.size == 2 && h.v in 0..23 && seq[1].second.v in 0..59 && (seq[1].second.v >= 10 || seq[1].second.v == 0L) && h.parts <= 2 && at.matches(pv) -> { val n = h.n + seq[1].second.n; put(i, n, "${h.v}:%02d".format(seq[1].second.v)); i += n }
                run >= 3 -> { seq.forEach { (s, g) -> put(s, g.n, g.v.toString()) }; i = q }
                nx.isNotEmpty() && (nx.startsWith("процент") || nx == "пайыз" || nx == "percent") && !(h.v == 1L && h.n == 1 && nx != "процент" && nx != "пайыз" && nx != "percent") -> { put(i, h.n + 1, show(h.v, lang) + "%"); i = j + 1 }
                nx.isNotEmpty() && year.matches(nx) && h.v in 1000..2999 -> { put(i, h.n, h.v.toString()); i = j }
                isMonth(nx) && h.v in 1..31 -> { put(i, h.n, show(h.v, lang)); i = j }
                // «Миллион», «тысяча», «мың» сами по себе остаются словами, ровные миллионы пишем «5 миллионов»
                h.n == 1 && base[k[i]]!!.k in "mh" -> o += w[i++]
                h.v >= 1000000 && h.v % 1000000 == 0L && h.parts >= 2 && base[k[j - 1]]!!.k == 'm' -> { val g = parse(k.subList(0, j - 1), i, base, lang); if (g != null && g.n == h.n - 1) { put(i, h.n - 1, show(g.v, lang)); o += w[j - 1] } else repeat(h.n) { o += w[i + it] }; i = j }
                h.big || nx.isNotEmpty() && unit.matches(nx) && !(h.v == 1L) || lead.matches(pv) -> { put(i, h.n, if (h.v in 1900..2099) h.v.toString() else show(h.v, lang)); i = j }
                else -> repeat(h.n) { o += w[i++] }
            }
        }
        return if (hit) o else w
    }

    /** Для живой диктовки: число на стыке двух порций не трогаем, его продолжение ещё не прозвучало */
    class Flow { private var open = false
        fun fix(s: String, lang: String): String {
            val base = dict[lang]; if (s.isBlank() || base == null) return s
            val w = s.trim().split(' ').map { Word(it, 0, 0) }; val num = { x: Word -> Txt.norm(x.t) in base }
            var a = 0; if (open) while (a < w.size && num(w[a])) a++
            var b = w.size; if (w.last().t.last().isLetterOrDigit()) while (b > a && num(w[b - 1])) b--
            open = b < w.size || a == w.size && open
            return (w.subList(0, a) + fix(w.subList(a, b), lang) + w.subList(b, w.size)).joinToString(" ") { it.t }
        }
        private fun fix(w: List<Word>, lang: String) = if (w.isEmpty()) w else Num.fix(w, lang)
    }
}
