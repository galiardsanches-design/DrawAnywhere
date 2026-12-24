// Собирает js/catalog.js: по каждой теме название, цель и в каких файлах она лежит. node tools/catalog.js [--check]
// Файлы, которые дополняют одни и те же темы, попадают в одну группу и грузятся вместе.
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..');
function build() {
  const c = vm.createContext({ console, TextDecoder, TextEncoder }); c.window = c; const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), c, { filename: f });
  ['js/core.js', 'js/fig.js', 'js/figp.js', 'js/phys.js', 'js/areas.js'].forEach(run);
  const size = t => [t.say.length, t.rule.length, t.ex.length, t.tog.length, (t.cmp || '').length, (t.life || []).length, t.teach ? 1 : 0, (t.oops || []).length, t.gen.length, t.tasks.length].join(), was = {}, own = {}, up = {};
  const top = f => up[f] === f ? f : (up[f] = top(up[f]));
  for (const f of c.FILES) {
    if (!fs.existsSync(path.join(root, f))) continue; run(f); up[f] = f;
    for (const t of c.TOPICS) { const n = size(t); if (was[t.id] !== n) { if (own[t.id]) up[top(f)] = top(own[t.id]); else own[t.id] = f; was[t.id] = n; } }
  }
  const files = Object.keys(up), heads = [...new Set(files.filter(f => c.TOPICS.some(t => top(own[t.id]) === top(f))).map(top))], packs = heads.map(h => files.filter(f => top(f) === h));
  const list = c.TOPICS.map(t => [t.id, t.st, t.s, t.t, t.goal, t.need, heads.indexOf(top(own[t.id]))]);
  return '// Сделано командой node tools/catalog.js, руками не править\nCATALOG(' + JSON.stringify(packs) + ', [\n' + list.map(x => JSON.stringify(x)).join(',\n') + '\n]);\n';
}
// Английские названия (tools/titles.en.json) и номера групп, для которых переведены все файлы
function buildEn(ru) {
  const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'titles.en.json'), 'utf8')), packs = JSON.parse(ru.match(/CATALOG\((\[\[.*?\]\]), \[\n/)[1]);
  const done = packs.map((a, i) => a.every(f => fs.existsSync(path.join(root, f.replace('content/', 'content/en/')))) ? i : -1).filter(i => i >= 0);
  return '// Сделано командой node tools/catalog.js, руками не править\nif (window.LANG === \'en\') { window.EN_PACKS = ' + JSON.stringify(done) + '; window.CAT_EN = {\n' + Object.entries(T).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}; }\n';
}
const out = path.join(root, 'js/catalog.js'), s = build(), outEn = path.join(root, 'js/catalog.en.js'), sEn = buildEn(s);
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== s || fs.readFileSync(outEn, 'utf8') !== sEn) { console.log('js/catalog.js устарел: node tools/catalog.js'); process.exit(1); } console.log('Каталог свежий'); }
else { fs.writeFileSync(out, s); fs.writeFileSync(outEn, sEn); console.log((s.length / 1024).toFixed(0) + ' КБ'); }
