// WHO YOU MEET IN THE WOOD (behind the coats: wardrobe.js). Fennel the faun, with an umbrella and an armful of parcels; Bert and Bramble, who are beavers, and live in the bank of sticks by the
// pond; the Snow Queen, on a sledge with two white reindeer, who'd like the wardrobe door shut; and the Lion, who comes walking down between the trees with the light round him, and it all
// starts to thaw. All our own designs and our own words.
//
// What happens the first time (about a minute, and there's always something to do): the lamp's frozen, and yours are the only warm hands; it's no sooner lit than she's there, wanting to know who
// did that; SNOWBALLS; then a roar out of the trees, and she's off. He'd like a stroke, and that's the end of the winter. Every bit goes on by itself if you'd rather only watch.
//
// They walk (every foot's put down and stays put till it's picked up: `foot` below), breathe, blink, look you in the eye, talk with their mouths, and answer if you tap them or stroke them.
//   const F = new Folks(wood, { name, small, ask(what) say what's wanted: 'lamp' 'snow' 'lion', buzz(k, ms) })   await F.build()   F.arrive() you're here   F.update(dt, head, fwd)   F.touch(who)   F.toss(from, which way) a snowball   F.feel(at) your hand's there   F.leave()
import * as THREE from 'three';
import { LAMP, DOOR, LODGE, TRACK, OFF, LIONS, POND, ground } from './wood_look.js';
import { babble, sfx } from '../../audio.js';
import { WoodSounds, crunch } from './wood_sounds.js';
import { Snowballs, SAY, TAPS } from './wood_play.js';
import { snd } from '../details_sound.js';
import { paintBubble, paintAside, dropAside } from '../../paintaside.js';

