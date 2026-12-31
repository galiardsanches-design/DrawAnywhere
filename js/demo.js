/* Пример для показа. Все имена выдуманные, номера с несуществующим кодом 000. */
(function (root) {
  'use strict';
  function make(C, today) {
    const db = C.blank();
    db.demo = true;
    db.set.start = true;
    db.set.days[6] = [600, 1020];
    const S = [['Маникюр с покрытием', 120, 10000, 0], ['Маникюр без покрытия', 60, 5000, 1], ['Наращивание', 180, 16000, 3], ['Педикюр', 90, 11000, 5], ['Дизайн', 30, 2000, 2], ['Снятие покрытия', 30, 2000, 7]];
    db.services = S.map((s, i) => ({ id: 's' + i, name: s[0], min: s[1], price: s[2], color: s[3] }));
    const N = ['Айгерим Сапарова', 'Мадина', 'Әсел Нұрланқызы', 'Виктория', 'Динара Ким', 'Жанна', 'Камила', 'Гүлнар Ахметова', 'Ольга Петровна', 'Сабина', 'Томирис', 'Екатерина Ли', 'Аружан', 'Ләззат', 'Инна', 'Зарина'];
    const note = { 0: 'Короткий квадрат, любит нюд', 2: 'Миндаль, тёмные оттенки', 4: 'Приходит с ребёнком', 7: 'Лучше писать, а не звонить' };
    db.clients = N.map((name, i) => ({ id: 'c' + i, name, phone: '+7 000 000-00-' + String(i + 1).padStart(2, '0'), note: note[i] || '' }));
    let seed = 7;
    const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648, Math.floor(seed / 65536) % n);
    const put = (d, t, c, s, x) => { const q = C.sum(db, s); db.visits.push(Object.assign({ id: 'v' + db.visits.length, kind: 'v', d, t, len: q.min, c: 'c' + c, s, price: q.price, note: '', st: '' }, x)); return q.min; };
    // Прошлое: 75 дней, постоянные клиентки ходят чаще
    let turn = 0;
    for (let i = -75; i < 0; i++) {
      const d = C.D.add(today, i), w = C.work(db, d);
      if (!w) continue;
      let t = w[0] + rnd(3) * 30;
      while (t < w[1] - 120) {
        const c = i > -30 ? [0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 15][turn++ % 12] : turn++ % 16;
        const s = [['s0'], ['s0', 's4'], ['s0'], ['s3'], ['s1'], ['s2'], ['s0'], ['s5', 's1']][rnd(8)];
        const len = C.sum(db, s).min;
        if (t + len > w[1]) break;
        put(d, t, c, s, rnd(23) === 0 ? { st: 'no' } : {});
        t += len + [0, 30, 60, 90][rnd(4)];
      }
    }
    // Ближайшие дни собраны вручную, чтобы были и плотные, и свободные
    const next = [];
    for (let i = 0; next.length < 7; i++) if (C.work(db, C.D.add(today, i))) next.push(C.D.add(today, i));
    put(next[0], 600, 0, ['s0', 's4']); put(next[0], 780, 4, ['s3']); put(next[0], 960, 1, ['s0']);
    put(next[1], 600, 2, ['s2']); put(next[1], 840, 9, ['s0'], { note: 'Френч, свой дизайн с фото' }); put(next[1], 1020, 5, ['s1']);
    put(next[2], 660, 6, ['s0']); put(next[2], 780, 11, ['s3']);
    put(next[3], 600, 3, ['s0']); put(next[3], 720, 12, ['s0', 's4']); put(next[3], 930, 15, ['s1']);
    put(next[4], 840, 8, ['s3']);
    put(next[5], 600, 7, ['s0']);
    db.visits.push({ id: 'b1', kind: 'b', d: next[2], t: 900, len: 60, s: [], title: 'Обед', price: 0, st: '' });
    return db;
  }
  if (typeof module !== 'undefined') module.exports = make; else root.DEMO = make;
})(this);
