// modcheck.mjs FOLDER... : reads every script as the browser will (a module), so a name made twice is seen. `node --check file.js` lets that by. Silent = right.
import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path';
let n = 0, bad = 0; const go = (p) => { const s = fs.statSync(p); if (s.isDirectory()) { for (const f of fs.readdirSync(p)) if (f !== '_old' && f !== 'node_modules') go(path.join(p, f)); return; } if (!/\.m?js$/.test(p)) return; n++; try { new vm.SourceTextModule(fs.readFileSync(p, 'utf8'), { identifier: p }); } catch (e) { bad++; console.log('BAD', p, e.message); } };
for (const p of process.argv.slice(2)) go(p); console.error(`${n} read, ${bad} bad`); process.exit(bad ? 1 : 0);
