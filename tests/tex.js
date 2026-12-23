// Вычисляет формулы из текста (TeX), чтобы проверить каждое числовое равенство.
'use strict';
const FN = { sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: x => 1 / Math.tan(x), ln: Math.log, lg: Math.log10, arcsin: Math.asin, arccos: Math.acos, arctg: Math.atan };
function lex(s) {
  s = s.replace(/\\(left|right|displaystyle|dfrac|tfrac|limits|big|Big|quad|qquad)(?![a-z])/g, m => /frac/.test(m) ? '\\frac' : ' ').replace(/\\[,;! ]/g, ' ').replace(/(\d)\{,\}(\d)/g, '$1.$2').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d) +(?=\d{3}(?!\d))/g, '$1');
  const t = []; let i = 0;
  while (i < s.length) {
    const r = s.slice(i); let m;
    if ((m = r.match(/^\s+/))) { i += m[0].length; continue; }
    if ((m = r.match(/^\d+(\.\d+)?/))) t.push({ k: 'n', v: +m[0] });
    else if ((m = r.match(/^\^\{\\circ\}|^\^\\circ/))) t.push({ k: 'deg' });
    else if ((m = r.match(/^\\(text|operatorname|mathrm)\{([^}]*)\}/))) throw Error('текст');
    else if ((m = r.match(/^\\([a-z]+)/i))) t.push({ k: '\\' + m[1] });
    else if ((m = r.match(/^[a-zα-ω]('*)/i))) t.push({ k: 'v', v: m[0] });
    else if ((m = r.match(/^[-+:*\/^_(){}\[\]|!%]/))) t.push({ k: m[0] });
    else throw Error('знак ' + r[0]);
    i += m[0].length;
  }
  return t;
}
function evalTex(s, env = {}) {
  const t = lex(s); let i = 0, abs = 0; const pk = () => t[i] && t[i].k, eat = k => { if (pk() !== k) throw Error('ждал ' + k + ' вместо ' + pk()); i++; };
  const GRP = () => { if (pk() === '{') { i++; const v = sum(); eat('}'); return v; } const x = t[i]; if (x.k === 'n' && x.v >= 10 && Number.isInteger(x.v)) { const d = String(x.v); x.v = +d.slice(1); if (!d.slice(1)) i++; return +d[0]; } return atom(); };
  function sum() { let a = prod(); while (pk() === '+' || pk() === '-') { const o = t[i++].k, b = prod(); a = o === '+' ? a + b : a - b; } return a; }
  const START = k => ['n', 'v', '(', '\\frac', '\\sqrt', '\\pi', '{', '\\sin', '\\cos', '\\tg', '\\ctg', '\\ln', '\\lg', '\\log', '\\alpha', '\\beta', '\\varphi', '\\arcsin', '\\arccos', '\\arctg', '['].includes(k) || k === '|' && !abs || /^\\(rho|eta|lambda|mu|nu|omega|Omega|varepsilon|epsilon|Phi|tau|sigma|theta|delta|chi|psi|Gamma|alpha|beta|varphi|gamma)$/.test(k);
  function prod(fn) {
    let a = un();
    for (;;) {
      const k = pk();
      if (k === '\\cdot' || k === '\\times' || k === '*') { if (fn) return a; i++; a *= un(); } else if (k === ':' || k === '/' || k === '\\div') { if (fn) return a; i++; a /= un(); }
      else if (START(k) && !(fn && /^\\(sin|cos|tg|ctg|ln|lg|log)/.test(k)) && !(fn && (k === '('||k==='['))) { a *= pow(); } else return a;
    }
  }
  function un() { if (pk() === '-') { i++; return -un(); } if (pk() === '+') { i++; return un(); } return pow(); }
  function pow() {
    const mixed = t[i] && t[i].k === 'n' && Number.isInteger(t[i].v) && t[i + 1] && t[i + 1].k === '\\frac';
    let a = atom(); if (mixed) { const p = i; const b = atom(); if (b > 0 && b < 1) a += b; else { i = p; } }
    for (;;) { if (pk() === '^') { i++; const e = GRP(); a = a < 0 && !Number.isInteger(e) ? NaN : Math.pow(a, e); } else if (pk() === 'deg') { i++; a = a * Math.PI / 180; } else if (pk() === '!') { i++; let f = 1; for (let q = 2; q <= a; q++) f *= q; a = f; } else if (pk() === '%') { i++; a /= 100; } else return a; }
  }
  function atom() {
    const x = t[i++]; if (!x) throw Error('конец');
    if (x.k === 'n') return x.v;
    if (x.k === '\\pi') return Math.PI;
    if (x.k === 'v' || /^\\(rho|eta|lambda|mu|nu|omega|Omega|varepsilon|epsilon|Phi|tau|sigma|theta|delta|chi|psi|Gamma|alpha|beta|varphi|gamma)$/.test(x.k)) { let n = x.v || x.k; if (pk() === '_') { i++; if (pk() === '{') { while (pk() !== '}') { n += t[i].v || t[i].k; i++; } i++; } else { n += t[i].v || t[i].k; i++; } } if (n in env) return env[n]; if (n === 'e' && !PHY) return Math.E; const er = Error('буква ' + n); er.v = n; throw er; }
    if (x.k === '(') { const o = abs; abs = 0; const v = sum(); eat(')'); abs = o; return v; }
    if (x.k === '[') { const v = sum(); eat(']'); return v; }
    if (x.k === '{') { const v = sum(); eat('}'); return v; }
    if (x.k === '|') { abs++; const v = sum(); eat('|'); abs--; return Math.abs(v); }
    if (x.k === '\\frac') { const o = abs; abs = 0; const a = GRP(), b = GRP(); abs = o; return a / b; }
    if (x.k === '\\sqrt') { let n = 2; if (pk() === '[') { i++; n = sum(); eat(']'); } const a = GRP(); return a < 0 && n % 2 ? -Math.pow(-a, 1 / n) : n === 2 ? Math.sqrt(a) : Math.pow(a, 1 / n); }
    if (x.k === '\\log') { eat('_'); const b = GRP(); let e = 1; if (pk() === '^') { i++; e = GRP(); } return Math.pow(Math.log(prod(1)) / Math.log(b), e); }
    const f = FN[x.k.slice(1)]; if (f) { let e = 1; if (pk() === '^') { i++; e = GRP(); } return Math.pow(f(prod(1)), e); }
    throw Error('не знаю ' + x.k);
  }
  const v = sum(); if (i < t.length) throw Error('хвост ' + pk()); return v;
}
// Проверяет цепочку «a = b = c» или «a < b». Возвращает {n: проверено, bad, id: 'тождество'|'уравнение'}
let PHY = 0; // в физике e это заряд, а не 2,718
function chain(s, ph) {
  PHY = ph; if (ph) s = norm(s);
  if (/\\(to|Rightarrow|ldots|dots|lim|int|begin|in|cup|cap|sum|pm|mp|infty|angle|triangle|vec|overline|Delta|parallel|perp|widehat|Leftrightarrow|iff|varnothing|mathbb|approx\s*$|binom|lvert|cos A|Big)/.test(s) || /[;?…]|\\\{|[а-яА-Я]/.test(s)) return { n: 0, skip: 1 };
  const p = s.split(/(=|\\approx|\\le(?!f)|\\ge|\\ne(?!q)|<|>)/); if (p.length < 3) return { n: 0 };
  let n = 0; const val = (q, e) => evalTex(q, e);
  const cmp = (a, o, b) => ph && (o === '=' || o === '\\approx') ? Math.abs(a - b) <= (o === '=' ? 1e-6 : .025) * Math.max(Math.abs(a), Math.abs(b)) : o === '=' ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) : o === '\\approx' ? Math.abs(a - b) <= .06 * Math.max(Math.abs(a), Math.abs(b), .01) : o === '<' ? a < b : o === '>' ? a > b : o === '\\le' ? a <= b + 1e-12 : o === '\\ge' ? a >= b - 1e-12 : Math.abs(a - b) > 1e-12;
  const vals = [], letters = new Set();
  const grab = q => { const env = {}; for (let k = 0; k < 30; k++) { try { return val(q, env); } catch (e) { if (!e.v) throw e; letters.add(e.v); env[e.v] = 1.3 + k; } } };
  for (let k = 0; k < p.length; k += 2) { if (!p[k].trim()) { vals.push(null); continue; } const before = letters.size; let v; const l0 = new Set(letters); letters.clear(); try { v = grab(p[k]); } catch (e) { v = undefined; } vals.push({ v, l: [...letters] }); l0.forEach(x => letters.add(x)); }
  if (vals.some(v => v && v.v === undefined)) return { n: 0, skip: 1 };
  // числовые части сравниваем между собой
  let last = null, bad = null;
  for (let k = 0; k < vals.length; k++) { const c = vals[k]; if (!c || c.l.length) { last = null; continue; } if (last !== null) { n++; if (!cmp(last.v, p[2 * k - 1], c.v)) bad = `${last.v} ${p[2 * k - 1]} ${c.v}`; } last = c; }
  if (bad) return { n, bad };
  if (letters.size && p.every((q, k) => k % 2 === 0 || q === '=')) {
    let same = true, ok = 0; for (const base of [1.37, 2.61, .73]) { const env = {}; [...letters].forEach((x, j) => env[x] = base + j * .59); try { const a = p.filter((_, k) => k % 2 === 0).filter(z => z.trim()).map(z => val(z, env)); if (a.some(z => !Number.isFinite(z))) continue; ok++; if (!a.every(z => Math.abs(z - a[0]) <= 1e-7 * Math.max(1, Math.abs(z)))) same = false; } catch { return { n, skip: 1 }; } }
    return { n, id: ok ? same ? 'id' : 'eq' : 'skip' };
  }
  return { n };
}
// Физика: v_{\text{ср}}, \Delta t, \vec F, \mathcal{E} превращаем в обычные буквы с номером
const hash = x => [...x].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 9973, 7);
function norm(s) {
  return s.replace(/\\(?:vec|bar|overline)\s*(?:\{([^{}]*)\}|([a-zA-Z]))/g, (_, a, b) => a || b).replace(/\\mathcal\s*\{?([A-Z])\}?/g, '$1_{888}').replace(/\\ell/g, 'l_{889}')
    .replace(/_(?:\{((?:[^{}]|\{[^{}]*\})*)\}|([^\\{\s]))/g, (_, a, b) => `_{${a !== undefined ? /^[0-9]$/.test(a) ? a : hash(a.replace(/\\text|[{}\s]/g, '')) : /\d/.test(b) ? b : hash(b)}}`)
    .replace(/(_\{888\})_\{(\d+)\}/g, (_, a, b) => `_{${888 + +b}}`)
    .replace(/\\Delta\s*(\\?[a-zA-Z]+)(?:_\{(\d+)\})?/g, (_, a, b) => { const m = a[0] === '\\' ? a : a[0]; return `${m}_{${7000 + +(b || 0)}}${a[0] === '\\' ? '' : a.slice(1)}`; }).replace(/\\%/g, '%').replace(/\\,/g, ' ');
}
module.exports = { evalTex, chain, norm };
