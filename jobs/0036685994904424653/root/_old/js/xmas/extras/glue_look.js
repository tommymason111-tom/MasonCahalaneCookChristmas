// WHAT THE GLUE LOOKS LIKE (glue.js): the little tube, the wet shine over a hand, and the strings of it. No pictures to fetch: all made here.
//   tube()               the mesh, lying along x, its nozzle at +x (TIP). A brand that isn't a real one. .userData.cap(on): its cap
//   glossy(skinned)      clear wet glue: you see it by its shine and its edges. uK: how much there is of it, 0 to 1
//   coat(root, mat)      the same hand again, a millimetre bigger all over, in that
//   new Strings(mat, n)  n strings (and drips) in one drawing: set(i, from, to, how thick, how much it hangs), hide(i), done()
//   ICON(g, S)           the tube, for the pop-up
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const TIP = V(0.0335, 0, 0), LONG = 0.074;

// ---------------------------------------------------------------- the tube
// its label: once for each side, along the tube. (the bottom strip's plain, for the bits with a colour of their own)
const LW = 512, LH = 320, PLAIN = 0.97;
function label() {
  const c = document.createElement('canvas'); c.width = LW; c.height = LH; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, LW, LH);
  for (const y0 of [0, 144]) { g.save(); g.translate(0, y0); g.beginPath(); g.rect(0, 0, LW, 144); g.clip();
    g.fillStyle = '#d9dde2'; g.fillRect(0, 0, LW, 144); g.fillStyle = '#12808a'; g.fillRect(46, 0, LW - 46, 144); g.fillStyle = '#f39a1f'; g.beginPath(); g.moveTo(46, 0); g.lineTo(112, 0); g.lineTo(78, 144); g.lineTo(46, 144); g.fill(); g.fillStyle = '#f39a1f'; g.fillRect(LW - 52, 0, 52, 144);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6e2'; g.font = '900 54px "Arial Black", Arial, sans-serif'; g.fillText("BARNABY'S", 284, 46, 330); g.font = '800 30px Arial, sans-serif'; g.fillStyle = '#ffc861'; g.fillText('SUPER GLUE', 284, 89, 300); g.font = '600 18px Arial, sans-serif'; g.fillStyle = '#fff6e2'; g.fillText('Sticks anything. To anything.', 284, 117, 300);
    g.save(); g.translate(LW - 25, 72); g.rotate(-Math.PI / 2); g.fillStyle = '#4a2a08'; g.font = '800 24px Arial, sans-serif'; g.fillText('3g', 0, 0); g.restore(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function tube() {
  const P = [], N = [], U = [], C = [], I = [], c = new THREE.Color(), n = 16; let end = 0;
  // rings along x: [x, how deep (y), how wide (z), the label's u (null: plain), colour]
  const rings = (R, sharp = false) => { const row = []; for (let j = 0; j < R.length; j++) { const [x, ry, rz, u, col] = R[j], A = R[Math.max(0, j - 1)], B = R[Math.min(R.length - 1, j + 1)], dx = (B[0] - A[0]) || 1e-5, sl = -((B[1] + B[2]) - (A[1] + A[2])) / 2 / dx; c.set(col); row.push(P.length / 3);
      for (let i = 0; i <= n; i++) { const a = i / n * TAU - Math.PI / 2, s = Math.sin(a), k = Math.cos(a), ny = k / Math.max(ry, 1e-4), nz = s / Math.max(rz, 1e-4), l = Math.hypot(ny, nz) || 1; const v = V(sharp ? 0 : sl, ny / l, nz / l).normalize(); P.push(x, k * ry, s * rz); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); const h = i / n * 2; U.push(u === null ? 0.5 : u, u === null ? 1 - PLAIN : 1 - (h > 1 ? 0.45 + (h - 1) * 0.45 : h * 0.45)); } }
    for (let j = 1; j < R.length; j++) for (let i = 0; i < n; i++) { const a = row[j - 1] + i, b = row[j] + i; I.push(a, a + 1, b, a + 1, b + 1, b); } };
  // the body: folded flat at the tail, round by the shoulder (each half turn's one side of the label; its seams are at the edges of the flat bit)
  const W = 0xffffff, AL = 0xc9ced4, L = [], X0 = -0.036, X1 = 0.014; for (let j = 0; j <= 9; j++) { const t = j / 9, e = Math.sin(t * Math.PI / 2) ** 0.8; L.push([X0 + (X1 - X0) * t, 0.0010 + 0.0078 * e, 0.0125 - 0.0037 * t * t, 0.02 + 0.96 * t, W]); }
  rings([[-0.0405, 0.0004, 0.0126, null, AL], [-0.0403, 0.0016, 0.0127, null, AL], [-0.0365, 0.0016, 0.0127, null, AL], [-0.036, 0.0010, 0.0125, null, AL]]); rings(L); rings([[0.014, 0.0088, 0.0088, null, AL], [0.0156, 0.0078, 0.0078, null, AL], [0.0172, 0.0046, 0.0046, null, AL]]);
  rings([[0.0168, 0.0044, 0.0044, null, 0xf6f4ee], [0.0195, 0.0040, 0.0040, null, 0xf6f4ee], [0.0205, 0.0026, 0.0026, null, 0xf6f4ee], [0.033, 0.0011, 0.0011, null, 0xf6f4ee], [0.0335, 0.0002, 0.0002, null, 0xf6f4ee]]); end = I.length;
  // the cap, ribbed, on over the nozzle
  const cap = []; for (const [x, r] of [[0.0174, 0.0001], [0.0174, 0.0060], [0.0186, 0.0064], [0.0225, 0.0061], [0.0255, 0.0058], [0.0325, 0.0036], [0.0345, 0.0026], [0.0350, 0.0001]]) cap.push([x, r, r, null, 0xc8102e]); rings(cap); { const a0 = P.length / 3 - cap.length * (n + 1); for (let j = 2; j < 5; j++) for (let i = 0; i <= n; i++) if (i % 2) { const q = (a0 + j * (n + 1) + i) * 3; P[q + 1] *= 0.88; P[q + 2] *= 0.88; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: label(), vertexColors: true, roughness: 0.32, metalness: 0.12 })); m.name = 'a little tube'; m.castShadow = true; m.receiveShadow = true; m.userData.live = true; m.userData.cap = (on) => g.setDrawRange(0, on ? Infinity : end); return m; }

