// Загружает ядро и все темы в Node
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
require('../js/core.js'); require('../js/fig.js'); require('../js/figp.js'); require('../js/phys.js');
require('../js/areas.js');
// LOAD=f3,x1 оставляет только эти файлы (и всю основу: e*, more*, f1)
const LO = (process.env.LOAD || '').split(',').filter(Boolean);
const files = FILES.filter(f => !LO.length || /\/(e[1-8]|more\d|f1)\.js/.test(f) || LO.some(x => f.endsWith('/' + x + '.js')));
files.filter(f => fs.existsSync(path.join(root, f))).forEach(f => require('../' + f));
module.exports = { TOPICS, BY, STAGES, M, fig, T, R, K };
