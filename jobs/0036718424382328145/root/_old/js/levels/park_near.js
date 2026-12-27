// RIGHT UP TO IT (park.js push): what stops you out in the park, just as it's drawn. The homes, the parked cars, and the gardens' walls, sheds and fences, each a turned box of
// its own size, so you're stopped at the glass and not by thin air in front of it. (What's no box, the hedges and the water and that, is park.js's: how far off it is, every half a metre)
//
//   new Near(P)              P: the park. It looks after itself: the boxes round a spot are got together the first time you're there, and again when there's more of the park in
//   near.at(x, z)            the boxes round there: { x, z, c, s, x0, x1, z0, z1 (its own frame), y1, base, floor, steps, car }
//   near.push(at, r, up, rc, over, lo)   keeps at { x, z } r metres off every one of them (over: but for what you're jumping over, jump.js. lo: how near you may stand to what's low, in the headset). up: how high you're stood already. A deck or a step that's no more than a stride up doesn't stop you: you're on it
//   near.top(x, z)           how high the deck or the step is that's there (null: neither)
const C = 8, REACH = 1.2, STRIDE = 0.36, TREAD = 0.28, _u = new Float64Array(2);
// (how wide and long each of the parked ones is, and where its roof begins and ends; dream/stolen.py)
const CARS = { 'pc-car-1': [1.725, 3.98], 'pc-car-2': [1.8, 4.5], 'pc-car-3': [1.86, 4.34], 'pc-car-4': [1.63, 3.54] };
const key = (i, j) => (i + 5000) * 10000 + j + 5000;
const local = (b, x, z) => { const dx = x - b.x, dz = z - b.z; _u[0] = dx * b.c - dz * b.s; _u[1] = dx * b.s + dz * b.c; return _u; };
// how high a deck or a flight of steps is at a spot of its own
function high(b, u, v) { if (!b.steps) return b.base + b.y1; const k = b.steps, L = k[1] === 'x' ? b.x1 - b.x0 : b.z1 - b.z0, d = k === '+x' ? u - b.x0 : k === '-x' ? b.x1 - u : k === '+z' ? v - b.z0 : b.z1 - v, n = Math.max(1, Math.round(L / TREAD)); return b.base + b.y1 * (n - Math.min(n - 1, Math.max(0, Math.floor(d / L * n)))) / (n + 1); }

// (is it near enough to a square's middle to be one of its own? And is it further off than r? Asked of everything in the park, each time you come to a new square)
function close(b, x, z) { local(b, x, z); const u = _u[0], v = _u[1], R = C * 0.7072 + REACH; return Math.hypot(Math.max(0, b.x0 - u, u - b.x1), Math.max(0, b.z0 - v, v - b.z1)) < R; }
function off(o, x, z, r) { return Math.abs(o.x - x) > r || Math.abs(o.z - z) > r; }

export class Near {
  constructor(P) { this.P = P; this.m = new Map(); this.n = -1; }
  at(x, z) { const P = this.P, n = P.sq.size * 4 + (P.homes ? 1 : 0) + (P.cars ? 2 : 0); if (n !== this.n) { this.n = n; this.m.clear(); } const i = Math.floor(x / C), j = Math.floor(z / C), k = key(i, j); let L = this.m.get(k); if (!L) { if (this.m.size > 400) this.m.clear(); this.m.set(k, L = this.gather((i + 0.5) * C, (j + 0.5) * C)); } return L; }
  gather(x, z) {
    const P = this.P, out = [], put = (b) => { if (close(b, x, z)) out.push(b); }, homes = P.homes || [...P.sq.values()].flatMap(s => s.homes), far = (o, r) => off(o, x, z, r);
    for (let i = 0; i < homes.length; i++) { const h = homes[i]; if (far(h, h.r + 12)) continue; const c = Math.cos(h.ry), s = Math.sin(h.ry), L = h.d.solids || []; for (const b of L.length ? L : [{ x0: -h.d.size[0] / 2, x1: h.d.size[0] / 2, z0: -h.d.size[1] / 2, z1: h.d.size[1] / 2 }]) if ((b.y0 || 0) < 1.9 && (b.y1 ?? 3) > 0.12) put({ x: h.x, z: h.z, c, s, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y1: b.y1 ?? 3, base: 0, floor: !!b.floor, steps: b.steps || null, home: h }); }
    const cars = P.cars || [...P.sq.values()].flatMap(s => s.things.filter(t => CARS[t.id])); for (let i = 0; i < cars.length; i++) { const t = cars[i], S = CARS[t.id], K = t.stood || t; if (S && !far(K, 14)) put({ x: K.x, z: K.z, c: K.c, s: K.s, x0: -S[0] / 2, x1: S[0] / 2, z0: -S[1] / 2, z1: S[1] / 2, y1: 1.5, base: 0, car: t }); }
    const seen = new Set(); for (const s of P.sq.values()) { const L = s.sol; if (L) for (let i = 0; i < L.length; i++) { const b = L[i]; if (far(b, 24)) continue; const k = Math.round(b.x * 20) + ',' + Math.round(b.z * 20); if (seen.has(k)) continue; seen.add(k); put(b); } }
    return out; }
  push(at, r = 0.22, up = 0, rc = r, over = null, lo = r) {
    const L = this.at(at.x, at.z); if (!L.length) return false; let any = false;
    for (let go = 0; go < 4; go++) { let moved = false; for (let i = 0; i < L.length; i++) { const b = L[i]; let x0 = b.x0, x1 = b.x1, R = b.y1 > 1.6 || b.home ? r : lo; if (b.car) { if (b.car.gone) continue; R = rc; const a = b.car.ajar; if (a < 0) x0 += 0.42; else if (a > 0) x1 -= 0.42; }      // (driven off; or its door's open, and there's room to lean in)
        local(b, at.x, at.z); const u = _u[0], v = _u[1], nu = Math.min(x1, Math.max(x0, u)), nv = Math.min(b.z1, Math.max(b.z0, v)), eu = u - nu, ev = v - nv, d = Math.hypot(eu, ev); if (d >= R - 1e-4) continue; const y = b.floor || b.steps ? high(b, nu, nv) - STRIDE : 0; if (y && y <= up) continue; if (over && !b.car) { R = over.near(b, R, at.x, at.z, 'near', y); if (d >= R - 1e-4) continue; }
        let a, e; if (d > 1e-5) { a = nu + eu / d * R; e = nv + ev / d * R; } else { const l = u - x0, q = x1 - u, f = v - b.z0, g = b.z1 - v, m = Math.min(l, q, f, g); a = m === l ? x0 - R : m === q ? x1 + R : u; e = m === l || m === q ? v : m === f ? b.z0 - R : b.z1 + R; }
        at.x = b.x + a * b.c + e * b.s; at.z = b.z - a * b.s + e * b.c; moved = any = true; } if (!moved) break; }
    return any; }
  top(x, z) { let h = null; const L = this.at(x, z); for (let i = 0; i < L.length; i++) { const b = L[i]; if (!b.floor && !b.steps) continue; local(b, x, z); const u = _u[0], v = _u[1]; if (u < b.x0 || u > b.x1 || v < b.z0 || v > b.z1) continue; const y = high(b, u, v); if (h === null || y > h) h = y; } return h; }
  // (a car's been moved, or put back)
  forget() { this.m.clear(); }
}