// ---------------------------------------------------------------- wet
export function glossy(skinned = false) {
  const U = { uK: { value: 0 } }, m = new THREE.MeshStandardMaterial({ color: 0xf2f9ff, roughness: 0.05, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.5 }); m.userData.U = U;
  m.customProgramCacheKey = () => 'xm-glue' + (skinned ? 1 : 0);
  m.onBeforeCompile = (s) => { s.uniforms.uK = U.uK;
    // (on a hand it's in blobs and runs, thicker in the middle of them)
    s.vertexShader = 'uniform float uK;\nvarying float vG;\n' + s.vertexShader.replace('#include <begin_vertex>', skinned ? `#include <begin_vertex>
      { vec3 q = position * 95.0; float b = sin( q.x * 1.1 + 1.7 * sin( q.z * 0.6 ) ) * sin( q.z * 0.9 + 1.3 * sin( q.x * 0.7 + 2.0 ) ) * 0.5 + 0.5 * sin( q.y * 1.3 + q.z * 0.4 ); vG = smoothstep( -0.55, 0.35, b + ( uK - 1.0 ) * 1.6 ); transformed += objectNormal * ( 0.0004 + 0.0016 * vG ); }` : '#include <begin_vertex>\nvG = 1.0;');
    s.fragmentShader = 'uniform float uK;\nvarying float vG;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
      { float f = pow( 1.0 - clamp( abs( dot( normalize( normal ), normalize( vViewPosition ) ) ), 0.0, 1.0 ), 1.6 ); float l = dot( reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3( 0.34 ) );
        diffuseColor.a = clamp( ( ${skinned ? '0.20' : '0.30'} + 0.62 * f + l * 1.6 ) * vG, 0.0, 0.94 ) * min( 1.0, uK * 1.5 ); }
      #include <opaque_fragment>`); };
  return m; }
export function coat(root, mat) {
  let hand = null; root.traverse(o => { if (o.isSkinnedMesh && !hand && !o.userData.glue) hand = o; }); if (!hand) return null;
  const m = new THREE.SkinnedMesh(hand.geometry, mat); m.bindMode = hand.bindMode; m.bind(hand.skeleton, hand.bindMatrix); m.position.copy(hand.position); m.quaternion.copy(hand.quaternion); m.scale.copy(hand.scale); m.frustumCulled = false; m.visible = false; m.renderOrder = 2; m.raycast = () => {}; m.userData.glue = m.userData.live = true; m.name = 'glue'; (hand.parent || root).add(m); return m; }

// ---------------------------------------------------------------- strings of it
const SEG = 7, SIDE = 5, _d = V(), _a = V(), _b = V(), _p = V(), _t = V(), UP = V(0, 1, 0), X = V(1, 0, 0);
const COS = [], SIN = []; for (let i = 0; i < SIDE; i++) { COS.push(Math.cos(i / SIDE * TAU)); SIN.push(Math.sin(i / SIDE * TAU)); }
export class Strings {
  constructor(mat, n = 14) {
    this.n = n; this.on = new Uint8Array(n); const v = n * (SEG + 1) * SIDE, I = []; this.P = new Float32Array(v * 3); this.N = new Float32Array(v * 3);
    for (let s = 0; s < n; s++) for (let j = 0; j < SEG; j++) for (let i = 0; i < SIDE; i++) { const o = (s * (SEG + 1) + j) * SIDE, a = o + i, b = o + (i + 1) % SIDE; I.push(a, b, a + SIDE, b, b + SIDE, a + SIDE); }
    const g = this.g = new THREE.BufferGeometry(); g.setIndex(I); for (const [k, A] of [['position', this.P], ['normal', this.N]]) { const at = new THREE.BufferAttribute(A, 3); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); }
    const m = this.mesh = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; m.raycast = () => {}; m.userData.live = true; m.name = 'glue strings'; this.used = false; }
  // r: how thick at each end; it's drawn out thin in the middle, thinner the longer it is. (a drip: end > 1, fat at the bottom)
  set(s, a, b, r = 0.003, sag = 0, end = 1) {
    const P = this.P, N = this.N, L = _d.subVectors(b, a).length(); if (L > 1e-5) _d.divideScalar(L); else _d.set(0, -1, 0); _a.crossVectors(_d, Math.abs(_d.y) > 0.9 ? X : UP).normalize(); _b.crossVectors(_d, _a); const thin = end > 1 ? 0.55 : Math.max(0.1, 0.5 - L * 1.6); let o = s * (SEG + 1) * SIDE * 3;
    for (let j = 0; j <= SEG; j++) { const t = j / SEG, mid = 4 * t * (1 - t); _p.copy(a).addScaledVector(_d, L * t); _p.y -= sag * mid; let k = r * (1 - (1 - thin) * Math.pow(mid, 0.6)) * (1 + (end - 1) * t); if (end > 1 && j === SEG) k = 0; if (end > 1 && j === SEG - 1) k *= 0.8;
      for (let i = 0; i < SIDE; i++, o += 3) { const x = _a.x * COS[i] + _b.x * SIN[i], y = _a.y * COS[i] + _b.y * SIN[i], z = _a.z * COS[i] + _b.z * SIN[i]; P[o] = _p.x + x * k; P[o + 1] = _p.y + y * k; P[o + 2] = _p.z + z * k; N[o] = x; N[o + 1] = y; N[o + 2] = z; } }
    this.on[s] = 1; this.used = true; }
  hide(s) { if (!this.on[s]) return; this.on[s] = 0; const o = s * (SEG + 1) * SIDE * 3; this.P.fill(0, o, o + (SEG + 1) * SIDE * 3); this.used = true; }
  clear() { for (let s = 0; s < this.n; s++) this.hide(s); this.done(); this.mesh.visible = false; }
  done() { if (!this.used) return; this.used = false; this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); }
}

export const ICON = (g, S) => { const k = S / 100; g.save(); g.scale(k, k); g.translate(50, 52); g.rotate(-0.62); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#17233f';
  g.fillStyle = '#e4e8ec'; g.beginPath(); g.rect(-39, -15, 7, 30); g.fill(); g.stroke(); g.fillStyle = '#12808a'; g.beginPath(); g.moveTo(-32, -14); g.lineTo(12, -11); g.lineTo(16, -5); g.lineTo(16, 5); g.lineTo(12, 11); g.lineTo(-32, 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f39a1f'; g.fillRect(-24, -6, 28, 12); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(16, -4); g.lineTo(36, -1.5); g.lineTo(36, 1.5); g.lineTo(16, 4); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.save(); g.scale(k, k); g.fillStyle = 'rgba(232,248,255,0.96)'; g.strokeStyle = '#6f9fc0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(80, 31); g.bezierCurveTo(83, 45, 90, 52, 84, 60); g.bezierCurveTo(78, 66, 70, 60, 73, 51); g.bezierCurveTo(75, 45, 78, 40, 80, 31); g.fill(); g.stroke(); g.restore(); };
