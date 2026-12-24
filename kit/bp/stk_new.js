// STICKERS THAT STAY ON PEOPLE (Lisa's scanner: scanner.js). One person's stickers are one little skin of their own, on the same bones as the rest of them: laid
// on the shape of their clothes where they land, and then the graphics chip moves them with whatever they're stuck to, and it costs nothing else.
// They go either side of a shirt's collar, on the tummy, the back, the arms and the legs, and never anywhere you'd not put one on your own nan (or anybody's face).
import * as THREE from 'three';
import { shellGeo } from '../../quality.js';
import { uvOf } from './scanner_prices.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _n = V(), _u = V(), _r = V(), _p = V(), _q = V(), _m = new THREE.Matrix4(), NX = 5, NY = 4, PER = NX * NY, MAX = 9, SPOTS = 420;
const DRESS = new Set(['joan', 'karen', 'charli', 'lisa', 'sophie']);      // (whoever's in a dress)
export const WIDE = 0.146, TALL = 0.091;
export class Stickers {
  constructor(c, mat) {
    this.c = c; this.rag = c.rag; this.on = []; this.next = 0; this.spots = null;
    const g = this.geo = new THREE.BufferGeometry(), n = MAX * PER, at = (k, s, A = Float32Array) => { const b = new THREE.BufferAttribute(new A(n * s), s); g.setAttribute(k, b); return b; }; this.P = at('position', 3); this.N = at('normal', 3); this.U = at('uv', 2); this.I = at('skinIndex', 4, Uint16Array); this.W = at('skinWeight', 4);
    const ix = []; for (let k = 0; k < MAX; k++) for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++) { const a = k * PER + y * NX + x, b = a + 1, c2 = a + NX, d = c2 + 1; ix.push(a, c2, d, a, d, b); } g.setIndex(ix); g.setDrawRange(0, 0);
    const m = this.mesh = new THREE.SkinnedMesh(g, mat); m.name = 'stickers'; m.frustumCulled = false; m.visible = false; m.receiveShadow = !!this.rag.mesh.receiveShadow; m.bind(this.rag.mesh.skeleton, this.rag.mesh.bindMatrix); this.rag.group.add(m);
  }
  // where on them a sticker could go: a few hundred points of their own clothes, picked out once, all over. (S: where they are on them, which way they face, which way's up there)
  find() {
    const r = this.rag, G = shellGeo(r), P = G.attributes.position, N = G.attributes.normal, I = G.attributes.skinIndex, W = G.attributes.skinWeight, D = r.defs, K = r.height / 1.7, by = {}; D.forEach(d => { by[d.name] = d; }); const nb = D.length, own = nb + (r.extraBones ? r.extraBones.length : 0), sh = Math.min(by.uArmL.a.y, by.uArmR.a.y), hip = by.uLegL.a.y, knee = by.lLegL.a.y, dress = DRESS.has(this.c.id) || !!(r.cloth || r.clothObj || r.underlay);
    const seg = (d, v) => { const L = d.a.distanceTo(d.b) || 1, t = _b.subVectors(d.b, d.a).normalize().dot(_a.subVectors(v, d.a)) / L, k = Math.max(0, Math.min(1, t)); return [t, _a.copy(d.a).lerp(d.b, k).distanceTo(v)]; };
    const L = [], n = P.count, step = Math.max(1, Math.floor(n / 9000)); let q = 0;
    for (let i = 0; i < n; i += step) { let b = 0, w = -1; for (let k = 0; k < 4; k++) if (W.getComponent(i, k) > w) { w = W.getComponent(i, k); b = I.getComponent(i, k); } if (b >= nb && b < own) continue;      // (hands, feet, the hang of a dress)
      _p.fromBufferAttribute(P, i); let nm = b < nb ? D[b].name : ''; if (!nm) { let bd = 1e9; for (const d of D) { const s = seg(d, _p)[1] - (d.name === 'chest' || d.name === 'pelvis' ? 0.09 * K : 0); if (s < bd) { bd = s; nm = d.name; } } } if (nm === 'head') continue; _n.fromBufferAttribute(N, i);
      let k = 1; const y = _p.y;
      if (nm === 'chest' || nm === 'pelvis') { if (y > sh + 0.005 * K || Math.abs(_p.x - by.chest.center.x) > 0.17 * K) continue; if (_n.z < -0.35) { if (y < hip + 0.17 * K || y > sh - 0.05 * K) continue; } else if (!dress && y > sh - 0.10 * K && y < sh - 0.045 * K && Math.abs(_p.x - by.head.a.x) > 0.075 * K && Math.abs(_p.x - by.head.a.x) < 0.135 * K) k = 1.05;      // (either side of a shirt's collar. In a dress: the tummy, the sleeves and the back)
        else if (!(y > hip + 0.115 * K && y < sh - 0.29 * K)) continue; if (Math.abs(_n.y) > 0.75) continue; }
      else if (/Arm/.test(nm)) { const t = seg(by[nm], _p)[0]; if (nm[0] === 'u' ? t < 0.22 || t > 0.86 : t < 0.12 || t > 0.48) continue; k = 0.74; }
      else { if (dress) continue; const t = seg(by[nm], _p)[0]; if (nm[0] === 'u' ? t < 0.42 || t > 0.86 : t < 0.18 || t > 0.62) continue; if ((_p.x - by[nm].a.x) * (by[nm].a.x - by.pelvis.center.x) * _n.x < 0 && Math.abs(_n.x) > 0.6) continue; k = 0.92; }      // (not the insides of their legs)
      L.push([i, nm, k]); }
    while (L.length > SPOTS) { q = (q + 7919) % L.length; L[q] = L[L.length - 1]; L.pop(); } this.spots = L; this.src = G; return this;
  }
  // where a point of theirs is now
  now(i, out, dir) { const S = this.rag.mesh.skeleton, B = S.boneMatrices, G = this.src, I = G.attributes.skinIndex, W = G.attributes.skinWeight; let x = 0, y = 0, z = 0; if (dir) { out.fromBufferAttribute(G.attributes.normal, i).transformDirection(this.rag.mesh.bindMatrix); } else out.fromBufferAttribute(G.attributes.position, i).applyMatrix4(this.rag.mesh.bindMatrix);
    for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (!w) continue; const o = I.getComponent(i, k) * 16, t = dir ? 0 : 1; x += w * (B[o] * out.x + B[o + 4] * out.y + B[o + 8] * out.z + B[o + 12] * t); y += w * (B[o + 1] * out.x + B[o + 5] * out.y + B[o + 9] * out.z + B[o + 13] * t); z += w * (B[o + 2] * out.x + B[o + 6] * out.y + B[o + 10] * out.z + B[o + 14] * t); }
    return out.set(x, y, z); }
  fresh() { this.rag.group.updateMatrixWorld(true); this.rag.mesh.skeleton.update(); }
  // the best place for one fired along this line: near where it's pointed, facing you, and not on top of the others. Its number, or -1
  aim(o, d, avoid) { if (!this.spots || this.src !== shellGeo(this.rag)) this.find(); this.fresh(); let best = -1, bs = 1e9; const pos = this.src.attributes.position, C = this.rag.parts.chest.body.position;
    for (let k = 0; k < this.spots.length; k++) { const [i, nm] = this.spots[k]; this.now(i, _p); this.now(i, _n, true).normalize(); const f = -_n.dot(d), arm = nm[1] === 'A'; if (f < (arm ? 0.6 : 0.4) || arm && (_p.x - C.x) * _n.x + (_p.z - C.z) * _n.z < 0.02) continue;      // (not the inside of an arm, where nobody'd see it)
      _q.subVectors(_p, o); const t = _q.dot(d), off = _q.addScaledVector(d, -t).length(); let s = off + (1 - f) * 0.22 + (arm ? 0.07 : nm[1] === 'L' ? 0.03 : 0);
      if (avoid) for (const e of this.on) { const l = _a.fromBufferAttribute(pos, i).distanceTo(e.at); if (l < 0.15) s += (0.15 - l) * 6; } if (s < bs) { bs = s; best = k; } } return best; }
  // on it goes: laid on their clothes a bit at a time from its middle outwards, so it bends round an arm and never sinks in
  stick(k, cell, tilt) {
    const [i, nm, size] = this.spots[k], G = this.src, P = G.attributes.position, N = G.attributes.normal, at = V().fromBufferAttribute(P, i), n0 = V().fromBufferAttribute(N, i), L = []; const slot = this.on.length < MAX ? this.on.length : this.next++ % MAX, w = WIDE * size, h = TALL * size;
    for (let q = 0; q < P.count; q++) { const x = P.getX(q) - at.x, y = P.getY(q) - at.y, z = P.getZ(q) - at.z; if (x * x + y * y + z * z < 0.0125 && N.getX(q) * n0.x + N.getY(q) * n0.y + N.getZ(q) * n0.z > -0.25) L.push(q); } const st = Math.max(1, Math.floor(L.length / 800));
    // (round about here: the middle of the nearest few, which way they face, and how proud of that the proudest of them stands)
    let near = i; const feel = (p, n) => { let sx = 0, sy = 0, sz = 0, nx = 0, ny = 0, nz = 0, sw = 0, bd = 1e9; const R = 0.017 * 0.017; for (let j = 0; j < L.length; j += st) { const q = L[j], x = P.getX(q), y = P.getY(q), z = P.getZ(q), d = (x - p.x) ** 2 + (y - p.y) ** 2 + (z - p.z) ** 2; if (d < bd) { bd = d; near = q; } if (d > R * 2.2) continue; const g = Math.exp(-d / R); sw += g; sx += x * g; sy += y * g; sz += z * g; nx += N.getX(q) * g; ny += N.getY(q) * g; nz += N.getZ(q) * g; }
      if (sw < 1e-4) { n.lerp(_b.fromBufferAttribute(N, near), 0.4).normalize(); const o = _b.fromBufferAttribute(P, near).sub(p).dot(n); if (Math.abs(o) < 0.03) p.addScaledVector(n, o); return; }
      n.set(nx, ny, nz).normalize(); const o = (sx / sw - p.x) * n.x + (sy / sw - p.y) * n.y + (sz / sw - p.z) * n.z; let top = 0; for (let j = 0; j < L.length; j += st) { const q = L[j], x = P.getX(q) - p.x, y = P.getY(q) - p.y, z = P.getZ(q) - p.z; if (x * x + y * y + z * z > 0.00062) continue; top = Math.max(top, x * n.x + y * n.y + z * n.z - o); } p.addScaledVector(n, o + Math.min(0.022, top)); };
    // which way up: the right way up when they're stood with their arms down
    const D = this.rag.defs.find(d => d.name === nm); if (/Arm/.test(nm)) _u.subVectors(D.a, D.b); else _u.set(0, 1, 0); feel(at, n0); _u.addScaledVector(n0, -_u.dot(n0)).normalize(); _u.applyAxisAngle(n0, tilt);
    const pts = [], X = (NX - 1) / 2, stepOn = (p, n, u, dir, len) => { p.addScaledVector(dir, len); feel(p, n); u.addScaledVector(n, -u.dot(n)).normalize(); };
    for (let y = 0; y < NY; y++) { const p = at.clone(), n = n0.clone(), u = _u.clone(), dy = (0.5 - y / (NY - 1)) * h, m = Math.max(1, Math.round(Math.abs(dy) / 0.015)); for (let s = 0; s < m; s++) stepOn(p, n, u, _r.copy(u), dy / m);
      for (const sg of [-1, 1]) { const p2 = p.clone(), n2 = n.clone(), u2 = u.clone(); for (let x = sg < 0 ? X : X + 1; x >= 0 && x < NX; x += sg) { if (x !== X) { const l = w / (NX - 1); for (let s = 0; s < 2; s++) stepOn(p2, n2, u2, _r.crossVectors(u2, n2).multiplyScalar(sg), l / 2); } feel(_p.copy(p2), _q.copy(n2)); pts[y * NX + x] = { p: p2.clone(), n: n2.clone(), i: near }; } } }
    this.over(pts, L);
    const uv = uvOf(cell), I = G.attributes.skinIndex, W = G.attributes.skinWeight; for (let q = 0; q < PER; q++) { const o = slot * PER + q, { p, n, i: v } = pts[q]; this.P.setXYZ(o, p.x + n.x * 0.0035, p.y + n.y * 0.0035, p.z + n.z * 0.0035); this.N.setXYZ(o, n.x, n.y, n.z); const x = q % NX / (NX - 1), y = Math.floor(q / NX) / (NY - 1); this.U.setXY(o, uv[0] + (uv[2] - uv[0]) * x, uv[3] + (uv[1] - uv[3]) * y); for (let j = 0; j < 4; j++) { this.I.setComponent(o, j, I.getComponent(v, j)); this.W.setComponent(o, j, W.getComponent(v, j)); } }
    for (const a of [this.P, this.N, this.U, this.I, this.W]) a.needsUpdate = true; this.on[slot] = { at: at.clone(), nm }; this.geo.setDrawRange(0, this.on.length * (NX - 1) * (NY - 1) * 6); this.mesh.visible = true; }
  // a fold of the shirt between two of its corners still pokes through: wherever the cloth stands up through it, that bit's raised to go over
  over(pts, L) {
    const P = this.src.attributes.position; for (let turn = 0; turn < 3; turn++) { let any = false;
      for (let y = 0; y < NY - 1; y++) for (let x = 0; x < NX - 1; x++) for (let t = 0; t < 2; t++) { const o = y * NX + x, A = pts[t ? o + 1 : o], B = pts[o + NX], C = pts[t ? o + NX + 1 : o + 1]; _a.subVectors(B.p, A.p); _b.subVectors(C.p, A.p); _n.crossVectors(_a, _b); const l2 = _n.lengthSq(); if (l2 < 1e-14) continue; const l = Math.sqrt(l2), out = _n.dot(A.n) < 0 ? -1 : 1, mx = (A.p.x + B.p.x + C.p.x) / 3, my = (A.p.y + B.p.y + C.p.y) / 3, mz = (A.p.z + B.p.z + C.p.z) / 3; let far = 0, wa = 0, wb = 0, wc = 0;
        for (const q of L) { const X = P.getX(q), Y = P.getY(q), Z = P.getZ(q); if ((X - mx) ** 2 + (Y - my) ** 2 + (Z - mz) ** 2 > 0.0012) continue; const dx = X - A.p.x, dy = Y - A.p.y, dz = Z - A.p.z, h = (dx * _n.x + dy * _n.y + dz * _n.z) / l * out; if (h <= far - 0.0005 || h > 0.024) continue;
          const c = ((_a.y * dz - _a.z * dy) * _n.x + (_a.z * dx - _a.x * dz) * _n.y + (_a.x * dy - _a.y * dx) * _n.z) / l2, b = ((dy * _b.z - dz * _b.y) * _n.x + (dz * _b.x - dx * _b.z) * _n.y + (dx * _b.y - dy * _b.x) * _n.z) / l2, a = 1 - b - c; if (a < -0.06 || b < -0.06 || c < -0.06) continue; if (h > far || !wa && !wb && !wc) { far = Math.max(h, 0); wa = Math.max(0, a); wb = Math.max(0, b); wc = Math.max(0, c); } }
        if (far <= 0.0004) continue; any = true; const k = (far + 0.0008) / (wa * wa + wb * wb + wc * wc); A.p.addScaledVector(A.n, wa * k); B.p.addScaledVector(B.n, wb * k); C.p.addScaledVector(C.n, wc * k); }
      if (!any) break; } }
  // (where its middle will be, now, and the way it'll face: for the one that's on its way)
  target(k, p, n) { const i = this.spots[k][0]; this.fresh(); this.now(i, p); if (n) this.now(i, n, true).normalize(); return p; }
  clear() { this.on.length = 0; this.next = 0; this.geo.setDrawRange(0, 0); this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.spots = this.src = null; }
}
