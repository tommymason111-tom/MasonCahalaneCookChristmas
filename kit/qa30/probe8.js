await sim(1);
console.log('P8', await ev(() => { const R = XM.room, n = R.nav; let s = '';
  const seen = new Uint8Array(n.free.length), s0 = n.nearestFree(R.start.x, R.start.z - 0.3), st = [s0]; seen[s0] = 1;
  while (st.length) { const c = st.pop(), i = c % n.nx, j = Math.floor(c / n.nx); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= n.nx || b >= n.nz) continue; const m = b * n.nx + a; if (n.free[m] && !seen[m]) { seen[m] = 1; st.push(m); } } }
  const un = {}; for (let m = 0; m < n.free.length; m++) if (n.free[m] && !seen[m]) { const c = n.center(m); let z = 'out'; for (const [k, q] of Object.entries(R.zones)) if (c.x >= q.x0 && c.x <= q.x1 && c.y >= q.z0 && c.y <= q.z1) { z = k; break; } un[z] = (un[z] || 0) + 1; }
  s += 'unreach4 ' + JSON.stringify(un) + '\n';
  const i0 = Math.floor((-9 - n.x0) / n.cell), i1 = Math.floor((-2 - n.x0) / n.cell), j0 = Math.floor((-8.5 - n.z0) / n.cell), j1 = Math.floor((-2.5 - n.z0) / n.cell);
  for (let j = j0; j <= j1; j++) { let row = (n.center(j * n.nx + i0).y.toFixed(2) + '      ').slice(0, 7); for (let i = i0; i <= i1; i++) { const m = j * n.nx + i; row += !n.free[m] ? '#' : seen[m] ? '.' : 'X'; } s += row + '\n'; }
  s += 'x0 ' + n.center(j0 * n.nx + i0).x.toFixed(2);
  return s; }));
