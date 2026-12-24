// Правильный ответ в том виде, как его ввёл бы человек
module.exports = (M, p) => {
  if (p.in) return p.in; const one = x => { if (p.ph) return M.typed(x); if (p.eps) return String(M.rd(x, 6)).replace('.', M.sep()); return M.nice(x).replace(/\\frac\{([^{}]*(?:\{[^{}]*\})?[^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{(\d+)\}/g, '√($1)').replace(/\\pi/g, 'π').replace(/^(-?)\((\d+)\)\/\((\d+)\)$/, '$1$2/$3'); };
  const k = M.kind(p), a = p.a; return k === 'num' ? one(a) : k === 'set' ? (a.length ? a.map(one).join('; ') : 'нет') : k === 'pair' ? a.p.map(one).join(';') : k === 'int' ? a.i : a.e;
};
