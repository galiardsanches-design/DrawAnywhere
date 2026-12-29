package app.soz

import java.io.ByteArrayOutputStream
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

/** Сохранение записи: Word, простой текст, субтитры. Без Android, чтобы проверять на компьютере. */
object Export {
    fun txt(n: Note, times: Boolean): ByteArray = ("\uFEFF" + if (!times) n.text else n.paragraphs().joinToString("\n\n") { p -> "[${clock(p[0].a / 16)}] " + (if (n.voices.size > 1 && p[0].spk > 0) n.voice(p[0].spk) + ": " else "") + p.joinToString(" ") { it.text } }).toByteArray()

    class Cue(val a: Long, val b: Long, val text: String)
    /** Субтитры: до двух строк по 42 знака, не длиннее шести секунд, по возможности до конца фразы */
    fun cues(n: Note): List<Cue> {
        val o = ArrayList<Cue>(); val many = n.voices.size > 1
        for (x in n.shown) {
            val w = x.words.ifEmpty { spread(x) }; var i = 0; var first = true
            while (i < w.size) {
                val head = if (many && x.spk > 0 && first) n.voice(x.spk) + ": " else ""; var k = i; var len = head.length + w[i].t.length
                while (k + 1 < w.size && len + 1 + w[k + 1].t.length <= 84 && w[k + 1].b - w[i].a <= 6000 && w[k + 1].a - w[k].b < 900) { val stop = w[k].t.last() in ".!?…" && len > 30; if (stop) break; k++; len += 1 + w[k].t.length }
                // не оставлять одно слово на следующий титр
                if (w.size - 1 - k == 1 && k > i + 2 && w[k].t.last() !in ".!?…") k--
                o += Cue(w[i].a.toLong(), maxOf(w[k].b.toLong(), w[i].a + 700L), wrap(head + w.subList(i, k + 1).joinToString(" ") { it.t })); i = k + 1; first = false
            }
        }
        return o.mapIndexed { i, c -> if (i + 1 < o.size && c.b > o[i + 1].a) Cue(c.a, maxOf(c.a + 1, o[i + 1].a), c.text) else c }
    }
    private fun wrap(s: String): String { if (s.length <= 42) return s; val m = s.indices.filter { s[it] == ' ' }.minByOrNull { kotlin.math.abs(it - s.length / 2) } ?: return s; return s.substring(0, m) + "\n" + s.substring(m + 1) }
    /** Слова без времени раскладываются по куску пропорционально длине */
    fun spread(x: Piece): List<Word> { val t = x.text.split(Regex("\\s+")).filter { it.isNotEmpty() }; val all = t.sumOf { it.length + 1 }.coerceAtLeast(1); val a = x.a / 16; val d = (x.b - x.a) / 16; var k = 0; return t.map { s -> val f = a + d * k / all; k += s.length + 1; Word(s, f.toInt(), (a + d * k / all).toInt()) } }
    private fun stamp(ms: Long) = "%02d:%02d:%02d,%03d".format(ms / 3600000, ms / 60000 % 60, ms / 1000 % 60, ms % 1000)
    fun srt(n: Note): ByteArray = cues(n).mapIndexed { i, c -> "${i + 1}\r\n${stamp(c.a)} --> ${stamp(c.b)}\r\n${c.text.replace("\n", "\r\n")}\r\n" }.joinToString("\r\n").toByteArray()

    private fun x(s: String) = buildString { for (c in s) when { c == '&' -> append("&amp;"); c == '<' -> append("&lt;"); c == '>' -> append("&gt;"); c == '"' -> append("&quot;"); c < ' ' && c != '\t' -> append(' '); else -> append(c) } }
    fun docx(n: Note, title: String, sub: String, times: Boolean): ByteArray {
        val W = "xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\""
        fun run(t: String, pr: String = "") = "<w:r>${if (pr.isEmpty()) "" else "<w:rPr>$pr</w:rPr>"}<w:t xml:space=\"preserve\">${x(t)}</w:t></w:r>"
        val lang = { l: String -> "<w:lang w:val=\"${mapOf("ru" to "ru-RU", "kk" to "kk-KZ", "en" to "en-US")[l] ?: "ru-RU"}\"/>" }
        val b = StringBuilder("<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><w:document $W><w:body>")
        b.append("<w:p><w:pPr><w:pStyle w:val=\"Title\"/></w:pPr>${run(title)}</w:p><w:p><w:pPr><w:pStyle w:val=\"Subtitle\"/></w:pPr>${run(sub)}</w:p>")
        val many = n.voices.size > 1; var was = -1
        val ps = n.paragraphs()
        if (ps.isEmpty()) n.draft.split("\n\n").forEach { b.append("<w:p>${run(it)}</w:p>") }
        for (p in ps) {
            val s = p[0].spk; b.append("<w:p>"); if (times) b.append(run(clock(p[0].a / 16) + "  ", "<w:color w:val=\"8A8A8A\"/><w:sz w:val=\"18\"/>"))
            if (many && s > 0 && (s != was || times)) b.append(run(n.voice(s) + ": ", "<w:b/>")); was = s
            b.append(run(p.joinToString(" ") { it.text }, lang(p[0].lang))).append("</w:p>")
        }
        b.append("<w:sectPr><w:pgSz w:w=\"11906\" w:h=\"16838\"/><w:pgMar w:top=\"1134\" w:right=\"1134\" w:bottom=\"1134\" w:left=\"1418\" w:header=\"709\" w:footer=\"709\" w:gutter=\"0\"/></w:sectPr></w:body></w:document>")
        val st = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><w:styles $W><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii=\"Calibri\" w:hAnsi=\"Calibri\" w:cs=\"Calibri\" w:eastAsia=\"Calibri\"/><w:sz w:val=\"24\"/><w:lang w:val=\"ru-RU\"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after=\"160\" w:line=\"288\" w:lineRule=\"auto\"/></w:pPr></w:pPrDefault></w:docDefaults>" +
            "<w:style w:type=\"paragraph\" w:default=\"1\" w:styleId=\"Normal\"><w:name w:val=\"Normal\"/></w:style>" +
            "<w:style w:type=\"paragraph\" w:styleId=\"Title\"><w:name w:val=\"Title\"/><w:basedOn w:val=\"Normal\"/><w:pPr><w:spacing w:after=\"60\"/></w:pPr><w:rPr><w:b/><w:sz w:val=\"40\"/></w:rPr></w:style>" +
            "<w:style w:type=\"paragraph\" w:styleId=\"Subtitle\"><w:name w:val=\"Subtitle\"/><w:basedOn w:val=\"Normal\"/><w:pPr><w:spacing w:after=\"280\"/></w:pPr><w:rPr><w:color w:val=\"8A8A8A\"/><w:sz w:val=\"20\"/></w:rPr></w:style></w:styles>"
        val files = listOf(
            "[Content_Types].xml" to "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/word/document.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml\"/><Override PartName=\"/word/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml\"/></Types>",
            "_rels/.rels" to "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"word/document.xml\"/></Relationships>",
            "word/_rels/document.xml.rels" to "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/></Relationships>",
            "word/document.xml" to b.toString(), "word/styles.xml" to st)
        return ByteArrayOutputStream().also { o -> ZipOutputStream(o).use { z -> files.forEach { (n, s) -> z.putNextEntry(ZipEntry(n)); z.write(s.toByteArray()); z.closeEntry() } } }.toByteArray()
    }
}
