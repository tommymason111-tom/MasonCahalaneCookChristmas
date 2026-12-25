// THE TINSELATOR: a reel of tinsel on each wrist. (hero.js says how a hero's made; the sums of the swinging are in tinsel_rope.js, what it looks like in tinsel_look.js, wrapping people up in tinsel_parcel.js)
//
//   SWING    point up and ahead and hold the trigger (hold SWING on a screen): tinsel shoots out and catches, and you're swinging on it. Let go on the way up (your hand buzzes: now!) and on you fly; catch the next with
//            either hand. Squeeze the grip as well and you pull yourself in, and go quicker
//            What it catches: the nearest tall thing to where you're pointing (a tree, a lamp post, a roof). If there's nothing up there, a bauble with a zigzag pops out of the sky and it catches on that. Either way the
//            swing's worked out from a good high point (tinsel_rope.js plan), so that it takes you over the roofs; a low thing's let go of, and the tinsel whips up to a bauble, as you come up to it
//   ZIP      point at any spot, near or far, and squeeze the grip: straight there, up and over whatever's between, and stood on top of it
//   PARCEL   point at somebody and pull the trigger: round and round them it goes, and there's a bow
// In the headset you're moved through the air smoothly and never turned or tipped.
import * as THREE from 'three';
import { Rope, plan, HOLD } from './tinsel_rope.js';
import { tinselGeo, ropeMat, baubleGeo, baubleTex } from './tinsel_look.js';
import { Parcels } from './tinsel_parcel.js';
import { fxBus } from '../../audio.js'; import { KINDS } from '../../levels/park_treeshape.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _p = { x: 0, y: 0, z: 0 }, _d = { x: 0, y: 0, z: 0, fx: 0, fz: 0 }, _hit = { d: 0, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0 }, clamp = THREE.MathUtils.clamp, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const SHOOT = 95, FAR = 75, NEARBY = 34, CONE = 0.93;      // (how fast the tinsel flies out, m/s; how far off you can zip to; how far off something tall to catch on may be, and how near the way you're pointing: about 21 degrees)

// one rope to look at: from a hand to wherever it's caught
class Line {
  constructor(geo) { this.mat = ropeMat(); this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.userData.live = true; this.mesh.name = 'tinsel'; this.mesh.raycast = () => {}; this.out = 0; this.wave = 0; this.sag = 0; this.end = V(); this.on = false; this.gone = 0; this.hand = null; }
  shoot(hand, to) { this.hand = hand; this.end.copy(to); this.out = 0.4; this.wave = 0.16; this.sag = 0; this.on = true; this.gone = 0; this.mesh.visible = true; }
  // let go of: it falls slack, and is wound back in to the wrist
  drop() { if (this.on) { this.on = false; this.gone = 0.45; } }
  hide() { this.on = false; this.gone = 0; this.mesh.visible = false; }
  update(dt, t, taut) { if (!this.mesh.visible) return; const U = this.mat.uniforms, h = this.hand; U.uT.value = t; if (h) U.uA.value.copy(h.palm).addScaledVector(h.aim, 0.03); const L = U.uA.value.distanceTo(this.end);
    if (this.on) { this.out = this.out < L ? this.out + SHOOT * dt : L + 1; this.wave *= Math.exp(-dt * (this.out < L ? 1 : 9)); this.sag += ((1 - taut) * Math.min(0.9, L * 0.05) - this.sag) * Math.min(1, dt * 8); }
    else { this.gone -= dt; this.out = Math.min(this.out, L) - Math.max(L * 2.4, 14) * dt; this.sag += dt * 5; if (this.gone <= 0 || this.out < 0.3) { this.hide(); return; } }
    U.uB.value.copy(this.end); U.uOut.value = this.out; U.uWave.value = this.wave < 0.002 ? 0 : this.wave; U.uSag.value = this.sag < 0.004 ? 0 : this.sag; }
}
// the wind in your ears, louder the faster you go; and a run of little bells as the tinsel goes out
class Sound {
  start() { const B = fxBus(); if (!B || this.on) return; const { ctx, out } = B, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = B.noise; n.loop = true; f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.6; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(out); n.start(); this.on = { ctx, n, f, g }; }
  wind(v) { const A = this.on; if (!A) { if (v > 5) this.start(); return; } const t = A.ctx.currentTime, k = clamp((v - 5) / 28, 0, 1); A.f.frequency.setTargetAtTime(300 + 900 * k, t, 0.12); A.g.gain.cancelScheduledValues(t); A.g.gain.setTargetAtTime(0.26 * k * k + 0.03 * k, t, 0.12); A.g.gain.setTargetAtTime(0, t + 0.4, 0.15); }
  bells(up = true, k = 1, n = 6) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t0 = ctx.currentTime; for (let i = 0; i < n; i++) { const t = t0 + i * 0.028, o = ctx.createOscillator(), g = ctx.createGain(), s = up ? i : n - 1 - i; o.type = 'sine'; o.frequency.value = 2100 * Math.pow(2, [0, 4, 7, 11, 14, 19, 24][s % 7] / 12) * (1 + (Math.random() - 0.5) * 0.02); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035 * k, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, t + 0.28); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3); }
    const n2 = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n2.buffer = B.noise; f.type = 'highpass'; f.frequency.setValueAtTime(up ? 2500 : 6000, t0); f.frequency.exponentialRampToValueAtTime(up ? 7000 : 2500, t0 + 0.2); g.gain.setValueAtTime(0.10 * k, t0); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.24); n2.connect(f); f.connect(g); g.connect(out); n2.start(t0); n2.stop(t0 + 0.26); }
  stop() { const A = this.on; if (!A) return; this.on = null; const t = A.ctx.currentTime; A.g.gain.cancelScheduledValues(t); A.g.gain.setTargetAtTime(0, t, 0.08); try { A.n.stop(t + 0.5); } catch (e) {} }
}

