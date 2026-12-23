// Прогресс. Всегда хранится в этом браузере; на странице claude.ai ещё и в личном хранилище,
// чтобы телефон и компьютер видели одно и то же.
(function (G) {
  'use strict';
  const KEY = 'math-1-11', DAY = 864e5, blank = () => ({ v: 1, t: {}, cur: null, test: null, start: 0 });
  let S = blank(), doc = null, ready = false, timer = 0, busy = false, again = false, onsync = () => { };
  const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / DAY); };
  const ok = x => x && typeof x === 'object' && x.t && typeof x.t === 'object';
  function read() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (ok(x)) S = { ...blank(), ...x }; } catch (e) { } }
  function local() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  // Объединение двух копий: по каждой теме берём более свежую запись
  function merge(a, b) {
    if (!ok(b)) return a; const r = { ...a, t: { ...a.t } };
    const clr = Math.max(a.clr || 0, b.clr || 0);
    for (const k in b.t) if (!r.t[k] || (b.t[k].ts || 0) > (r.t[k].ts || 0)) r.t[k] = b.t[k];
    if (clr) { r.clr = clr; for (const k in r.t) if ((r.t[k].ts || 0) < clr) delete r.t[k]; }
    if (b.test && (!a.test || b.test.ts > a.test.ts) && !(b.test.ts < clr)) { r.test = b.test; r.start = b.start; }
    if (r.test && r.test.ts < clr) { r.test = null; r.start = 0; }
    if (b.x || a.x) { r.x = { ...a.x }; for (const k in b.x) if (!r.x[k] || b.x[k].test.ts > r.x[k].test.ts) r.x[k] = b.x[k]; for (const k in r.x) if (r.x[k].test.ts < clr) delete r.x[k]; }
    return r;
  }
  async function push() {
    if (!doc || !ready) return; if (busy) { again = true; return; } busy = true;
    try { const { cur, sub, ...x } = S; await doc.set(JSON.parse(JSON.stringify(x))); } catch (e) { } busy = false; if (again) { again = false; push(); }
  }
  function save() { local(); clearTimeout(timer); timer = setTimeout(push, 1200); }
  async function cloud() {
    try {
      if (!G.claude || !G.claude.use) return;
      const [db, user] = await Promise.all([G.claude.use('db'), G.claude.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const d = db.doc('data/users/' + id + '/progress'), s = await d.get();
      if (s.metadata && s.metadata.fromCache) return;
      doc = d; ready = true; if (s.exists) { S = merge(S, JSON.parse(JSON.stringify(s.data()))); local(); onsync(); } push();
    } catch (e) { }
  }
  const GAP = [0, 3, 7, 21, 60];
  const P = {
    get s() { return S; }, today, save, read, cloud, set onsync(f) { onsync = f; },
    topic: id => S.t[id] || {},
    status: id => (S.t[id] || {}).st || 'new',                      // new, go (начата), done (освоена), known (по проверке)
    put(id, o) { S.t[id] = { ...S.t[id], ...o, ts: Date.now() }; save(); },
    seen(id, ref) { const x = S.t[id] || {}, a = (x.seen || []).filter(z => z !== ref); a.push(ref); P.put(id, { seen: a.slice(-24), st: x.st || 'go' }); },
    // итог занятия по теме: доля решённых
    result(id, part) { const x = P.topic(id), pass = part >= .8, lv = pass ? Math.max(1, x.lv || 1) : 1; P.put(id, { best: Math.max(x.best || 0, part), last: part, st: pass || x.st === 'done' ? 'done' : 'go', lv, due: pass || x.st === 'done' ? today() + (pass ? GAP[lv] : 1) : undefined }); return pass; },
    review(id, good) { const x = P.topic(id), lv = good ? Math.min(4, (x.lv || 1) + 1) : 1; P.put(id, { lv, due: today() + (good ? GAP[lv] : 1) }); },
    due: () => G.TOPICS.filter(t => { const x = S.t[t.id]; return x && x.st === 'done' && x.due <= today(); }),
    cur(c) { S.cur = c; local(); },
    // проверка и точка старта: у математики как раньше, у остальных направлений в S.x
    test(sub, r, start) { const t = { ...r, ts: Date.now() }; if (sub === 'm') { S.test = t; S.start = start; } else S.x = { ...S.x, [sub]: { test: t, start } }; save(); },
    tested: sub => sub === 'm' ? S.test : S.x && S.x[sub] ? S.x[sub].test : null,
    start: sub => (sub === 'm' ? S.start : S.x && S.x[sub] ? S.x[sub].start : 0) || 0,
    set sub(v) { if (S.sub !== v) { S.sub = v; local(); } }, get sub() { return S.sub; },
    reset() { S = { ...blank(), clr: Date.now() }; save(); },
    out: () => btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, t: S.t, test: S.test, start: S.start, x: S.x })))),
    in(code) { const x = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!ok(x)) throw Error('Код не подходит'); for (const k in x.t) if (!G.BY[k]) delete x.t[k]; S = merge(S, x); save(); }
  };
  G.P = P;
})(window);
