const assert = require('assert'), C = require('../js/core.js'), demo = require('../js/demo.js');
let n = 0; const t = (name, f) => { f(); n++; };
const base = () => { const b = C.blank(); b.services = [{ id: 'a', name: 'Маникюр', min: 60, price: 5000, color: 0 }, { id: 'b', name: 'Педикюр', min: 90, price: 9000, color: 1 }]; b.clients = [{ id: 'k', name: 'Әсел Тест', phone: '8 700 000 00 01' }, { id: 'm', name: 'Алёна', phone: '' }]; return b; };
const V = (d, t, len, x) => Object.assign({ id: C.id(), kind: 'v', d, t, len, c: 'k', s: ['a'], price: 5000, st: '' }, x);
const F = '2027-01-01', now = { d: F, t: 610 };   // пятница
t('даты', () => {
  assert.equal(C.D.add('2026-12-31', 1), F); assert.equal(C.D.wd(F), 5); assert.equal(C.D.monday('2027-01-03'), '2026-12-28');
  assert.equal(C.D.diff('2027-02-28', '2027-03-01'), 1); assert.equal(C.D.near('2027-01-02', F), 'завтра'); assert.equal(C.D.daysIn('2028-02'), 29); assert.equal(C.D.addMonth('2026-12', 1), '2027-01');
});
t('слова', () => {
  assert.equal(C.num(1, 'запись', 'записи', 'записей'), '1 запись'); assert.equal(C.num(22, 'запись', 'записи', 'записей'), '22 записи'); assert.equal(C.num(11, 'запись', 'записи', 'записей'), '11 записей');
  assert.equal(C.dur(90), '1 ч 30 мин'); assert.equal(C.dur(120), '2 ч'); assert.equal(C.dur(45), '45 мин'); assert.equal(C.money(1234567).replace(/\u00a0/g, ' '), '1 234 567 ₸');
});
t('окна', () => {
  const b = base(); b.visits = [V(F, 720, 60), V(F, 840, 90), V(F, 900, 60, { st: 'x' }), V(F, 1000, 60, { st: 'no' })];
  assert.deepEqual(C.free(b, F), [[600, 720], [780, 840], [930, 1140]]);
  assert.deepEqual(C.free(b, F, now), [[615, 720], [780, 840], [930, 1140]]);
  assert.deepEqual(C.free(b, F, { d: '2027-01-02', t: 0 }), []);
  assert.deepEqual(C.starts(b, F, 90, now), [615, 630, 930, 960, 990, 1020, 1050]);
  assert.deepEqual(C.starts(b, F, 60, now), [615, 630, 660, 780, 930, 960, 990, 1020, 1050, 1080]);
  assert.deepEqual(C.free(b, '2027-01-03'), []);
  b.set.off[F] = true; assert.deepEqual(C.free(b, F), []);
  b.set.off['2027-01-03'] = [600, 900]; assert.deepEqual(C.free(b, '2027-01-03'), [[600, 900]]);
});
t('запись раньше и позже рабочих часов', () => {
  const b = base(); b.visits = [V(F, 480, 180), V(F, 1100, 120)];
  assert.deepEqual(C.free(b, F), [[660, 1100]]);
});
t('перенос не мешает себе', () => { const b = base(), v = V(F, 600, 540); b.visits = [v]; assert.deepEqual(C.free(b, F), []); assert.equal(C.starts(b, F, 540, null, v.id)[0], 600); assert.equal(C.clash(b, F, 630, 60, v.id).length, 0); assert.equal(C.clash(b, F, 630, 60).length, 1); });
t('колонки', () => {
  const b = base(); b.visits = [V(F, 600, 120, { id: '1' }), V(F, 660, 60, { id: '2' }), V(F, 720, 60, { id: '3' }), V(F, 780, 60, { id: '4' })];
  const m = C.columns(C.ofDay(b, F));
  assert.deepEqual([m.get('1'), m.get('2'), m.get('3'), m.get('4')], [{ c: 0, n: 2 }, { c: 1, n: 2 }, { c: 0, n: 1 }, { c: 0, n: 1 }]);
});
t('прошедшее считается состоявшимся', () => { assert(C.isDone(V('2026-12-31', 600, 60), now)); assert(!C.isDone(V(F, 600, 60), now)); assert(!C.isDone(V('2026-12-31', 600, 60, { st: 'no' }), now)); });
t('клиентка', () => {
  const b = base(); b.visits = [V('2026-11-01', 600, 60), V('2026-12-01', 600, 60), V('2026-12-10', 600, 60, { st: 'no' }), V('2027-01-09', 600, 60), V('2027-01-05', 900, 60)];
  const a = C.about(b, 'k', now); assert.equal(a.last.d, '2026-12-01'); assert.equal(a.next.d, '2027-01-05'); assert.equal(a.no, 1); assert.equal(a.spent, 10000);
  assert.equal(C.lapsed(b, now, 4).length, 0); b.visits.splice(3); assert.equal(C.lapsed(b, now, 4)[0].days, 31); assert.equal(C.lapsed(b, now, 5).length, 0);
});
t('итоги', () => {
  const b = base(); b.visits = [V('2026-12-01', 600, 60), V('2026-12-02', 600, 60, { s: ['a', 'b'], price: 14000 }), V('2026-12-02', 800, 60, { st: 'no' }), V('2027-01-05', 600, 60), { id: 'q', kind: 'b', d: '2026-12-03', t: 600, len: 60, s: [], st: '' }];
  const x = C.totals(b, '2026-12', now); assert.equal(x.sum, 19000); assert.equal(x.n, 2); assert.equal(x.no, 1); assert.equal(x.avg, 9500); assert.equal(x.days[1], 14000); assert.equal(x.by[0].name, 'Маникюр + Педикюр'); assert.equal(x.fresh, 1);
  const y = C.totals(b, '2027-01', now); assert.equal(y.sum, 0); assert.equal(y.ahead, 5000);
});
t('телефоны', () => { assert.equal(C.tel('8 (700) 123-45-67'), '77001234567'); assert.equal(C.tel('+7 700 123 45 67'), '77001234567'); assert.equal(C.tel('700 123 45 67'), '77001234567'); assert.equal(C.tel('123'), ''); assert.equal(C.tel('+998 90 123 45 67'), '998901234567'); assert.equal(C.telView('87001234567'), '+7 700 123-45-67'); });
t('поиск', () => { const b = base(); assert.equal(C.find(b, 'асе')[0].id, 'k'); assert.equal(C.find(b, 'тес')[0].id, 'k'); assert.equal(C.find(b, 'алена')[0].id, 'm'); assert.equal(C.find(b, '8700')[0].id, 'k'); assert.equal(C.find(b, '000 00 01')[0].id, 'k'); assert.equal(C.find(b, 'сел').length, 0); });
t('тексты', () => {
  const b = base(), v = V('2027-01-02', 840, 60);
  assert.equal(C.text(b, 'remind', v, F), 'Здравствуйте, Әсел! Напоминаю: завтра в 14:00 у вас маникюр. Ждём вас!');
  assert.equal(C.text(b, 'confirm', V('2027-01-08', 840, 60), F), 'Здравствуйте, Әсел! Вы записаны на 8 января (пт), 14:00: маникюр.');
  assert.equal(C.text(b, 'invite', b.clients[1], F), 'Здравствуйте, Алёна! Давно не виделись. Подобрать вам удобное время на маникюр?');
});
t('уведомления', () => {
  const b = base(); b.visits = [V('2027-01-02', 840, 60), V('2027-01-02', 600, 60), V('2027-01-04', 600, 60)];
  const p = C.plan(b, now); assert.equal(p.length, 2); assert.equal(p[0].title, 'Завтра 2 записи'); assert(!JSON.stringify(p).includes('Әсел')); assert.equal(new Date(p[0].at).getHours(), 19);
  assert.equal(C.plan(b, { d: F, t: 1150 }).length, 1); b.set.remind.on = false; assert.equal(C.plan(b, now).length, 0);
});
t('копия', () => { const b = base(); b.visits = [V(F, 600, 60)]; assert(C.check(JSON.parse(JSON.stringify(b)))); assert.equal(C.check({}), null); assert.equal(C.check(null), null); assert.equal(C.check({ ...b, visits: [{ d: 'x' }] }), null); const old = JSON.parse(JSON.stringify(b)); delete old.set.tpl; assert(C.check(old).set.tpl.move); });
t('пример', () => { for (let i = 0; i < 30; i++) { const d = C.D.add('2026-12-20', i), b = demo(C, d); assert(C.check(b)); for (const v of b.visits) assert.equal(C.clash(b, v.d, v.t, v.len, v.id).length, 0, d + ' ' + v.d + ' ' + v.id); assert(C.lapsed(b, { d, t: 700 }, 4).length > 0); assert(b.clients.every(c => c.phone.startsWith('+7 000'))); } });
console.log('Расчёты: ' + n + ' проверок прошли');
