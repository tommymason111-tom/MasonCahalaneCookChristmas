import fs from 'fs'; const [dir, out, ...fl] = process.argv.slice(2); const m = await import('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/tools/suits/shelf.mjs');
const lots = fl.map(f => { const j = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')); return j.out || j; }); console.log(m.put(lots, out).join('\n'));
