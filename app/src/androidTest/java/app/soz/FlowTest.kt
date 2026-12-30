package app.soz

import android.graphics.Bitmap
import android.util.Log
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.By
import androidx.test.uiautomator.UiDevice
import androidx.test.uiautomator.Until
import org.junit.Assert.*
import org.junit.FixMethodOrder
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.runners.MethodSorters
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder

@RunWith(AndroidJUnit4::class)
@FixMethodOrder(MethodSorters.NAME_ASCENDING)
class FlowTest {
    private val ins = InstrumentationRegistry.getInstrumentation()
    private val dev = UiDevice.getInstance(ins)
    private fun sh(s: String) = dev.executeShellCommand(s)
    private fun say(s: String) { Log.i("SOZTEST", s) }
    private fun shot(n: String) { val b = ins.uiAutomation.takeScreenshot(); val f = File(App.ctx.getExternalFilesDir(null), "$n.png"); f.outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 90, it) } }
    private fun <X> wait(sec: Int, f: () -> X?): X? { val e = System.currentTimeMillis() + sec * 1000; while (System.currentTimeMillis() < e) { f()?.let { return it }; Thread.sleep(50) }; return null }
    private fun home() { sh("am start -W -n app.soz/.MainActivity"); dev.wait(Until.hasObject(By.text("Сөз")), 10000) }
    private fun share(p: String) = sh("am start -W -f 0x10008000 -n app.soz.test/app.soz.FieldActivity --es share $p")

    /** Микрофон, который «слышит» запись в настоящем темпе */
    private fun wav(n: String) = Source { alive, out ->
        val b = ins.context.assets.open(n).readBytes(); val s = ByteBuffer.wrap(b, 44, b.size - 44).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer(); val t0 = System.nanoTime(); var k = 0L
        while (alive()) { val x = ShortArray(1600); val m = minOf(1600, s.remaining()); s.get(x, 0, m); out(x); k += 100; val w = k - (System.nanoTime() - t0) / 1_000_000; if (w > 0) Thread.sleep(w) }
    }
    private fun norm(s: String) = s.lowercase()

    @Test fun a_first() {
        sh("pm grant app.soz android.permission.RECORD_AUDIO"); sh("pm grant app.soz android.permission.POST_NOTIFICATIONS")
        home(); val t = System.nanoTime(); App.engine(); say("движок готов через ${(System.nanoTime() - t) / 1_000_000} мс после экрана"); Thread.sleep(700); shot("01-home-empty")
        assertNull(App.fault)
    }

    @Test fun b_voice() {
        share("0/PTT-mix.ogg")
        val n = wait(90) { Repo.notes.value.firstOrNull()?.takeIf { it.st == St.DONE } }; assertNotNull("не закончил: ${Repo.notes.value.firstOrNull()}", n)
        n!!.pieces.forEach { say("${it.a / 16000}–${it.b / 16000} ${it.lang} ${it.text}") }; say("быстрый проход: ${App.rtf("fast")} с на секунду")
        assertEquals("voice", n.kind); val t = norm(n.text); assertTrue(t, "атмосфер" in t && "кемпірқосақ" in t && "meteorological" in t); assertEquals(setOf("ru", "kk", "en"), n.pieces.map { it.lang }.toSet())
        Thread.sleep(700); shot("02-voice")
    }

    /** Файл приходит 20 секунд, текст обязан появиться раньше */
    @Test fun c_slow() {
        for (f in listOf("long.ogg", "long.mp3")) {
            share("20/$f"); val id = wait(10) { Repo.notes.value.firstOrNull { it.name == f }?.id }!!
            val t0 = System.currentTimeMillis(); val early = wait(19) { Repo.get(id)?.takeIf { it.st == St.LOAD && it.pieces.any { p -> p.text.length > 20 } } }
            say("$f: первый текст через ${System.currentTimeMillis() - t0} мс, файл ещё загружался: ${early != null}"); assertNotNull(early); Thread.sleep(3500); shot("03-loading"); val mid = Repo.get(id)!!.text.length
            val n = wait(120) { Repo.get(id)?.takeIf { it.st == St.DONE } }!!; say("$f: по ходу $mid знаков, всего ${n.text.length}, ${n.ms} мс"); assertTrue(n.text.length > mid)
        }
    }

    @Test fun d_m4a() { share("0/mix.m4a"); val n = wait(90) { Repo.notes.value.firstOrNull { it.name == "mix.m4a" && it.st == St.DONE } }; assertNotNull(n); assertTrue("кемпірқосақ" in norm(n!!.text)) }

    @Test fun e_dictate() {
        DictIme.source = { wav("mix.wav") }
        home(); dev.wait(Until.findObject(By.desc("Начать диктовку")), 8000).click(); Thread.sleep(6000); shot("04-dictate"); Thread.sleep(33000); shot("05-dictate-end")
        dev.wait(Until.findObject(By.desc("Закончить диктовку")), 8000).click()
        val n = wait(60) { Repo.notes.value.firstOrNull { it.kind == "dict" && it.st == St.DONE } }; assertNotNull(n); say("диктовка: ${n!!.draft}"); say("после полного прохода: ${n.text}"); say("живой проход: ${App.rtf("live")} с на секунду")
        val t = norm(n.draft); assertTrue(t, "атмосфер" in t && "кемпірқосақ" in t && "phenomen" in t)
        Thread.sleep(800); shot("06-dictated")
    }

    @Test fun f_ime() {
        DictIme.source = { wav("mix.wav") }
        say(sh("ime enable app.soz/.DictIme")); say(sh("ime set app.soz/.DictIme"))
        sh("am start -W -n app.soz.test/app.soz.FieldActivity"); val f = dev.wait(Until.findObject(By.desc("field")), 8000); assertNotNull(f)
        val t0 = System.currentTimeMillis(); var last = ""; val at = ArrayList<Pair<Long, String>>()
        while (System.currentTimeMillis() - t0 < 44000) { val s = runCatching { dev.findObject(By.desc("field")).text ?: "" }.getOrDefault(""); if (s != last) { last = s; at += System.currentTimeMillis() - t0 to s }; if (at.size == 4) shot("07-ime"); Thread.sleep(150) }
        at.take(14).forEach { say("${it.first} мс: ${it.second.takeLast(70)}") }; say("поле менялось ${at.size} раз; итог: $last"); shot("08-ime-end")
        val t = norm(last); assertTrue(t, "атмосфер" in t && "кемпірқосақ" in t && "phenomen" in t)
        dev.wait(Until.findObject(By.desc("Стереть слово")), 3000).click(); Thread.sleep(600); val less = dev.findObject(By.desc("field")).text; say("после «стереть слово»: …${less.takeLast(30)}"); assertTrue(less.length < last.length)
        sh("ime reset")
    }

    /** Скачивание с обрывом, проверка суммы, загрузка модели и уточнение. Модель маленькая: проверяется путь, а не точность */
    @Test fun g_whisper() {
        val a = InstrumentationRegistry.getArguments(); val url = a.getString("url")!!; val size = a.getString("size")!!.toLong(); val sha = a.getString("sha")!!
        home(); Store.whisper.start(url, size, sha); wait(60) { (Store.whisper.state.value as? Model.S.Down)?.takeIf { it.have > size / 4 } }; shot("09-download"); Store.whisper.stop(); Thread.sleep(700)
        val f = Store.whisper.state.value as Model.S.Fail; say("остановлено на ${f.have}"); assertTrue(f.have in 1 until size); Store.whisper.start(url, size, sha)
        assertNotNull("${Store.whisper.state.value}", wait(180) { Store.whisper.state.value as? Model.S.Have }); say("модель скачана и сошлась по сумме")
        share("0/PTT-mix.ogg"); val id = wait(15) { Repo.notes.value.firstOrNull()?.takeIf { it.busy }?.id }!!
        wait(120) { Repo.get(id)?.takeIf { it.st == St.WHISPER && it.pieces.any { p -> p.whisper } } }; shot("10-refine")
        val n = wait(240) { Repo.get(id)?.takeIf { it.st == St.DONE } }!!; n.pieces.forEach { say("whisper=${it.whisper} ${it.lang} ${it.text}") }; say("потоков: ${App.prefs.getInt("threads", 0)}, whisper: ${App.rtf("whisper")} с на секунду")
        assertTrue(n.pieces.any { it.whisper }); assertTrue(n.pieces.all { it.text.isNotBlank() })
    }

    private fun tap(d: String, sec: Int = 8) { val o = dev.wait(Until.findObject(By.desc(d)), sec * 1000L); assertNotNull("нет «$d»", o); o.click(); Thread.sleep(700) }
    private fun ready(id: String, sec: Int = 400) = wait(sec) { Repo.get(id)?.takeIf { it.st == St.DONE || it.st == St.ERROR } }.also { assertEquals("$it", St.DONE, it?.st) }!!

    /** Настоящая точная модель целиком: адрес, размер, сумма, казахский и смесь языков, сомнительные слова */
    @Test fun h_giga() {
        home(); Store.giga.start(); assertNotNull("${Store.giga.state.value}", wait(600) { Store.giga.state.value as? Model.S.Have }); say("точная модель скачана и сошлась по сумме")
        share("0/PTT-mix.ogg"); val id = wait(15) { Repo.notes.value.firstOrNull()?.takeIf { it.busy }?.id }!!
        wait(300) { Repo.get(id)?.takeIf { it.st == St.WHISPER && it.pieces.any { p -> p.eng == 'g' } } }; shot("20-giga-work")
        val n = ready(id); n.pieces.forEach { p -> say("${p.eng} ${p.lang} ${p.words.joinToString(" ") { it.t + (if (it.unsure) "(?${it.alt.joinToString("/")})" else "") }}") }; say("точный: ${App.rtf("giga")} с на секунду, потоков ${App.prefs.getInt("gthreads", 0)}")
        assertTrue(n.pieces.all { it.eng == 'g' }); assertTrue("аспан күмбезінде" in norm(n.text)); Thread.sleep(700); shot("21-giga")
        val g = n.pieces.withIndex().firstNotNullOfOrNull { (i, p) -> p.words.indexOfFirst { it.unsure }.takeIf { it >= 0 }?.let { i to it } }; say("сомнительное: $g")
    }

    @Test fun i_edit() {
        home(); val n = Repo.notes.value.first { it.pieces.any { p -> p.eng == 'g' } }; val p = n.pieces.indexOfFirst { it.words.size > 4 }; val w = n.pieces[p].words[2]
        val d = Edit.word(n.id, p, 2, "Дамиранов")!!; say("«${w.t}» → «${Repo.get(n.id)!!.pieces[p].words[2].t}», в словарь: ${d.learned}"); assertTrue("Дамиранов" in Repo.get(n.id)!!.text); d.undo(); assertEquals(n.text, Repo.get(n.id)!!.text)
        dev.wait(Until.findObject(By.descStartsWith("Запись:")), 8000).click(); Thread.sleep(900); tap("Править текст"); shot("22-edit"); val f = dev.wait(Until.findObject(By.clazz("android.widget.EditText")), 5000); assertNotNull(f); f.text = "Жаңа мәтін осында"; Thread.sleep(500); tap("Готово"); shot("23-edited")
        val now = Repo.notes.value.first(); say("после правки: ${now.text.take(80)}"); assertTrue(now.text.startsWith("Жаңа мәтін осында")); assertTrue(now.pieces[0].edited)
        Thread.sleep(2500); val w1 = dev.wait(Until.findObject(By.descContains("мәтін осында")), 8000); assertNotNull(w1); w1.click(900); Thread.sleep(1200); shot("30-word"); dev.pressBack(); Thread.sleep(600)
        tap("Ещё"); shot("24-menu"); dev.pressBack(); Thread.sleep(500); tap("Поделиться и сохранить"); shot("25-save"); dev.pressBack(); Thread.sleep(500)
        for (x in listOf("docx", "txt", "srt")) { val b = when (x) { "docx" -> Export.docx(now, "Проверка", "", true); "txt" -> Export.txt(now, true); else -> Export.srt(now) }; File(App.ctx.getExternalFilesDir(null), "e.$x").writeBytes(b); say("$x: ${b.size} байт"); assertTrue(b.size > 60) }
        dev.pressBack(); Thread.sleep(600)
    }

    @Test fun j_voices() {
        Store.voices.start(); assertNotNull("${Store.voices.state.value}", wait(300) { Store.voices.state.value as? Model.S.Have })
        val n = Repo.notes.value.first { it.pieces.any { p -> p.eng == 'g' } }; Engine.voices(n.id); Thread.sleep(300); val r = ready(n.id); say("голосов: ${r.voices.size}; ${r.text.take(300)}"); assertTrue(r.voices.isNotEmpty()); assertTrue(r.text.isNotBlank())
        home(); dev.wait(Until.findObject(By.descStartsWith("Запись:")), 8000).click(); Thread.sleep(1200); shot("26-voices"); dev.pressBack(); Thread.sleep(500)
    }

    /** Вторая программа (probe) читает модель из «Сөз»; модель удаляют посреди чтения */
    @Test fun p_share() {
        var n = 0; sh("logcat -c -b main")
        fun ask(what: String, id: String = "voices"): String { val k = ++n; sh("am start -W -n app.probe/.Main --es do $what --es id $id --ei n $k"); val r = wait(60) { sh("logcat -d -v raw -s PROBE").lines().firstOrNull { it.startsWith("$k ") } }; assertNotNull("$what молчит", r); say("проба $what: ${r!!.take(900)}"); return r.substringAfter(' ') }
        val m = Store.voices; if (!m.have) { m.start(); assertNotNull(wait(300) { m.state.value as? Model.S.Have }) }
        val l = ask("list").split(" | "); assertEquals("id,size,sha256,ready,version", l[0]); assertEquals(4, l.size - 1); assertTrue("voices,${m.size},${m.sha},1,4" in l)
        val r = ask("read"); assertTrue(r, "read ${m.sha}" in r && "mmap ${m.sha}" in r && "размер ${m.size} ${m.size}" in r && "запись: отклонена" in r)
        val d = ask("deny"); assertTrue(d, d.split(" ").all { it == "ok" })
        val pid = ask("hold").substringAfter("держу "); ins.runOnMainSync { m.wipe() }; assertFalse(m.file.exists())
        assertEquals("FileNotFoundException", ask("miss")); assertTrue(ask("list").contains("voices,${m.size},${m.sha},0,4"))
        val c = ask("check"); assertTrue(c, "дочитано ${m.size} read ${m.sha} mmap ${m.sha} $pid" in c)
        // Недокачанная и чужая по размеру не отдаются
        File(m.file.path + ".part").writeBytes(ByteArray(1000)); assertEquals("FileNotFoundException", ask("miss")); m.file.writeBytes(ByteArray(1000)); assertEquals("FileNotFoundException", ask("miss")); ins.runOnMainSync { m.wipe() }
    }

    @Test fun k_join() {
        val l = Repo.notes.value.filter { it.st == St.DONE && it.ms in 1..100000 }.take(2); val id = Engine.join(l.map { it.id }); val n = ready(id, 60); say("соединено: ${n.ms} мс из ${l.map { it.ms }}"); assertTrue(n.ms >= l.sumOf { it.ms }); assertTrue(l.all { x -> x.shown.first().text.take(12) in n.text }); assertTrue(Repo.audio(n).length() > 100000)
    }

    /** Два голосовых, присланных вместе, и общий текст одним касанием */
    @Test fun k_pack() {
        val was = Repo.notes.value.size; share("0/PTT-mix.ogg,0/mix.m4a"); assertNotNull(wait(15) { Repo.notes.value.size.takeIf { it == was + 2 } }); tap("В один текст"); shot("31-pack")
        val id = Repo.notes.value.first { it.kind == "join" && it.from.size == 2 && it.busy }.id; val n = ready(id, 500); say("вместе: ${n.ms} мс, абзацев ${n.paragraphs().size}"); assertTrue(n.ms > 70000); shot("32-joined"); dev.pressBack(); Thread.sleep(500)
    }

    /** ИИ для слов: настоящая модель, выбор из двух услышанных вариантов */
    @Test fun k_llm() {
        Store.llm.start(); assertNotNull("${Store.llm.state.value}", wait(400) { Store.llm.state.value as? Model.S.Have }); Heavy.drop()
        assertTrue(Llm.load(Store.llm.file.path.toByteArray(), 4))
        val b = { x: String -> x.toByteArray() }
        val t = System.nanoTime()
        val s = Llm.score(b("Сам автомобиль убрали с места происшествия в тот же день примерно в 12 часов по"), arrayOf(b(" гримвичу."), b(" Гринвичу.")), b(""), false)!!; say("ИИ: гримвичу ${s[0]}, Гринвичу ${s[1]}, ${(System.nanoTime() - t) / 1_000_000} мс"); assertTrue(s[1] > s[0]); Llm.free()
        val w = Word("по", 0, 10, .3f, listOf("на"), tip = true); val n = Note("x", 0, "", "file", "x", pieces = listOf(Piece(0, 1, "ru", "по", words = listOf(w)))); assertTrue(Repo.read(Repo.write(n)).pieces[0].words[0].tip)
    }

    /** Файлы версии 1.0 читаются как есть */
    @Test fun l_old() {
        val j = org.json.JSONObject("""{"id":"old1","at":1767000000000,"name":"PTT-1.opus","kind":"voice","file":"old1.a","ms":4000,"mode":"auto","draft":"","st":"DONE","err":"","pieces":[{"a":0,"b":64000,"l":"ru","t":"Старая запись осталась на месте.","w":true}]}""")
        File(Repo.dir, "old1.json").writeText(j.toString()); File(Repo.dir, "old1.a").writeBytes(ByteArray(10)); Repo.load(); val n = Repo.get("old1")!!; assertEquals("Старая запись осталась на месте.", n.text); assertTrue(n.pieces[0].whisper)
        assertNotNull(Edit.word("old1", 0, 1, "заметка")); assertEquals("Старая заметка осталась на месте.", Repo.get("old1")!!.text); Lex.drop("заметка")
    }

    @Test fun m_notify() {
        home(); dev.pressHome(); Thread.sleep(1500); val nm = App.ctx.getSystemService(android.app.NotificationManager::class.java); val n = Repo.notes.value.first { it.st == St.DONE && it.text.isNotBlank() }; assertFalse(MainActivity.seen); Alerts.done(n.id)
        assertNotNull(wait(5) { nm.activeNotifications.firstOrNull { it.id == 2 } }); dev.openNotification(); val ids = { nm.activeNotifications.joinToString { "${it.id}/${it.notification.channelId}/${it.notification.extras.getString("android.title")}" } }; for (k in 1..6) { Thread.sleep(500); say("шторка $k: [${ids()}] на экране=${MainActivity.seen} заголовок=${dev.hasObject(By.text("Текст готов"))}") }; shot("27-ready"); assertTrue(dev.hasObject(By.textContains("Текст готов"))); dev.pressBack(); home(); Thread.sleep(500); assertTrue(nm.activeNotifications.none { it.id == 2 })
    }

    /** Диктовка без экрана и быстрее настоящего времени */
    private fun dictate(f: String): String {
        val b = ins.context.assets.open(f).readBytes(); val s = ByteBuffer.wrap(b, 44, b.size - 44).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer(); val o = StringBuilder(); App.lastLang = "ru"; val end = java.util.concurrent.CountDownLatch(1)
        val d = Dictation("auto", null, { c, _, _ -> if (c.isNotBlank()) o.append(c).append(' ') }, { end.countDown() })
        d.start { _, out -> while (s.hasRemaining()) { val x = ShortArray(minOf(1600, s.remaining())); s.get(x); out(x) }; d.stop() }; assertTrue(end.await(200, java.util.concurrent.TimeUnit.SECONDS)); return o.toString().trim()
    }

    /** Правка: общий выключатель, словарь в трёх положениях, числа; в записи и в диктовке */
    @Test fun o_fix() {
        Lex.add("Кобальт"); assertTrue(Fix.all); assertEquals(1, Fix.lex)
        Fix.all = false; assertEquals("", Lex.lines()); assertFalse(Fix.doNum); assertFalse(Fix.doMarks); assertNull(Lex.learn("слово", "Кемпірқосақ")); val raw = dictate("mix.wav"); say("диктовка без правки: $raw")
        Fix.all = true; Fix.lex = 1; val soft = dictate("mix.wav"); say("диктовка, словарь мягко: $soft"); Fix.lex = 2; say("диктовка, словарь сильно: ${dictate("mix.wav")}"); Fix.lex = 1
        // В записи нет слов из словаря, значит, мягкий словарь ничего не должен тронуть
val wd = { x: String -> x.split(' ').map { Txt.norm(it) }.filter { it.isNotEmpty() } }; val diff = Txt.align(wd(raw), wd(soft)).count { (i, j) -> i < 0 || j < 0 || wd(raw)[i] != wd(soft)[j] }; say("отличий без правки и с мягким словарём: $diff"); assertTrue("$diff", diff <= 2); assertTrue("атмосфер" in norm(raw))
        val w = "двадцать пять процентов".split(' ').map { Word(it, 0, 0) }; assertEquals("25%", Num.fix(w, "ru").joinToString(" ") { it.t })
        home(); tap("Настройки"); Thread.sleep(500); shot("40-fix-on"); tap("Словарь: Выкл"); assertEquals(0, Fix.lex); shot("41-fix-lex-off"); tap("Словарь: Сильно"); assertEquals(2, Fix.lex); tap("Словарь: Мягко"); assertEquals(1, Fix.lex)
        tap("Числа цифрами"); assertFalse(Fix.num); tap("Числа цифрами"); assertTrue(Fix.num); tap("Сомнительные слова"); assertFalse(Fix.doMarks); assertFalse(Fix.doTips); tap("Сомнительные слова")
        tap("Правка текста"); assertFalse(Fix.all); assertFalse(App.prefs.getBoolean("fix", true)); shot("42-fix-off"); tap("Правка текста"); assertTrue(Fix.all); val was = Fix.exact; tap("Точная расшифровка"); say("точная: $was → ${Fix.exact}"); Fix.exact = true
        dev.swipe(dev.displayWidth / 2, dev.displayHeight * 4 / 5, dev.displayWidth / 2, dev.displayHeight / 5, 30); Thread.sleep(900); shot("43-fix-more"); dev.pressBack(); Thread.sleep(600); Lex.drop("Кобальт")
    }

    @Test fun n_screens() {
        val l = Repo.notes.value; Repo.edit(l[0].id, true) { it.copy(title = "Урок: перекрёстки", folder = "Уроки") }; Repo.edit(l[1].id, true) { it.copy(folder = "Клиенты") }
        home(); Thread.sleep(900); shot("11-home"); tap("Поиск"); val f = dev.wait(Until.findObject(By.clazz("android.widget.EditText")), 5000); f.text = "атмосф"; Thread.sleep(900); shot("15-search"); assertNotNull(dev.findObject(By.descStartsWith("Запись:"))); tap("Закрыть поиск")
        dev.wait(Until.findObject(By.descStartsWith("Запись:")), 5000).click(900); Thread.sleep(900); shot("16-select"); tap("Снять выбор")
        tap("Словарь"); shot("17-dict"); dev.pressBack(); Thread.sleep(700); dev.pressBack(); Thread.sleep(700)
        tap("Настройки"); shot("12-settings"); sh("cmd uimode night yes"); Thread.sleep(1500); shot("13-settings-dark"); dev.pressBack(); Thread.sleep(1200); shot("14-home-dark"); sh("cmd uimode night no")
    }
}
