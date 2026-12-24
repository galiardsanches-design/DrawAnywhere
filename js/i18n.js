// Язык и тема оформления. Русский по умолчанию, английский включается в настройках.
// L('Русская строка {0}', x) отдаёт перевод из js/en.js или саму строку. Тексты уроков лежат отдельно, в content/en
(function (G) {
  'use strict';
  const get = k => { try { return G.localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { G.localStorage.setItem(k, v); } catch (e) { } };
  G.LANG = get('fm-lang') === 'en' ? 'en' : 'ru';
  const S = G.EN_TEXT = {}, N = G.EN_COUNT = {};
  const L = G.L = (s, ...a) => { let t = G.LANG === 'en' && S[s] !== undefined ? S[s] : s; a.forEach((x, i) => { t = t.split('{' + i + '}').join(x); }); return t; };
  L.pl = (n, a, b, c) => { if (G.LANG === 'en') { const w = N[a] || [a, b]; return Math.abs(n) === 1 ? w[0] : w[1]; } n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; };
  L.set = v => put('fm-lang', v);

  // Тема: как в телефоне, светлая или тёмная. На <html> всегда стоит готовое значение
  const root = G.document.documentElement, mq = G.matchMedia ? G.matchMedia('(prefers-color-scheme:dark)') : { matches: false };
  const LOOK = G.LOOK = { get mode() { return get('fm-theme') || 'auto'; }, set mode(v) { put('fm-theme', v); LOOK.apply(); }, get dark() { const m = LOOK.mode; return m === 'dark' || m === 'auto' && mq.matches; }, apply() { root.dataset.theme = LOOK.dark ? 'dark' : 'light'; if (LOOK.on) LOOK.on(); }, get haptic() { return get('fm-haptic') !== '0'; }, set haptic(v) { put('fm-haptic', v ? '1' : '0'); } };
  if (mq.addEventListener) mq.addEventListener('change', () => LOOK.apply());
  LOOK.apply(); root.lang = G.LANG;
})(window);
