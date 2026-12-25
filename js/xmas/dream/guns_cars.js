// ROCKETS AND CARS (the dream). One of your rockets goes off against a car, any ordinary car: up it goes with a second, bigger bang of its own, right over (on to its wheels, its side or its roof, however it comes
// down), black, the glass out of it, a wheel or two and a panel off across the grass, and it lies there burning, then smoking. The ones round about get a shove, dents, cracked windows, and their alarms off; near enough,
// or twice, and they're next. A police car takes three, each of them plain to see (cops_car.js has how much it's got left); then it goes the same way.
//
//   hit(P, hers)      a rocket's just landed there. True if it was a car: whoever asks makes less of a bang of it (hers: at Nan's, where it's the car and nothing else)
//   near(P, r, k)     what a bang does to the cars round it
//   shot(P, e)        a parked one's had a bullet in it: now and then that's its alarm off
//   update(dt)        whatever's going over, burning, or due back
//   stop()            all of it just as it was
//
// NOTHING'S LOST. Nobody's in a parked one. Anybody who was in yours is thrown clear, and says so. A neighbour's car's back where it was parked when you've gone off and left it; the family's, back at Nan's, in a minute or so
// at the most (sooner if you're not looking). One you'd stolen goes back to being parked too.
// How it slides along the ground and what it runs into on the way is crash.js's (it's knocked, like any other); this is only up, over and down again. One heavy job to a picture. Nothing's done till there's a rocket but warm(): each kind of parked car in
// pieces, black, and the bits that come off one, made a little at a time once the guns are ready, so the first one to go up isn't a stop.
import * as THREE from 'three';
import { Tumble, noise, glass } from '../crash_fx.js';
import { early } from '../../early.js';
import { picture } from '../../pace.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const _p = V(), _v = V(), _c = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V(1, 1, 1), _col = new THREE.Color(), X = V(1, 0, 0), Z = V(0, 0, 1);
const BY = 0.45, R = 5.8, PANES = [0xe6f0f2, 0xcfdde0, 0xf4f8f8], TRIM = [0x17181a, 0x232427, 0x101113, 0x2b2c30, 0x3a3029], BURN = 9, SMOKE = 42, WHEELS = 8, PANELS = 10, BACK = { car: [26, 80], parked: [40, 1e9] };      // (BY: as near as this to it is a hit. BACK: seconds before it's back, if you're not looking and if you are)

