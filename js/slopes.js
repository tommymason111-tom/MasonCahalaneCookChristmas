// THE ROOF HIDES WHAT'S UNDER IT (occlude.js knows only about flat upright and level faces: walls, floors and ceilings). From up in the air you look down on the roof, and every bed, bauble and chair
// under it was drawn for nothing: 650 drawings and well over two and a half million triangles, the most there ever was. Its slopes are big flat faces as well, just not square on to anything.
//  - each slope of the house's own roof (a triangle, or two that make one flat shape with four corners) is laid on the same little chart as the walls, by the same rule: only the squares it covers all of
//  - along a ridge or a hip, where two slopes meet and you can see both, there's nothing to see between them, so the squares on that line count too
//  - one that's changed, moved, hidden or see-through stops counting that instant
//   new Slopes()   *find(scene): found once, a sliver of a picture at a time   begin(): a new picture   lay(e, W): on to this eye's chart (occlude.js)
import * as THREE from 'three';

const LEAST = 0.8, MOST = 60, _a = new THREE.Vector3(), N = 128, tx = new Float64Array(8), ty = new Float64Array(8), tw = new Float64Array(8), ts = new Uint8Array(8), px = new Float64Array(8), py = new Float64Array(8), eA = new Float64Array(8), eB = new Float64Array(8), eC = new Float64Array(8);
const plain = (m) => m && !Array.isArray(m) && m.visible && !m.transparent && !m.alphaTest && !m.alphaMap && !m.alphaHash && !m.wireframe && m.depthTest && m.depthWrite && m.colorWrite && m.opacity >= 1 && !(m.clippingPlanes && m.clippingPlanes.length)
  && !(Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && !m.userData.solid) && (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshBasicMaterial || m.isMeshStandardMaterial);
const shown = (o) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true; } return false; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], near = (a, b, d = 0.004) => Math.abs(a[0] - b[0]) < d && Math.abs(a[1] - b[1]) < d && Math.abs(a[2] - b[2]) < d;

