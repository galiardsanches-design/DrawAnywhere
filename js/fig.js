// Рисунки: графики, числовая прямая, геометрия, полоски дробей, таблицы.
// fig.xxx({...}) возвращает метку @@n@@, а рисуется всё при показе темы.
(function (G) {
  'use strict';
  const L = []; const put = (k, o) => { L.push([k, o]); return `\n\n@@${L.length - 1}@@\n\n`; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const n2 = x => Math.round(x * 100) / 100;
  const nm = x => String(Math.round(x * 1000) / 1000).replace('.', M.sep()).replace('-', '−');
  const svg = (w, h, b, cap) => `<figure><svg viewBox="0 0 ${n2(w)} ${n2(h)}" style="max-width:${Math.round(w)}px" role="img" aria-label="${esc(cap || (G.L || String)('Рисунок к объяснению'))}">${b}</svg>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
  const txt = (x, y, s, c = '', a = 'middle') => `<text x="${n2(x)}" y="${n2(y)}" text-anchor="${a}" class="${c}">${esc(s)}</text>`;
  const line = (a, b, c = '') => `<line x1="${n2(a[0])}" y1="${n2(a[1])}" x2="${n2(b[0])}" y2="${n2(b[1])}" class="${c}"/>`;
  const COL = ['c1', 'c2', 'c3'];

  const DRAW = {
    // f:[функции], x:[от,до], y:[от,до], p:[[x,y,'A']], v:[x…] пунктир, h:[y…], fill:[f1,f2|0,a,b], pi, lab:['y=…']
    plot(o) {
      const [x0, x1] = o.x, [y0, y1] = o.y, m = y1 >= 100 && x0 >= 0 ? 32 : y1 >= 20 && x0 >= 0 ? 22 : 18, W = 330, k = o.sq === false ? 0 : 1;
      const sx = (W - 2 * m) / (x1 - x0), H = Math.min(380, Math.max(170, k ? (y1 - y0) * sx + 2 * m : 240)), sy = (H - 2 * m) / (y1 - y0);
      const X = x => m + (x - x0) * sx, Y = y => H - m - (y - y0) * sy;
      const stp = r => { const a = r / 9; const p = 10 ** Math.floor(Math.log10(a)); return [1, 2, 5, 10].map(z => z * p).find(z => z >= a); };
      const dx = o.dx || (o.pi ? Math.PI / 2 : Math.max(1, stp(x1 - x0))), dy = o.dy || Math.max(o.pi ? 1 : .5, stp(y1 - y0));
      let g = '', t = '';
      for (let i = Math.ceil(x0 / dx - 1e-9); i * dx <= x1 + 1e-9; i++) { const x = i * dx; g += line([X(x), Y(y0)], [X(x), Y(y1)], 'gr'); if (i) t += txt(X(x), Y(Math.max(y0, Math.min(y1, 0))) + 13, o.pi ? piS(i) : nm(x), 'tk'); }
      for (let i = Math.ceil(y0 / dy - 1e-9); i * dy <= y1 + 1e-9; i++) { const y = i * dy; g += line([X(x0), Y(y)], [X(x1), Y(y)], 'gr'); if (i) t += txt(X(Math.max(x0, Math.min(x1, 0))) - 5, Y(y) + 4, nm(y), 'tk', 'end'); }
      if (y0 <= 0 && y1 >= 0) g += line([X(x0), Y(0)], [X(x1) + 8, Y(0)], 'ax') + `<path class="axh" d="M${X(x1) + 12} ${Y(0)}l-8 -3.5v7z"/>` + txt(X(x1) + 8, Y(0) - 7, o.xn || 'x', 'an');
      if (x0 <= 0 && x1 >= 0) g += line([X(0), Y(y0)], [X(0), Y(y1) - 8], 'ax') + `<path class="axh" d="M${X(0)} ${Y(y1) - 12}l-3.5 8h7z"/>` + txt(X(0) + 11, Y(y1) - 3, o.yn || 'y', 'an');
      let c = '';
      if (o.fill) { const [f1, f2, a, b] = o.fill, q = []; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; q.push([X(x), Y(f1(x))]); } for (let i = 80; i >= 0; i--) { const x = a + (b - a) * i / 80; q.push([X(x), Y(f2 ? f2(x) : 0)]); } c += `<polygon class="area" points="${q.map(z => z.map(n2).join()).join(' ')}"/>`; }
      (o.v || []).forEach(v => { c += line([X(v), Y(y0)], [X(v), Y(y1)], 'ds'); }); (o.h || []).forEach(v => { c += line([X(x0), Y(v)], [X(x1), Y(v)], 'ds'); });
      (o.f || []).forEach((f, j) => {
        let d = '', on = 0, pv = null; const N = 480;
        for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, y = f(x); const bad = !Number.isFinite(y) || y < y0 - (y1 - y0) * .6 || y > y1 + (y1 - y0) * .6 || pv !== null && Math.abs(y - pv) > (y1 - y0) * .8; if (bad) { on = 0; pv = Number.isFinite(y) ? y : null; if (!(pv !== null && !(y < y0 - (y1 - y0) * .6 || y > y1 + (y1 - y0) * .6))) continue; } d += (on ? 'L' : 'M') + n2(X(x)) + ' ' + n2(Y(y)); on = 1; pv = y; }
        c += `<path d="${d}" class="cv ${COL[j % 3]}"/>`;
      });
      (o.s || []).forEach(s => { c += line([X(s[0]), Y(s[1])], [X(s[2]), Y(s[3])], s[4] || 'cv c2'); });
      (o.p || []).forEach(p => { const e = p[3] || [8, -8]; c += `<circle cx="${n2(X(p[0]))}" cy="${n2(Y(p[1]))}" r="4.5" class="${p[4] ? 'po' : 'pt'}"/>` + (p[2] ? txt(X(p[0]) + e[0], Y(p[1]) + e[1], p[2], 'lb', e[0] < 0 ? 'end' : 'start') : ''); });
      (o.lab || []).forEach(l => { c += txt(X(l[0]), Y(l[1]), l[2], 'lb ' + (l[3] || ''), 'start'); });
      const id = 'k' + Math.random().toString(36).slice(2, 8);
      return svg(W, H, `<clipPath id="${id}"><rect x="${m - 14}" y="${m - 14}" width="${W - 2 * m + 28}" height="${H - 2 * m + 28}"/></clipPath>${g}<g clip-path="url(#${id})">${c}</g>${t}`, o.cap);
    },
    // Числовая прямая: x:[от,до], p:[[x,'A',выколота]], seg:[[a,b,a входит,b входит]], step, signs:[[x,'+']]
    line(o) {
      const [a, b] = o.x, W = 330, m = 22, y = o.arc ? 62 : 40, X = x => m + (x - a) / (b - a) * (W - 2 * m), st = o.step || 1; let s = line([4, y], [W - 8, y], 'ax') + `<path class="axh" d="M${W - 2} ${y}l-9 -4v8z"/>`;
      if (!o.bare) for (let i = Math.ceil(a / st - 1e-9); i * st <= b + 1e-9; i++) s += line([X(i * st), y - 4], [X(i * st), y + 4], 'ax') + txt(X(i * st), y + 19, nm(i * st), 'tk');
      (o.seg || []).forEach(q => { const p = q[0] <= -99 ? 4 : X(q[0]), r = q[1] >= 99 ? W - 10 : X(q[1]); s += `<line x1="${p}" x2="${r}" y1="${y}" y2="${y}" class="sg"/>`; if (q[0] > -99) s += `<circle cx="${p}" cy="${y}" r="5.5" class="${q[2] ? 'pt' : 'po'}"/>`; if (q[1] < 99) s += `<circle cx="${r}" cy="${y}" r="5.5" class="${q[3] ? 'pt' : 'po'}"/>`; });
      (o.arc || []).forEach(q => { const p = X(q[0]), r = X(q[1]), h = Math.min(42, 14 + Math.abs(r - p) * .22); s += `<path d="M${n2(p)} ${y - 5}Q${n2((p + r) / 2)} ${y - 5 - h * 1.5} ${n2(r)} ${y - 5}" class="cv c2 arr"/>` + txt((p + r) / 2, y - 10 - h * .75, q[2] || '', 'lb'); });
      (o.p || []).forEach(q => { s += `<circle cx="${n2(X(q[0]))}" cy="${y}" r="5.5" class="${q[2] ? 'po' : 'pt'}"/>` + txt(X(q[0]), o.bare ? y + 20 : y - 12, q[1] || '', 'lb'); });
      (o.signs || []).forEach(q => { s += txt(X(q[0]), y - 13, q[1], 'big ' + (q[2] || '')); });
      return svg(W, y + 30, s, o.cap);
    },
    // Геометрия: p:{A:[x,y]} (y вверх), s:['AB'], d:['AC'] пунктир, r:['AB'] красным, c:[['O',r]], ar:[['A','B','C','α']] дуга в B,
    // q:['ABC'] прямой угол в B, f:['ABC'] заливка, l:{AB:'5'} подпись стороны, t:[[x,y,'текст']], hide:['O'], tick:[['AB',1]], e:[[cx,cy,rx,ry,'d'?]], vec:['AB']
    geo(o) {
      const P = o.p, xs = [], ys = []; for (const k in P) { xs.push(P[k][0]); ys.push(P[k][1]); }
      (o.c || []).forEach(c => { const [x, y] = P[c[0]]; xs.push(x - c[1], x + c[1]); ys.push(y - c[1], y + c[1]); }); (o.e || []).forEach(e => { xs.push(e[0] - e[2], e[0] + e[2]); ys.push(e[1] - e[3], e[1] + e[3]); }); (o.t || []).forEach(t => { xs.push(t[0]); ys.push(t[1]); });
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = o.m || 30, sw = o.w || 290, k = Math.min((sw - 2 * m) / (x1 - x0 || 1), (o.h || 230) / (y1 - y0 || 1)), W = (x1 - x0) * k + 2 * m, H = (y1 - y0) * k + 2 * m;
      const Q = a => [m + (a[0] - x0) * k, H - m - (a[1] - y0) * k], pt = c => Q(P[c]), sp = s => s.match(/[A-ZА-Я][₁₂₃'′]*|[a-z]\d?/g);
      const cx = Object.keys(P).filter(z => !(o.hide || []).includes(z)), c0 = [m + (xs.reduce((a, b) => a + b) / xs.length - x0) * k, H - m - (ys.reduce((a, b) => a + b) / ys.length - y0) * k];
      let s = '';
      (o.f || []).forEach(f => { s += `<polygon class="area" points="${sp(f).map(z => pt(z).map(n2).join()).join(' ')}"/>`; });
      (o.c || []).forEach(c => { const q = pt(c[0]); s += `<circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="${n2(c[1] * k)}" class="ol${c[2] ? ' area' : ''}"/>`; });
      (o.e || []).forEach(e => { const q = Q(e); const rx = n2(e[2] * k), ry = n2(e[3] * k); if (e[4] === 'd') s += `<path d="M${n2(q[0] - rx)} ${n2(q[1])}a${rx} ${ry} 0 0 1 ${2 * rx} 0" class="ol da"/><path d="M${n2(q[0] - rx)} ${n2(q[1])}a${rx} ${ry} 0 0 0 ${2 * rx} 0" class="ol"/>`; else s += `<ellipse cx="${n2(q[0])}" cy="${n2(q[1])}" rx="${rx}" ry="${ry}" class="ol"/>`; });
      const sgm = (a, c) => (a || []).forEach(z => { const [A, B] = sp(z); s += line(pt(A), pt(B), c); });
      sgm(o.s, 'ol'); sgm(o.d, 'ol da'); sgm(o.r, 'ol rd');
      (o.vec || []).forEach(z => { const [A, B] = sp(z).map(pt), a = Math.atan2(B[1] - A[1], B[0] - A[0]); s += line(A, [B[0] - 7 * Math.cos(a), B[1] - 7 * Math.sin(a)], 'ol rd') + `<path class="rh" d="M${n2(B[0])} ${n2(B[1])}L${n2(B[0] - 11 * Math.cos(a - .4))} ${n2(B[1] - 11 * Math.sin(a - .4))}L${n2(B[0] - 11 * Math.cos(a + .4))} ${n2(B[1] - 11 * Math.sin(a + .4))}z"/>`; });
      (o.tick || []).forEach(([z, c]) => { const [A, B] = sp(z).map(pt), a = Math.atan2(B[1] - A[1], B[0] - A[0]); for (let i = 0; i < c; i++) { const e = (i - (c - 1) / 2) * 5, x = (A[0] + B[0]) / 2 + e * Math.cos(a), y = (A[1] + B[1]) / 2 + e * Math.sin(a); s += line([x - 6 * Math.sin(a), y + 6 * Math.cos(a)], [x + 6 * Math.sin(a), y - 6 * Math.cos(a)], 'ol'); } });
      (o.q || []).forEach(z => { const [A, B, C] = sp(z).map(pt), u = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l * 11, (q[1] - p[1]) / l * 11]; }, a = u(B, A), c = u(B, C); s += `<path class="ol th" d="M${n2(B[0] + a[0])} ${n2(B[1] + a[1])}L${n2(B[0] + a[0] + c[0])} ${n2(B[1] + a[1] + c[1])}L${n2(B[0] + c[0])} ${n2(B[1] + c[1])}"/>`; });
      (o.ar || []).forEach(([a, b, c, t, rr]) => { const B = pt(b), u = Math.atan2(pt(a)[1] - B[1], pt(a)[0] - B[0]), v = Math.atan2(pt(c)[1] - B[1], pt(c)[0] - B[0]); let d = v - u; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI; const r = rr || 22; s += `<path class="ol rd th" d="M${n2(B[0] + r * Math.cos(u))} ${n2(B[1] + r * Math.sin(u))}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${n2(B[0] + r * Math.cos(v))} ${n2(B[1] + r * Math.sin(v))}"/>`; if (t) s += txt(B[0] + (r + 13) * Math.cos(u + d / 2), B[1] + (r + 13) * Math.sin(u + d / 2) + 5, t, 'lb rt'); });
      for (const z in o.l || {}) { const [A, B] = sp(z).map(pt); let nx = B[1] - A[1], ny = A[0] - B[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; if ((mx - c0[0]) * nx + (my - c0[1]) * ny < 0) { nx = -nx; ny = -ny; } const w = 12 + Math.abs(nx) * String(o.l[z]).length * 3.6; s += txt(mx + nx * w, my + ny * w + 5, o.l[z], 'lb'); }
      cx.forEach(z => { const a = pt(z); let dx = a[0] - c0[0], dy = a[1] - c0[1]; const l = Math.hypot(dx, dy); if (l < 3) { dx = -9; dy = 12; } else { dx = dx / l * 14; dy = dy / l * 14; } const e = (o.off || {})[z]; if (e) [dx, dy] = e; s += `<circle cx="${n2(a[0])}" cy="${n2(a[1])}" r="2.6" class="dt"/>` + txt(a[0] + dx, a[1] + dy + 5, z, 'vx'); });
      (o.t || []).forEach(t => { const q = Q(t); s += txt(q[0], q[1] + 5, t[2], 'lb ' + (t[3] || '')); });
      return svg(W, H, s, o.cap);
    },
    // Полоски дробей: rows:[[закрашено, всего, 'подпись']]
    bars(o) {
      const W = 330, h = 32, bw = 316 - Math.max(...o.rows.map(q => (q[2] || '9/99').replace(/%/g, '%%').length)) * 9.2; let s = '';
      o.rows.forEach(([a, b, t], j) => { const y = 6 + j * (h + 12); for (let i = 0; i < b; i++) s += `<rect x="${n2(4 + i * bw / b)}" y="${y}" width="${n2(bw / b)}" height="${h}" class="${i < a ? 'bf' : 'be'}"/>`; s += txt(bw + 14, y + 21, t || `${a}/${b}`, 'lb', 'start'); });
      return svg(W, o.rows.length * (h + 12) + 4, s, o.cap);
    },
    // Модель задачи отрезками: rows:[['Асан',3,'3 части']], w — ширины
    model(o) {
      const W = 330, mx = Math.max(...o.rows.map(r => r.slice(1).filter(Array.isArray).reduce((a, q) => a + q[0], 0))), k = 232 / mx; let s = '';
      o.rows.forEach((r, j) => { const y = 8 + j * 46; let x = 88; s += txt(0, y + 22, r[0], 'tkb', 'start'); r.slice(1).forEach(q => { s += `<rect x="${n2(x)}" y="${y}" width="${n2(q[0] * k)}" height="34" class="${q[2] ? 'bf' : 'be'}"/>` + txt(x + q[0] * k / 2, y + 22, q[1], q[2] ? 'lb inv' : 'lb'); x += q[0] * k; }); });
      return svg(W, o.rows.length * 46 + 6, s, o.cap);
    },
    // Прямоугольник из клеток: a×b, hl — выделить столбцы
    grid(o) {
      const k = Math.min(30, 260 / o.a); let s = ''; for (let i = 0; i < o.a; i++) for (let j = 0; j < o.b; j++) s += `<rect x="${n2(20 + i * k)}" y="${n2(6 + j * k)}" width="${n2(k)}" height="${n2(k)}" class="${o.hl && (i < o.hl[0]) && (o.hl[1] === undefined || j < o.hl[1]) ? 'bf' : 'be'}"/>`;
      return svg(o.a * k + 70, o.b * k + 34, s + txt(20 + o.a * k / 2, o.b * k + 25, o.la || o.a, 'lb') + txt(28 + o.a * k, 11 + o.b * k / 2, o.lb || o.b, 'lb', 'start'), o.cap);
    },
    // Прямоугольник, разбитый на области (площадная модель): cols:[[ширина,'a']], rows:[[высота,'b']], in:[['a²','ab'],…]
    area(o) {
      const X = o.cols.reduce((a, c) => a + c[0], 0), Yh = o.rows.reduce((a, c) => a + c[0], 0), k = Math.min(230 / X, 190 / Yh); let s = '', y = 26;
      o.rows.forEach((r, j) => { let x = 44; o.cols.forEach((c, i) => { if (!j) s += txt(x + c[0] * k / 2, 17, c[1], 'lb'); s += `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(c[0] * k)}" height="${n2(r[0] * k)}" class="${(i + j) % 2 ? 'be' : 'bl'}"/>` + txt(x + c[0] * k / 2, y + r[0] * k / 2 + 5, o.in[j][i], 'lb'); x += c[0] * k; }); s += txt(36, y + r[0] * k / 2 + 5, r[1], 'lb', 'end'); y += r[0] * k; });
      return svg(X * k + 56, y + 8, s, o.cap);
    },
    // Единичная окружность: a:[[угол°,'подпись']], proj: угол° для показа sin и cos
    circle(o) {
      const c = 150, r = 100, P = (d, q = r) => [c + q * Math.cos(d * Math.PI / 180), c - q * Math.sin(d * Math.PI / 180)];
      let s = line([14, c], [286, c], 'ax') + line([c, 286], [c, 14], 'ax') + `<path class="axh" d="M292 ${c}l-9 -4v8z"/><path class="axh" d="M${c} 8l-4 9h8z"/><circle cx="${c}" cy="${c}" r="${r}" class="ol"/>` + txt(284, c - 8, 'cos', 'an') + txt(c + 16, 18, 'sin', 'an') + txt(c + r + 8, c + 16, '1', 'tk') + txt(c + 9, c - r - 5, '1', 'tk') + txt(c - r - 11, c + 16, '−1', 'tk') + txt(c + 11, c + r + 15, '−1', 'tk');
      if (o.arc) { const [a, b] = o.arc, q = 0; let d = ''; for (let i = 0; i <= 60; i++) { const z = P(a + (b - a) * i / 60); d += (i ? 'L' : 'M') + z.map(n2).join(' '); } s += `<path d="${d}" class="sg nf"/>`; }
      if (o.proj !== undefined) { const p = P(o.proj); s += line([c, c], p, 'ol rd') + line([c, c], [p[0], c], 'sg') + line([p[0], c], p, 'cv c2') + `<circle cx="${n2(p[0])}" cy="${n2(p[1])}" r="5" class="pt"/>` + txt((c + p[0]) / 2, c + 18, 'cos α', 'lb') + txt(p[0] + 8, (c + p[1]) / 2 + 5, 'sin α', 'lb rt', 'start') + txt(c + 26 * Math.cos(o.proj * Math.PI / 360) + 6, c - 26 * Math.sin(o.proj * Math.PI / 360) + 4, 'α', 'lb rt'); }
      (o.a || []).forEach(([d, t]) => { const p = P(d), q = P(d, r + 22); s += (o.ray ? line([c, c], p, 'ol th') : '') + `<circle cx="${n2(p[0])}" cy="${n2(p[1])}" r="4.5" class="pt"/>` + txt(q[0], q[1] + 5, t, 'lb'); });
      (o.hl || []).forEach(v => { s += line([20, c - v * r], [280, c - v * r], 'ds'); }); (o.vl || []).forEach(v => { s += line([c + v * r, 20], [c + v * r, 280], 'ds'); });
      return svg(300, 296, s, o.cap);
    },
    // Таблица: h — шапка, r — строки (можно $…$)
    table(o) { const c = (x, t) => `<${t}>${G.md ? G.md.inline(String(x)) : esc(x)}</${t}>`; return `<div class="scroll"><table>${o.h ? `<thead><tr>${o.h.map(x => c(x, 'th')).join('')}</tr></thead>` : ''}<tbody>${o.r.map(r => `<tr>${r.map((x, i) => c(x, o.side && !i ? 'th' : 'td')).join('')}</tr>`).join('')}</tbody></table></div>`; },
    // Блок кода: строка или {t:'подпись', c:'код'}
    code(o) { return `<figure class="cb">${o.t ? `<figcaption>${esc(o.t)}</figcaption>` : ''}<pre>${esc(typeof o === 'string' ? o : o.c)}</pre></figure>`; },
    // Запись в столбик
    col(o) { return `<pre class="col">${esc(o)}</pre>`; }
  };
  const piS = i => { if (i % 2 === 0) { const k = i / 2; return (k === 1 ? '' : k === -1 ? '−' : nm(k)) + 'π'; } return (i === 1 ? '' : i === -1 ? '−' : nm(i)) + 'π/2'; };
  const fig = { draw: DRAW, bind() { for (const k in DRAW) fig[k] = o => put(k, o); } }; fig.bind();
  fig.render = i => DRAW[L[i][0]](L[i][1]); fig.list = L; G.fig = fig;
})(typeof window !== 'undefined' ? window : globalThis);
