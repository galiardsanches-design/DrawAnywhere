// Снимки экранов в Chrome: node tools/kadry.js <папка> <набор.json>. Нужны puppeteer-core и Chrome (есть на раннере GitHub)
// Набор: [{name, hash, lang, theme, w, h, k (плотность), y (прокрутка), run (код на странице), full}]
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), [out, list] = process.argv.slice(2);
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': (type[path.extname(f)] || 'text/plain') + ';charset=utf-8' }); fs.createReadStream(f).pipe(r); });
// Прогресс для снимков: придуманный ученик, часть уроков пройдена
const seed = { v: 1, t: {}, cur: null, sub: 'k' }, day = Math.floor(Date.now() / 864e5);
const TT = [...fs.readFileSync(path.join(root, 'js/catalog.js'), 'utf8').matchAll(/^\["([^"]+)","(\w)\d+"/gm)].map(m => ({ id: m[1], s: m[2] }));
const by = {}; TT.forEach(t => { const k = t.s === 'e' ? 'm' : t.s; (by[k] = by[k] || []).push(t.id); });
for (const [k, n] of Object.entries({ f: 38, m: 52, k: 11, c: 9, b: 14, g: 5, t: 12, p: 21, a: 17, z: 23, n: 8, r: 6, w: 4, o: 3 })) by[k].slice(0, n).forEach((id, i) => { seed.t[id] = { st: 'done', lv: 1, due: day + 20 + i, ts: 1766000000000 }; });
(async () => {
  await new Promise(r => srv.listen(8123, r)); fs.mkdirSync(out, { recursive: true });
  const b = await require('puppeteer-core').launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--hide-scrollbars', '--force-color-profile=srgb'] }), errs = [];
  for (const s of JSON.parse(fs.readFileSync(list, 'utf8'))) {
    const cx = await b.createBrowserContext(), p = await cx.newPage(); p.on('pageerror', e => errs.push(s.name + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(s.name + ': ' + m.text()); });
    await p.setViewport({ width: s.w || 412, height: s.h || 915, deviceScaleFactor: s.k || 1, hasTouch: true, isMobile: true });
    await p.evaluateOnNewDocument((s, seed) => { localStorage.setItem('fm-lang', s.lang || 'ru'); localStorage.setItem('fm-theme', s.theme || 'light'); if (!s.fresh && !localStorage.getItem('math-1-11')) localStorage.setItem('math-1-11', JSON.stringify({ ...seed, sub: s.sub || seed.sub })); window.Android = { haptic() { }, bars() { }, ready() { }, insets: () => s.in || '30,20' }; }, s, seed);
    await p.goto('http://localhost:8123/' + (s.hash ? '#' + s.hash : ''), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 500));
    if (s.run) { await p.evaluate(s.run); await new Promise(r => setTimeout(r, s.wait || 900)); }
    if (s.y) { await p.evaluate(y => { if (typeof y === 'string') scrollBy(0, document.querySelector(y).getBoundingClientRect().top - 84); else scrollTo(0, y); }, s.y); await new Promise(r => setTimeout(r, 400)); }
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0) errs.push(s.name + ': шире экрана на ' + wide);
    await p.screenshot({ path: path.join(out, s.name + '.png'), fullPage: !!s.full }); await cx.close();
  }
  fs.writeFileSync(path.join(out, 'oshibki.txt'), errs.join('\n') + '\n'); console.log(errs.join('\n') || 'ошибок нет'); await b.close(); srv.close();
})();
