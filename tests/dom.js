// Приложение в jsdom, без браузера (npm i jsdom)
const assert = require('node:assert'), fs = require('fs'), path = require('path');
const { JSDOM, ResourceLoader } = require('jsdom'), root = path.join(__dirname, '..');
// темы приложение догружает само: отдаём ему файлы с диска
class Disk extends ResourceLoader { fetch(url) { const f = path.join(root, new URL(url).pathname); return fs.existsSync(f) ? Promise.resolve(fs.readFileSync(f)) : Promise.reject(Error('нет файла ' + url)); } }
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<link[^>]*>/g, '').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(path.join(root, f), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`);
const tick = () => new Promise(r => setTimeout(r, 25));
function open(store, more = {}) {
  const errs = [], d = new JSDOM(html, { runScripts: 'dangerously', resources: new Disk(), pretendToBeVisual: true, url: 'https://x.test/', beforeParse(w) { w.TextDecoder = TextDecoder; w.TextEncoder = TextEncoder; w.matchMedia = () => ({ matches: false }); w.scrollTo = () => { }; w.Element.prototype.scrollIntoView = () => { }; w.addEventListener('error', e => errs.push(e.error || e.message)); if (store) w.localStorage.setItem('math-1-11', store); for (const k in more) w.localStorage.setItem(k, more[k]); } });
  const w = d.window, $ = q => w.document.querySelector(q), G = n => w.eval(n);
  const str = require('./str.js');
  return { w, $, G, errs, nav: async h => { w.location.hash = h; await tick(); for (let i = 0; i < 400 && w.document.querySelector('.wait'); i++) await tick(); },
    answer(p) { if (p.opts) { w.document.querySelector('.opt[data-i="0"]').click(); return; } $('#inp').value = str(G('M'), p); $('form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); },
    wrong(p) { if (p.opts) { w.document.querySelector('.opt[data-i="1"]').click(); return; } $('#inp').value = '987654'; $('form').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); } };
}
const clean = (x, t) => { const c = x.$('#app').cloneNode(true); c.querySelectorAll('code, pre').forEach(e => e.remove()); assert.doesNotMatch(c.textContent.replace(/"[^"]*"/g, ''), !/^[fm]?$/.test(x.w.document.body.dataset.s || '') ? /@@|undefined|NaN|\]\]|\[\[/ : /@@|undefined|NaN|\$|\]\]|\[\[/, t); };
module.exports = { open, clean, tick };
