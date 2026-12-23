// how often an offer's taken at the first press, with whatever's in the hand and whatever's just gone on. args: place rounds
const kit2 = require('../floorw/kit2.js');
module.exports = async (o) => { const { log, args, bad } = o, place = args[0] || 'sandybay', N = +(args[1] || 3); const pg = await kit2.open({ ...o, place, mode: 'hangry' });
  const r = await pg.evaluate(async (N) => { const F = await import(performance.getEntriesByType('resource').map(e => e.name).find(n => /favours\.js/.test(n))); const M = XM.mode, g = M.g, p = XM.player, S = 1 / 30, out = { ok: 0, no: [], n: 0, never: [] }, h = p.flatHolder; const K = F.TASKS.filter(k => k.replace('2', '') !== g.me);
    for (let r = 0; r < N; r++) for (const key of K) { M.hunger.v = 0.2; if (M.dz) { M.dz.cleanup(); M.dz = null; } let st = false; for (let q = 0; q < 200 && !st; q++) { M.dzWait = q * 0.1; M.dzNext = 1e9; st = M.dzStart(key); if (!st) XM.sim(S); } if (!st) { out.never.push(key); continue; } const d = M.dz; if (d.phase !== 'offer') continue;
      // something in the hand already, one time in two: any loose food about
      let had = null; if (r % 2 && !h.held) { const it = g.items.items.find(i => !i.dead && !i.heldBy && !/^fv/.test(i.type) && i.type !== M.want); if (it) { p.flatGrab(it); had = it.type; } }
      const w = 1 + ((r * 7 + K.indexOf(key) * 3) % 25); for (let i = 0; i < w; i++) XM.sim(S); if (d.phase !== 'offer') { out.no.push([key, 'gone ' + d.phase]); continue; }
      out.n++; const a = d.act(); let t = 0; while (d.phase === 'offer' && t++ < 12) XM.sim(S); if (d.phase === 'do' || d.phase === 'thank') out.ok++; else out.no.push([key, 'act ' + a, 'had ' + had, h.held && h.held.type, h.held && !!h.held.stick, d.it && !!d.it.heldBy, d.it && d.it.dead, d.phase, 'w' + w]); for (let i = 0; i < 20; i++) XM.sim(S); }
    return out; }, N); log(JSON.stringify(r)); if (r.no.length || r.never.length) bad.push('some not taken'); };