// ---------------------------------------------------------------- over it goes: seen from the end of it, a shape with six corners (the tyres, the waist, the roof) that's thrown up, turns, and lands on whichever comes first
class Flip {
  constructor(o) { this.o = o; const C = o.C, w = C.W / 2, H = C.H || 1.5; this.P = [[-w * 0.92, 0], [w * 0.92, 0], [-w, H * 0.62], [w, H * 0.62], [-w * 0.7, H], [w * 0.7, H]]; this.cy = H * 0.4; this.L = C.L * 0.44; this.y = this.cy; this.vy = this.a = this.w = this.u = this.p = this.pw = 0; this.t = this.rest = 0; this.still = true; this.down = true; this.K = [o.body, o.wheels, o.farM].filter(Boolean).map(q => ({ q, p: q.position.clone(), r: q.quaternion.clone() })); }
  // up (metres a second), over (turns), across (how fast it's going sideways), and end over end a bit
  kick(up, w, u, pw) { this.vy = Math.max(this.vy, 0) + up; this.w = clamp(this.w + w, -7, 7); this.u = u; this.pw += pw; this.t = this.rest = 0; this.still = this.down = false; }
  get up() { return Math.max(0, this.y - this.cy - 0.05); }
  // -> true the moment it first comes down
  update(dt) { if (this.still) return false; let hit = false; const n = Math.min(5, Math.ceil(dt / 0.011)), d = dt / n; for (let i = 0; i < n && !this.still; i++) if (this.step(d)) hit = true; const was = this.down; if (hit) this.down = true; return hit && !was; }
  step(d) { const k2 = 0.5; this.t += d; this.vy -= 9.8 * d; this.y += this.vy * d; this.a += this.w * d; this.p = clamp(this.p + this.pw * d, -0.5, 0.5); const s = Math.sin(this.a), c = Math.cos(this.a), end = this.L * Math.abs(Math.sin(this.p)) * 0.8; let deep = 0, on = 0, by = 0;
    for (const [px, py] of this.P) { const x = px * c - (py - this.cy) * s, y = px * s + (py - this.cy) * c, h = this.y + y - end; if (h < 0.04) by++; if (h > 0) continue; on++; if (-h > deep) deep = -h; const vn = this.vy + this.w * x; if (vn >= 0) continue; const j = -(1 + (vn < -1.3 ? 0.24 : 0)) * vn / (1 + x * x / k2) * 0.62, f = clamp(-(this.u - this.w * y) / (1 + y * y / k2) * 0.5, -0.55 * j, 0.55 * j); this.vy += j; this.u += f; this.w += (x * j - y * f) / k2; }
    if (!on) return false; this.y += deep * 0.8; this.w *= Math.exp(-1.7 * d); this.u *= Math.exp(-2.6 * d); this.pw += (-70 * this.p - 9 * this.pw) * d;
    // (lying still? Never stood up on an edge: given long enough, it's let down on to whichever side's nearest)
    const e = this.vy * this.vy + this.w * this.w + this.pw * this.pw * 0.3 + this.p * this.p * 4; this.rest = e < 0.06 && by > 1 ? this.rest + d : 0; if (this.rest > 0.3) { this.still = true; this.vy = this.w = this.pw = this.p = 0; } else if (this.t > 5) { const to = Math.round(this.a / (Math.PI / 2)) * (Math.PI / 2); this.w += ((to - this.a) * 30 - this.w * 6) * d; if (this.t > 8) { this.a = to; this.p = this.w = 0; this.still = true; this.y = this.low(); } }
    return true; }
  low() { let m = 9; const s = Math.sin(this.a), c = Math.cos(this.a); for (const [px, py] of this.P) m = Math.min(m, px * s + (py - this.cy) * c); return -m; }
  // (about its middle, not the ground between its wheels)
  pose() { _q.setFromAxisAngle(X, this.p).multiply(_q2.setFromAxisAngle(Z, this.a)); for (const { q, p, r } of this.K) { q.quaternion.copy(_q).multiply(r); _c.copy(p); _c.y -= this.cy; q.position.copy(_c.applyQuaternion(_q)); q.position.y += this.y; } }
  off() { for (const { q, p, r } of this.K) { q.position.copy(p); q.quaternion.copy(r); } }
}

export class Cars {
  constructor(G) { this.G = G; this.d = G.d; this.L = []; this.q = []; this.sick = []; this.decoys = []; this.S = new Map(); this.junk = null; this.t = 0; this.hootT = 0; this.gone = new THREE.MeshBasicMaterial({ visible: false, transparent: true }); this.K.before = () => this.stop(); }
  get D() { return this.d.o.driving; }
  get K() { return this.D.crash; }
  get ground() { return this.K.ground; }

  // ---------------------------------------------------------------- which car, and how near
  off(o, P) { const s = o.s ?? Math.sin(o.ry), c = o.c ?? Math.cos(o.ry), C = o.C || o.dims, dx = P.x - o.x, dz = P.z - o.z, a = Math.max(0, Math.abs(dx * c - dz * s) - C.W / 2), b = Math.max(0, Math.abs(dx * s + dz * c) - C.L / 2), y = P.y - (o.y || 0), e = Math.max(0, y - (C.H || 1.5), -y); return Math.sqrt(a * a + b * b + e * e); }
  // every car there is to be hit but the one you're in, and the police's: fn(it, how far off)
  each(P, r, fn) {      // (e.dims: how big a parked one is)
    const T = this.G.hits.true, me = this.D.now, S = this.d.steal; for (const e of T.park ? T.parked() : []) { if (e.taken || Math.abs(e.x - P.x) > r + 3 || Math.abs(e.z - P.z) > r + 3) continue; if (e.live) { const L = e.live; if (!L.hid && !L.traffic) { const d = this.off(L, P); if (d < r) fn(L, d); } continue; } if (!e.dims) e.dims = this.size(e.id); const d = this.off(e, P); if (d < r) fn(e, d); }
    for (const c of this.D.cars) if (c !== me && !c.of && !c.gear && !c.ride && !c.tucked && Math.abs(c.x - P.x) < r + 3 && Math.abs(c.z - P.z) < r + 3) { const d = this.off(c, P); if (d < r) fn(c, d); }
    if (S) for (const c of S.cars) if (c !== me && !c.tucked && !this.D.cars.includes(c) && Math.abs(c.x - P.x) < r + 3) { const d = this.off(c, P); if (d < r) fn(c, d); } }
  size(id) { return SIZE[(id || '').replace('-far', '')] || SIZE['pc-car-1']; }
  struck(P) { let best = null, bd = BY; this.each(P, BY, (o, d) => { if (d < bd) { bd = d; best = o; } }); return best; }
  // (cops_car.js: it's in use again, as good as new)
  fresh(c) { this.mended(c); }

