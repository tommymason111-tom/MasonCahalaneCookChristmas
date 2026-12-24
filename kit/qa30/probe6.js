await sim(1);
console.log('P6', JSON.stringify(await ev(() => { const R = XM.room, n = R.nav, out = {};
  const seen = new Uint8Array(n.free.length), s0 = n.nearestFree(R.start.x, R.start.z - 0.3), st = [s0]; seen[s0] = 1;
  while (st.length) { const c = st.pop(), i = c % n.nx, j = Math.floor(c / n.nx); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n.nx || b >= n.nz) continue; const m = b * n.nx + a; if (n.free[m] && !seen[m]) { seen[m] = 1; st.push(m); } } }
  const pk = R.blockers.filter(b => b.pocket);
  for (const [k, z] of Object.entries(R.zones)) { let tot = 0, fr = 0, re = 0; for (let m = 0; m < n.free.length; m++) { const c = n.center(m); if (c.x > z.x0 && c.x < z.x1 && c.y > z.z0 && c.y < z.z1) { tot++; if (n.free[m]) fr++; if (seen[m]) re++; } }
    out[k] = { box: [z.x0, z.z0, z.x1, z.z1].map(v => +v.toFixed(2)), tot, fr, re, pockets: pk.filter(b => b.x0 > z.x0 && b.x1 < z.x1 && b.z0 > z.z0 && b.z1 < z.z1).length }; }
  out.pk = pk.length; return out; })));
