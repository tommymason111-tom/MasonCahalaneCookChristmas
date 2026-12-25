// LITTLE DETAILS: soft particles (steam off the tea and the turkey, chimney smoke, breath in the cold, a candle's smoke
// when it's blown out, dust motes in the sun). Every puff in the house is in ONE instanced draw (camera-facing soft blobs),
// and the motes in another (glowing, added on): a few hundred at most, updated only while they're alive.
import * as THREE from 'three';
import { blobTex } from './details_core.js';

// a puff of steam or smoke: a soft round cloud with wisps in it, thinner here and thicker there, so a few of them drifting over each other curl (a plain round blob
// was a smudge). Only how thick it is is read
let WISP = null;
function wispTex() { if (WISP) return WISP; const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), H = new Float32Array(17 * 17); let s = 91; for (let i = 0; i < H.length; i++) H[i] = (s = (s * 16807) % 2147483647) / 2147483647;
  const at = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => H[(p & 15) + (q & 15) * 17]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * 2 - 1, v = y / n * 2 - 1, r = Math.hypot(u, v), wx = at(u * 1.6 + 5, v * 1.6 + 3) * 2.6, wy = at(u * 1.6 + 9, v * 1.6 + 7) * 2.6, f = at(u * 2.2 + wx + 4, v * 2.2 + wy + 4) * 0.62 + at(u * 4.6 + wx * 2 + 2, v * 4.6 + wy * 2 + 8) * 0.38;
    const k = Math.max(0, 1 - r) ** 1.25, w = Math.min(1, Math.max(0, (f - 0.26) / 0.42)), i = (y * n + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * Math.min(1, k * (0.22 + 1.35 * w * w)); }
  g.putImageData(im, 0, 0); WISP = new THREE.CanvasTexture(c); return WISP; }

const VERT = `
  attribute vec3 iPos; attribute vec4 iCol; attribute float iSize; attribute float iRot;
  varying vec2 vUv; varying vec4 vCol;
  void main() {
    float c = cos(iRot), s = sin(iRot); vec2 p = vec2(position.x * c - position.y * s, position.x * s + position.y * c);
    vUv = uv; vCol = iCol;
    vec4 mv = modelViewMatrix * vec4(iPos, 1.0); mv.xy += p * iSize;
    gl_Position = projectionMatrix * mv;
  }`;
const FRAG = `
  uniform sampler2D map; varying vec2 vUv; varying vec4 vCol;
  void main() { float a = texture2D(map, vUv).a * vCol.a; if (a < 0.004) discard; gl_FragColor = vec4(vCol.rgb, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const PUFF_ATTRS = ['iPos', 'iCol', 'iSize', 'iRot'];
export class Puffs {
  constructor(scene, max = 480, additive = false) {
    this.max = max; this.n = 0;
    const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
    g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
    this.P = new Float32Array(max * 3); this.C = new Float32Array(max * 4); this.S = new Float32Array(max); this.R = new Float32Array(max);
    for (const [k, a, n] of [['iPos', this.P, 3], ['iCol', this.C, 4], ['iSize', this.S, 1], ['iRot', this.R, 1]]) { const at = new THREE.InstancedBufferAttribute(a, n); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); }
    g.instanceCount = 0; this.g = g;
    this.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: additive ? blobTex() : wispTex() } }, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; scene.add(this.mesh);
    // the particles themselves (CPU side)
    this.p = []; for (let i = 0; i < max; i++) this.p.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1, s0: 0.02, s1: 0.1, a: 0.3, r: 1, gg: 1, b: 1, rise: 0, drag: 0.5, wob: 0, rot: 0, spin: 0, fadeIn: 0.15, on: false });
    this.free = this.p.slice();
  }
  emit(x, y, z, o = {}) {
    const q = this.free.pop(); if (!q) return null;
    q.on = true; q.x = x; q.y = y; q.z = z; q.vx = o.vx || 0; q.vy = o.vy || 0; q.vz = o.vz || 0; q.t = 0; q.life = o.life || 2; q.s0 = o.s0 ?? 0.02; q.s1 = o.s1 ?? 0.12; q.a = o.a ?? 0.3;
    const c = o.color ?? 0xffffff; q.r = ((c >> 16) & 255) / 255; q.gg = ((c >> 8) & 255) / 255; q.b = (c & 255) / 255; q.rise = o.rise || 0; q.drag = o.drag ?? 0.6; q.wob = o.wob || 0; q.rot = Math.random() * 6.28; q.spin = (Math.random() - 0.5) * (o.spin ?? 0.8); q.fadeIn = o.fadeIn ?? 0.15; q.ph = Math.random() * 6.28;
    q.wind = o.wind || 0; return q;
  }
  update(dt, wind = { x: 0, z: 0 }) {
    let n = 0; const P = this.P, C = this.C, S = this.S, R = this.R;
    for (let i = 0, L = this.p; i < L.length; i++) { const q = L[i]; if (!q.on) continue;
      q.t += dt; if (q.t >= q.life) { q.on = false; this.free.push(q); continue; }
      const u = q.t / q.life, k = Math.exp(-q.drag * dt);
      q.vx = q.vx * k + wind.x * q.wind * dt; q.vz = q.vz * k + wind.z * q.wind * dt; q.vy = q.vy * k + q.rise * dt;
      q.x += (q.vx + Math.sin(q.t * 3 + q.ph) * q.wob) * dt; q.y += q.vy * dt; q.z += (q.vz + Math.cos(q.t * 2.6 + q.ph) * q.wob) * dt; q.rot += q.spin * dt;
      const a = q.a * Math.min(1, u / q.fadeIn) * (1 - u) * (1 - u * 0.3);
      P[n * 3] = q.x; P[n * 3 + 1] = q.y; P[n * 3 + 2] = q.z; C[n * 4] = q.r; C[n * 4 + 1] = q.gg; C[n * 4 + 2] = q.b; C[n * 4 + 3] = a; S[n] = q.s0 + (q.s1 - q.s0) * Math.sqrt(u); R[n] = q.rot; n++; }
    this.n = n; this.g.instanceCount = n;
    if (n) for (let i = 0; i < PUFF_ATTRS.length; i++) { const at = this.g.attributes[PUFF_ATTRS[i]]; at.clearUpdateRanges(); at.addUpdateRange(0, n * at.itemSize); at.needsUpdate = true; }      // (only the live ones sent to the chip)
  }
}

// a steam emitter (a cup, the kettle, the turkey, a pan): wisps rising and curling, more when it's hotter
export function steamer(puffs, getPos, { rate = 3, hot = () => 1, size = 1, spread = 0.02, life = 2.6, alpha = 0.16 } = {}) {
  let acc = Math.random(); const P = new THREE.Vector3();
  return (dt, near) => {
    if (!near) return; const h = hot(); if (h <= 0.01) return;
    acc += dt * rate * h;
    while (acc >= 1) { acc -= 1; const p = getPos(P); if (!p) return;
      puffs.emit(p.x + (Math.random() - 0.5) * spread, p.y, p.z + (Math.random() - 0.5) * spread, { vy: 0.07 + Math.random() * 0.05, rise: 0.04, drag: 0.4, life: life * (0.7 + Math.random() * 0.5), s0: 0.012 * size, s1: 0.09 * size, a: alpha * Math.min(1, h * 1.3), wob: 0.025 * size, color: 0xf6f8fa, fadeIn: 0.25, wind: 0.2 }); }
  };
}
