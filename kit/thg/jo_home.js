// lists what's solid out of doors at a house: args: place
module.exports = async ({ fresh, url, log, ready, args }) => { const pg = await fresh(); await pg.goto(url('?go=1&me=tommy&place=' + args[0] + '&mode=roam')); await ready(pg);
  const r = await pg.evaluate(() => { const X = XM, R = X.room, L = []; const f = v => v === undefined ? null : typeof v === 'number' ? +v.toFixed(2) : v; const ind = (b) => { for (const x of [b.x0 - 0.15, (b.x0 + b.x1) / 2, b.x1 + 0.15]) for (const z of [b.z0 - 0.15, (b.z0 + b.z1) / 2, b.z1 + 0.15]) if (R.indoors(x, z)) return 1; return 0; };
    for (const b of R.blockers) { if (b.soft || b.park || b.pocket) continue; const i = ind(b); if (i) continue; L.push([f(b.x0), f(b.x1), f(b.z0), f(b.z1), f(b.y0), f(b.y1), Object.keys(b).filter(k => !/^[xyz][01]$/.test(k)).join()]); }
    return { L, B: R.bounds, O: R.outer, S: R.scale, start: [f(X.player.head.x), f(X.player.head.z)], eye: X.player.eyeH, n: R.blockers.length, solid: X.g && X.g.solid ? X.g.solid.done : Object.keys(X).join() }; });
  log(JSON.stringify({ ...r, L: r.L.length })); for (const b of r.L.sort((a, b) => a[5] - b[5])) log(JSON.stringify(b)); };
