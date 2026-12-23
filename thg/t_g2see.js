// what's near the second gates, in their own coordinates: hedge runs, homes, things (id, place)
const kit = require('/tmp/xm/floorw/kit2.js');
module.exports = async (o) => { const { log } = o, pg = await kit.open({ ...o, place: 'sandybay', extra: '&tex=webp' }); const r = await pg.evaluate(async () => { const P = XM.room.park, g = P.gates[1].g, out = [], inv = (x, z) => { const dx = x - g.x, dz = z - g.z; return [+(dx * Math.cos(g.ry) - dz * Math.sin(g.ry)).toFixed(1), +(dx * Math.sin(g.ry) + dz * Math.cos(g.ry)).toFixed(1)]; }, L = (a, b) => [g.x + a * Math.cos(g.ry) + b * Math.sin(g.ry), g.z - a * Math.sin(g.ry) + b * Math.cos(g.ry)]; await P.near(...L(0, -25), 90);
  for (const h of P.homesNear(...L(0, -30), 45)) out.push('home ' + inv(h.x, h.z) + ' ' + (h.id ?? '') + ' ' + ((h.d || h.m || {}).id || '') + ' size ' + JSON.stringify((h.d || {}).size || ''));
  const seen = {}; for (const s of P.sq.values()) for (const t of s.things) { const q = inv(t.x, t.z); if (Math.abs(q[0]) < 20 && q[1] > -60 && q[1] < 14) (seen[t.id] = seen[t.id] || []).push(q.join(',')); } for (const k in seen) out.push(k + ': ' + seen[k].join('  '));
  const s0 = [...P.sq.values()][0]; out.push('square keys ' + Object.keys(s0).join(' ')); 
  // where you can stand: '.' free, '#' road, 'x' stopped
  for (const f of ['road', 'inside', 'hit', 'blocked', 'solid', 'clear']) out.push(f + ' ' + typeof P[f]);
  out.push('ground y: ' + [[-5, -20], [-10, -22], [-14, -24], [8, -40], [7, -34], [-6, -41]].map(p => p + ' ' + (P.groundY ? P.groundY(...L(...p)) : P.height ? P.height(...L(...p)) : '?')).join(' | ')); out.push(Object.getOwnPropertyNames(Object.getPrototypeOf(P)).join(' ')); return out; }); log('\n' + r.join('\n')); };
