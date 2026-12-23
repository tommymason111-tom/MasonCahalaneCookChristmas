// THE GUNS LYING ABOUT THE PARK (dream/guns.js): twenty-odd of them, on benches and verges and by the pool, turning slowly in a soft glow a little off the
// ground, a few of them near wherever it all begins. Each is one drawn thing (a lighter copy; the nearest one's the real thing), and only the ones near you are
// drawn at all. Taken, one comes back after a while.
import * as THREE from 'three';
import * as LOOK from './guns_look.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), BACK = 28, SEE = 62, CLOSE = 7, PLAIN = 1000;
// by name first: [x, z, which]. Then all along the roads
const PLACES = [[-250, 91, 'shotgun'], [-236, 97, 'raygun'], [-268, 171, 'ak'], [-164, 128, 'pistol'], [-468, 99, 'rpg'], [-60, 58, 'ak'], [-17, -101, 'minigun'], [-17, -117, 'raygun'], [40, -26, 'shotgun']], TURN = ['ak', 'raygun', 'shotgun', 'rpg', 'pistol', 'minigun'], NEAR = ['ak', 'shotgun', 'raygun', 'rpg'];
const GLOW = { pistol: [1, 0.86, 0.45], shotgun: [1, 0.62, 0.30], ak: [1, 0.80, 0.35], rpg: [0.62, 1, 0.42], minigun: [0.55, 0.78, 1], raygun: [0.45, 1, 0.86] }, LONG = { pistol: 0.10, shotgun: 0.17, ak: 0.18, rpg: 0.10, minigun: 0.30, raygun: 0.10 }, BIG = { pistol: 1.7, shotgun: 1.1, ak: 1.1, rpg: 0.95, minigun: 0.95, raygun: 1.5 };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V(), _v = V(), _c = V();
export class Lying {
  constructor(d, fx) { this.d = d; this.fx = fx; this.g = new THREE.Group(); this.g.name = 'guns lying about'; this.L = []; this.t = 0; this.hot = null; this.near = null; this.M = {}; this.close = null; }
  // (their light copies: worked out while the rest is fetched)
  async ready(breathe) { for (const id of LOOK.IDS) { const [g, m] = await LOOK.thin(id, PLAIN); const I = this.M[LOOK.outer(id)] = new THREE.InstancedMesh(g, m, 10); I.name = 'gun lying ' + id; I.count = 0; I.visible = false; I.frustumCulled = false; I.userData.live = true; I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.g.add(I); await breathe(); const [f] = await LOOK.thin(id, 0); f.userData.id = id; await breathe(); if (!this.close) { this.close = new THREE.Mesh(f, m); this.close.name = 'gun lying close'; this.close.frustumCulled = false; this.close.visible = false; this.close.matrixAutoUpdate = false; this.close.userData.live = true; this.g.add(this.close); } }
    const R = (await import('../../levels/parkroads.js')).default; this.roads = R; await breathe(); }
  // where they'll all be. The park's fetched a bit at a time as you go about, so each one finds its exact spot when you first come near it
  start(at) {
    this.d.g.scene.add(this.g); this.L.length = 0; for (const [x, z, id] of PLACES) this.add(id, x, z); const O = this.d.g.room.park.outer, C = []; let k = 3;
    // (all along the roads, on one verge and then the other; then the furthest from any that's been chosen, over and over)
    for (const [from, to, , wide, mid] of this.roads.edges) { const e = [...this.roads.nodes[from], ...mid, ...this.roads.nodes[to]]; let left = 14, side = 1; for (let i = 0; i + 3 < e.length; i += 2) { const x0 = e[i], z0 = e[i + 1], dx = e[i + 2] - x0, dz = e[i + 3] - z0, l = Math.hypot(dx, dz); if (l < 0.1) continue; for (; left < l; left += 27) { side = -side; const o = side * ((wide || 5) / 2 + 1.3), x = x0 + dx / l * left - dz / l * o, z = z0 + dz / l * left + dx / l * o; if (x > O.x0 + 6 && x < O.x1 - 6 && z > O.z0 + 6 && z < O.z1 - 6 && Math.hypot(x, z) < 430 && !this.hers(x, z)) C.push([x, z]); } left -= l; } }
    for (let n = 0; n < 17 && C.length; n++) { let b = -1, bi = 0; for (let i = 0; i < C.length; i++) { let m = 1e9; for (const q of this.L) m = Math.min(m, Math.hypot(q.x - C[i][0], q.z - C[i][1])); m *= 1 / (1 + Math.hypot(C[i][0], C[i][1]) / 260); if (m > b) { b = m; bi = i; } } this.add(TURN[k++ % 6], ...C.splice(bi, 1)[0]); }
    // (and a few by where you are)
    const c = this.d.o.driving && this.d.o.driving.now, ry = c ? c.ry : Math.atan2(-this.d.g.player.fwd.x, -this.d.g.player.fwd.z) + Math.PI, P = this.d.g.room.park; NEAR.forEach((id, i) => { for (let j = 0; j < 40; j++) { const a = ry + (i % 2 ? 1 : -1) * (0.25 + Math.random() * (0.5 + j * 0.05)), r = 10 + i * 9 + Math.random() * 6 + j * 0.3, x = at.x + Math.sin(a) * r, z = at.z + Math.cos(a) * r; if (P.clear(x, z) < 0.7 || this.hers(x, z) || this.L.some(q => Math.hypot(q.x - x, q.z - z) < 6)) continue; this.add(id, x, z); break; } }); }
  // (Nan's own plot: none in there)
  hers(x, z) { const H = this.d.guns && this.d.guns.hits; return H ? H.nans({ x, z }) : Math.hypot(x, z) < 24; }
  add(id, x, z) { this.L.push({ id, x, z, y: 0, set: false, on: true, back: 0, ph: Math.random() * 6.28, grown: 1, glow: null, ring: null, d: 1e9, p: V() }); }
  // its exact spot: on a bench if there's one by, or on the nearest clear bit of ground
  settle(q) { const P = this.d.g.room.park; if (P.field('walk', q.x, q.z) === null) return false;      // (not fetched yet)
    let b = null, bd = 13; for (const s of P.sq.values()) if (Math.abs(s.x - q.x) < 50 && Math.abs(s.z - q.z) < 50) for (const t of s.things) if (/^op-bench/.test(t.id)) { const d = Math.hypot(t.x - q.x, t.z - q.z); if (d < bd && !this.hers(t.x, t.z) && !this.L.some(o => o !== q && Math.hypot(o.x - t.x, o.z - t.z) < 2)) { bd = d; b = t; } }
    if (b) { q.x = b.x; q.z = b.z; q.y = (b.y || 0) + P.ground(b.x, b.z) + 0.98; q.set = true; return true; }
    if (P.clear(q.x, q.z) < 0.6) { let ok = false; for (let r = 1; r < 14 && !ok; r += 0.8) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + r, x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r; if (P.clear(x, z) > 0.7 && !this.hers(x, z)) { q.x = x; q.z = z; ok = true; break; } } if (!ok) return false; }
    q.y = P.height(q.x, q.z) + 0.92; q.set = true; return true; }
  // the one that's pointed at, within reach (six metres; from a car, a bit more)
  at(o, d, reach = 6) { let best = null, bk = 0.17; for (const q of this.L) { if (!q.on || !q.set || q.d > 14) continue; _v.subVectors(q.p, o); const l = _v.length(); if (l > reach) continue; const al = _v.dot(d); if (al < 0 && l > 0.5) continue; const off = Math.sqrt(Math.max(0, l * l - al * al)), k = Math.max(0, off - 0.24) / Math.max(l, 0.6); if (k < bk) { bk = k; best = q; } } return best; }
  take(q) { q.on = false; q.back = BACK; q.grown = 0; this.dim(q); if (this.hot === q) this.hot = null; }
  dim(q) { q.glow = this.fx.free(q.glow); q.ring = this.fx.free(q.ring); }
  update(dt, at) {
    this.t += dt; const N = {}; let nb = null, nd = 6.2, cb = null, cd = CLOSE; for (const id in this.M) N[id] = 0;
    for (const q of this.L) { q.d = Math.hypot(q.x - at.x, q.z - at.z); if (!q.on) { q.back -= dt; if (q.back <= 0 && q.d > 9) { q.on = true; q.grown = 0; } else continue; } if (q.d > SEE) { if (q.glow) this.dim(q); continue; } if (!q.set && !this.settle(q)) continue; if (q.grown < 1) q.grown = Math.min(1, q.grown + dt * 2.5); if (q.d < nd) { nd = q.d; nb = q; } if (q.d < cd) { cd = q.d; cb = q; } }
    if (this.hot && this.hot.d < CLOSE + 1 && this.hot.on) cb = this.hot; this.near = nb && this.d.g.player.head && !nb.hide ? nb.id : null; this.close.visible = false;
    for (const q of this.L) { if (!q.on || !q.set || q.d > SEE) continue; const hot = q === this.hot, k = BIG[q.id] * q.grown * (hot ? 1.14 : 1) * Math.min(1, (SEE - q.d) / 6), y = q.y + Math.sin(this.t * 1.7 + q.ph) * 0.05; q.p.set(q.x, y, q.z); _e.set(0, this.t * 0.9 + q.ph, 0.16, 'YXZ'); _q.setFromEuler(_e); _c.set(0, -0.045 * k, LONG[q.id] * k).applyQuaternion(_q); _p.copy(q.p).add(_c); _m.compose(_p, _q, _s.set(k, k, k));
      if (q === cb) { const f = LOOK.far(q.id, 0); if (f) { this.close.geometry = f[0]; this.close.matrix.copy(_m); this.close.matrixWorld.copy(_m); this.close.visible = true; } } else { const I = this.M[q.id]; if (N[q.id] < 10) I.setMatrixAt(N[q.id]++, _m); }
      const c = GLOW[q.id]; if (!q.glow) { q.glow = this.fx.hold(1, q.p, 1.2); q.glow.add = 1; q.glow.pull = -0.5; q.ring = this.fx.hold(3, q.p, 0.8); q.ring.how = 2; q.ring.d.set(0, 1, 0); q.ring.add = 0.8; } const b = 0.5 + 0.5 * Math.sin(this.t * 2.4 + q.ph); q.glow.p.copy(q.p); q.glow.s = (1.15 + 0.12 * b + (hot ? 0.35 : 0) + Math.min(0.9, q.d * 0.014)) * q.grown; this.fx.col(q.glow, c[0], c[1], c[2], (hot ? 0.62 : 0.34 + 0.08 * b) * Math.min(1, (SEE - q.d) / 8)); q.ring.p.set(q.x, q.y - 0.885, q.z); q.ring.s = 0.78 + 0.10 * b + (hot ? 0.2 : 0); this.fx.col(q.ring, c[0], c[1], c[2], hot ? 0.85 : 0.42); }
    for (const id in this.M) { const I = this.M[id], n = N[id]; I.count = n; I.visible = n > 0; if (n) I.instanceMatrix.needsUpdate = true; } }
  stop() { for (const q of this.L) this.dim(q); this.L.length = 0; this.hot = this.near = null; this.g.removeFromParent(); if (this.close) this.close.visible = false; for (const id in this.M) this.M[id].visible = false; }
  dispose() { this.stop(); for (const id in this.M) this.M[id].dispose(); this.M = {}; }
}
