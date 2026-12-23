// Загружает ядро и все темы в Node
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
require('../js/core.js'); require('../js/fig.js');
const html = fs.existsSync(path.join(root, 'index.html')) ? fs.readFileSync(path.join(root, 'index.html'), 'utf8') : '';
const files = [...html.matchAll(/src="(content\/[^"]+)"/g)].map(m => m[1]);
(files.length ? files : fs.readdirSync(path.join(root, 'content')).filter(f => f.endsWith('.js')).sort().map(f => 'content/' + f)).forEach(f => require('../' + f));
module.exports = { TOPICS, BY, STAGES, M, fig, T, R };
