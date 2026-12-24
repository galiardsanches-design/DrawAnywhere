// Экраны: занятия, проверка, повторение, справочник, прогресс
const test = require('node:test'), assert = require('node:assert'), { open, clean } = require('./dom.js');
test('занятия по каждому направлению: все ответы верны, тема освоена', async () => {
  const x = open(); for (const id of ['kvur', 'fskorost', 'fom', 'fkul', ...x.G('SUBS').filter(q => !'fm'.includes(q.id)).map(q => (x.G('TOPICS').find(t => t.sub === q.id) || {}).id).filter(Boolean)]) {
    const T = x.G('BY')[id]; await x.nav('zadachi-' + id); for (let i = 0, n = x.G('P').s.cur.q.length; i < n; i++) { const c = x.G('P').s.cur, p = x.G('M').make(T, c.q[c.i]); x.answer(p); assert.match(x.$('.fb').textContent, /Верно/, p.q + ' → ' + x.$('.fb').textContent); x.$('#nxt').click(); }
    assert.match(x.$('.res').textContent, /(\d+) из \1.*Тема освоена/s); const t = x.G('P').topic(id); assert.equal(t.st, 'done'); assert.equal(t.due, x.G('P').today() + 3); } assert.deepEqual(x.errs, []);
});
test('неверные ответы, подсказка, решение; занятие продолжается после перезагрузки', async () => {
  const x = open(); await x.nav('zadachi-modul'); const c = x.G('P').s.cur; let p = x.G('M').make(x.G('BY').modul, c.q[0]); x.wrong(p); assert.match(x.$('.fb').textContent, /Пока не так/); x.$('[data-a=hint]').click(); assert.ok(x.$('.hint')); x.answer(p); assert.match(x.$('.fb').textContent, /со второй/); x.$('#nxt').click(); x.$('[data-a=sol]').click(); assert.ok(x.$('.sol')); x.$('#nxt').click(); assert.deepEqual([...x.G('P').s.cur.r], [1, 0]);
  const y = open(x.w.localStorage.getItem('math-1-11')); await y.nav('zadachi-modul'); assert.equal(y.G('P').s.cur.i, 2); assert.deepEqual([...y.G('P').s.cur.q], [...c.q]); assert.deepEqual(y.errs, []);
});
test('физика: ошибка в единицах подсказывается, выражение считается', async () => {
  const x = open(), M = x.G('M'); await x.nav('zadachi-fskorost'); let g = 0; while (!x.$('#inp') && g++ < 10) { x.$('[data-a=sol]').click(); x.$('#nxt').click(); }
  const c = x.G('P').s.cur, p = M.make(x.G('BY').fskorost, c.q[c.i]); x.$('#inp').value = String(p.a * 1000).replace('.', ','); x.$('form').dispatchEvent(new x.w.Event('submit', { cancelable: true, bubbles: true })); assert.match(x.$('.fb').textContent, /порядок другой/);
  x.$('#inp').value = '120/60'; x.$('#inp').dispatchEvent(new x.w.Event('input')); assert.match(x.$('#pre').textContent, /Считаю/); assert.deepEqual(x.errs, []);
});
for (const [sub, ok, known, fresh] of [['matematika', /1–4 класс|5 класс/, 'drobi', 'kvur'], ['fizika', /С нуля|7 класс/, 'fplotn', 'fkul']]) test('стартовая проверка: ' + sub, async () => {
  const x = open(); let last = null; const G = x.G; const mk = G('M').kind; await x.nav('proverka-' + sub); x.$('#go').click(); let n = 0;
  G('M').kind = p => { last = p; return mk(p); }; // подсмотреть текущую задачу
  while (!x.$('.res') && n++ < 60) { if (ok.test(x.$('.bar').textContent) && last) x.answer(last); else x.$('[data-a=idk]').click(); if (!x.$('#nxt')) x.$('[data-a=idk]').click(); x.$('#nxt').click(); }
  assert.match(x.$('.res').textContent, /Начинаем с темы/); assert.ok(n < 20); const P = G('P'); assert.equal(P.status(fresh), 'new'); assert.ok(P.tested(sub === 'fizika' ? 'f' : 'm').n >= 5); assert.deepEqual(x.errs, []);
});
test('повторение, справочник, перенос прогресса, сброс', async () => {
  const x = open(), P = x.G('P'); P.put('drobi', { st: 'done', lv: 1, due: P.today() - 1 }); await x.nav('povtor'); assert.match(x.$('main').textContent, /Дробь|дробь/); x.$('#go').click(); let n = 0; while (!x.$('.res') && n++ < 9) { x.$('[data-a=sol]').click(); x.$('#nxt').click(); } assert.match(x.$('.res').textContent, /подтянуть/); assert.equal(P.topic('drobi').due, P.today() + 1);
  await x.nav('formuly-matematika'); x.$('#find').value = 'логарифм'; x.$('#find').dispatchEvent(new x.w.Event('input')); assert.ok(x.w.document.querySelectorAll('.fr').length >= 2 && x.w.document.querySelectorAll('.fr').length < 12); await x.nav('formuly-fizika'); assert.ok(x.w.document.querySelectorAll('.tbl').length >= 8); clean(x);
  const code = P.out(); const y = open(); await y.nav('nastroyki'); y.$('#code').value = code; y.$('#imp').click(); assert.equal(y.G('P').status('drobi'), 'done'); y.$('#rst').click(); assert.equal(y.G('P').status('drobi'), 'done'); y.$('#rst').click(); assert.equal(y.G('P').status('drobi'), 'new'); assert.deepEqual([...x.errs, ...y.errs], []);
});
test('прогресс из «Математики 1–11» открывается в новом приложении', async () => {
  const x = open(JSON.stringify({ v: 1, t: { plusminus: { st: 'done', lv: 1, due: 99999, ts: 5 }, umndel: { st: 'known', ts: 5 } }, cur: null, test: { ok: 5, n: 9, ts: 5 }, start: 3 })); await x.nav('matematika'); assert.match(x.$('.sum').textContent, new RegExp('2 из ' + x.G('TOPICS').filter(t => t.sub === 'm').length)); assert.match(x.$('.hero').textContent, /Дальше/); await x.nav(''); assert.match(x.$('.subs').textContent, new RegExp('2 из ' + x.G('TOPICS').filter(t => t.sub === 'm').length)); assert.deepEqual(x.errs, []);
});
test('клавиатура на экране вводит ответ', async () => {
  const x = open(); await x.nav('zadachi-drobplus'); let g = 0; while (!x.$('.pad') && g++ < 10) { x.$('[data-a=sol]').click(); x.$('#nxt').click(); } for (const k of ['3', '/', '4']) x.w.document.querySelector(`[data-k="${k}"]`).click(); assert.equal(x.$('#inp').value, '3/4'); assert.match(x.$('#pre').textContent, /Читаю как/); x.$('[data-k="⌫"]').click(); assert.equal(x.$('#inp').value, '3/');
});
test('поиск на главной и темы энциклопедии по одному файлу', async () => {
  const x = open(), q = async z => { x.$('#all').value = z; x.$('#all').dispatchEvent(new x.w.Event('input')); return [...x.w.document.querySelectorAll('#hits a')].map(a => a.textContent); };
  assert.match((await q('sql'))[0], /SQL/); assert.match((await q('мультивсел')).join(), /Мультивселенная/); assert.equal((await q('щщщщ')).length, 0); assert.match(x.$('#hits').textContent, /пока нет/); assert.equal((await q('')).length, 0);
  assert.match(x.$('.tot').textContent, /\d+ направлени/); assert.equal(x.G('TOPICS').filter(t => !t.lite).length, 0);
  await x.nav('tema-zsqli'); assert.equal(x.$('h1').textContent, 'SQL-инъекция'); const n = x.G('TOPICS').filter(t => !t.lite).length; assert.ok(n > 0 && n < 30, 'загружено лишнее: ' + n); assert.deepEqual(x.errs, []);
});
test('английский язык: интерфейс, уроки, прогресс общий; тема оформления', async () => {
  const x = open(null, { 'fm-lang': 'en' }), ru = /[а-яё]/i, vis = () => { const c = x.$('#app').cloneNode(true); c.querySelectorAll('[lang=ru],#lang').forEach(e => e.remove()); return c.textContent; };
  assert.equal(x.w.document.documentElement.lang, 'en'); assert.match(x.$('h1').textContent, /Physics & Math/); assert.doesNotMatch(x.w.document.body.textContent.replace(/<script[\s\S]*/, '') && vis() + x.$('#nav').textContent, ru);
  for (const h of ['kosmos', 'fizika', 'matematika', 'povtor', 'formuly-kosmos', 'proverka-fizika', 'nastroyki']) { await x.nav(h); if (h !== 'formuly-kosmos') assert.doesNotMatch(vis(), ru, h); }
  await x.nav('tema-k3multi'); assert.doesNotMatch(vis(), ru); assert.equal(x.$('.ru'), null); await x.nav('zadachi-f1vel'.replace('f1vel', x.G('TOPICS').find(t => t.st === 'f1').id)); const T = x.G('TOPICS').find(t => t.st === 'f1');
  for (let i = 0, n = x.G('P').s.cur.q.length; i < n; i++) { const c = x.G('P').s.cur, p = x.G('M').make(T, c.q[c.i]); assert.doesNotMatch(vis(), ru, p.q); x.answer(p); assert.match(x.$('.fb').textContent, /Correct/, p.q + x.$('.fb').textContent); x.$('#nxt').click(); } assert.match(x.$('.res').textContent, /mastered/);
  const lite = x.G('TOPICS').find(t => t.lite && !x.G('EN_PACKS').includes(t.k)); if (lite) { await x.nav('tema-' + lite.id); assert.match(x.$('.ru').textContent, /still in Russian/); assert.doesNotMatch(x.$('h1').textContent, ru); }
  const y = open(x.w.localStorage.getItem('math-1-11')); assert.match(y.$('h1').textContent, /Физика/); assert.equal(y.G('P').status(T.id), 'done'); await y.nav('nastroyki'); y.$('#look [data-v=dark]').click(); assert.equal(y.w.document.documentElement.dataset.theme, 'dark'); assert.equal(y.w.localStorage.getItem('fm-theme'), 'dark'); assert.deepEqual([...x.errs, ...y.errs], []);
});
