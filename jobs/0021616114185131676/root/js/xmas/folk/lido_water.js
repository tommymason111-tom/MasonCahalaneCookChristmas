// THE WATER ROUND THE SWIMMERS (lido.js): splashes, froth, the ripples round anybody stood in it, and the steam coming off them. All in one draw, worked out by the graphics chip from a handful of
// numbers a picture: nothing here's moved about by the game, and it isn't drawn at all when there's nobody in the pool or you're nowhere near it.
//
//   W = new LidoWater(scene, sort)            sort(renderer, camera): its shader, made ahead off to one side
//   W.splash(x, y, z, k, dx, dz)              k: how big (0.1 a slap, 1 somebody going in, 1.5 the bomb). dx, dz: thrown that way (a handful at somebody), or straight up and out
//   W.ring(x, z, k, wait)                     rings going out over the top
//   W.steam(i, x, y, z, much), W.collar(i, x, z, r, much)      the i'th person's
//   W.update(dt, level, eye), W.dispose()
//
// A splash: a sheet of water that goes up in a ring and tears, drops thrown up out of it on proper arcs (drawn out long by how fast they're going), and a patch of froth that spreads and dies away.
import * as THREE from 'three';

const SLOTS = 7, FOLK = 8, DROPS = 74, PUFFS = 5, RIM = 30, RINGS = 12, TAU = Math.PI * 2;
const VERT = `
  uniform float uT, uW; uniform vec4 uA[${SLOTS}], uB[${SLOTS}], uP[${FOLK}], uQ[${FOLK}], uR[${RINGS}];
  attribute vec4 aS; varying vec4 vK; varying vec2 vU; varying float vA;
  float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
  void main() {
    float kind = position.x; vec2 c = position.yz; vec3 p = vec3(0.0); vU = c; vA = 0.0; vK = vec4(kind, 0.0, 0.0, 0.0); bool gone = false;
    vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    if (kind < 2.5) {
      int i = int(aS.x + 0.5); vec4 A = uA[i], B = uB[i]; float t = uT - A.w, k = B.x, dir = length(B.yz), seed = aS.y * 71.0 + fract(A.w * 0.137) * 53.0; vec3 o = vec3(A.x, A.y, A.z);
      if (kind < 0.5) {      // a drop
        float h1 = hash(seed), h2 = hash(seed + 3.7), h3 = hash(seed + 9.1), h4 = hash(seed + 17.3), tt = t - h4 * 0.07 * (1.0 + k), a = h2 * ${TAU.toFixed(5)}; vec3 v;
        if (dir > 0.0) { vec2 d = B.yz / dir, s = vec2(-d.y, d.x) * (h2 - 0.5) * (0.35 + h1 * 0.5); v = vec3(d.x + s.x, 0.0, d.y + s.y) * dir * (0.55 + 0.6 * h3); v.y = 1.0 + 2.1 * h1; o.xz += d * 0.12 + s * 0.4; }
        else { float w = 0.35 + 1.35 * h3 * h3; v = vec3(cos(a), 0.0, sin(a)) * w * (0.55 + 0.95 * k); v.y = (1.5 + 3.4 * h1 * h1 + (1.0 - h3) * 0.8) * (0.42 + 0.62 * k); o.xz += vec2(cos(a), sin(a)) * (0.06 + 0.26 * k); }
        vec3 at = o + v * tt - vec3(0.0, 4.9 * tt * tt, 0.0), vel = v - vec3(0.0, 9.8 * tt, 0.0); gone = tt < 0.0 || t > 3.0 || at.y < A.y - 0.05 || aS.z > 0.22 + 0.8 * min(k, 1.0);
        float z = (0.0055 + 0.016 * aS.w * aS.w * aS.w) * (0.75 + 0.4 * k); vec3 T = vel - dot(vel, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) * vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); float l = length(T); T = l > 0.05 ? T / l : up;
        vec3 N = cross(T, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])); p = at + T * c.y * z * (1.0 + l * 0.42) + N * c.x * z; vA = 0.92 * smoothstep(0.0, 0.04, tt); }
      else if (kind < 1.5) {      // the sheet that goes up round it
        float life = 0.34 + 0.34 * k, u = t / life, a = c.x * ${TAU.toFixed(5)}, w = 0.5 + 0.5 * sin(a * 5.0 + seed) * sin(a * 9.0 + seed * 1.7), y = max(0.0, (2.2 + 1.7 * k) * t - 4.9 * t * t) * (0.55 + 0.6 * w), r = 0.12 + 0.30 * k + (0.5 + 1.0 * k) * t;
        p = o + vec3(cos(a) * (r + c.y * y * 0.45), c.y * y, sin(a) * (r + c.y * y * 0.45)); vA = (1.0 - u) * 0.75; vK.y = a; vK.z = u; gone = u > 1.0 || u < 0.0 || k < 0.45 || dir > 0.0; }
      else {      // froth, lying on the top
        float u = t / (1.5 + 1.1 * k), r = (0.25 + 0.55 * k) * (0.5 + 1.0 * sqrt(clamp(u, 0.0, 1.0)) + 0.35 * u); p = vec3(A.x + c.x * r, uW + 0.013, A.z + c.y * r); vA = (1.0 - u) * smoothstep(0.0, 0.05, u) * (0.45 + 0.45 * min(k, 1.0)); vK.y = seed; vK.z = u; vK.w = r; gone = u > 1.0 || u < 0.0 || B.w > 0.5; }
    } else if (kind < 3.5) {      // steam: soft puffs that curl up off them and thin out
      int i = int(aS.x + 0.5); vec4 A = uP[i]; float f = uT * (0.30 + aS.z * 0.08) + aS.y + aS.x * 0.37, q = fract(f), n = floor(f), h = hash(n + aS.y * 40.0 + aS.x * 7.0), h2 = hash(n * 1.7 + aS.y * 11.0);
      vec3 at = A.xyz + vec3((h - 0.5) * 0.34, -0.20 + q * 0.86, (h2 - 0.5) * 0.34) + vec3(0.30, 0.0, 0.12) * q * q + vec3(sin(q * 5.0 + h * 6.0), 0.0, cos(q * 4.0 + h2 * 6.0)) * 0.04; float r = 0.09 + 0.23 * q, turn = h * 6.3 + q * 0.9, d = -(viewMatrix * vec4(at, 1.0)).z;
      vec2 e = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * c; p = at + (rt * c.x + up * c.y) * r; vU = e; vA = A.w * sin(3.14159 * pow(q, 0.7)) * smoothstep(0.35, 1.0, d); vK.y = h * 30.0; vK.z = q; gone = A.w < 0.01 || vA < 0.004; }
    else if (kind > 4.5) {      // the rings that go out from a splash
      int i = int(aS.x + 0.5); vec4 A = uR[i]; float t = uT - A.w, k = A.z, life = 1.3 + 0.9 * min(k, 1.6), u = t / life, r = 0.18 + (0.55 + 0.75 * k) * sqrt(max(t, 0.0)) * 1.25; p = vec3(A.x + c.x * r, uW + 0.008, A.y + c.y * r); vA = (1.0 - u) * (1.0 - u) * smoothstep(0.0, 0.08, t) * min(1.0, 0.35 + 0.65 * k); vK.y = r; vK.z = u; gone = t < 0.0 || u > 1.0; }
    else {      // the ripples round somebody stood in it
      int i = int(aS.x + 0.5); vec4 A = uQ[i]; float r = A.z * 2.6; p = vec3(A.x + c.x * r, uW + 0.010 + 0.0006 * aS.x, A.y + c.y * r); vA = A.w; vK.y = aS.x * 2.1; vK.z = 1.0 / 2.6; gone = A.w < 0.01; }
    gl_Position = gone ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
  }`;
