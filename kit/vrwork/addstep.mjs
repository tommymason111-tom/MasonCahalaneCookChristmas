// node addstep.mjs file fnNameOrLine minLines: in that function's own top-level statements, `await step();` put in at least every N lines
import fs from 'fs'; import { createRequire } from 'module'; const require = createRequire(import.meta.url);
const acorn = require(process.env.ACORN);
const [file, target, every] = process.argv.slice(2); let src = fs.readFileSync(file, 'utf8'); const ast = acorn.parse(src, { ecmaVersion: 2023, sourceType: 'module', locations: true });
let body = null; const walk = (n) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(walk); return; } if (!n.type) return;
  if (/^\d+$/.test(target)) { if (/Function/.test(n.type) && n.body.type === 'BlockStatement' && n.loc.start.line === +target && !body) body = n.body.body; } else if (n.type === 'FunctionDeclaration' && n.id.name === target) body = n.body.body;
  for (const k in n) if (k !== 'loc') walk(n[k]); }; walk(ast); if (!body) throw new Error('no ' + target);
const lines = src.split('\n'); let last = body[0].loc.start.line, ins = [];
for (const s of body) { const l = s.loc.start.line; if (l - last < +every || s.type === 'FunctionDeclaration' || s.type === 'ReturnStatement') continue; const ind = lines[l - 1].slice(0, s.loc.start.column); if (ind.trim()) continue; ins.push([l, ind]); last = l; }
for (const [l, ind] of ins.reverse()) { let at = l - 1; while (at > 0 && lines[at - 1].trim().startsWith('//')) at--; lines.splice(at, 0, ind + 'await step();'); }
fs.writeFileSync(file, lines.join('\n')); console.log(file, target, ins.length);
