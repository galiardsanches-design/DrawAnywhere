/* Расчёты «Мастера»: даты, свободные окна, итоги, тексты. Без экрана, поэтому проверяется в node. */
(function (root) {
  'use strict';
  const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const WDL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const LAK = ['#a11d3f', '#c98f7b', '#d8708b', '#6a3157', '#33477f', '#1f6a5a', '#b8862f', '#4a444b'];
  const p2 = n => String(n).padStart(2, '0');

  // День хранится строкой ГГГГ-ММ-ДД, время минутами от полуночи: переводы часов и пояса запись не сдвинут
  const D = {
    of: d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()),
    js: s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); },
    add: (s, n) => { const x = D.js(s); x.setDate(x.getDate() + n); return D.of(x); },
    diff: (a, b) => Math.round((D.js(b) - D.js(a)) / 864e5),
    wd: s => D.js(s).getDay(),
    monday: s => D.add(s, -((D.wd(s) + 6) % 7)),
    dm: s => { const x = D.js(s); return x.getDate() + ' ' + MG[x.getMonth()]; },
    short: s => WD[D.wd(s)] + ', ' + D.dm(s),
    long: s => WDL[D.wd(s)] + ', ' + D.dm(s),
    // «сегодня», «завтра», иначе «пт, 2 января»
    near: (s, today) => { const n = D.diff(today, s); return n === 0 ? 'сегодня' : n === 1 ? 'завтра' : n === -1 ? 'вчера' : D.short(s); },
    month: s => { const x = D.js(s); return MN[x.getMonth()] + (x.getFullYear() === new Date().getFullYear() ? '' : ' ' + x.getFullYear()); },
    addMonth: (ym, n) => { const [y, m] = ym.split('-').map(Number); const x = new Date(y, m - 1 + n, 1, 12); return x.getFullYear() + '-' + p2(x.getMonth() + 1); },
    daysIn: ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); }
  };
  const hm = t => p2(Math.floor(t / 60) % 24) + ':' + p2(t % 60);
  const plural = (n, a, b, c) => { const x = Math.abs(n) % 100, y = x % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
  const num = (n, a, b, c) => n + ' ' + plural(n, a, b, c);
  const dur = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' ч' : '') + (h && r ? ' ' : '') + (r || !h ? r + ' мин' : ''); };
  const money = n => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₸';
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function blank() {
    return {
      v: 1,
      set: { days: { 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [600, 1140], 0: null }, off: {}, remind: { on: true, at: 1140 }, via: 'wa', theme: 'auto', weeks: 4, start: false,
        tpl: { remind: 'Здравствуйте, {имя}! Напоминаю: {день} в {время} у вас {услуга}. Ждём вас!', confirm: 'Здравствуйте, {имя}! Вы записаны на {день}, {время}: {услуга}.', move: '{имя}, перенесли вашу запись: {день}, {время}.', cancel: '{имя}, ваша запись на {день}, {время} отменена.', invite: 'Здравствуйте, {имя}! Давно не виделись. Подобрать вам удобное время на маникюр?' } },
      services: [], clients: [], visits: []
    };
  }

  /** Состояние визита: x отменён, no не пришла, иначе по времени: прошедший считается состоявшимся */
  const live = v => v.st !== 'x' && v.st !== 'no';
  const isDone = (v, now) => v.kind !== 'b' && live(v) && (v.d < now.d || (v.d === now.d && v.t + v.len <= now.t));

  const work = (db, d) => (db.set.off[d] === true ? null : Array.isArray(db.set.off[d]) ? db.set.off[d] : db.set.days[D.wd(d)] || null);
  const ofDay = (db, d) => db.visits.filter(v => v.d === d && live(v)).sort((a, b) => a.t - b.t || b.len - a.len);

  /** Свободные окна дня [[от, до], …]. now отрезает прошедшее, skip не считает занятым одну запись (её переносим) */
  function free(db, d, now, skip) {
    const w = work(db, d);
    if (!w || (now && d < now.d)) return [];
    let from = w[0], end = w[1];
    if (now && d === now.d) from = Math.max(from, Math.ceil(now.t / 15) * 15);
    const out = [];
    for (const v of ofDay(db, d)) {
      if (v.id === skip) continue;
      if (v.t > from) out.push([from, Math.min(v.t, end)]);
      from = Math.max(from, v.t + v.len);
    }
    if (from < end) out.push([from, end]);
    return out.filter(g => g[1] - g[0] >= 15);
  }

  /** Когда можно начать, если нужно len минут: начало окна, каждые полчаса и впритык к концу окна */
  function starts(db, d, len, now, skip) {
    const out = new Set();
    for (const [a, b] of free(db, d, now, skip)) {
      if (b - a < len) continue;
      out.add(a);
      for (let t = Math.floor(a / 30) * 30 + 30; t + len <= b; t += 30) out.add(t);
      out.add(b - len);
    }
    return [...out].sort((a, b) => a - b);
  }

  /** Насколько день занят, 0…1 */
  function load(db, d) {
    const w = work(db, d), vs = ofDay(db, d);
    const busy = vs.reduce((s, v) => s + v.len, 0);
    if (!w) return busy ? 1 : 0;
    return Math.min(1, busy / (w[1] - w[0]));
  }

  const clash = (db, d, t, len, skip) => ofDay(db, d).filter(v => v.id !== skip && v.t < t + len && t < v.t + v.len);

  /** Записи, которые идут одновременно, встают рядом: каждой колонка и сколько их всего */
  function columns(vs) {
    const res = new Map();
    let group = [], end = -1;
    const flush = () => {
      const cols = [];
      for (const v of group) {
        let c = cols.findIndex(e => e <= v.t);
        if (c < 0) c = cols.length;
        cols[c] = v.t + v.len;
        res.set(v.id, { c });
      }
      for (const v of group) res.get(v.id).n = cols.length;
      group = [];
    };
    for (const v of vs) {
      if (v.t >= end && group.length) flush();
      group.push(v);
      end = Math.max(group.length === 1 ? -1 : end, v.t + v.len);
    }
    if (group.length) flush();
    return res;
  }

  const names = (db, v) => v.s.map(i => (db.services.find(x => x.id === i) || {}).name).filter(Boolean).join(' + ') || 'Без услуги';
  const sum = (db, ids) => ids.map(i => db.services.find(x => x.id === i)).filter(Boolean).reduce((a, s) => ({ min: a.min + s.min, price: a.price + (s.price || 0) }), { min: 0, price: 0 });

  /** Всё о клиентке по её визитам */
  function about(db, cid, now) {
    const vs = db.visits.filter(v => v.c === cid).sort((a, b) => (b.d + p2(b.t / 60 | 0)).localeCompare(a.d + p2(a.t / 60 | 0)) || b.t - a.t);
    const done = vs.filter(v => isDone(v, now)), next = vs.filter(v => live(v) && !isDone(v, now));
    return { all: vs, done, last: done[0] || null, next: next[next.length - 1] || null, no: vs.filter(v => v.st === 'no').length, spent: done.reduce((s, v) => s + (v.price || 0), 0) };
  }

  /** Кого пора позвать: была больше weeks недель назад и никуда не записана. Сначала те, кто ходил чаще */
  function lapsed(db, now, weeks) {
    return db.clients.map(c => ({ c, a: about(db, c.id, now) }))
      .filter(x => x.a.last && !x.a.next && D.diff(x.a.last.d, now.d) >= weeks * 7)
      .map(x => ({ c: x.c, a: x.a, days: D.diff(x.a.last.d, now.d) }))
      .sort((x, y) => y.a.done.length - x.a.done.length || x.days - y.days);
  }

  /** Итоги месяца ГГГГ-ММ */
  function totals(db, ym, now) {
    const vs = db.visits.filter(v => v.kind !== 'b' && v.d.startsWith(ym));
    const done = vs.filter(v => isDone(v, now)), ahead = vs.filter(v => live(v) && !isDone(v, now));
    const days = Array(D.daysIn(ym)).fill(0), by = {};
    const S = a => a.reduce((s, v) => s + (v.price || 0), 0);
    for (const v of done) {
      days[+v.d.slice(8) - 1] += v.price || 0;
      const k = names(db, v);
      (by[k] = by[k] || { name: k, n: 0, sum: 0 }).n++;
      by[k].sum += v.price || 0;
    }
    const first = {};
    for (const v of db.visits) if (v.kind !== 'b' && isDone(v, now) && (!first[v.c] || v.d < first[v.c])) first[v.c] = v.d;
    return { sum: S(done), n: done.length, ahead: S(ahead), aheadN: ahead.length, avg: done.length ? S(done) / done.length : 0, no: vs.filter(v => v.st === 'no').length,
      fresh: Object.values(first).filter(d => d.startsWith(ym)).length, noPrice: done.filter(v => !v.price).length, days, by: Object.values(by).sort((a, b) => b.sum - a.sum || b.n - a.n) };
  }

  /** Цифры номера для WhatsApp: 8 7xx… и 7xx… превращаются в 7 7xx… */
  function tel(s) {
    let x = String(s || '').replace(/\D/g, '');
    if (x.length === 11 && x[0] === '8') x = '7' + x.slice(1);
    if (x.length === 10) x = '7' + x;
    return x.length >= 11 && x.length <= 15 ? x : '';
  }
  const telView = s => { const x = tel(s); return x.length === 11 && x[0] === '7' ? `+7 ${x.slice(1, 4)} ${x.slice(4, 7)}-${x.slice(7, 9)}-${x.slice(9)}` : String(s || ''); };

  const fold = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/ә/g, 'а').replace(/ғ/g, 'г').replace(/қ/g, 'к').replace(/ң/g, 'н').replace(/ө/g, 'о').replace(/[ұү]/g, 'у').replace(/һ/g, 'х').replace(/і/g, 'и').trim();
  /** Поиск: по началу любого слова в имени или по цифрам номера. Казахские буквы можно писать русскими */
  function find(db, q) {
    const f = fold(q), n = f.replace(/\D/g, '');
    if (!f) return [];
    return db.clients.filter(c => (' ' + fold(c.name)).includes(' ' + f) || (n.length > 2 && f.length === f.replace(/[^\d+() -]/g, '').length && tel(c.phone).includes(n.replace(/^8(?=7\d)/, '7'))))
      .sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  }

  function text(db, tpl, v, today) {
    const c = db.clients.find(x => x.id === (v.c || v.id)) || { name: '' };
    const s = v.s ? names(db, v) : '';
    const day = v.d ? (() => { const n = D.near(v.d, today); return /^(сегодня|завтра)$/.test(n) ? n : D.dm(v.d) + ' (' + WD[D.wd(v.d)] + ')'; })() : '';
    const map = { имя: c.name.split(' ')[0], день: day, время: v.d ? hm(v.t) : '', услуга: s === 'Без услуги' ? 'запись' : s.charAt(0).toLowerCase() + s.slice(1) };
    return db.set.tpl[tpl].replace(/\{(имя|день|время|услуга)\}/g, (_, k) => map[k]).replace(/^[,\s]+/, '').replace(/ ,/g, ',').replace(/^./, x => x.toUpperCase());
  }

  /** «пт, 2 января: 10:00–13:00, 16:00–19:00» на n дней вперёд, только окна не короче len */
  function windows(db, from, n, len, now) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const d = D.add(from, i), g = free(db, d, now).filter(x => x[1] - x[0] >= len);
      if (g.length) out.push({ d, g });
    }
    return out;
  }

  /** Вечерние уведомления мастеру на две недели вперёд. Имён в них нет: их видно на закрытом экране */
  function plan(db, now) {
    if (!db.set.remind.on || db.demo) return [];
    const out = [];
    for (let i = 0; i < 14; i++) {
      const d = D.add(now.d, i), vs = ofDay(db, D.add(d, 1)).filter(v => v.kind !== 'b');
      if (!vs.length || (i === 0 && now.t >= db.set.remind.at)) continue;
      const x = D.js(d);
      x.setHours(0, db.set.remind.at, 0, 0);
      out.push({ at: x.getTime(), title: 'Завтра ' + num(vs.length, 'запись', 'записи', 'записей'), text: `Первая в ${hm(vs[0].t)}. Нажмите, чтобы напомнить клиенткам` });
    }
    return out;
  }

  /** Проверяет данные из файла копии: чужой или битый файл не должен стереть запись */
  function check(x) {
    const ok = x && typeof x === 'object' && x.v >= 1 && x.set && x.set.days && ['services', 'clients', 'visits'].every(k => Array.isArray(x[k])) &&
      x.visits.every(v => v && /^\d{4}-\d\d-\d\d$/.test(v.d) && Number.isFinite(v.t) && Number.isFinite(v.len)) && x.clients.every(c => c && c.id && typeof c.name === 'string');
    if (!ok) return null;
    const b = blank();
    x.set = Object.assign({}, b.set, x.set, { remind: Object.assign({}, b.set.remind, x.set.remind), tpl: Object.assign({}, b.set.tpl, x.set.tpl), off: x.set.off || {} });
    for (const v of x.visits) if (!Array.isArray(v.s)) v.s = [];
    return x;
  }

  const api = { D, WD, WDL, MN, LAK, hm, plural, num, dur, money, id, blank, live, isDone, work, ofDay, free, starts, load, clash, columns, names, sum, about, lapsed, totals, tel, telView, fold, find, text, windows, plan, check };
  if (typeof module !== 'undefined') module.exports = api; else root.C = api;
})(this);
