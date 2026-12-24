// Сверяет перевод с оригиналом: node tests/en.js f1 k3 … (без аргументов все файлы из content/en). EN=папка берёт перевод из другой папки
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), DIR = path.resolve(root, process.env.EN || 'content/en');
const katex = require('../vendor/katex/katex.min.js'), rd = f => fs.readFileSync(path.resolve(root, f), 'utf8');
const OLD = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'more1', 'more2', 'x1', 'x2', 'x3', 'x4'];
const file = f => path.join(DIR, f + '.js'), has = f => fs.existsSync(file(f));
function ctx(files, en) {
  const c = vm.createContext({ console, TextDecoder, TextEncoder, structuredClone, URL, setTimeout }); c.window = c; const run = f => vm.runInContext(rd(f), c, { filename: f });
  ['js/core.js', 'js/fig.js', 'js/figp.js', 'js/phys.js', 'js/areas.js', 'js/macros.js'].forEach(run); if (en) vm.runInContext("M.sep('.')", c); files.forEach(run); return c;
}
const args = process.argv.slice(2), list = args.length ? args : fs.existsSync(DIR) ? fs.readdirSync(DIR).map(f => f.slice(0, -3)) : []; let bad = 0;
for (const f of list) {
  const errs = [], er = m => { if (errs.length < 40) errs.push(m); };
  try {
    if (!has(f)) throw Error('нет файла ' + file(f));
    const body = rd(file(f)).replace(/^\s*\/\/.*$/gm, '');
    body.split('\n').forEach((l, i) => { const m = l.match(/.{0,30}[а-яёА-ЯЁ]+.{0,30}/); if (m && !/\/\*ru\*\//.test(l)) er(`строка ${i + 1}: кириллица «${m[0]}»`); });
    const pack = OLD.includes(f) ? OLD : [f], A = ctx(pack.map(x => `content/${x}.js`)), B = ctx(pack.map(x => has(x) ? file(x) : `content/${x}.js`), 1);
    const ids = new Set([...rd(`content/${f}.js`).matchAll(/\b(?:id: '|[XE]\(\s*')([a-z0-9]+)'/g)].map(m => m[1])), J = x => JSON.stringify(x), n = x => (x || []).length;
    let k = 0;
    for (const a of A.TOPICS) {
      if (!ids.has(a.id)) continue; const b = B.BY[a.id]; k++; if (!b) { er(a.id + ': темы нет'); continue; }
      const eq = (x, y, w) => { if (J(x) !== J(y)) er(`${a.id}: ${w}: ${J(x)} ≠ ${J(y)}`.slice(0, 220)); };
      eq(a.st, b.st, 'st'); eq(a.need, b.need, 'need'); ['ex', 'tog', 'tasks', 'gen', 'life', 'oops', 'src'].forEach(w => eq(n(a[w]), n(b[w]), 'число ' + w)); eq(!!a.cmp, !!b.cmp, 'cmp'); eq(!!a.teach, !!b.teach, 'teach');
      if (n(a.src)) eq(a.src.map(x => x[1]), b.src.map(x => x[1]), 'адреса src');
      const pics = s => (String(s).match(/@@\d+@@/g) || []).length; eq(pics(a.say), pics(b.say), 'рисунки в say');
      const task = (x, y, w) => { if (!y) return; eq(x.a, y.a, w + ' ответ'); eq(n(x.opts), n(y.opts), w + ' варианты'); eq(!!x.u, !!y.u, w + ' единица'); eq(n([].concat(x.h || [])), n([].concat(y.h || [])), w + ' подсказки'); eq(x.l, y.l, w + ' трудность'); if (x.k) eq(x.k.filter(q => A.K[q]), y.k.filter(q => A.K[q]), w + ' справочник'); if (y.opts && new Set(y.opts).size !== y.opts.length) er(`${a.id}: ${w}: одинаковые варианты`); };
      a.tasks.forEach((x, i) => task(x, b.tasks[i], 'tasks' + i)); a.tog.forEach((z, i) => b.tog[i] && (eq(n(z.st), n(b.tog[i].st), `tog${i} шаги`), z.st.forEach((x, j) => task(x, b.tog[i].st[j], `tog${i}.${j}`)))); a.ex.forEach((x, i) => b.ex[i] && (eq(n(x.s), n(b.ex[i].s), `ex${i} шаги`), eq(n(x.d), n(b.ex[i].d), `ex${i} дано`)));
      const gens = []; a.gen.forEach((g, i) => { for (let s = 1; s <= 25 && b.gen[i]; s++) { const y = b.gen[i](B.M.rng(s * 7919)); task(g(A.M.rng(s * 7919)), y, `gen${i}`); if (s < 6) gens.push(y); } });
      // формулы и мусор в строках
      const all = []; const walk = x => { if (typeof x === 'string') all.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') Object.keys(x).forEach(q => { if (!['id', 'st', 'src', 'need', 'e', 'i'].includes(q)) walk(x[q]); }); }; walk({ ...b, gen: 0 }); walk(gens);
      for (const s of all) { const t = s.replace(/\[\[.*?\]\]/g, ''); for (const m of 'fkcbgtm'.includes(b.sub) ? t.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g) : []) try { katex.renderToString(m[1] || m[2], { throwOnError: true, strict: false, macros: { ...B.MACROS } }); } catch (e) { er(`${a.id}: формула ${m[0].slice(0, 80)}: ${e.message.slice(0, 60)}`); } if (/undefined|\bNaN/.test(t) && !'pza'.includes(b.sub)) er(`${a.id}: ${t.slice(0, 80)}`); }
    }
    console.log(`${f}: тем ${k}, ${errs.length ? 'ошибок ' + errs.length : 'ошибок нет'}`);
  } catch (e) { errs.push(e.stack.split('\n').slice(0, 3).join(' ')); console.log(f + ': не загрузилось'); }
  errs.forEach(e => console.log('  ' + e)); bad += errs.length;
}
process.exitCode = bad ? 1 : 0;
