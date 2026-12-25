// the measuring of a person: the old whole way and the new steps, on made-up shapes, must match to the last figure
import fs from 'fs';
const [,, A, B] = process.argv; const cut = (p) => { const s = fs.readFileSync(p + '/js/xmas/moves.js', 'utf8'), i = s.search(/function\*? shap(e|ing)\(r\) \{\n/), j = s.indexOf('\n}', i); return s.slice(i, j + 2); };
const a = cut(A).replace(/^function shape\(r\) \{\n  if \(r\._mvShape\) return r\._mvShape; /, ''), b = cut(B).replace(/^function\* shaping\(r\) \{\n  /, '').replace(/ if \(i % 6000 === 5999\) yield;/, '');
console.log('same sums, but for the waits:', a === b, a.length, b.length);
if (a !== b) { let i = 0; while (a[i] === b[i]) i++; console.log(a.slice(i - 60, i + 160), '\n---\n', b.slice(i - 60, i + 160)); }
