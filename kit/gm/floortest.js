await sim(1);
const res = await ev(() => { const T = XM.THREE, R = XM.room, out = [], fa = R.floorAt || (() => 0);
  for (const c of XM.cast) { c.active = false; c.life = { k: 'none' }; }
  const spots = []; const z = R.zones || {}; for (const k of ['lounge', 'kitchen', 'deck', 'lawn', 'garden', 'dining']) if (z[k]) spots.push([k, (z[k].x0 + z[k].x1) / 2, (z[k].z0 + z[k].z1) / 2]);
  let under = 0, total = 0;
  for (const [k, x, zz] of spots) for (const c of XM.cast) { const nav = R.nav, i = nav ? nav.nearestFree(x, zz) : -1, q = i >= 0 ? nav.center(i) : { x, y: zz };
    c.rag.placeAt(q.x, q.y, Math.random() * 6); for (let i = 0; i < 10; i++) XM.sim(1 / 30);
    c.knockOut('hit'); const a = Math.random() * 6.28, sp = 4 + Math.random() * 10; for (const p of c.rag.list) p.body.velocity.set(Math.cos(a) * sp, -6 + Math.random() * 14, Math.sin(a) * sp);
    let worst = 0; for (let i = 0; i < 75; i++) { XM.sim(1 / 30); for (const p of c.rag.list) { const b = p.body.position, d = fa(b.x, b.z) - b.y; worst = Math.max(worst, d); } }
    total++; if (worst > 0.05) { under++; out.push(k + ' ' + c.id + ' went ' + worst.toFixed(2) + ' under'); } for (let i = 0; i < 90; i++) XM.sim(1 / 30); }
  return 'flings ' + total + ' under the floor ' + under + '\n' + out.slice(0, 10).join('\n'); });
console.log(res);
