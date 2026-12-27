// IS THERE A CAR THERE? carAt(room, x, z, m): the car standing over that spot (or within m of it), wherever it's been driven to; null if there isn't one.
// (the family's cars, and any neighbour's that's been knocked out of its place: crash.js `live`)
// For anything that's about to be put down out of doors, and for things that stand about in the way of one.
const NONE = [];
export function carAt(room, x, z, m = 0) {
  const D = window.XM && window.XM.room === room ? window.XM.driving : null, SC = room.scale || 1, L = D && D.cars ? D.cars : room.cars || [];
  const K = (D && D.crash && D.crash.live) || NONE, n = L.length, N = n + K.length;      // (one list, then the other)
  for (let i = 0; i < N; i++) { const c = i < n ? L[i] : K[i - n], live = !!c.C, C = c.C || {}, cx = live ? c.x : c.x * SC, cz = live ? c.z : c.z * SC, dx = x - cx, dz = z - cz; if (dx * dx + dz * dz > 25) continue;
    const s = Math.sin(c.ry), k = Math.cos(c.ry), f = dx * s + dz * k, r = dx * k - dz * s; if (Math.abs(f) < (C.L || 4.3) / 2 + m && Math.abs(r) < (C.W || 1.85) / 2 + m) return { c, f, r, L: (C.L || 4.3) / 2, W: (C.W || 1.85) / 2 }; }
  return null;
}
// the nearest way out from under it (or from within m of it): { x, z }, or null if there's nothing there
export function outOf(room, x, z, m) { const q = carAt(room, x, z, m); if (!q) return null; const { c } = q, SC = room.scale || 1, live = !!c.C, cx = live ? c.x : c.x * SC, cz = live ? c.z : c.z * SC, s = Math.sin(c.ry), k = Math.cos(c.ry); let { f, r } = q; if (q.W + m - Math.abs(r) <= q.L + m - Math.abs(f)) r = (r < 0 ? -1 : 1) * (q.W + m + 0.02); else f = (f < 0 ? -1 : 1) * (q.L + m + 0.02); return { x: cx + f * s + r * k, z: cz + f * k - r * s }; }
