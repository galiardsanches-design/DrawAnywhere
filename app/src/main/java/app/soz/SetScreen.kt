package app.soz

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlin.concurrent.thread
import kotlin.math.roundToInt

@Composable private fun Head(t: String, back: () -> Unit) = Row(Modifier.padding(bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) { Box(Modifier.offset(x = (-6).dp)) { Round(R.drawable.i_back, "Назад", bg = Color.Transparent, on = back) }; T(t, 22.sp, FontWeight.Bold) }

@Composable private fun Rule() = Box(Modifier.padding(vertical = 14.dp).fillMaxWidth().height(1.dp).background(C.line))

/** Модель целиком: скачать, включить, удалить */
@Composable private fun Mod(m: Model, lead: String, extra: @Composable () -> Unit = {}) {
    val s by m.state.collectAsStateWithLifecycle(); var sure by remember { mutableStateOf(false) }
    Block {
        ModelBody(m, s, lead, null)
        if (s is Model.S.Have) {
            Spacer(Modifier.height(10.dp)); extra()
            Box(Modifier.press("Удалить: ${m.name}") { if (sure) { sure = false; thread { m.wipe() } } else sure = true }.padding(vertical = 8.dp)) { T(if (sure) "Точно удалить ${m.mb} МБ?" else "Удалить модель", 14.sp, FontWeight.SemiBold, if (sure) C.hot else C.dim) }
        }
    }
}

@Composable internal fun MainActivity.SetView(back: () -> Unit) {
    BackHandler(onBack = back); var lang by remember { mutableStateOf(App.lang) }
    val imm = getSystemService(InputMethodManager::class.java)
    val kb = remember(tick) { imm.enabledInputMethodList.any { it.packageName == packageName } }; val mc = remember(tick) { checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).statusBarsPadding().navigationBarsPadding().padding(20.dp, 10.dp, 20.dp, 30.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Head("Настройки", back)
        val g by Store.giga.state.collectAsStateWithLifecycle(); val ai by Store.llm.state.collectAsStateWithLifecycle(); val wh by Store.whisper.state.collectAsStateWithLifecycle(); val big = g is Model.S.Have || wh is Model.S.Have
        Block {
            Switch("Правка текста", if (Fix.all) "Каждую можно выключить отдельно. Действует в записях и в диктовке." else "Выключена: текст остаётся таким, как его услышал движок.", Fix.all, 17.sp) { Fix.all = !Fix.all }
            AnimatedVisibility(Fix.all) { Column {
                Rule(); T("Меняют текст", 13.sp, c = C.dim); Spacer(Modifier.height(4.dp))
                Row(Modifier.fillMaxWidth().padding(top = 6.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically) { T("Словарь", 15.sp, FontWeight.SemiBold, m = Modifier.weight(1f)); Pick(listOf("Выкл", "Мягко", "Сильно"), Fix.lex, "Словарь") { Fix.lex = it } }
                T(listOf("Слова из словаря никуда не подставляются.", "Слово из словаря ставится, только если движок сам сомневался и оно похоже на слух.", "Слова из словаря слышатся чаще, но могут появиться и там, где их не говорили.")[Fix.lex], 13.sp, c = C.dim, lh = 19.sp); Spacer(Modifier.height(8.dp))
                Switch("Запоминать мои исправления", if (Fix.lex > 0) "Исправленное слово попадает в словарь." else "Работает вместе со словарём.", Fix.learn && Fix.lex > 0) { if (Fix.lex > 0) Fix.learn = !Fix.learn else say("Сначала включи словарь") }
                Switch("Числа цифрами", "«Двадцать пять» станет «25».", Fix.num) { Fix.num = !Fix.num }
                Rule(); T("Только подсказывают", 13.sp, c = C.dim); Spacer(Modifier.height(4.dp))
                Switch("Сомнительные слова", "Подчёркивает места, где движок не уверен.", Fix.marks) { Fix.marks = !Fix.marks }
                Switch("Советы ИИ", if (ai !is Model.S.Have) "Модель не скачана, советов нет." else if (Fix.marks) "Предлагает замену отмеченному слову, а ставишь её ты касанием." else "Работает вместе с сомнительными словами.", Fix.doTips && ai is Model.S.Have) { if (ai !is Model.S.Have) say("Скачай «ИИ для слов» ниже") else if (Fix.marks) Fix.ai = !Fix.ai else say("Сначала включи «Сомнительные слова»") }
            } }
            Rule()
            Switch("Точная расшифровка", if (!big) "Модель не скачана, остаётся быстрый текст." else if (Fix.exact) "Сначала виден быстрый текст, потом его заменяет более точный." else "Остаётся быстрый текст, ошибок в нём больше.", Fix.exact && big) { if (big) Fix.exact = !Fix.exact else say("Скачай «Точный текст» ниже") }
            Spacer(Modifier.height(8.dp)); T("Готовую запись можно пересчитать: «Ещё», «Расшифровать заново».", 13.sp, c = C.dim, lh = 19.sp)
        }
        Mod(Store.giga, "")
        Mod(Store.whisper, if (g is Model.S.Have) "Точный текст ошибается реже, поэтому Whisper можно не держать. " else "") { var on by remember { mutableStateOf(App.best) }; Switch("Максимум точности", "Whisper слушает вторым и отмечает места, где услышал иначе. Дольше, сам текст не меняет.", on) { on = !on; App.best = on } }
        Mod(Store.voices, "") { var on by remember { mutableStateOf(App.split) }; Switch("Делить каждую запись", "Иначе раздели нужную сам, кнопка «Ещё» в записи.", on) { on = !on; App.split = on } }
        Mod(Store.llm, "")
        Block {
            val n by Lex.words.collectAsStateWithLifecycle()
            T("Словарь", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(6.dp)); T(if (n.isEmpty()) "Имена, марки машин, термины: их легче узнать, если они в словаре." else "Своих слов: ${n.size}.", 14.sp, c = C.dim, lh = 21.sp); Spacer(Modifier.height(16.dp)); Pill("Открыть словарь", R.drawable.i_book, bg = C.line, fg = C.ink) { screen = "lex" }
        }
        Block {
            T("Диктовка в других приложениях", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(6.dp))
            T(if (!mc) "Нужен микрофон." else if (!kb) "Включи «Сөз: диктовка» в списке клавиатур. Телефон предупредит о вводе текста, так он делает для любой клавиатуры." else "Готово. В любом поле переключи клавиатуру на «Сөз: диктовка» и говори. Свайп влево стирает слово, вправо возвращает.", 14.sp, c = C.dim, lh = 21.sp)
            Spacer(Modifier.height(16.dp))
            if (!mc) Pill("Разрешить микрофон", R.drawable.i_mic) { mic { tick++ } }
            else if (!kb) Pill("Включить", R.drawable.i_keyboard) { startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)) }
            else Pill("Выбрать клавиатуру", R.drawable.i_keyboard, bg = C.line, fg = C.ink) { imm.showInputMethodPicker() }
        }
        Block { T("Язык по умолчанию", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(6.dp)); T("«Авто» сам различает казахский, русский и английский, в том числе внутри одной записи.", 14.sp, c = C.dim, lh = 21.sp); Spacer(Modifier.height(14.dp)); Box(Modifier.offset(x = (-2).dp)) { Langs(lang) { lang = it; App.lang = it } } }
        Block {
            val fs by Repo.folders.collectAsStateWithLifecycle(); var add by remember { mutableStateOf("") }
            T("Папки", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(10.dp))
            Words(fs) { f -> val in_ = Repo.notes.value.filter { it.folder == f }.map { it.id }; val was = fs; Repo.dropFolder(f); say("Папка убрана, записи остались", "Вернуть") { Repo.folders(was); in_.forEach { i -> Repo.edit(i, true) { it.copy(folder = f) } } } }
            Spacer(Modifier.height(12.dp)); Input(add, "Новая папка", { add = it }) { Repo.folders(fs + add); add = "" }
        }
        val sp = listOf("live" to "Диктовка", "fast" to "Быстрый текст", "giga" to "Точный текст", "whisper" to "Whisper", "voices" to "Голоса").filter { App.rtf(it.first) > 0 }
        if (sp.isNotEmpty()) Block {
            T("Скорость на этом телефоне", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(10.dp))
            sp.forEach { (k, n) -> val r = App.rtf(k); Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), Arrangement.SpaceBetween) { T(n, 14.sp, c = C.dim); T(if (k == "live") (if (r < .9f) "успевает за речью" else "отстаёт от речи") else "минута за ${(r * 60).roundToInt().coerceAtLeast(1)} с", 14.sp, FontWeight.SemiBold, tnum = true) } }
        }
        T("Версия ${packageManager.getPackageInfo(packageName, 0).versionName}. Внутри TinyASR (GPL-3.0), GigaAM (MIT), Whisper (OpenAI, MIT), Nemotron Diarization (OpenMDW), Qwen (Apache-2.0), whisper.cpp, transcribe.cpp и llama.cpp (MIT), Silero VAD (MIT). Из-за TinyASR приложение распространяется по GPL-3.0: если отдаёшь его другим, открой исходный код.", 12.sp, c = C.dim, lh = 18.sp, m = Modifier.padding(6.dp, 10.dp))
    }
}

