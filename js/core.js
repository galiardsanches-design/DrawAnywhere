// Ядро: список тем, случайные задачи, разбор и проверка ответов.
// Работает и в браузере, и в Node (его использует tests/verify.js).
(function (G) {
  'use strict';
  const R = String.raw, L = G.L || (x => x);
  let SEP = ','; // знак дробной части: запятая в русских темах, точка в английских

  /* ---------- Темы ---------- */
  const TOPICS = [], BY = {};
  const STAGES = [
    { id: 'e1', t: 'Счёт', g: '1–4 класс', d: 'Числа, четыре действия, порядок действий, первые задачи.' },
    { id: 'e2', t: 'Дроби и проценты', g: '5 класс', d: 'Делимость, обыкновенные и десятичные дроби, проценты.' },
    { id: 'e3', t: 'Минус, модуль, икс', g: '6 класс', d: 'Отрицательные числа, модуль, пропорции, первые уравнения.' },
    { id: 'e4', t: 'Буквы и функции', g: '7 класс', d: 'Степени, многочлены, графики, системы, начало геометрии.' },
    { id: 'e5', t: 'Корни и квадратные уравнения', g: '8 класс', d: 'Дроби с буквами, корни, дискриминант, парабола, Пифагор.' },
    { id: 'e6', t: 'Неравенства, прогрессии, тригонометрия', g: '9 класс', d: 'Метод интервалов, прогрессии, вероятность, векторы.' },
    { id: 'e7', t: 'Тригонометрические уравнения и производная', g: '10 класс', d: 'Функции, уравнения с синусом, производная, прямые и плоскости.' },
    { id: 'e8', t: 'Логарифмы, интеграл, объёмы', g: '11 класс', d: 'Показательная функция, логарифм, первообразная, тела.' }
  ];
  // Остальные ступени: [id, направление, название, метка, описание]. Физика до 11 класса в phys.js
  const MORE = [
    ['e9', 'm', 'Пределы, ряды, много переменных', 'ВУЗ', 'Предел по-настоящему, ряд Тейлора, частные производные, градиент, кратные интегралы, дифференциальные уравнения.'],
    ['e10', 'm', 'Матрицы, вероятность и дальше', 'ВУЗ', 'Матрицы, собственные векторы, вероятность, графы, шифры и задачи, которые пока никто не решил.'],
    ['a1', 'a', 'Как устроен ИИ', '', 'Токены, контекст, ошибки моделей и хороший запрос.'], ['a2', 'a', 'Агенты и инструменты', '', 'MCP, правила, один агент или несколько, проверка и деньги.'], ['a3', 'a', 'ИИ и наука', '', 'Как учится нейросеть и что ИИ открыл в физике и химии.'], ['a4', 'a', 'Языки: вводный курс', '', 'Python, JavaScript, Go, Rust и другие: чем отличаются и что выбрать.'],
    ['z1', 'z', 'Люди и пароли', '', 'Фишинг, обман по телефону, второй фактор.'], ['z2', 'z', 'Дыры в программах', '', 'SQL-инъекция, XSS, правила Firebase, утёкшие ключи, заражённые пакеты.'], ['z3', 'z', 'Громкие случаи', '', 'Как взламывали гигантов и что бы это остановило.'], ['z4', 'z', 'Защити своё', '', 'Чек-лист проекта, копии, журналы и план на плохой день.'],
    ['r1', 'r', 'Как устроен фрейм', '', 'Кто задаёт рамку разговора, пауза и вопрос на вопрос.'], ['r2', 'r', 'Приёмы давления и ответы', '', 'Подколка, спешка, вина, ложный выбор.'], ['r3', 'r', 'Ситуации', '', 'Торг, начальник, клиент, группа, переписка, близкие.'], ['r4', 'r', 'Сила без игры', '', 'Спокойствие, границы, слушание и что говорит наука.']
  ];
  // Направления приложения. h — адрес страницы, d — строка на главной, p — о чём оно
  const SUBS = [
    { id: 'f', h: 'fizika', t: 'Физика', t2: 'Физика с нуля', d: 'От единиц измерения до квантов и чёрных дыр: силы, тепло, ток, свет, атом.', go: 'Начать с нуля' },
    { id: 'm', h: 'matematika', t: 'Математика', t2: 'Математика с нуля', d: 'От счёта до высшей математики: дроби, уравнения, функции, интеграл.', go: 'Начать с нуля' },
    { id: 'a', h: 'ai', t: 'ИИ и код', t2: 'ИИ, агенты и языки', d: 'Как работать с агентами, что такое MCP, чем отличаются Python, Go и Rust.', go: 'Начать с первой темы' },
    { id: 'z', h: 'zashchita', t: 'Защита и атака', t2: 'Защита и атака', d: 'Громкие взломы: что сделали хакеры и как закрыть такую же дыру у себя.', go: 'Начать с первой темы' },
    { id: 'r', h: 'freymy', t: 'Фреймы', t2: 'Фреймы: кто ведёт разговор', d: 'Как отвечать на давление, подколки и неудобные вопросы.', go: 'Начать с первой темы' }
  ];
  const SUB = st => STAGES.find(s => s.id === st).sub || 'm';                  // предмет: m математика, f физика
  // T(...) добавляет тему. Поля описаны в README.
  // В приложении темы сначала есть только в каталоге (lite: название и цель), а целиком приходят из файла
  function T(o) {
    const c = BY[o.id]; if (c && !c.lite) throw Error('Повтор темы ' + o.id);
    o.gen = o.gen || []; o.tasks = o.tasks || []; o.need = o.need || []; o.tog = o.tog || [];
    if (c) { delete c.lite; const { t, goal, s } = c; Object.assign(c, o); if (G.LANG === 'en') Object.assign(c, { t, goal, s }); return; }
    o.sub = SUB(o.st); o.n = TOPICS.length; TOPICS.push(o); BY[o.id] = o;
  }
  // Каталог: [файлы], [[id, раздел, короткий раздел, название, цель, на что опирается, номер группы файлов], …]
  function CATALOG(packs, list) { G.PACKS = packs; list.forEach(([id, st, s, t, goal, need, k]) => { const e = G.LANG === 'en' && G.CAT_EN && G.CAT_EN[id], o = { id, st, s: e ? e[0] : s, t: e ? e[1] : t, goal: e ? e[2] : goal, need, k, lite: 1, sub: SUB(st), n: TOPICS.length }; TOPICS.push(o); BY[id] = o; }); }

  // X(id, {...}) дополняет готовую тему: разборы ex, «вместе» tog, сравнение cmp, жизнь life, «объясни другому» teach
  function X(id, o) { const t = BY[id]; if (!t) throw Error('Нет темы ' + id); if (o.ex) t.ex.push(...o.ex); if (o.tog) t.tog.push(...o.tog); ['cmp', 'life', 'teach'].forEach(k => { if (o[k]) t[k] = o[k]; }); }

  /* ---------- Случайные числа с зерном: одна и та же задача открывается снова ---------- */
  function rng(seed) {
    let s = seed >>> 0, calls = 0;
    const f = () => { if (++calls > 1e5) throw Error(L('Генератор зациклился')); s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f(); f();
    return {
      f,
      i: (a, b) => a + Math.floor(f() * (b - a + 1)),                        // целое от a до b
      nz(a, b) { let x; do x = this.i(a, b); while (!x); return x; },        // целое, не ноль
      p: a => a[Math.floor(f() * a.length)],                                 // один из списка
      sh(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      two(a, b) { const x = this.i(a, b); let y; do y = this.i(a, b); while (y === x); return [x, y]; }
    };
  }

  /* ---------- Помощники для записи чисел ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const rd = (x, n = 6) => { const k = 10 ** n; return Math.round((x + Number.EPSILON * Math.sign(x)) * k) / k; };
  const num = (x, n = 6) => String(rd(x, n) + 0).replace('.', SEP);           // 0,5
  // дробь p/q в TeX: сокращает, целые пишет без черты
  const fr = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? String(p) : (p < 0 ? '-' : '') + R`\frac{${Math.abs(p)}}{${q}}`; };
  const rawfr = (p, q) => R`\frac{${p}}{${q}}`;
  // многочлен по коэффициентам от старшего: poly([1,-3,2]) → x^2-3x+2
  const poly = (c, x = 'x') => {
    let s = ''; const n = c.length - 1;
    c.forEach((k, i) => { if (!k) return; const d = n - i, a = Math.abs(k); s += (k < 0 ? '-' : s ? '+' : '') + (a === 1 && d ? '' : num(a)) + (d ? x + (d > 1 ? `^{${d}}` : '') : ''); });
    return s || '0';
  };
  const sg = x => (x < 0 ? '-' : '+') + num(Math.abs(x));                      // «+3», «-3»
  const pr = x => x < 0 ? `(${num(x)})` : num(x);                              // отрицательное в скобках
  const plural = (n, a, b, c) => { n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; };

  /* ---------- Разбор того, что ввёл человек ---------- */
  let DEG = 1; // в физике углы вводят в градусах
  const FN = { sin: x => Math.sin(x * DEG), cos: x => Math.cos(x * DEG), tg: x => Math.tan(x * DEG), tan: x => Math.tan(x * DEG), ctg: x => 1 / Math.tan(x * DEG), cot: x => 1 / Math.tan(x * DEG), log: Math.log10, ln: Math.log, lg: Math.log10, abs: Math.abs, sqrt: Math.sqrt, arcsin: x => Math.asin(x) / DEG, arccos: x => Math.acos(x) / DEG, arctg: x => Math.atan(x) / DEG, arctan: x => Math.atan(x) / DEG };
  function lex(s) {
    if (SEP === '.') s = s.replace(/\d+(,\d{3})+(?!\d)/g, m => m[0] === '0' ? m : m.replace(/,/g, '')); // 12,000 в английской записи
    s = s.toLowerCase().replace(/[−–—]/g, '-').replace(/[·×∙⋅]/g, '*').replace(/[:÷]/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/°|%/g, '')
      .replace(/х/g, 'x').replace(/у/g, 'y').replace(/а/g, 'a').replace(/с/g, 'c').replace(/е/g, 'e').replace(/(\d)\s*[,.]\s*(?=\d)/g, '$1.').replace(/пи|pi/g, 'π');
    const mix = s.match(/^\s*(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)\s*$/);
    if (mix) return { mixed: true, t: lex(`${mix[1]}(${mix[2]}+${mix[3]}/${mix[4]})`).t, frac: [+mix[3], +mix[4]] };
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i], rest = s.slice(i); let m;
      if (/\s/.test(c)) { i++; continue; }
      if ((m = rest.match(/^\d+(\.\d+)?/))) { out.push({ k: 'n', v: +m[0] }); i += m[0].length; continue; }
      if ((m = rest.match(/^(arcsin|arccos|arctg|arctan|sqrt|sin|cos|ctg|cot|tg|tan|ln|lg|log|abs)/))) { out.push({ k: 'f', v: m[0] }); i += m[0].length; continue; }
      if (c === '√') { out.push({ k: 'f', v: 'sqrt' }); i++; continue; }
      if (c === 'π') { out.push({ k: 'n', v: Math.PI, pi: 1 }); i++; continue; }
      if (/[a-z]/.test(c)) { out.push({ k: 'v', v: c }); i++; continue; }
      if ('+-*/^()'.includes(c)) { out.push({ k: c }); i++; continue; }
      throw Error(L('Не понимаю знак «{0}»', c));
    }
    return { t: out };
  }
  // Дерево: {o:'n'|'v'|'+'|'-'|'*'|'/'|'^'|'neg'|'f'}
  function parse(str) {
    const L = lex(str), t = L.t; let i = 0;
    const pk = () => t[i] && t[i].k, need = k => { if (pk() !== k) throw Error(L(k === ')' ? 'Не хватает закрывающей скобки' : 'Проверь запись')); i++; };
    function sum() { let a = prod(); while (pk() === '+' || pk() === '-') { const o = t[i++].k; a = { o, a, b: prod() }; } return a; }
    function prod() {
      let a = un();
      for (;;) {
        const k = pk();
        if (k === '*' || k === '/') { i++; a = { o: k, a, b: un() }; }
        else if (k === 'n' || k === 'v' || k === 'f' || k === '(') a = { o: '*', a, b: pow(), imp: 1 };
        else return a;
      }
    }
    function un() { if (pk() === '-') { i++; return { o: 'neg', a: un() }; } if (pk() === '+') { i++; return un(); } return pow(); }
    function pow() { const a = atom(); if (pk() === '^') { i++; return { o: '^', a, b: un() }; } return a; }
    function atom() {
      const x = t[i++]; if (!x) throw Error(L('Ответ не дописан'));
      if (x.k === 'n') return { o: 'n', v: x.v, pi: x.pi };
      if (x.k === 'v') return { o: 'v', v: x.v };
      if (x.k === '(') { const a = sum(); need(')'); return { ...a, par: 1 }; }
      if (x.k === 'f') { let a; if (pk() === '(') { i++; a = sum(); need(')'); } else a = pow(); return { o: 'f', f: x.v, a }; }
      throw Error(L('Проверь запись'));
    }
    if (!t.length) throw Error(L('Введи ответ'));
    const a = sum(); if (i < t.length) throw Error(L(pk() === ')' ? 'Лишняя скобка' : 'Проверь запись'));
    a.mixed = L.mixed; a.mf = L.frac; return a;
  }
  function ev(n, v = {}) {
    switch (n.o) {
      case 'n': return n.v;
      case 'v': if (n.v in v) return v[n.v]; if (n.v === 'e') return Math.E; return NaN;
      case '+': return ev(n.a, v) + ev(n.b, v); case '-': return ev(n.a, v) - ev(n.b, v);
      case '*': return ev(n.a, v) * ev(n.b, v); case '/': return ev(n.a, v) / ev(n.b, v);
      case 'neg': return -ev(n.a, v);
      case '^': { const a = ev(n.a, v), b = ev(n.b, v); return a < 0 && n.b.o === '/' && Math.round(ev(n.b.b, v)) % 2 ? -Math.pow(-a, b) * (Math.round(ev(n.b.a, v)) % 2 ? 1 : -1) : Math.pow(a, b); }
      case 'f': return FN[n.f](ev(n.a, v));
    }
  }
  const vars = (n, s = new Set()) => { if (!n || typeof n !== 'object') return s; if (n.o === 'v' && n.v !== 'e') s.add(n.v); vars(n.a, s); vars(n.b, s); return s; };
  const close = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
  // простое число: 5, -5, 3/4, 0,75, смешанная дробь
  const simple = n => n.mixed || n.o === 'n' && !n.pi || n.o === 'neg' && simple(n.a) || n.o === '/' && simple(n.a) && simple(n.b);
  const isRat = x => { for (let q = 1; q <= 3000; q++) if (Math.abs(x * q - Math.round(x * q)) < 2e-10 + 1e-13 * Math.abs(x * q)) return q; return 0; };
  const finite = q => { while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5; return q === 1; };

  const OK = { ok: true }, NO = { ok: false }, soft = m => ({ ok: false, soft: m });

  function checkNum(n, a, eps) {
    const x = ev(n);
    if (!Number.isFinite(x)) return soft(L('Это не число. Проверь запись.'));
    if (eps ? Math.abs(x - a) <= eps + 1e-12 : close(x, a)) {
      if (eps) return OK;
      const q = isRat(a);
      if (q && !simple(n)) return soft(L('Значение верное. Доведи вычисление до одного числа.'));
      let f = n.o === 'neg' ? n.a : n;
      if (n.mixed && gcd(n.mf[0], n.mf[1]) > 1) return soft(L('Верно, но дробную часть можно сократить.'));
      if (!n.mixed && f.o === '/' && f.a.o === 'n' && f.b.o === 'n' && Number.isInteger(f.a.v) && Number.isInteger(f.b.v) && gcd(f.a.v, f.b.v) > 1) return soft(L('Верно, но дробь можно сократить.'));
      return OK;
    }
    if (!eps && Math.abs(x - a) < 0.006 * Math.max(1, Math.abs(a)) && n.o === 'n' && !Number.isInteger(x)) {
      const q = isRat(a);
      if (!q) return soft(L('Близко, но нужен точный ответ: с корнем или с π.'));
      if (!finite(q)) return soft(L('Близко, но нужен точный ответ. Запиши обыкновенной дробью.'));
    }
    return NO;
  }

  const EMPTY = /^\s*(нет|∅|нет корней|нет решений|пусто|none|no|no roots|no solutions?|empty)\s*$/i;
  const split = s => s.split(/;|\s+(?:и|and)\s+|\n/).map(x => x.trim()).filter(Boolean);

  function interval(s) {
    s = s.trim(); if (EMPTY.test(s)) return [];
    if (/^(r|ℝ|все|любое|all|any)/i.test(s)) s = '(-∞;∞)';
    s = s.replace(/\s/g, '').replace(/[UuUu∪]/g, '∪').replace(/−/g, '-');
    const out = s.split('∪').map(p => {
      let m = p.match(/^\{(.+)\}$/); if (m) return m[1].split(';').map(z => { const v = ev(parse(z)); return { a: v, b: v, l: 1, r: 1 }; });
      m = p.match(/^([\[(])(.+);(.+)([\])])$/); if (!m) throw Error(L('Запиши промежуток так: (2;5) или [2;5]'));
      const e = z => /∞/.test(z) ? (z[0] === '-' ? -Infinity : Infinity) : ev(parse(z));
      return [{ a: e(m[2]), b: e(m[3]), l: m[1] === '[' ? 1 : 0, r: m[4] === ']' ? 1 : 0 }];
    }).flat().sort((x, y) => x.a - y.a || y.l - x.l);
    const r = [];
    for (const p of out) {
      if (Number.isNaN(p.a) || Number.isNaN(p.b)) throw Error(L('Проверь запись'));
      if (p.a > p.b) throw Error(L('Меньшее число пишут слева'));
      if (p.a === -Infinity) p.l = 0; if (p.b === Infinity) p.r = 0;
      const q = r[r.length - 1];
      if (q && (p.a < q.b || p.a === q.b && (p.l || q.r))) { if (p.b > q.b) { q.b = p.b; q.r = p.r; } else if (p.b === q.b) q.r = q.r || p.r; } else r.push({ ...p });
    }
    return r;
  }
  const inInt = (I, x) => I.some(p => (x > p.a || p.l && close(x, p.a)) && (x < p.b || p.r && close(x, p.b)));
  const E1 = (x, y) => x === y || close(x, y);

  function flat(n) { // множители верхнего уровня, в которых есть буква
    if (n.o === '*') return [...flat(n.a), ...flat(n.b)];
    if (n.o === '/') return flat(n.a);
    if (n.o === 'neg') return flat(n.a);
    if (n.o === '^' && n.b.o === 'n' && Number.isInteger(n.b.v)) return Array(n.b.v).fill(flat(n.a)).flat();
    return vars(n).size ? [n] : [];
  }
  const hasSum = n => n && typeof n === 'object' && ((n.o === '+' || n.o === '-') && vars(n).size > 0);
  function expanded(n) { // скобки раскрыты
    if (!n || typeof n !== 'object') return true;
    if (n.o === '*' && (hasSum(n.a) || hasSum(n.b))) return false;
    if (n.o === '/' && hasSum(n.a) && !vars(n.b).size) return false;
    if (n.o === '^' && hasSum(n.a)) return false;
    if (n.o === 'neg' && hasSum(n.a)) return false;
    return expanded(n.a) && expanded(n.b);
  }
  const terms = n => n.o === '+' || n.o === '-' ? terms(n.a) + terms(n.b) : n.o === 'neg' ? terms(n.a) : 1;
  const PTS = [[1.37, 2.21, .83, 3.1], [2.9, 1.13, 4.7, .61], [.53, 3.7, 1.9, 2.3], [-1.7, .9, 2.6, -3.3], [4.1, -2.3, -1.1, 1.7], [-.6, -3.4, 3.3, .45]];
  function sameExpr(a, b) {
    const vs = [...new Set([...vars(a), ...vars(b)])]; let ok = 0;
    for (const p of PTS) {
      const v = {}; vs.forEach((x, i) => v[x] = p[i % 4] + (i > 3 ? i * .7 : 0));
      const x = ev(a, v), y = ev(b, v);
      if (!Number.isFinite(x) && !Number.isFinite(y)) continue;
      if (!close(x, y, 1e-7)) return false; ok++;
    }
    return ok >= 2;
  }

  // Вид ответа по записи в задаче
  function kind(p) {
    if (p.opts) return 'opts';
    const a = p.a;
    if (typeof a === 'number') return 'num';
    if (Array.isArray(a)) return 'set';
    if (a && a.i !== undefined) return 'int';
    if (a && a.e !== undefined) return 'expr';
    if (a && a.p) return 'pair';
    return '?';
  }
  // «(2;3)» → «2;3», но «(3π)/(2);(π)/(2)» не трогаем
  function unwrap(s) {
    s = s.trim(); if (!/^[({]/.test(s)) return s; let d = 0;
    for (let i = 0; i < s.length; i++) { if (/[({]/.test(s[i])) d++; if (/[)}]/.test(s[i]) && !--d) return i === s.length - 1 ? s.slice(1, -1) : s; } return s;
  }
  /* ---------- Физика: ответ с допуском, выражения считаются сами, углы в градусах ---------- */
  function lexph(s) { // 1,6·10^-19 читаем как одно число, лишние единицы в конце убираем
    s = s.replace(/−|–/g, '-').replace(/(\d)[eеEЕ]([+-]?\d+)/g, '$1*10^$2').replace(/(\d+(?:[.,]\d+)?)\s*[·*×xх]\s*10\s*\^\s*(\(?-?\d+\)?)/g, '($1*10^$2)'); return s;
  }
  const calc = s => { DEG = Math.PI / 180; try { return ev(parse(lexph(s))); } finally { DEG = 1; } };
  const sig = (x, n) => x ? +x.toPrecision(n) : 0;
  function near(x, a, p) { // {ok} или {ok:false, m:'что похоже на ошибку'}
    if (p.eps) return Math.abs(x - a) <= p.eps + 1e-12 ? OK : NO;
    if (!a) return Math.abs(x) < 1e-12 ? OK : NO;
    const q = x / a, exact = Math.abs(sig(a, 3) / a - 1) < 1e-9, is = (k, e = .006) => Math.abs(q / k - 1) < e;
    if (is(1, exact ? .004 : .0101) || !exact && Math.abs(x / sig(a, 2) - 1) < 1e-9) return OK;
    const no = m => ({ ok: false, m });
    if (is(-1)) return no(L('Число верное. Проверь знак.'));
    if ((p.k || []).includes('g') && [.98, 1 / .98, Math.sqrt(.98), 1 / Math.sqrt(.98)].some(k => is(k, .002))) return soft(L('Похоже, ты взял g = 9,8. В этих задачах берём 10.'));
    for (let n = 1; n < 25; n++) if (is(10 ** n) || is(10 ** -n)) return no(L('Цифры верные, а порядок другой. Проверь перевод единиц и степени десяти.'));
    if ([3.6, 12.96, 60, 3600].some(k => is(k) || is(1 / k))) return no(L('Похоже на перевод единиц. Проверь минуты, часы и км/ч.'));
    if (is(2) || is(.5)) return no(L('Ты ошибся ровно в два раза. Проверь, не потерялась ли двойка или половина.'));
    if (is(a, 1e-6) && Math.abs(a) > 1.5 || is(1 / a, 1e-6) && Math.abs(a) > 1.5) return no(L('Проверь, не забыт ли квадрат или корень.'));
    return NO;
  }
  function phys(p, k, str) {
    const u = (p.u || '').replace(/\s/g, ''), one = s => { s = s.replace(/^\s*[a-zа-яηλνρφωμ]\w?\s*=\s*/i, ''); const z = s.replace(/\s+$/, ''), c = z.replace(/\s/g, ''); if (u && c.endsWith(u) && c.length > u.length) s = c.slice(0, -u.length); let x; try { x = calc(s); } catch (e) { return { e: soft(/[a-zа-я]{2,}|[a-zа-я]\/[a-zа-я]/i.test(s) ? L('Введи только число: единица уже подписана.') : e.message) }; } return Number.isFinite(x) ? { x } : { e: soft(L('Нужно число, без букв.')) }; };
    if (k === 'num') { if (/;/.test(str)) return soft(L('Здесь один ответ.')); const r = one(str); return r.e || near(r.x, p.a, p); }
    const a = k === 'pair' ? p.a.p : p.a; if (k === 'set' && EMPTY.test(str)) return a.length ? NO : OK;
    const xs = split(unwrap(str)).map(one), b = xs.find(q => q.e); if (b) return b.e;
    if (xs.length !== a.length) return soft(L('Нужно {0} {1} через точку с запятой.', a.length, L.pl ? L.pl(a.length, 'число', 'числа', 'чисел') : plural(a.length, 'число', 'числа', 'чисел')));
    if (k === 'pair') { for (let j = 0; j < a.length; j++) { const r = near(xs[j].x, a[j], p); if (!r.ok) return r; } return OK; }
    const left = a.slice(); for (const q of xs) { const j = left.findIndex(z => near(q.x, z, p).ok); if (j < 0) return NO; left.splice(j, 1); } return OK;
  }
  // Число для физики в TeX: 5,77; 120 000; 1,6·10^{-19}. Точное значение не округляет
  function sci(x, n = 3) {
    if (!x) return '0'; for (let k = n; k < 6; k++) if (Math.abs(sig(x, k) / x - 1) < 1e-9) { x = sig(x, k); break; } else if (k === 5) x = sig(x, n);
    const a = Math.abs(x); if (a >= 1e-3 && a < 1e6) { let s = String(+a.toPrecision(12)); let [i, d] = s.split('.'); if (i.length > 4) i = i.replace(/\B(?=(\d{3})+$)/g, '\\,'); return (x < 0 ? '-' : '') + i + (d ? SEP + d : ''); }
    let e = Math.floor(Math.log10(a) + 1e-12), m = +(a / 10 ** e).toPrecision(6); if (m >= 10) { m /= 10; e++; } return (x < 0 ? '-' : '') + (m === 1 ? '' : String(m).replace('.', SEP) + '\\cdot ') + `10^{${e}}`;
  }
  const exact = x => !x || [3, 4, 5].some(k => Math.abs(sig(x, k) / x - 1) < 1e-9);
  const eq = (x, n = 3) => (exact(x) ? '=' : '\\approx ') + sci(x, n);          // «=5» или «≈5,77»
  const typed = x => sci(x).replace(/\\,/g, '').replace(/\\cdot /, '*').replace(/\^\{(-?\d+)\}/, '^$1');

  // Главная проверка: задача + строка → {ok, soft}
  function check(p, str) {
    try {
      const k = kind(p), a = p.a;
      if (p.ph && (k === 'num' || k === 'pair' || k === 'set')) return phys(p, k, str);
      if (k === 'num') {
        if (/;/.test(str)) return soft(L('Здесь один ответ.'));
        const n = parse(str.replace(/^\s*[a-zа-я]\s*=\s*/i, '')); if (vars(n).size) return soft(L('Нужно число, без букв.'));
        return checkNum(n, a, p.eps);
      }
      if (k === 'set') {
        if (EMPTY.test(str)) return a.length ? NO : OK;
        const xs = split(str).map(s => parse(s.replace(/^\s*[a-zа-я]\d?\s*=\s*/i, ''))); if (!xs.length) return soft(L('Введи ответ.'));
        if (!a.length) return NO;
        const left = a.slice(); let sf = null;
        for (const n of xs) {
          let hit = -1;
          for (let j = 0; j < left.length; j++) { const r = checkNum(n, left[j], p.eps); if (r.ok) { hit = j; break; } if (r.soft && !sf) sf = r; }
          if (hit < 0) return sf || NO; left.splice(hit, 1);
        }
        return left.length ? soft(L(xs.length === 1 ? 'Это верно, но есть ещё ответ.' : 'Верно, но это ещё не все ответы.')) : OK;
      }
      if (k === 'pair') {
        const xs = split(unwrap(str)).map(s => parse(s.replace(/^\s*[a-zа-я]\d?\s*=\s*/i, '')));
        if (xs.length !== a.p.length) return soft(L('Нужно {0} {1} через точку с запятой.', a.p.length, L.pl ? L.pl(a.p.length, 'число', 'числа', 'чисел') : plural(a.p.length, 'число', 'числа', 'чисел')));
        for (let j = 0; j < xs.length; j++) { const r = checkNum(xs[j], a.p[j], p.eps); if (!r.ok) return r; } return OK;
      }
      if (k === 'int') {
        const x = interval(str), y = interval(a.i);
        if (x.length === y.length && x.every((q, j) => E1(q.a, y[j].a) && E1(q.b, y[j].b))) return x.every((q, j) => !!q.l === !!y[j].l && !!q.r === !!y[j].r) ? OK : soft(L('Числа верные. Проверь скобки: входит ли граница в ответ?'));
        return NO;
      }
      if (k === 'expr') {
        const n = parse(str), m = parse(a.e);
        if (!sameExpr(n, m)) return NO;
        if (a.f === 'prod' && (hasSum(n) || flat(n).length < (a.n || 2))) return soft(L('Выражение верное, но разложи его на множители до конца.'));
        if (a.f === 'sum' && (!expanded(n) || terms(n) > terms(m))) return soft(L('Верно, но раскрой скобки и приведи подобные до конца.'));
        if (a.f === 'short' && str.replace(/\s|\*/g, '').length > Math.ceil(a.e.replace(/\s|\*/g, '').length * 1.5) + 2) return soft(L('Верно, но можно записать короче.'));
        return OK;
      }
      return NO;
    } catch (e) { return soft(e.message || L('Проверь запись.')); }
  }

  // Правильный ответ как TeX
  function tex(s) { // строка ответа → TeX
    const P = { '+': 1, '-': 1, neg: 1.5, '*': 2, '/': 9, '^': 4 };
    const go = n => {
      const w = (m, k) => (P[m.o] || 9) < k ? `\\left(${go(m)}\\right)` : go(m);
      switch (n.o) {
        case 'n': return n.pi ? '\\pi ' : num(n.v);
        case 'v': return n.v;
        case '+': return go(n.a) + '+' + w(n.b, 1.2); case '-': return go(n.a) + '-' + w(n.b, 1.6);
        case 'neg': return '-' + w(n.a, 1.6);
        case '*': return w(n.a, 2) + (n.b.o === 'n' && !n.b.pi || n.b.o === '/' ? '\\cdot ' : '') + w(n.b, 2.1);
        case '/': return `\\frac{${go(n.a)}}{${go(n.b)}}`;
        case '^': return (n.a.o === 'n' || n.a.o === 'v' ? go(n.a) : `\\left(${go(n.a)}\\right)`) + `^{${go(n.b)}}`;
        case 'f': return n.f === 'sqrt' ? `\\sqrt{${go(n.a)}}` : `\\${n.f} ${w(n.a, 2)}`;
      }
    };
    return go(parse(s));
  }
  function nice(x) { // число → TeX: целое, дробь, корень, доля π
    if (Number.isInteger(x)) return String(x);
    const q = isRat(x); if (q) return finite(q) && Math.abs(x * 1e4 - Math.round(x * 1e4)) < 1e-7 ? num(x) : fr(Math.round(x * q), q);
    const p = isRat(x / Math.PI); if (p && p <= 60) { const k = Math.round(x / Math.PI * p), m = Math.abs(k); return (k < 0 ? '-' : '') + (p === 1 ? (m === 1 ? '' : m) + '\\pi' : R`\frac{${m === 1 ? '' : m}\pi}{${p}}`); }
    for (const b of [2, 3, 5, 6, 7, 10, 11, 13, 15]) { const k = isRat(x / Math.sqrt(b)); if (k && k <= 60) { const m = Math.round(x / Math.sqrt(b) * k), z = Math.abs(m); const top = (z === 1 ? '' : z) + `\\sqrt{${b}}`; return (m < 0 ? '-' : '') + (k === 1 ? top : `\\frac{${top}}{${k}}`); } }
    return num(x, 4);
  }
  function show(p) {
    if (p.at) return p.at;
    const k = kind(p), a = p.a;
    if (k === 'opts') return p.opts[0];
    if (p.ph && k === 'num') return '$' + eq(a).replace(/^=/, '') + '$';
    if (p.ph && (k === 'set' || k === 'pair')) return '$' + (k === 'set' ? a : a.p).map(x => sci(x)).join(';\\ ') + '$';
    if (k === 'num') return '$' + (p.eps ? num(a) : nice(a)) + '$';
    if (k === 'set') return a.length ? '$' + a.slice().sort((x, y) => x - y).map(nice).join(';\\ ') + '$' : L('корней нет');
    if (k === 'pair') return '$(' + a.p.map(nice).join(';\\ ') + ')$';
    if (k === 'int') { const I = interval(a.i); return I.length ? '$' + a.i.replace(/\{([^}]*)\}/g, '〈$1〉').replace(/∞/g, '\\infty ').replace(/∪/g, '\\cup ').replace(/√(\d+)/g, '\\sqrt{$1}').replace(/(-?)(\d+)\/(\d+)/g, '$1\\frac{$2}{$3}').replace(/;/g, ';\\ ').replace(/〈/g, '\\{').replace(/〉/g, '\\}') + '$' : L('решений нет'); }
    if (k === 'expr') return '$' + tex(a.e) + '$';
  }

  /* ---------- Независимая проверка ответов (поле v), нужна тестам ---------- */
  const V = {
    // все корни f на [lo;hi] и только они
    root: (f, lo = -60, hi = 60) => a => {
      const rs = V.find(f, lo, hi); a = a.slice().sort((x, y) => x - y);
      return a.every(x => Math.abs(f(x)) < 1e-6) && rs.length === a.length && rs.every((r, i) => Math.abs(r - a[i]) < 1e-4);
    },
    find(f, lo, hi) {
      const N = 24007, h = (hi - lo) / N, rs = [], add = r => { if (r >= lo - 1e-9 && r <= hi + 1e-9 && !rs.some(x => Math.abs(x - r) < 1e-4)) rs.push(r); };
      let p = lo, fp = f(p); if (Math.abs(fp) < 1e-10) add(p);
      let pp = NaN;
      for (let i = 1; i <= N; i++) {
        const x = lo + i * h, y = f(x);
        if (Number.isFinite(fp) && Number.isFinite(y)) {
          if (fp * y < 0) { let a = p, b = x, fa = fp; for (let k = 0; k < 80; k++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } const r = (a + b) / 2; if (Math.abs(f(r)) < 1e-5) add(r); }
          else if (Math.abs(y) < 1e-11) add(x);
          else if (Number.isFinite(pp) && Math.abs(fp) < Math.abs(pp) && Math.abs(fp) <= Math.abs(y)) { let a = x - 2 * h, b = x; for (let k = 0; k < 90; k++) { const m = a + (b - a) / 3, n = b - (b - a) / 3; Math.abs(f(m)) < Math.abs(f(n)) ? b = n : a = m; } const r = (a + b) / 2; if (Math.abs(f(r)) < 1e-9) add(r); }
        } else if (Number.isFinite(fp) !== Number.isFinite(y)) { // край области определения
          let a = p, b = x; for (let k = 0; k < 70; k++) { const m = (a + b) / 2; Number.isFinite(f(m)) === Number.isFinite(fp) ? a = m : b = m; } const r = Math.round((a + b) / 2 * 1e8) / 1e8; for (const z of [r, a, b]) if (Number.isFinite(f(z)) && Math.abs(f(z)) < 1e-6) { add(r); break; }
        }
        pp = fp; p = x; fp = y;
      }
      return rs.sort((x, y) => x - y);
    },
    // промежуток совпадает с условием g(x) (возвращает true/false)
    ineq: (g, lo = -40, hi = 40) => a => {
      const I = interval(a.i); const pts = [];
      for (let i = 0; i <= 8000; i++) pts.push(lo + (hi - lo) * i / 8000 + 1.234e-4);
      for (const p of I) for (const e of [p.a, p.b]) if (Number.isFinite(e)) pts.push(e, e - 1e-4, e + 1e-4);
      for (let i = lo; i <= hi; i++) pts.push(i, i + .5);
      return pts.every(x => !!g(x) === inInt(I, x));
    },
    same: (e, n) => a => sameExpr(parse(a.e), parse(e)),
    int(f, a, b, n = 2000) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; },
    d: (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / 2 / h
  };

  /* ---------- Набор задач для занятия ---------- */
  function make(t, ref) { // ref: 's3' — готовая задача, 'g1:12345' — случайная
    if (ref[0] === 's') return t.tasks[+ref.slice(1)];
    const [g, seed] = ref.slice(1).split(':'); return t.gen[+g](rng(+seed));
  }
  function session(t, seen = [], size = 10, seed = Date.now()) {
    const r = rng(seed), out = [];
    const fresh = t.tasks.map((x, i) => 's' + i).filter(x => !seen.includes(x)), old = t.tasks.map((x, i) => 's' + i).filter(x => seen.includes(x));
    const st = [...fresh, ...r.sh(old)].slice(0, Math.max(size - t.gen.length, Math.ceil(size * .6)));
    st.forEach(x => out.push(x));
    let j = 0; while (out.length < size && t.gen.length) { out.push('g' + (j % t.gen.length) + ':' + r.i(1, 1e9)); j++; }
    const lv = x => { const p = make(t, x); return p.l || 1; };
    return out.map(x => [lv(x) + r.f() * .6, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }

  Object.assign(G, { R, T, X, CATALOG, MORE, TOPICS, BY, STAGES, SUBS, V });
  G.M = { sep: v => { if (v) SEP = v; return SEP; }, rng, gcd, lcm, rd, num, fr, rawfr, poly, sg, pr, plural, parse, ev, vars, check, kind, show, tex, nice, interval, inInt, sameExpr, make, session, close, calc, lexph, sci, eq, typed };
})(typeof window !== 'undefined' ? window : globalThis);
