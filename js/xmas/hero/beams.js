// WHAT LIGHT, FROST AND WIND LOOK LIKE (mighty.js, sunny.js): beams, the glowing line they leave, breath, sparks, flakes and rings of air. Four drawings for all of it, however much there is, and none at all
// when there's nothing about: everything's one square (or one ring) copied, and the graphics chip works out where each has got to from when it set off. So a puff costs this side a dozen numbers, once.
// All made once (ready), used over and over: nothing new is made while you're playing. No real lights.
//
//   B = new Beams(scene)              B.all: the lot, to be made ready before it's wanted (early.js)
//   B.beam(i, a, b, o)                from a to b, this picture only: ask again each picture. i: which (0 to 5). o: LOOKS.eyes, .palm...
//   B.mark(i, p, n, w, kind)          the beam's end is on something solid at p, facing n: the line it leaves goes on from where it was (kind 0 hot, 1 frost). B.lift(i): it's come away
//   B.frost(p, n, r, secs)            a patch of ice, spreading
//   B.puff(p, v, o)                   one soft bit: { life, s0, s1, a, col, glow (0 in the way, 1 only light), drag, rise, wob, shape (0 puff, 1 flake, 2 dot, 3 star) }
//   B.breath(at, dir, dt, k)          frosty breath, for this long
//   B.sparks(p, n, many, col)   B.steam(p, k)   B.petals(p, many)
//   B.ring(p, n, o)                   a ring of air: { r0, r1, life, wide, a, go (metres a second along n), col }
//   B.update(dt)   B.clear()   B.dispose()
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _v = V(), _c = new THREE.Color(), rnd = (a, b) => a + Math.random() * (b - a), BEAMS = 6, BITS = 420, MARKS = 260, RINGS = 10;
// (warm as a toaster's bars; sunlight; and what's in the middle of each: nearly white)
export const LOOKS = { eyes: { w: 0.017, mid: 0xfff0d2, col: 0xff7a1c, from: 0.42, a: 1 }, palm: { w: 0.075, mid: 0xfffbe8, col: 0xffb52e, from: 0.10, a: 0.95 }, hug: { w: 0.05, mid: 0xffffff, col: 0xffd98a, from: 0.1, a: 0.7 } };

