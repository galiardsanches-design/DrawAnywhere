// Проверка экранов без браузера. Нужен пакет jsdom: npm i jsdom
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom'), root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<link[^>]*>/g, '').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`);
const tick = () => new Promise(r => setTimeout(r, 25));
function open(store) {
  const errs = [], d = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://x.test/', beforeParse(w) { w.matchMedia = () => ({ matches: false }); w.scrollTo = () => { }; w.Element.prototype.scrollIntoView = () => { }; w.addEventListener('error', e => errs.push(e.error || e.message)); if (store) w.localStorage.setItem('math-1-11', store); } });
  const w = d.window, $ = q => w.document.querySelector(q), G = n => w.eval(n);
  const str = require('./str.js');
  return { w, $, G, errs, nav: async h => { w.location.hash = h; await tick(); },
    answer(p) { if (p.opts) { w.document.querySelector('.opt[data-i="0"]').click(); return; } $('#inp').value = str(G('M'), p); $('form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); },
    wrong(p) { if (p.opts) { w.document.querySelector('.opt[data-i="1"]').click(); return; } $('#inp').value = '987654'; $('form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); } };
}
test('каждая тема открывается, рисунки и формулы без ошибок', async () => {
  const x = open(); for (const t of x.G('TOPICS')) { await x.nav('tema-' + t.id); assert.equal(x.$('h1').textContent, t.t); assert.ok(!x.$('.katex-error'), t.id + ': ' + (x.$('.katex-error') || {}).textContent); assert.doesNotMatch(x.$('#app').textContent, /@@|\*|undefined|NaN|\$/, t.id); const b = x.w.document.querySelectorAll('.ex button'); b.forEach(q => { for (let i = 0; i < 12 && q.isConnected; i++) q.click(); }); assert.equal(x.w.document.querySelectorAll('.ex [hidden]').length, 0); } assert.deepEqual(x.errs, []);
});
test('занятие: все ответы верны, тема освоена, повторение через 3 дня', async () => {
  const x = open(); await x.nav('zadachi-kvur'); for (let i = 0; i < 10; i++) { const c = x.G('P').s.cur, p = x.G('M').make(x.G('BY').kvur, c.q[c.i]); x.answer(p); assert.match(x.$('.fb').textContent, /Верно/, p.q + ' → ' + x.$('.fb').textContent); x.$('#nxt').click(); }
  assert.match(x.$('.res').textContent, /10 из 10.*Тема освоена/s); const t = x.G('P').topic('kvur'); assert.equal(t.st, 'done'); assert.equal(t.due, x.G('P').today() + 3); assert.deepEqual(x.errs, []);
});
test('неверные ответы, подсказка, решение; занятие продолжается после перезагрузки', async () => {
  const x = open(); await x.nav('zadachi-modul'); const c = x.G('P').s.cur; let p = x.G('M').make(x.G('BY').modul, c.q[0]); x.wrong(p); assert.match(x.$('.fb').textContent, /Пока не так/); x.$('[data-a=hint]').click(); assert.ok(x.$('.hint')); x.answer(p); assert.match(x.$('.fb').textContent, /со второй/); x.$('#nxt').click(); x.$('[data-a=sol]').click(); assert.ok(x.$('.sol')); x.$('#nxt').click(); assert.deepEqual([...x.G('P').s.cur.r], [1, 0]);
  const y = open(x.w.localStorage.getItem('math-1-11')); await y.nav('zadachi-modul'); assert.equal(y.G('P').s.cur.i, 2); assert.deepEqual([...y.G('P').s.cur.q], [...c.q]); assert.deepEqual(y.errs, []);
});
test('проверка: знает до 5 класса, дальше нет', async () => {
  const x = open(); let last = null; const G = x.G; const mk = G('M').kind; await x.nav('proverka'); x.$('#go').click(); let n = 0;
  G('M').kind = p => { last = p; return mk(p); }; // подсмотреть текущую задачу
  while (!x.$('.res') && n++ < 60) { const ok = /1–4 класс|5 класс/.test(x.$('.bar').textContent); if (ok && last) x.answer(last); else x.$('[data-a=idk]').click(); if (!x.$('#nxt')) x.$('[data-a=idk]').click(); x.$('#nxt').click(); }
  assert.match(x.$('.res').textContent, /Начинаем с темы/); assert.ok(n < 20); const P = G('P'); assert.equal(P.status('kvur'), 'new'); assert.ok(P.s.test.n >= 7); assert.deepEqual(x.errs, []);
});
test('повторение, формулы, перенос прогресса, сброс', async () => {
  const x = open(), P = x.G('P'); P.put('drobi', { st: 'done', lv: 1, due: P.today() - 1 }); await x.nav('povtor'); assert.match(x.$('main').textContent, /Дробь|дробь/); x.$('#go').click(); let n = 0; while (!x.$('.res') && n++ < 9) { x.$('[data-a=sol]').click(); x.$('#nxt').click(); } assert.match(x.$('.res').textContent, /подтянуть/); assert.equal(P.topic('drobi').due, P.today() + 1);
  await x.nav('formuly'); x.$('#find').value = 'логарифм'; x.$('#find').dispatchEvent(new x.w.Event('input')); assert.ok(x.w.document.querySelectorAll('.fr').length >= 2 && x.w.document.querySelectorAll('.fr').length < 12);
  const code = P.out(); const y = open(); y.$('#code').value = code; y.$('#imp').click(); assert.equal(y.G('P').status('drobi'), 'done'); y.$('#rst').click(); assert.equal(y.G('P').status('drobi'), 'done'); y.$('#rst').click(); assert.equal(y.G('P').status('drobi'), 'new'); assert.deepEqual([...x.errs, ...y.errs], []);
});
test('клавиатура на экране вводит ответ', async () => {
  const x = open(); await x.nav('zadachi-drobplus'); let g = 0; while (!x.$('.pad') && g++ < 10) { x.$('[data-a=sol]').click(); x.$('#nxt').click(); } for (const k of ['3', '/', '4']) x.w.document.querySelector(`[data-k="${k}"]`).click(); assert.equal(x.$('#inp').value, '3/4'); assert.match(x.$('#pre').textContent, /Читаю как/); x.$('[data-k="⌫"]').click(); assert.equal(x.$('#inp').value, '3/');
});