  // ---------------------------------------------------------------- a rocket
  hit(P, hers) {
    const o = this.struck(P), at = P.clone(); if (o) this.soon(0.07, () => this.blow(o, at, hers, true)); else if (!hers) this.soon(0.02, () => this.near(at, R, 1)); return !!o; }
  // what's round it: shoved, dented, cracked, set off. The nearest first, one to a picture
  near(P, r, k, not = null) { const L = []; this.each(P, r, (o, d) => { const e = o.e || o; if (o !== not && e !== not && !(not && not.e === o) && !o.wreck) L.push([d, o]); }); L.sort((a, b) => a[0] - b[0]); let n = 0; for (const [d, o] of L) { if (n++ > 4) break; if (d > 0.9) { _v.set(o.x, (o.y || 0) + 0.8, o.z); if (this.G.hits.safe(P, _v)) continue; } this.soon(0.03 * n, () => this.hurt(o, P, k * Math.pow(1 - d / r, 1.25), d)); } this.hoots(P, r); }
  // a car that's not been touched yet becomes one of its own (crash.js)
  real(o) { const S = this.d.steal; if (o.T && !this.D.cars.includes(o)) { const e = o.T.far; S.back(o); o = e; } if (!o.body) { if (o.taken) return null; o = o.live || this.K.wake(o); } return o; }
  // one of the neighbours', out for a drive (../traffic.js): that's the end of its drive. From now on it's a parked one that happens to be here, and home's where it goes back to
  driven(o) { const T = this.d.g.traffic; if (!T) return null; const e = T.wrecked(o), L = this.K.wake(e); if (!L) T.homeAgain(e, o.keep); return L; }
  hurt(o, P, k, d) {
    if (o.wreck || o.gone || k < 0.05) return; if (o.of || this.flying(o)) return; o = this.real(o); if (!o || o.wreck || !o.body) return; const K = this.K, dx = o.x - P.x, dz = o.z - P.z, l = Math.hypot(dx, dz) || 1, nx = dx / l, nz = dz / l, m = o.C.kg || 1250; o.harm = (o.harm || 0) + k; if (o.harm > 0.95) { this.blow(o, P); return; }
    K.drift(o); this.sag(o, P, nx, nz, k); const v = 6.5 * k * 1250 / m; o.kx = (o.kx || 0) + nx * v; o.kz = (o.kz || 0) + nz * v; const s = Math.sin(o.ry), c = Math.cos(o.ry), u = clamp(-(nx * c - nz * s), -1, 1), w = -(nx * s + nz * c); o.kw = (o.kw || 0) + rnd(-0.9, 0.9) * k; const q = o.rk || (o.rk = { a: 0, av: 0, r: 0, rv: 0 }); q.av = clamp(q.av + w * 1.6 * k, -1.25, 1.25); q.rv = clamp(q.rv + u * 2 * k, -1.3, 1.3);
    if (K.alarms && !o.traffic) K.alarms.start(o, rnd(9, 15)); if (o.harm > 0.4 && !this.sick.some(q => q.o === o)) this.sick.push({ o, t: 30, s: 0 }); }
  // what you can see it's done to it: pushed in, that side, a lamp out, the windscreen cracked
  sag(o, P, nx, nz, k) { const K = this.K, s = Math.sin(o.ry), c = Math.cos(o.ry), u = clamp(-(nx * c - nz * s), -1, 1), w = -(nx * s + nz * c); if (K.dents) { const X = u * o.C.W / 2, Y = w * o.C.L / 2, px = o.x + X * c + Y * s, pz = o.z - X * s + Y * c; K.dentOf(o, px, pz, nx, nz, 0.05 + 0.12 * k, 0.7 + 0.4 * k, 1, 0); if (k > 0.3) { K.dentOf(o, px + nz * 0.8, pz - nx * 0.8, nx, nz, 0.04 + 0.1 * k, 0.6, 1, 0); _p.set(px, (o.y || 0) + 0.7, pz); K.lamp(o, X, Y, 9, _p); } if (k > 0.22) K.todo.push(() => { if (o.body.parent && K.dents.screen(o)) glass(_p.set(o.x, (o.y || 0) + 1.2, o.z), 0.7); }); } }
  // the ones a bit further off: only their alarms, two or three of them, each a moment after the last
  hoots(P, r) { const A = this.K.alarms, T = this.G.hits.true; if (!A || !T.park) return; const L = []; for (const e of T.parked()) if (!e.taken && !e.live && !e.wreck) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > r && d < 22) L.push([d, e]); } L.sort((a, b) => a[0] - b[0]); L.slice(0, 2).forEach(([, e], i) => this.soon(0.35 + i * 0.4, () => this.decoy(e, rnd(7, 12)))); }
  decoy(e, secs) { const A = this.K.alarms; if (!A || e.live || e.taken || this.decoys.some(q => q.e === e)) return; const b = new THREE.Group(); b.name = 'alarm'; b.userData.live = true; b.position.set(e.x, e.y || 0, e.z); b.rotation.y = Math.atan2(e.s, e.c); this.d.g.scene.add(b); b.updateMatrixWorld(true); const car = { body: b, x: e.x, z: e.z, C: e.dims || (e.dims = this.size(e.id)) }; this.decoys.push({ e, car, t: secs + 0.5 }); A.start(car, secs); }
  shot(P, e) { if (this.hootT > 0 || Math.random() > 0.22) return; if (!e || e.taken || e.wreck) return; this.hootT = 7; if (e.live) { if (this.K.alarms && !e.live.traffic) this.K.alarms.start(e.live, rnd(6, 9)); } else this.decoy(e, rnd(6, 9)); }

  // ---------------------------------------------------------------- up it goes
  flying(o) { const Y = this.d.story; return !!(Y && Y.flying && Y.car === o); }
  blow(o, P, hers = false, direct = false) {
    if (o === this.D.now || o.of || o.gone || this.flying(o)) return; const again = o.wreck; if (!again) { o = o.traffic ? this.driven(o) : this.real(o); if (!o || !o.body || o === this.D.now) return; if (o.police && !hers) { o.rockets = (o.rockets || 0) + 1; if (o.rockets < 3) { o.harm = 0; this.hurt(o, P, 0.62, 0); this.sick.push({ o, t: 60, s: 0 }); this.G.fx.boom(P, 5); return; } } }
    const G = this.G, fx = G.fx, K = this.K, h = this.d.at, w = again || { o, t: 0, off: 0, puff: 0, lick: 0, M: [], kind: o.T ? 'mine' : o.police ? 'police' : o.e ? 'parked' : 'car' }; _p.set(o.x, (o.y || 0) + 0.75, o.z);
    { const s = fx.scorch; if (hers) fx.scorch = null; fx.boom(_p, again ? 5 : 6.8); if (hers) fx.scorch = s; } if (!hers) { const at = _p.clone(), C = this.d.cops; if (!direct) { G.folk.blast(at, 5, 1.5, 'blast'); G.knock(at, 5, 7); if (C && C.blast) C.blast(at, 5, 1, 'blast'); } this.soon(0.16, () => this.near(at, R, 1, o)); }
    if (!again) { o.wreck = w; if (o.e) o.e.wreck = true; this.L.push(w); if (K.alarms) K.alarms.hush(o); this.sick = this.sick.filter(q => q.o !== o); this.empty(o); this.black(o, w); glass(_p, 1); this.soon(0.03, () => this.scatter(o)); }
    // away from where it was hit, and from you: never on top of you
    let dx = o.x - P.x, dz = o.z - P.z, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const ex = o.x - h.x, ez = o.z - h.z, e = Math.hypot(ex, ez) || 1; dx = dx * 0.6 + ex / e * (e < 14 ? 1 : 0.4); dz = dz * 0.6 + ez / e * (e < 14 ? 1 : 0.4); l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const big = again ? 0.55 : 1, v = rnd(3.2, 4.6) * big, s = Math.sin(o.ry), c = Math.cos(o.ry), side = dx * c - dz * s, F = o.flip || (o.flip = new Flip(o)); K.drift(o); o.kx = (o.kx || 0) * 0.3 + dx * v; o.kz = (o.kz || 0) * 0.3 + dz * v; o.kw = rnd(0.6, 1.5) * (Math.random() < 0.5 ? -1 : 1) * big; o.rk = null; o.body.rotation.set(0, 0, 0); o.slip = 1.1;
    F.kick(rnd(5.0, 5.9) * (again ? 0.6 : 1), -(Math.sign(side) || 1) * rnd(2.6, 5.2) * big, side * v, rnd(-1.2, 1.2)); F.pose(); w.t = Math.min(w.t, 1); w.off = 0; }
  // whoever's in it (yours, with the family in): thrown clear
  empty(o) { const Y = this.d.story; if (Y && Y.lost) Y.lost(o); }
  // black, every bit of it, and the glass gone. (The same paints, the same shaders: only their colour's different. Each one's made the once)
  black(o, w) { const out = new Set([o.sign, o.unit].filter(Boolean)), go = (q) => { if (out.has(q)) return; if (q.isSprite) { w.M.push([q, q.material]); q.material = this.none(); } else if (q.isMesh) { const m = q.material; w.M.push([q, m]); q.material = Array.isArray(m) ? m.map(n => this.soot(n)) : this.soot(m); } for (const c of q.children) go(c); }; go(o.group); }
  none() { return this.blank || (this.blank = new THREE.SpriteMaterial({ visible: false })); }
  soot(m) { if (m.transparent) return this.gone; let s = this.S.get(m); if (s) return s; s = this.tint(m, 0.10); if (s.color) s.color.lerp(_col.setRGB(0.034, 0.028, 0.024), 0.4); if (s.emissive) s.emissive.setRGB(0, 0, 0); if (s.roughness !== undefined) { s.roughness = 1; s.metalness = 0; } if (s.envMapIntensity !== undefined) s.envMapIntensity *= 0.25; this.S.set(m, s); return s; }
  tint(m, k) { const U = m.userData; m.userData = {}; const s = m.clone(); m.userData = U; s.onBeforeCompile = m.onBeforeCompile; s.customProgramCacheKey = m.customProgramCacheKey; if (s.color) s.color.multiplyScalar(k); return s; }
  mended(o) { const w = o.wreck; if (o.singed) { for (const [q, m] of o.singed) q.material = m; o.singed = null; } if (w && w.M) { for (const [q, m] of w.M) q.material = m; w.M.length = 0; } if (o.flip) { o.flip.off(); o.flip = null; } o.up = 0; o.harm = o.rockets = 0; o.wreck = null; }

  // ---------------------------------------------------------------- what comes off it: glass, bits of trim, a wheel or two, a panel or three
  scatter(o) { const K = this.K; _p.set(o.x, (o.y || 0) + 0.9, o.z); if (K.bits) { K.bits.burst(_p, 0, 0, 26, PANES, 0.05, 4); K.bits.burst(_p, 0, 0, 22, TRIM, 0.13, 5); }
    const J = this.junk || this.make(); for (let i = 0; i < 5; i++) { const wheel = i < 2, L = wheel ? J.W : J.P, j = L.list[L.at = (L.at + 1) % L.list.length], a = rnd(0, TAU), v = rnd(2, 5); j.o.position.set(o.x + Math.cos(a) * 0.7, (o.y || 0) + rnd(0.6, 1.1), o.z + Math.sin(a) * 0.7); j.o.quaternion.setFromAxisAngle(_v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), rnd(0, 6)); j.k = wheel ? 1 : rnd(0.65, 1); j.t = rnd(24, 30); j.b = new Tumble(j.o, wheel ? _s.clone().set(0.29, 0.1, 0.29) : _s.clone().set(0.5 * j.k, 0.03, 0.42 * j.k), this.ground); j.b.kick(Math.cos(a) * v, rnd(4.5, 7.5), Math.sin(a) * v, rnd(3, 7)); } J.on = true; }
  make() { const tyre = new THREE.TorusGeometry(0.215, 0.095, 7, 16).rotateX(Math.PI / 2), hub = new THREE.CylinderGeometry(0.15, 0.15, 0.09, 12), g = new THREE.BoxGeometry(1, 0.02, 0.84, 4, 1, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, P.getY(i) + 0.12 * x * x + 0.05 * Math.sin(x * 9 + z * 5)); } g.computeVertexNormals();
    const paint = (q, r) => { const n = q.attributes.position.count, C = new Float32Array(n * 3).fill(r); q.setAttribute('color', new THREE.BufferAttribute(C, 3)); return q; }, both = join([paint(tyre, 0.02), paint(hub, 0.16)]); paint(g, 1); const m = this.junkM = new THREE.MeshLambertMaterial({ vertexColors: true });
    const pool = (q, n) => { const I = new THREE.InstancedMesh(q, m, n); I.name = 'bits of car'; I.userData.live = true; I.frustumCulled = false; I.visible = false; I.receiveShadow = true; I.castShadow = true; I.raycast = () => {}; for (let i = 0; i < n; i++) { I.setMatrixAt(i, _m.makeScale(0, 0, 0)); const k = rnd(0.02, 0.09); I.setColorAt(i, _col.setRGB(k, k * 0.95, k * 0.9)); } this.d.g.scene.add(I); return { I, at: 0, list: Array.from({ length: n }, () => ({ o: new THREE.Object3D(), b: null, t: 0, k: 1 })) }; }; return this.junk = { W: pool(both, WHEELS), P: pool(g, PANELS), on: false }; }
  litter(dt) { const J = this.junk; if (!J || !J.on) return; let on = false; for (const L of [J.W, J.P]) { let any = false, go = false; L.list.forEach((j, i) => { if (!j.b) return; any = on = true; if ((j.t -= dt) <= 0) { j.b = null; L.I.setMatrixAt(i, _m.makeScale(0, 0, 0)); go = true; return; } if (!j.b.update(dt) && j.t > 1 && j.set) return; j.set = j.b.still; const k = Math.min(1, j.t) * j.k; L.I.setMatrixAt(i, _m.compose(j.o.position, j.o.quaternion, _s.set(k, k, k))); _s.set(1, 1, 1); go = true; }); if (go) L.I.instanceMatrix.needsUpdate = true; L.I.visible = any; } J.on = on; }

  // ---------------------------------------------------------------- one of the police's
  // a rocket, and it's still going: dents, a lamp, the windscreen, and sooty; the second time it's scorched all over
  battered(c, P, n) { if (c.big || !this.K.dents) return; const dx = c.x - P.x, dz = c.z - P.z, l = Math.hypot(dx, dz) || 1; this.sag(c, P, dx / l, dz / l, 0.8); const from = this.d.cops.kit.mat, m = this.singes(n < 2 ? 0 : 1); if (m.map !== from.map) for (const k of MAPS) m[k] = from[k]; if (c.singed) { for (const [q] of c.singed) q.material = m; return; } c.singed = []; for (const q of [c.shut, c.farM, c.wheels, ...c.apart.children, ...c.hinges.flatMap(h => h.children)]) if (q.isMesh && q.material === from) { c.singed.push([q, from]); q.material = m; } }
  singes(i) { const L = this.singe || (this.singe = []); return L[i] || (L[i] = this.tint(this.d.cops.kit.mat, i ? 0.20 : 0.52)); }
  // how it goes when that's the last of it (cops_car.js: ail())
  toss(c) { if (c.big) return; this.mended(c); c.body.rotation.set(0, 0, 0); const F = c.flip = new Flip(c), s = Math.sin(c.ry), k = Math.cos(c.ry), side = c.px * k - c.pz * s, w = { o: c, t: 0, off: 0, puff: 0, lick: 0, M: [], kind: 'theirs' }; for (const q of [c.shutG, ...c.apart.children, ...c.hinges.flatMap(h => h.children)]) if (q && q.isMesh && q.material.transparent) { w.M.push([q, q.material]); q.material = this.gone; } c.wreck = w; c.hop = c.up = 0; F.kick(rnd(4.8, 5.6), -(Math.sign(side) || 1) * rnd(2.6, 4.8), side, rnd(-1, 1)); this.L.push(w); this.soon(0.03, () => this.scatter(c)); glass(c.pos, 1); }

  // ---------------------------------------------------------------- each picture
  soon(t, f) { this.q.push({ t, f }); }
  async warm() {
    const on = () => !this.dead && !this.d.dead, I = this.d.g.room.seein, L = []; for (const id in SIZE) { for (let n = 0; I && n < 400 && I.ahead(id); n++) { await picture(); if (!on()) return; } }
    const J = this.junk || this.make(); L.push(J.W.I, J.P.I); await picture(); if (!on()) return;
    // (black, on what each of them's drawn with: the paint, and the rest of it)
    const w = I && I.pieces('pc-car-1'), q = w && new THREE.BufferGeometry(); if (w) { for (const k in w.out.attributes) q.setAttribute(k, new THREE.BufferAttribute(w.out.attributes[k].array.slice(0, 9 * w.out.attributes[k].itemSize), w.out.attributes[k].itemSize, w.out.attributes[k].normalized)); for (const m of [w.paint, w.plain]) { const o = new THREE.Mesh(q, this.soot(m)); o.receiveShadow = true; L.push(o); } const i = new THREE.InstancedMesh(q, this.soot(w.paint), 1); i.setColorAt(0, _col.set(0xffffff)); i.receiveShadow = true; L.push(i); }
    const kit = this.d.cops && this.d.cops.kit; if (kit && kit.mat) { this.singes(0); this.singes(1); }
    await early({ traverse(f) { L.forEach(f); }, traverseVisible() {} }, [], on); if (q) q.dispose(); }
  update(dt) {
    if (!(dt > 0)) return; this.t += dt; if (this.hootT > 0) this.hootT -= dt; let done = false; if (this.q.length) for (const q of this.q) q.t -= dt; for (let i = 0; i < this.q.length && !done; i++) if (this.q[i].t <= 0) { const [q] = this.q.splice(i, 1); done = true; try { q.f(); } catch (e) { console.warn('rocket', e); } }
    this.litter(dt); for (let i = this.decoys.length - 1; i >= 0; i--) { const q = this.decoys[i]; if ((q.t -= dt) <= 0 || q.e.live || q.e.taken) { this.K.alarms && this.K.alarms.hush(q.car); q.car.body.removeFromParent(); this.decoys.splice(i, 1); } }
    const fx = this.G.fx, h = this.d.at; for (let i = this.sick.length - 1; i >= 0; i--) { const q = this.sick[i], o = q.o; if ((q.t -= dt) <= 0 || o.wreck || !o.group.parent || o.e && o.e.taken) { this.sick.splice(i, 1); continue; } if ((q.s -= dt) > 0 || Math.hypot(o.x - h.x, o.z - h.z) > 70) continue; q.s = 0.22; this.over(o, 0.32 * o.C.L, (o.C.H || 1.5) * 0.62); fx.smoke(_p, 0.4, 0.42, 1.5); }
    for (let i = this.L.length - 1; i >= 0; i--) { const w = this.L[i], o = w.o; if (o.wreck !== w) { this.L.splice(i, 1); continue; } w.t += dt; const F = o.flip, d = Math.hypot(o.x - h.x, o.z - h.z); if (F && !F.still) { if (F.update(dt)) { _p.set(o.x, o.y || 0, o.z); if (d < 60) { noise('crash', _p, 1); noise('thud', _p, 1); fx.puff(_p, 1.3, 0.5, 0.46, 0.4, 4); if (this.K.bits) this.K.bits.burst(_p, 0, 0, 8, TRIM, 0.09, 2.4); } } F.pose(); o.up = w.kind === 'theirs' ? 0 : F.up; if (w.kind === 'theirs') o.hop = 0; if (F.still) o.up = 0; }
      // (burning, then smoking, up off the top of it whichever way up that is)
      if (d < 75 && w.t < SMOKE) { if (w.t < BURN && (w.lick -= dt) <= 0) { w.lick = d < 35 ? 0.09 : 0.2; this.over(o, rnd(-0.32, 0.36) * o.C.L, rnd(0.5, 1), rnd(-0.6, 0.6)); const k = fx.one(2, _p, rnd(0.35, 0.8), rnd(0.35, 0.6)); k.v.set(rnd(-0.3, 0.3), rnd(1.4, 2.4), rnd(-0.3, 0.3)); k.grow = 0.5; fx.col(k, 1, rnd(0.45, 0.68), 0.12, 0.95); fx.to(k, 0.36, 0.17, 0.12); k.add = 0.5; k.spin = rnd(-2, 2); } if ((w.puff -= dt) <= 0) { const f = w.t / SMOKE; w.puff = 0.17 + 0.4 * f; this.over(o, rnd(-0.3, 0.3) * o.C.L, 1.1, rnd(-0.4, 0.4)); const k = fx.smoke(_p, 1.0 - 0.45 * f, 0.16 + 0.24 * f, 2.6); k.v.y = 1.5 - 0.5 * f; } }
      if (w.kind !== 'theirs') this.due(w, o, d, dt); } }
  // a spot on it: so far along, so high, so far across
  over(o, z, y, x = 0) { const s = Math.sin(o.ry), c = Math.cos(o.ry), F = o.flip; _p.set(o.x + x * c + z * s, (o.y || 0) + (F ? Math.min(y, 1) * F.y * 1.7 + F.up * 0.6 : y), o.z - x * s + z * c); return _p; }

  // ---------------------------------------------------------------- and back
  // when you've been looking the other way, or been a good way off, for a few seconds. (The family's can't be gone for long whatever you do: a puff, and it's on the drive)
  due(w, o, d, dt) { const p = this.d.g.player, B = BACK[w.kind === 'car' ? 'car' : 'parked'], H = w.kind === 'car' ? o.home : w.kind === 'parked' ? o.e.was0 || o.home : null, unseen = (x, z) => { const a = x - p.head.x, b = z - p.head.z, l = Math.hypot(a, b) || 1; return l > 95 || l > 9 && (a * p.fwd.x + b * p.fwd.z) / l < 0.35; }; const hid = unseen(o.x, o.z) && (!H || unseen(H.x, H.z)); w.off = hid ? w.off + dt : 0; if (w.t < B[0] || !(w.off > 3 || w.t > B[1])) return; if (H && !this.clear(H, o)) return; if (!hid && w.t > B[1]) { this.G.fx.puff(_p.set(o.x, (o.y || 0) + 0.7, o.z), 2.2, 0.85, 0.85, 0.85, 6); this.G.fx.puff(_p.set(H.x, 0.7, H.z), 2.2, 0.85, 0.85, 0.85, 6); } this.back(w); }
  clear(H, o) { const h = this.d.g.player.head; if (Math.hypot(h.x - H.x, h.z - H.z) < 4.2) return false; for (const c of [...this.D.cars, ...this.K.live]) if (c !== o && !c.of && Math.hypot(c.x - H.x, c.z - H.z) < 3.6) return false; return true; }
  back(w) { const o = w.o, K = this.K, D = this.D, i = this.L.indexOf(w); if (i >= 0) this.L.splice(i, 1); this.mended(o); if (w.kind === 'theirs') return; if (K.alarms) K.alarms.hush(o);
    if (o.e) { o.e.wreck = false; if (K.live.includes(o)) K.giveBack(o); return; } o.kx = o.kz = o.kw = 0; o.rk = null; o.slip = 0; { const j = K.L.indexOf(o); if (j >= 0) K.L.splice(j, 1); } if (K.dents) K.dents.mend(o); if (w.kind === 'mine') { o.wreck = w; if (this.d.steal.cars.includes(o)) this.d.steal.back(o); return; }      // (o.wreck: whoever still thinks it's theirs, it isn't)
    if (w.kind === 'police') { if (o.adrift) { o.adrift = false; D.leave(o); } if (this.d.nick) this.d.nick.away(o); return; }
    if (!o.adrift) D.take(o); o.adrift = false; const H = o.home; o.x = H.x; o.z = H.z; o.ry = H.ry; o.v = o.st = 0; o.set(); D.leave(o); }
  stop() { this.q.length = 0; this.sick.length = 0; for (const w of [...this.L]) try { this.back(w); } catch (e) { console.warn('rocket', e); } this.L.length = 0; for (const q of this.decoys) { if (this.K.alarms) this.K.alarms.hush(q.car); q.car.body.removeFromParent(); } this.decoys.length = 0; const T = this.G.hits && this.G.hits.true; if (T && T.park) for (const e of T.parked()) if (e.live) e.live.harm = 0; for (const c of this.D.cars) c.harm = c.rockets = 0; const J = this.junk; if (J) { for (const L of [J.W, J.P]) { L.I.visible = false; for (const j of L.list) j.b = null; } J.on = false; } }
  dispose() { this.dead = true; this.stop(); if (this.K.before) this.K.before = null; for (const s of this.S.values()) s.dispose(); this.S.clear(); if (this.singe) for (const s of this.singe) if (s) s.dispose(); this.gone.dispose(); if (this.blank) this.blank.dispose(); const J = this.junk; if (J) { for (const L of [J.W, J.P]) { L.I.removeFromParent(); L.I.geometry.dispose(); L.I.dispose(); } this.junkM.dispose(); this.junk = null; } }
}
const MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'], SIZE = { 'pc-car-1': { W: 1.725, L: 3.98, H: 1.455 }, 'pc-car-2': { W: 1.8, L: 4.5, H: 1.44 }, 'pc-car-3': { W: 1.86, L: 4.34, H: 1.625 }, 'pc-car-4': { W: 1.63, L: 3.54, H: 1.495 } };
function join(L) { const P = [], N = [], C = [], I = []; for (const g of L) { const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); C.push(...g.attributes.color.array); for (const i of g.index.array) I.push(i + o); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }
