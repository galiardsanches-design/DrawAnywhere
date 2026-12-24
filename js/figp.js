// Рисунки для физики: силы, схемы, линзы, графики, рычаги, волны.
// Как и в fig.js, fig.xxx({...}) возвращает метку @@n@@. Подпись «F_тр» или «F_{тр}» рисуется с индексом.
(function (G) {
  'use strict';
  const D = G.fig.draw, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), r = x => Math.round(x * 100) / 100;
  const nm = x => String(Math.round(x * 1000) / 1000).replace('.', M.sep()).replace('-', '−');
  const svg = (w, h, b, cap) => `<figure><svg viewBox="0 0 ${r(w)} ${r(h)}" style="max-width:${Math.round(w)}px" role="img" aria-label="${esc(cap || (G.L || String)('Рисунок к объяснению')).replace(/"/g, '&quot;')}">${b}</svg>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
  const idx = s => esc(s).replace(/_\{([^}]*)\}|_([^\s,=]+)/g, (_, a, b) => `<tspan dy="4" font-size="70%">${a || b}</tspan><tspan dy="-4">​</tspan>`);
  const len = s => { let n = 0; String(s).replace(/_\{([^}]*)\}|_([^\s,=]+)/g, (_, a, b) => { n += (a || b).length * .7; return ''; }).replace(/./g, () => n++); return n; };
  const T = (x, y, s, a = 'middle', c = 'lb') => s === undefined || s === '' ? '' : `<text x="${r(x)}" y="${r(y)}" text-anchor="${a}" class="${c}">${idx(s)}</text>`;
  const L = (x1, y1, x2, y2, c = 'ol') => `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" class="${c}"/>`;
  const COL = ['', 'k1', 'k2', 'k3', 'k0'];
  const head = (x, y, a, c, k = 10) => `<path class="h${c}" d="M${r(x)} ${r(y)}L${r(x - k * Math.cos(a - .42))} ${r(y - k * Math.sin(a - .42))}L${r(x - k * Math.cos(a + .42))} ${r(y - k * Math.sin(a + .42))}z"/>`;
  // Стрелка с подписью у конца. col: 1 синяя, 2 красная, 3 зелёная, 4 чёрная
  function vec(x1, y1, x2, y2, s, col = 2, dx, dy) {
    const a = Math.atan2(y2 - y1, x2 - x1), c = COL[col] || 'k2', W = len(s || '') * 8.4;
    let lx, ly, an = 'middle'; const cs = Math.cos(a), sn = Math.sin(a);
    if (Math.abs(cs) > .8) { lx = x2 - cs * Math.min(12, Math.hypot(x2 - x1, y2 - y1) / 2); ly = y2 - 10; } else { an = cs < -.2 ? 'end' : 'start'; lx = x2 + (cs < -.2 ? -9 : 9); ly = y2 + (sn > 0 ? -1 : 11); }
    return L(x1, y1, x2 - 7 * cs, y2 - 7 * sn, 'ar ' + c) + head(x2, y2, a, c) + T(lx + (dx || 0), ly + (dy || 0), s, an);
  }
  const hatch = (x1, y1, x2, y2, up) => { const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 11)), a = Math.atan2(y2 - y1, x2 - x1), k = up ? -1 : 1; let s = L(x1, y1, x2, y2); for (let i = 0; i < n; i++) { const x = x1 + (x2 - x1) * (i + .6) / n, y = y1 + (y2 - y1) * (i + .6) / n; s += L(x, y, x - 7 * Math.cos(a) - k * 7 * Math.sin(a), y - 7 * Math.sin(a) + k * 7 * Math.cos(a), 'ht'); } return s; };
  const spring = (x1, y1, x2, y2, n = 8) => { const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, e = Math.min(9, l * .12); let d = `M${r(x1)} ${r(y1)}L${r(x1 + ux * e)} ${r(y1 + uy * e)}`; for (let i = 0; i < n; i++) { const t = e + (l - 2 * e) * (i + .5) / n, s = i % 2 ? 7 : -7; d += `L${r(x1 + ux * t - uy * s)} ${r(y1 + uy * t + ux * s)}`; } return `<path class="ol th" d="${d}L${r(x2 - ux * e)} ${r(y2 - uy * e)}L${r(x2)} ${r(y2)}"/>`; };
  const arc = (x, y, R, a, b, s) => { const p = d => [x + R * Math.cos(d * Math.PI / 180), y - R * Math.sin(d * Math.PI / 180)], A = p(a), B = p(b), m = (a + b) / 2 * Math.PI / 180, q = R + 9 + len(s || '') * 3; return `<path class="ol th k2" d="M${r(A[0])} ${r(A[1])}A${R} ${R} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${r(B[0])} ${r(B[1])}"/>` + T(x + q * Math.cos(m), y - q * Math.sin(m) + 5, s, 'middle', 'lb rt'); };
  const dim = (x1, y1, x2, y2, s) => { const a = Math.atan2(y2 - y1, x2 - x1), v = Math.abs(Math.cos(a)) < .5; return L(x1, y1, x2, y2, 'dm') + head(x2, y2, a, 'k5', 7) + head(x1, y1, a + Math.PI, 'k5', 7) + T((x1 + x2) / 2 + (v ? 7 : 0), (y1 + y2) / 2 + (v ? 5 : -6), s, v ? 'start' : 'middle'); };

  // Свободная сцена. i: список фигур, координаты в пикселях, y вниз, ширина 330
  const IT = {
    l: (a, b, c, d, k) => L(a, b, c, d, k), v: vec, b: (x, y, w, h, s, c = 'bf') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="${c}"/>` + T(x + w / 2, y + h / 2 + 5, s), c: (x, y, R, c = 'bf', s = '') => `<circle cx="${x}" cy="${y}" r="${R}" class="${c}"/>` + T(x, y + 5, s),
    t: (x, y, s, a, c) => T(x, y, s, a, c), p: (d, c = 'ol') => `<path d="${d}" class="${c}"/>`, g: (x1, x2, y) => hatch(x1, y, x2, y), w: (x, y1, y2, left) => hatch(x, y1, x, y2, left ? 0 : 1), ceil: (x1, x2, y) => hatch(x1, y, x2, y, 1), s: spring, a: arc, d: dim,
    liq: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="area"/>` + L(x, y, x + w, y, 'wl'),
    cup: (x, y, w, h) => `<path class="ol" d="M${x} ${y}V${y + h}H${x + w}V${y}"/>`,
    car: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><path class="bf" d="M-30 -8V-18Q-29 -21 -24 -21H-16L-9 -31H9L18 -21H26Q30 -20 30 -15V-8Z"/><path class="be" d="M-11 -21L-6 -28H-1V-21ZM2 -21V-28H8L14 -21Z"/><circle cx="-17" cy="-7" r="6.5" class="tr"/><circle cx="17" cy="-7" r="6.5" class="tr"/></g>`,
    man: (x, y) => `<circle cx="${x}" cy="${y - 38}" r="6" class="bf"/><path class="ol" d="M${x} ${y - 32}V${y - 14}M${x} ${y - 14}l-7 14M${x} ${y - 14}l7 14M${x - 9} ${y - 20}L${x} ${y - 28}L${x + 9} ${y - 20}"/>`,
    ch: (x, y, z, s) => `<circle cx="${x}" cy="${y}" r="13" class="${z > 0 ? 'qp' : 'qm'}"/>` + L(x - 6, y, x + 6, y, 'qs') + (z > 0 ? L(x, y - 6, x, y + 6, 'qs') : '') + T(x, y + 30, s)
  };
  D.scene = o => svg(o.w || 330, o.h, o.i.map(([k, ...a]) => IT[k](...a)).join(''), o.cap);

  // Силы на теле: f: [[угол°, длина 1 = 62px, 'подпись', цвет]], ang — наклонная плоскость, ground, hang — нить сверху, ball
  D.forces = o => {
    const A = (o.ang || 0) * Math.PI / 180, f = o.f.map(q => [q[0] * Math.PI / 180, q[1] * 62, q[2], q[3]]); let x0 = -40, x1 = 40, y0 = -30, y1 = 30;
    f.forEach(([a, l, s]) => { const x = l * Math.cos(a), y = -l * Math.sin(a), w = len(s) * 8.6 + 14; x0 = Math.min(x0, x - (x < -5 || Math.abs(Math.cos(a)) > .8 ? w : 8)); x1 = Math.max(x1, x + (x > -5 ? w : 8)); y0 = Math.min(y0, y - 24); y1 = Math.max(y1, y + 16); });
    if (o.ang) { x0 = Math.min(x0, -110); x1 = Math.max(x1, 110); y1 = Math.max(y1, 24 + 118 * Math.tan(A)); y0 = Math.min(y0, -60 * Math.sin(A) - 30); }
    const W = Math.max(200, x1 - x0 + 16), cx = -x0 + 8 + (W - (x1 - x0 + 16)) / 2, cy = -y0 + 6, H = y1 - y0 + 16; let s = '';
    if (o.ang) { const X = -108, Xe = 104, k = Math.tan(A), Y = x => 20 / Math.cos(A) - x * k; const u = o.left ? -1 : 1; s += `<path class="bl" d="M${r(cx + u * X)} ${r(cy + Y(X))}L${r(cx + u * Xe)} ${r(cy + Y(Xe))}V${r(cy + Y(X))}Z"/>` + (o.left ? '' : arc(cx + X, cy + Y(X), 34, 0, o.ang, o.al || 'α')); }
    if (o.ground) s += hatch(cx - 74, cy + 20, cx + 74, cy + 20);
    s += o.ball ? `<circle cx="${r(cx)}" cy="${r(cy)}" r="20" class="bf"/>` : `<rect x="-28" y="-20" width="56" height="40" rx="2" class="bf" transform="translate(${r(cx)} ${r(cy)}) rotate(${-(o.ang || 0) * (o.left ? -1 : 1)})"/>`;
    f.forEach(([a, l, t, c]) => { const X = cx + l * Math.cos(a), Y = cy - l * Math.sin(a), h = Math.abs(Math.cos(a)) > .97; s += vec(cx, cy, X, Y, h ? '' : t, c || 2) + (h ? T(X + (Math.cos(a) > 0 ? 6 : -6), Y + 5, t, Math.cos(a) > 0 ? 'start' : 'end') : ''); });
    return svg(W, H, s + `<circle cx="${r(cx)}" cy="${r(cy)}" r="3" class="dt"/>`, o.cap);
  };

  // Электрическая схема. t: элементы подряд: ['R','R₁','2 Ом'], ['L','лампа'], ['A'], ['V'], ['K'] ключ, ['C','C₁'], ['I','L'] катушка, ['par',[ветвь],[ветвь]]; ['R',…,{v:1}] — с вольтметром
  D.circuit = o => {
    const wd = e => e[0] === 'par' ? Math.max(...e.slice(1).map(b => sum(b))) + 34 : e[0] === 'A' || e[0] === 'V' || e[0] === 'K' ? 56 : Math.max(74, len(e[1] || '') * 9 + 8, len(typeof e[2] === 'string' ? e[2] : '') * 8.6 + 8), sum = b => b.reduce((a, e) => a + wd(e), 0);
    const ht = e => e[0] === 'par' ? e.slice(1).reduce((a, b) => a + hb(b), 0) : (e.find(z => z && z.v) ? 104 : 62), hb = b => Math.max(74, ...b.map(ht));
    const M = (x, y, c) => `<circle cx="${r(x)}" cy="${y}" r="14" class="be"/>` + T(x, y + 5, c);
    const el = (e, x, y) => {
      const w = wd(e), c = x + w / 2, k = e[0], nmz = T(c, y - 20, e[1]) + (typeof e[2] === 'string' ? T(c, y + 27, e[2]) : ''); if (k === 'par') return par(e, x, y, w);
      const wire = g => L(x, y, c - g, y) + L(c + g, y, x + w, y); const o2 = e.find(z => z && z.v);
      let s = k === 'R' ? wire(22) + `<rect x="${r(c - 22)}" y="${y - 9}" width="44" height="18" class="be"/>` + nmz : k === 'L' ? wire(13) + `<circle cx="${r(c)}" cy="${y}" r="13" class="be"/>` + L(c - 9, y - 9, c + 9, y + 9) + L(c - 9, y + 9, c + 9, y - 9) + nmz : k === 'A' || k === 'V' ? wire(14) + M(c, y, k) : k === 'K' ? wire(12) + `<circle cx="${r(c - 12)}" cy="${y}" r="2.6" class="dt"/><circle cx="${r(c + 12)}" cy="${y}" r="2.6" class="dt"/>` + L(c - 12, y, c + 10, y - 13) : k === 'C' ? wire(5) + L(c - 5, y - 13, c - 5, y + 13) + L(c + 5, y - 13, c + 5, y + 13) + nmz : k === 'I' ? wire(24) + `<path class="ol" d="M${r(c - 24)} ${y}${'a6 6 0 0 1 12 0'.repeat(4)}"/>` + nmz : k === 'E' ? wire(5) + L(c - 5, y - 13, c - 5, y + 13) + L(c + 5, y - 7, c + 5, y + 7, 'ol b4') + nmz : L(x, y, x + w, y);
      if (o2) s += `<path class="ol" d="M${r(x + 6)} ${y}V${y + 58}H${r(c - 14)}M${r(c + 14)} ${y + 58}H${r(x + w - 6)}V${y}"/>` + M(c, y + 58, 'V') + T(c + 20, y + 80, o2.v === 1 ? '' : o2.v, 'start');
      return s;
    };
    const row = (b, x, y, w) => { const g = (w - sum(b)) / 2; let s = g > .5 ? L(x, y, x + g, y) + L(x + w - g, y, x + w, y) : '', q = x + g; b.forEach(e => { s += el(e, q, y); q += wd(e); }); return s; };
    const par = (e, x, y, w) => { const bs = e.slice(1), hs = bs.map(hb), H = hs.reduce((a, b) => a + b, 0); let yy = y - (H - hs[0]) / 2, s = L(x, y, x + 9, y) + L(x + w - 9, y, x + w, y), ys = []; bs.forEach((b, i) => { ys.push(yy); s += row(b, x + 9, yy, w - 18); yy += (hs[i] + (hs[i + 1] || 0)) / 2; }); s += L(x + 9, Math.min(ys[0], y), x + 9, Math.max(ys[ys.length - 1], y)) + L(x + w - 9, Math.min(ys[0], y), x + w - 9, Math.max(ys[ys.length - 1], y)); return s + `<circle cx="${r(x + 9)}" cy="${r(y)}" r="3.2" class="dt"/><circle cx="${r(x + w - 9)}" cy="${r(y)}" r="3.2" class="dt"/>`; };
    // половина высоты вверх и вниз от главного провода
    const up = Math.max(...o.t.map(e => e[0] === 'par' ? (e.slice(1).map(hb).reduce((a, b) => a + b, 0) - hb(e[1])) / 2 + 31 : 31)), dn = Math.max(...o.t.map(e => { if (e[0] !== 'par') return ht(e) - 31; const h = e.slice(1).map(hb), S = h.reduce((a, b) => a + b, 0); return S - (S - h[0]) / 2 - 31 + (h[h.length - 1] > 62 ? 10 : 0); })) + 8;
    const w = Math.max(sum(o.t), 170), m = 14, W = w + 2 * m, y = up + 4, yb = y + dn + 26, c = W / 2;
    let s = row(o.t, m, y, w);
    if (o.src === null) return svg(W, y + dn, s + `<circle cx="${m}" cy="${y}" r="3.5" class="po"/><circle cx="${r(W - m)}" cy="${y}" r="3.5" class="po"/>`, o.cap);
    s += `<path class="ol" d="M${m} ${y}V${r(yb)}H${r(c - 5)}M${r(c + 5)} ${r(yb)}H${r(W - m)}V${y}"/>` + L(c - 5, yb - 14, c - 5, yb + 14) + L(c + 5, yb - 7, c + 5, yb + 7, 'ol b4') + T(c - 16, yb - 6, '+', 'end') + T(c + 16, yb - 6, '−', 'start') + T(c, yb + 31, o.src);
    return svg(W, yb + 38, s, o.cap);
  };

  // Тонкая линза: F, d, h (высота предмета), div — рассеивающая
  D.lens = o => {
    const F = o.div ? -o.F : o.F, d = o.d, h = o.h || o.F * .55, f = Math.abs(d - F) < 1e-9 ? Infinity : d * F / (d - F), g = Number.isFinite(f) ? -f / d : 0, hi = h * g;
    const xl = Math.max(d, o.F * 1.3, f < 0 ? -f : 0) * 1.12, xr = Math.max(o.F * 1.5, f > 0 && Number.isFinite(f) ? f * 1.12 : o.F * 1.7), k = 302 / (xl + xr), yy = Math.max(Math.abs(h), Math.abs(hi), o.F * .45) * 1.12, ky = Math.min(k, 84 / yy), cx = 14 + xl * k, cy = 14 + yy * ky, H = 2 * yy * ky + 40, X = x => cx + x * k, Y = y => cy - y * ky;
    let s = L(8, cy, 322, cy, 'ax'); const Q = yy * ky;
    s += L(cx, cy - Q, cx, cy + Q, 'ol k1') + (o.div ? `<path class="ol k1" d="M${r(cx - 7)} ${r(cy - Q - 6)}L${r(cx)} ${r(cy - Q)}L${r(cx + 7)} ${r(cy - Q - 6)}M${r(cx - 7)} ${r(cy + Q + 6)}L${r(cx)} ${r(cy + Q)}L${r(cx + 7)} ${r(cy + Q + 6)}"/>` : head(cx, cy - Q - 4, -Math.PI / 2, 'k1') + head(cx, cy + Q + 4, Math.PI / 2, 'k1'));
    [[-o.F, 'F'], [o.F, 'F'], ...(d >= 1.6 * o.F ? [[-2 * o.F, '2F']] : []), ...(f >= 1.6 * o.F && Number.isFinite(f) ? [[2 * o.F, '2F']] : [])].forEach(([x, t]) => { if (X(x) > 6 && X(x) < 324) s += `<circle cx="${r(X(x))}" cy="${r(cy)}" r="3" class="dt"/>` + T(X(x), cy + 17, t, 'middle', 'tkb'); });
    const ray = (x1, y1, x2, y2, c = 'ry') => L(X(x1), Y(y1), X(x2), Y(y2), c), ext = (m, b) => [xr, m * xr + b];
    const clip = 'l' + Math.random().toString(36).slice(2, 8); let q = '';
    q += ray(-d, h, 0, h); { const m = -h / F, e = ext(m, h); q += ray(0, h, e[0], e[1]); if (f < 0) q += ray(0, h, f, hi, 'ry da'); }
    { const m = -h / d, e = ext(m, 0); q += ray(-d, h, e[0], e[1]); if (f < 0) q += ray(-d, h, f, hi, 'ry da'); }
    s += `<clipPath id="${clip}"><rect x="4" y="2" width="322" height="${r(H - 4)}"/></clipPath><g clip-path="url(#${clip})">${q}</g>` + vec(X(-d), cy, X(-d), Y(h), o.la || '', 1) + (Number.isFinite(f) ? (f < 0 ? L(X(f), cy, X(f), Y(hi) + 6, 'ar k2 da') + head(X(f), Y(hi), -Math.PI / 2, 'k2') : vec(X(f), cy, X(f), Y(hi), '', 2)) : '');
    return svg(330, H, s, o.cap);
  };
  // Плоское зеркало
  D.mirror = o => { const s = hatch(165, 12, 165, 150, 1), eye = [60, 128]; const O = [70, 60], I = [260, 60], m = [165, 60 + (128 - 60) * (260 - 165) / (260 - 60)]; return svg(330, 166, s + vec(O[0], 100, O[0], 48, '', 1) + T(O[0], 40, (G.L || String)('предмет')) + L(I[0], 100, I[0], 56, 'ar k2 da') + head(I[0], 48, -Math.PI / 2, 'k2') + T(I[0], 40, (G.L || String)('изображение')) + L(O[0], 48, m[0], m[1], 'ry') + L(m[0], m[1], eye[0], eye[1], 'ry') + L(m[0], m[1], I[0], 48, 'ry da') + `<circle cx="${eye[0]}" cy="${eye[1]}" r="6" class="bf"/>` + T(eye[0], 152, (G.L || String)('глаз')) + dim(74, 112, 161, 112, 'd') + dim(169, 112, 256, 112, 'd'), o.cap); };
  // Отражение и преломление: a — угол падения, b — преломления (null — полного отражения нет/не рисуем), rf — отражённый луч
  D.refr = o => { const c = [165, 100], P = (d, R, dn) => [c[0] + R * Math.sin(d * Math.PI / 180), c[1] + (dn ? R : -R) * Math.cos(d * Math.PI / 180)], i = P(-o.a, 92); let s = `<rect x="10" y="100" width="310" height="${o.b === undefined && o.rf ? 14 : 92}" class="area"/>` + L(10, 100, 320, 100) + L(165, 8, 165, o.b === undefined && o.rf ? 100 : 192, 'ds') + T(18, 90, o.top || '', 'start', 'tkb') + T(18, 184, o.bot || '', 'start', 'tkb'); const ar = (p, q, cl) => L(p[0], p[1], q[0], q[1], cl) + head((p[0] + q[0] * 1.2) / 2.2, (p[1] + q[1] * 1.2) / 2.2, Math.atan2(q[1] - p[1], q[0] - p[0]), 'k2'); s += ar(i, c, 'ry') + arc(c[0], c[1], 36, 90, 90 + o.a, o.la || 'α'); if (o.rf) { s += ar(c, P(o.a, 92), 'ry') + arc(c[0], c[1], 36, 90, 90 - o.a, o.lr || 'β'); } if (o.b !== undefined && o.b !== null) s += ar(c, P(o.b, 92, 1), 'ry') + arc(c[0], c[1], 36, 270, 270 + o.b, o.lb || 'γ'); return svg(330, o.b === undefined && o.rf ? 120 : 198, s, o.cap); };
  // Рычаг: l1,l2 — плечи (числа), a,b — подписи плеч, F1,F2 — подписи сил, k1,k2 — длины стрелок
  D.lever = o => { const k = 270 / (o.l1 + o.l2), x0 = 30, xo = x0 + o.l1 * k, x1 = xo + o.l2 * k, y = 50; return svg(330, 158, `<rect x="${x0 - 4}" y="${y - 4}" width="278" height="8" class="bf"/><path class="bf" d="M${r(xo)} ${y + 4}l-13 26h26z"/>` + hatch(xo - 26, y + 30, xo + 26, y + 30) + dim(x0, y - 18, xo, y - 18, o.a) + dim(xo, y - 18, x1, y - 18, o.b) + vec(x0, y, x0, y + 34 + 40 * (o.k1 || 1), o.F1, 2) + vec(x1, y, x1, y + 34 + 40 * (o.k2 || 1), o.F2, 1, -18 - len(o.F2 || '') * 8, 0), o.cap); };
  // Гидравлический пресс
  D.press = o => svg(330, 170, `<path class="area" d="M50 62V150H290V82H180V128H90V62Z"/><path class="ol" d="M50 34V150H290V34M90 34V128H180V34"/>` + `<rect x="51" y="54" width="38" height="10" class="bf"/><rect x="181" y="74" width="108" height="10" class="bf"/>` + vec(70, 8, 70, 52, o.F1 || 'F_1', 2, 4, -20) + vec(235, 74, 235, 20, o.F2 || 'F_2', 1) + T(70, 98, o.S1 || 'S_1') + T(235, 116, o.S2 || 'S_2'), o.cap);
  // Уровни энергии: e: [[n, 'подпись', высота 0…1]], tr: [[из, в, 'подпись']]
  D.levels = o => { const Y = v => 172 - 150 * v, E = {}; let s = ''; o.e.forEach(([n, t, h]) => { E[n] = Y(h); s += L(52, Y(h), 236, Y(h)) + T(44, Y(h) + 5, 'n=' + n, 'end', 'tkb') + T(244, Y(h) + 5, t, 'start', 'tkb'); }); (o.tr || []).forEach(([a, b, t], i) => { const x = 86 + i * (o.sp || 58); s += vec(x, E[a], x, E[b], '', E[b] > E[a] ? 2 : 1) + T(x + 7, (E[a] + E[b]) / 2 + 5, t, 'start'); }); return svg(330, 186, s, o.cap); };
  // Волна или колебание: n периодов, A и lam — подписи, xn, yn — оси
  D.wave = o => { const n = o.n || 2, x0 = 34, w = 262, y = 88, A = 46, ph = o.cos ? Math.PI / 2 : 0, k = w / n; let d = ''; for (let i = 0; i <= 160; i++) d += (i ? 'L' : 'M') + r(x0 + w * i / 160) + ' ' + r(y - A * Math.sin(2 * Math.PI * n * i / 160 + ph)); const top = o.cos ? 0 : .25; return svg(330, 172, L(x0, y, 318, y, 'ax') + head(322, y, 0, 'k5', 8) + L(x0, 158, x0, 14, 'ax') + head(x0, 10, -Math.PI / 2, 'k5', 8) + T(316, y + 18, o.xn || 'x', 'end', 'an') + T(x0 + 8, 18, o.yn || 'y', 'start', 'an') + `<path d="${d}" class="cv c1"/>` + (o.lam ? dim(x0 + k * top, y - A - 9, x0 + k * (top + 1), y - A - 9, o.lam) : '') + (o.A ? dim(x0 + k * (top + 1), y, x0 + k * (top + 1), y - A, o.A) : '') + (o.p || []).map(q => `<circle cx="${r(x0 + q[0] * k)}" cy="${r(y - q[1] * A)}" r="4.5" class="pt"/>` + T(x0 + q[0] * k + (q[3] || 8), y - q[1] * A + (q[4] || -8), q[2], 'start')).join(''), o.cap); };
  // График: x:[от,до], y:[от,до], xn, yn — оси с единицами, l:[{p:[[x,y]…], c:1|2|3, da:1 пунктир, ar:1 стрелка по ходу, t:'подпись'}], f:[функции], p:[[x,y,'A',dx,dy]], fill:[[x,y]…], v/h пунктир, dx, dy шаг сетки, tx:0/ty:0 без чисел
  D.gr = o => {
    const [x0, x1] = o.x, [y0, y1] = o.y, stp = q => { const a = q / 6, p = 10 ** Math.floor(Math.log10(a)); return [1, 2, 5, 10].map(z => z * p).find(z => z >= a * .999); }, dx = o.dx || stp(x1 - x0), dy = o.dy || stp(y1 - y0), sc = v => Math.abs(v) >= 1e5 || v && Math.abs(v) < 1e-3 ? v.toExponential(0).replace('e+', '·10^').replace('e', '·10^') : nm(v);
    const lw = o.ty === 0 ? 0 : Math.max(...[y0, y1].map(v => sc(Math.trunc(v / dy) * dy).length)) * 7, ml = 16 + lw, W = 330, H = o.h || 214, mt = 26, mb = 34, mr = 18, X = x => ml + (x - x0) / (x1 - x0) * (W - ml - mr), Y = y => H - mb - (y - y0) / (y1 - y0) * (H - mt - mb), ax = Math.max(y0, Math.min(y1, 0)), ay = Math.max(x0, Math.min(x1, 0)); let s = '';
    for (let i = Math.ceil(x0 / dx - 1e-9); i * dx <= x1 + 1e-9; i++) { const x = i * dx; s += L(X(x), Y(y0), X(x), Y(y1), 'gr'); if (o.tx !== 0 && (i || x0 < 0 === false)) s += T(X(x), Y(ax) + 15, nm(x), 'middle', 'tk'); }
    for (let i = Math.ceil(y0 / dy - 1e-9); i * dy <= y1 + 1e-9; i++) { const y = i * dy; s += L(X(x0), Y(y), X(x1), Y(y), 'gr'); if (o.ty !== 0 && i) s += T(X(ay) - 5, Y(y) + 4, sc(y), 'end', 'tk'); }
    if (o.fill) s += `<polygon class="area" points="${o.fill.map(q => r(X(q[0])) + ',' + r(Y(q[1]))).join(' ')}"/>`;
    s += L(X(x0), Y(ax), X(x1) + 8, Y(ax), 'ax') + head(X(x1) + 13, Y(ax), 0, 'k5', 8) + L(X(ay), Y(y0), X(ay), Y(y1) - 8, 'ax') + head(X(ay), Y(y1) - 13, -Math.PI / 2, 'k5', 8) + T(W - 4, Y(ax) + (ax > y0 ? -8 : 30), o.xn || 'x', 'end', 'an') + T(X(ay) + 9, 13, o.yn || 'y', 'start', 'an');
    (o.v || []).forEach(v => { s += L(X(v), Y(y0), X(v), Y(y1), 'ds'); }); (o.hl || []).forEach(v => { s += L(X(x0), Y(v), X(x1), Y(v), 'ds'); });
    (o.f || []).forEach((f, j) => { let d = '', on = 0; for (let i = 0; i <= 200; i++) { const x = x0 + (x1 - x0) * i / 200, y = f(x); if (!Number.isFinite(y) || y < y0 - 1e-9 || y > y1 * 1.0001) { on = 0; continue; } d += (on ? 'L' : 'M') + r(X(x)) + ' ' + r(Y(y)); on = 1; } s += `<path d="${d}" class="cv c${j % 3 + 1}"/>`; });
    (o.l || []).forEach((q, j) => { const c = q.c || j % 3 + 1, P = q.p.map(z => [X(z[0]), Y(z[1])]); s += `<path d="${P.map((z, i) => (i ? 'L' : 'M') + r(z[0]) + ' ' + r(z[1])).join('')}" class="cv c${c}${q.da ? ' das' : ''}"/>`; if (q.ar) for (let i = 1; i < P.length; i++) { const a = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); if (Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) > 14) s += head((P[i][0] + P[i - 1][0]) / 2 + 5 * Math.cos(a), (P[i][1] + P[i - 1][1]) / 2 + 5 * Math.sin(a), a, 'k' + c, 11); } if (q.t) { const e = P[P.length - 1]; s += T(e[0] + (q.dx === undefined ? -4 : q.dx), e[1] + (q.dy === undefined ? -8 : q.dy), q.t, 'end'); } });
    (o.p || []).forEach(p => { s += `<circle cx="${r(X(p[0]))}" cy="${r(Y(p[1]))}" r="4.5" class="pt"/>` + T(X(p[0]) + (p[3] === undefined ? 8 : p[3]), Y(p[1]) + (p[4] === undefined ? -8 : p[4]), p[2], (p[3] || 0) < 0 ? 'end' : 'start'); });
    return svg(W, H, s, o.cap);
  };
  // Рисунки из текста (переносятся на узком экране): для ИИ, защиты и фреймов
  const I = s => G.md ? G.md.inline(String(s)) : esc(s), cap = o => o.cap ? `<figcaption>${esc(o.cap)}</figcaption>` : '';
  // Цепочка: s: ['шаг', {t:'шаг', k:'bad'|'ok'|'me'}], ret:'подпись возврата к началу'
  D.flow = o => `<figure class="fl"><ol>${o.s.map(x => { const q = typeof x === 'string' ? { t: x } : x; return `<li class="${q.k || ''}">${I(q.t)}</li>`; }).join('')}</ol>${o.ret ? `<p class="ret">↻ ${I(o.ret)}</p>` : ''}${cap(o)}</figure>`;
  // Разговор: a, b — кто говорит слева и справа, m: [['a'|'b'|'n', 'реплика']], n — пояснение посередине
  D.chat = o => `<figure class="ch">${o.m.map(([w, t]) => w === 'n' ? `<p class="cn">${I(t)}</p>` : `<div class="c${w}"><small>${esc(o[w])}</small><p>${I(t)}</p></div>`).join('')}${cap(o)}</figure>`;
  // Плохо и хорошо рядом: bad, ok — текст или {c:'код'}; tb, to — заголовки
  D.vs = o => { const c = x => x && x.c ? `<pre>${esc(x.c)}</pre>` : `<p>${I(x)}</p>`; return `<figure class="vs"><div class="bad"><b>${esc(o.tb || (G.L || String)('Плохо'))}</b>${c(o.bad)}</div><div class="good"><b>${esc(o.to || (G.L || String)('Хорошо'))}</b>${c(o.ok)}</div>${cap(o)}</figure>`; };
  // Лента событий: r: [['когда', 'что случилось']]
  D.time = o => `<figure class="tl"><ol>${o.r.map(([d, t]) => `<li><b>${esc(d)}</b><span>${I(t)}</span></li>`).join('')}</ol>${cap(o)}</figure>`;
  // Кто с чем связан: c — центр, n: [['название', 'пояснение']]
  D.hub = o => `<figure class="hb"><p class="hc">${I(o.c)}</p><ul>${o.n.map(([a, b]) => `<li><b>${esc(a)}</b>${b ? `<span>${I(b)}</span>` : ''}</li>`).join('')}</ul>${cap(o)}</figure>`;
  G.fig.bind();
})(typeof window !== 'undefined' ? window : globalThis);
