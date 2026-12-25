// WHAT THE HOOK STICKS TO (tinsel.js): a wall, the edge or the ridge of a roof, a chimney, a lamp post, a telegraph pole, a tree. The sky's only for where there's nothing.
//
//   stick.find(from, way, on, vel)   -> stick.at, or null (the sky): { x, y, z the very spot, nx, ny, nz the way it faces, post: it's a thing you can whip round, aimed: pointed right at it, how: 'at' | 'post' | 'near' | 'edge' }
//        First whatever's pointed right at. Then any post or tree near the way you're pointing. Then all round the way you're pointing, fifteen degrees or so either way (and more, close to). And last, pointing at the sky (or on a screen,
//        at the ground), the best edge of a roof within reach of the way you're going
//   stick.look(from, way, ...)       the same, but a bit at a time, once a picture: it's always looking, so it knows before you've pulled the trigger, and can show you (a gold ring: it'll stick there. A pale broken one: that'll be the sky)
//   stick.roof(x, z)                 how high what's solid is there. (Tops, tops.js, only knows the park: Nan's own two houses and the whole of Tewkes Road are asked of solid.js, straight down, once for each half metre, and remembered)
import * as THREE from 'three';
import { KINDS } from '../../levels/park_treeshape.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { made } from './shelf.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _w = V(), _u = V(), _v = V(), HIT = {}, H2 = {}, clamp = THREE.MathUtils.clamp, D = Math.PI / 180;
export const REACH = 40;      // (how far off it sticks)
const LOW = 1.7, C = 0.5, N = 184, HALF = 46, SKY = 8.4, UNKNOWN = -99, NEAR = Math.cos(16 * D);
// (Tewkes Road's lamp posts and telegraph poles, in its own plan: tewkes_street.js. It's all made a tenth bigger)
const POSTS = [[4.2, 16.2, 5], [-24, 6.6, 5], [28, 6.6, 5], [-40, 16.2, 5], [-32, 6.55, 7.3], [-7.4, 6.55, 7.3], [17, 6.55, 7.3], [-0.65, 5.12, 3.6, 2]].map(([x, z, y, r = 0.45]) => [x * 1.1, z * 1.1, y, r]);      // (the last of them: the big fir in Nan's front garden. How far round it counts as it)
// (round the way you're pointing: a small ring of looks, then a wider one, then, for what's close, a wider one still)
const ROUND = []; for (const [deg, n, far] of [[6, 6, REACH], [12, 8, REACH], [21, 8, 10]]) for (let i = 0; i < n; i++) ROUND.push([Math.tan(deg * D) * Math.cos((i + deg) / n * 6.2832), Math.tan(deg * D) * Math.sin((i + deg) / n * 6.2832), far, deg]);
const FAN = [0, 12, -12, 24, -24, 37, -37, 52, -52].map(a => [Math.cos(a * D), Math.sin(a * D), Math.abs(a)]);

