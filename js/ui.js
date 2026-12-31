/* Экраны «Мастера». Всё хранится на телефоне: Android.save кладёт данные в файл приложения, в браузере их держит localStorage. */
(function () {
  'use strict';
  const { D, hm, num, dur, money } = C;
  const A = window.Android || null;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const app = $('#app'), layersEl = $('#layers'), toastEl = $('#toast');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PX = 80;                                    // высота часа в таблице дня
  const RECENT = 6;

  /* ---------- данные ---------- */
  const fake = !A && new URLSearchParams(location.search).get('now');
  const clock = () => { const x = fake ? new Date(fake) : new Date(); return { d: D.of(x), t: x.getHours() * 60 + x.getMinutes() }; };
  let now = clock();
  const parse = s => { try { return C.check(JSON.parse(s)); } catch (e) { return null; } };
  function read() {
    if (!A) return parse(localStorage.getItem('master')) || C.blank();
    const x = parse(A.load());
    if (x) return x;
    for (let i = 0; i < 7; i++) { const o = parse(A.old(i)); if (o) return o; }   // файл повреждён: берём последнюю дневную копию
    return C.blank();
  }
  let db = read();
  function save() {
    const s = JSON.stringify(db);
    if (A) { if (!A.save(s)) toast('Не удалось сохранить: проверьте, есть ли место на телефоне'); A.plan(JSON.stringify(C.plan(db, now))); }
    else localStorage.setItem('master', s);
  }
  const svc = i => db.services.find(s => s.id === i), cli = i => db.clients.find(c => c.id === i), vis = i => db.visits.find(v => v.id === i);
  const colour = v => C.LAK[(svc(v.s[0]) || { color: 7 }).color % 8];

  /** Делает изменение сразу, а вместо вопроса «вы уверены?» даёт вернуть */
  function act(msg, fn, more) {
    const before = JSON.stringify(db);
    fn();
    save();
    draw();
    buzz(1);
    toast(msg, [['Вернуть', () => { db = JSON.parse(before); save(); draw(); }]].concat(more || []));
  }

  /* ---------- телефон ---------- */
  const buzz = k => { if (A) A.haptic(k); else if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(k ? 18 : 8); };
  const share = t => { if (A) A.share(t); else if (navigator.share) navigator.share({ text: t }).catch(() => {}); else copy(t); };
  function copy(t) {
    if (A) { A.copy(t); toast('Скопировано'); } else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast('Скопировано'), () => toast('Не получилось скопировать'));
  }
  /** Открывает переписку с готовым текстом. Отправляет сам мастер */
  function write(c, t) {
    if (db.demo) return toast('В примере номера выдуманные, переписка не открывается');
    const n = C.tel(c && c.phone);
    if (!n) return share(t);
    if (A) A.write(db.set.via, n, t);
    else window.open(db.set.via === 'sms' ? `sms:+${n}?&body=${encodeURIComponent(t)}` : `https://wa.me/${n}?text=${encodeURIComponent(t)}`, '_blank');
  }
  function call(c) {
    if (db.demo) return toast('В примере номера выдуманные');
    if (A) A.call('+' + (C.tel(c.phone) || c.phone.replace(/\D/g, ''))); else location.href = 'tel:' + c.phone.replace(/[^\d+]/g, '');
  }
  const waiting = {};
  window.RESULT = (k, x) => { const f = waiting[k]; delete waiting[k]; if (f) f(x); };
  window.NOAPP = () => toast('На телефоне нет подходящего приложения');
  window.NOFILE = () => toast('Не получилось прочитать или записать файл');
  window.INSETS = s => { const [t, b] = s.split(',').map(Number); document.documentElement.style.setProperty('--top', t + 'px'); document.documentElement.style.setProperty('--bot', b + 'px'); };

  /* ---------- значки ---------- */
  const P = {
    day: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 2.8V7M16 2.8V7M3.5 10.5h17"/>', ppl: '<circle cx="9" cy="8.2" r="3.7"/><path d="M2.5 20c.5-3.7 3.1-5.6 6.5-5.6s6 1.900 6.500 5.600M16 4.900a3.500 3.500 0 0 1 0 6.600M18.300 14.900c1.800.8 2.900 2.500 3.200 5.100"/>',
    sum: '<path d="M5 20v-7M12 20V4M19 20V9.500"/>', set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', send: '<path d="M12 15V3.500M7.500 7.500L12 3l4.500 4.500M5 12.500V18a2.500 2.500 0 0 0 2.500 2.500h9A2.500 2.500 0 0 0 19 18v-5.500"/>',
    chat: '<path d="M20.500 11.500a8.300 8.300 0 0 1-12 7.500L3.500 20.500l1.600-4.700a8.300 8.300 0 1 1 15.400-4.300z"/>', tel: '<path d="M7.700 3.500l2 4.300-2 1.900a12.500 12.500 0 0 0 6.600 6.600l1.900-2 4.300 2v3a1.800 1.800 0 0 1-2 1.800C10.500 20.300 3.700 13.500 2.900 5.500a1.800 1.800 0 0 1 1.800-2z"/>',
    move: '<path d="M4 8.500h15M15 4.500l4 4-4 4M20 15.500H5M9 11.500l-4 4 4 4"/>', pen: '<path d="M4 20l1-4.500L16.500 4a2 2 0 0 1 2.900 0l.6.600a2 2 0 0 1 0 2.900L8.500 19z"/>', ok: '<path d="M4.500 12.500l5 5 10-11"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    r: '<path d="M9 5l7 7-7 7"/>', l: '<path d="M15 5l-7 7 7 7"/>', d: '<path d="M5 9l7 7 7-7"/>', bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10zM10 20h4"/>', warn: '<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5.500M12 16.300v.2"/>', book: '<rect x="4.500" y="3.500" width="15" height="17" rx="3"/><circle cx="12" cy="10" r="2.500"/><path d="M8 16.500c.6-1.800 2-2.700 4-2.700s3.400.900 4 2.700"/>'
  };
  const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const ib = (n, a, label) => `<button class="ib" data-a="${a}" aria-label="${label}">${I(n)}</button>`;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- состояние ---------- */
  let tab = 'day', cur = now.d, month = now.d.slice(0, 7), ppl = { q: '', seg: 'all' }, fresh = '';
  const layers = [];
  let shown = {};                                   // насколько был закрашен день в прошлый раз, чтобы лак дотёк, а не прыгнул

  /* ---------- всплывающая строка ---------- */
  let toastT;
  function toast(msg, btns) {
    clearTimeout(toastT);
    toastEl.innerHTML = `<div${(btns || []).length > 1 ? ' class="two2"' : ''}><p>${esc(msg)}</p>${(btns || []).map((b, i) => `<button data-t="${i}">${esc(b[0])}</button>`).join('')}</div>`;
    toastEl.style.bottom = layers.length ? 'calc(96px + var(--bot))' : '';
    toastEl.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { hush(); btns[+b.dataset.t][1](); } };
    toastEl.classList.add('on');
    toastT = setTimeout(hush, btns && btns.length ? 7000 : 2200 + msg.length * 45);
  }
  const hush = () => { clearTimeout(toastT); toastEl.classList.remove('on'); };

  /* ---------- листы ---------- */
  function open(html, o) {
    const el = document.createElement('div');
    el.className = 'layer';
    const L = Object.assign({ el, html }, o);
    el.innerHTML = `<button class="shade" data-a="back" aria-label="Закрыть" tabindex="-1"></button><section class="sheet${L.full ? ' full' : ''}" role="dialog" aria-modal="true"></section>`;
    layersEl.append(el);
    layers.push(L);
    fill(L);
    pull(el);
    if (!A) history.pushState({}, '');
    return L;
  }
  function fill(L) {
    const s = $('.sheet', L.el), b = $('.body', s), y = b ? b.scrollTop : 0, xs = $$('.row-x', s).map(r => r.scrollLeft);
    s.innerHTML = '<div class="grab"></div>' + L.html();
    const n = $('.body', s);
    if (n) n.scrollTop = y;
    $$('.row-x', s).forEach((r, i) => { if (xs[i] != null) r.scrollLeft = xs[i]; else { const on = $('.on', r); if (on) r.scrollLeft = on.offsetLeft - 60; } });
  }
  const top = () => layers[layers.length - 1];
  const redo = () => top() && fill(top());
  function close() {
    const L = layers.pop();
    if (!L) return;
    if (document.activeElement) document.activeElement.blur();
    L.el.classList.add('out');
    setTimeout(() => L.el.remove(), 210);
    if (L.done) L.done();
    if (top() && top().live) fill(top());
  }
  const closeAll = () => { while (layers.length) close(); };
  window.BACK = () => {
    if (layers.length) { close(); return true; }
    if (tab !== 'day' && db.set.start) { go('day'); return true; }
    if (cur !== now.d && db.set.start) { cur = now.d; draw(); return true; }
    return false;
  };
  window.addEventListener('popstate', () => window.BACK());
  /** Лист закрывается, если потянуть его вниз за верх */
  function pull(el) {
    const s = $('.sheet', el);
    let y0 = null, dy = 0;
    el.addEventListener('touchstart', e => { y0 = e.target.closest('.grab,.sh') && !e.target.closest('input,textarea') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    el.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); s.style.transition = 'none'; s.style.animation = 'none'; s.style.transform = `translateY(${dy}px)`; }, { passive: true });
    const end = () => { if (y0 === null) return; y0 = null; s.style.transition = 'transform .2s'; if (dy > 90) { el.style.setProperty('--y', dy + 'px'); close(); } else s.style.transform = ''; };
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
  }
  const sh = (t, sub) => `<div class="sh"><div><h2>${t}</h2>${sub ? `<p class="mut" style="margin-top:4px">${sub}</p>` : ''}</div>${ib('x', 'back', 'Закрыть')}</div>`;

  /* ---------- листалка: три соседние страницы, палец ведёт, потом доезжает ---------- */
  function pager(el, html, step) {
    el.innerHTML = `<div class="track">${[-1, 0, 1].map(i => `<div class="pane">${html(i)}</div>`).join('')}</div>`;
    const tr = $('.track', el);
    let x0, y0, dx = 0, lock = 0, t0;
    el.addEventListener('touchstart', e => { if (e.touches.length > 1 || tr.classList.contains('go')) { lock = -1; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = lock = 0; t0 = e.timeStamp; }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (lock < 0 || drag) return;
      dx = e.touches[0].clientX - x0;
      const dy = e.touches[0].clientY - y0;
      if (!lock) { if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 1 : -1; if (lock < 0) return; }
      tr.style.transform = `translateX(calc(-33.3333% + ${dx}px))`;
    }, { passive: true });
    const end = e => {
      // Занятый телефон может прислать только начало и конец жеста
      if (lock === 0 && x0 != null && e.changedTouches[0]) { const a = e.changedTouches[0].clientX - x0, b = e.changedTouches[0].clientY - y0; if (Math.abs(a) > 40 && Math.abs(a) > Math.abs(b) * 1.2) { dx = a; lock = 1; } }
      if (lock !== 1) return;
      lock = 0;
      const w = el.clientWidth, fast = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > .35;
      const n = e.type === 'touchend' && (Math.abs(dx) > w * .32 || (fast && Math.abs(dx) > 24)) ? (dx < 0 ? 1 : -1) : 0;
      tr.classList.add('go');
      tr.style.transform = `translateX(${-33.3333 * (1 + n)}%)`;
      setTimeout(() => { if (n) step(n); else tr.classList.remove('go'); }, 265);
    };
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
  }

  /* ---------- вкладка «Запись» ---------- */
  const nail = (d, extra) => {
    const f = C.load(db, d), w = C.work(db, d), was = shown[d] == null ? f : shown[d];
    return `<i class="nail ${!w && !f ? 'off' : ''} ${extra || ''}" data-n="${d}" data-f="${f}" style="--f:${was}"></i>`;
  };
  const dayBtn = d => {
    const n = C.ofDay(db, d).filter(v => v.kind !== 'b').length;
    return `<button class="day${d === cur ? ' sel' : ''}${d === now.d ? ' now' : ''}" data-a="goto:${d}" aria-label="${D.long(d)}, ${num(n, 'запись', 'записи', 'записей')}"><span>${C.WD[D.wd(d)]}</span>${nail(d)}<b>${+d.slice(8)}</b></button>`;
  };
  const strip = mon => Array.from({ length: 7 }, (_, i) => dayBtn(D.add(mon, i))).join('');
  function paint() {
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.nail[data-n]').forEach(n => { n.style.setProperty('--f', n.dataset.f); shown[n.dataset.n] = +n.dataset.f; })));
  }
  const title = d => { const n = D.diff(now.d, d); return n === 0 ? 'Сегодня' : n === 1 ? 'Завтра' : n === -1 ? 'Вчера' : cap(C.WDL[D.wd(d)]); };

  function sumline(d) {
    const vs = C.ofDay(db, d).filter(v => v.kind !== 'b'), f = C.free(db, d, now).reduce((s, g) => s + g[1] - g[0], 0), m = vs.reduce((s, v) => s + (v.price || 0), 0);
    return [vs.length ? `<span><b>${num(vs.length, 'запись', 'записи', 'записей')}</b></span>` : '<span>Записей нет</span>', m ? `<span><b>${money(m)}</b></span>` : '', f && d >= now.d ? `<span>свободно ${dur(f)}</span>` : ''].join('');
  }

  function dayPane(d) {
    const w = C.work(db, d), vs = C.ofDay(db, d);
    let h = '';
    const tom = D.add(now.d, 1), rd = d === tom ? tom : d === now.d && now.t >= 720 ? tom : '';
    if (rd) {
      const left = C.ofDay(db, rd).filter(v => v.kind !== 'b' && !v.told).length;
      if (left) h += `<button class="note" data-a="remind:${rd}">${I('bell')}<span>${d === tom ? 'Напомнить' : 'Напомнить на завтра'}: ${num(left, 'клиентке', 'клиенткам', 'клиенткам')}</span>${I('r')}</button>`;
    }
    if (!w && !vs.length) return h + `<div class="empty"><i class="nail off" style="width:54px;height:72px;--f:0"></i><h2>Выходной</h2><p>На этот день записи нет.</p>${d >= now.d ? `<button class="pill" data-a="dayon:${d}">Сделать рабочим</button>` : ''}</div>`;
    let a = Math.min(w ? w[0] : 1440, ...vs.map(v => v.t)), b = Math.max(w ? w[1] : 0, ...vs.map(v => v.t + v.len));
    a = Math.floor(a / 60) * 60; b = Math.ceil(b / 60) * 60;
    const y = t => (t - a) / 60 * PX;
    h += `<div class="tl" data-d="${d}" data-from="${a}" style="height:${y(b)}px">`;
    for (let t = a; t <= b; t += 60) h += `<div class="hr" style="top:${y(t)}px"><i>${hm(t)}</i></div>`;
    for (const [p, q] of C.free(db, d, now)) if (q - p >= 30) h += `<button class="gap${q - p < 45 ? ' low' : ''}" data-a="slot:${d}:${p}:${q}" style="top:${y(p) + 2}px;height:${y(q) - y(p) - 4}px" aria-label="Свободно с ${hm(p)} до ${hm(q)}, записать"><span>Свободно ${dur(q - p)}</span>${I('plus')}</button>`;
    const col = C.columns(vs);
    for (const v of vs) {
      const { c, n } = col.get(v.id), low = v.len < 45, H = Math.max(y(v.t + v.len) - y(v.t) - 4, 30);
      const pos = `top:${y(v.t) + 2}px;height:${H}px;left:${c / n * 100}%;width:calc(${100 / n}% - ${c < n - 1 ? 4 : 0}px)`;
      const cl = (C.isDone(v, now) || v.t + v.len <= now.t && v.d === now.d || v.d < now.d ? ' past' : '') + (low ? ' low' : '') + (v.id === fresh ? ' new' : '');
      if (v.kind === 'b') h += `<button class="vis b${cl}" data-v="${v.id}" data-a="visit:${v.id}" style="${pos}"><b>${esc(v.title || 'Личное время')}</b>${low ? '' : `<em class="tm">${hm(v.t)}–${hm(v.t + v.len)}</em>`}</button>`;
      else {
        const who = esc((cli(v.c) || {}).name || 'Без имени');
        h += `<button class="vis${cl}" data-v="${v.id}" data-a="visit:${v.id}" style="${pos};--c:${colour(v)}"><i class="nail s"></i>` +
          (low ? `<b>${who}</b><em class="tm">${hm(v.t)}</em>` : `<span class="top"><b>${who}</b>${v.price && n < 2 ? `<u>${money(v.price)}</u>` : ''}</span><em class="tm">${hm(v.t)}–${hm(v.t + v.len)}</em><em>${esc(C.names(db, v))}</em>${v.note && v.len >= 90 ? `<em>${esc(v.note)}</em>` : ''}`) + '</button>';
      }
    }
    if (d === now.d && now.t >= a && now.t <= b) h += `<div class="nowl" style="top:${y(now.t)}px"></div>`;
    h += '</div>';
    if (d >= now.d) h += w ? (vs.length ? '' : `<button class="offd" data-a="dayoff:${d}">Сделать выходным</button>`) : `<button class="offd" data-a="dayon:${d}">Сделать рабочим днём</button>`;
    return h;
  }

  function viewDay(keep) {
    const old = $('.days .pane:nth-child(2)'), y = keep && old ? old.scrollTop : null;
    app.innerHTML = (db.demo ? '<div class="demo"><span>Пример, клиентки выдуманные</span><button data-a="own">Начать свою</button></div>' : '') +
      `<div class="view"${keep ? ' style="animation:none"' : ''}><header class="head"><button data-a="${cur === now.d ? 'cal' : 'goto:' + now.d}"><h1>${title(cur)}</h1><p class="mut" style="margin-top:3px">${/^(Сегодня|Завтра|Вчера)$/.test(title(cur)) ? cap(D.long(cur)) : cap(D.dm(cur)) + ' <span class="to">' + I(cur > now.d ? 'l' : 'r') + 'Сегодня</span>'}</p></button>
      ${ib('send', 'windows', 'Свободные окна для клиенток')}${ib('day', 'cal', 'Месяц')}</header>
      <div class="pager strip"></div><div class="sumline">${sumline(cur)}</div><div class="pager days"></div></div>` + menu();
    pager($('.strip'), i => strip(D.add(D.monday(cur), i * 7)), n => { cur = D.add(cur, n * 7); draw(true); });
    pager($('.days'), i => dayPane(D.add(cur, i)), n => { cur = D.add(cur, n); buzz(0); viewDay(); $('.view').style.animation = 'none'; });
    const p = $('.days .pane:nth-child(2)'), tl = $('.tl', p);
    if (y !== null) p.scrollTop = y;
    else if (cur === now.d && tl) p.scrollTop = Math.max(0, tl.offsetTop + (now.t - tl.dataset.from) / 60 * PX - PX * 1.2);
    if (fresh && tl) { const v = $('.vis.new', tl); if (v) { const r = tl.offsetTop + v.offsetTop; if (r < p.scrollTop || r + 80 > p.scrollTop + p.clientHeight) p.scrollTop = r - 90; } }
    dragging(p);
    paint();
    fresh = '';
  }

  /* Долгое нажатие на запись поднимает её, дальше её можно передвинуть по времени */
  let drag = null, dropped = 0;
  function dragging(p) {
    let timer, sx, sy;
    const stop = () => clearTimeout(timer);
    p.addEventListener('touchstart', e => {
      const el = e.target.closest('.vis');
      if (!el || e.touches.length > 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      timer = setTimeout(() => {
        if (!el.isConnected) return;
        const v = vis(el.dataset.v), tl = el.closest('.tl');
        drag = { el, v, t: v.t, y0: sy + p.scrollTop, top: el.offsetTop, from: +tl.dataset.from, h: tl.clientHeight, y: sy, p };
        el.classList.add('drag');
        el.style.left = 0; el.style.width = '100%';
        buzz(2);
        scrollEdge();
      }, 380);
    }, { passive: true });
    const place = () => {
      const g = drag, raw = g.top - 2 + g.y + p.scrollTop - g.y0, max = g.h - g.v.len / 60 * PX;
      const t = Math.round((g.from + Math.max(0, Math.min(max, raw)) / PX * 60) / 15) * 15;
      if (t !== g.t) { g.t = t; buzz(0); const e = $('.tm', g.el); if (e) e.textContent = `${hm(t)}–${hm(t + g.v.len)}`; }
      g.el.style.top = (t - g.from) / 60 * PX + 2 + 'px';
    };
    const scrollEdge = () => {
      if (!drag) return;
      const r = p.getBoundingClientRect(), s = drag.y < r.top + 60 && drag.y < sy - 8 ? -6 : drag.y > r.bottom - 60 && drag.y > sy + 8 ? 6 : 0;
      if (s) { p.scrollTop += s; place(); }
      requestAnimationFrame(scrollEdge);
    };
    p.addEventListener('touchmove', e => {
      if (!drag) { if (Math.abs(e.touches[0].clientX - sx) > 8 || Math.abs(e.touches[0].clientY - sy) > 8) stop(); return; }
      e.preventDefault();
      drag.y = e.touches[0].clientY;
      place();
    }, { passive: false });
    const end = () => {
      stop();
      if (!drag) return;
      const { v, t } = drag;
      drag = null;
      dropped = Date.now();
      if (t !== v.t) moveTo(v, v.d, t); else draw(true);
    };
    p.addEventListener('touchend', end);
    p.addEventListener('touchcancel', end);
    p.addEventListener('contextmenu', e => e.preventDefault());
  }
  function moveTo(v, d, t) {
    const c = cli(v.c);
    act(`${v.kind === 'b' ? 'Перенесено' : (c || {}).name + ', перенесено'}: ${D.near(d, now.d)}, ${hm(t)}`, () => { const x = vis(v.id); x.d = d; x.t = t; delete x.told; fresh = x.id; cur = d; },
      v.kind === 'b' ? [] : [['Написать', () => write(cli(v.c), C.text(db, 'move', vis(v.id), now.d))]]);
  }

  /* ---------- вкладка «Клиентки» ---------- */
  const lastLine = c => { const a = C.about(db, c.id, now); return a.next ? 'Записана: ' + D.near(a.next.d, now.d) + ', ' + hm(a.next.t) : a.last ? 'Была ' + ago(D.diff(a.last.d, now.d)) : 'Ещё не была'; };
  const ago = n => n === 0 ? 'сегодня' : n === 1 ? 'вчера' : n < 14 ? num(n, 'день', 'дня', 'дней') + ' назад' : n < 60 ? num(Math.floor(n / 7), 'неделю', 'недели', 'недель') + ' назад' : num(Math.round(n / 30), 'месяц', 'месяца', 'месяцев') + ' назад';
  const initial = c => esc((c.name.trim()[0] || '?').toUpperCase());
  function pplList() {
    if (ppl.seg === 'late') {
      const L = C.lapsed(db, now, db.set.weeks);
      if (!L.length) return `<div class="empty"><h2>Звать некого</h2><p>Здесь появятся те, кто не был больше ${num(db.set.weeks, 'недели', 'недель', 'недель')} и никуда не записан.</p></div>`;
      return L.map(x => `<div class="li"><button class="ava" data-a="client:${x.c.id}" aria-label="Открыть">${initial(x.c)}</button><span data-a="client:${x.c.id}"><b>${esc(x.c.name)}</b><small>${cap(ago(x.days))}, ${num(x.a.done.length, 'визит', 'визита', 'визитов')}</small></span><button class="pill" data-a="invite:${x.c.id}">Позвать</button></div>`).join('');
    }
    const L = ppl.q ? C.find(db, ppl.q) : [...db.clients].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    if (!db.clients.length) return '<div class="empty"><h2>Пока никого</h2><p>Клиентка появится здесь сама, как только вы её запишете.</p><button class="pill" data-a="newclient">Добавить клиентку</button></div>';
    if (!L.length) return '<div class="empty"><p>Никого не нашлось.</p></div>';
    return L.map(c => `<button class="li" data-a="client:${c.id}"><i class="ava" style="font-style:normal">${initial(c)}</i><span><b>${esc(c.name)}</b><small>${lastLine(c)}</small></span></button>`).join('');
  }
  function viewPpl(keep) {
    const late = C.lapsed(db, now, db.set.weeks).length, y = keep && $('.scroll') ? $('.scroll').scrollTop : 0;
    app.innerHTML = `<div class="view"${keep ? ' style="animation:none"' : ''}><header class="head"><h1>Клиентки</h1>${ib('plus', 'newclient', 'Добавить клиентку')}</header>
      <div style="padding:4px 20px 8px"><label class="fld">${I('find')}<input id="q" placeholder="Имя или номер" value="${esc(ppl.q)}" autocomplete="off" enterkeyhint="search"></label>
      <div class="seg" style="margin-top:10px"><button data-a="seg:all" class="${ppl.seg === 'all' ? 'on' : ''}">Все ${db.clients.length || ''}</button><button data-a="seg:late" class="${ppl.seg === 'late' ? 'on' : ''}">Пора позвать ${late || ''}</button></div></div>
      <div class="scroll" id="plist">${pplList()}</div></div>` + menu();
    $('.scroll').scrollTop = y;
    $('#q').addEventListener('input', e => { ppl.q = e.target.value; if (ppl.seg !== 'all') { ppl.seg = 'all'; $$('.seg button').forEach((b, i) => b.classList.toggle('on', !i)); } $('#plist').innerHTML = pplList(); });
  }

  /* ---------- вкладка «Итоги» ---------- */
  let bar = -1;
  function monthPane(ym) {
    const x = C.totals(db, ym, now), p = C.totals(db, D.addMonth(ym, -1), now), max = Math.max(...x.days, 1), n = x.days.length, isNow = ym === now.d.slice(0, 7);
    if (!x.n && !x.aheadN) return '<div class="empty"><h2>В этом месяце пусто</h2><p>Записи появятся здесь сами, вносить ничего не нужно.</p></div>';
    const best = x.days.indexOf(Math.max(...x.days));
    const k = bar >= 0 && ym === month ? bar : best;
    return `<p class="mut">Заработано${isNow ? ' на сегодня' : ''}</p><p class="big">${money(x.sum)}</p>
      <p class="mut sm">${x.ahead ? `Впереди ещё ${num(x.aheadN, 'запись', 'записи', 'записей')} на ${money(x.ahead)}` : p.sum && !isNow ? `В прошлом месяце было ${money(p.sum)}` : '&nbsp;'}</p>
      ${x.sum ? `<div class="bars" role="group" aria-label="Заработок по дням">${x.days.map((v, i) => `<button data-a="bar:${i}" class="${i === k ? 'on' : ''}" aria-label="${i + 1} число: ${money(v)}"><i style="height:${v ? Math.max(3, v / max * 100) : 0}%"></i></button>`).join('')}</div>
      <div class="axis"><span>1</span><span>${Math.round(n / 2)}</span><span>${n}</span></div>
      <p class="tip">${bar < 0 || ym !== month ? 'Лучший день: ' : ''}<b>${D.short(ym + '-' + String(k + 1).padStart(2, '0'))}</b>, ${money(x.days[k])}</p>` : ''}
      <div class="nums"><div><b>${x.n}</b><span class="mut sm">${C.plural(x.n, 'визит', 'визита', 'визитов')}</span></div><div><b>${money(x.avg)}</b><span class="mut sm">средний чек</span></div><div><b>${x.fresh}</b><span class="mut sm">${C.plural(x.fresh, 'новая клиентка', 'новые клиентки', 'новых клиенток')}</span></div><div><b>${x.no}</b><span class="mut sm">не ${C.plural(x.no, 'пришла', 'пришли', 'пришли')}</span></div></div>
      ${x.noPrice ? `<p class="mut sm">У ${num(x.noPrice, 'визита', 'визитов', 'визитов')} не указана цена, в сумму они не вошли.</p>` : ''}
      ${x.by.length ? `<div class="lab">Что делали</div>${x.by.slice(0, 6).map(b => `<div class="li" style="min-height:54px"><span><b>${esc(b.name)}</b></span><span class="r">${money(b.sum)}<small>${num(b.n, 'раз', 'раза', 'раз')}</small></span></div>`).join('')}` : ''}`;
  }
  function viewSum(keep) {
    app.innerHTML = `<div class="view"${keep ? ' style="animation:none"' : ''}><header class="head"><h1>${D.month(month + '-01')}</h1>${ib('l', 'mon:-1', 'Предыдущий месяц')}${ib('r', 'mon:1', 'Следующий месяц')}</header><div class="pager" id="mp" style="flex:1;min-height:0"></div></div>` + menu();
    pager($('#mp'), i => `<div class="scroll" style="height:100%">${monthPane(D.addMonth(month, i))}</div>`, n => { month = D.addMonth(month, n); bar = -1; viewSum(true); });
  }

  /* ---------- вкладка «Настройки» ---------- */
  const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  function viewSet(keep) {
    const y = keep && $('.scroll') ? $('.scroll').scrollTop : 0, s = db.set;
    app.innerHTML = `<div class="view"${keep ? ' style="animation:none"' : ''}><header class="head"><h1>Настройки</h1></header><div class="scroll">
      <div class="lab">Услуги</div>${db.services.filter(x => !x.off).map(x => `<button class="li" data-a="svc:${x.id}"><i class="nail" style="width:22px;height:30px;--c:${C.LAK[x.color % 8]}"></i><span><b>${esc(x.name)}</b><small>${dur(x.min)}</small></span><span class="r">${x.price ? money(x.price) : '<small>без цены</small>'}</span></button>`).join('')}
      <button class="li" data-a="svc:" style="border:0">${I('plus')}<span><b>Добавить услугу</b></span></button>
      <div class="lab">Рабочие часы</div>${[1, 2, 3, 4, 5, 6, 0].map(i => { const w = s.days[i]; return `<div class="hours"><span class="d">${cap(C.WDL[i])}</span>${w ? `${tin(w[0], `data-h="${i}:0"`, 'Начало')}<span class="mut">–</span>${tin(w[1], `data-h="${i}:1"`, 'Конец')}` : '<span class="mut sm">выходной</span>'}<button class="sw ${w ? 'on' : ''}" data-a="wd:${i}" role="switch" aria-checked="${!!w}" aria-label="${C.WDL[i]}"></button></div>`; }).join('')}
      <div class="lab">Напоминания</div>
      <button class="li ${s.remind.on ? 'on' : ''}" data-a="remon" role="switch" aria-checked="${s.remind.on}"><span><b>Вечером о завтрашних записях</b><small>Уведомление вам, а не клиенткам</small></span><i class="sw"></i></button>
      ${s.remind.on ? `<div class="hours"><span class="d">Во сколько</span>${tin(s.remind.at, 'id="rat"', 'Время уведомления')}</div>` : ''}
      <button class="li" data-a="tpl"><span><b>Тексты сообщений</b><small>Напоминание, подтверждение, перенос</small></span>${I('r')}</button>
      <div class="lab">Писать клиенткам через</div><div class="seg"><button data-a="via:wa" class="${s.via === 'wa' ? 'on' : ''}">WhatsApp</button><button data-a="via:sms" class="${s.via === 'sms' ? 'on' : ''}">SMS</button><button data-a="via:any" class="${s.via === 'any' ? 'on' : ''}">Выбирать</button></div>
      <div class="lab">«Пора позвать», если не была</div><div class="seg">${[3, 4, 6, 8].map(n => `<button data-a="weeks:${n}" class="${s.weeks === n ? 'on' : ''}">${n} нед</button>`).join('')}</div>
      <div class="lab">Вид</div><div class="seg">${[['auto', 'Авто'], ['light', 'Светлый'], ['dark', 'Тёмный']].map(x => `<button data-a="theme:${x[0]}" class="${s.theme === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
      ${db.demo ? '' : `<div class="lab">Копия данных</div>
      <button class="li" data-a="export"><span><b>Сохранить копию</b><small class="w">${s.copied ? 'Последняя: ' + D.dm(s.copied) : 'Копии ещё нет. Без неё записи пропадут вместе с телефоном'}</small></span>${I('send')}</button>
      <button class="li" data-a="import"><span><b>Восстановить из копии</b></span>${I('r')}</button>`}
      <p class="mut sm" style="margin-top:24px">Имена, номера и записи хранятся только в этом телефоне. Приложение не выходит в интернет.</p>
      <p class="mut sm" style="margin-top:8px">Мастер ${esc(A ? A.version() : '1.0')}</p></div></div>` + menu();
    $('.scroll').scrollTop = y;
    $$('[data-h]').forEach(e => e.addEventListener('change', () => {
      const [i, k] = e.dataset.h.split(':').map(Number), w = [...db.set.days[i]];
      if (!e.value) return draw(true);
      w[k] = toMin(e.value);
      if (w[1] - w[0] < 60) { toast('Конец должен быть хотя бы на час позже начала'); return draw(true); }
      db.set.days[i] = w; save(); draw(true);
    }));
    const r = $('#rat');
    if (r) r.addEventListener('change', () => { if (r.value) { db.set.remind.at = toMin(r.value); save(); draw(true); } });
  }

  /* ---------- первый запуск ---------- */
  const PRE = [['Маникюр с покрытием', 120, 0, 1], ['Маникюр без покрытия', 60, 1, 1], ['Наращивание', 180, 3, 1], ['Педикюр', 90, 5, 1], ['Снятие покрытия', 30, 7, 1], ['Дизайн', 30, 2, 0]].map(x => ({ name: x[0], min: x[1], color: x[2], on: !!x[3], price: '' }));
  const st = { days: [1, 2, 3, 4, 5, 6], a: 600, b: 1140 };
  function viewStart(keep) {
    const y = keep && $('.scroll') ? $('.scroll').scrollTop : 0;
    app.innerHTML = `<div class="view start"${keep ? ' style="animation:none"' : ''}><div class="scroll"><div class="hero"${keep ? ' hidden' : ''} aria-hidden="true">${[0, 2, 1, 3, 4].map((c, i) => `<i class="nail" style="--c:${C.LAK[c]};animation-delay:${i * 70}ms;height:${[44, 54, 58, 53, 40][i]}px"></i>`).join('')}</div>
      <h1${keep ? ' style="padding-top:26px"' : ''}>Запись клиенток</h1><p class="mut" style="margin-top:8px">Отметьте, когда вы работаете и что делаете. Потом всё можно поменять.</p>
      <div class="lab">Рабочие дни</div><div class="wk">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button data-a="sday:${i}" class="${st.days.includes(i) ? 'on' : ''}" aria-pressed="${st.days.includes(i)}">${C.WD[i]}</button>`).join('')}</div>
      <div class="two" style="margin-top:12px">${[['a', 'С'], ['b', 'До']].map(x => `<div class="fld"><span class="mut">${x[1]}</span>${tin(st[x[0]], `data-s="${x[0]}"`, x[1])}</div>`).join('')}</div>
      <div class="lab"><span>Услуги</span><span>Цена, ₸</span></div>${PRE.map((p, i) => `<div class="svcrow ${p.on ? 'on' : ''}"><button data-a="spre:${i}" aria-pressed="${p.on}"><i class="nail" style="--c:${C.LAK[p.color]};--f:${+p.on}"></i><span><b>${p.name}</b><small class="mut">${dur(p.min)}</small></span></button>${p.on ? `<input inputmode="numeric" placeholder="цена" data-p="${i}" value="${p.price}" aria-label="Цена: ${p.name}">` : ''}</div>`).join('')}
      <p class="mut sm" style="margin-top:20px">Имена и номера клиенток хранятся только в этом телефоне.</p></div>
      <div class="foot" style="padding-bottom:calc(8px + var(--bot))"><button class="btn" data-a="begin">Начать</button><button class="txt" data-a="demo" style="padding-bottom:4px">Посмотреть на примере</button></div></div>`;
    $('.scroll').scrollTop = y;
    $$('[data-s]').forEach(e => e.addEventListener('change', () => { if (e.value) { st[e.dataset.s] = toMin(e.value); viewStart(true); } }));
    $$('[data-p]').forEach(e => e.addEventListener('input', () => { PRE[e.dataset.p].price = e.value.replace(/\D/g, ''); }));
  }

  /* ---------- меню и общая отрисовка ---------- */
  const menu = () => `<nav>${[['day', 'day', 'Запись'], ['ppl', 'ppl', 'Клиентки'], 0, ['sum', 'sum', 'Итоги'], ['set', 'set', 'Настройки']].map(x => x ? `<button data-a="tab:${x[0]}" class="${tab === x[0] ? 'on' : ''}">${I(x[1])}<span>${x[2]}</span></button>` : `<button class="plus" data-a="new" aria-label="Новая запись"><i class="nail"></i>${I('plus')}</button>`).join('')}</nav>`;
  function draw(keep) {
    if (!db.set.start) viewStart(keep);
    else ({ day: viewDay, ppl: viewPpl, sum: viewSum, set: viewSet })[tab](keep !== false);
    layers.forEach(L => { if (L.live) fill(L); });
  }
  function go(t) { tab = t; hush(); draw(false); }
  const media = matchMedia('(prefers-color-scheme:dark)');
  function theme() {
    const dark = db.set.theme === 'dark' || (db.set.theme === 'auto' && media.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('meta[name=theme-color]').content = dark ? '#130e11' : '#f6f3f5';
    if (A) A.bars(dark || !!db.demo && tab === 'day', dark);
  }
  media.addEventListener('change', theme);

  /* ---------- новая запись и правка ---------- */
  let f = null;
  const focusLen = () => { const q = C.sum(db, f.s); f.len = q.min || 60; f.price = q.price || ''; };
  function pickLast(c) {
    if (f.touched) return;
    const a = C.about(db, c.id, now), v = a.next || a.last;
    if (v) { f.s = v.s.filter(i => svc(i) && !svc(i).off); focusLen(); }
  }
  function form(o) {
    f = Object.assign({ id: '', kind: 'v', d: cur < now.d ? now.d : cur, t: null, len: 60, c: '', name: '', phone: '', q: '', s: [], price: '', note: '', title: '', wide: false, touched: false }, o);
    if (f.c && !f.s.length) pickLast(cli(f.c));
    if (f.t === null) {
      f.wide = true;
      for (let i = 0; i < 60 && f.t === null; i++) { const d = D.add(f.d, i), x = C.starts(db, d, f.len, now); if (x.length) { f.d = d; f.t = x[0]; } }
      if (f.t === null) f.t = 600;
    }
    showForm();
  }
  /** Случайно закрытую запись можно продолжить с того же места */
  function showForm() {
    const g = f;
    open(formHtml, { full: true, done: () => { if (!g.saved && (g.id ? 0 : g.c || g.name.trim())) setTimeout(() => toast('Запись не сохранена', [['Продолжить', () => { f = g; showForm(); }]]), 0); } });
  }
  const tin = (t, attrs, label) => `<label class="tin"><span>${hm(t)}</span><input type="time" step="900" value="${hm(t)}" ${attrs} aria-label="${label}"></label>`;
  /** Кого скорее всего записывают: недавно были и никуда не записаны, потом остальные */
  const recents = () => db.clients.map(c => { const a = C.about(db, c.id, now); return { c, k: (a.next ? '0' : '1') + (a.last ? a.last.d : a.next ? '' : '9') }; }).sort((a, b) => b.k.localeCompare(a.k)).slice(0, RECENT).map(x => x.c);
  const cRow = c => `<button class="li" data-a="fc:${c.id}"><i class="ava" style="font-style:normal">${initial(c)}</i><span><b>${esc(c.name)}</b><small>${lastLine(c)}</small></span></button>`;
  function found() {
    const q = f.q.trim();
    if (!q) return recents().map(cRow).join('') || '<p class="mut sm" style="padding:12px 2px">Напишите имя, и клиентка добавится сама.</p>';
    const L = C.find(db, q).slice(0, 8), same = L.some(c => C.fold(c.name) === C.fold(q));
    return L.map(cRow).join('') + (same ? '' : `<button class="li" data-a="fnew">${I('plus')}<span><b>${/^[\d+() -]+$/.test(q) ? 'Новая клиентка, номер ' + esc(q) : 'Новая: ' + esc(q)}</b></span></button>`);
  }
  const problem = () => {
    const x = C.clash(db, f.d, f.t, f.len, f.id);
    if (x.length) return `В ${hm(x[0].t)} ${x[0].kind === 'b' ? 'занято: ' + (x[0].title || 'личное время') : 'уже записана ' + ((cli(x[0].c) || {}).name || 'клиентка')}`;
    const w = C.work(db, f.d);
    if (!w) return 'Это выходной день';
    if (f.t < w[0] || f.t + f.len > w[1]) return `Вне рабочих часов (${hm(w[0])}–${hm(w[1])})`;
    if (f.d < now.d || (f.d === now.d && f.t < now.t - 15 && !f.id)) return 'Это время уже прошло';
    return '';
  };
  function footHtml() {
    const p = problem(), ok = f.kind === 'b' || f.c || f.name.trim();
    if (!ok) return '';
    return `${p ? `<div class="warn">${I('warn')}<span>${esc(p)}</span></div>` : ''}<button class="btn" data-a="fsave">${f.id ? 'Сохранить' : f.kind === 'b' ? 'Занять' : 'Записать'}${!f.id ? `, ${D.near(f.d, now.d)} в ${hm(f.t)}` : ''}</button>`;
  }
  function whenHtml() {
    if (!f.wide) return `<button class="when" data-a="fwide"><span>${cap(D.near(f.d, now.d))}, ${hm(f.t)}–${hm(f.t + f.len)}</span>${I('d')}</button>`;
    const days = Array.from({ length: 21 }, (_, i) => D.add(now.d, i)).filter(d => C.work(db, d) || d === f.d);
    if (!days.includes(f.d)) days[f.d < now.d ? 'unshift' : 'push'](f.d);
    const ts = C.starts(db, f.d, f.len, now, f.id);
    if (!ts.includes(f.t)) { ts.push(f.t); ts.sort((a, b) => a - b); }
    return `<div class="row-x">${days.map(d => `<button class="chip${d === f.d ? ' on' : ''}" data-a="fd:${d}"><span>${cap(D.diff(now.d, d) < 2 && d >= now.d ? D.near(d, now.d) : C.WD[D.wd(d)])}<small>${D.dm(d)}</small></span></button>`).join('')}<label class="chip">Другой день<input type="date" id="fdate" value="${f.d}" aria-label="Другой день"></label></div>
      <div class="row-x" style="margin-top:8px">${ts.map(t => `<button class="chip t${t === f.t ? ' on' : ''}" data-a="ft:${t}">${hm(t)}</button>`).join('')}</div>
      <div class="step" style="margin-top:8px"><button data-a="fshift:-15" aria-label="На 15 минут раньше">${I('minus')}</button>${tin(f.t, 'id="ftime"', 'Начало')}<button data-a="fshift:15" aria-label="На 15 минут позже">${I('plus')}</button></div>`;
  }
  function whoHtml() {
    if (f.c) {
      const c = cli(f.c), a = C.about(db, c.id, now);
      return `<div class="fld" style="padding-right:4px"><span style="flex:1;min-width:0;padding:8px 0"><b style="font-size:17px">${esc(c.name)}</b><br><span class="mut sm">${a.last ? `Была ${ago(D.diff(a.last.d, now.d))}: ${esc(C.names(db, a.last).toLowerCase())}` : 'Первый визит'}${c.note ? '<br>' + esc(c.note) : ''}</span></span>${f.id ? '' : ib('x', 'fclear', 'Выбрать другую')}</div>`;
    }
    if (f.isNew) return `<label class="fld"><input id="fname" placeholder="Имя" value="${esc(f.name)}" autocomplete="off" autocapitalize="words"><button class="ib" data-a="fclear" aria-label="Выбрать другую" style="margin-right:-12px">${I('x')}</button></label><label class="fld">${I('tel')}<input id="fphone" type="tel" inputmode="tel" placeholder="Номер, если есть" value="${esc(f.phone)}" autocomplete="off"></label>`;
    return `<label class="fld">${I('find')}<input id="fq" placeholder="Имя или номер" value="${esc(f.q)}" autocomplete="off" autocapitalize="words" enterkeyhint="done">${A ? `<button class="ib" data-a="fbook" aria-label="Взять из контактов телефона" style="margin-right:-12px">${I('book')}</button>` : ''}</label><div id="flist">${found()}</div>`;
  }
  function formHtml() {
    const block = f.kind === 'b';
    const s = db.services.filter(x => !x.off || f.s.includes(x.id));
    return sh(f.id ? 'Изменить запись' : 'Новая запись') + `<div class="body">
      ${f.id ? '' : `<div class="seg"><button data-a="fkind:v" class="${block ? '' : 'on'}">Клиентка</button><button data-a="fkind:b" class="${block ? 'on' : ''}">Личное время</button></div>`}
      <div class="lab">Когда</div>${whenHtml()}
      ${block ? `<div class="lab">Что</div><label class="fld"><input id="ftitle" placeholder="Обед, дела, перерыв" value="${esc(f.title)}"></label>
        <div class="lab">Сколько</div><div class="step"><button data-a="flen:-15" aria-label="Меньше">${I('minus')}</button><span>${dur(f.len)}</span><button data-a="flen:15" aria-label="Больше">${I('plus')}</button></div>` :
      `<div class="lab">Кто</div>${whoHtml()}
      ${f.c || f.isNew ? `<div class="lab">Что делаем</div><div class="wrap">${s.map(x => `<button class="chip svc${f.s.includes(x.id) ? ' on' : ''}" data-a="fs:${x.id}" aria-pressed="${f.s.includes(x.id)}"><i class="nail s" style="--c:${C.LAK[x.color % 8]}"></i><span>${esc(x.name)}<small>${dur(x.min)}${x.price ? ' · ' + money(x.price) : ''}</small></span></button>`).join('')}</div>
      <div class="two"><div><div class="lab">Сколько</div><div class="step"><button data-a="flen:-15" aria-label="Меньше">${I('minus')}</button><span>${dur(f.len)}</span><button data-a="flen:15" aria-label="Больше">${I('plus')}</button></div></div>
      <div><div class="lab">Цена, ₸</div><label class="fld"><input id="fprice" inputmode="numeric" placeholder="не указана" value="${f.price}"></label></div></div>
      <label class="fld" style="margin-top:10px"><input id="fnote" placeholder="Заметка: цвет, дизайн" value="${esc(f.note)}"></label>` : ''}`}
      </div><div class="foot" id="ffoot">${footHtml()}</div>`;
  }
  const refoot = () => { const e = $('#ffoot'); if (e) e.innerHTML = footHtml(); };
  layersEl.addEventListener('input', e => {
    const i = e.target.id, v = e.target.value;
    if (i === 'fq') { f.q = v; $('#flist').innerHTML = found(); }
    else if (i === 'fname') { f.name = v; refoot(); }
    else if (i === 'fphone') f.phone = v;
    else if (i === 'ftitle') f.title = v;
    else if (i === 'fnote') f.note = v;
    else if (i === 'fprice') { f.price = v.replace(/\D/g, ''); f.priced = true; }
  });
  /** Поле с клавиатурой поднимается к верху листа, чтобы найденное под ним было видно */
  const lift = () => { const e = document.activeElement, b = e && e.matches('input:not([type=time]):not([type=date]),textarea') && e.closest('.body'); if (b) b.scrollTo({ top: b.scrollTop + (e.closest('.fld') || e).getBoundingClientRect().top - b.getBoundingClientRect().top - 44, behavior: 'smooth' }); };
  layersEl.addEventListener('focusin', () => setTimeout(lift, 60));
  window.addEventListener('resize', () => setTimeout(lift, 60));
  layersEl.addEventListener('change', e => {
    const i = e.target.id, v = e.target.value;
    if (i === 'ftime' && v) { f.t = toMin(v); f.own = true; redo(); }
    if (i === 'fdate' && v) { f.d = v; firstFree(); near(); redo(); }
  });
  /** Время ещё не выбирали: на новом дне предлагаем первое свободное */
  const firstFree = () => { const x = C.starts(db, f.d, f.len, now, f.id); if (!f.own && !f.id && x.length) f.t = x[0]; };
  /** После смены дня или длительности подбирает ближайшее свободное время */
  function near() {
    const x = C.starts(db, f.d, f.len, now, f.id);
    if (x.length && !x.includes(f.t) && C.clash(db, f.d, f.t, f.len, f.id).length + (f.d === now.d && f.t < now.t ? 1 : 0)) f.t = x.reduce((a, b) => Math.abs(b - f.t) < Math.abs(a - f.t) ? b : a);
  }
  function saveForm() {
    const note = f.note.trim(), edit = f.id ? vis(f.id) : null, moved = edit && (edit.d !== f.d || edit.t !== f.t);
    const nm = f.kind === 'b' ? f.title.trim() || 'Личное время' : f.c ? cli(f.c).name : f.name.trim();
    const vid = f.id || C.id(), first = !db.demo && !db.visits.length && f.kind === 'v', F = f;
    f.saved = true;
    close();
    if (edit && layers.length) close();
    tab = 'day';
    act(edit ? nm + ': сохранено' : F.kind === 'b' ? `${nm}: ${D.near(F.d, now.d)} в ${hm(F.t)}` : `${nm} записана: ${D.near(F.d, now.d)} в ${hm(F.t)}`, () => {
      let c = F.c;
      if (F.kind === 'v' && !c) { c = C.id(); db.clients.push({ id: c, name: nm, phone: F.phone.trim(), note: '' }); }
      const v = { id: vid, kind: F.kind, d: F.d, t: F.t, len: F.len, s: F.kind === 'b' ? [] : F.s, price: +F.price || 0, note, st: edit ? edit.st : '' };
      if (F.kind === 'b') v.title = F.title.trim(); else v.c = c;
      if (edit && edit.told && !moved) v.told = edit.told;
      if (edit) db.visits[db.visits.indexOf(vis(vid))] = v; else db.visits.push(v);
      fresh = vid; cur = F.d;
    }, F.kind === 'b' || (edit && !moved) ? [] : [['Написать', () => write(cli(vis(vid).c), C.text(db, edit ? 'move' : 'confirm', vis(vid), now.d))]]);
    if (first && A) setTimeout(() => A.askNotify(), 900);
  }

  /* ---------- лист визита ---------- */
  function visitHtml(id) {
    const v = vis(id);
    if (!v) return sh('Записи больше нет') + '<div class="body"></div>';
    const when = `${cap(D.long(v.d))}, ${hm(v.t)}–${hm(v.t + v.len)}`;
    if (v.kind === 'b') return sh(esc(v.title || 'Личное время'), when) + `<div class="body"><div class="acts" style="grid-template-columns:1fr 1fr 1fr"><button data-a="move:${id}">${I('move')}Перенести</button><button data-a="edit:${id}">${I('pen')}Изменить</button><button data-a="cancel:${id}">${I('x')}Убрать</button></div></div>`;
    const c = cli(v.c) || { name: 'Без имени', phone: '' }, done = C.isDone(v, now), past = v.d < now.d || (v.d === now.d && v.t <= now.t);
    const state = v.st === 'no' ? 'Не пришла' : v.st === 'x' ? 'Отменена' : '';
    return `<div class="sh"><button data-a="client:${v.c}"><h2>${esc(c.name)}</h2><p class="mut" style="margin-top:4px">${when}</p></button>${ib('x', 'back', 'Закрыть')}</div><div class="body">
      ${state ? `<div class="warn" style="padding:4px 0 0">${I('warn')}<span>${state}</span></div>` : ''}
      <div class="box" style="display:flex;gap:14px;align-items:center"><i class="nail" style="width:26px;height:35px;--c:${colour(v)}"></i><span style="flex:1"><b>${esc(C.names(db, v))}</b><br><span class="mut sm">${dur(v.len)}</span></span><b>${v.price ? money(v.price) : ''}</b></div>
      ${v.note || c.note ? `<div class="box">${v.note ? `<p>${esc(v.note)}</p>` : ''}${c.note ? `<p class="mut">${esc(c.note)}</p>` : ''}</div>` : ''}
      <div class="acts"><button data-a="tell:${id}">${I('chat')}${done || state ? 'Написать' : 'Напомнить'}</button><button data-a="call:${v.c}"${c.phone ? '' : ' disabled style="opacity:.4"'}>${I('tel')}Позвонить</button><button data-a="move:${id}">${I('move')}Перенести</button><button data-a="edit:${id}">${I('pen')}Изменить</button></div>
      ${v.st === 'x' ? '' : `<div class="lab">Записать снова</div><div class="two" style="grid-template-columns:repeat(3,1fr);gap:8px">${[2, 3, 4].map(n => `<button class="chip t" data-a="again:${id}:${n}" style="min-width:0">${num(n, 'неделя', 'недели', 'недель')}</button>`).join('')}</div>`}
      <div class="two" style="margin-top:14px">${state ? `<button class="txt" data-a="back2:${id}" style="grid-column:1/3">${v.st === 'no' ? 'Всё-таки пришла' : 'Вернуть запись'}</button>` : `${past ? `<button class="txt" data-a="noshow:${id}">Не пришла</button>` : ''}<button class="txt" data-a="cancel:${id}" ${past ? '' : 'style="grid-column:1/3"'}>Отменить запись</button>`}</div></div>`;
  }

  /* ---------- перенос ---------- */
  let more = 14;
  function moveHtml(id) {
    const v = vis(id), out = [];
    for (let i = 0; i < more; i++) {
      const d = D.add(now.d, i), x = C.starts(db, d, v.len, now, id).filter(t => !(d === v.d && t === v.t));
      if (x.length) out.push(`<div class="lab" style="color:var(--ink)">${cap(D.near(d, now.d))}${/завтра|сегодня/.test(D.near(d, now.d)) ? ', ' + D.dm(d) : ''}</div><div class="row-x">${x.map(t => `<button class="chip t" data-a="moveto:${id}:${d}:${t}">${hm(t)}</button>`).join('')}</div>`);
    }
    return sh('Куда перенести', `${esc(v.kind === 'b' ? v.title || 'Личное время' : (cli(v.c) || {}).name)}, нужно ${dur(v.len)}. Сейчас: ${D.near(v.d, now.d)}, ${hm(v.t)}`) + `<div class="body">${out.join('') || '<p class="mut" style="padding:20px 0">Свободного места на такую длительность нет.</p>'}<button class="txt" data-a="more" style="margin-top:14px">Показать дни дальше</button></div>`;
  }

  /* ---------- клиентка ---------- */
  function clientHtml(id) {
    const c = cli(id);
    if (!c) return sh('Клиентки больше нет') + '<div class="body"></div>';
    const a = C.about(db, id, now);
    return sh(esc(c.name), c.phone ? esc(C.telView(c.phone)) : 'Номер не указан') + `<div class="body">
      <div class="acts" style="margin-top:4px"><button data-a="hello:${id}"${c.phone ? '' : ' disabled style="opacity:.4"'}>${I('chat')}Написать</button><button data-a="call:${id}"${c.phone ? '' : ' disabled style="opacity:.4"'}>${I('tel')}Позвонить</button><button data-a="book:${id}">${I('day')}Записать</button><button data-a="cedit:${id}">${I('pen')}Изменить</button></div>
      ${c.note ? `<div class="box"><p>${esc(c.note)}</p></div>` : ''}
      <div class="nums" style="margin:18px 0 4px;grid-template-columns:repeat(3,auto)"><div><b>${a.done.length}</b><span class="mut sm">${C.plural(a.done.length, 'визит', 'визита', 'визитов')}</span></div><div><b>${money(a.spent)}</b><span class="mut sm">за всё время</span></div>${a.no ? `<div><b>${a.no}</b><span class="mut sm">не пришла</span></div>` : ''}</div>
      ${a.all.length ? `<div class="lab">Визиты</div>${a.all.map(v => `<button class="li" data-a="visit:${v.id}"><i class="nail" style="width:20px;height:27px;--c:${colour(v)};--f:${C.live(v) ? (C.isDone(v, now) ? 1 : .45) : 0}"></i><span><b style="font-size:15px">${cap(D.near(v.d, now.d))}, ${hm(v.t)}</b><small>${esc(C.names(db, v))}${v.note ? ' · ' + esc(v.note) : ''}</small></span><span class="r">${v.st === 'x' ? '<small>отменена</small>' : v.st === 'no' ? '<small>не пришла</small>' : v.price ? money(v.price) : ''}</span></button>`).join('')}` : ''}</div>`;
  }
  let ce = null;
  const cEditHtml = () => sh(ce.id ? 'Изменить' : 'Новая клиентка') + `<div class="body"><label class="fld"><input data-ce="name" placeholder="Имя" value="${esc(ce.name)}" autocapitalize="words" autocomplete="off">${A ? `<button class="ib" data-a="cbook" aria-label="Взять из контактов телефона" style="margin-right:-12px">${I('book')}</button>` : ''}</label><label class="fld">${I('tel')}<input data-ce="phone" type="tel" inputmode="tel" placeholder="Номер" value="${esc(ce.phone)}" autocomplete="off"></label><label class="fld"><textarea data-ce="note" rows="3" placeholder="Заметка: форма, любимые цвета">${esc(ce.note)}</textarea></label>${ce.id ? `<button class="txt" data-a="cdel:${ce.id}" style="margin-top:10px">Удалить клиентку</button>` : ''}</div><div class="foot"><button class="btn" data-a="csave">Сохранить</button></div>`;

  /* ---------- напоминания, окна, услуга, тексты, месяц ---------- */
  function remindHtml(d) {
    const vs = C.ofDay(db, d).filter(v => v.kind !== 'b');
    return sh('Напомнить', cap(D.near(d, now.d)) + ', ' + D.dm(d)) + `<div class="body"><p class="mut sm" style="margin-bottom:4px">Откроется переписка с готовым текстом. Отправляете вы сами.</p>${vs.map(v => { const c = cli(v.c) || { name: '' }; return `<div class="li"><span><b>${hm(v.t)} ${esc(c.name)}</b><small>${esc(C.names(db, v))}${c.phone ? '' : ', без номера'}</small></span><button class="pill${v.told ? ' ok' : ''}" data-a="told:${v.id}">${v.told ? I('ok') + 'Открыто' : 'Написать'}</button></div>`; }).join('')}</div>`;
  }
  const win = { len: 60, n: 7 };
  function winText() {
    const w = C.windows(db, now.d, win.n, win.len, now);
    return w.length ? 'Свободное время:\n' + w.map(x => cap(D.short(x.d)) + ': ' + x.g.map(g => hm(g[0]) + '–' + hm(g[1])).join(', ')).join('\n') : '';
  }
  const winHtml = () => { const t = winText(); return sh('Свободные окна', 'Готовый текст, чтобы отправить клиенткам или в сторис') + `<div class="body"><div class="lab" style="margin-top:0">Не короче</div><div class="seg">${[30, 60, 90, 120, 180].map(n => `<button data-a="wlen:${n}" class="${win.len === n ? 'on' : ''}">${n < 60 ? n + ' мин' : String(n / 60).replace('.', ',') + ' ч'}</button>`).join('')}</div><div class="lab">На сколько вперёд</div><div class="seg"><button data-a="wn:3" class="${win.n === 3 ? 'on' : ''}">3 дня</button><button data-a="wn:7" class="${win.n === 7 ? 'on' : ''}">Неделя</button><button data-a="wn:14" class="${win.n === 14 ? 'on' : ''}">2 недели</button></div><div class="box pre">${t ? esc(t) : 'Таких окон нет.'}</div></div><div class="foot"><div class="two"><button class="btn sec" data-a="wcopy"${t ? '' : ' disabled'}>Скопировать</button><button class="btn" data-a="wsend"${t ? '' : ' disabled'}>Отправить</button></div></div>`; };
  let se = null;
  const svcHtml = () => sh(se.id ? 'Услуга' : 'Новая услуга') + `<div class="body"><label class="fld"><input data-se="name" placeholder="Название" value="${esc(se.name)}" autocomplete="off"></label><div class="two"><div><div class="lab">Сколько длится</div><div class="step"><button data-a="slen:-15" aria-label="Меньше">${I('minus')}</button><span>${dur(se.min)}</span><button data-a="slen:15" aria-label="Больше">${I('plus')}</button></div></div><div><div class="lab">Цена, ₸</div><label class="fld"><input data-se="price" inputmode="numeric" placeholder="не указана" value="${se.price || ''}"></label></div></div><div class="lab">Цвет в таблице</div><div class="cols">${C.LAK.map((c, i) => `<button data-a="scol:${i}" class="${se.color === i ? 'on' : ''}" aria-label="Цвет ${i + 1}"><i class="nail" style="--c:${c}"></i></button>`).join('')}</div>${se.id ? '<button class="txt" data-a="sdel" style="margin-top:14px">Убрать услугу</button>' : ''}</div><div class="foot"><button class="btn" data-a="ssave">Сохранить</button></div>`;
  const TPL = [['remind', 'Напоминание'], ['confirm', 'Подтверждение'], ['move', 'Перенос'], ['cancel', 'Отмена'], ['invite', 'Пора позвать']];
  const tplHtml = () => sh('Тексты сообщений', 'Слова в скобках приложение подставит само: {имя}, {день}, {время}, {услуга}') + `<div class="body">${TPL.map(x => `<div class="lab">${x[1]}</div><label class="fld"><textarea data-tpl="${x[0]}" rows="3">${esc(db.set.tpl[x[0]])}</textarea></label>`).join('')}</div>`;
  let calM = '';
  function calHtml() {
    const first = calM + '-01', pad = (D.wd(first) + 6) % 7;
    return `<div class="sh"><h2 style="padding-top:10px">${D.month(first)}</h2>${ib('l', 'calm:-1', 'Предыдущий месяц')}${ib('r', 'calm:1', 'Следующий месяц')}</div><div class="body"><div class="cal">${[1, 2, 3, 4, 5, 6, 0].map(i => `<span>${C.WD[i]}</span>`).join('')}${'<i></i>'.repeat(pad)}${Array.from({ length: D.daysIn(calM) }, (_, i) => dayBtn(D.add(first, i)).replace(/<span>.*?<\/span>/, '')).join('')}</div><p class="mut sm" style="margin-top:12px;text-align:center">Чем больше лака, тем плотнее день</p></div>`;
  }

  /* ---------- нажатия ---------- */
  const on = {
    back: () => close(),
    tab: t => { if (t === tab && t === 'day' && cur !== now.d) { cur = now.d; return go('day'); } if (t === 'sum') { month = now.d.slice(0, 7); bar = -1; } if (t !== tab) go(t); theme(); },
    goto: d => { if (layers.length) close(); cur = d; draw(cur !== now.d); },
    cal: () => { calM = cur.slice(0, 7); open(calHtml); paint(); },
    calm: n => { calM = D.addMonth(calM, +n); redo(); paint(); },
    new: () => form({}),
    slot: (d, p, q, e, el) => {
      const r = el.getBoundingClientRect(), t = Math.floor((+p + (e.clientY && e.detail !== 0 ? e.clientY - r.top : 0) / PX * 60) / 30) * 30;
      form({ d, t: Math.max(+p, Math.min(t, q - 30)), own: true });
    },
    visit: id => { if (Date.now() - dropped < 400) return; open(() => visitHtml(id), { live: true }); },
    dayoff: d => act(cap(D.near(d, now.d)) + ': выходной', () => { db.set.off[d] = true; }),
    dayon: d => act(cap(D.near(d, now.d)) + ': рабочий день', () => { if (db.set.days[D.wd(d)]) delete db.set.off[d]; else db.set.off[d] = Object.values(db.set.days).find(Boolean) || [600, 1140]; }),
    windows: () => open(winHtml), wlen: n => { win.len = +n; redo(); }, wn: n => { win.n = +n; redo(); }, wcopy: () => copy(winText()), wsend: () => share(winText()),
    remind: d => open(() => remindHtml(d), { live: true }),
    told: id => { const v = vis(id); if (!db.demo) { v.told = Date.now(); save(); } write(cli(v.c), C.text(db, 'remind', v, now.d)); draw(true); },
    // перенос и правка
    move: id => { more = 14; open(() => moveHtml(id)); }, more: () => { more += 14; redo(); },
    moveto: (id, d, t) => { const v = Object.assign({}, vis(id)); closeAll(); tab = 'day'; moveTo(v, d, +t); },
    edit: id => { const v = vis(id); form(Object.assign({}, v, { q: '', name: '', phone: '', title: v.title || '', price: v.price || '', s: [...v.s], touched: true, priced: true, wide: true })); },
    cancel: id => { const v = vis(id), c = cli(v.c), x = Object.assign({}, v); closeAll(); act(v.kind === 'b' ? 'Время свободно' : c.name + ': запись отменена', () => { if (v.kind === 'b') db.visits = db.visits.filter(z => z.id !== id); else vis(id).st = 'x'; }, v.kind === 'b' ? [] : [['Написать', () => write(c, C.text(db, 'cancel', x, now.d))]]); },
    noshow: id => { closeAll(); act((cli(vis(id).c) || {}).name + ': не пришла', () => { vis(id).st = 'no'; }); },
    back2: id => { act('Запись возвращена', () => { vis(id).st = ''; }); },
    again: (id, n) => {
      const v = vis(id); let d = D.add(v.d < now.d ? now.d : v.d, n * 7);
      for (let i = 0; i < 14 && !C.starts(db, d, v.len, now).length; i++) d = D.add(d, 1);
      const x = C.starts(db, d, v.len, now), t = x.length ? x.reduce((a, b) => Math.abs(b - v.t) < Math.abs(a - v.t) ? b : a) : v.t;
      closeAll();
      form({ d, t, own: true, c: v.c, s: v.s.filter(i => svc(i) && !svc(i).off), len: v.len, price: v.price || '', touched: true, wide: true });
    },
    tell: id => { const v = vis(id), c = cli(v.c) || {}, ahead = C.live(v) && !C.isDone(v, now); if (ahead && !db.demo) { v.told = Date.now(); save(); } if (ahead) write(c, C.text(db, 'remind', v, now.d)); else write(c, ''); draw(true); },
    call: id => call(cli(id)), hello: id => write(cli(id), ''), invite: id => write(cli(id), C.text(db, 'invite', cli(id), now.d)),
    // клиентки
    seg: s => { ppl.seg = s; ppl.q = ''; viewPpl(true); },
    client: id => { if (cli(id)) open(() => clientHtml(id), { live: true, full: true }); },
    book: id => { closeAll(); form({ c: id }); },
    newclient: () => { ce = { id: '', name: '', phone: '', note: '' }; open(cEditHtml); },
    cedit: id => { ce = Object.assign({}, cli(id)); open(cEditHtml); },
    cbook: () => { waiting.contact = x => { if (!x) return; ce.name = ce.name.trim() || x.name; ce.phone = x.phone; redo(); }; A.contact(); },
    csave: () => { $$('[data-ce]').forEach(e => { ce[e.dataset.ce] = e.value.trim(); }); if (!ce.name) { $('[data-ce=name]').focus(); return toast('Напишите имя'); } const x = ce; close(); act(x.id ? 'Сохранено' : x.name + ' добавлена', () => { if (x.id) Object.assign(cli(x.id), x); else db.clients.push(Object.assign(x, { id: C.id() })); }); },
    cdel: id => { const c = cli(id); closeAll(); act(c.name + ' удалена вместе с визитами', () => { db.clients = db.clients.filter(x => x.id !== id); db.visits = db.visits.filter(v => v.c !== id); }); },
    // итоги
    mon: n => { month = D.addMonth(month, +n); bar = -1; viewSum(true); }, bar: i => { bar = +i; const y = $('#mp .pane:nth-child(2) .scroll').scrollTop; const p = $('#mp .pane:nth-child(2) .scroll'); p.innerHTML = monthPane(month).replace('class="bars"', 'class="bars still"'); $$('.bars i', p).forEach(b => { b.style.animation = 'none'; }); p.scrollTop = y; buzz(0); },
    // настройки
    svc: id => { se = id ? Object.assign({}, svc(id)) : { id: '', name: '', min: 60, price: 0, color: db.services.length % 8 }; open(svcHtml); },
    slen: n => { keepSvc(); se.min = Math.max(15, Math.min(600, se.min + +n)); redo(); }, scol: i => { keepSvc(); se.color = +i; redo(); },
    ssave: () => { keepSvc(); if (!se.name) return toast('Напишите название'); const x = se; close(); act('Сохранено', () => { if (x.id) Object.assign(svc(x.id), x); else db.services.push(Object.assign(x, { id: C.id() })); }); },
    sdel: () => { const x = se; close(); act(x.name + ' убрана из списка', () => { svc(x.id).off = true; }); },
    wd: i => { const v = db.set.days[i]; db.set.days[i] = v ? null : Object.values(db.set.days).find(Boolean) || [600, 1140]; save(); draw(true); buzz(0); },
    remon: () => { db.set.remind.on = !db.set.remind.on; save(); draw(true); if (db.set.remind.on && A) A.askNotify(); },
    via: v => { db.set.via = v; save(); draw(true); }, weeks: n => { db.set.weeks = +n; save(); draw(true); }, theme: t => { db.set.theme = t; save(); theme(); draw(true); },
    tpl: () => open(tplHtml, { full: true, done: () => {} }),
    export: () => {
      const name = `Мастер ${now.d}.json`, t = JSON.stringify(db), ok = () => { db.set.copied = now.d; save(); draw(true); toast('Копия сохранена. В ней имена и номера, не пересылайте её чужим'); };
      if (A) { waiting.export = x => { if (x) ok(); }; A.export(name, t); } else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = name; a.click(); ok(); }
    },
    import: () => {
      const take = t => { if (t == null) return; const x = parse(t); if (!x) return toast('Это не копия «Мастера»'); act(`Восстановлено: ${num(x.clients.length, 'клиентка', 'клиентки', 'клиенток')}, ${num(x.visits.length, 'запись', 'записи', 'записей')}`, () => { x.set.start = true; db = x; }); theme(); };
      if (A) { waiting.import = take; A.import_(); } else { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => i.files[0] && i.files[0].text().then(take); i.click(); }
    },
    // первый запуск
    sday: i => { i = +i; st.days = st.days.includes(i) ? st.days.filter(x => x !== i) : st.days.concat(i); viewStart(true); },
    spre: i => { PRE[i].on = !PRE[i].on; viewStart(true); },
    begin: () => {
      if (st.b - st.a < 60) return toast('Конец дня должен быть хотя бы на час позже начала');
      if (!st.days.length) return toast('Отметьте хотя бы один рабочий день');
      for (let i = 0; i < 7; i++) db.set.days[i] = st.days.includes(i) ? [st.a, st.b] : null;
      db.services = PRE.filter(p => p.on).map((p, i) => ({ id: 's' + i, name: p.name, min: p.min, price: +p.price || 0, color: p.color }));
      db.set.start = true; tab = 'day'; cur = now.d; save(); draw(false); theme(); buzz(1);
    },
    demo: () => { db = DEMO(C, now.d); tab = 'day'; cur = now.d; shown = {}; save(); draw(false); theme(); },
    own: () => { db = C.blank(); tab = 'day'; cur = now.d; shown = {}; save(); draw(false); theme(); },
    // форма
    fwide: () => { f.wide = true; redo(); }, fkind: k => { f.kind = k; if (k === 'b') { f.len = 60; } else if (f.s.length) focusLen(); redo(); },
    fd: d => { f.d = d; firstFree(); near(); redo(); }, ft: t => { f.t = +t; f.own = true; redo(); }, fshift: n => { f.own = true; f.t = Math.max(0, Math.min(1425, f.t + +n)); redo(); },
    flen: n => { f.len = Math.max(15, Math.min(720, f.len + +n)); f.lenSet = true; redo(); },
    fc: id => { f.c = id; f.q = ''; pickLast(cli(id)); redo(); },
    fnew: () => { const q = f.q.trim(), n = /^[\d+() -]+$/.test(q); f.isNew = true; f.name = n ? '' : cap(q); f.phone = n ? q : ''; redo(); const e = $(n ? '#fname' : '#fphone'); if (n && e) e.focus(); },
    fclear: () => { f.c = ''; f.isNew = false; f.name = f.phone = f.q = ''; redo(); },
    fbook: () => { waiting.contact = x => { if (!x) return; const n = C.tel(x.phone), c = n && db.clients.find(z => C.tel(z.phone) === n); if (c) return on.fc(c.id); f.isNew = true; f.name = x.name; f.phone = x.phone; redo(); }; A.contact(); },
    fs: id => { f.s = f.s.includes(id) ? f.s.filter(x => x !== id) : f.s.concat(id); f.touched = true; const p = f.price; focusLen(); if (f.priced && f.id) f.price = p; near(); redo(); },
    fsave: () => saveForm()
  };
  const keepSvc = () => $$('[data-se]').forEach(e => { se[e.dataset.se] = e.dataset.se === 'price' ? +e.value.replace(/\D/g, '') || 0 : e.value.trim(); });
  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.tpl; if (k) { db.set.tpl[k] = e.target.value; save(); } });
  // Палец ушёл далеко: это был жест, а не нажатие
  let slid = 0, tx = 0, ty = 0, finger = false;
  document.addEventListener('touchcancel', () => { finger = false; }, { passive: true, capture: true });
  document.addEventListener('touchstart', e => { finger = true; tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true, capture: true });
  document.addEventListener('touchend', e => { finger = e.touches.length > 0; const t = e.changedTouches[0]; if (Math.hypot(t.clientX - tx, t.clientY - ty) > 24) slid = Date.now(); }, { passive: true, capture: true });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled || Date.now() - slid < 350) return;
    const i = b.dataset.a.indexOf(':'), k = i < 0 ? b.dataset.a : b.dataset.a.slice(0, i), a = i < 0 ? [] : b.dataset.a.slice(i + 1).split(':');
    if (b.closest('label') && b.closest('.ib')) e.preventDefault();
    if (/^(tab|new|slot|visit|fc|fs|ft|fd|flen|fshift|seg|wlen|wn)$/.test(k)) buzz(0);
    if (k !== 'back' && !/^(told|call|hello)$/.test(k)) hush();
    on[k](...a, e, b);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') window.BACK(); if (e.key === 'Enter' && e.target.matches('input:not([type=time]):not([type=date])')) { if (e.target.id === 'fq' && f.q.trim()) { const L = C.find(db, f.q); if (L.length === 1) return on.fc(L[0].id); if (!L.length) return on.fnew(); } e.target.blur(); } });

  /* ---------- время идёт ---------- */
  function tick() {
    if (finger) return;                             // не перерисовывать под пальцем
    const old = now;
    now = clock();
    if (old.d !== now.d) { if (cur === old.d) cur = now.d; save(); if (!layers.length) draw(true); } else if (old.t !== now.t && tab === 'day' && db.set.start && !layers.length && !drag && !$('.track.go')) draw(true);
  }
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  /** Открыть нужный экран: из уведомления или долгим нажатием на значок */
  window.OPEN = k => {
    if (!db.set.start) return;
    closeAll(); tab = 'day';
    if (k === 'remind') { const d = D.add(now.d, 1); cur = d; draw(false); if (C.ofDay(db, d).some(v => v.kind !== 'b')) on.remind(d); }
    else if (k === 'new') { cur = now.d; draw(false); form({}); }
    else if (k === 'tomorrow') { cur = D.add(now.d, 1); draw(false); }
  };

  if (A) window.INSETS(A.insets());
  theme();
  draw(false);
  if (A) { if (db.set.start) A.plan(JSON.stringify(C.plan(db, now))); const g = A.go(); if (g) window.OPEN(g); requestAnimationFrame(() => requestAnimationFrame(() => A.ready())); }
  if (fake) window.T = { get db() { return db; }, get f() { return f; }, set(x) { db = x; save(); draw(false); } };
})();