// the four little pictures the bits are made of: a puff with wisps in it, a flake, a soft dot, a four-pointed star. How thick it is, and nothing else, is read
let ATLAS = null;
function atlas() {
  if (ATLAS) return ATLAS; const N = 64, c = document.createElement('canvas'); c.width = N * 4; c.height = N; const g = c.getContext('2d'); let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const soft = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(0.5, `rgba(255,255,255,${a * 0.45})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  for (let i = 0; i < 20; i++) { const a = R() * 7, d = Math.sqrt(R()) * 15; soft(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 7 + R() * 8, 0.32); }
  g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.save(); g.translate(96, 32); g.rotate(i * Math.PI / 3); g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27); g.stroke(); g.lineWidth = 2.6; for (const [y, l] of [[-12, 7], [-19, 6]]) { g.beginPath(); g.moveTo(-l, y - l * 0.7); g.lineTo(0, y); g.lineTo(l, y - l * 0.7); g.stroke(); } g.restore(); }
  soft(160, 32, 30, 1); soft(160, 32, 14, 1); soft(224, 32, 13, 1); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, q = i % 2 ? 4.5 : 29; g.lineTo(224 + Math.cos(a) * q, 32 + Math.sin(a) * q); } g.fill();
  const t = ATLAS = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
// (each colour already multiplied by how thick it is: so one drawing can have some that glow and some that are in the way)
const MIX = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, side: THREE.DoubleSide };
const END = '#include <colorspace_fragment>\n}', NOISE = 'float h1(float n){ return fract(sin(n) * 43758.5453); } float n1(float x){ float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }\n';

const BEAM_V = `attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; varying vec2 vP; varying vec4 vC; varying vec4 vD; varying float vL;
  void main() { vec3 a = (modelViewMatrix * vec4(iA.xyz, 1.0)).xyz, b = (modelViewMatrix * vec4(iB.xyz, 1.0)).xyz, d = b - a; float l = length(d); d /= max(l, 1e-4); vec3 p = mix(a, b, position.y + 0.5);
    // (turned to face you; and never thinner than you could see, however far off it's got)
    vec3 s = cross(d, normalize(p)); s = length(s) > 1e-4 ? normalize(s) : vec3(1.0, 0.0, 0.0); float w = max(iA.w, -p.z * 0.0011); p += s * position.x * 2.0 * w * 5.0 + d * position.y * w * 1.5; vP = vec2(position.x * 10.0, position.y + 0.5); vL = l; vC = iC; vD = iD; gl_Position = projectionMatrix * vec4(p, 1.0); }`;
const BEAM_F = `uniform float T; varying vec2 vP; varying vec4 vC; varying vec4 vD; varying float vL;\n${NOISE}
  void main() { float m = vP.y * vL, f = n1(m * 5.0 - T * 34.0 + vD.w * 40.0) * 0.3 + n1(m * 1.1 - T * 11.0) * 0.25, x = abs(vP.x), core = 1.0 - smoothstep(0.42 + f * 0.35, 1.0 + f * 0.3, x), glow = exp(-x * x * 0.30) * (0.55 + f * 0.5) * (1.0 - smoothstep(3.6, 5.0, x));
    float k = smoothstep(0.0, vD.x + 0.02, m) * smoothstep(0.0, 0.05, vL - m + 0.03) * vC.w; vec3 c = vC.rgb * glow + vec3(1.0, 0.95, 0.84) * core; gl_FragColor = vec4(c * k, clamp(core * 0.9 + glow * 0.45, 0.0, 1.0) * k * 0.8);
  ${END}`;

const BIT_V = `attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; attribute vec4 iE; uniform float T; varying vec2 vUv; varying vec4 vC; varying float vG;
  void main() { float t = T - iA.w, u = t / iB.w; if (t < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } float k = max(iD.z, 0.01), q = iE.z * 6.283; vec3 p = iA.xyz + iB.xyz * (1.0 - exp(-k * t)) / k + vec3(sin(t * 3.0 + q) * iE.y, 0.5 * iE.x * t * t, cos(t * 2.6 + q) * iE.y);
    vec4 m = modelViewMatrix * vec4(p, 1.0); float r = q + (iE.z - 0.5) * 3.0 * t, c = cos(r), s = sin(r), z = mix(iD.x, iD.y, sqrt(u)); m.xy += vec2(position.x * c - position.y * s, position.x * s + position.y * c) * z;
    // (right up against your eye it's gone: nothing's ever pushed in your face, and a big soft square up close is what costs a headset most)
    vC = vec4(iC.rgb, iE.w * min(1.0, u * 8.0) * (1.0 - u) * smoothstep(0.12, 0.45, -m.z)); vG = iC.w; vUv = vec2((uv.x + floor(iD.w + 0.5)) * 0.25, uv.y); gl_Position = projectionMatrix * m; }`;
const BIT_F = `uniform sampler2D map; varying vec2 vUv; varying vec4 vC; varying float vG; void main() { float a = texture2D(map, vUv).a * vC.a; if (a < 0.004) discard; gl_FragColor = vec4(vC.rgb * a, a * (1.0 - vG));
  ${END}`;

const MARK_V = `attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; uniform float T; varying vec3 vP; varying float vU; varying float vK; varying float vT; varying float vS;
  void main() { float t = T - iA.w; if (t < 0.0 || t > iD.x) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vec3 d = iB.xyz - iA.xyz; float l = length(d), w = iB.w * (iC.w > 0.5 ? smoothstep(0.0, 1.0, min(1.0, t * 1.6)) : 1.0); vec3 n = iC.xyz; d = l > 1e-4 ? d / l : normalize(abs(n.y) > 0.8 ? vec3(1.0, 0.0, 0.0) : cross(n, vec3(0.0, 1.0, 0.0))); vec3 s = normalize(cross(n, d));
    float x = position.x * 2.0 * w, y = (position.y + 0.5) * l + position.y * 2.0 * w; vP = vec3(x / w, y / w, l / w); vU = t / iD.x; vT = t; vK = iC.w; vS = iD.y; vec4 m = modelViewMatrix * vec4(iA.xyz + n * 0.003 + d * y + s * x, 1.0); m.xyz *= 0.9985; gl_Position = projectionMatrix * m; }`;      // (a hair nearer you than what it's on, so the two never fight)
const MARK_F = `uniform float T; varying vec3 vP; varying float vU; varying float vK; varying float vT; varying float vS;\n${NOISE}
  void main() { float y = vP.y - clamp(vP.y, 0.0, vP.z), r = length(vec2(vP.x, y)); if (r > 1.0) discard;
    if (vK > 0.5) { float a = atan(y, vP.x), f = n1(a * 5.0 + vS * 50.0) * 0.28 + n1(a * 17.0 + vS * 90.0) * 0.14, e = 1.0 - smoothstep(0.55, 0.62 + f, r), v = pow(abs(sin(a * 3.0 + n1(r * 9.0 + vS * 20.0) * 2.4)), 7.0) * 0.5 + pow(n1(r * 26.0 + a * 4.0), 3.0) * 0.4, k = e * (1.0 - smoothstep(0.75, 1.0, vU)); gl_FragColor = vec4(mix(vec3(0.62, 0.80, 0.90), vec3(1.0), v) * k * (0.55 + v * 0.4), k * (0.55 + v * 0.4)); }
    else { float h = exp(-vT * 1.15), hot = (1.0 - smoothstep(0.10, 0.52, r)) * h, halo = exp(-r * r * 5.0) * h * 0.55, soot = (1.0 - smoothstep(0.25, 0.75, r)) * 0.5 * (1.0 - smoothstep(0.55, 1.0, vU)) * min(1.0, vT * 3.0); vec3 c = mix(vec3(0.75, 0.07, 0.01), mix(vec3(1.0, 0.42, 0.06), vec3(1.0, 0.93, 0.70), smoothstep(0.55, 1.0, h)), smoothstep(0.08, 0.5, h)); gl_FragColor = vec4(c * (hot * 1.25 + halo) + vec3(0.05, 0.035, 0.03) * soot, clamp(max(soot, hot), 0.0, 1.0)); }
  ${END}`;

const RING_V = `attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; uniform float T; varying vec2 vP; varying vec4 vC; varying float vU;
  void main() { float t = T - iA.w, u = t / iB.w; if (t < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vec3 n = iB.xyz, x = normalize(cross(n, abs(n.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), y = cross(n, x); float e = 1.0 - (1.0 - u) * (1.0 - u), r = mix(iC.x, iC.y, e), w = iC.z * (0.35 + e);
    vec3 o = x * cos(position.x) + y * sin(position.x); vP = position.xy; vU = u; vC = vec4(1.0, 1.0, 1.0, iC.w); gl_Position = projectionMatrix * modelViewMatrix * vec4(iA.xyz + n * (iD.x * t + position.y * w * 0.55) + o * (r + position.y * w), 1.0); }`;
const RING_F = `varying vec2 vP; varying vec4 vC; varying float vU;\n${NOISE}
  void main() { float a = vP.x / 6.28318, w = n1(a * 24.0) * mix(1.0, 0.0, 0.0), f = 0.55 + 0.45 * mix(n1(a * 31.0 + 7.0), n1((a - 1.0) * 31.0 + 7.0), smoothstep(0.9, 1.0, a)), y = vP.y, s = exp(-y * y * 7.0) * 0.75 + exp(-(y - 0.45) * (y - 0.45) * 60.0) * 0.6, k = s * (1.0 - y * y) * f * pow(1.0 - vU, 1.4) * min(1.0, vU * 14.0) * vC.a; gl_FragColor = vec4(vec3(0.94, 0.97, 1.0) * k, k * 0.8);
  ${END}`.replace('w = n1(a * 24.0) * mix(1.0, 0.0, 0.0), ', '');

// one shape, copied: `many` of them, each with so many lots of four numbers; what's changed is sent and nothing else
class Lot {
  constructor(name, base, many, keys, vs, fs, uniforms, order) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k of ['position', 'uv']) if (base.attributes[k]) g.setAttribute(k, base.attributes[k]); this.many = many; this.at = 0; this.top = 0; this.lo = 1e9; this.hi = -1; this.end = 0; this.L = keys.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(many * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); g.instanceCount = 0;
    this.mat = new THREE.ShaderMaterial({ name: 'hero ' + name, vertexShader: vs, fragmentShader: fs, uniforms, ...MIX }); const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = 'hero: ' + name; m.frustumCulled = false; m.renderOrder = order; m.raycast = () => {}; m.userData.live = true; m.visible = false; m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; }
  // the next one round (the oldest goes, if they're all out)
  next(T, life) { const i = this.at; this.at = (i + 1) % this.many; this.touch(i); if (T + life > this.end) this.end = T + life; return i; }
  touch(i) { if (i < this.lo) this.lo = i; if (i > this.hi) this.hi = i; if (i >= this.top) this.top = i + 1; }
  set(k, i, a, b, c, d) { const A = this.L[k].array; i *= 4; A[i] = a; A[i + 1] = b; A[i + 2] = c; A[i + 3] = d; }
  send(T) { if (this.hi >= 0) { for (const a of this.L) { a.addUpdateRange(this.lo * 4, (this.hi - this.lo + 1) * 4); a.needsUpdate = true; } this.lo = 1e9; this.hi = -1; } if (this.top && T > this.end) { this.top = this.at = 0; } this.g.instanceCount = this.top; this.mesh.visible = this.top > 0; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mat.dispose(); }
}
const ringShape = () => { const N = 56, P = [], I = []; for (let i = 0; i <= N; i++) for (const s of [-1, 1]) P.push(i / N * Math.PI * 2, s, 0); for (let i = 0; i < N; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };

export class Beams {
  constructor(scene) {
    this.T = { value: 1 }; const sq = this.sq = new THREE.PlaneGeometry(1, 1), U = { T: this.T }, all = this.all = new THREE.Group(); all.name = 'hero: light, frost and wind'; all.userData.live = true; all.matrixAutoUpdate = false; this.rg = ringShape();
    this.beams = new Lot('beams', sq, BEAMS, ['iA', 'iB', 'iC', 'iD'], BEAM_V, BEAM_F, U, 8); this.bits = new Lot('bits', sq, BITS, ['iA', 'iB', 'iC', 'iD', 'iE'], BIT_V, BIT_F, { T: this.T, map: { value: atlas() } }, 7); this.marks = new Lot('marks', sq, MARKS, ['iA', 'iB', 'iC', 'iD'], MARK_V, MARK_F, U, 5); this.rings = new Lot('rings of air', this.rg, RINGS, ['iA', 'iB', 'iC', 'iD'], RING_V, RING_F, U, 6); this.lots = [this.beams, this.bits, this.marks, this.rings]; for (const l of this.lots) all.add(l.mesh);
    this.on = 0; this.trail = Array.from({ length: BEAMS }, () => ({ p: V(), n: V(), on: false })); this.cols = new Map(); this.acc = 0; scene.add(all);
  }
  get pics() { return [atlas()]; }
  col(c) { let q = this.cols.get(c); if (!q) { _c.set(c); this.cols.set(c, q = [_c.r, _c.g, _c.b]); } return q; }
  // ---------------------------------------------------------------- beams: only there while they're asked for
  beam(i, a, b, o = LOOKS.eyes, k = 1) { const L = this.beams, c = this.col(o.col); L.set(0, this.on, a.x, a.y, a.z, o.w * (o.grow || 1)); L.set(1, this.on, b.x, b.y, b.z, 0); L.set(2, this.on, c[0], c[1], c[2], o.a * k); L.set(3, this.on, o.from, 0, 0, i * 0.37); L.touch(this.on); this.on = Math.min(BEAMS - 1, this.on + 1); this.lit = Math.max(this.lit | 0, this.on); }
  // ---------------------------------------------------------------- what they leave behind them
  mark(i, p, n, w = 0.014, stay = 8) {
    const L = this.marks, q = this.trail[i], T = this.T.value, d = q.on ? q.p.distanceTo(p) : 9; if (q.on && q.n.dot(n) > 0.8 && d < 1.4 && Math.abs(_v.subVectors(p, q.p).dot(n)) < 0.03 + d * 0.12) { if (d < w * 0.8) { if (T - q.t < 0.22) return; q.p.copy(p); }
      this.lay(q.p, p, n, w, stay, 0); } else this.lay(p, p, n, w, stay, 0); q.on = true; q.p.copy(p); q.n.copy(n); q.t = T; }
  lay(a, b, n, w, stay, kind) { const L = this.marks, T = this.T.value, i = L.next(T, stay); L.set(0, i, a.x, a.y, a.z, T); L.set(1, i, b.x, b.y, b.z, w); L.set(2, i, n.x, n.y, n.z, kind); L.set(3, i, stay, Math.random(), 0, 0); }
  lift(i) { this.trail[i].on = false; }
  frost(p, n, r = 0.4, secs = 9) { this.lay(p, p, n, r, secs, 1); }
  // ---------------------------------------------------------------- soft bits
  puff(p, v, o) { const L = this.bits, T = this.T.value, life = o.life || 1, i = L.next(T, life), c = this.col(o.col ?? 0xffffff); L.set(0, i, p.x, p.y, p.z, T); L.set(1, i, v ? v.x : 0, v ? v.y : 0, v ? v.z : 0, life); L.set(2, i, c[0], c[1], c[2], o.glow || 0); L.set(3, i, o.s0 ?? 0.02, o.s1 ?? 0.1, o.drag ?? 1, o.shape || 0); L.set(4, i, o.rise || 0, o.wob || 0, Math.random(), o.a ?? 0.4); }
  // out of your mouth, spreading as it goes: mist, and a few flakes tumbling in it
  breath(at, dir, dt, k = 1) { this.acc += dt * 62 * k; while (this.acc >= 1) { this.acc -= 1; const f = Math.random() < 0.34, s = f ? 0.30 : 0.20; _v.set(dir.x + rnd(-s, s), dir.y + rnd(-s, s) * 0.8, dir.z + rnd(-s, s)).multiplyScalar(rnd(4.4, 7.2)); if (f) FLAKE.s0 = FLAKE.s1 = rnd(0.012, 0.028); this.puff(at, _v, f ? FLAKE : MIST); } }
  sparks(p, n, many = 5, col = 0xffb347) { SPARK.col = col; for (let i = 0; i < many; i++) { _v.set(n.x + rnd(-0.9, 0.9), n.y + rnd(-0.4, 1.1), n.z + rnd(-0.9, 0.9)).multiplyScalar(rnd(0.5, 2.2)); SPARK.life = rnd(0.2, 0.55); this.puff(p, _v, SPARK); } }
  steam(p, k = 1, col = 0xf4f7fa) { STEAM.col = col; STEAM.s1 = 0.16 * k; _v.set(rnd(-0.1, 0.1), rnd(0.2, 0.5), rnd(-0.1, 0.1)); this.puff(p, _v, STEAM); }
  dust(p, n, many = 8, k = 1, col = 0xe9e4da) { DUST.col = col; for (let i = 0; i < many; i++) { const a = (i + Math.random()) / many * 6.283; _v.set(Math.cos(a) * 3.2 * k, rnd(0.2, 1.1), Math.sin(a) * 3.2 * k).addScaledVector(n, rnd(0, 0.6)); DUST.s1 = rnd(0.5, 0.9) * k; this.puff(p, _v, DUST); } }
  // ---------------------------------------------------------------- rings of air
  ring(p, n, { r0 = 0.3, r1 = 3, life = 0.8, wide = 0.25, a = 0.6, go = 0 } = {}) { const L = this.rings, T = this.T.value, i = L.next(T, life); L.set(0, i, p.x, p.y, p.z, T); L.set(1, i, n.x, n.y, n.z, life); L.set(2, i, r0, r1, wide, a); L.set(3, i, go, 0, 0, 0); }
  // ----------------------------------------------------------------
  update(dt) { this.T.value += dt; const T = this.T.value, L = this.beams; L.top = this.on; L.end = 1e9; L.send(T); this.on = 0; for (let i = 1; i < 4; i++) this.lots[i].send(T); }
  get live() { return this.lots.some(l => l.mesh.visible); }
  clear() { this.on = 0; for (const l of this.lots) { l.top = l.at = 0; l.end = 0; l.lo = 1e9; l.hi = -1; l.g.instanceCount = 0; l.mesh.visible = false; } for (const q of this.trail) q.on = false; }
  dispose() { for (const l of this.lots) l.dispose(); this.sq.dispose(); this.rg.dispose(); this.all.removeFromParent(); if (ATLAS) { ATLAS.dispose(); ATLAS = null; } }
}
const MIST = { life: 0.9, s0: 0.05, s1: 0.62, a: 0.20, col: 0xe8f5fc, drag: 2.6, rise: -0.15, wob: 0.04 }, FLAKE = { life: 1.25, s0: 0.02, s1: 0.02, a: 0.95, col: 0xffffff, drag: 1.7, rise: -0.9, wob: 0.06, shape: 1, glow: 0.25 }, SPARK = { life: 0.4, s0: 0.022, s1: 0.004, a: 1, col: 0xffb347, drag: 1.2, rise: -7, shape: 2, glow: 1 },
  STEAM = { life: 1.4, s0: 0.03, s1: 0.16, a: 0.30, col: 0xf4f7fa, drag: 1.2, rise: 0.25, wob: 0.05 }, DUST = { life: 1.1, s0: 0.12, s1: 0.8, a: 0.34, col: 0xe9e4da, drag: 2.8, rise: 0.1, wob: 0.03 };
