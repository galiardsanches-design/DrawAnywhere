// Обложки направлений: сцены 400×400, нарисованные кодом. Свет всегда сверху слева.
// art(id) → <svg>. Главный предмет в верхних двух третях, внизу место под текст.
(function (G) {
  'use strict';
  let U = 0;
  const f1 = x => +x.toFixed(1);
  function make(draw) {
    const defs = [], key = 'a' + (++U) + '_'; let k = 0;
    const stops = s => s.map((c, i) => { const [col, op] = [].concat(c); return `<stop offset="${s.length > 1 ? Math.round(i / (s.length - 1) * 100) : 0}%" stop-color="${col}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`; }).join('');
    const lin = (x1, y1, x2, y2, ...s) => { const id = key + k++; defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`); return `url(#${id})`; };
    const rad = (x, y, r, ...s) => { const id = key + k++; defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${stops(s)}</radialGradient>`); return `url(#${id})`; };
    const clip = d => { const id = key + k++; defs.push(`<clipPath id="${id}">${d}</clipPath>`); return `clip-path="url(#${id})"`; };
    const p = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`;
    const line = (d, col, w, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
    const c = (x, y, r, fill, z = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" ${z}/>`;
    const e = (x, y, rx, ry, fill, z = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}" ${z}/>`;
    const r = (x, y, w, h, q, fill, z = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${q}" fill="${fill}" ${z}/>`;
    // Шар: свет, цвет, тень, отражённый край и блик
    const ball = (x, y, q, a, b, d) => c(x, y, q, rad(x - q * .35, y - q * .4, q * 1.5, a, b, d)) + e(x - q * .36, y - q * .46, q * .26, q * .15, '#fff', `opacity=".75" transform="rotate(-35 ${f1(x - q * .36)} ${f1(y - q * .46)})"`);
    const bg = (a, b, gx = 120, gy = 60, glow = '#fff', op = .2) => r(0, 0, 400, 400, 0, lin(0, 0, 120, 400, a, b)) + r(0, 0, 400, 400, 0, rad(gx, gy, 300, [glow, op], [glow, 0]));
    const stars = (n, seed, op = .8) => { let s = seed, o = ''; const q = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) o += c(q() * 400, q() * 300, .6 + q() * 1.5, '#fff', `opacity="${(op * (.3 + .7 * q())).toFixed(2)}"`); return o; };
    const body = draw({ lin, rad, clip, p, line, c, e, r, ball, bg, stars });
    return `<defs>${defs.join('')}</defs>${body}`;
  }
  const ell = (cx, cy, rx, ry, rot, a0, a1) => { // дуга эллипса точками, угол в градусах
    const w = rot * Math.PI / 180; let d = ''; for (let i = 0; i <= 40; i++) { const t = (a0 + (a1 - a0) * i / 40) * Math.PI / 180, x = rx * Math.cos(t), y = ry * Math.sin(t); d += (i ? 'L' : 'M') + f1(cx + x * Math.cos(w) - y * Math.sin(w)) + ' ' + f1(cy + x * Math.sin(w) + y * Math.cos(w)); } return d;
  };
  const at = (cx, cy, rx, ry, rot, a) => { const w = rot * Math.PI / 180, t = a * Math.PI / 180, x = rx * Math.cos(t), y = ry * Math.sin(t); return [cx + x * Math.cos(w) - y * Math.sin(w), cy + x * Math.sin(w) + y * Math.cos(w)]; };
  const gear = (cx, cy, R, n, h, turn = 0) => { let d = ''; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI + turn, w = Math.PI / n; [[a - w * .62, R], [a - w * .4, R + h], [a + w * .4, R + h], [a + w * .62, R]].forEach(([t, q], j) => { d += (i || j ? 'L' : 'M') + f1(cx + q * Math.cos(t)) + ' ' + f1(cy + q * Math.sin(t)); }); } return d + 'Z'; };

  const S = {
    // Физика: атом
    f(o) {
      const { lin, rad, c, line, ball, bg } = o, X = 205, Y = 172, R = [[-24], [36], [96]]; let s = bg('#12808c', '#052a33', 210, 150, '#7ff0ee', .34);
      s += c(X, Y, 150, rad(X, Y, 150, ['#9ff6f0', .26], ['#9ff6f0', 0]));
      const ring = (q, a0, a1, w, op) => line(ell(X, Y, 172, 56, q, a0, a1), lin(X - 150, Y - 120, X + 150, Y + 130, '#e9fffb', '#4fd0cf'), w, `opacity="${op}"`);
      R.forEach(([q]) => { s += ring(q, 180, 360, 5, .42); });
      const B = [[-20, -14, 0], [18, -20, 1], [2, -34, 0], [-30, 10, 1], [28, 6, 0], [-6, 26, 0], [20, 26, 1], [-2, -4, 1]];
      B.forEach(([x, y, k]) => { s += ball(X + x, Y + y, 24, k ? '#fff6e6' : '#ffb39c', k ? '#ffd9a6' : '#ff5f4c', k ? '#c9793b' : '#8f1524'); });
      R.forEach(([q]) => { s += ring(q, 0, 180, 7, 1); });
      [[0, 28], [1, 150], [2, 62]].forEach(([i, a]) => { const [x, y] = at(X, Y, 172, 56, R[i][0], a); s += c(x, y, 26, rad(x, y, 26, ['#fff', .55], ['#fff', 0])) + ball(x, y, 12, '#ffffff', '#c9fffb', '#3fb7bd'); });
      return s;
    },
    // Математика: натюрморт из тел и парабола
    m(o) {
      const { lin, rad, p, c, e, line, ball, bg, r } = o; let s = bg('#2f62ff', '#0c1c78', 110, 70, '#9cc0ff', .4);
      for (let i = 0; i < 9; i++) s += line(`M${200 + (i - 4) * 34} 262L${200 + (i - 4) * 110} 400`, '#fff', 1.2, 'opacity=".16"');
      [262, 276, 298, 332, 380].forEach(y => { s += line(`M0 ${y}H400`, '#fff', 1.2, 'opacity=".16"'); });
      let d = ''; for (let i = 0; i <= 60; i++) { const x = -1.5 + 3 * i / 60; d += (i ? 'L' : 'M') + f1(212 + x * 118) + ' ' + f1(240 - x * x * 96); }
      if (!o.solo) s += line(d, '#0a1660', 9, 'opacity=".35" transform="translate(5 7)"') + line(d, lin(40, 40, 380, 240, '#ffffff', '#8fb4ff'), 8);
      // конус
      s += e(118, 278, 74, 15, '#071250', 'opacity=".45"') + p('M112 108L170 262C160 276 64 276 52 262Z', lin(52, 200, 172, 220, '#ffffff', '#dfe8ff', '#7f9bea')) + p('M112 108L170 262C158 272 136 274 126 274Z', '#4a68cf', 'opacity=".38"');
      // куб
      s += e(292, 292, 74, 16, '#071250', 'opacity=".45"') + p('M232 206L288 190L350 208L292 228Z', lin(232, 190, 350, 228, '#ffe9a6', '#ffcf4a')) + p('M232 206L292 228V296L232 270Z', lin(232, 206, 292, 296, '#ffbf2e', '#f09a12')) + p('M292 228L350 208V274L292 296Z', lin(292, 220, 350, 290, '#d97a08', '#a84f04'));
      s += e(204, 302, 42, 9, '#071250', 'opacity=".5"') + ball(204, 262, 40, '#ffc3b5', '#ff5a4d', '#9a1230');
      return s;
    },
    // Космос: планета с кольцом
    k(o) {
      const { lin, rad, clip, p, c, e, line, ball, bg, stars } = o, X = 214, Y = 170, Q = 98; let s = bg('#33247a', '#090619', 330, 40, '#ff8f6b', .3) + stars(70, 77);
      const ring = (a0, a1, op) => [[186, 46, 16, '#ffe3b8', '#c98a52'], [160, 38, 8, '#f3b77c', '#8e5638'], [212, 54, 5, '#fff0d6', '#b98a68']].map(([rx, ry, w, a, b]) => line(ell(X, Y, rx, ry, -18, a0, a1), lin(X - 190, Y, X + 190, Y, a, b), w, `opacity="${op}" style="stroke-linecap:butt"`)).join('');
      s += ring(180, 360, .75);
      const cl = clip(`<circle cx="${X}" cy="${Y}" r="${Q}"/>`);
      s += c(X, Y, Q, rad(X - 40, Y - 48, 175, '#ffe0b0', '#ff9a5c', '#d0453f', '#5a1440')) + `<g ${cl}>` + [[-58, 13, .28], [-26, 9, .2], [4, 20, .24], [42, 11, .2], [66, 16, .26]].map(([y, h, op], i) => `<ellipse cx="${X}" cy="${Y + y}" rx="${Q + 14}" ry="${h}" fill="${i % 2 ? '#fff1cf' : '#a92f3c'}" opacity="${op}" transform="rotate(-18 ${X} ${Y})"/>`).join('') + e(X + 32, Y + 30, 26, 11, '#fff3da', `opacity=".5" transform="rotate(-18 ${X} ${Y})"`) + c(X + 46, Y + 52, Q * 1.06, rad(X - 24, Y - 28, 175, ['#0a0524', 0], ['#0a0524', .1], ['#0a0524', .8])) + '</g>';
      s += ring(0, 180, 1);
      s += ball(72, 74, 25, '#ffffff', '#c9c8ea', '#50497f') + c(64, 80, 4.5, '#8d88bb', 'opacity=".5"') + c(80, 68, 3, '#8d88bb', 'opacity=".5"') + ball(338, 292, 10, '#d8fbff', '#5fc4e8', '#134a7a');
      return s;
    },
    // Химия: колба
    c(o) {
      const { lin, rad, clip, p, c, e, line, ball, bg, r } = o; let s = bg('#14967a', '#04302a', 120, 60, '#b7ffe6', .34);
      const F = 'M172 44H238V132L318 262C330 284 316 306 290 306H120C94 306 80 284 92 262L172 132Z', cl = clip(`<path d="${F}"/>`);
      s += e(205, 312, 130, 16, '#021d19', 'opacity=".5"') + p(F, lin(90, 60, 320, 300, ['#ffffff', .34], ['#ffffff', .1]));
      s += `<g ${cl}>` + r(60, 196, 300, 130, 0, lin(0, 196, 0, 306, '#ffb23e', '#ff6a3c', '#c92f4a')) + p('M60 206C110 184 150 222 205 204C258 188 300 220 350 200V190H60Z', '#0b5a4a', 'opacity=".0"') + e(205, 197, 98, 13, '#ffd884') + e(205, 197, 98, 13, lin(110, 190, 300, 204, ['#fff', .6], ['#fff', 0])) + p('M232 132L318 262C330 284 316 306 290 306H250C290 290 280 250 222 150Z', '#6a0f33', 'opacity=".28"') + '</g>';
      [[150, 268, 13], [196, 240, 8], [236, 274, 17], [262, 236, 7], [178, 288, 6], [214, 180, 9], [198, 150, 6], [212, 116, 8], [204, 82, 5]].forEach(([x, y, q]) => { s += c(x, y, q, lin(x - q, y - q, x + q, y + q, ['#fff', .75], ['#fff', .12])) + c(x - q * .3, y - q * .35, q * .24, '#fff'); });
      s += line(F, lin(90, 50, 320, 300, '#ffffff', '#9ff0d8'), 6) + r(160, 30, 90, 20, 10, lin(160, 30, 250, 50, '#ffffff', '#a8eedb')) + line('M186 62V136L122 242', '#fff', 7, 'opacity=".6"');
      s += line('M320 74L352 92M352 92L352 128M352 128L320 146M320 146L288 128M288 128V92M288 92L320 74', '#d6fff2', 5, 'opacity=".9"') + [[320, 74], [352, 92], [352, 128], [320, 146], [288, 128], [288, 92]].map(([x, y], i) => ball(x, y, 11, '#fff', i % 3 ? '#8ff0d2' : '#ff9a6b', i % 3 ? '#0d6d58' : '#a52a2a')).join('');
      return s;
    },
    // Живое: спираль ДНК
    b(o) {
      const { lin, p, c, line, ball, bg, e } = o; let s = bg('#2fa04a', '#062a18', 110, 70, '#d9ffb0', .36);
      s += p('M-20 330C60 250 90 330 150 300C230 260 260 330 420 250V420H-20Z', '#0b4a26', 'opacity=".55"');
      const N = 46, T = i => i / N, P = (i, ph) => { const t = T(i), a = t * Math.PI * 3.1 + ph; return [205 + Math.sin(a) * 82 + (t - .5) * 90, -10 + t * 345, Math.cos(a)]; };
      const parts = [];
      for (let i = 0; i <= N; i += 2) { const A = P(i, .4), B = P(i, .4 + Math.PI), M = [(A[0] + B[0]) / 2, A[1]]; parts.push([Math.min(A[2], B[2]) - .2, line(`M${f1(A[0])} ${f1(A[1])}L${f1(M[0])} ${f1(M[1])}`, i % 4 ? '#ffd05e' : '#ff7a5c', 7) + line(`M${f1(M[0])} ${f1(M[1])}L${f1(B[0])} ${f1(B[1])}`, i % 4 ? '#8ff0b5' : '#e9fff0', 7)]); }
      [.4, .4 + Math.PI].forEach((ph, j) => { for (let i = 0; i <= N; i++) { const [x, y, z] = P(i, ph), q = 13 + z * 5; parts.push([z, ball(x, y, q, '#ffffff', z > 0 ? (j ? '#dcffe0' : '#fff3cf') : (j ? '#7fcf92' : '#cdbb78'), z > 0 ? (j ? '#2f9e55' : '#d08a2e') : '#0f5a30')]); } });
      return s + parts.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
    },
    // Земля: горы и закат
    g(o) {
      const { lin, rad, p, c, r, line } = o; let s = r(0, 0, 400, 400, 0, lin(0, 0, 0, 300, '#f7b267', '#f4845f', '#c8504b'));
      s += c(270, 128, 150, rad(270, 128, 150, ['#fff3c4', .75], ['#fff3c4', 0])) + c(270, 128, 46, lin(240, 84, 300, 172, '#fffbe6', '#ffd77a'));
      s += p('M0 210L46 172L88 200L142 140L190 188L230 164L292 206L340 160L400 204V400H0Z', '#e07a5f', 'opacity=".8"');
      s += p('M-10 280L70 176L104 214L166 92L236 208L262 184L330 262L410 210V400H-10Z', lin(60, 90, 300, 330, '#a14a3c', '#6b2b31')) + p('M166 92L236 208L262 184L330 262L410 210V400H210L186 250L204 200Z', '#4a1c28', 'opacity=".45"');
      s += p('M166 92L200 148L184 160L170 146L156 166L140 148Z', '#fff4e2') + p('M166 92L200 148L184 160L172 130Z', '#e3b7a4') + p('M70 176L88 196L74 202L62 196L54 198Z', '#fbe3cd');
      s += p('M-10 318L60 262L120 300L196 236L268 296L330 258L410 306V400H-10Z', lin(0, 240, 0, 400, '#5a2430', '#2c1019')) + p('M-10 360C60 326 140 352 210 336C290 318 340 346 410 330V400H-10Z', '#200a12');
      [[52, 322, 1], [70, 330, .8], [330, 318, 1.1], [352, 326, .85], [306, 330, .7]].forEach(([x, y, k]) => { s += p(`M${x} ${y - 46 * k}L${x + 13 * k} ${y - 16 * k}H${x + 7 * k}L${x + 17 * k} ${y + 8 * k}H${x - 17 * k}L${x - 7 * k} ${y - 16 * k}H${x - 13 * k}Z`, '#17060d'); });
      return s + line('M60 66q9 -9 18 0q9 -9 18 0M118 96q6 -6 12 0q6 -6 12 0', '#5a2430', 3.4);
    },
    // Техника: шестерни
    t(o) {
      const { lin, rad, p, c, line, bg, e } = o; let s = bg('#56789c', '#101d2c', 90, 50, '#dceeff', .36);
      const G1 = (x, y, R, n, h, a, b, d, turn) => p(gear(x + 7, y + 11, R, n, h, turn), '#060d16', 'opacity=".45"') + p(gear(x, y, R, n, h, turn), lin(x - R, y - R, x + R, y + R, a, b, d)) + c(x, y, R * .8, lin(x + R * .7, y + R * .7, x - R * .7, y - R * .7, a, b, d)) + c(x, y, R * .72, lin(x - R * .7, y - R * .7, x + R * .7, y + R * .7, a, b, d));
      const holes = (x, y, R, n, q, col, t0 = 0) => [...Array(n)].map((_, i) => { const a = i / n * 2 * Math.PI + t0, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; return c(X, Y, q, col) + line(ell(X, Y, q, q, 0, 20, 120), '#fff', 2, 'opacity=".5"'); }).join('');
      s += G1(306, 78, 62, 14, 15, '#8ba7c4', '#54708f', '#26394f', .1) + holes(306, 78, 30, 5, 8, '#1a2a3c') + c(306, 78, 11, '#16232f');
      s += G1(160, 178, 104, 18, 21, '#ffffff', '#b9cadb', '#5f7891', .06) + holes(160, 178, 54, 6, 17, '#24384d', .3) + c(160, 178, 24, lin(140, 156, 180, 200, '#eef5fb', '#6d859c')) + c(160, 178, 12, '#17263a');
      s += G1(310, 246, 58, 12, 17, '#ffc6a8', '#ff6a4a', '#a3222f', .2) + c(310, 246, 22, '#6e1020') + c(310, 246, 22, lin(292, 226, 330, 268, ['#ffb79c', .0], ['#ffb79c', .6])) + c(310, 246, 10, '#2c0a14');
      return s;
    },
    // Программирование: окна с кодом
    p(o) {
      const { lin, p, c, r, line, bg } = o; let s = bg('#4a5bd0', '#0f1440', 320, 40, '#b8c4ff', .34);
      const win = (x, y, w, h, a, b, rows, z) => `<g ${z}>` + r(x + 8, y + 14, w, h, 18, '#050822', 'opacity=".4"') + r(x, y, w, h, 18, lin(x, y, x + w, y + h, a, b)) + p(`M${x} ${y + 34}V${y + 18}a18 18 0 0 1 18 -18H${x + w - 18}a18 18 0 0 1 18 18V${y + 34}Z`, '#fff', 'opacity=".1"') + ['#ff6b5e', '#ffc95c', '#6fe3a5'].map((q, i) => c(x + 20 + i * 16, y + 17, 5, q)).join('') + rows.map((L, i) => { let X = x + 18 + L[0]; return L.slice(1).map(([w1, q]) => { const t = r(X, y + 50 + i * 22, w1, 10, 5, q); X += w1 + 8; return t; }).join(''); }).join('') + '</g>';
      const A = '#ff8a73', B = '#ffd36b', C = '#7ee7b4', D = '#aeb9ff', W = '#f4f6ff';
      s += win(118, 34, 240, 180, '#5564c9', '#36429a', [[0, [60, D], [80, W]], [18, [44, C], [90, D]], [18, [100, W]], [0, [50, D]]], 'transform="rotate(6 240 120)" opacity=".85"');
      s += win(44, 92, 262, 206, '#20285f', '#141a45', [[0, [46, A], [72, W], [20, D]], [20, [38, C], [30, D], [70, B]], [40, [64, W], [52, C]], [40, [30, A], [84, D]], [20, [90, B]], [0, [26, A], [40, W]]], 'transform="rotate(-5 170 190)"');
      s += p('M318 206L382 270L352 272L370 308L350 318L332 282L312 304Z', '#050822', 'opacity=".45" transform="translate(6 8)"') + p('M318 206L382 270L352 272L370 308L350 318L332 282L312 304Z', lin(312, 206, 372, 318, '#ffffff', '#c3cbff'));
      return s;
    },
    // ИИ: сеть узлов в объёме
    a(o) {
      const { lin, rad, c, line, ball, bg } = o; let s = bg('#e8672a', '#4a1204', 200, 130, '#ffe0a8', .42);
      const L = [[[62, 96], [50, 180], [84, 262]], [[158, 52], [150, 132], [162, 214], [176, 292]], [[262, 80], [270, 166], [252, 250]], [[352, 126], [344, 214]]];
      L.slice(0, -1).forEach((a, i) => a.forEach(([x, y], j) => L[i + 1].forEach(([X, Y], q) => { const on = (j + q + i) % 3 === 0; s += line(`M${x} ${y}C${(x + X) / 2} ${y} ${(x + X) / 2} ${Y} ${X} ${Y}`, on ? '#fff0cf' : '#ffb27a', on ? 4.5 : 2, `opacity="${on ? .95 : .45}"`); })));
      L.forEach((a, i) => a.forEach(([x, y], j) => { const hot = (i * 2 + j) % 4 === 1, q = [19, 24, 26, 30][i]; s += c(x + 3, y + 7, q, '#3a0c02', 'opacity=".35"'); if (hot) s += c(x, y, q * 2.1, rad(x, y, q * 2.1, ['#fff3c9', .7], ['#fff3c9', 0])); s += hot ? ball(x, y, q, '#ffffff', '#ffe9a8', '#e08a1c') : ball(x, y, q, '#ffe3cf', '#ff9560', '#8a2408'); }));
      return s;
    },
    // Защита: щит
    z(o) {
      const { lin, rad, clip, p, c, line, bg, r } = o; let s = bg('#3a4274', '#090b18', 200, 130, '#8fb0ff', .32);
      [92, 132, 172, 214].forEach((q, i) => { s += line(ell(200, 170, q, q, 0, 200 + i * 23, 330 + i * 41), '#a9bcff', 2.4, `opacity="${.5 - i * .09}"`) + line(ell(200, 170, q, q, 0, 20 + i * 30, 90 + i * 34), '#a9bcff', 2.4, `opacity="${.36 - i * .07}"`); });
      const [dx, dy] = at(200, 170, 172, 172, 0, 292); s += c(dx, dy, 20, rad(dx, dy, 20, ['#ff6b5e', .8], ['#ff6b5e', 0])) + c(dx, dy, 6, '#ff6b5e');
      const F = 'M200 40C236 66 274 76 312 78V166C312 236 268 284 200 312C132 284 88 236 88 166V78C126 76 164 66 200 40Z', I = 'M200 66C230 86 262 95 290 97V166C290 222 254 262 200 286C146 262 110 222 110 166V97C138 95 170 86 200 66Z', cl = clip(`<path d="${I}"/>`);
      s += p(F, '#03040c', 'opacity=".5" transform="translate(8 14)"') + p(F, lin(90, 40, 310, 312, '#ffffff', '#a9b6d6', '#4c5a86')) + p(I, lin(110, 70, 290, 286, '#5268c4', '#25306f')) + `<g ${cl}>` + r(200, 40, 130, 280, 0, '#0b1030', 'opacity=".34"') + p('M80 210L230 40H290L80 280Z', '#fff', 'opacity=".12"') + '</g>';
      s += c(200, 156, 34, lin(170, 124, 232, 190, '#ffb4a4', '#ff5847', '#b3182f')) + p('M186 176L176 236H224L214 176Z', lin(176, 176, 224, 236, '#ff5847', '#a31430')) + c(200, 156, 13, '#1a0a1e') + p('M194 160L190 212H210L206 160Z', '#1a0a1e');
      return s;
    },
    // Психология: профиль, внутри рассвет
    n(o) {
      const { lin, rad, clip, p, c, line, bg, e } = o; let s = bg('#e0457b', '#3f0720', 300, 60, '#ffd0c0', .4);
      const H = 'M112 330C118 292 104 268 88 238C66 196 72 132 108 92C146 50 214 40 262 68C304 92 320 134 316 172L340 214C344 222 340 228 330 230L316 234L318 258C318 280 304 290 282 288L254 286C250 320 262 360 280 410H96C112 380 116 350 112 330Z', cl = clip(`<path d="${H}"/>`);
      s += p(H, '#2a0415', 'opacity=".4" transform="translate(10 12)"') + p(H, lin(80, 60, 320, 320, '#fff5e6', '#ffd9c2')) + `<g ${cl}>`;
      s += c(196, 158, 118, '#ffc27d') + c(196, 158, 92, '#ff9a5f') + c(196, 158, 68, '#f7664f') + c(196, 158, 44, rad(184, 144, 60, '#fff8d8', '#ffd76a')) + p('M60 236C110 202 150 232 200 214C250 196 290 214 350 200V420H60Z', '#8a1f56') + p('M60 262C120 236 170 262 220 246C262 232 300 244 350 236V420H60Z', lin(0, 250, 0, 400, '#5c0f3c', '#2c0518')) + p('M250 40C330 90 330 220 300 420H360V40Z', '#5c0f3c', 'opacity=".22"') + '</g>';
      return s + line('M330 92q16 -10 30 0M344 122q14 -8 26 0M322 62q14 -14 32 -8', '#ffe1cf', 5, 'opacity=".9"');
    },
    // Фреймы: два голоса
    r(o) {
      const { lin, p, c, line, ball, bg, r } = o; let s = bg('#b73684', '#30061f', 90, 50, '#ffc2df', .4);
      s += line('M40 52V34H62M338 34H360V52M360 296V314H338M62 314H40V296', '#ffd3e6', 6, 'opacity=".75"');
      const A = 'M92 62H262a30 30 0 0 1 30 30V152a30 30 0 0 1 -30 30H158L116 220V182H92a30 30 0 0 1 -30 -30V92a30 30 0 0 1 30 -30Z', B = 'M176 156H312a28 28 0 0 1 28 28V238a28 28 0 0 1 -28 28H300V300L262 266H176a28 28 0 0 1 -28 -28V184a28 28 0 0 1 28 -28Z';
      s += p(A, '#1c0312', 'opacity=".4" transform="translate(8 12)"') + p(A, lin(62, 62, 292, 220, '#ffffff', '#ffdbe9', '#e79ac0')) + [[116, 74], [150, 104]].map(([w, x], i) => '').join('') + r(100, 96, 128, 13, 6.5, '#a02c6f') + r(100, 124, 88, 13, 6.5, '#d06a9f');
      s += p(B, '#1c0312', 'opacity=".45" transform="translate(8 12)"') + p(B, lin(148, 156, 340, 300, '#ffb199', '#ff5c5c', '#b01f4d'));
      return s + [206, 244, 282].map(x => ball(x, 211, 12, '#ffffff', '#fff1ea', '#f0a9a0')).join('');
    },
    // Наука: лупа над точками
    w(o) {
      const { lin, rad, clip, p, c, line, bg, r } = o; let s = bg('#7fa32b', '#1b2a07', 100, 60, '#f3ffc0', .4);
      const dots = (k, ox, oy, col, hot) => { let q = '', z = 9; const f = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const x = 20 + i * 8.2, y = 262 - i * 4.1 + (f() - .5) * 92; q += c(ox + (x - ox) * k, oy + (y - oy) * k, 5.2 * k, i % 11 === 6 ? hot : col, `opacity="${i % 11 === 6 ? 1 : .8}"`); } return q; };
      s += dots(1, 0, 0, '#e6f7ae', '#ff7a59') + line('M14 268L386 84', '#f6ffd9', 3, 'opacity=".5" stroke-dasharray="4 10"');
      const X = 180, Y = 158, Q = 88, cl = clip(`<circle cx="${X}" cy="${Y}" r="${Q}"/>`);
      s += line(`M${X + 72} ${Y + 72}L330 312`, '#0c1503', 36, 'opacity=".4" transform="translate(8 12)"') + line(`M${X + 66} ${Y + 66}L${X + 84} ${Y + 84}`, '#d9e2c0', 18) + line(`M${X + 90} ${Y + 90}L328 308`, lin(250, 270, 290, 230, '#ff9a72', '#d9432f', '#8a1526'), 34);
      s += c(X, Y, Q, lin(X - Q, Y - Q, X + Q, Y + Q, '#5b7a18', '#2e4409')) + `<g ${cl}>` + dots(2.1, X, Y, '#eaffb0', '#ff7a59') + line(`M${X - 120} ${Y + 62}L${X + 120} ${Y - 58}`, '#fff', 5, 'opacity=".85"') + p(`M${X - 70} ${Y - 88}C${X - 20} ${Y - 60} ${X - 60} ${Y - 10} ${X - 100} ${Y}V${Y - 100}Z`, '#fff', 'opacity=".22"') + '</g>';
      return s + `<circle cx="${X}" cy="${Y}" r="${Q}" fill="none" stroke="${lin(X - Q, Y - Q, X + Q, Y + Q, '#ffffff', '#c7d3a8', '#75854f')}" stroke-width="15"/><circle cx="${X}" cy="${Y}" r="${Q - 8}" fill="none" stroke="#1b2a07" stroke-width="2" opacity=".4"/>`;
    },
    // Парапсихология: хрустальный шар
    o(o) {
      const { lin, rad, clip, p, c, e, line, bg, stars } = o, X = 200, Y = 152, Q = 104; let s = bg('#7b2f9c', '#1a0628', 200, 140, '#8ff7dd', .3) + stars(34, 41, .7);
      s += e(200, 316, 128, 18, '#0c0214', 'opacity=".55"') + p('M128 262C150 246 250 246 272 262L292 306C260 322 140 322 108 306Z', lin(108, 250, 292, 320, '#ffd98c', '#c9822b', '#5e2c10')) + e(200, 262, 72, 15, '#3a1808');
      const cl = clip(`<circle cx="${X}" cy="${Y}" r="${Q}"/>`);
      s += c(X, Y, 168, rad(X, Y, 168, ['#8ff7dd', .4], ['#8ff7dd', 0])) + c(X, Y, Q, rad(X - 36, Y - 44, 190, '#dffff4', '#57d8bd', '#14697a', '#0a1f45')) + `<g ${cl}>` + p('M70 190C120 140 170 210 220 160C260 122 300 160 330 130V280H70Z', '#0b2f5a', 'opacity=".55"') + p('M70 216C130 176 190 232 240 190C280 160 300 186 330 170V280H70Z', '#071a3a', 'opacity=".6"');
      s += p('M172 88A29 29 0 1 0 196 126A25 25 0 1 1 172 88Z', '#fff7d6') + [[240, 104, 9], [262, 146, 6], [214, 140, 5]].map(([x, y, q]) => p(`M${x} ${y - q * 1.7}Q${x + q * .2} ${y - q * .2} ${x + q * 1.7} ${y}Q${x + q * .2} ${y + q * .2} ${x} ${y + q * 1.7}Q${x - q * .2} ${y + q * .2} ${x - q * 1.7} ${y}Q${x - q * .2} ${y - q * .2} ${x} ${y - q * 1.7}Z`, '#fff')).join('') + '</g>';
      return s + line(ell(X, Y, Q - 14, Q - 14, 0, 196, 262), '#fff', 9, 'opacity=".75"') + line(ell(X, Y, Q - 13, Q - 13, 0, 20, 66), '#c8fff0', 5, 'opacity=".5"');
    }
  };
  // Общая обложка: планета, тела, колба и атом вместе
  const bare = (id, o) => S[id]({ ...o, solo: 1, bg: () => '', stars: () => '' }).replace(/<path d="M[^"]*(?:L[^"]*400|H400)"[^>]*opacity="\.16"[^>]*\/>/g, '');
  S.all = o => {
    const { bg, stars, line, c, rad, e } = o, g = (id, x, y, k, rot = 0) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${rot} 200 200)">${bare(id, o)}</g>`;
    let s = bg('#24408f', '#080c24', 300, 60, '#ffb48a', .36) + stars(80, 9, .8);
    s += c(300, 120, 190, rad(300, 120, 190, ['#ff9a6b', .3], ['#ff9a6b', 0])) + g('k', 128, -40, .8);
    return s + g('t', 268, 176, .34) + g('c', 6, 128, .46, -10) + g('m', 96, 120, .62);
  };
  G.art = (id, cls = '', mode = 'xMidYMid slice') => `<svg class="art ${cls}" viewBox="0 0 400 400" preserveAspectRatio="${mode}" aria-hidden="true">${make(S[id] || S.f)}</svg>`;
  G.art.ids = Object.keys(S);
})(typeof window !== 'undefined' ? window : globalThis);
