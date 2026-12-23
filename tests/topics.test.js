// Открывает каждую тему, все разборы и все шаги «решаем вместе». PART=0..3
const test = require('node:test'), assert = require('node:assert'), { open, clean } = require('./dom.js');
// темы делятся на части, чтобы тесты шли параллельно
const PART = 4, part = +(process.env.PART || 0);
test('темы открываются, рисунки и формулы без ошибок, часть ' + (part + 1), async () => {
  const x = open(), errs = []; for (const t of x.G('TOPICS').filter((_, i) => i % PART === part)) try {
    await x.nav('tema-' + t.id); assert.equal(x.$('h1').textContent, t.t); assert.ok(!x.$('.katex-error'), (x.$('.katex-error') || {}).textContent); clean(x);
    x.w.document.querySelectorAll('code, pre').forEach(e => e.remove()); if (t.sub === 'f' || t.sub === 'm') assert.doesNotMatch(x.$('#app').textContent, /\*/); x.w.document.querySelectorAll('.ex button').forEach(q => { for (let i = 0; i < 14 && q.isConnected; i++) q.click(); }); assert.equal(x.w.document.querySelectorAll('.ex [hidden]').length, 0);
    if (t.tog.length) { await x.nav('vmeste-' + t.id); for (const g of t.tog) { for (const p of g.st) { x.answer(p); assert.match(x.$('.fb').textContent, /Верно/, p.q + ' → ' + x.$('.fb').textContent); x.$('#nxt').click(); clean(x); } assert.ok(x.$('.res')); if (x.$('#more')) x.$('#more').click(); } }
  } catch (e) { errs.push(t.id + ': ' + e.message.slice(0, 200)); }
  assert.deepEqual(errs, []); assert.deepEqual(x.errs, []);
});
