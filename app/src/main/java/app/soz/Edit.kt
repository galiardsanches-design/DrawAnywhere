package app.soz

/** Правки человека. Каждая возвращает отмену. */
object Edit {
    class Done(val learned: String?, val undo: () -> Unit)

    private fun words(x: Piece) = x.words.ifEmpty { Export.spread(x) }
    private fun put(id: String, f: (List<Piece>) -> List<Piece>): List<Piece> { val was = Repo.get(id)?.pieces ?: emptyList(); Repo.edit(id, true) { it.copy(pieces = f(it.pieces)) }; return was }
    private fun undo(id: String, was: List<Piece>, l: List<String>) = { Repo.edit(id, true) { it.copy(pieces = was) }; l.forEach { Lex.drop(it) } }

    fun word(id: String, p: Int, w: Int, now: String): Done? {
        val x = Repo.get(id)?.pieces?.getOrNull(p) ?: return null; val l = words(x); val old = l.getOrNull(w) ?: return null; val s = now.trim()
        val ins = if (s.isEmpty()) emptyList() else Txt.retime(emptyList(), Txt.dress(old.t, s).ifEmpty { s }, old.a, old.b).map { it.copy(alt = listOf(old.t.trim { c -> !c.isLetterOrDigit() })) }
        // Слово убрали: точка с него переходит на предыдущее
        val tail = old.t.takeLastWhile { it in ".!?" }; val before = l.subList(0, w).toMutableList(); if (ins.isEmpty() && tail.isNotEmpty() && before.isNotEmpty() && before.last().t.last().isLetterOrDigit()) before[before.size - 1] = before.last().let { it.copy(t = it.t + tail) }
        val got = if (s.isEmpty()) null else Lex.learn(old.t, s)
        val was = put(id) { it.mapIndexed { i, y -> if (i == p) y.with(before + ins + l.drop(w + 1), true) else y } }
        return Done(got, undo(id, was, listOfNotNull(got)))
    }
    fun ok(id: String, p: Int, w: Int) { put(id) { it.mapIndexed { i, y -> if (i == p) { val l = words(y); y.copy(words = l.mapIndexed { k, q -> if (k == w) q.copy(ok = true) else q }) } else y } } }

    /** Новый текст абзаца. Куски абзаца сливаются в один, время слов сохраняется */
    fun para(id: String, idx: List<Int>, text: String): Done? {
        val n = Repo.get(id) ?: return null; val ps = idx.mapNotNull { n.pieces.getOrNull(it) }; if (ps.isEmpty()) return null; val old = ps.flatMap { words(it) }; val was = old.joinToString(" ") { it.t }
        val clean = text.replace('\n', ' ').trim().replace(Regex("\\s+"), " "); if (clean == was) return null
        val w = Txt.retime(old, clean, (ps.first().a / 16).toInt(), (ps.last().b / 16).toInt()); val nw = clean.split(' ')
        val al = Txt.align(old.map { Txt.norm(it.t) }, nw.map { Txt.norm(it) }); val ch = al.count { (i, j) -> i < 0 || j < 0 || Txt.norm(old[i].t) != Txt.norm(nw[j]) }
        // Абзац переписан, а не поправлен: учиться тут нечему
        val got = ArrayList<String>(); if (ch <= maxOf(3, old.size * 3 / 10)) for ((i, j) in al) if (i >= 0 && j >= 0 && got.size < 8) Lex.learn(old[i].t, nw[j])?.let { got += it }
        val one = ps.first().copy(b = ps.last().b, end = true).with(w, true).let { if (it.orig.isEmpty() || ps.size > 1) it.copy(orig = was) else it }
        val pieces = put(id) { l -> l.mapIndexedNotNull { i, y -> if (i == idx[0]) one else if (i in idx) null else y } }
        return Done(got.joinToString(", ").ifEmpty { null }, undo(id, pieces, got))
    }
    /** Вернуть то, что услышал движок */
    fun back(id: String, idx: List<Int>): Done { val was = put(id) { l -> l.mapIndexed { i, y -> if (i in idx && y.edited && y.orig.isNotEmpty()) y.copy(text = y.orig, words = Export.spread(y.copy(text = y.orig)), edited = false, orig = "", end = false) else y } }; return Done(null, undo(id, was, emptyList())) }
}
