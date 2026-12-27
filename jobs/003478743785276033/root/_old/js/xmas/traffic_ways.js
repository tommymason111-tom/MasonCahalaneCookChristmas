// WHERE THE NEIGHBOURS' CARS GO (traffic.js): the park's own roads (levels/parkroads.js, as the sat nav has them), turned into the line a car's front wheels follow. It's on the left, it's smooth
// round the bends, and each bit of it knows how fast is sensible there.
//
//   W = new Ways(map, park)      map: satnav.js's Roads
//   a road each way is a number: 2i along edge i, 2i + 1 back down it
//   W.lane(d)                    the whole of one, end to end: { x, z, tx, tz (Float32Arrays), n, ds, len }
//   W.leg(p, d)                  off the end of p, round the corner and down d to its give-way line (p: -1, just down d): a lane with { v: how fast, cut: how much of it's the corner, turn: which way and how far round
//                                (left +), node: what's at the end of it, off: add this to a place on it for the place on the lane }. Made once, and kept
//   W.next(d, x, z)              which road to take at the end of d (nearer to x, z sooner than further off; never back the way it came)
//   W.route(d, to)               the shortest way from the end of d to road `to`: a list, or null
//   W.near(x, z, fx, fz)         the nearest lane going the way you're facing: { d, i, dist }
//   W.drive(e, K)                off a drive and on to the road: the line the back wheels follow (W.drive's own note says how), or null
//   W.clash(a, b)                would a car on leg a and one on leg b meet in the middle?
const STEP = 0.8, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), GRIP = 1.7, EASE = 1.3, TOP = 6.6;      // (metres a second: 15 mph. The sign says 5)
const V3 = { x: 0, z: 0, set(x, y, z) { this.x = x; this.z = z; return this; } };
// where something stands a bit into the road (found by trying a car at every metre of every one): that lane, from here to there along it, goes this much nearer the middle
const ROUND = { 33: [[197, 205, 0.25]], 34: [[112, 124, 0.38]], 47: [[247, 261, 0.36], [315, 327, 0.2]], 52: [[48, 62, 0.3], [79, 111, 0.24]], 53: [[105, 138, 0.5]], 55: [[8, 19, 0.32]], 72: [[16, 22, 0.4]], 107: [[274, 280, 0.2]], 172: [[15, 23, 0.16]] };      // (52 and 53: past Nan's own front, where the family leave theirs in the road)

// evenly spaced points along a line of them, with which way it goes at each, and how sharply it bends
function even(X, Z, m) {
  const cum = new Float32Array(m); for (let i = 1; i < m; i++) cum[i] = cum[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]); const len = cum[m - 1], n = Math.max(3, Math.round(len / STEP) + 1), ds = len / (n - 1), x = new Float32Array(n), z = new Float32Array(n); let k = 1;
  for (let i = 0; i < n; i++) { const s = i * ds; while (k < m - 1 && cum[k] < s) k++; const t = clamp((s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1), 0, 1); x[i] = X[k - 1] + (X[k] - X[k - 1]) * t; z[i] = Z[k - 1] + (Z[k] - Z[k - 1]) * t; }
  return ways({ x, z, n, ds, len }); }
function ways(L) { const { x, z, n } = L, tx = L.tx = new Float32Array(n), tz = L.tz = new Float32Array(n); for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = x[b] - x[a], dz = z[b] - z[a], l = Math.hypot(dx, dz) || 1; tx[i] = dx / l; tz[i] = dz / l; } return L; }
// a curve from one spot to another, going the way it's told to at both ends. (The corner of two straights: as round as there's room for)
function curve(ax, az, atx, atz, bx, bz, btx, btz, X, Z) {
  const dx = bx - ax, dz = bz - az, D = Math.hypot(dx, dz), cr = atx * btz - atz * btx, dot = atx * btx + atz * btz, th = Math.atan2(Math.abs(cr), dot); let h = D * 0.36, g = h;
  if (th > 0.3) { const a = (dx * btz - dz * btx) / cr, b = (dx * atz - dz * atx) / cr * -1, k = 4 / 3 * Math.tan(th / 4) / Math.tan(th / 2); if (a > 0.5 && b > 0.5) { h = Math.min(a * k, D); g = Math.min(b * k, D); } }
  const n = Math.max(6, Math.ceil(D / 0.3)); for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, E = t * t * t; X.push(A * ax + B * (ax + atx * h) + C * (bx - btx * g) + E * bx); Z.push(A * az + B * (az + atz * h) + C * (bz - btz * g) + E * bz); } }