const FRAG = `
  uniform float uT; uniform vec3 uLit; varying vec4 vK; varying vec2 vU; varying float vA;
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main() {
    float kind = vK.x, a = vA; vec3 c = vec3(0.92, 0.97, 1.0);
    if (kind < 0.5) { float d = dot(vU, vU); if (d > 1.0) discard; float hi = smoothstep(0.5, 0.0, length(vU - vec2(-0.25, 0.35))); a *= 0.42 + 0.35 * d + 0.5 * hi; c = mix(vec3(0.62, 0.80, 0.92), vec3(1.35), hi * 0.8 + 0.2 * d); }
    else if (kind < 1.5) { float n = ns(vec2(vK.y * 7.0, vU.y * 3.0 - uT * 5.0)) * 0.6 + ns(vec2(vK.y * 19.0, vU.y * 8.0 - uT * 7.0)) * 0.4, tear = smoothstep(vK.z * 0.75 + vU.y * 0.30 - 0.08, vK.z * 0.75 + vU.y * 0.30 + 0.14, n); if (tear < 0.02) discard; a *= tear * (0.40 + 0.60 * smoothstep(0.55, 1.0, vU.y)); c = mix(vec3(0.60, 0.82, 0.95), vec3(1.0), 0.35 + 0.65 * vU.y); }
    else if (kind < 2.5) { float d = length(vU); if (d > 1.0) discard; vec2 q = vU * vK.w; float n = ns(q * 9.0 + vK.y) * 0.55 + ns(q * 23.0 - vK.y) * 0.45, web = 1.0 - smoothstep(0.03, 0.17 + 0.05 * (1.0 - vK.z), abs(n - 0.5)); a *= smoothstep(1.0, 0.55, d) * max(web, smoothstep(0.65 + vK.z, 0.2, d) * 0.7); }
    else if (kind < 3.5) { float d = length(vU); if (d > 1.0) discard; float n = ns(vU * 1.9 + vK.y + uT * 0.12) * 0.65 + ns(vU * 4.3 - vK.y) * 0.35, s = smoothstep(1.0, 0.15, d); a *= s * s * (0.35 + 0.95 * n) * 0.52; c = vec3(0.97, 0.985, 1.0); }
    else if (kind > 4.5) { float d = length(vU); if (d > 1.0) discard; float w = 0.16 / max(0.35, vK.y), q = (1.0 - d) / w, wave = cos(q * 3.0 - 1.5) * exp(-q * 0.42) * smoothstep(0.0, 0.5, q) * (0.75 + 0.5 * ns(vU * 4.0 + vK.y)); a *= abs(wave) * (wave > 0.0 ? 0.55 : 0.30); c = wave > 0.0 ? vec3(0.95, 1.0, 1.0) : vec3(0.02, 0.20, 0.34); }
    else { float d = length(vU); if (d > 1.0) discard; float ph = (d - vK.z * 0.7) * 17.0 - uT * 3.6 + ns(vU * 3.0 + vK.y) * 2.2, w = sin(ph), rim = smoothstep(0.10, 0.0, abs(d - vK.z * (1.0 + 0.10 * ns(vU * 5.0 + uT)))) * (0.4 + 0.6 * ns(vU * 14.0 + uT * 0.7)); a *= max(rim * 0.55, smoothstep(0.35, 1.0, w) * 0.30 * smoothstep(1.0, 0.35, d) * smoothstep(vK.z * 0.75, vK.z, d)); }
    if (a < 0.004) discard;
    gl_FragColor = vec4(c * uLit, min(a, 0.95));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function shape() {
  const P = [], S = [], I = []; let n = 0, q = 11; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, quad = (kind, s) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(kind, a, b); S.push(...s); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
  for (let i = 0; i < FOLK; i++) quad(4, [i, 0, 0, 0]); for (let i = 0; i < RINGS; i++) quad(5, [i, 0, 0, 0]);
  for (let i = 0; i < SLOTS; i++) { quad(2, [i, i * 0.31, 0, 0]); const o = n; for (let j = 0; j <= RIM; j++) for (const y of [0, 0.5, 1]) { P.push(1, j / RIM, y); S.push(i, i * 0.17, 0, 0); n++; } for (let j = 0; j < RIM; j++) for (let y = 0; y < 2; y++) { const a = o + j * 3 + y; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } for (let j = 0; j < DROPS; j++) quad(0, [i, rnd(), j / DROPS, rnd()]); }
  for (let i = 0; i < FOLK; i++) for (let j = 0; j < PUFFS; j++) quad(3, [i, j / PUFFS, rnd(), 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(S), 4)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); return g;
}
export class LidoWater {
  constructor(scene) {
    this.scene = scene; this.t = 10; this.next = this.nextR = 0; this.litT = 0; const four = (n, w = 0) => Array.from({ length: n }, () => new THREE.Vector4(0, 0, 0, w));
    const m = this.mat = new THREE.ShaderMaterial({ name: 'swimmers\' water', vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uW: { value: -0.1 }, uLit: { value: new THREE.Color(1, 1, 1) }, uA: { value: four(SLOTS, -99) }, uB: { value: four(SLOTS) }, uP: { value: four(FOLK) }, uQ: { value: four(FOLK) }, uR: { value: four(RINGS, -99) } } }); m.forceSinglePass = true;
    this.U = m.uniforms; const o = this.mesh = new THREE.Mesh(shape(), m); o.name = 'swimmers\' water'; o.renderOrder = 5; o.frustumCulled = false; o.raycast = () => {}; o.userData.live = o.userData.details = true; o.castShadow = o.receiveShadow = false; o.visible = false; o.matrixAutoUpdate = false; scene.add(o);
  }
  splash(x, y, z, k, dx = 0, dz = 0, dry = 0) { const i = this.next; this.next = (i + 1) % SLOTS; this.U.uA.value[i].set(x, y, z, this.t); this.U.uB.value[i].set(k, dx, dz, dry); }
  ring(x, z, k, wait = 0) { const i = this.nextR; this.nextR = (i + 1) % RINGS; this.U.uR.value[i].set(x, z, k, this.t + wait); }
  steam(i, x, y, z, much) { if (i < FOLK) this.U.uP.value[i].set(x, y, z, much); }
  collar(i, x, z, r, much) { if (i < FOLK) this.U.uQ.value[i].set(x, z, r, much); }
  // how light it is out: what somebody in white would look like, from the sky and the sun there are
  lit() { const c = this.U.uLit.value; let r = 0, g = 0, b = 0; for (const l of this.scene.children) { if (!l.isLight || !l.visible) continue; const k = l.intensity * (l.isDirectionalLight ? 0.45 : l.isHemisphereLight && /out of doors/.test(l.name) ? 1 : 0) / Math.PI; r += l.color.r * k; g += l.color.g * k; b += l.color.b * k; } if (r + g + b > 0.001) c.setRGB(r, g, b); }
  update(dt, level, on) { this.t += dt; if (this.t > 900) { this.t -= 890; for (const L of [this.U.uA.value, this.U.uR.value]) for (const a of L) a.w -= 890; } this.U.uT.value = this.t; this.U.uW.value = level; if (this.mesh.visible !== on) this.mesh.visible = on; if (on && (this.litT -= dt) < 0) { this.litT = 0.7; this.lit(); } }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mat.dispose(); }
}
