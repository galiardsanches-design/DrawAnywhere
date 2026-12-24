// Текст тем → HTML: абзацы, списки, **жирный**, $формулы$, @@рисунки@@
(function (G) {
  'use strict';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // |-5|: без скобок KaTeX считает минус вычитанием и ставит лишние пробелы
  const bars = x => { let n = 0; return x.replace(/(\\left|\\right|\\)?\|(-)?/g, (m, p, mi) => { if (p) return m; n++; return n % 2 && mi ? '|{-}' : m; }); };
  const tex = (x, d) => { try { return G.katex.renderToString(bars(x).replace(/(\d),(\d)/g, '$1{,}$2'), { displayMode: !!d, throwOnError: false, strict: false, macros: { ...G.MACROS } }); } catch (e) { return esc(x); } };
  function inline(s) {
    s = s.replace(/\[\[(.+?)\]\](?!\])/g, (_, c) => { CODE.push(c); return '\u0001' + (CODE.length - 1) + '\u0002'; }); return raw(s).replace(/\u0001(\d+)\u0002/g, (_, i) => `<code>${esc(CODE[i])}</code>`);
  }
  const CODE = []; // [[код]] внутри строки
  function raw(s) {
    let o = '', i = 0; const re = /\$\$([^$]+)\$\$|\$([^$]+)\$|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g; let m;
    while ((m = re.exec(s))) { o += esc(s.slice(i, m.index)); i = re.lastIndex; o += m[1] ? `<span class="disp">${tex(m[1], 1)}</span>` : m[2] ? tex(m[2]) : m[4] ? `<em>${raw(m[4])}</em>` : `<strong>${raw(m[3])}</strong>`; }
    return o + esc(s.slice(i));
  }
  // **жирный с $формулой$ внутри** разбираем заранее
  const safe = s => s.replace(/\*\*((?:[^*$]|\$[^$]+\$)+)\*\*/g, (_, x) => x.split(/(\$[^$]+\$)/).map(p => p[0] === '$' ? p : p.trim() ? `**${p}**` : p).join(''));
  function block(s) {
    return safe(String(s)).split(/\n\s*\n/).map(b => {
      b = b.trim(); if (!b) return '';
      const f = b.match(/^@@(\d+)@@$/); if (f) return G.fig.render(+f[1]);
      let h = '', p = [], l = [], num = 0;
      const fp = () => { if (p.length) h += `<p>${inline(p.join('\n'))}</p>`; p = []; }, fl = () => { if (l.length) h += `<${num ? 'ol' : 'ul'}>${l.map(x => `<li>${inline(x)}</li>`).join('')}</${num ? 'ol' : 'ul'}>`; l = []; };
      let disp = 0;
      b.split('\n').forEach(line => {
        const n = (line.match(/\$\$/g) || []).length;
        const li = !disp && line.match(/^(- |\d+[.)] )(?=.*\S)/); if (li) { fp(); const o = li[1] !== '- '; if (l.length && o !== !!num) fl(); num = o; l.push(line.slice(li[1].length)); return; }
        if (!disp && !n) { if (l.length) fl(); p.push(line); return; }
        if (l.length) fl();
        if (!disp && n) { if (/^\$\$/.test(line)) fp(); p.push(line); if (n % 2) disp = 1; else if (/\$\$$/.test(line)) { h += p.join('\n').startsWith('$$') ? `<div class="scroll">${inline(p.join('\n'))}</div>` : `<p>${inline(p.join('\n'))}</p>`; p = []; } return; }
        p.push(line); if (n % 2) { disp = 0; h += `<div class="scroll">${inline(p.join('\n'))}</div>`; p = []; }
      });
      fp(); fl(); return h;
    }).join('');
  }
  const nb = s => String(s).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=(?:₸|см|мм|км|кг|дм|м|г|л|ч|мин|с)(?![а-яё]))/g, '$1\u00a0');
  G.md = { inline: s => inline(safe(nb(s))), block: s => block(nb(s)), tex, esc };
})(typeof window !== 'undefined' ? window : globalThis);