// how fast it can be taken: no harder round a bend than you'd carry a cake, and slowing down for it in time
export function speeds(L, end = TOP) { const { n, ds, tx, tz } = L, v = L.v = new Float32Array(n); let k = 0; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), t = Math.abs(Math.atan2(tx[a] * tz[b] - tz[a] * tx[b], tx[a] * tx[b] + tz[a] * tz[b])) / ((b - a) * ds); if (t > k) k = t; v[i] = Math.max(1.7, Math.min(TOP, Math.sqrt(GRIP / Math.max(t, 1e-3)))); } L.r = 1 / Math.max(k, 1e-3); v[n - 1] = Math.min(v[n - 1], end); for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * EASE * ds)); return L; }

export class Ways {
  constructor(map, P) {
    this.map = map; this.P = P; this.lanes = []; this.goes = []; this.legs = new Map(); this.clashes = new Map(); const E = map.edges, N = map.nodes.length, B = P.outer, ok = this.ok = E.map((e, i) => { if (e.shut) return false; for (let k = 0; k < e.L.length; k += 2) if (e.L[k] < B.x0 + 5 || e.L[k] > B.x1 - 5 || e.L[k + 1] < B.z0 + 5 || e.L[k + 1] > B.z1 - 5) return false; return true; });
    // (a road that only goes to a dead end: nobody's sent down it, there's nowhere to turn round)
    for (let go = true; go;) { go = false; const n = new Array(N).fill(0); E.forEach((e, i) => { if (ok[i]) { n[e.a]++; n[e.b]++; } }); E.forEach((e, i) => { if (ok[i] && e.a !== e.b && (n[e.a] < 2 || n[e.b] < 2)) { ok[i] = false; go = true; } }); }
    this.out = Array.from({ length: N }, () => []); E.forEach((e, i) => { if (ok[i]) { this.out[e.a].push(2 * i); this.out[e.b].push(2 * i + 1); } }); this.all = this.out.flat();
    // (how far back from the middle of a junction you wait, and whether it's one at all or only where two roads' names meet)
    this.back = map.at.map((L, i) => { const hw = L.map(k => E[k].hw); return L.length < 3 ? 3.5 : Math.max(...hw) + 4.4; }); this.many = map.at.map(L => L.length > 2); }
  end(d) { const e = this.map.edges[d >> 1]; return d & 1 ? e.a : e.b; }
  start(d) { const e = this.map.edges[d >> 1]; return d & 1 ? e.b : e.a; }
  trim(node, d) { return Math.min(this.back[node], this.map.edges[d >> 1].len * 0.42); }
  lane(d) {
    const had = this.lanes[d]; if (had) return had; const e = this.map.edges[d >> 1], n = Math.max(3, Math.round(e.len / STEP)), X = new Float32Array(n + 1), Z = new Float32Array(n + 1); for (let i = 0; i <= n; i++) { this.map.point(e, (d & 1 ? n - i : i) * e.len / n, V3); X[i] = V3.x; Z[i] = V3.z; }
    for (let go = 0; go < 9; go++) { let ax = X[0], az = Z[0]; for (let i = 1; i < n; i++) { const x = X[i], z = Z[i]; X[i] = (ax + 2 * x + X[i + 1]) / 4; Z[i] = (az + 2 * z + Z[i + 1]) / 4; ax = x; az = z; } }      // (the map's corners, rounded off)
    const M = ways({ x: X, z: Z, n: n + 1 }), o = clamp(e.hw * 0.47, 1.2, 2.1), A = [], C = []; for (let i = 0; i <= n; i++) { let q = o; for (const [a, b, by] of ROUND[d] || []) { const f = clamp(1 - Math.max(a - i, i - b) / 7, 0, 1); q -= by * f * f * (3 - 2 * f); } A.push(X[i] + M.tz[i] * q); C.push(Z[i] - M.tx[i] * q); } const L = even(A, C, n + 1); L.hw = e.hw; L.o = o; L.x0 = Math.min(...L.x); L.x1 = Math.max(...L.x); L.z0 = Math.min(...L.z); L.z1 = Math.max(...L.z); return this.lanes[d] = L; }
  // is any of a lane within so far of a place? (most of them can be left out straight away)
  by(L, x, z, far) { return x > L.x0 - far && x < L.x1 + far && z > L.z0 - far && z < L.z1 + far; }
  // which of its points a lane's corner ends at, and which it stops at for the next one
  from(d) { return Math.round(this.trim(this.start(d), d) / this.lane(d).ds); }
  to(d) { const L = this.lane(d); return Math.min(L.n - 1, Math.max(this.from(d) + 2, Math.round((L.len - this.trim(this.end(d), d)) / L.ds))); }
  leg(p, d) {
    const key = (p + 1) * 512 + d, had = this.legs.get(key); if (had) return had; const L = this.lane(d), X = [], Z = [], a = this.start(d), b = this.end(d), i0 = p < 0 ? 0 : this.from(d), c0 = i0 * L.ds, i1 = this.to(d); let cut = 0, turn = 0;
    if (p >= 0) { const Q = this.lane(p), j = this.to(p); curve(Q.x[j], Q.z[j], Q.tx[j], Q.tz[j], L.x[i0], L.z[i0], L.tx[i0], L.tz[i0], X, Z); for (let i = 1; i < X.length; i++) cut += Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]); turn = Math.atan2(Q.tz[j] * L.tx[i0] - Q.tx[j] * L.tz[i0], Q.tx[j] * L.tx[i0] + Q.tz[j] * L.tz[i0]); }
    for (let i = p < 0 ? i0 : i0 + 1; i <= i1; i++) { X.push(L.x[i]); Z.push(L.z[i]); } const G = speeds(even(X, Z, X.length)); Object.assign(G, { p, d, cut, turn, node: b, from: a, off: c0 - cut, hw: L.hw, o: L.o }); this.legs.set(key, G); return G; }
  // where you can go at the end of d: not back the way you came, nor round anything no car could get round in one
  on(d) { const had = this.goes[d]; if (had) return had; const L = this.out[this.end(d)].filter(q => q !== (d ^ 1)), M = L.filter(q => this.leg(d, q).r > 3.1); return this.goes[d] = M.length ? M : L; }
  next(d, x, z) { const L = this.on(d), N = this.map.nodes; let best = -1, bc = Infinity; for (const q of L) { const e = this.map.edges[q >> 1]; this.map.point(e, e.len / 2, V3); const n = N[this.end(q)], far = Math.max(0, Math.min(Math.hypot(V3.x - x, V3.z - z), Math.hypot(n[0] - x, n[1] - z)) - 45), c = far + Math.random() * 60; if (c < bc) { bc = c; best = q; } } return best; }
  route(d, to) { if (d === to) return []; const cost = new Map([[d, 0]]), from = new Map(), left = new Set([d]); for (let go = 0; go < 400 && left.size; go++) { let k = -1, c = Infinity; for (const q of left) if (cost.get(q) < c) { c = cost.get(q); k = q; } left.delete(k); if (k === to) { const L = []; for (let q = to; q !== d; q = from.get(q)) L.unshift(q); return L; } for (const q of this.on(k)) { const w = c + this.map.edges[q >> 1].len; if (w < (cost.get(q) ?? Infinity)) { cost.set(q, w); from.set(q, k); left.add(q); } } } return null; }
  near(x, z, fx, fz, far = 60) { let b = null, bd = far; for (const d of this.all) { const L = this.lane(d); if (!this.by(L, x, z, bd)) continue; for (let i = 0; i < L.n; i += 2) { const q = Math.hypot(L.x[i] - x, L.z[i] - z); if (q < bd && L.tx[i] * fx + L.tz[i] * fz > 0) { bd = q; b = b || {}; b.d = d; b.i = i; b.dist = q; } } } return b; }
  clash(a, b) { if (a === b || a.p === b.p) return false; const k = a.p * 1e6 + a.d * 3e3 + b.p + b.d * 1e9, had = this.clashes.get(k); if (had !== undefined) return had; const n = (L) => Math.min(L.n, Math.ceil((L.cut + 2.5) / L.ds)), A = n(a), B = n(b); let hit = a.d === b.d; for (let i = 0; i < A && !hit; i++) for (let j = 0; j < B; j++) if (Math.abs(a.x[i] - b.x[j]) + Math.abs(a.z[i] - b.z[j]) < 3.6 && Math.hypot(a.x[i] - b.x[j], a.z[i] - b.z[j]) < 2.6) { hit = true; break; } this.clashes.set(k, hit); return hit; }

  // OFF A DRIVE. It's one line, for the back wheels (a car always points the way its back wheels are going), from where it's parked to the near side of the road; and up it again when it comes home, the same line the
  // other way about. Parked nose out it's driven out forwards; nose in it's backed out, round so that it's facing the right way. -> { d, at: how far along the lane its back wheels end up, x, z, h: which way it's
  // pointing at each spot, n, ds, len, way: 1 forwards, -1 backwards, wait }
  drive(e, K) {
    const wb = K.front - K.rear, bx = e.x + e.s * K.rear, bz = e.z + e.c * K.rear, fx = e.x + e.s * K.front, fz = e.z + e.c * K.front; let best = null, bd = 17;
    for (const d of this.all) { const L = this.lane(d), E = this.map.edges[d >> 1]; if (!this.by(L, e.x, e.z, bd)) continue; for (let i = 0; i < L.n; i++) { const dx = e.x - L.x[i], dz = e.z - L.z[i], q = Math.hypot(dx, dz); if (q >= bd) continue; const side = dx * L.tz[i] - dz * L.tx[i]; if (side < 0.4) continue; bd = q; best = { d, i, L, hw: E.hw }; } }      // (side: it's on the left of that lane, so nobody has to cross over)
    if (!best) return null; const { d, i, L } = best, way = Math.hypot(fx - L.x[i], fz - L.z[i]) < Math.hypot(bx - L.x[i], bz - L.z[i]) ? 1 : -1, ux = e.s * way, uz = e.c * way, vx = L.tx[i] * way, vz = L.tz[i] * way, cr = ux * vz - uz * vx, dot = ux * vx + uz * vz, X = [bx], Z = [bz]; let at;
    if (Math.abs(cr) > 0.45) { const dx = L.x[i] - bx, dz = L.z[i] - bz, a = (dx * vz - dz * vx) / cr, r = Math.min(5.2, a - 0.2); if (a < 2.6 || a > 24) return null; const s = (bx + ux * a - L.x[i]) * L.tx[i] + (bz + uz * a - L.z[i]) * L.tz[i]; at = i * L.ds + s + way * Math.max(r, 4.4); const j = Math.round(at / L.ds); if (j < 2 || j > L.n - 3) return null; if (a > r + 0.1) { X.push(bx + ux * (a - r)); Z.push(bz + uz * (a - r)); } curve(bx + ux * (a - r), bz + uz * (a - r), ux, uz, L.x[j], L.z[j], L.tx[j] * way, L.tz[j] * way, X, Z); at = j * L.ds; }
    else { if (dot < 0) return null; at = i * L.ds + (K.rear + 9) * way; const j = Math.round(at / L.ds); if (j < 2 || j > L.n - 3) return null; curve(bx, bz, ux, uz, L.x[j], L.z[j], L.tx[j] * way, L.tz[j] * way, X, Z); at = j * L.ds; }
    if (at + wb > L.len - this.trim(this.end(d), d) - 3 || at < this.trim(this.start(d), d) - 1) return null;      // (not out into the middle of a junction)
    const G = even(X, Z, X.length), h = new Float32Array(G.n); for (let k = 0; k < G.n; k++) h[k] = Math.atan2(G.tx[k] * way, G.tz[k] * way); h[0] = Math.atan2(e.s, e.c);
    // (wait: how far along it can come with all of it still off the road. That's where it stops and looks)
    let wait = 0; for (let k = 0; k < G.n; k++) { const s = Math.sin(h[k]), c = Math.cos(h[k]); let ok = true; for (const v of [wb + 0.85, -0.95]) { const px = G.x[k] + s * v, pz = G.z[k] + c * v; if ((px - L.x[i]) * L.tz[i] - (pz - L.z[i]) * L.tx[i] < 1.3) { ok = false; break; } } if (!ok) break; wait = k * G.ds; }
    return { d, at, x: G.x, z: G.z, h, n: G.n, ds: G.ds, len: G.len, way, wait }; }
}
export { curve, even, TOP };
