// Все проверки разом, параллельно: node tests/all.js
const { spawn } = require('child_process'), path = require('path'), { STAGES } = require('./load');
const ids = STAGES.map(s => s.id), W = {}; ids.forEach((x, i) => { (W[i % 4] = W[i % 4] || []).push(x); });
const jobs = [['каталог', ['tools/catalog.js', '--check'], {}], ...Object.values(W).map((g, i) => ['ответы ' + (i + 1), ['tests/verify.js', ...g], {}]), ['перевод', ['tests/en.js'], {}], ['экраны', ['--test', 'tests/ui.test.js'], {}], ...[0, 1, 2, 3, 4, 5, 6, 7].map(p => ['темы ' + (p + 1), ['--test', 'tests/topics.test.js'], { PART: p }])];
let bad = 0, run = 0; const next = () => { if (!jobs.length) return run || process.exit(bad ? 1 : 0); const [n, a, env] = jobs.shift(); run++; let out = ''; const c = spawn(process.execPath, a, { cwd: path.join(__dirname, '..'), env: { ...process.env, ...env } }); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); c.on('close', k => { run--; console.log((k ? 'ОШИБКА ' : 'ок ') + n + (k ? '\n' + out.split('\n').filter(l => !/^#|duration_ms|^\s*(---|\.\.\.|type:)/.test(l)).slice(0, 60).join('\n') : '')); if (k) bad++; next(); }); };
for (let i = 0; i < 4; i++) next();
