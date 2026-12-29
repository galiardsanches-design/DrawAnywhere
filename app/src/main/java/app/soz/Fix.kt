package app.soz

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/** Что меняет услышанный текст. Один общий выключатель и отдельный для каждой правки; действует и в записях, и в диктовке. */
object Fix {
    private class Flag(val key: String, def: Boolean) { private var v by mutableStateOf(App.prefs.getBoolean(key, def)); var on: Boolean get() = v; set(x) { v = x; App.prefs.edit().putBoolean(key, x).apply() } }
    private val mAll = Flag("fix", true); private val mNum = Flag("num", true); private val mLearn = Flag("learn", true); private val mMarks = Flag("marks", true); private val mAi = Flag("ai", true); private val mExact = Flag("exact", true)
    /** Общий выключатель: без правки текст остаётся таким, как его услышал движок */
    var all by mAll::on
    var num by mNum::on
    var learn by mLearn::on
    var marks by mMarks::on
    var ai by mAi::on
    /** Точный движок слушает запись второй раз; это не правка слов, поэтому от общего выключателя не зависит */
    var exact by mExact::on
    private var pow by mutableIntStateOf(App.prefs.getInt("lexpow", 1))
    /** Словарь: 0 выключен, 1 осторожно, 2 сильнее */
    var lex: Int get() = pow; set(x) { pow = x; App.prefs.edit().putInt("lexpow", x).apply() }

    val doNum get() = all && num
    val doLearn get() = all && learn && lex > 0
    val doMarks get() = all && marks
    /** Совет виден у отмеченного слова, поэтому без отметок он не нужен */
    val doTips get() = doMarks && ai
    val doLex get() = if (all) lex else 0
}
