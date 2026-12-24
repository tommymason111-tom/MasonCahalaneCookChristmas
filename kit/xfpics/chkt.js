// the text inside t_xfl_vr.js's template is real code: does it parse?
const s = require('fs').readFileSync(process.argv[2], 'utf8'), a = 'const mine = `', i = s.indexOf(a) + a.length, j = s.indexOf('`;', i); console.log(i, j); new Function(s.slice(i, j) + '};'); console.log('parses');