export class Slopes {
  constructor() { this.list = []; this.srcs = []; this.on = true; }
  *find(scene) {
    const H = scene.userData.home, all = [], L = [];      // (Tewkes Road doesn't say which is hers: the biggest slopes in the road, hers and next door's)
    for (const o of scene.children) if (o.isGroup && o.children.length > 40 && !o.children.some(c => c.isSkinnedMesh || c.isBone)) all.push(...o.children); else all.push(o);
    for (const o of all) { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || o.children.length || o.userData.live || /batch|wind|food|^park/i.test(o.name) || !o.geometry || Object.keys(o.geometry.morphAttributes).length || !plain(o.material) || !shown(o)) continue;
      const g = o.geometry, P = g.attributes.position, I = g.index && g.index.array; if (!P || !(P.isInterleavedBufferAttribute ? P.data.array : P.array) || (g.index && !I)) continue; const n = I ? I.length : P.count, flip = (o.matrixWorld.determinant() < 0) !== (o.material.side === THREE.BackSide), both = o.material.side === THREE.DoubleSide;
      const src = { o, m: o.material, g, v: P.version, i: g.index ? g.index.version : 0, e: o.matrixWorld.elements.slice(), ok: true }, at = (i) => { _a.fromBufferAttribute(P, I ? I[i] : i).applyMatrix4(o.matrixWorld); return [_a.x, _a.y, _a.z]; }; let last = null; yield;
      for (let t = 0, c = 0; t + 2 < n; t += 3) { if (++c % 300 === 0) yield; const q = [at(t), at(t + 1), at(t + 2)], x = cross(sub(q[1], q[0]), sub(q[2], q[0])), l = Math.hypot(...x); if (l / 2 < LEAST) { last = null; continue; } const u = x.map(v => (flip ? -v : v) / l);
        if ((both ? Math.abs(u[1]) : u[1]) < 0.2 || Math.abs(u[1]) > 0.9995 || H && q.some(p => p[0] < H[0] - 1.2 || p[0] > H[1] + 1.2 || p[2] < H[2] - 1.2 || p[2] > H[3] + 1.2)) { last = null; continue; }      // (a slope of her own roof: not a wall, a floor, a ceiling or next door's)
        const s = { p: q, n: u, both, src, meet: null, big: l / 2 };
        if (last && dot(last.n, s.n) > 0.99999 && Math.abs(dot(s.n, sub(q[0], last.p[0]))) < 0.003) { const j = joined(last.p, q); if (j) { last.p = j; last.big += s.big; last = null; continue; } }      // (two halves of one flat shape)
        L.push(s); last = s; if (!this.srcs.includes(src)) this.srcs.push(src); } }
    if (L.length > MOST) { L.sort((a, b) => b.big - a.big); L.length = MOST; this.srcs = this.srcs.filter(q => L.some(s => s.src === q)); }
    for (const s of L) { yield; s.d = dot(s.n, s.p[0]); s.meet = s.p.map((a, i) => { const b = s.p[(i + 1) % s.p.length]; return L.find(o => o !== s && o.p.some((c, k) => near(c, b, 0.02) && near(o.p[(k + 1) % o.p.length], a, 0.02))) || null; }); } this.list = L;
  }
  begin() { for (const s of this.srcs) { const o = s.o, e = o.matrixWorld.elements, P = s.g.attributes.position; s.ok = this.on && o.geometry === s.g && o.material === s.m && P.version === s.v && (s.g.index ? s.g.index.version : 0) === s.i && shown(o) && s.m.visible && !s.m.transparent && s.m.opacity >= 1 && s.m.depthWrite; for (let i = 0; s.ok && i < 16; i++) if (e[i] !== s.e[i]) s.ok = false; } }
  faces(s, e) { const d = dot(s.n, e.at) - s.d; return s.src.ok && (s.both ? Math.abs(d) > 0.01 : d > 0.01); }
  lay(e, W) {
    const m = e.m, nw = W.nw, F = e.far;
    for (const s of this.list) { if (!this.faces(s, e)) continue; const c = s.p.length; let n = 0;
      // (its corners as this eye sees them, less whatever of it's behind you)
      let bx = 0, by = 0, bw = 0, bi = false; for (let i = 0; i <= c; i++) { const k = i % c, p = s.p[k], x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15], inn = w >= nw;
        if (i && inn !== bi) { const t = (nw - bw) / (w - bw), o = s.meet[i - 1]; tx[n] = bx + (x - bx) * t; ty[n] = by + (y - by) * t; tw[n] = nw; ts[n++] = !bi && o && this.sees(o, s, e) ? 1 : 0; } if (i < c && inn) { const o = s.meet[k]; tx[n] = x; ty[n] = y; tw[n] = w; ts[n++] = o && this.sees(o, s, e) ? 1 : 0; } bx = x; by = y; bw = w; bi = inn; }
      if (n < 3) continue; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, A2 = 0; for (let i = 0; i < n; i++) { const a = px[i] = (tx[i] / tw[i] * 0.5 + 0.5) * N, b = py[i] = (ty[i] / tw[i] * 0.5 + 0.5) * N; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
      if (x1 <= 0 || y1 <= 0 || x0 >= N || y0 >= N || x1 - x0 < 1 || y1 - y0 < 1) continue; for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0; A2 += px[i] * py[j] - px[j] * py[i]; } if (Math.abs(A2) < 4) continue; const sg = A2 > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) { const j = i + 1 < n ? i + 1 : 0, A = (py[i] - py[j]) * sg, B = (px[j] - px[i]) * sg; eA[i] = A; eB[i] = B; eC[i] = -(A * px[i] + B * py[i]) + (ts[i] ? Math.max(A, 0) + Math.max(B, 0) : Math.min(A, 0) + Math.min(B, 0)); }
      // (1 / distance goes evenly across the chart)
      let i1 = 1, i2 = 2, D = 0; for (let i = 1; i + 1 < n; i++) { const d = (px[i] - px[0]) * (py[i + 1] - py[0]) - (px[i + 1] - px[0]) * (py[i] - py[0]); if (Math.abs(d) > Math.abs(D)) { D = d; i1 = i; i2 = i + 1; } } if (Math.abs(D) < 1) continue;
      const z0 = 1 / tw[0], z1 = 1 / tw[i1] - z0, z2 = 1 / tw[i2] - z0, gx = (z1 * (py[i2] - py[0]) - z2 * (py[i1] - py[0])) / D, gy = (z2 * (px[i1] - px[0]) - z1 * (px[i2] - px[0])) / D, z = z0 - gx * px[0] - gy * py[0] + Math.min(gx, 0) + Math.min(gy, 0), r0 = Math.max(0, Math.floor(y0)), r1 = Math.min(N - 1, Math.ceil(y1) - 1);
      for (let y = r0; y <= r1; y++) { let l = 0, r = N - 1; for (let i = 0; i < n; i++) { const A = eA[i], v = eB[i] * y + eC[i]; if (A > 1e-9) { const t = -v / A; if (t > l) l = t; } else if (A < -1e-9) { const t = v / -A; if (t < r) r = t; } else if (v < 0) { r = -1; break; } }
        if (l > r) continue; l = Math.ceil(l - 1e-9); r = Math.floor(r + 1e-9); let o = y * N + l, v = z + gy * y + gx * l; for (let x = l; x <= r; x++, o++, v += gx) if (v > F[o]) F[o] = v; } }
  }
  // (can you see the slope it meets there as well? One with two faces: from the same side as this one)
  sees(o, s, e) { return this.faces(o, e) && (!o.both || (dot(o.n, e.at) - o.d > 0) === (dot(s.n, e.at) - s.d > 0)); }
}
// two triangles with an edge between them, as the one shape they make (null: they don't, or it's bent inwards)
function joined(a, b) {
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) if (near(a[i], b[(k + 1) % 3]) && near(a[(i + 1) % 3], b[k])) { const q = [a[(i + 1) % 3], a[(i + 2) % 3], a[i], b[(k + 2) % 3]], n = cross(sub(a[1], a[0]), sub(a[2], a[0]));
    for (let j = 0; j < 4; j++) if (dot(cross(sub(q[(j + 1) % 4], q[j]), sub(q[(j + 2) % 4], q[(j + 1) % 4])), n) < -1e-6) return null; return q; }
  return null; }