const PI = Math.PI, TAU = PI * 2, V3 = THREE.Vector3, { sin, cos, atan2, hypot, abs, min, max, sqrt, acos } = Math, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, rnd = Math.random;
const wrap = (a) => atan2(sin(a), cos(a)), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, near = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const _t = new V3(), _u = new V3(), _h = new V3(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _q = new THREE.Quaternion(), _w = new V3(), _x = new V3(), _y = new V3();

// how each is put together and gets about. legs: [the three bones, (a hoof), hung from the chest?, where the toe is, when in the stride]. s0, s1: how long a stride, and how much more the faster it goes; duty: how much of it a foot's down
const KIND = {
  lion: { r: 1.5, cy: 0.9, legs: [['fuL', 'flL', 'fpL', 0, 1, 0.60, 0.25], ['fuR', 'flR', 'fpR', 0, 1, 0.60, 0.75], ['huL', 'hlL', 'hpL', 0, 0, -0.54, 0], ['huR', 'hlR', 'hpR', 0, 0, -0.54, 0.5]], s0: 0.62, s1: 0.55, duty: 0.64, lift: 0.10, up: 0.5, curl: 0.55, sink: 0.035, bob: 0.014, print: [2, 0.21], open: 0.72, eye: [1.5, 1.05], snout: [1.36, 1.28], turn: 1.5, neck: 0.5, quick: 3.2, pitch: 0.48, wide: 0.75, breath: 1.5 },
  deer: { r: 1.5, cy: 1.0, legs: [['fuL', 'flL', 'fpL', 0, 1, 0.41, 0], ['fuR', 'flR', 'fpR', 0, 1, 0.41, 0.5], ['huL', 'hlL', 'hpL', 0, 0, -0.46, 0.52], ['huR', 'hlR', 'hpR', 0, 0, -0.46, 0.02]], s0: 0.95, s1: 0.33, duty: 0.52, lift: 0.17, up: 0.7, curl: 0.9, sink: 0.02, bob: 0.035, print: [3, 0.13], open: 0.85, eye: [1.45, 0.76], snout: [1.38, 0.95], turn: 2, neck: 0.5, quick: 4, pitch: 0.8, wide: 0.6, breath: 1.2 },
  faun: { r: 1.0, cy: 0.9, legs: [['thL', 'shL', 'ftL', 'hoL', 0, 0.03, 0], ['thR', 'shR', 'ftR', 'hoR', 0, 0.03, 0.5]], s0: 0.62, s1: 0.5, duty: 0.6, lift: 0.085, up: 0.42, curl: 0.5, sink: 0.012, bob: 0.018, print: [3, 0.105], open: 0.46, eye: [1.45, 0.09], snout: [1.41, 0.13], turn: 3.4, neck: 0.35, quick: 6, pitch: 1.22, wide: 0.42, breath: 0.8 },
  queen: { r: 1.2, cy: 1.0, legs: [], open: 0.40, eye: [1.69, 0.08], snout: [1.65, 0.12], turn: 2, neck: 0.35, quick: 3.5, pitch: 1.45, wide: 0.6, breath: 0 },
  beaver: { r: 0.9, cy: 0.5, legs: [], s0: 0.34, s1: 0.22, duty: 0.6, print: [1, 0.17], open: 0.95, eye: [0.86, 0.12], snout: [0.78, 0.17], turn: 3, neck: 0, quick: 5.5, pitch: 0.95, wide: 0.42, breath: 0.6 },
};

// ---------------------------------------------------------------- one of them
class Beast {
  constructor(W, model, kind, who = {}) {
    const m = W.M[model], K = this.K = KIND[kind]; this.W = W; this.kind = kind; Object.assign(this, { name: '', color: '#444', pitch: K.pitch, size: 1 }, who); const G = this.G = new THREE.Group(), B = this.b = {}, bones = [], inv = [];
    m.bones.forEach(([n, p, x, y, z]) => { const b = new THREE.Bone(), q = p < 0 ? [0, 0, 0, 0, 0] : m.bones[p]; b.name = n; b.position.set(x - q[2] * (p >= 0), y - q[3] * (p >= 0), z - q[4] * (p >= 0)); b.at = new V3(x, y, z); b.r = b.position.clone(); (p < 0 ? G : bones[p]).add(b); bones.push(b); inv.push(new THREE.Matrix4().makeTranslation(-x, -y, -z)); B[n] = b; });
    for (const n of ['neck', 'head', 'faL', 'faR', 'uaL', 'uaR', 'chest']) if (B[n]) B[n].rotation.order = 'YXZ'; const geo = (W.geos = W.geos || {})[model] || (W.geos[model] = W.geo(m)), s = this.mesh = new THREE.SkinnedMesh(geo, W.matSkin); s.bind(new THREE.Skeleton(bones, inv), new THREE.Matrix4()); s.boundingSphere = new THREE.Sphere(new V3(0, K.cy, 0), K.r); G.add(s); G.scale.setScalar(this.size); G.visible = false; W.add(G);
    this.legs = K.legs.map(([a, b, c, d, front, z, at]) => { const A = B[a], Q = B[b], C = B[c], D = d ? B[d] : null, py = D ? D.at.y : 0, uy = Q.at.y - A.at.y, uz = Q.at.z - A.at.z, ly = C.at.y - Q.at.y, lz = C.at.z - Q.at.z, au = atan2(uz, -uy), al = atan2(lz, -ly), th = atan2(C.at.z - A.at.z, A.at.y - C.at.y); return { a: A, b: Q, c: C, d: D, front, at, px: C.at.x, py, pz: D ? D.at.z : z, ay: C.at.y - py, az: C.at.z - (D ? D.at.z : z), ox: C.at.x - A.at.x, Lu: hypot(uy, uz), Ll: hypot(ly, lz), au, al, s: Math.sign(au - th) || 1, p: 0, wy: 0 }; });
    this.x = this.z = this.yaw = 0; this.sit = 0; this.t = rnd() * 50; this.reset();
  }
  reset() { this.v = this.w = this.ph = this.turnV = 0; this.to = null; this.face = null; this.eyeOn = null; this.hy = this.hp = 0; this.act = null; this.talkT = this.jaw = 0; this.mouthing = null; this.blinkT = 1 + rnd() * 3; this.earT = rnd() * 3; this.glT = 2; this.gx = this.gy = 0; this.br = rnd() * 3; this.k = {}; this.dy = 0; this.led = false; this.look = null; this.G.visible = false; }
  put(x, z, yaw = 0) { this.x = x; this.z = z; this.yaw = yaw; this.dy = ground(x, z); this.G.visible = true; return this; }
  // off to a place (and then turned to face something: { x, z })
  go(x, z, v = 1, then = null) { this.to = { x, z, v, best: 1e9, stuck: 0 }; this.then = then; return this; }
  get still() { return !this.to && this.v < 0.05; }
  do(n, secs = 1.2) { this.act = { n, t: 0, T: secs }; return this; }
  // how much of doing something they're doing just now (0..1: into it, and out again)
  k_(n, a = 0.22, b = 0.3) { const A = this.act; return A && A.n === n ? ease(A.t / A.T / a) * ease((1 - A.t / A.T) / b) : 0; }
  // where their mouth, or the top of their head, is (the wood's metres)
  mouth(out, y = 0) { const K = this.K, a = this.yaw + this.hy * 0.6, s = this.size, l = this.lift || 0; return out.set(this.x + sin(a) * K.snout[1] * s, this.dy + l + K.snout[0] * s + y, this.z + cos(a) * K.snout[1] * s); }

  move(dt, others) {
    const K = this.K, T = this.to; let want = this.yaw, v = 0; if (T) { let dx = T.x - this.x, dz = T.z - this.z; const d = hypot(dx, dz); if (d < T.best - 0.08) { T.best = d; T.stuck = 0; } else T.stuck += dt; if (d < 0.12 || T.stuck > (d < 1.6 ? 0.8 : 3)) { this.to = null; if (this.then) { this.face = this.then; this.then = null; } } else {
      dx /= d; dz /= d; for (const o of others) { if (o === this || !o.solid) continue; const ex = this.x - o.x, ez = this.z - o.z, q = hypot(ex, ez), r = (o.wide || 0.5) + K.wide; if (q < r + 0.5 && q > 0.01 && (ex * dx + ez * dz) < 0) { const k = (r + 0.5 - q) * 1.6, s = Math.sign(ex * dz - ez * dx) || 1; dx += ex / q * k * 0.6 + dz * s * k * 0.8; dz += ez / q * k * 0.6 - dx * s * k * 0.8; } }
      want = atan2(dx, dz); const off = abs(wrap(want - this.yaw)); v = T.v * clamp(1.25 - off * 1.1, 0.12, 1) * clamp(d / (0.35 + T.v * 0.35), 0.3, 1); } }
    else if (this.face) { want = atan2(this.face.x - this.x, this.face.z - this.z); if (abs(wrap(want - this.yaw)) < (this.w > 0.05 ? 0.05 : 0.5)) want = this.yaw; }
    const tv = clamp(wrap(want - this.yaw) * 3.2, -K.turn, K.turn); this.turnV = near(this.turnV, tv, 7, dt); this.yaw = wrap(this.yaw + this.turnV * dt); this.v = near(this.v, v, 5, dt); if (this.v < 0.02 && !T) this.v = 0; this.x += sin(this.yaw) * this.v * dt; this.z += cos(this.yaw) * this.v * dt;
  }
  // the stride: which foot's where
  stride(dt) {
    const K = this.K, turn = this.shove ? 1.6 : abs(this.turnV); this.w = near(this.w, clamp(max(this.v / 0.4, turn / 0.7), 0, 1), 6, dt); if (this.w < 0.004) this.w = 0; const S = K.s0 + K.s1 * this.v, ve = max(this.v, turn * 0.4, 0.3 * this.w); this.S = S; this.ve = ve; this.ph = (this.ph + ve / S * dt) % 1;
  }
  // a foot put where it should be: the leg bent to reach it (worked out in the frame of whatever the leg hangs from, so the body can dip and sway and the foot doesn't slide)
  foot(L, x, y, z, tip, Mi, pitch) {
    const c = cos(tip), s = sin(tip), D = L.d; _t.set(L.px + x, L.py + y + L.ay * c - L.az * s, L.pz + z + L.ay * s + L.az * c).applyMatrix4(Mi).sub(L.a.r); const tx = _t.x - L.ox, dn = hypot(_t.y, tx), d = clamp(hypot(dn, _t.z), abs(L.Lu - L.Ll) + 0.01, (L.Lu + L.Ll) * 0.9995), at = atan2(_t.z, dn), A = acos(clamp((L.Lu * L.Lu + d * d - L.Ll * L.Ll) / (2 * L.Lu * d), -1, 1)) * L.s, au = at + A, al = atan2(d * sin(at) - L.Lu * sin(au), d * cos(at) - L.Lu * cos(au)), ru = L.au - au, rl = L.al - al - ru;
    L.a.rotation.set(ru, 0, atan2(tx, -_t.y)); L.b.rotation.x = rl; L.c.rotation.x = tip - pitch - ru - rl; if (D) D.rotation.x = -tip * 0.9 + L.hang;
  }
  walk(near1) {
    const K = this.K, B = this.b, N = this.legs.length; if (!N) return; B.hips.updateMatrix(); _m.copy(B.hips.matrix).invert(); let pc = B.hips.rotation.x; if (N > 2) { B.chest.updateMatrix(); _n.multiplyMatrices(B.hips.matrix, B.chest.matrix).invert(); pc += B.chest.rotation.x; }
    const cy = cos(this.yaw), sy = sin(this.yaw), D = K.duty - clamp(this.v - 2, 0, 3) * 0.045, sz = this.size;
    for (const L of this.legs) {
      const p = (this.ph + L.at) % 1, was = L.p; L.p = p; const reach = this.S * D * (this.v / max(this.ve, 0.01)) / sz; let z, y = 0, tip; if (p < D) { const k = p / D; z = reach * (0.5 - k); tip = K.up * ease((k - 0.55) / 0.45); L.hang = 0; } else { const k = (p - D) / (1 - D); z = reach * (-0.5 + ease(k)); y = K.lift * sin(PI * Math.pow(k, 0.85)) * (0.7 + 0.3 * min(1, this.v)); tip = K.up * (1 - ease(k / 0.45)) + K.curl * sin(PI * k) * (N > 2 && !L.front ? 0.35 : 0.8); L.hang = 0.35 * sin(PI * k); }
      const w = this.w; z *= w; y *= w; tip *= w; L.hang *= w; const lx = L.px * sz, lz = (L.pz + z) * sz, wx = this.x + cy * lx + sy * lz, wz = this.z - sy * lx + cy * lz, g = ground(wx, wz) - this.dy; L.wy = L.wy + (g - L.wy) * 0.5; this.foot(L, 0, y + L.wy / sz + (this.air || 0), z, tip + (this.tipped || 0), L.front ? _n : _m, L.front ? pc : B.hips.rotation.x);
      if (p < was && w > 0.35) { this.W.print(wx, wz, this.yaw, K.print[1] * sz, K.print[0]); if (near1) this.step(wx, wz); }
    }
  }
  step(x, z) { _u.set(x + this.W.at.x, this.dy, z + this.W.at.z); crunch(_u, 0.20 + 0.16 * this.K.r, 4); }

  // the face: eyes on you (with a glance away now and then), a blink, the ears, the jaw
  head(dt) {
    const K = this.K, B = this.b, E = this.eyeOn, s = this.size; let y = 0, p = 0; if ((this.glT -= dt) < 0) { const away = rnd() < 0.4; this.glT = away ? 0.5 + rnd() * 0.9 : 2 + rnd() * 3.5; this.gx = away ? (rnd() - 0.5) * 1.3 : (rnd() - 0.5) * 0.10; this.gy = away ? (rnd() - 0.6) * 0.4 : 0; }
    const c = cos(this.yaw), n = sin(this.yaw), hx = this.x + n * K.eye[1] * s, hz = this.z + c * K.eye[1] * s, hyy = this.dy + (this.lift || 0) + K.eye[0] * s; if (E) { const dx = E.x - hx, dz = E.z - hz, d = hypot(dx, dz); y = wrap(atan2(dx, dz) - this.yaw); if (abs(y) > 2.2 || d < 0.05) y = p = 0; else p = atan2(hyy - E.y, max(d, 0.4)); } const talk = this.talkT > 0 ? 0.35 : 1;
    y = clamp(y + this.gx * talk, -1.25, 1.25); p = clamp(p + this.gy * talk, -0.6, 0.65); this.hy = near(this.hy, y, K.quick, dt); this.hp = near(this.hp, p, K.quick, dt); const ey = clamp(y - this.hy, -0.5, 0.5), ep = clamp(p - this.hp, -0.3, 0.3), kn = K.neck;
    if (B.neck) { B.neck.rotation.y += this.hy * kn; B.neck.rotation.x += this.hp * kn * 0.5; } B.head.rotation.y += this.hy * (1 - kn); B.head.rotation.x += this.hp * (1 - kn * 0.5); for (const e of [B.eyeL, B.eyeR]) { e.rotation.y = ey; e.rotation.x = ep; }
    if ((this.blinkT -= dt) < -0.17) this.blinkT = rnd() < 0.18 ? 0.12 : 1.6 + rnd() * 4; const shut = this.blinkT < 0 ? sin(PI * clamp(-this.blinkT / 0.17, 0, 1)) : 0, kiss = max(shut, this.shutK || 0), o = lerp(-1.082 * K.open * (this.awe || 1), 0.33, kiss); B.lidL.rotation.x = B.lidR.rotation.x = o;
    if (B.earL) { if ((this.earT -= dt) < -0.35) { this.earT = 1 + rnd() * 5; this.earS = rnd() < 0.5 ? 0 : 1; } const f = this.earT < 0 ? sin(-this.earT / 0.35 * PI * 3) * 0.32 : 0, back = this.earsBack || 0; B.earL.rotation.set(-back * 0.6, back * 0.5, (this.earS ? 0 : f) + back * -0.4); B.earR.rotation.set(-back * 0.6, -back * 0.5, (this.earS ? f : 0) + back * 0.4); }
    // (talking: the mouth goes with the words, near enough)
    if (this.talkT > 0) this.talkT -= dt; const t = this.t, say = this.mouthing ? (this.mouthing[(this.mouthT += dt) * 30 | 0] || (this.mouthT * 30 >= this.mouthing.length ? (this.mouthing = null, 0) : 0)) * 1.35 : this.talkT > 0 ? max(0, sin(t * 15.1) * 0.55 + sin(t * 23.7 + 1) * 0.45) * (0.65 + 0.35 * sin(t * 4.1)) : 0; this.jaw = near(this.jaw, max(say * (this.gab || 0.24), this.gape || 0), 26, dt); B.jaw.rotation.x = this.jaw; if (this.talkT > 0) { B.head.rotation.x += sin(t * 6.3) * 0.035; B.head.rotation.z += sin(t * 2.9) * 0.05; }
    // (your breath shows out here, and so does theirs)
    if (K.breath && (this.br -= dt) < 0) { this.br = this.talkT > 0 ? 0.7 + rnd() * 0.5 : 2.6 + rnd() * 1.4; const a = this.yaw + this.hy, m = this.mouth(_u), k = K.breath * (this.v > 2 ? 1.6 : 1); this.W.puff(m.x, m.y, m.z, sin(a) * 0.35 * k + sin(this.yaw) * this.v * 0.6, 0.07, cos(a) * 0.35 * k + cos(this.yaw) * this.v * 0.6, 0.12 * k, 1.5, 0.28, this.warmth ? 0.9 : 0.72, this.warmth ? 0.74 : 0.80); }
  }
  update(dt, others, d) {
    if (!this.G.visible) return; this.t += dt; if (this.act && (this.act.t += dt) > this.act.T) this.act = null; if (!this.rides) { if (!this.led) this.move(dt, others); this.stride(dt); this.dy = near(this.dy, ground(this.x, this.z), 14, dt); }
    const B = this.b; for (const n in B) { const b = B[n]; if (!b.leg) b.rotation.set(0, 0, 0); } B.hips.position.copy(B.hips.r); this.pose(dt); this.head(dt); this.walk(d < 9); if (!this.rides) { this.G.position.set(this.x, this.dy, this.z); this.G.rotation.y = this.yaw; }
  }
  pose() {}
}

// ---------------------------------------------------------------- and how each carries itself
class Fennel extends Beast {
  constructor(W) { super(W, 'faun', 'faun', { name: 'Fennel', color: '#a0501c' }); const P = (n) => { const o = new THREE.Mesh(W.geo(W.M[n]), W.mat); o.frustumCulled = false; o.raycast = () => {}; return o; }; this.brolly = P('brolly'); this.b.haR.add(this.brolly); this.parcels = P('parcels'); this.b.chest.add(this.parcels); this.wob = this.wobV = 0; }
  pose(dt) {
    const B = this.b, t = this.t, w = this.w, a = this.ph * TAU, bow = this.k_('bow'), jump = this.act && this.act.n === 'jump' ? this.act.t / this.act.T : -1, look = this.k_('call'), hop = jump >= 0 ? sin(PI * clamp((jump - 0.10) / 0.42, 0, 1)) * 0.17 : 0, duck = jump >= 0 ? sin(PI * clamp(jump / 0.12, 0, 1)) * 0.05 + sin(PI * clamp((jump - 0.5) / 0.2, 0, 1)) * 0.07 : 0, br = sin(t * 1.9);
    B.hips.position.y += -0.012 * w - duck - 0.05 * bow + cos(a * 2) * 0.016 * w + (1 - w) * 0.003 * br; B.hips.position.x += sin(a) * 0.018 * w + sin(t * 0.7) * 0.012 * (1 - w); B.hips.position.z -= 0.09 * bow; B.hips.rotation.y = cos(a) * 0.10 * w; B.hips.rotation.z = sin(a) * 0.045 * w; B.hips.position.y += hop; this.lift = this.air = hop;
    B.chest.rotation.x = 0.05 * w + 0.75 * bow + 0.012 * br * (1 - w) - 0.12 * look; B.chest.rotation.y = -cos(a) * 0.14 * w; B.neck.rotation.x = 0.1 * bow; B.head.rotation.x = -0.35 * bow;
    // the umbrella, held up over him: whatever the arm does, it stays the right way up
    const uR = -0.42 - 0.35 * bow + 0.05 * sin(a) * w + 0.02 * br, fR = -1.42 + 0.25 * bow; B.uaR.rotation.set(uR, 0, -0.10); B.faR.rotation.set(fR, 0.30, 0); B.haR.rotation.x = 0.1; const U = this.brolly; U.position.set(0, -0.055, 0.012); _q.setFromEuler(_e.set(0.10 + 0.03 * sin(t * 1.1) + 0.10 * w, 0, 0.10 + 0.03 * sin(t * 0.8))); U.quaternion.copy(B.chest.quaternion).premultiply(B.hips.quaternion).multiply(B.uaR.quaternion).multiply(B.faR.quaternion).multiply(B.haR.quaternion).invert().multiply(_q);
    // the other arm's full of parcels, which wobble
    this.wobV += (-this.wob * 90 - this.wobV * 5 + (jump >= 0 && jump < 0.5 ? 26 * sin(t * 30) : 0) + sin(a * 2) * 5 * w) * dt; this.wob += this.wobV * dt; B.uaL.rotation.set(-0.30 + 0.03 * br, 0, 0.10); B.faL.rotation.set(-1.38, -0.62, 0); const Q = this.parcels; Q.position.set(0.135, 0.055 + 0.01 * br, 0.235); Q.rotation.set(-0.05, 0.22, this.wob);
    B.tail.rotation.y = sin(t * 11) * (0.25 + 0.5 * this.k_('jump')) * (sin(t * 0.9) > 0.3 ? 1 : 0.1); this.awe = 1 + 0.55 * (jump >= 0 ? 1 - jump : 0); this.gape = jump >= 0 && jump < 0.6 ? 0.30 : 0;
  }
}
const _e = new THREE.Euler();
class Beaver extends Beast {
  constructor(W, model, who) { super(W, model, 'beaver', who); this.gab = 0.32; }
  stride(dt) { super.stride(dt); const p = this.ph, was = this.p0 || 0; this.p0 = p; for (const m of [0, 0.5]) if (this.w > 0.35 && ((p + m) % 1) < ((was + m) % 1)) { const s = m ? -1 : 1, c = cos(this.yaw), n = sin(this.yaw); this.W.print(this.x + c * 0.105 * s + n * 0.08, this.z - n * 0.105 * s + c * 0.08, this.yaw, 0.17, 1); if (this.close) this.step(this.x, this.z); } }
  // (a waddle: they go from side to side, and the tail comes along behind)
  pose(dt) {
    const B = this.b, t = this.t, w = this.w, a = this.ph * TAU, bow = this.k_('bow'), slap = this.act && this.act.n === 'slap' ? this.act.t / this.act.T : -1, wave = this.k_('wave'), br = sin(t * 2.3), talk = this.talkT > 0 ? 1 : 0; this.talkK = near(this.talkK || 0, talk, 5, dt); const g = this.talkK;
    B.hips.rotation.z = sin(a) * 0.13 * w; B.hips.rotation.y = cos(a) * 0.12 * w; B.hips.position.y += abs(sin(a)) * 0.018 * w + 0.004 * br * (1 - w); B.hips.rotation.x = 0.05 * w + 0.22 * bow; B.chest.rotation.set(0.02 * br + 0.42 * bow, -cos(a) * 0.10 * w + 0.06 * sin(t * 0.6) * (1 - w), -sin(a) * 0.07 * w); B.head.rotation.z = -sin(a) * 0.05 * w;
    for (const s of [1, -1]) { const F = s > 0 ? B.ftL : B.ftR, p = (this.ph + (s > 0 ? 0 : 0.5)) % 1, k = p < 0.6 ? 0.5 - p / 0.6 : -0.5 + ease((p - 0.6) / 0.4), up = p < 0.6 ? 0 : sin(PI * (p - 0.6) / 0.4); F.position.set(F.r.x, F.r.y + up * 0.05 * w, F.r.z + k * this.S * 0.6 * w * (this.v / max(this.ve || 1, 0.01))); F.rotation.set(-up * 0.35 * w - 0.05 * w - 0.22 * bow, 0, -B.hips.rotation.z * 0.8); }
    B.uaL.rotation.set(-0.12 * br * 0.3 - 0.35 * g * (0.6 + 0.4 * sin(t * 3.1)) + sin(a) * 0.25 * w, 0, 0.10 + 0.22 * g * (0.5 + 0.5 * sin(t * 2.3 + 1))); B.uaR.rotation.set(-0.35 * g * (0.6 + 0.4 * sin(t * 2.7 + 2)) - sin(a) * 0.25 * w - 2.1 * wave, 0, -0.10 - 0.22 * g * (0.5 + 0.5 * sin(t * 2.6)) - 0.35 * wave); B.faL.rotation.x = -0.25 * g * (0.5 + 0.5 * sin(t * 4.1)); B.faR.rotation.x = -0.25 * g * (0.5 + 0.5 * sin(t * 3.6)) - 0.5 * wave; B.faR.rotation.z = wave * sin(t * 14) * 0.5;
    let up = 0.03 + 0.02 * sin(t * 1.3), k = 0; if (slap >= 0) { k = slap < 0.45 ? ease(slap / 0.4) : 1 - ease((slap - 0.45) / 0.07); up += 0.75 * k; if (slap > 0.52 && !this.act.hit) { this.act.hit = true; const x = this.x - sin(this.yaw) * 0.5, z = this.z - cos(this.yaw) * 0.5; _u.set(x + this.W.at.x, this.dy, z + this.W.at.z); sfx('thwack', _u, 0.7); sfx('land', _u, 0.4); for (let i = 0; i < 6; i++) { const q = rnd() * TAU; this.W.puff(x, this.dy + 0.05, z, sin(q) * 0.8, 0.5, cos(q) * 0.8, 0.22, 0.9, 0.7, 0.55, 0.66); } } } B.tail.rotation.x = up - B.hips.rotation.x; B.tail2.rotation.x = 0.35 * k; B.tail.rotation.y = -sin(a) * 0.12 * w - B.hips.rotation.y; B.tail.rotation.z = -B.hips.rotation.z;
  }
}
class Queen extends Beast {
  constructor(W) { super(W, 'queen', 'queen', { name: 'The Snow Queen', color: '#2b7fb8' }); this.rides = true; this.gab = 0.17; this.cape = 0; }
  pose(dt) {
    const B = this.b, t = this.t, pt = this.k_('point', 0.14, 0.2), shoo = max(this.k_('drive', 0.1, 0.3), this.k_('hit', 0.1, 0.5) * 0.6), hit = this.k_('hit', 0.08, 0.5), br = sin(t * 1.5), talk = this.talkT > 0 ? 1 : 0, S = this.sledge, v = S ? S.v : 0, at = clamp(this.hy, -0.9, 0.9); this.talkK = near(this.talkK || 0, talk, 4, dt); this.lift = S ? S.floor : 0; this.awe = 1 + 0.35 * shoo;
    B.chest.rotation.set(0.012 * br - 0.05 + 0.20 * shoo, at * 0.25, 0.03 * sin(t * 0.8)); B.neck.rotation.x = -0.05; B.head.rotation.x = -0.07 + 0.05 * pt - 0.22 * hit; B.head.rotation.z = 0.06 * sin(t * 0.55) + hit * 0.20 * sin(t * 31); this.shutK = hit * 0.9; B.hips.rotation.z = 0.02 * sin(t * 0.6) + (v > 0.3 ? 0.02 * sin(t * 9) : 0);
    B.hips.rotation.y = B.skirt.rotation.y = 0; B.hips.rotation.y = at * 0.38; const g = this.talkK * (1 - pt), left = this.hy > 0, L = left ? pt : 0, R = left ? 0 : pt; B.uaR.rotation.set(-1.42 * R - 0.22 * g * (0.6 + 0.4 * sin(t * 2.2)) - 0.18 - 2.2 * shoo, at * R * 0.55, -0.13 - 0.25 * g - 0.1 * shoo); B.faR.rotation.set(-0.08 * R - 0.8 * g - 0.35 * (1 - R) - 0.3 * shoo, 0, 0); B.haR.rotation.x = -0.1 + 0.12 * sin(t * 9) * R;
    B.uaL.rotation.set(lerp(-0.50, -1.45, L), at * L * 0.55, 0.16); B.faL.rotation.set(lerp(-0.62, -0.08, L), 0.15 * (1 - L), 0); B.haL.rotation.x = lerp(0.3, 0.12 * sin(t * 9), L);
    this.cape = near(this.cape, clamp(v * 0.11, 0, 0.75) + 0.03 * sin(t * 2.1) + (v > 1 ? 0.06 * sin(t * 11) : 0), 5, dt); B.cape.rotation.x = this.cape; B.skirt.rotation.x = -0.02 * sin(t * 1.1);
  }
}
class Lion extends Beast {
  constructor(W) { super(W, 'lion', 'lion', { name: 'The Lion', color: '#b9770e', size: 1.1 }); this.gab = 0.26; this.warmth = true; }
  pose(dt) {
    const B = this.b, t = this.t, w = this.w, a = this.ph * TAU, bow = this.k_('bow', 0.3, 0.35), shake = this.k_('shake', 0.15, 0.25), roar = this.k_('roar', 0.18, 0.35), love = this.k_('love', 0.2, 0.3), br = sin(t * 1.25); this.shutK = near(this.shutK || 0, love * 0.92 + bow * 0.5, 7, dt); this.gape = roar * 0.62; this.earsBack = roar * 0.8 + love * 0.4;
    B.hips.position.y += -0.03 * w + cos(a * 2) * 0.012 * w - 0.02 * bow; B.hips.position.x += sin(a) * 0.022 * w + 0.02 * sin(t * 0.45) * (1 - w); B.hips.rotation.z = sin(a) * 0.04 * w; B.hips.rotation.x = 0.20 * bow; B.hips.rotation.y = cos(a) * 0.035 * w;
    B.chest.rotation.x = 0.010 * br * (1 - w) + 0.16 * bow; B.chest.rotation.z = -sin(a) * 0.07 * w + shake * sin(t * 17) * 0.05; B.chest.rotation.y = -cos(a) * 0.05 * w; B.neck.rotation.x = 0.05 + 0.03 * sin(a * 2 + 0.6) * w + 0.012 * br + 0.12 * bow - 0.24 * roar + 0.10 * love; B.neck.rotation.z = shake * sin(t * 17 - 0.7) * 0.30 + love * 0.10 * sin(t * 1.7); B.head.rotation.z = shake * sin(t * 17 - 1.4) * 0.26 + love * 0.16 * sin(t * 1.7 + 0.5); B.head.rotation.x = -0.22 * roar + 0.16 * bow;
    const f = 0.9 + 0.6 * sin(t * 0.23); for (let i = 1; i <= 4; i++) { const q = B['t' + i]; q.rotation.y = sin(t * f - i * 0.75) * (0.10 + 0.07 * i) * (1 - 0.4 * w); q.rotation.x = (i > 2 ? 0.12 : 0.05) * sin(t * 0.8 - i * 0.6) + (i > 2 ? 0.12 : 0) + 0.05 * roar; }
  }
}
class Deer extends Beast {
  constructor(W, side) { super(W, 'deer', 'deer', { name: 'Reindeer' }); this.rides = true; this.side = side; this.paw = 3 + rnd() * 4; }
  pose(dt) {
    const B = this.b, t = this.t, w = this.w, a = this.ph * TAU, br = sin(t * 2.1), toss = this.k_('toss', 0.2, 0.3), fast = clamp(this.v / 5, 0, 1); if (!this.act && this.v < 0.2 && (this.paw -= dt) < 0) { this.paw = 3 + rnd() * 6; this.do('toss', 1.1); if (rnd() < 0.5) this.bells(0.12); }
    B.hips.position.y += (-0.02 + abs(cos(a)) * 0.05 * fast) * w; B.hips.rotation.x = sin(a * 2) * 0.04 * fast; B.chest.rotation.x = -sin(a * 2 + 0.4) * 0.05 * fast + 0.008 * br; B.neck.rotation.x = 0.16 * fast + sin(a * 2) * 0.06 * w - 0.30 * toss + 0.02 * br; B.head.rotation.x = -0.08 * fast + 0.25 * toss * sin(t * 9); B.tail.rotation.y = sin(t * 13) * (sin(t * 1.1 + this.side) > 0.6 ? 0.4 : 0.03); this.earsBack = fast * 0.7;
  }
  bells(v) { this.W.jingle(this.x, this.dy + 1, this.z, v); }
}

// ---------------------------------------------------------------- the sledge: along the way between the trees, the two reindeer in front and the Queen stood up in it
class Way { constructor(P) { const c = new THREE.CatmullRomCurve3(P.map(([x, z]) => new V3(x, 0, z)), false, 'centripetal'), n = this.n = 240; this.L = c.getLength(); this.p = c.getSpacedPoints(n); } at(s, out) { const f = clamp(s / this.L, 0, 1) * this.n, i = min(this.n - 1, Math.floor(f)); return out.lerpVectors(this.p[i], this.p[i + 1], f - i); } }
const FLOOR = 0.385, GAP = 2.9, TREES = [[-5.6, 1.6], [7.4, -4.4], [-7.9, -2.6], [5.8, 0.4], [3.3, 4.9], [-3.4, 4.6]];      // (TREES: the ones round the clearing, for snow to come off)
class Sledge {
  constructor(W, queen) {
    this.W = W; const G = this.G = new THREE.Group(), m = new THREE.Mesh(W.geo(W.M.sledge), W.mat); m.frustumCulled = false; m.raycast = () => {}; G.add(m); G.rotation.order = 'YXZ'; G.visible = false; W.add(G); this.floor = FLOOR; this.Q = queen; queen.sledge = this; G.add(queen.G); queen.G.position.set(0, FLOOR, -0.18); queen.G.scale.setScalar(0.98); this.deer = [new Deer(W, 1), new Deer(W, -1)]; for (const d of this.deer) { G.add(d.G); d.G.position.set(0.42 * d.side, 0, GAP); d.G.scale.setScalar(0.96); d.ph = d.side > 0 ? 0 : 0.13; }
    this.in = this.out = new Way([...TRACK, ...OFF]); this.a = new V3(); this.f = new V3(); this.v = 0; this.s = 0; this.way = null; this.x = this.z = this.yaw = 0; this.wide = 1.2; this.solid = false; this.jT = 0;
    this.stop = this.from = new Way(TRACK).L + 1.1;      // (where she pulls up: just past the lamp, so you can see her without turning, on a phone too)
  }
  come(from = 1) { this.way = this.in; this.s = from; this.v = 6.5; this.end = this.stop; this.show(true); this.place(); }
  leave() { this.way = this.out; this.s = this.from; this.v = 0.2; this.end = this.out.L - 1; this.going = true; for (const d of this.deer) d.do('toss', 0.5); }
  show(on) { this.G.visible = on; this.Q.G.visible = on; for (const d of this.deer) d.G.visible = on; this.solid = on; if (!on) { this.way = null; this.going = false; } }
  get here() { return this.G.visible && !this.going && this.v < 0.15; }
  place() { const w = this.way, a = this.a, f = this.f; w.at(this.s - 1.1, a); w.at(this.s + 2.6, f); this.yaw = atan2(f.x - a.x, f.z - a.z); w.at(this.s, a); this.x = a.x; this.z = a.z; const c = cos(this.yaw), n = sin(this.yaw), ya = ground(a.x - n * 0.9, a.z - c * 0.9), yb = ground(a.x + n * GAP, a.z + c * GAP), q = atan2(yb - ya, GAP + 0.9); this.pitch = q; this.y = lerp(ya, yb, 0.9 / (GAP + 0.9)); this.G.position.set(a.x, this.y + 0.02, a.z); this.G.rotation.set(-q, this.yaw, 0); }
  update(dt, d) {
    if (!this.G.visible) return; if (this.way) { const left = this.end - this.s, top = this.going ? 7.5 : 6.5, brake = this.going ? 99 : sqrt(max(0, 2 * 2.3 * left)); this.v = this.going ? min(top, this.v + dt * 4.2) : min(top, brake, this.v + dt * 5); if (this.in_the_way) this.v = this.was = max(0, (this.was ?? this.v) - dt * 14); else this.was = this.v; this.s = min(this.end, this.s + this.v * dt); if (left < 0.03 && !this.going) this.v = 0; this.place(); if (this.going && left < 0.1) this.show(false); }
    const c = cos(this.yaw), n = sin(this.yaw); for (const q of [...this.deer]) { const lx = 0.42 * q.side; q.x = this.x + c * lx + n * GAP; q.z = this.z - n * lx + c * GAP; q.yaw = this.yaw; q.dy = this.y + sin(this.pitch) * GAP; q.v = this.v; q.w = near(q.w, clamp(this.v / 0.5, 0, 1), 6, dt); const S = q.K.s0 + q.K.s1 * this.v; q.S = S; q.ve = max(this.v, 0.3 * q.w); q.ph = (q.ph + q.ve / S * dt) % 1; } const Q = this.Q; Q.x = this.x - n * 0.18; Q.z = this.z - c * 0.18; Q.yaw = this.yaw; Q.dy = this.y;
    // (bells on the harness, and the snow coming off the runners)
    if (this.v > 0.6 && (this.jT -= dt) < 0) { this.jT = lerp(0.34, 0.15, this.v / 7); this.W.jingle(this.x + n * GAP, this.y + 1, this.z + c * GAP, 0.30); } if (this.v > 2.5 && d < 24) for (const m of [1, -1]) if (rnd() < dt * 26) this.W.puff(this.x + c * 0.43 * m - n * 1.1, this.y + 0.06, this.z - n * 0.43 * m - c * 1.1, c * 0.5 * m + n * this.v * 0.25 + (rnd() - 0.5), 0.5 + rnd() * 0.5, -n * 0.5 * m + c * this.v * 0.25 + (rnd() - 0.5), 0.3, 1.0, 0.55, 0.52, 0.63);
  }
}

// ---------------------------------------------------------------- a robin: the lamp's his
class Robin {
  constructor(W) { this.W = W; this.m = new THREE.Mesh(W.geo(W.M.robin), W.mat); this.m.scale.setScalar(1.15); this.m.rotation.order = 'YXZ'; W.add(this.m); this.p = new V3(); this.a = new V3(); this.b = new V3(); this.f = 1; this.t = 0; this.next = 4; this.yaw = 0; this.sing = 0; this.wing = 0; }
  put(x, y, z) { this.p.set(x, y, z); this.f = 1; }
  fly(x, y, z) { this.a.copy(this.p); this.b.set(x, y, z); this.f = 0; this.T = max(0.35, this.a.distanceTo(this.b) / 5.5); _u.copy(this.p).add(this.W.at); snd('wings', _u, 0.12); }
  update(dt, head) {
    const m = this.m; this.t += dt; const d = hypot(this.p.x - head.x, this.p.z - head.z); if (this.f < 1) { this.f = min(1, this.f + dt / this.T); const k = ease(this.f); this.p.lerpVectors(this.a, this.b, k); const h = min(1.2, this.a.distanceTo(this.b) * 0.16); m.position.copy(this.p); m.position.y += sin(PI * k) * h + sin(this.t * 60) * 0.012; this.yaw = atan2(this.b.x - this.a.x, this.b.z - this.a.z); m.rotation.set(0.35 * cos(PI * k), this.yaw, sin(this.t * 55) * 0.35); return; }
    // (hops about, cocks his head at you, and sings)
    if ((this.next -= dt) < 0) { this.next = 1.2 + rnd() * 3.5; const r = rnd(); if (this.p.y < 2 && d < 1.3) { this.fly(LAMP[0] + 0.02, ground(...LAMP) + 3.27, LAMP[1]); this.next = 6; } else if (this.p.y > 2.6 && r < 0.18) { const a = rnd() * TAU, x = LAMP[0] + sin(a) * 1.6, z = LAMP[1] + cos(a) * 1.6; this.fly(x, ground(x, z), z); } else if (this.p.y < 2.6 && r < 0.25) this.fly(LAMP[0] + 0.02, ground(...LAMP) + 3.27, LAMP[1]); else if (this.p.y < 2.6 && r < 0.8) { const a = this.yaw + (rnd() - 0.5) * 1.6, x = this.p.x + sin(a) * 0.12, z = this.p.z + cos(a) * 0.12; this.a.copy(this.p); this.b.set(x, ground(x, z), z); this.f = 0; this.T = 0.16; } else { if (rnd() < 0.5) { this.sing = 1.6; _u.copy(this.p).add(this.W.at); snd('robin', _u, 0.32); } this.to = atan2(head.x - this.p.x, head.z - this.p.z) + (rnd() - 0.5) * 1.5; } }
    this.sing = max(0, this.sing - dt); if (this.to !== undefined) this.yaw += wrap(this.to - this.yaw) * min(1, dt * 14); m.position.copy(this.p); m.position.y += this.sing ? abs(sin(this.t * 13)) * 0.006 : 0; m.rotation.set(this.sing ? -0.28 + sin(this.t * 26) * 0.05 : sin(this.t * 1.7) * 0.05, this.yaw, this.sing ? 0 : sin(this.t * 0.9) * 0.12);
  }
}

// ---------------------------------------------------------------- what they say: one speech bubble between them, the same as the family's
class Bubble {
  constructor(W, small) { this.W = W; const k = this.k = small ? 0.75 : 1, c = this.c = document.createElement('canvas'); c.width = 1024 * k; c.height = 512 * k; const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const s = this.s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 12; s.visible = false; s.raycast = () => {}; W.root.add(s); this.t = 0; this.who = null; this.at = new V3();
    // (on a screen, whoever's talking near the edge of it: the whole bubble's still on it. Never in a headset)
    s.onBeforeRender = (r, sc, cam) => { if (r.xr.isPresenting) return; const e = cam.matrixWorldInverse.elements, q = s.matrixWorld.elements, p = s.position, x = e[0] * q[12] + e[4] * q[13] + e[8] * q[14] + e[12], z = -(e[2] * q[12] + e[6] * q[13] + e[10] * q[14] + e[14]); if (z < 0.3) return; const half = z / cam.projectionMatrix.elements[0]; if (Math.abs(x) > half * 1.3) return; const room = max(0, half * 0.97 - s.scale.x / 2), m = clamp(x, -room, room) - x; if (Math.abs(m) < 1e-4) return; const w = cam.matrixWorld.elements; p.x += w[0] * m; p.y += w[1] * m; p.z += w[2] * m; s.updateMatrixWorld(); }; }
  say(who, text, secs = 0) { if (this.who && this.who !== who) { this.who.talkT = 0; this.who.mouthing = null; }
    const d = { text, lp: { has: false }, color: who.color, name: who.name.toUpperCase(), k: this.k }, words = text.split(' ').length; this.t = secs ? secs + 0.35 : 1.4 + text.length * 0.050; this.who = who; this.wait = true; who.talkT = secs || min(this.t - 0.7, 0.5 + words * 0.27); const here = () => { paintBubble(this.c.getContext('2d'), d); this.tex.needsUpdate = true; this.wait = false; }; if (!paintAside('bubble', d, this.c.width, this.c.height, this.tex, this, () => { this.wait = false; }, here)) here();
    if (!secs) { who.mouth(_u).add(this.W.at); babble(_u, clamp(Math.round(words * 1.35), 3, 22), who.pitch); } return secs ? secs + 0.10 : this.t;
  }
  stop() { this.t = 0; if (this.who) { this.who.talkT = 0; this.who.mouthing = null; } this.who = null; this.s.visible = false; dropAside(this); }
  // (sized for how far away it is, as the family's are)
  update(dt, head) { if (this.t <= 0) return; this.t -= dt; const w = this.who, s = this.s; if (this.t <= 0 || !w || !w.G.visible) { this.stop(); return; } const K = w.K, a = w.yaw + w.hy * 0.5, q = K.eye[1] * w.size * 0.75, h = this.at.set(w.x + sin(a) * q, w.dy + (w.lift || 0) + (K.eye[0] + (K === KIND.beaver ? 0.17 : K === KIND.faun ? 0.24 : K === KIND.queen ? 0.30 : 0.25)) * w.size, w.z + cos(a) * q), d = h.distanceTo(head), k = d < 3 ? max(0.35, d * 0.4) : min(3.2, 1.2 + (d - 3) * 0.27); s.scale.set(1.2 * k, 0.6 * k, 1); s.position.set(h.x, h.y + 0.12 + 0.36 * k, h.z); s.visible = !this.wait; }
  dispose() { this.stop(); this.disposed = true; this.s.removeFromParent(); this.tex.dispose(); this.s.material.dispose(); }
}

// ---------------------------------------------------------------- all of them, and what happens
const WHO = { f: 'faun', b: 'bert', m: 'bramble', q: 'queen', l: 'lion' }, HOLD = 11.5, NIGH = 9, LATE = 5;      // (how far short of the clearing he waits, back between the trees: till he roars, when he comes on a step or two, clear of the way she'll go)
export class Folks {
  constructor(W, o) { this.W = W; this.o = o; this.done = false; this.all = []; this.said = {}; this.you = { x: 0, z: 0, wide: 0.7, solid: true }; this.post = { x: LAMP[0], z: LAMP[1], wide: 0.35, solid: true }; this.home = { x: DOOR[0], z: DOOR[1], wide: 1.0, solid: true }; this.snd = o.snd || new WoodSounds(); this.hang = null; this.glim = { eyeAt: new V3(LAMP[0], ground(...LAMP) + 2.6, LAMP[1]) }; this.head = new V3(); this.fx = 0; this.fz = -1; this.last = new V3(); }
  async build(step) {
    const W = this.W, a = this.all; W.jingle = (x, y, z, v) => { _u.set(x + W.at.x, y, z + W.at.z); snd('tinkle', _u, v); if (rnd() < 0.6) snd('chimeRod', _u, v * 0.16); }; this.faun = new Fennel(W); await step(); this.bert = new Beaver(W, 'beaver1', { name: 'Bert', color: '#2f6b3a', pitch: 0.82 }); await step(); this.bramble = new Beaver(W, 'beaver2', { name: 'Bramble', color: '#a8325a', pitch: 1.4 }); await step(); this.queen = new Queen(W); await step(); this.sled = new Sledge(W, this.queen); await step(); this.lion = new Lion(W); await step(); this.robin = new Robin(W); this.bub = new Bubble(W, this.o.small); await step(); this.balls = new Snowballs(W); await step(); const way = new Way(LIONS); await step();
    a.push(this.faun, this.bert, this.bramble, this.lion); for (const c of a) { c.solid = true; c.wide = c.K.wide; } this.list = [...a, this.queen, ...this.sled.deer]; this.lionWay = way; this.others = [...a, this.you, this.post, this.home, this.sled]; for (const c of this.list) for (const L of c.legs) for (const b of [L.a, L.b, L.c, L.d]) if (b) b.leg = true;
  }
  // everybody off home, and nothing left behind them
  leave(quiet = true) { this.hang = null; this.bub.stop(); if (quiet) this.snd.close(); this.balls.clear(); this.duel = this.want = null; this.due = null; this.W.gutter = 0; for (const c of this.list) c.reset(); this.sled.show(false); this.play = null; this.glow = this.dawn = 0; this.warm(0); this.gust = 0; this.W.fall.U.uGust.value = 0; this.W.fall.U.uK.value = 0.85; }
  arrive() { this.leave(false); this.snd.open(this.done); this.t = 0; this.got = this.slow = false; this.ouch = this.nextBall = 0; this.ow = 0; this.hold = HOLD; this.dawnV = 0.25; this.W.freeze(!this.done); this.due = []; this.wait = 0; this.gustK = 0; this.glow = this.glowTo = 0; this.dawnTo = this.dawn = 0; this.lionAt = null; this.rest = false; this.robin.put(LAMP[0] + 0.02, ground(...LAMP) + 3.27, LAMP[1]); this.play = this.done ? this.again() : this.tale(); this.last.set(99, 0, 99); }

  // a place to stand near you, `side` round from the way you're facing, and in the clearing
  spot(side, dist, out = {}, me = null) { if (this.o.narrow) { side *= 0.72; dist *= 1.28; } this.me = me; side = -side; let a = atan2(this.fx, this.fz), x = this.head.x, z = this.head.z; if (z > 0.8 && this.fz > 0) a = atan2(-x, -4.5 - z); for (let i = 0; i < 9; i++) { const q = a + side + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.35, X = x + sin(q) * dist, Z = z + cos(q) * dist; if (this.free(X, Z)) { out.x = X; out.z = Z; return out; } } const q = atan2(-x, -4.5 - z) + side; out.x = x + sin(q) * dist; out.z = z + cos(q) * dist; return out; }
  free(x, z) { return hypot(x / 7.0, (z + 4.4) / 6.6) < 1 && hypot(x - LAMP[0], z - LAMP[1]) > 0.95 && hypot(x - DOOR[0], z - DOOR[1]) > 2.1 && hypot((x - POND[0]) / (POND[2] + 0.4), (z - POND[1]) / (POND[3] + 0.4)) > 1 && z > -7.9 && !this.all.some(c => c !== this.me && c.G.visible && hypot((c.to ? c.to.x : c.x) - x, (c.to ? c.to.z : c.z) - z) < c.K.wide + (this.me ? this.me.K.wide : 0.4) + 0.12); }
  come(c, side, dist, v = 1.1) { const s = this.spot(side, dist, {}, c); c.side = side; c.dist = dist; c.go(s.x, s.z, v, this.you); return c; }
  // somebody says one of the lines in wood_play.js (words: what's in the bubble, if that's not quite the same). Gives how long it takes
  // (their voice is on its way still: everything waits for it, as long as LATE, rather than them mouthing it; once it's had to give up on one, only a second. speak() is them saying it)
  line(id, act, secs, words) { this.hang = null; if (this.snd.coming(id)) { this.hang = { id, act, secs, words, t: this.slow ? 1 : LATE }; return this.snd.lasts(id) + 0.10; } return this.speak(id, act, secs, words); }
  speak(id, act, secs, words) { const who = this[WHO[id[0]]]; if (act) who.do(act, secs || (act === 'bow' ? 1.8 : act === 'slap' ? 0.9 : 1.4)); who.mouth(_u); const d = _u.distanceTo(this.head); if (d > 2.6) _u.sub(this.head).multiplyScalar((2.6 + (d - 2.6) * 0.22) / d).add(this.head); return this.bub.say(who, words || SAY[id], this.snd.say(id, _u.add(this.W.at), who)); }      // (from where they are, but as if they were nearer: she's to be heard right across the clearing)
  // a noise in the wood (its metres), or the game's own instead if it isn't here
  noise(n, x, y, z, vol, rate, or, k) { _u.set(x + this.W.at.x, y, z + this.W.at.z); if (!this.snd.fx(n, _u, vol, rate) && or) sfx(or, _u, k || 0.5); }
  later(secs, fn) { this.due.push([this.t + secs, fn]); }
  // the light round the lion, and the winter giving way to it
  warm(k) { const U = this.W.U, L = this.lion, f = L && L.act && L.act.n === 'roar' ? ease(L.act.t / 0.5) * (1 - ease((L.act.t - 1.6) / 1.4)) : 0; if (!L) return; U.uGold.value.w = k * 0.85; if (L.G.visible) { U.uGold.value.x = L.x + sin(L.yaw) * 0.5 + this.W.at.x; U.uGold.value.y = L.dy + 1.9; U.uGold.value.z = L.z + cos(L.yaw) * 0.5 + this.W.at.z; } const d = this.dawn || 0; this.W.dawn(d); this.W.halo(5, L.x, L.dy + 1.6, L.z, L.G.visible ? 3.1 + 3.2 * f : 0, (0.20 + 0.42 * f) * k, (0.125 + 0.25 * f) * k, (0.05 + 0.08 * f) * k); }

  // ---- what happens the first time. (It waits at each yield: so many seconds, or till something's so)
  *tale() {
    const { faun, bert, bramble, queen, lion, sled, snd: S, W } = this, me = this.o.name, up = me.toUpperCase(), three = [faun, bert, bramble], talk = (...a) => this.line(...a), quiet = () => this.bub.t < 0.27, by = (c, d) => hypot(c.x - this.head.x, c.z - this.head.z) < d; let T;
    // THE LAMP'S FROZEN. (He's right there, and he wasn't expecting anybody)
    faun.put(-1.0, -1.7, 0.3); faun.face = this.you; S.soon('f1', 'bleat', 'wood'); yield 0.65; T = this.t; yield () => !S.coming('f1') || this.t > T + LATE;
    this.noise('bleat', faun.x, 2.4, faun.z, 0.8, 1, 'boing', 0.3); talk('f1', 'jump', 1.0); S.soon('f2', 'lampon', 'ice'); yield 1.15; this.come(faun, this.o.narrow ? -0.17 : -0.30, 2.3, 1.6); yield quiet;
    faun.look = this.glim; talk('f2', 'call', 2.6); this.want = 'lamp'; T = this.t; yield () => this.got || this.t > T + 1.4; if (!this.got) this.ask('lamp'); yield () => this.got || this.t > T + 6.6;
    if (!this.got) { talk('f3', 'call', 2); yield () => this.got || this.t > T + 11; } if (!this.got) { faun.go(LAMP[0] - 0.62, LAMP[1] + 0.62, 2.2, { x: LAMP[0], z: LAMP[1] }); T = this.t; yield () => this.got || faun.still || this.t > T + 3.5; if (!this.got) { talk('f4'); T = this.t; yield () => this.got || this.t > T + 1.9; } }
    // LIT. And out they all come
    this.light(); S.soon('f14', 'm1', 'b1'); faun.look = null; yield 0.45; talk('f14', 'jump', 1.0); const a = LODGE[2], bx = LODGE[0] + sin(a) * 1.35, bz = LODGE[1] + cos(a) * 1.35; bramble.put(bx, bz, a); sfx('hatch', _u.set(bx + W.at.x, 1.4, bz + W.at.z), 0.8); this.come(bramble, -0.62, 2.4, 2.4); this.come(faun, 0.48, 2.2, 1.4); yield 0.8; bert.put(bx, bz, a); this.come(bert, -0.16, 2.6, 2.5); yield quiet;
    talk('m1', 'wave'); S.soon('b1', 'f5', 'sledge'); yield quiet; sled.come(13); this.gust = 0.7; talk('b1'); this.later(1.25, () => bert.do('slap', 0.9)); yield 1.6; for (const c of three) c.eyeOn = queen; yield quiet;
    // HER
    this.noise('sledge', sled.x, 2, sled.z, 1.5); S.soon('q1', 'q2', 'q3', 'blizzard'); for (const c of three) c.look = queen; talk('f5'); this.gust = 1; yield 1.2; this.come(faun, 0.95, 2.3, 1.4); this.come(bert, -0.45, 2.3, 1.4); this.come(bramble, -0.95, 2.4, 1.4); yield () => sled.here; yield quiet;
    lion.put(0, 0, 0); this.lionAt = 3; this.glowTo = 0.32; queen.eyeOn = this.glim.eyeAt; yield talk('q1', 'point', 2.4); queen.eyeOn = this.head; yield talk('q2', 'point', 2.8); talk('q3', 'drive', 4.2); S.soon('f6', 'splat', 'q4', 'q5', 'roar'); yield 0.9; this.gust = 2.1; W.gutter = 1; this.noise('blizzard', this.head.x + 2, 3, this.head.z - 2, 1.5, 1, 'gust', 0.8); this.later(2.2, () => this.noise('blizzard', this.head.x - 2, 3, this.head.z - 1, 1.1, 0.86)); yield quiet;
    // SNOWBALLS!
    this.fight(); talk('f6', 'jump', 1.0); yield () => this.won(); this.duel = null; if (this.t < this.ouch) yield quiet; talk('b3', 'wave'); S.soon('roar', 'q7', 'snowfall', 'flee'); yield 1.25;
    // AND HIM
    this.roar(); yield 2.3; talk('q7', 'drive', 5.2); S.soon('l1', 'l2', 'snort'); this.come(bert, -0.95, 2.4, 1.6); this.come(bramble, -0.62, 2.7, 1.6); this.come(faun, 0.70, 2.4, 1.4); yield 3.3; sled.leave(); this.noise('flee', sled.x - 1, 2, sled.z - 1.5, 1.8); this.gust = 0; this.dawnTo = 0.35; T = this.t; yield () => !sled.G.visible || sled.s > sled.from + 4 || this.t > T + 4; this.hold = 0; yield () => this.lionAt === null; T = this.t; yield () => lion.still || by(lion, 3.9) || this.t > T + 3;
    for (const c of three) { c.do('bow', 2.4); c.face = lion; } lion.eyeOn = this.head; talk('l1', 'bow', 2.6, `Good evening, ${me}. Don't mind her. Nobody sent her a card.`); S.soon('l2', 'rumble', 'bloom', 'l4'); yield quiet;
    this.got = false; this.want = 'lion'; talk('l2'); T = this.t; yield () => this.got || this.t > T + 1.6; if (!this.got) this.ask('lion'); yield () => this.got || this.t > T + 6.8; if (!this.got) { talk('l3'); if (!this.o.narrow) this.come(lion, 0, 2.2, 0.8); yield () => this.got || this.t > T + 11.2; } this.want = null;
    // THE THAW
    lion.do('love', 5); this.noise('rumble', lion.x, 1.8, lion.z, 1.6); if (this.o.buzz) this.o.buzz(0.4, 500); if (this.bub.who === lion && this.bub.t > 1) { this.bub.stop(); S.hush(); } yield 0.7; this.bloom(); S.soon('l4', 'm3', 'f7'); for (const c of three) c.face = this.you; yield 1.0; faun.do('jump', 1); yield 0.6; for (const c of [bert, bramble]) c.do('wave', 1.6); yield talk('l4');
    yield talk('m3', 'wave'); this.done = true; this.rest = true; if (this.o.merry) this.o.merry(); snd('windchime', null, 0.5); S.soon('b7'); yield talk('f7', 'jump', 1.0, `Merry Christmas, ${up}! Come back soon!`); yield 0.5; yield talk('b7'); this.idle();
  }
  // and any time after: they're all still there, the lamp's still lit, and she's still not happy about it
  *again() {
    const { faun, bert, bramble, queen, lion, sled, snd: S } = this, up = this.o.name.toUpperCase(), talk = (...a) => this.line(...a), quiet = () => this.bub.t < 0.27; let T; this.rest = true; this.hold = 0; faun.put(2.0, -1.4, 0); faun.face = this.you; faun.side = 0.62; faun.dist = 2.3; bert.put(-2.6, -2.0, 0.8); bert.face = this.you; bert.side = -0.95; bert.dist = 2.4; bramble.put(-1.6, -2.8, 0.6); bramble.face = this.you; bramble.side = -0.55; bramble.dist = 2.7; lion.put(-0.4, -5.6, 0); this.glow = this.glowTo = 1; this.dawn = this.dawnTo = 0.6; S.soon('f8', 'wood');
    yield 0.6; T = this.t; yield () => !S.coming('f8') || this.t > T + LATE; this.come(lion, 0, 2.9, 1.3); talk('f8', 'jump', 1.0, `${up}! You came BACK! I knew it!`); S.soon('l6', 'bloom'); yield quiet; T = this.t; yield () => lion.still || this.t > T + 4; lion.eyeOn = this.head; talk('l6', 'bow', 3); yield 0.8; this.bloom(); yield quiet; yield 7; T = this.t; yield () => quiet() || this.t > T + 6;
    sled.come(13); this.noise('sledge', 14, 2, -8, 2.2); this.gust = 1; S.soon('b2', 'q8', 'splat', 'q4', 'q5'); yield 0.8; for (const c of [faun, bert, bramble]) c.look = queen; talk('b2'); yield () => sled.here; queen.eyeOn = this.head; S.soon('q6', 'roar', 'q7', 'flee'); talk('q8', 'point', 2.2); yield quiet; this.gust = 1.8; this.fight(); yield () => this.won(); this.duel = null; if (this.t < this.ouch) yield quiet; this.roar(); yield 1.9; talk('q7', 'drive', 5.2); yield 3.3; sled.leave(); this.noise('flee', sled.x - 1, 2, sled.z - 1.5, 1.8); this.gust = 0; yield 8; this.idle();
  }
  // what's wanted of you, up on a card
  ask(what) { if (this.o.ask) this.o.ask(what); }
  // the lamp: you've only to come near it, or tap it
  warmed() { if (this.W.litTo || this.done) return false; this.light(); return true; }
  light() { if (this.W.litTo) return; this.W.thaw(); this.got = true; this.want = null; const y = this.glim.eyeAt.y; this.noise('lampon', LAMP[0], y, LAMP[1], 2.4, 1, 'powerup', 0.4); this.noise('ice', LAMP[0], y, LAMP[1], 1.6, 1.15, 'hit_glass', 0.5); snd('windchime', _u, 0.9); if (this.o.buzz) this.o.buzz(0.7, 160); this.later(1.1, () => { this.robin.put(LAMP[0] + 0.02, ground(...LAMP) + 3.27, LAMP[1]); this.robin.next = 0.1; }); }
  // SNOWBALLS: you, and the three of them (it's over when you've got her three times, or before long whatever happens)
  fight() { this.duel = { hits: 0, yours: 0, t: 0, next: 0.7, n: 0 }; this.ask('snow'); }
  won() { const D = this.duel; return !D || (D.hits >= 3 && D.t > 3.6) || D.t > (D.yours ? 9 : 7.6); }
  // where on somebody a snowball's going
  mark(c, out) { const K = c.K, s = c.size, f = c.legs.length > 2 ? 0.6 : 0.6, h = c === this.queen ? 0.90 : c.legs.length > 2 ? 0.92 : 0.86; return out.set(c.x + sin(c.yaw) * K.eye[1] * f * s, c.dy + (c.lift || 0) + K.eye[0] * h * s, c.z + cos(c.yaw) * K.eye[1] * f * s); }
  // one of yours. She's hard to miss (anywhere near will do); anybody else you've to aim at; else it goes where it goes
  toss(o, d) {
    if (this.t < this.nextBall || !this.play && !this.rest) return false; this.nextBall = this.t + 0.26; let who = null, best = 9; for (const c of this.list) { if (!c.G.visible || (c === this.lion && this.lionAt !== null)) continue; this.mark(c, _h).sub(o); const l = _h.length(), a = acos(clamp(_h.dot(d) / l, -1, 1)), q = c === this.queen ? (this.duel ? 0.85 : 0.35) : 0.16; if (l > 24 || a > q) continue; const k = c === this.queen ? a * 0.2 : a; if (k < best) { best = k; who = c; } }
    const from = _w.copy(o).addScaledVector(d, 0.35); from.y -= 0.14; if (who) { const c = who; this.balls.throw(from, (out) => this.mark(c, out), (p) => this.struck(c, p, true)); return true; }
    const e = _x.copy(o); for (let s = 0.6; s < 15; s += 0.3) { e.copy(o).addScaledVector(d, s); e.y -= s * s * 0.012; if (e.y < ground(e.x, e.z)) break; } if (e.y > ground(e.x, e.z) + 0.1 && d.y < 0.5) e.y = max(ground(e.x, e.z), e.y - 1.5); this.balls.throw(from, e, (p) => this.noise('splat', p.x, p.y, p.z, 0.5, 0.8 + rnd() * 0.2, 'splat', 0.25), 11); return true;
  }
  struck(c, p, yours) {
    this.noise('splat', p.x, p.y, p.z, yours ? 1.5 : 0.9, 0.9 + rnd() * 0.25, 'splat', 0.5); const D = this.duel, free = this.rest && this.bub.t < 0.3; if (yours && this.o.buzz) this.o.buzz(0.35, 50);
    if (c === this.queen) { if (D) { D.hits += yours ? 1 : 0.34; if (yours) D.yours++; } if (c.act && c.act.n === 'drive' && !D) return; c.do('hit', 0.75); if (this.t > this.ouch && ((D && (D.t > 2 || yours)) || free)) this.ouch = this.t + this.line(['q4', 'q5', 'q6'][this.ow++ % 3]); if (rnd() < 0.5) this.sled.deer[rnd() < 0.5 ? 0 : 1].do('toss', 0.9); return; }
    if (c.bells) { c.do('toss', 1); c.bells(0.35); this.noise('snort', c.x, 2, c.z, 1.1); return; }
    if (c === this.lion) { c.do('shake', 1.3); if (free) this.line('l9'); return; } if (c === this.faun) { c.do('jump', 1); this.noise('bleat', c.x, 2.4, c.z, 0.7, 1.05); if (free) this.line('f13'); return; } c.do(c === this.bert ? 'slap' : 'wave', 1); if (free) this.line(c === this.bert ? 'b3' : 'm5');
  }
  // the roar: everything stops
  roar() {
    const L = this.lion, x = L.x - this.head.x, z = L.z - this.head.z, d = max(0.1, hypot(x, z)), n = min(d, 3.5); this.hang = null; this.bub.stop(); this.snd.hush(); L.do('roar', 3.0); this.noise('roar', this.head.x + x / d * n, 2.4, this.head.z + z / d * n, 2.6, 1, 'roar', 1); this.glowTo = 1; this.glow = max(this.glow, 0.75); this.gust = 0; this.W.gutter = 0; this.queen.eyeOn = L.eyes; for (const c of [this.faun, this.bert, this.bramble]) c.look = L; if (this.o.buzz) this.o.buzz(0.9, 900); for (const q of this.sled.deer) q.do('toss', 1.6); this.ouch = this.t + 9; this.later(1.0, () => { if (this.hold) this.hold = NIGH; }); this.later(0.5, () => this.noise('snort', this.sled.x, 2, this.sled.z, 1.3));
    // (and down comes the snow off the trees)
    TREES.forEach(([tx, tz], i) => this.later(0.7 + i * 0.32, () => { const X = tx * 0.88, Z = -4.5 + (tz + 4.5) * 0.88; if (i % 2 === 0) this.noise('snowfall', X, 2, Z, 1.8, 0.85 + rnd() * 0.3, 'land', 0.4); for (let j = 0; j < 7; j++) this.W.puff(X + (rnd() - 0.5) * 1.6, 2.2 + rnd() * 1.6, Z + (rnd() - 0.5) * 1.6, 0, -1.6 - rnd(), 0, 0.45, 1.3, 0.55, 0.62, 0.72); }));
  }
  idle() { this.rest = true; }
  bloom() { const L = this.lion, x = L.x + sin(L.yaw) * 0.5, z = L.z + cos(L.yaw) * 0.5; this.W.flower(x, z); this.bl = 0; this.dawnTo = 0.85; this.dawnV = 0.7; this.bx = x; this.bz = z; this.blooming = true; _u.set(x + this.W.at.x, 1.2, z + this.W.at.z); snd('windchime', _u, 0.9); if (!this.snd.fx('bloom', _u, 2.0)) sfx('powerup', _u, 0.3); this.later(2.6, () => { this.robin.next = 0; snd('robin', _u.set(LAMP[0] + this.W.at.x, 3, LAMP[1] + this.W.at.z), 0.5); }); }

  // somebody's been tapped, or stroked
  touch(who) {
    const now = this.t; if (!who || !who.G.visible || now < (this.hush || 0)) return false; if (who === this.lion && this.want === 'lion') { this.got = true; this.hush = now + 1.2; return true; } const T = TAPS[who === this.bert ? 'bert' : who === this.bramble ? 'bramble' : who.kind]; if (!T) { if (who.bells) { who.do('toss', 1); who.bells(0.35); } this.hush = now + 0.8; return true; }
    this.hush = now + 1.2; if (who === this.lion) this.noise('rumble', who.x, 1.9, who.z, 1.1); if (who.kind === 'faun' && rnd() < 0.3) this.noise('bleat', who.x, 2.4, who.z, 0.4, 0.9 + rnd() * 0.2); if (!this.rest || (this.bub.t > 0.4 && this.bub.who !== who)) { if (!who.act) who.do(who === this.lion ? 'love' : who === this.queen ? 'point' : who.kind === 'beaver' ? 'wave' : 'bow', 1.6); return true; }      // (they're in the middle of something)
    const k = who.name, i = this.said[k] = ((this.said[k] ?? Math.floor(rnd() * T.length)) + 1) % T.length, [id, act] = T[i]; this.line(id, act === 'slap' ? null : act || null, act === 'love' ? 3 : undefined); if (act === 'slap') this.later(1.25, () => who.do('slap', 0.9)); return true;
  }
  // your hand's here (the headset): on the frozen lamp?
  feel(p) { return !this.W.litTo && hypot(p.x - LAMP[0], p.z - LAMP[1]) < 0.32 && p.y > ground(...LAMP) && this.warmed(); }
  // a tap on the lamp post
  post_(o, d) { const x = LAMP[0] - o.x, z = LAMP[1] - o.z, l = hypot(d.x, d.z); if (l < 0.05) return false; const s = (x * d.x + z * d.z) / (l * l), y = o.y + d.y * s - ground(...LAMP); return s > 0 && y > -0.3 && y < 3.5 && abs(x * d.z - z * d.x) / l < 0.42; }
  // which of them a ray's on (o: from, d: which way; the wood's metres)
  hit(o, d, reach) { let best = null, bd = reach; for (const c of this.list) { if (!c.G.visible) continue; const K = c.K, s = c.size, four = c.legs.length > 2; for (const [f, y, r] of four ? [[K.eye[1], K.eye[0], 0.42], [0.1, 0.95, 0.5], [-0.5, 0.9, 0.45]] : [[0, K.eye[0], 0.27], [0, K.eye[0] * 0.5, 0.36]]) { _h.set(c.x + sin(c.yaw) * f * s, c.dy + (c.lift || 0) + y * s, c.z + cos(c.yaw) * f * s).sub(o); const a = _h.dot(d); if (a < 0) continue; const q = _h.lengthSq() - a * a; if (q < r * r * s * s && a - r < bd) { bd = a - r; best = c; } } } return best; }
  // and which of them a hand's on
  at(p, r = 0.1) { for (const c of this.list) { if (!c.G.visible) continue; const K = c.K, s = c.size, a = c.yaw + c.hy * 0.6, hx = c.x + sin(a) * K.eye[1] * s, hz = c.z + cos(a) * K.eye[1] * s, hy = c.dy + (c.lift || 0) + K.eye[0] * s; if (hypot(p.x - hx, p.y - hy, p.z - hz) < r + (c.legs.length > 2 ? 0.30 : 0.19) * s || (c.legs.length > 2 && hypot(p.x - c.x - sin(c.yaw) * 0.35, p.y - c.dy - 1.15 * s, p.z - c.z - cos(c.yaw) * 0.35) < r + 0.42)) return c; } return null; }

  update(dt, head, fwd) {
    this.t += dt; this.head.copy(head); this.you.x = head.x; this.you.z = head.z; { const l = hypot(fwd.x, fwd.z); if (l > 0.15) { this.fx = fwd.x / l; this.fz = fwd.z / l; } } const W = this.W, L = this.lion;
    if (this.hang) { const H = this.hang; if ((H.t -= dt) <= 0 || !this.snd.coming(H.id)) { if (H.t <= 0) this.slow = true; this.hang = null; this.speak(H.id, H.act, H.secs, H.words); } }
    else if (this.play) { const w = this.wait; if (typeof w === 'function' ? w() || (this.late += dt) > 32 : (this.wait -= dt) <= 0) { const n = this.play.next(); this.late = 0; this.wait = n.value ?? 0; if (n.done) { this.play = null; this.idle(); } } }
    for (let i = this.due.length - 1; i >= 0; i--) if (this.due[i][0] <= this.t) { const f = this.due[i][1]; this.due.splice(i, 1); f(); }
    if (!W.litTo && this.t > 1 && hypot(head.x - LAMP[0], head.z - LAMP[1]) < 1.75) this.warmed(); if (this.want === 'lion' && L.G.visible && hypot(head.x - L.x, head.z - L.z) < 2.0) this.got = true;
    { const D = this.duel; if (D) { D.t += dt; if ((D.next -= dt) < 0) { D.next = 0.85 + rnd() * 0.5; const c = [this.bert, this.bramble, this.faun][D.n++ % 3]; c.do(c === this.faun ? 'jump' : 'wave', 0.8); if (c === this.bramble && D.n < 4 && this.bub.t < 0.3) this.line('m2'); const p = c.mouth(_w, 0.1), side = rnd() - 0.5; this.balls.throw(p, (out) => this.mark(this.queen, out).add(_y.set(side * 0.3, -0.35, 0)), (q) => this.struck(this.queen, q, false), 10); } } } this.balls.update(dt);
    // the lion, on his way down between the trees
    if (this.lionAt !== null && L) { const w = this.lionWay, wait = this.hold && this.lionAt > w.L - this.hold; L.v = near(L.v, wait ? 0 : this.hold === HOLD ? 1.7 : 2.6, 4, dt); const s = this.lionAt += dt * L.v; w.at(s, _t); w.at(s + 0.6, _u); L.x = _t.x; L.z = _t.z; L.yaw = atan2(_u.x - _t.x, _u.z - _t.z); L.led = true; L.turnV = 0; if (s > w.L - 1) { this.lionAt = null; L.led = false; L.G.visible = true; const p = this.come(L, 0, 2.9, 1.1); p.eyeOn = this.head; } } if (L.G.visible) (L.eyes = L.eyes || new V3()).set(L.x + sin(L.yaw), L.dy + 1.6, L.z + cos(L.yaw)); else (L.eyes = L.eyes || new V3()).set(-2, 2, -16);
    // they keep up with you, and give you room
    for (const c of this.all) { if (!c.G.visible) continue; const d = hypot(c.x - head.x, c.z - head.z); c.close = d < 7; { const r = c.K.wide + 0.30; c.shove = d < r && !c.led; if (c.shove) { const k = Math.min(1.8, (r - d) * 7) * dt / max(d, 0.02); c.x += (c.x - head.x) * k + (d < 0.02 ? 0.01 : 0); c.z += (c.z - head.z) * k; } }      // (you can't walk through anybody: they step back out of your way)
      if (c.look) c.eyeOn = c.look === L ? L.eyes : c.look.eyeAt || (c.look.eyeAt = new V3()); else if (c !== L || this.rest) c.eyeOn = this.head; if (c.look && c.look !== this.glim && !this.sled.G.visible && this.lionAt === null) c.look = null; if (this.rest && c.dist && !c.to && (d > c.dist + 2.2 || d < c.K.wide + 0.35) && this.t > (c.again || 0)) { c.again = this.t + 2.5; this.come(c, c.side, c.dist, c === L ? 1.15 : 1.35); } }
    if (this.queen.G.visible) (this.queen.eyeAt = this.queen.eyeAt || new V3()).set(this.queen.x, this.queen.dy + 2.0, this.queen.z);
    const sd = hypot(this.sled.x - head.x, this.sled.z - head.z); { const S = this.sled; S.in_the_way = false; if (S.way && S.G.visible) for (let a = 2; a <= 7; a += 1) { S.way.at(S.s + a, _t); if (hypot(_t.x - head.x, _t.z - head.z) < 1.9) S.in_the_way = true; } S.update(dt, sd); } for (const c of this.list) c.update(dt, this.others, hypot(c.x - head.x, c.z - head.z)); this.robin.update(dt, this.head); this.bub.update(dt, this.head);
    // the weather: her gust, his light
    this.gustK = near(this.gustK, this.gust || 0, this.gust ? 1.2 : 0.7, dt); this.glow = near(this.glow, this.glowTo, 0.7, dt); this.dawn = near(this.dawn, this.dawnTo, this.dawnV, dt); const F = W.fall.U; F.uGust.value = this.gustK; F.uK.value = clamp(0.8 + 0.3 * this.gustK - 0.62 * this.dawn, 0, 1); this.snd.wind(dt, 0.8 + 0.5 * this.gustK); this.warm(this.glow); if (this.blooming) { this.bl += dt; W.U.uBloom.value = this.bl * 1.7; W.green(this.bx, this.bz, 2.1 * ease(this.bl / 5.5)); if (this.bl > 7) this.blooming = false; }
    // shadows under everybody, and your own footprints
    const sh = (i, on, x, z, size, k) => W.shade(i, x, z, size, on ? k : 0); const f = this.faun, S = this.sled; sh(0, f.G.visible, f.x, f.z, 0.9, 0.55); [this.bert, this.bramble].forEach((c, i) => sh(1 + i, c.G.visible, c.x - sin(c.yaw) * 0.08, c.z - cos(c.yaw) * 0.08, 1.0, 0.65)); sh(3, L.G.visible, L.x + sin(L.yaw) * 0.45, L.z + cos(L.yaw) * 0.45, 1.5, 0.6); sh(4, L.G.visible, L.x - sin(L.yaw) * 0.5, L.z - cos(L.yaw) * 0.5, 1.25, 0.55); const on = S.G.visible, n = sin(S.yaw), c = cos(S.yaw); sh(5, on, S.x + n * 0.45, S.z + c * 0.45, 1.9, 0.6); sh(6, on, S.x - n * 0.55, S.z - c * 0.55, 1.9, 0.6); S.deer.forEach((q, i) => sh(7 + i, on, q.x, q.z, 1.5, 0.5)); const r = this.robin.p; sh(9, r.y < 2, r.x, r.z, 0.16, 0.4);
    { const l = this.last, dx = head.x - l.x, dz = head.z - l.z, d = hypot(dx, dz); if (d > 0.62) { if (d < 3) { const s = this.boot = -(this.boot || 1), X = head.x + dz / d * 0.09 * s, Z = head.z - dx / d * 0.09 * s; W.print(X, Z, atan2(dx, dz), 0.29, 1); _u.set(X + W.at.x, ground(X, Z), Z + W.at.z); crunch(_u, 0.42, 7); } l.set(head.x, 0, head.z); } }
  }
  dispose() { this.snd.drop(); if (this.bub) this.bub.dispose(); this.play = null; }
}
