// Проверяет математику: каждую готовую задачу, сотни случайных на каждый генератор и числовые равенства в текстах.
// Запуск: node tests/verify.js [id темы] [--eq]
'use strict';
const { TOPICS, BY, STAGES, M, fig, K } = require('./load'), { chain } = require('./tex');
const katex = require('../vendor/katex/katex.min.js'); const MACROS = require('../js/macros.js');
const only = process.argv.slice(2).filter(a => !a.startsWith('--')), SHOWEQ = process.argv.includes('--eq'), N = +(process.env.N || 150);
const errs = [], err = (t, w, m) => errs.push(`${t.id} · ${w}: ${m}`); const cnt = { ex: 0, step: 0, tasks: 0, gen: 0, rand: 0, eq: 0, id: 0, tex: 0, concept: 0 }, eqs = [], concept = [], skips = [];
let PH = 0; const numeq = (a, b, e) => PH && !e ? Math.abs(a - b) <= 2e-3 * Math.max(Math.abs(a), Math.abs(b)) + 1e-40 : Math.abs(a - b) <= (e || 1e-7 * Math.max(1, Math.abs(a), Math.abs(b)));
const fixTex = s => s.replace(/(\d),(\d)/g, '$1{,}$2');
function text(t, w, s) {
  if (!s) return; s = String(s); const parts = s.split('$'); if (s.replace(/\$\$/g, '').split('$').length % 2 === 0) return err(t, w, 'непарный $: ' + s.slice(0, 80));
  if (PH && /₀|₁|₂|₃|⁻|⁴/.test(s.replace(/@@\d+@@/g, ''))) err(t, w, 'индексы только через $..$: ' + s.slice(0, 80)); if (/undefined|NaN|Infinity|\[object/.test(s.replace(/\[\[.+?\]\](?!\])/g, ''))) err(t, w, 'мусор в тексте: ' + s.slice(0, 120));
  if (PH) for (const f of s.matchAll(/@@(\d+)@@/g)) try { const h = fig.render(+f[1]); if (/NaN|undefined|Infinity/.test(h.replace(/<(pre|code)[^]*?<\/\1>/g, ''))) err(t, w, 'рисунок с NaN'); } catch (e) { err(t, w, 'рисунок: ' + e.message); }
  const re = /\$\$([^$]+)\$\$|\$([^$]+)\$/g; let m;
  while ((m = re.exec(s))) {
    const x = m[1] || m[2]; cnt.tex++; if (/\t/.test(x) || !m[1] && /\n/.test(x)) err(t, w, 'табуляция или перенос внутри формулы: ' + JSON.stringify(x).slice(0, 80));
    if (/[\x00-\x08\x0b-\x1f]/.test(x) || /(^|[^\\a-zA-Z])(frac|sqrt|cdot|sin|cos|tg|lg|ln|left|right|ge|le|ne|pi|pm|vec|alpha|beta|in|cup|cap|infty|text)(?![a-zA-Z])/.test(x.replace(/\\[a-zA-Z]+/g, '\\').replace(/\\text\{[^}]*\}/g, ''))) err(t, w, 'потеряна обратная черта: ' + x);
    try { katex.renderToString(fixTex(x), { macros: { ...MACROS }, throwOnError: true, strict: false }); } catch (e) { err(t, w, 'TeX: ' + x + ' → ' + e.message.slice(0, 90)); }
    for (const q of x.split(/\\quad|\\qquad|\\Rightarrow|\\to(?!p)|,\\ |\\\\/)) { let c; try { c = chain(q, PH); } catch (e) { continue; } cnt.eq += c.n || 0; if (PH && c.skip && /=.*=/.test(q) && !/\\text\{ /.test(q)) skips.push(`${t.id} · ${w}: ${q}`); if (c.bad && !w.startsWith('oops')) err(t, w, `неверное равенство: ${q}  (${c.bad})`); if (c.id === 'id') cnt.id++; if (c.id === 'eq') eqs.push(`${t.id} · ${w}: ${q}`); }
  }
  if (/\\(frac|cdot|sqrt)/.test(s.replace(re, ''))) err(t, w, 'TeX вне $: ' + s.replace(re, '').slice(0, 100));
}
function problem(t, w, p, rnd) { const was = PH; PH = t.sub === 'f' || p.ph ? 1 : 0; try { return problem1(t, w, p, rnd); } finally { PH = was; } }
function problem1(t, w, p, rnd) {
  const k = M.kind(p); if (k === '?') return err(t, w, 'нет ответа');
  for (const f of ['q', 's', 'at']) text(t, w + '.' + f, p[f]); [].concat(p.h || []).forEach(h => text(t, w + '.h', h));
  if (!p.q || !p.s || !p.h) err(t, w, 'нет условия, подсказки или решения');
  if (k === 'opts') { p.opts.forEach(o => text(t, w + '.opt', o)); if (new Set(p.opts).size !== p.opts.length) err(t, w, 'повтор вариантов: ' + p.opts.join(' | ')); if (p.v === undefined) { cnt.concept++; if (!rnd) concept.push(`${t.id} · ${p.q} → ${p.opts[0]}`); } else if ((typeof p.v === 'function' ? p.v() : p.v) !== true) err(t, w, 'вариант не подтверждён: ' + p.q); return; }
  if (p.v === undefined) return err(t, w, 'нет независимой проверки: ' + p.q); if (PH && p.u === undefined) err(t, w, 'нет единицы u: ' + p.q); if (PH) (p.k || []).forEach(x => text(t, w + '.k', K[x] || x));
  let ok; try { if (typeof p.v === 'function') ok = p.v(p.a); else if (typeof p.v === 'boolean') ok = p.v; else if (k === 'num') ok = numeq(p.v, p.a, p.eps); else { const A = k === 'pair' ? p.a.p : p.a.slice().sort((x, y) => x - y), B = k === 'pair' ? p.v : p.v.slice().sort((x, y) => x - y); ok = A.length === B.length && A.every((x, i) => numeq(x, B[i], p.eps)); } } catch (e) { return err(t, w, 'ошибка проверки: ' + e.message + ' · ' + p.q); }
  if (ok !== true) err(t, w, `ОТВЕТ НЕ СОШЁЛСЯ: ${p.q} → ${JSON.stringify(p.a)} (v=${typeof p.v === 'function' ? 'fn' : JSON.stringify(p.v)})`);
  // ответ, показанный человеку, должен приниматься проверкой
  const sh = M.show(p); text(t, w + '.show', sh);
  const ty = str(M, p);
  const c = M.check(p, ty); if (!c.ok) err(t, w, `ввод «${ty}» не принят: ${c.soft || 'неверно'} · ${p.q}`);
  if (k === 'num' && !p.eps && M.check(p, PH ? M.typed(p.a * 1.07 + (p.a ? 0 : 1)) : String(p.a + 1).replace('.', ',')).ok) err(t, w, 'принят неверный ответ');
}
const str = require('./str.js');
const list = only.length ? TOPICS.filter(t => only.includes(t.id) || only.includes(t.st)) : TOPICS;
for (const t of list) {
  PH = t.sub === 'f';
  if (!STAGES.some(s => s.id === t.st)) err(t, 'st', 'нет раздела'); t.need.forEach(n => { if (!BY[n]) { if (!process.env.LOAD && !STAGES.some(q => q.enc && n.startsWith(q.id) && !TOPICS.some(x => x.st === q.id))) err(t, 'need', 'нет темы ' + n); } else if (BY[n].n > t.n) err(t, 'need', n + ' стоит позже'); });
  if (!t.goal || !t.say || !t.rule || !t.ex || !t.ex.length) err(t, 'поля', 'нет объяснения, правила или примера');
  text(t, 'say', t.say); text(t, 'rule', t.rule); (t.oops || []).forEach((o, i) => text(t, 'oops' + i, o));
  for (const m of t.say.matchAll(/@@(\d+)@@/g)) try { const h = fig.render(+m[1]); if (/NaN|undefined|Infinity/.test(h.replace(/<(pre|code)[^]*?<\/\1>/g, ''))) err(t, 'рисунок', 'NaN'); } catch (e) { err(t, 'рисунок', e.message); }
  if (PH) {
    if (t.ex.length < 5) err(t, 'разборы', 'меньше пяти'); if (!t.tog.length) err(t, 'вместе', 'нет задачи «решаем вместе»'); if (t.gen.length < 3) err(t, 'генераторы', 'меньше трёх'); if (t.tasks.length < 6) err(t, 'задачи', 'меньше шести'); if ((t.oops || []).length < 2) err(t, 'ошибки', 'меньше двух');
    t.ex.forEach((e, i) => { (e.d || []).forEach(x => text(t, 'ex' + i + '.d', x)); if (e.v === undefined) err(t, 'ex' + i, 'нет проверки v'); if (e.s.length < 2) err(t, 'ex' + i, 'мало шагов'); });
  }
  if (!'fm'.includes(t.sub)) {
    if (t.ex.length < 3) err(t, 'разборы', 'меньше трёх'); if (t.tasks.length < 8 || t.tasks.length > 10) err(t, 'вопросы', 'нужно 8–10, есть ' + t.tasks.length); if (!t.tog.length) err(t, 'вместе', 'нет'); if ((t.oops || []).length < 2) err(t, 'ошибки', 'меньше двух'); if (!/@@/.test(t.say)) err(t, 'рисунок', 'нет в say'); if (STAGES.find(q => q.id === t.st).enc && !t.id.startsWith(t.st)) err(t, 'id', 'должен начинаться с ' + t.st);
    if (!t.teach) err(t, 'жизнь', 'нет teach'); if (t.src && !t.src.every(x => x.length === 2 && /^https:\/\/[^\s?#]+$/.test(x[1]))) err(t, 'src', 'адрес без параметров'); if (!t.src && t.sub !== 'r' && t.sub !== 'p') err(t, 'src', 'нет источников');
    const lens = t.tasks.map(p => { const n = (p.opts || []).map(o => o.length); return n[0] > 1.35 * Math.max(...n.slice(1)); }).filter(Boolean).length; if (lens > 3) err(t, 'вопросы', 'верный ответ слишком часто самый длинный: ' + lens);
  }
  if (PH || t.teach) { if (!t.cmp || !t.life || t.life.length < 3 || !t.teach || !t.teach.say || !t.teach.do || !Array.isArray(t.teach.ask) || t.teach.ask.length !== 2) err(t, 'жизнь', 'нужны cmp, life (3+), teach {say, ask:[вопрос, ответ], do}'); else { text(t, 'cmp', t.cmp); t.life.forEach((x, i) => text(t, 'life' + i, x)); [t.teach.say, ...t.teach.ask, t.teach.do].forEach((x, i) => text(t, 'teach' + i, x)); } }
  t.tog.forEach((g, i) => { text(t, 'tog' + i, g.q); text(t, 'tog' + i, g.end); if (g.st.length < 3) err(t, 'tog' + i, 'мало шагов'); g.st.forEach((p, j) => { cnt.step++; problem(t, `tog${i}.${j}`, p); }); });
  t.ex.forEach((e, i) => { text(t, 'ex' + i, e.q); e.s.forEach((x, j) => text(t, `ex${i}.${j}`, x)); text(t, `ex${i}.a`, e.a); if (e.v !== undefined && e.v !== true) err(t, 'ex' + i, 'пример не подтверждён'); });
  cnt.ex += t.ex.length; t.tasks.forEach((p, i) => { cnt.tasks++; problem(t, 's' + i, p); const f = String(p.q + p.s).match(/@@(\d+)@@/); if (f) try { fig.render(+f[1]); } catch (e) { err(t, 's' + i, 'рисунок ' + e.message); } });
  t.gen.forEach((g, i) => { cnt.gen++; const qs = new Set(); for (let k = 1; k <= N; k++) { let p; try { p = g(M.rng(k * 7919)); } catch (e) { err(t, 'g' + i, 'падает: ' + e.message); break; } qs.add(p.q + (p.opts || '')); cnt.rand++; const n = errs.length; problem(t, `g${i}#${k}`, p, 1); if (errs.length > n + 0 && errs.length - n > 0 && k > 5) { if (errs.filter(z => z.startsWith(`${t.id} · g${i}`)).length > 4) break; } } if (qs.size < 6) err(t, 'g' + i, 'мало вариантов: ' + qs.size); });
  if ('fm'.includes(t.sub) && t.tasks.length + t.gen.length * 2 < 8) err(t, 'объём', 'мало задач');
}
if (process.argv.includes('--skip')) console.log('Цепочки, которые скрипт не смог вычислить:\n' + skips.join('\n'));
console.log(`Тем: ${list.length}. Разборов: ${cnt.ex}, шагов «вместе»: ${cnt.step}. Готовых задач: ${cnt.tasks}, генераторов: ${cnt.gen}, проверено случайных задач: ${cnt.rand}. Числовых равенств: ${cnt.eq}, тождеств с буквами: ${cnt.id}, формул: ${cnt.tex}, вопросов на понимание без расчёта: ${cnt.concept}.`);
if (SHOWEQ) { console.log('\nРавенства с буквами, которые не тождества (уравнения, определения):\n' + eqs.filter(e => !/ · g\d+#(?!1:|1\.)/.test(e)).join('\n')); console.log('\nНа понимание:\n' + concept.join('\n')); }
if (errs.length) { console.log(`\nОШИБОК: ${errs.length}\n` + errs.slice(0, 60).join('\n')); process.exit(1); } else console.log('Ошибок нет.');
