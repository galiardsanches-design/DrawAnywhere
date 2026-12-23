// Русские обозначения для формул
(function (G) {
  const m = { '\\tg': '\\operatorname{tg}', '\\ctg': '\\operatorname{ctg}', '\\arctg': '\\operatorname{arctg}', '\\arcctg': '\\operatorname{arcctg}', '\\lg': '\\operatorname{lg}', '\\le': '\\leqslant', '\\ge': '\\geqslant', '\\R': '\\mathbb{R}', '\\Z': '\\mathbb{Z}', '\\N': '\\mathbb{N}', '\\const': '\\operatorname{const}' };
  if (typeof module !== 'undefined' && module.exports) module.exports = m; else G.MACROS = m;
})(typeof window !== 'undefined' ? window : globalThis);
