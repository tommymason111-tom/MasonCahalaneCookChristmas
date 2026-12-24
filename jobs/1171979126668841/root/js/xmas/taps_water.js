// THE WATER OUT OF THE TAPS (taps.js): what falls, and what it falls in. All drawn by the graphics chip from a handful of numbers, so a running tap costs one draw for
// its stream and splashes and one for the water in the bowl, and nothing at all when it's off.
//
// How the real thing goes: it leaves the spout as a smooth, clear rod, and gets thinner as it speeds up (the same water a second goes through a smaller gap: r goes by one over
// the square root of its speed). You see it by its edges, dark and bright by turns, because it bends what's behind it. Lower down it ripples and starts to bead. Where it lands it
// spreads in a thin glassy circle with a raised ring round it, then ripples; little drops jump up out of it.
//   new Stream(scene, { shower })   .at (where it leaves), .set({ v, r, air }), .go(...) a picture's worth: see below
//   new Pool(scene)                 the water lying in a bowl: .put(...)
import * as THREE from 'three';

const TAU = Math.PI * 2, G = 9.8;
// what's round it, for the water to shine with: a light ceiling, daylight from a window, darker below. (No picture of the room to look at: this is near enough on something this small)
const ENV = `
  uniform float uLit;
  vec3 roundIt(vec3 d) { float u = d.y * 0.5 + 0.5; vec3 c = mix(vec3(0.16, 0.15, 0.14), vec3(0.62, 0.61, 0.58), smoothstep(0.15, 0.75, u)); c += vec3(0.95, 0.97, 1.0) * smoothstep(0.72, 0.98, u);
    float a = atan(d.x, d.z); c += vec3(1.25, 1.32, 1.4) * smoothstep(0.55, 0.98, sin(a * 2.0 + 0.6)) * smoothstep(0.42, 0.5, u) * smoothstep(0.86, 0.7, u); return c * uLit; }
  float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
`;
const VERT = `
  uniform float uT, uA, uB, uLand, uR, uFlow, uShed, uShedR, uShedH, uBreak, uSpread, uFull; uniform vec3 uV, uX, uZ; uniform vec4 uCut;
  attribute vec4 aS; varying vec3 vN, vP; varying vec4 vK;
  ${ENV}
  vec3 fall(vec3 v, float t) { return v * t + vec3(0.0, -4.9 * t * t, 0.0); }
  void main() {
    float kind = position.x, along = position.y, turn = position.z; vec3 p = vec3(0.0), n = vec3(0.0, 1.0, 0.0); vK = vec4(kind, 0.0, 0.0, 1.0); bool gone = uFlow <= 0.0;
    if (kind < 0.5) {      // the rod of water itself
      float t = mix(uA, uB, along), te = uT - t; vec3 vel = uV + vec3(0.0, -9.8 * t, 0.0); float v0 = max(0.25, length(uV)), v = max(0.25, length(vel)), s = t * (v0 + v) * 0.5; vec3 T = normalize(vel);
      vec3 a1 = normalize(cross(T, abs(T.z) < 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0))), a2 = cross(T, a1);
      float grow = uBreak * smoothstep(0.03, 0.34, t), w1 = sin(s * 150.0 - uT * 21.0), w2 = sin(s * 83.0 + uT * 13.0 + 1.7), w3 = sin(te * 37.0) * sin(te * 23.0 + 2.0);
      float tw = turn * 2.0 + s * 26.0 + sin(uT * 1.3) * 0.8, dn = turn * 3.0 - s * 61.0 + te * 8.0; float r = uR * sqrt(v0 / v) * (1.0 + (0.035 + grow) * (w1 * 0.5 + w2 * 0.35 + w3 * 0.5) + 0.11 * sin(tw) + 0.045 * sin(dn));
      r *= smoothstep(-0.002, 0.006, t - uA + 0.002 * step(uA, 0.0)) * (uB < uLand - 0.001 ? smoothstep(0.0, 0.02, uB - t + 0.003) : 1.0);      // (its ends: round, when it's only just been turned on or off)
      r *= 1.0 + 0.9 * smoothstep(0.012, 0.0, uLand - t) * step(uLand - 0.001, uB) * step(0.5, uFull);      // (it flares a little where it lands)
      vec3 side = a1 * cos(turn) + a2 * sin(turn); p = fall(uV, t) + side * r; p += (a1 * sin(uT * 5.1 + s * 9.0) + a2 * cos(uT * 4.3 + s * 7.0)) * 0.0016 * smoothstep(0.05, 0.3, t);
      n = normalize(side - (a2 * cos(turn) - a1 * sin(turn)) * (0.24 * cos(tw) + 0.16 * cos(dn)) - T * (cos(s * 150.0 - uT * 21.0) * 0.5 * (0.14 + grow * 2.2) + cos(s * 83.0 + uT * 13.0 + 1.7) * 0.3 * (0.14 + grow * 2.2) - 0.12 * cos(dn))); vK.y = te; vK.z = turn; gone = gone || uB - uA < 0.002; }
    else if (kind < 1.5) {      // drops jumping up where it lands (and back)
      float k = uT * (1.7 + aS.x * 1.5) + aS.y * 7.0, i = floor(k), q = k - i, h1 = hash(i + aS.x * 37.0), h2 = hash(i * 1.7 + aS.y * 91.0), a = h1 * ${TAU.toFixed(5)}, up = (0.35 + h2 * h2 * 0.95) * (0.55 + 0.45 * uFlow), life = 2.0 * up / 9.8, t = q * life;
      vec3 at = fall(uV, uLand); if (uSpread > 0.0) { float e = sqrt(hash(i * 2.3 + aS.y * 17.0)) * uSpread, b = hash(i * 3.1 + aS.x * 5.0) * ${TAU.toFixed(5)}; at += (uX * cos(b) + uZ * sin(b)) * e; if (uCut.w > 0.0 && length(at.xz - uCut.xz) < uCut.w) at.y = uCut.y; }
      vec2 out2 = vec2(cos(a), sin(a)) * (0.12 + 0.34 * hash(i * 5.3 + aS.y)); at += vec3(out2.x * t, up * t - 4.9 * t * t, out2.y * t); float z = (0.0007 + 0.0014 * hash(i + aS.y * 3.0)) * (uSpread > 0.0 ? 0.8 : 1.0);
      vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u2 = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); p = at + (rt * aS.z + u2 * aS.w * 1.25) * z; vK.yz = aS.zw; n = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
      gone = gone || uB < uLand - 0.001 || uFull < 0.5 || aS.x > uFlow + 0.1; }
    else if (kind < 2.5) {      // what runs off a hand, a plate or a glass that's under it
      float a = aS.x * ${TAU.toFixed(5)} + sin(uT * 0.7 + aS.y * 6.0) * 0.2, T2 = sqrt(uShedH / 4.9), t = along * T2, te = uT - t + aS.y; vec3 d = vec3(cos(a), 0.0, sin(a)); vec3 c = fall(uV, uLand) + d * (uShedR * (0.72 + 0.28 * aS.y) + 0.1 * t) - vec3(0.0, 4.9 * t * t, 0.0);
      float r = 0.0021 * (0.6 + aS.y * 0.6) * mix(1.0, smoothstep(-0.35, 0.4, sin(te * 31.0 + aS.y * 20.0)), smoothstep(0.05, 0.16, t)); vec3 side = vec3(cos(turn), 0.0, sin(turn)); p = c + side * r; n = side; vK.y = te; vK.z = turn; gone = gone || uShed < 0.5 || uB < uLand - 0.001; }
    else {      // a shower's: a lot of thin ones, breaking into beads
      vec3 o = (uX * aS.x + uZ * aS.y) * uSpread, v = uV + (uX * aS.x + uZ * aS.y) * 0.16 * length(uV); float te1 = uLand; if (uCut.w > 0.0) { vec2 e = o.xz + fall(v, uLand).xz - uCut.xz; if (dot(e, e) < uCut.w * uCut.w) { float dy = max(0.0, o.y - uCut.y), b = -v.y; te1 = min(te1, (-b + sqrt(b * b + 19.6 * dy)) / 9.8); } }
      float t = mix(uA, min(uB, te1), along), te = uT - t + aS.z * 3.0; vec3 vel = v + vec3(0.0, -9.8 * t, 0.0), T = normalize(vel), a1 = normalize(cross(T, vec3(0.0, 0.0, 1.0))), a2 = cross(T, a1);
      float r = uR * (0.5 + 0.5 * aS.w) * mix(1.0, smoothstep(-0.3, 0.55, sin(te * 44.0 + aS.z * 40.0)) * 1.25, smoothstep(0.03, 0.14, t)); vec3 side = a1 * cos(turn) + a2 * sin(turn); p = o + fall(v, t) + side * r + (a1 * sin(te * 9.0 + aS.z * 9.0) + a2 * cos(te * 8.0)) * 0.004 * t; n = side; vK.y = te; vK.z = turn; gone = gone || uB - uA < 0.002; }
    if (gone) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
    vec4 w = modelMatrix * vec4(p, 1.0); vP = w.xyz; vN = n; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = `
  uniform float uAir, uT; varying vec3 vN, vP; varying vec4 vK;
  ${ENV}
  void main() {
    vec3 V = normalize(cameraPosition - vP), N = normalize(vN); float kind = vK.x; vec3 c; float a;
    if (kind > 0.5 && kind < 1.5) { float d = dot(vK.yz, vK.yz); if (d > 1.0) discard; float z = sqrt(1.0 - d), hi = smoothstep(0.35, 0.0, length(vK.yz - vec2(-0.3, 0.42))); c = mix(vec3(0.42, 0.47, 0.5), vec3(0.95, 0.98, 1.0), smoothstep(0.75, -0.4, vK.z) * 0.55 + hi) * uLit; a = 0.35 + 0.45 * d + 0.5 * hi; }
    else {
      float e = clamp(abs(dot(N, V)), 0.0, 1.0), f = 0.05 + 0.95 * pow(1.0 - e, 3.0); vec3 R = reflect(-V, N), B = refract(-V, N, 0.75);
      // (through it, the room's upside down and squashed: light up above comes out at the edges, with a dark line inside them)
      vec3 thru = roundIt(vec3(-B.x, B.y - 0.25, -B.z)), sh = roundIt(R); float line = smoothstep(0.74, 0.4, e) * smoothstep(0.08, 0.3, e);
      c = mix(thru, sh, f); c = mix(c, vec3(0.2, 0.25, 0.28) * uLit, line * 0.72); float hi = pow(max(0.0, dot(R, normalize(vec3(0.35, 0.8, 0.5)))), 40.0) + pow(max(0.0, dot(R, normalize(vec3(-0.6, 0.55, 0.45)))), 60.0); c += vec3(1.5) * hi * uLit;
      a = 0.17 + 0.5 * f + 0.55 * line + hi * 0.8;
      float st = 0.5 + 0.5 * sin(vK.z * 5.0 + sin(vK.y * 31.0) * 1.6) * sin(vK.y * 47.0 + vK.z * 2.0), w = uAir * (0.45 + 0.55 * st); c = mix(c, vec3(0.88, 0.93, 0.96) * uLit, w * 0.75); a = max(a, w * 0.8);
      if (kind > 1.5) a = min(1.0, a * 1.15 + 0.12); }
    gl_FragColor = vec4(c, clamp(a, 0.0, 0.96));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

let WATER = null, POOL = null, TUBE = null, SPRAY = null, DISC = null;
const water = () => WATER || (WATER = new THREE.ShaderMaterial({ name: 'tap water', vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.FrontSide,
  uniforms: { uT: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uLand: { value: 0.2 }, uR: { value: 0.006 }, uFlow: { value: 0 }, uShed: { value: 0 }, uShedR: { value: 0.04 }, uShedH: { value: 0.1 }, uBreak: { value: 0.25 }, uSpread: { value: 0 }, uFull: { value: 1 }, uAir: { value: 0.2 }, uLit: { value: 1 },
    uV: { value: new THREE.Vector3(0, -1, 0) }, uX: { value: new THREE.Vector3(1, 0, 0) }, uZ: { value: new THREE.Vector3(0, 0, 1) }, uCut: { value: new THREE.Vector4(0, 0, 0, 0) } } }));
// the shape of it: every corner says which bit of the water it is (see VERT)
function shape(jets) {
  const P = [], S = [], I = []; let n = 0; const rnd = (() => { let q = 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
  const tube = (kind, rings, sides, s) => { const o = n; for (let i = 0; i <= rings; i++) for (let j = 0; j <= sides; j++) { P.push(kind, i / rings, j / sides * TAU); S.push(...s); n++; } const w = sides + 1; for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const a = o + i * w + j; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } };
  const drop = () => { const x = rnd(), y = rnd(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(1, 0, 0); S.push(x, y, a, b); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
  if (jets) { for (let i = 0; i < jets; i++) { const r = Math.sqrt((i + 0.5) / jets), a = i * 2.39996; tube(3, 9, 3, [Math.cos(a) * r, Math.sin(a) * r, rnd(), rnd()]); } for (let i = 0; i < 44; i++) drop(); }
  else { tube(0, 30, 12, [0, 0, 0, 0]); for (let i = 0; i < 6; i++) tube(2, 9, 4, [(i + rnd() * 0.6) / 6, rnd(), 0, 0]); for (let i = 0; i < 22; i++) drop(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(S), 4)); g.setIndex(I); return g;
}
const bare = () => {};
export class Stream {
  // spread: a shower, that far across (0: a tap)
  constructor(scene, { spread = 0, v = 1, r = 0.006, air = 0.2, brk = 0.25, lit = 1 } = {}) {
    this.v = v; this.r = r; this.spread = spread; this.a = 0; this.b = 0; this.land = 0.2; this.t = Math.random() * 9;
    const g = spread ? SPRAY || (SPRAY = shape(58)) : TUBE || (TUBE = shape(0)); this.geo = new THREE.BufferGeometry(); this.geo.index = g.index; for (const k in g.attributes) this.geo.setAttribute(k, g.attributes[k]);      // (its own reach, one shape on the chip between them all)
    this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); this.geo.boundingBox = new THREE.Box3();
    const m = this.mat = water().clone(), U = this.U = m.uniforms; U.uAir.value = air; U.uBreak.value = brk; U.uSpread.value = spread; U.uLit.value = lit;
    const o = this.mesh = new THREE.Mesh(this.geo, m); o.name = 'tap water'; o.renderOrder = 5; o.visible = false; o.raycast = bare; o.userData.live = o.userData.details = true; o.castShadow = o.receiveShadow = false; scene.add(o);
  }
  // how long it falls for before it's drop lower
  time(vy, drop) { return (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0.001, drop))) / G; }
  // a picture's worth. at: where it leaves; dir: which way (a unit); flow 0..1; drop: how far down it lands; cut: null, or { drop, x, z (where, from at), r }: something in the way; shed: how far what runs off it falls
  go(dt, at, dir, flow, drop, cut, shed) {
    const U = this.U, o = this.mesh; this.t += dt; if (this.t > 600) this.t -= 600; const sp = this.v * (0.5 + 0.5 * flow), run = flow > 0.012;
    U.uV.value.copy(dir).multiplyScalar(run || !this.sp ? (this.sp = sp) : this.sp); const vy = -U.uV.value.y, tap = !this.spread;
    this.land = this.time(vy, tap && cut ? cut.drop : drop); if (run) { if (this.a > 0) { this.a = this.b = 0; } this.b = Math.min(this.land, this.b + dt); this.f = flow; } else { this.b = Math.min(this.land, this.b + dt); this.a = Math.min(this.b, this.a + dt); if (this.b >= this.land && this.a >= this.land - 1e-4) { this.a = this.b = 0; this.f = 0; } }
    const f = this.f || 0, on = f > 0; if (o.visible !== on) o.visible = on; if (!on) return false;
    o.position.copy(at); o.updateMatrixWorld(); U.uT.value = this.t; U.uA.value = this.a; U.uB.value = this.b; U.uLand.value = this.land; U.uFlow.value = f; U.uR.value = this.r * Math.sqrt(0.12 + 0.88 * f); U.uFull.value = run ? 1 : 0;
    U.uShed.value = cut && tap && !cut.into ? 1 : 0; if (cut) { U.uShedR.value = cut.r; U.uShedH.value = Math.max(0.01, shed); U.uCut.value.set(cut.x, -cut.drop, cut.z, tap ? 0 : cut.r); } else U.uCut.value.w = 0;
    const s = this.geo.boundingSphere, L = U.uV.value.length() * this.land * 0.5, y = Math.max(drop, cut ? cut.drop : 0); s.center.set(U.uV.value.x * this.land * 0.5, -y / 2, U.uV.value.z * this.land * 0.5); s.radius = y / 2 + L + 0.25 + this.spread; this.geo.boundingBox.setFromCenterAndSize(s.center, _s.set(s.radius * 2, s.radius * 2, s.radius * 2)); return true;
  }
  // a single drip, off a tap that's just been turned off. true while it's falling
  drip(dt, at, drop) { const U = this.U, o = this.mesh; this.t += dt; U.uV.value.set(0, -0.05, 0); const T = this.time(0.05, drop); this.b += dt; this.a = Math.max(0, this.b - 0.016); const on = this.a < T; o.visible = on; if (!on) { this.a = this.b = this.f = 0; return false; }
    o.position.copy(at); o.updateMatrixWorld(); U.uT.value = this.t; U.uA.value = this.a; U.uB.value = Math.min(T, this.b); U.uLand.value = T + 1; U.uFlow.value = 0.2; U.uR.value = 0.0085; U.uFull.value = 0; U.uShed.value = 0; U.uCut.value.w = 0; return true; }
  get landed() { return this.b >= this.land - 1e-4 && !(this.a > 0) && this.f > 0; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
const _s = new THREE.Vector3();

// ---------------------------------------------------------------- the water in the bowl
const PV = `
  uniform vec2 uHalf; uniform float uN; varying vec2 vL; varying vec3 vP; varying float vRho; varying vec2 vWX;
  void main() { float c = position.x, s = position.y, l = max(1e-5, length(position.xy)), a = abs(c / l), b = abs(s / l), k = pow(pow(max(a, 1e-4), uN) + pow(max(b, 1e-4), uN), -1.0 / uN); vec2 q = position.xy * k * uHalf; vRho = l; vL = q; vec4 w = modelMatrix * vec4(q.x, 0.0, q.y, 1.0); vP = w.xyz; vWX = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xz); gl_Position = projectionMatrix * viewMatrix * w; }`;
const PF = `
  uniform float uT, uDeep, uFilm, uSwirl, uWide, uWet; uniform vec4 uHit[2]; uniform vec2 uPlug, uHalf; varying vec2 vL; varying vec3 vP; varying float vRho; varying vec2 vWX;
  ${ENV}
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main() {
    float edge = 1.0; if (uWet > 0.0) { vec2 q = vL / uHalf; edge = 0.62 + 0.38 * nz(normalize(q + 1e-5) * 1.7 + 4.0) - 0.16 * nz(vL * 23.0); } if (vRho > edge) discard; vec2 g = vec2(0.0); float bend = 0.0, foam = 0.0, thin = 1.0 - smoothstep(0.004, 0.014, uDeep), wet = 0.0;
    for (int i = 0; i < 2; i++) { vec4 H = uHit[i]; if (H.z <= 0.0) continue; vec2 d = vL - H.xy; float l = max(1e-4, length(d)), R = H.w; vec2 u = d / l; l *= 1.0 + 0.03 * sin(u.x * 2.6 + uT * 2.3) * cos(u.y * 2.1 - uT * 1.7) + (nz(d * 26.0 - uT * 0.9) - 0.5) * 0.1;
      if (R > 0.05) {      // (a shower: rain on it, all over that much of it)
        vec2 q = vL * 46.0; for (int k = 0; k < 2; k++) { vec2 c = floor(q) + 0.5; float s = h2(c + float(k) * 17.0), t = fract(uT * (1.1 + s) + s * 9.0), n = floor(uT * (1.1 + s) + s * 9.0); vec2 o = c + (vec2(h2(c + n), h2(c + n + 5.0)) - 0.5) * 0.5, e = q - o; float r = length(e), w = r - t * 0.75, a = exp(-w * w * 90.0) * (1.0 - t) * smoothstep(R * 1.15, R * 0.8, l) * H.z; g += e / max(r, 1e-3) * a * (w > 0.0 ? 0.5 : -0.5); bend += a * 0.8; q = q * 0.8 + 3.7; } }
      else { float jump = (0.03 + 0.016 * H.z) * (1.0 + 0.04 * sin(uT * 7.0)), ph = l * 330.0 - uT * 25.0, fade = exp(-l * 20.0) * H.z * (0.3 + 1.2 * nz(d * 24.0 + uT * 0.9)), out1 = smoothstep(jump * mix(0.35, 1.0, thin), jump * mix(0.7, 1.25, thin), l);
        g += u * cos(ph) * 0.42 * fade * out1; bend += sin(ph) * 0.75 * fade * out1; float w = (l - jump) / 0.0045, b = exp(-w * w) * thin * H.z; g += u * w * b * 0.5; bend += b * 1.1;      // (the ring round where it lands, while it's only a skin of water)
        g += u * sin(l * 900.0 + uT * 40.0) * 0.1 * thin * (1.0 - out1); float n = nz(d * 520.0 + u * uT * -16.0) * 0.6 + nz(d * 1100.0 + uT * 9.0) * 0.4; foam += smoothstep(0.034 * (0.6 + 0.4 * H.z), 0.004, l) * (1.0 - thin * 0.7) * smoothstep(0.32, 0.72, n) * H.z; } }
    float q1 = sin(vL.x * 61.0 + uT * 2.1) + sin(vL.y * 77.0 - uT * 1.7), q2 = sin(vL.x * 43.0 - vL.y * 58.0 + uT * 2.6); g += vec2(cos(vL.x * 61.0 + uT * 2.1) + cos(vL.x * 43.0 - vL.y * 58.0 + uT * 2.6), cos(vL.y * 77.0 - uT * 1.7) - cos(vL.x * 43.0 - vL.y * 58.0 + uT * 2.6)) * 0.03 * uWide; bend += (q1 + q2) * 0.03 * uWide;
    if (uSwirl > 0.0) { vec2 d = vL - uPlug; float l = max(0.002, length(d)), a = atan(d.y, d.x), w = sin(a * 2.0 + log(l) * 7.0 + uT * 13.0) * exp(-l * 17.0) * uSwirl; g += vec2(-d.y, d.x) / l * w * 0.5 + d / l * exp(-l * 60.0) * uSwirl * 1.6; bend += w * 0.7; wet += smoothstep(0.014, 0.005, l) * uSwirl; }
    vec3 N = normalize(vec3(-(g.x * vWX.x - g.y * vWX.y), 1.0, -(g.x * vWX.y + g.y * vWX.x))), V = normalize(cameraPosition - vP); if (V.y < 0.0) discard; float e = max(0.0, dot(N, V)), f = 0.03 + 0.97 * pow(1.0 - e, 5.0); vec3 R = reflect(-V, N);
    float deep = 1.0 - exp(-uDeep * 11.0), hi = pow(max(0.0, dot(R, normalize(vec3(0.35, 0.8, 0.5)))), 70.0) + pow(max(0.0, dot(R, normalize(vec3(-0.6, 0.55, 0.45)))), 90.0);
    hi *= 1.0 - 0.85 * uWet; vec3 tint = vec3(0.5, 0.67, 0.7) * uLit; vec3 c = mix(tint, vec3(1.0, 1.04, 1.06) * uLit, clamp(bend * 0.8 + 0.25, 0.0, 1.0)); float a = 0.08 + deep * 0.36 + abs(bend) * 0.42; c = mix(c, roundIt(R), clamp(f / max(0.08, a), 0.0, 1.0) * 0.9); a = max(a, f); c += vec3(1.3) * hi * uLit; a += hi * 0.7;
    c = mix(c, vec3(0.12, 0.15, 0.16) * uLit, clamp(wet, 0.0, 1.0) * 0.7); a = max(a, wet * 0.6); c = mix(c, vec3(0.94, 0.97, 0.98) * uLit, clamp(foam, 0.0, 1.0)); a = max(a, foam * 0.85); if (uWet > 0.0) { float k = clamp(1.0 - a, 0.0, 1.0) * 0.42; c = c * (a / (a + k)); a += k; }      // (on the ground: it goes dark where it's wet)
   
    gl_FragColor = vec4(c, clamp(a, 0.0, 0.95) * uFilm * smoothstep(edge, edge - 0.07, vRho));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const lying = () => POOL || (POOL = new THREE.ShaderMaterial({ name: 'water in the sink', vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  uniforms: { uT: { value: 0 }, uDeep: { value: 0 }, uFilm: { value: 0 }, uSwirl: { value: 0 }, uWide: { value: 1 }, uWet: { value: 0 }, uLit: { value: 1 }, uN: { value: 2.2 }, uHalf: { value: new THREE.Vector2(0.2, 0.14) }, uPlug: { value: new THREE.Vector2() }, uHit: { value: [new THREE.Vector4(), new THREE.Vector4()] } } }));
function disc() { const P = [0, 0, 0], I = [], R = [0.3, 0.6, 0.85, 1], N = 40; for (const r of R) for (let i = 0; i < N; i++) P.push(Math.cos(i / N * TAU) * r, Math.sin(i / N * TAU) * r, 0); for (let i = 0; i < N; i++) { const j = (i + 1) % N; I.push(0, 1 + j, 1 + i); for (let k = 0; k < R.length - 1; k++) { const a = 1 + k * N + i, b = 1 + k * N + j; I.push(a, b, a + N, b, b + N, a + N); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); return g; }
export class Pool {
  constructor(scene, { lit = 1, n = 2.2, wet = 0 } = {}) {
    const g = DISC || (DISC = disc()); this.geo = new THREE.BufferGeometry(); this.geo.index = g.index; this.geo.setAttribute('position', g.attributes.position); this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); this.geo.boundingBox = new THREE.Box3(new THREE.Vector3(-1, -0.02, -1), new THREE.Vector3(1, 0.02, 1));
    this.mat = lying().clone(); this.U = this.mat.uniforms; this.U.uLit.value = lit; this.U.uN.value = n; this.U.uWet.value = wet; const o = this.mesh = new THREE.Mesh(this.geo, this.mat); o.name = 'water in the sink'; o.renderOrder = 4; o.visible = false; o.raycast = bare; o.userData.live = o.userData.details = true; scene.add(o); }
  put(dt, x, y, z, ry, hx, hz, deep, film, swirl) { const U = this.U, o = this.mesh; o.visible = film > 0.01; U.uT.value = (U.uT.value + dt) % 600; if (!o.visible) return; o.position.set(x, y, z); o.rotation.y = ry; o.updateMatrixWorld(); U.uHalf.value.set(hx, hz); U.uDeep.value = deep; U.uFilm.value = film; U.uSwirl.value = swirl; U.uWide.value = Math.min(1, 0.25 + deep * 20); this.geo.boundingSphere.radius = Math.hypot(hx, hz) + 0.05; }
  hit(i, x, z, k, r) { this.U.uHit.value[i].set(x, z, k, r); }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
// (built off to the side, before anybody turns one on: the first tap of the day doesn't stop the picture)
export async function ready(renderer, scene, camera) { const a = new Stream(scene), b = new Pool(scene); a.mesh.visible = b.mesh.visible = true; a.mesh.removeFromParent(); b.mesh.removeFromParent(); const g = new THREE.Group(); g.add(a.mesh, b.mesh); try { await renderer.compileAsync(g, camera, scene); } finally { a.keep = b.keep = true; } return [a, b]; }
export function letGo() { for (const m of [WATER, POOL]) if (m) m.dispose(); for (const g of [TUBE, SPRAY, DISC]) if (g) g.dispose(); WATER = POOL = TUBE = SPRAY = DISC = null; }