export class Stick {
  constructor(H, T) { this.H = H; this.T = T; this.B = H.body; this.at = null; this.spot = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, post: false, aimed: false, how: '' }; this.best = { ...this.spot }; this.got = { ...this.spot, on: false, t: -9 }; this.gotWay = V(); this.way = V(); this.from = V(); this.k = 0; this.min = -99; this.score = 0; this.high = null; this.fill = 0; }
  // the marks: gold, it'll stick just there. Pale and broken, that'll be the sky
  load() { const [gold, pale] = made('tinsel', 'marks', () => { const bit = (a, b, t0, t1, n = 10) => new THREE.RingGeometry(a, b, n, 1, t0, t1), gold = [bit(0.17, 0.225, 0, 6.2832, 44), new THREE.CircleGeometry(0.045, 20)], pale = []; for (let i = 0; i < 4; i++) gold.push(bit(0.255, 0.35, i * 1.5708 - 0.13, 0.26, 4)); for (let i = 0; i < 9; i++) pale.push(bit(0.2, 0.222, i * 0.69813, 0.4, 6)); return [mergeGeometries(gold, false), mergeGeometries(pale, false)]; });
    const mk = (g, color, opacity, name) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false, fog: false })); m.visible = false; m.renderOrder = 12; m.userData.live = true; m.name = name; m.raycast = () => {}; return m; };
    this.gold = mk(gold, 0xffd84a, 0.95, 'cord: it sticks there'); this.pale = mk(pale, 0xcfe6ff, 0.6, 'cord: the sky'); return [this.gold, this.pale]; }
  off() { for (const m of [this.gold, this.pale]) if (m) m.visible = false; }
  dispose() { for (const m of [this.gold, this.pale]) if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }

  // ---------------------------------------------------------------- how high it is there
  roof(x, z) { const S = this.H.g.solid; if (!S || !S.done || !(x > -HALF && x < HALF && z > -HALF && z < HALF)) return UNKNOWN; const G = this.high || (this.high = new Float32Array(N * N).fill(NaN)), i = (x + HALF) / C | 0, j = (z + HALF) / C | 0, k = j * N + i, y = G[k]; return y === y ? y : (G[k] = this.down(-HALF + (i + 0.5) * C, -HALF + (j + 0.5) * C)); }
  // (three looks, close together, and the middle one of them: a wire or an aerial's no roof, and a gap in the branches isn't the ground)
  down(x, z) { const S = this.H.g.solid; let a = 0, b = 0; for (let i = 0; i < 3; i++) { const u = x + (i === 1 ? 0.17 : i === 2 ? -0.13 : 0), w = z + (i === 1 ? 0.1 : i === 2 ? 0.16 : 0); _u.set(u, SKY, w); _v.set(u, 0, w); if (!S.hits(_u, _v, SKY + 0.5, H2)) return UNKNOWN; const y = SKY - H2.d; if (i === 0) a = b = y; else if (i === 1) { b = Math.max(a, y); a = Math.min(a, y); } else return Math.max(a, Math.min(b, y)); } return a; }
  // (the rest of it, a little each picture, from the middle outwards, so that it's all known by the time you're over it)
  rest(ms) { const S = this.H.g.solid; if (!S || !S.done || this.fill >= N * N) return; const end = performance.now() + ms, M = N / 2; do { for (let n = 0; n < 6 && this.fill < N * N; n++, this.fill++) { const r = Math.floor((Math.sqrt(this.fill) + 1) / 2), o = this.fill - (2 * r - 1) ** 2, s = 2 * r, q = r ? Math.floor(o / s) : 0, e = r ? o % s : 0, i = M - 1 + (q === 0 ? r : q === 1 ? r - 1 - e : q === 2 ? -r : -r + 1 + e), j = M - 1 + (q === 0 ? -r + 1 + e : q === 1 ? r : q === 2 ? r - 1 - e : -r); if (r && i >= 0 && j >= 0 && i < N && j < N) this.roof(-HALF + (i + 0.5) * C, -HALF + (j + 0.5) * C); } } while (performance.now() < end); }

  // ---------------------------------------------------------------- one look, along a line
  ok(q) { return !!q && q.what !== 'ground' && q.what !== 'leaves' && q.d > 2.4 && q.y - this.B.floor(q.x, q.z) > LOW && q.y > this.min; }
  set(o, q, how, post = false) { o.x = q.x; o.y = q.y; o.z = q.z; o.nx = q.nx; o.ny = q.ny; o.nz = q.nz; o.how = how; o.post = post; o.aimed = how !== 'edge'; return o; }
  ray(from, way, far) { const q = this.B.ray(from, way, far, HIT); if (q && q.tree && q.d > 2.4) { const t = q.tree; q.y = clamp(q.y, t.y + 2.2, t.y + t.h * 0.78); q.nx = from.x - t.x; q.nz = from.z - t.z; const l = Math.hypot(q.nx, q.nz) || 1; q.nx /= l; q.nz /= l; q.ny = 0; q.x = t.x + q.nx * t.trunk; q.z = t.z + q.nz * t.trunk; q.what = 'post'; }
    else if (q && !this.H.g.room.park && q.y > 1.2) for (const t of POSTS) { const x = q.x - t[0], z = q.z - t[1]; if (x * x + z * z < t[3] * t[3]) { q.what = 'post'; q.x = t[0]; q.z = t[1]; q.y = clamp(q.y, 2.2, t[2]); break; } } return this.ok(q) ? q : null; }
  // right at it
  dead(from, way) { const q = this.ray(from, way, REACH); if (!q) return false; this.set(this.best, q, 'at', q.what === 'post'); return true; }
  // a post or a tree by the way you're pointing
  posts(from, way) {
    const P = this.H.g.room.park, l = Math.hypot(way.x, way.z); this.score = 1e9; if (l < 0.15) return false; const see = (x, z, y0, y1, most = NEAR) => { const dx = x - from.x, dz = z - from.z, d = Math.hypot(dx, dz); if (d < 3 || d > REACH) return; const y = clamp(from.y + way.y / l * d, y0, y1); if (y < this.min) return; const L = Math.hypot(d, y - from.y), c = (dx * way.x + (y - from.y) * way.y + dz * way.z) / L; if (c < (d < 10 ? most - 0.03 : most)) return; const s = (1 - c) * 40 + d * 0.004; if (s < this.score) { this.score = s; const o = this.best; o.x = x; o.y = y; o.z = z; o.nx = -dx / d; o.ny = 0; o.nz = -dz / d; o.post = o.aimed = true; o.how = 'post'; } };
    if (P) { const L = P.lamps; if (L && L.at) for (let i = 0; i < L.n; i++) if (Math.abs(L.at[i * 3] - from.x) < REACH) see(L.at[i * 3], L.at[i * 3 + 2], L.at[i * 3 + 1] + 2.4, L.at[i * 3 + 1] + 3.9);
      for (const c of P.forest && P.forest.cells || []) { if (Math.abs(c.x - from.x) > REACH + 17 || Math.abs(c.z - from.z) > REACH + 17) continue; for (const t of c.L) if (!t.small && t.kind < KINDS.length) { const h = KINDS[t.kind].h * t.k; if (h > 3.4) see(t.x, t.z, t.y + 2.2, t.y + h * 0.78, 0.99); } } }
    else for (const p of POSTS) see(p[0], p[1], 2.6, p[2]); if (!(this.score < 1e9)) return false;
    // (and nothing between you and it)
    const o = this.best; _w.set(o.x - from.x, o.y - from.y, o.z - from.z); const L = _w.length(), q = this.B.ray(from, _w.divideScalar(L), L - 0.8, HIT); if (q && q.what !== 'leaves' && q.what !== 'tree' && (q.x - o.x) ** 2 + (q.z - o.z) ** 2 > 5.3) { this.score = 1e9; return false; } return true; }
  // one of the looks round about. (The nearest to where you're pointing wins)
  round(from, way, i) { const [a, b, far, deg] = ROUND[i]; _a.set(-way.z, 0, way.x); if (_a.lengthSq() < 1e-4) _a.set(1, 0, 0); _a.normalize(); _b.crossVectors(_a, way); _w.copy(way).addScaledVector(_a, a).addScaledVector(_b, b).normalize(); const q = this.ray(from, _w, far); if (!q) return; const s = deg + (q.what === 'post' ? 3 : 0) - Math.min(3, (q.y - 2) * 0.6); if (s < this.score) { this.score = s; this.set(this.best, q, 'near', q.what === 'post'); } }
  // the edges of the roofs, the way you're going: the best along each line of a fan
  fan(from, hx, hz, i) { const [c, s, off] = FAN[i], x = hx * c - hz * s, z = hx * s + hz * c, W = this.T.world; for (let d = 4.5; d < 25; d += 1.6) { const X = from.x + x * d, Z = from.z + z * d, y = W.top(X, Z); if (y - this.B.floor(X, Z) < 2.1 || y > 14 || y < this.min) continue; let e = d; for (let k = 0; k < 4; k++) if (W.top(from.x + x * (e - 0.4), from.z + z * (e - 0.4)) > y - 0.7) e -= 0.4; const q = off + Math.abs(d - 13) * 1.2 - Math.min(6, y) * 2; if (q < this.score) { this.score = q; const o = this.best; o.x = from.x + x * (e + 0.12); o.z = from.z + z * (e + 0.12); o.y = W.top(o.x, o.z) - 0.05; o.how = 'edge'; } return; } }
  // (that edge as you'd see it from here: it has to be a place on the outside of something)
  seen(from) { const o = this.best; _w.set(o.x - from.x, o.y - from.y, o.z - from.z); const l = _w.length(); if (l < 3) return false; const q = this.ray(from, _w.divideScalar(l), l + 1.2); if (!q) return false; this.set(o, q, 'edge', q.what === 'post'); return true; }

  // ---------------------------------------------------------------- the whole look: at once, or a bit at a time
  heading(way, vel, face) { let x = way.x, z = way.z, l = Math.hypot(x, z); if (l < 0.3) { if (Math.hypot(vel.x, vel.z) > 2) { x = vel.x; z = vel.z; } else { x = face.x; z = face.z; } l = Math.hypot(x, z) || 1; } this.hx = x / l; this.hz = z / l;
    // (up over the roofs already, there's nothing to swing from down there: only what's higher than he is, or else it's the sky. In the headset, pointing down at one, he means it)
    const P = this.B.pos; this.min = P.y - this.B.floor(P.x, P.z) > 3 && !(this.H.xr && way.y < -0.05) ? P.y + 2 : -99; }
  step(from, way) { const k = this.k++; if (k === 0) return this.dead(from, way) ? 1 : 0; if (k === 1) return this.posts(from, way) ? 1 : 0; if (k < 2 + ROUND.length) { this.round(from, way, k - 2); return (k === 7 || k === 15 || k === 1 + ROUND.length) && this.score < 1e9 ? 1 : 0; } const j = k - 2 - ROUND.length; if (j < FAN.length) { this.fan(from, this.hx, this.hz, j); return 0; } return this.score < 1e9 && this.seen(from) ? 1 : -1; }
  find(from, way, vel, face) {
    const G = this.got; this.k = 0; this.score = 1e9; this.heading(way, vel, face); if (this.dead(from, way)) return this.at = Object.assign(this.spot, this.best); if (this.T.t - G.t < 0.3 && this.gotWay.dot(way) > 0.994) return this.at = G.on ? Object.assign(this.spot, G) : null;
    this.k = 1; let r = 0; while (!(r = this.step(from, way))); this.k = 0; return this.at = r > 0 ? Object.assign(this.spot, this.best) : null; }
  // (so many looks a picture. True: that's the lot, and this.got says)
  look(from, way, vel, face, n = 2) { if (this.k === 0) { this.score = 1e9; this.from.copy(from); this.way.copy(way); this.heading(way, vel, face); } for (; n > 0; n--) { const r = this.step(this.from, this.way); if (!r) continue; this.k = 0; const G = this.got; Object.assign(G, this.best); G.on = r > 0; G.t = this.T.t; this.gotWay.copy(this.way); return true; } return false; }
  // ---------------------------------------------------------------- showing it
  show(on, from, way, eye) { const g = this.gold, p = this.pale, G = this.got; if (!on || this.T.t - G.t > 0.6) { g.visible = p.visible = false; return; }
    if (G.on) { p.visible = false; g.visible = true; _a.set(G.nx, G.ny, G.nz); if (_a.lengthSq() < 0.5) _a.set(0, 1, 0); g.position.set(G.x, G.y, G.z).addScaledVector(_a, 0.05); g.scale.setScalar(clamp(g.position.distanceTo(eye) * 0.1, 0.8, 3.6)); if (G.post) g.lookAt(eye); else { _u.subVectors(eye, g.position).normalize(); if (_u.dot(_a) < 0.6) _a.addScaledVector(_u, 0.9).normalize(); g.quaternion.setFromUnitVectors(_b.set(0, 0, 1), _a); } }      // (flat on it, but turned your way a bit if you'd only see it edge on)
    else if (way.y > 0.05) { g.visible = false; p.visible = true; p.position.copy(from).addScaledVector(way, 15); p.scale.setScalar(1.5); p.lookAt(eye); } else g.visible = p.visible = false; }
}
// the cord splayed out on whatever it's hit, round the hook: a coil and a few loose ends, flat against it (z out). Three strands twisted together, the same as the rest of it: you see it close to when you've zipped to a wall
export const splatGeo = () => made('tinsel', 'splat', splat);
function splat() {
  const G = [], P = (a, r, z = 0.014) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z), p = V(), t = V();
  const cord = (pts) => { const C = new THREE.CatmullRomCurve3(pts), l = C.getLength(), n = Math.ceil(l / 0.011); for (let k = 0; k < 3; k++) { const L = []; for (let i = 0; i <= n; i++) { C.getPointAt(i / n, p); C.getTangentAt(i / n, t); const f = i / n * l / 0.075 * 6.2832 + k * 2.0944, o = 0.0052 * Math.cos(f); L.push(new THREE.Vector3(p.x - t.y * o, p.y + t.x * o, p.z + 0.0052 * Math.sin(f))); } G.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), n, 0.0058, 5)); } };
  { const L = []; for (let i = 0; i <= 26; i++) L.push(P(i * 0.62, 0.03 + i * 0.0052, 0.014 + 0.004 * Math.sin(i * 1.7))); cord(L); }
  [[0.3, 0.36, 0.5], [1.5, 0.27, -0.6], [2.5, 0.38, 0.35], [3.8, 0.29, 0.6], [4.9, 0.35, -0.4]].forEach(([a, r, b]) => cord([P(a, 0.12, 0.022), P(a + b * 0.25, r * 0.55), P(a + b * 0.2, r * 0.8), P(a - b * 0.3, r)])); const g = mergeGeometries(G, false); g.deleteAttribute('uv'); g.computeBoundingSphere(); return g; }
