import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const src = fs.readFileSync(process.argv[2] + '/js/levels/clubin.js', 'utf8'), cut = (n) => { const i = src.indexOf('\n  ' + n + '('); let j = src.indexOf('\n  ', i + 5); while (src.slice(j + 3, j + 5) === '  ') j = src.indexOf('\n  ', j + 3); return src.slice(i, j); };
const SP = await import(pathToFileURL(process.argv[2] + '/js/levels/clubspec.js')); console.log(Object.keys(SP).join(' ').slice(0, 300));