export default class Tinsel {
  static info = { id: 'tinsel', moves: [
    { id: 'swing', name: 'SWING', big: true, hold: true, how: { vr: 'Point up and ahead, and hold the trigger. Let go on the way up!', phone: 'Hold SWING. Let go on the way up!', pc: 'Hold it down. Let go on the way up!' } },
    { id: 'zip', name: 'ZIP', big: true, how: { vr: 'Point at any spot and squeeze the grip', phone: 'Look at any spot and tap ZIP', pc: 'Look at any spot and press it' } },
    { id: 'parcel', name: 'PARCEL', big: true, secs: 1.2, how: { vr: 'Point at somebody and pull the trigger', phone: 'Look at somebody and tap PARCEL', pc: 'Look at somebody and press it' } },
    { id: 'reel', name: 'PULL IN', how: { vr: 'Squeeze the grip as you swing, to go faster', phone: 'Push the stick forwards as you swing', pc: 'Hold W as you swing, to go faster' } }] };

  constructor(H) { this.H = H; this.rope = new Rope(); this.plan = { x: 0, y: 0, z: 0, L: 0, hx: 0, hz: 0, low: 0 }; this.by = null; this.keep = V(); this.first = true; this.lean = { reel: 0, sx: 0, sz: 0 }; this.t = 0; this.hook = V(); this.high = V(); this.real = 0; this.zipping = null; this.sound = new Sound(); this.aimT = 0; this.aimI = 1; this.buzzT = 0; this.fell = 0;
    const B = this.B = H.body, T = this; this.world = { get outer() { return H.g.room.outer || H.g.room.bounds; }, top(x, z) { return T.indoors ? B.floor(x, z) : B.top(x, z); } }; this.tick = (p, v, dt) => this.step(p, v, dt); }
  async load() {
    const H = this.H, S = H.g.scene; this.geo = tinselGeo(2600, 90, 46); this.lines = [new Line(this.geo), new Line(this.geo)]; for (const l of this.lines) S.add(l.mesh);
    this.baubles = [0, 1].map(() => { const m = new THREE.Mesh(this.bg || (this.bg = baubleGeo()), this.bm || (this.bm = new THREE.MeshStandardMaterial({ map: this.bt = baubleTex(), roughness: 0.28, metalness: 0.35 }))); m.visible = false; m.userData.live = true; m.name = 'tinsel: bauble'; m.raycast = () => {}; m.userData.k = 0; S.add(m); return m; });
    // where it'd go: a small ring of foil on the spot
    { const g = new THREE.RingGeometry(0.16, 0.2, 40), c = this.mark = new THREE.Mesh(g, this.mm = new THREE.MeshBasicMaterial({ color: 0xdff7e8, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); c.visible = false; c.renderOrder = 12; c.userData.live = true; c.name = 'tinsel: the spot'; c.raycast = () => {}; S.add(c); }
    this.parcels = new Parcels(H, this); await this.parcels.load(); const all = new THREE.Group(); all.add(...[this.lines[0].mesh, this.baubles[0], this.mark].map(m => { const q = new THREE.Mesh(m.geometry, m.material); q.frustumCulled = false; return q; })); await H.ready(all); all.clear(); }
  on() { this.live = true; }
  off() { this.live = false; this.let(true); this.zipping = null; if (this.B.rope === this.tick) this.B.rope = null; this.sound.stop(); if (this.lines) for (const l of this.lines) l.mesh.removeFromParent(); if (this.baubles) for (const b of this.baubles) b.removeFromParent(); if (this.mark) this.mark.removeFromParent(); this.parcels && this.parcels.off();
    for (const o of [this.geo, this.bg, this.bm, this.bt, this.mm, this.mark && this.mark.geometry, ...(this.lines || []).map(l => l.mat)]) if (o) o.dispose(); }
  get indoors() { const R = this.H.g.room, P = this.B.pos; return !!(R.indoors && R.indoors(P.x, P.z)) && P.y - this.B.floor(P.x, P.z) < 2.6; }

  // ---------------------------------------------------------------- what's pressed
  press(h, k) {
    if (k === 'trigger') { const c = this.parcels.aimed(h); if (c) { this.parcels.wrap(c, h); return true; } this.swing(h); return true; }
    if (this.by === h) { this.lean.reel = 1; this.H.lit('reel', true); return true; } this.zip(h, h.palm, h.aim); return true; }
  release(h, k) { if (k === 'trigger') { if (this.by === h) this.let(); } else if (this.by === h || this.lean.reel) { this.lean.reel = 0; this.H.lit('reel', false); } }
  button(id, down) {
    const H = this.H, h = H.hands[this.turn ? 0 : 1];
    if (id === 'swing') { if (down) { this.turn = !this.turn; this.swing(h); } else this.let(); return true; }
    if (!down) return true; if (id === 'zip') return this.zip(H.hands[1], H.eye, H.look); if (id === 'parcel') { const c = this.parcels.aimed(H.hands[1], H.eye, H.look, 0.35); if (!c) return false; this.parcels.wrap(c, H.hands[1]); return true; } return false; }

  // ---------------------------------------------------------------- the swing
  swing(h) {
    const H = this.H, B = this.B, xr = H.xr; this.zipping = null; if (B.air !== 'swing' || !this.flying) this.keep.copy(B.vel); if (this.by && this.by !== h) this.lines[this.by.i].drop();
    // (the way you're pointing: the hand's own way and the arm's, whichever's the higher, as people do either. On a screen, where you look, and always upwards)
    const a = h.aim, d = h.dir, use = xr ? (a.y > d.y ? a : d) : H.look; _d.x = use.x; _d.y = use.y; _d.z = use.z; if (!xr) _d.y = Math.max(_d.y, 0.75); _d.fx = H.look.x; _d.fz = H.look.z;
    this.stand(); const q = plan(_p, this.keep, _d, this.world, this.plan), inside = this.indoors; if (inside) this.under(q);
    this.high.set(q.x, q.y, q.z); this.real = !inside && this.nearest(use, q) ? 1 : inside ? 2 : 0; if (!this.real) this.hook.copy(this.high); this.by = h; this.turnT = 0; this.rope.hold(_p, this.keep, q); this.lines[h.i].shoot(h, this.hook); if (this.real !== 2) this.pop(h.i, !this.real);
    if (B.grounded || B.air !== 'swing') { this.keep.y = Math.max(this.keep.y, inside ? 1.2 : 3); B.push(_a.set(0, Math.max(0.1, this.keep.y - B.vel.y), 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.first = true; this.flying = true; this.lean.reel = 0; this.ripeSaid = false; H.buzz(h, 0.6, 45); this.sound.bells(true); H.did('swing'); H.lit('swing', true); }
  // (indoors: from the ceiling over the way you're pointing, and gently: there isn't the room)
  under(q) { const P = this.B.pos, f = this.B.floor(P.x, P.z), x = P.x + q.hx * 1.7, z = P.z + q.hz * 1.7; _a.set(P.x + q.hx * 0.9, P.y + 1.4, P.z + q.hz * 0.9); const c = this.B.ray(_a, _b.set(0, 1, 0), 5, _hit); this.hook.set(c ? c.x : x, c ? c.y : f + 2.3, c ? c.z : z); q.x = x; q.z = z; q.y = f + 4.6; q.low = f + HOLD + 0.22; q.L = q.y - q.low; q.best = 5; q.G = 9; q.clear = 0.1; }
  // the nearest tall thing to where you're pointing: a tree, a lamp post, a roof. It has to be well over your head
  nearest(way, q) {
    const R = this.H.g.room, P = R.park, eye = this.H.eye; let best = 0; q.best = q.G = q.clear = 0; const see = (x, y, z) => { const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z, d = Math.hypot(dx, dy, dz); if (d < 4 || d > NEARBY || dy < d * 0.17) return; const c = (dx * way.x + dy * way.y + dz * way.z) / d, s = c - d * 0.0012; if (c > CONE && s > best) { best = s; this.hook.set(x, y, z); } };
    if (P) { const L = P.lamps; if (L && L.at) for (let i = 0; i < L.n; i++) if (Math.abs(L.at[i * 3] - eye.x) < NEARBY) see(L.at[i * 3], L.at[i * 3 + 1] + 4.05, L.at[i * 3 + 2]); for (const h of P.homes || []) { if (Math.abs(h.x - eye.x) > NEARBY + 14 || Math.abs(h.z - eye.z) > NEARBY + 14) continue; const c = Math.cos(h.ry), s = Math.sin(h.ry), w = h.d.size[0] / 2, y = (h.d.reach && h.d.reach.y1 || 4.75) - 0.05; for (let u = -w + 0.6; u <= w; u += 2) see(h.x + u * c, y, h.z - u * s); }
      for (const c of P.forest && P.forest.cells || []) { if (Math.abs(c.x - eye.x) > NEARBY + 17 || Math.abs(c.z - eye.z) > NEARBY + 17) continue; for (const t of c.L) if (!t.small && t.kind < KINDS.length) see(t.x, t.y + KINDS[t.kind].h * t.k * 0.82, t.z); } }
    // (and whatever the hand's really pointing at, anywhere)
    if (way.y > 0.1) { const c = this.B.ray(eye, way, NEARBY, _hit); if (c && c.y > eye.y + 1.5 && c.d > 4) { best = 1; this.hook.set(c.x, c.y, c.z); } } return best > 0; }
  stand() { const P = this.B.pos; _p.x = P.x; _p.y = P.y + HOLD; _p.z = P.z; }
  let(quiet = false) { const h = this.by; if (!h) return; this.by = null; const k = this.rope.letGo(); if (this.lines) this.lines[h.i].drop(); this.lean.reel = 0; this.H.lit('swing', false); this.H.lit('reel', false); if (quiet) { this.rope.on = false; return; } if (k > 0.4) { this.sound.bells(false, 0.7); this.H.buzz(h, 0.35, 30); } }

  // each little step of it (body.js: B.rope). The speed's ours: what the body made of it since is only what it ran into
  step(P, v, dt) {
    if (this.first) { this.first = false; v.copy(this.keep); this.B.edges(v); } if (this.zipping) { this.zoom(P, v, dt); return; }
    _p.x = P.x; _p.y = P.y + HOLD; _p.z = P.z; if (this.rope.on) { this.rope.swing(_p, v, dt, this.world, this.lean); if (this.rope.done) this.let(); } else this.rope.fly(_p, v, dt, this.world, this.lean); }

  // ---------------------------------------------------------------- the zip: straight there, and stood on it
  zip(h, from, way) {
    const H = this.H, B = this.B, to = this.spot(from, way, _c); if (!to) { H.buzz(h, 0.15, 20); return false; } const P = B.pos, far = Math.hypot(to.x - P.x, to.y - P.y, to.z - P.z); if (far < 1.6) return false; if (this.by) this.let(true); this.rope.on = false;
    // (over whatever's in the way: how high it has to bend to clear it)
    let up = clamp(far * 0.07, 0.35, 3); for (let i = 1; i < 14; i++) { const e = i / 14, y = this.world.top(P.x + (to.x - P.x) * e, P.z + (to.z - P.z) * e) + 0.5 - (P.y + (to.y - P.y) * e), b = 4 * e * (1 - e); if (y > up * b) up = Math.min(14, y / b); }
    this.zipping = { x0: P.x, y0: P.y, z0: P.z, x1: to.x, y1: to.y, z1: to.z, up, t: 0, T: clamp(0.5 + far / 21, 0.6, 2.6), h, stuck: 0 }; this.hook.set(to.x, to.y + 0.25, to.z); this.lines[h.i].shoot(h, this.hook); this.lines[1 - h.i].drop(); this.real = 1; this.pop(0, false); this.pop(1, false);
    if (B.air !== 'swing' || B.grounded) { B.push(_a.set(0, 1, 0)); B.mode('swing'); } B.grounded = false; B.rope = this.tick; this.first = true; this.flying = true; this.keep.set(0, 0.5, 0); H.buzz(h, 0.7, 50); this.sound.bells(true, 1.2, 7); H.noise('zip', null, 0.7); H.did('zip'); return true; }
  // where that'd put you: on top of what's pointed at
  spot(from, way, out) {
    const c = this.B.ray(from, way, FAR, _hit); if (c) out.set(c.x, c.y, c.z); else if (way.y < 0.35 && !this.indoors) { out.copy(from).addScaledVector(way, 26); out.y = this.world.top(out.x, out.z); } else return null;
    if (c && Math.abs(c.ny) < 0.5) { const y = this.world.top(c.x - c.nx * 0.55, c.z - c.nz * 0.55); if (!this.indoors && y > c.y - 0.3 && y - c.y < 9) { out.set(c.x - c.nx * 0.55, y, c.z - c.nz * 0.55); } else { out.x += c.nx * 0.5; out.z += c.nz * 0.5; out.y = this.world.top(out.x, out.z); } }
    else { if (c && c.ny < -0.5) { out.x -= way.x * 0.4; out.z -= way.z * 0.4; } out.y = Math.max(this.world.top(out.x, out.z), this.B.floor(out.x, out.z)); }
    const O = this.world.outer; if (O) { out.x = clamp(out.x, O.x0 + 1, O.x1 - 1); out.z = clamp(out.z, O.z0 + 1, O.z1 - 1); } return out; }
  zoom(P, v, dt) { const Z = this.zipping; Z.t += dt; const e1 = clamp(Z.t / Z.T, 0, 1), e = e1 * e1 * e1 * (e1 * (e1 * 6 - 15) + 10), k = 1 / Math.max(dt, 1e-3) * Math.min(1, dt * 14 + ease(Z.t * 4)); _a.set(Z.x0 + (Z.x1 - Z.x0) * e, Z.y0 + (Z.y1 - Z.y0) * e + Z.up * 4 * e * (1 - e) + 0.02, Z.z0 + (Z.z1 - Z.z0) * e); v.set((_a.x - P.x) * k, (_a.y - P.y) * k, (_a.z - P.z) * k); const l = v.length(); if (l > 44) v.multiplyScalar(44 / l);
    if (_a.distanceTo(P) > 2.2) Z.stuck += dt; if (Z.t >= Z.T || Z.stuck > 0.3) { this.zipping = null; if (Z.stuck > 0.3) v.multiplyScalar(0.3); else v.set(0, -0.5, 0); this.rope.kick = 0; this.lines[Z.h.i].drop(); this.H.buzz(Z.h, 0.4, 40); } }

  // ---------------------------------------------------------------- every picture
  landed() { this.rope.row = 0; }
  update(dt) {
    const H = this.H, B = this.B, h = this.by; this.t += dt; this.first = true; this.keep.copy(B.vel); const S = this.lean; if (h) this.turnT += dt;
    // (the stick leans you over; on a screen, pushed forwards, it pulls you in as well)
    { const l = Math.hypot(H.look.x, H.look.z) || 1, fx = H.look.x / l, fz = H.look.z / l, s = H.stick; S.sx = -fz * s.x - fx * s.z; S.sz = fx * s.x - fz * s.z; if (!H.xr && this.rope.on) { const on = s.z < -0.5; if (on !== S.reel > 0) { S.reel = on ? 0.8 : 0; H.lit('reel', on); } } }
    if (this.flying) {
      if (B.air !== 'swing') { if (this.rope.on || this.zipping) { B.push(_a.set(0, 2.2, 0)); B.mode('swing'); B.rope = this.tick; this.keep.copy(B.vel); } else { this.flying = false; B.rope = null; this.landed(); } }      // (a toe on the ground: that's no reason to stop)
      this.sound.wind(B.vel.length()); }
    if (h && this.rope.on) {
      // (what it's caught on's low, or you've come up to it: the tinsel whips on up to a bauble)
      if (this.real === 1 && this.rope.t > 0.3) { const dy = this.hook.y - H.eye.y, d = this.hook.distanceTo(H.eye); if (dy < d * 0.2 || d < 3) { this.real = 0.99; this.pop(h.i, true); } } if (this.real > 0 && this.real < 1) this.real = Math.max(0, this.real - dt * 4); if (this.real < 1) this.lines[h.i].end.lerpVectors(this.high, this.hook, ease(this.real));
      if (this.rope.ripe) { if ((this.buzzT -= dt) <= 0) { this.buzzT = 0.11; H.buzz(h, this.ripeSaid ? 0.45 : 0.8, 35); this.ripeSaid = true; } } }
    for (const l of this.lines) l.update(dt, this.t, this.rope.on || this.zipping ? this.rope.on ? this.rope.taut : 1 : 0.4); for (let i = 0; i < 2; i++) this.hang(i, dt); this.aiming(dt); this.parcels.update(dt); }
  // the bauble it hangs from: pops out, sways, and is gone when the rope is
  pop(i, on) { const b = this.baubles[i]; if (on) { b.userData.on = true; b.userData.v = 9; b.position.copy(this.high); b.visible = true; } else b.userData.on = false; }
  hang(i, dt) { const b = this.baubles[i], U = b.userData; if (!b.visible) return; if (U.on && !this.lines[i].on) U.on = false; if (U.on) { U.v += ((1 - U.k) * 190 - U.v * 13) * dt; U.k = Math.max(0.01, U.k + U.v * dt); } else { U.k -= dt * 4.5; if (U.k <= 0.02) { U.k = 0; b.visible = false; return; } } b.scale.setScalar(0.5 * U.k); b.rotation.set(Math.sin(this.t * 2.3 + i) * 0.12, this.t * 0.9, Math.sin(this.t * 1.9) * 0.12); }
  // where a squeeze would zip you to, while your arm's held out at something (a hand at a time, a dozen times a second)
  aiming(dt) {
    const H = this.H, m = this.mark; if ((this.aimT -= dt) > 0) return; this.aimT = 0.08; const xr = H.xr; let h = H.hands[this.aimI], ok = !this.flying || !this.rope.on; if (xr) { const o = H.hands[1 - this.aimI], good = (q) => q.here && q.out > 0.55 && !q.full && !q.trigger && !q.grip; if (!good(h)) { if (good(o)) { this.aimI = 1 - this.aimI; h = o; } else ok = false; } } else ok = ok && this.flying !== true;
    const to = ok ? this.spot(xr ? h.palm : H.eye, xr ? h.aim : H.look, _c) : null, d = to ? to.distanceTo(H.eye) : 0; if (!to || d < 3.5) { m.visible = false; return; } m.visible = true; m.position.set(to.x, to.y + 0.06, to.z); m.quaternion.setFromAxisAngle(_a.set(1, 0, 0), -Math.PI / 2); m.scale.setScalar(clamp(d * 0.11, 0.7, 5)); }
}
