// lists what's solid near the clubhouse, by height
module.exports = async ({ fresh, url, log, ready, allIn }) => { const pg = await fresh(); await pg.goto(url('?go=1&me=tommy&place=sandybay&mode=roam')); await ready(pg);
  const r = await pg.evaluate(async () => { const X = XM, P = X.room.park, pl = X.player; const N = P.sq; const out = [];
    pl.rig.position.x = -262; pl.rig.position.z = 60; for (let i = 0; i < 200; i++) { X.sim(1 / 30); if (i % 20 === 0) await new Promise(q => setTimeout(q, 50)); }
    const s = P.sq, L = [], seen = new Set(); for (const q of s.values()) for (const b of q.boxes) { const k = b.x.toFixed(2) + b.z.toFixed(2); if (seen.has(k)) continue; seen.add(k); L.push([+b.x.toFixed(1), +b.z.toFixed(1), +b.w.toFixed(2), +b.d.toFixed(2), +(b.y1 || 0).toFixed(2), b.door ? 'door' : '', b.y0 || 0, b.soft ? 'soft' : '', b.name || b.id || '']); }
    const sol = []; for (const q of s.values()) if (Math.hypot(q.x + 262, q.z - 60) < 90) for (const b of q.sol) sol.push(+b.y1.toFixed(2)); const h = {}; for (const y of sol) h[y] = (h[y] || 0) + 1;
    const at = []; const y = []; return { n: s.size, L, h, posts: [...s.values()].reduce((a, q) => a + q.posts.length, 0), keys: Object.keys(L.length ? [...s.values()].find(q => q.boxes.length).boxes[0] : {}) }; });
  log('squares', r.n, 'posts', r.posts, 'keys', r.keys.join(), 'garden solids by height', JSON.stringify(r.h)); for (const b of r.L.sort((a, b) => a[4] - b[4])) log(JSON.stringify(b)); };