@Composable private fun Input(v: String, hint: String, on: (String) -> Unit, done: () -> Unit) = Row(Modifier.fillMaxWidth().clip(CircleShape).background(C.line).padding(start = 20.dp, end = 6.dp).height(50.dp), verticalAlignment = Alignment.CenterVertically) {
    val go = { if (v.isNotBlank()) done() }; Field(v, hint, Modifier.weight(1f), done = go, on = on); Round(R.drawable.i_plus, "Добавить: $hint", 38.dp, bg = C.ink, tint = C.inv, on = go)
}

/** Слова плашками; касание убирает */
@OptIn(ExperimentalLayoutApi::class)
@Composable private fun Words(l: List<String>, drop: ((String) -> Unit)?) = FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
    l.forEach { w -> key(w) { Row((if (drop != null) Modifier.press("Убрать: $w") { drop(w) } else Modifier).height(38.dp).clip(CircleShape).background(C.line).padding(start = 14.dp, end = if (drop != null) 10.dp else 14.dp), verticalAlignment = Alignment.CenterVertically) { T(w, 14.sp, lines = 1, m = Modifier.weight(1f, false)); if (drop != null) { Spacer(Modifier.width(6.dp)); I(R.drawable.i_close, 14.dp, C.dim) } } } }
}

@Composable internal fun MainActivity.LexView(back: () -> Unit) {
    BackHandler(onBack = back); val l by Lex.words.collectAsStateWithLifecycle(); val on by Lex.on.collectAsStateWithLifecycle(); var add by remember { mutableStateOf("") }; var open by remember { mutableStateOf("") }
    Column(Modifier.fillMaxSize().imePadding().verticalScroll(rememberScrollState()).statusBarsPadding().navigationBarsPadding().padding(20.dp, 10.dp, 20.dp, 30.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Head("Словарь", back)
        Block {
            T("Свои слова", 17.sp, FontWeight.SemiBold); Spacer(Modifier.height(6.dp)); T("Имена, фамилии, названия. Можно сразу несколько через запятую.", 14.sp, c = C.dim, lh = 21.sp); Spacer(Modifier.height(14.dp))
            Input(add, "Новое слово", { add = it }) { val got = Lex.add(add); add = ""; if (got.isEmpty()) say("Такое слово уже есть") }
            if (l.isNotEmpty()) { Spacer(Modifier.height(14.dp)); Words(l) { w -> Lex.drop(w); say("«$w» убрано", "Вернуть") { Lex.add(w) } } }
        }
        Lex.packs.forEach { p -> Block {
            Switch(p.name, p.hint, p.id in on) { Lex.pack(p.id) }
            Box(Modifier.press("Показать: ${p.name}") { open = if (open == p.id) "" else p.id }.padding(vertical = 6.dp)) { T(if (open == p.id) "Свернуть" else "Показать слова: ${p.words.size}", 14.sp, FontWeight.SemiBold, C.dim) }
            AnimatedVisibility(open == p.id) { Box(Modifier.padding(top = 8.dp)) { Words(p.words, null) } }
        } }
    }
}
