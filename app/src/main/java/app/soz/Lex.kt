package app.soz

import kotlinx.coroutines.flow.MutableStateFlow

/** Словарь: свои слова и готовые наборы. Движки охотнее слышат то, что в нём есть. */
object Lex {
    /** Ниже этой уверенности слово подчёркнуто: порог подобран на замерах */
    const val LIMIT = .55f
    /** Прибавка к счёту за каждый кусок слова: больше — чаще находит слово, но начинает слышать его и там, где его нет */
    const val BIAS = 1.5f
    /** Во втором проходе мягкого словаря можно смелее: лишнее всё равно отсеет проверка */
    const val SOFT = 2.2f
    val bias get() = if (soft) SOFT else BIAS
    /** Ниже этой уверенности слово считается сомнительным для словаря */
    const val SURE = .95f
    val soft get() = Fix.doLex == 1
    /** Языки, на которых советы ИИ чаще верны, чем вредны. Проверено на незнакомых фразах, чистых и с шумом, 24,5 тысячи слов: верных 59, вредных 12 */
    val TIPS = setOf("ru", "en", "kk")

    class Pack(val id: String, val name: String, val hint: String, val words: List<String>)
    val packs = listOf(
        Pack("cars", "Марки машин", "Camry, Кобальт, Chery", ("Тойота Камри,Камри,Королла,Хайлендер,Прадо,Лексус,Хёндай,Хёндай Туссан,Туссан,Соната,Элантра,Акцент,Крета,Санта Фе,Старекс,Киа,Спортейдж,Соренто,Серато,Киа Рио,Шевроле,Кобальт,Нексия,Малибу,Каптива,Оникс,Равон,Лада,Гранта,Веста,Приора,Нива,Ларгус,Фольксваген,Поло,Пассат,Джетта,Тигуан,Мерседес,Спринтер,БМВ,Ауди,Ниссан,Кашкай,Альмера,Мазда,Митсубиси,Аутлендер,Паджеро,Делика,Субару,Форестер,Аутбек,Рено,Дастер,Логан,Шкода,Октавия,Хонда,Одиссей,Джили,Монджаро,Чери,Тигго,Хавал,Джолион,Чанган,Джетур,Эксид,Омода,Джейку,Зикр,Ли Сян,Тесла,ГАЗель,УАЗ").split(',')),
        Pack("pdd", "ПДД и автошкола", "эстакада, айналма қозғалыс", ("автодром,эстакада,площадка,разметка,перестроение,опережение,регулировщик,перекрёсток,круговое движение,полоса разгона,встречная полоса,обочина,буксировка,стоп-линия,зебра,параллельная парковка,змейка,габариты,ближний свет,дальний свет,аварийка,ручник,сцепление,техосмотр,спецЦОН,штрафные баллы,теория ПДД," +
            "жол ережесі,жол белгісі,жол таңбасы,бағдаршам,реттеуші,қиылыс,айналма қозғалыс,басып озу,қайта сапқа тұру,жаяу жүргінші,жаяу жүргіншілер өткелі,теміржол өткелі,жол жиегі,қарсы жолақ,басты жол,қауіпсіздік белдігі,жүргізуші куәлігі,емтихан,тежегіш,ілінісу,айып балл").split(',')),
    )
    val words = MutableStateFlow<List<String>>(emptyList())
    val on = MutableStateFlow(setOf("cars", "pdd"))
    fun load() { App.prefs.getString("lex", null)?.let { s -> words.value = s.split('\n').filter { it.isNotBlank() } }; App.prefs.getStringSet("packs", null)?.let { on.value = it.toSet() } }
    private fun save() = App.prefs.edit().putString("lex", words.value.joinToString("\n")).putStringSet("packs", on.value).apply()
    /** Добавить можно сразу несколько, через запятую или с новой строки */
    fun add(s: String): List<String> { val l = clean(s).filter { x -> words.value.none { it.equals(x, true) } }; words.value = l + words.value; save(); return l }
    fun drop(w: String) { words.value = words.value - w; save() }
    fun pack(id: String) { on.value = if (id in on.value) on.value - id else on.value + id; save() }
    fun clean(s: String) = s.split('\n', ',', ';').map { it.trim().replace(Regex("\\s+"), " ").trim('.', '«', '»', '"') }.filter { it.length in 2..60 && it.any { c -> c.isLetter() } }.distinctBy { it.lowercase() }

    fun all() = words.value + packs.filter { it.id in on.value }.flatMap { it.words }
    /** Что отдаём движкам; пусто, если словарь выключен */
    fun lines() = if (Fix.doLex == 0) "" else all().joinToString("\n")
    fun keys() = all().flatMap { p -> listOf(p.split(' '), p.split(' ', '-')) }.map { p -> p.map { Txt.norm(it) }.filter { it.isNotEmpty() } }.filter { it.isNotEmpty() }.toSet()
    fun soft(now: List<Word>, lex: List<Word>) = Txt.soft(now, lex, keys(), SURE)
    /** Похожие на слух слова словаря */
    fun near(w: String): List<String> { if (Fix.doLex == 0) return emptyList(); val n = Txt.norm(w); if (n.length < 3) return emptyList(); return all().map { it to Txt.far(n, it) }.filter { it.second < .26f && Txt.norm(it.first) != n }.sortedBy { it.second }.take(2).map { it.first } }

    /** Исправленное слово идёт в словарь, если это новое слово, а не другая форма того же и не служебная мелочь */
    fun learn(was: String, now: String): String? {
        if (!Fix.doLearn) return null
        val a = Txt.norm(was); val b = now.trim().trim { !it.isLetterOrDigit() }; val n = Txt.norm(b)
        if (n.length < 4 || !n.any { it.isLetter() } || a == n || n.all { it.isDigit() }) return null
        val same = a.commonPrefixWith(n).length; if (a.length >= 4 && same >= maxOf(3, minOf(a.length, n.length) - 3) && same * 10 >= n.length * 6 && !b[0].isUpperCase()) return null
        if (Txt.far(a, n) > .75f) return null          // человек переписал мысль, а не поправил услышанное
        return add(b).firstOrNull()
    }
}
