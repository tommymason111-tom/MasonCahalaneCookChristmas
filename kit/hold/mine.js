
// ---------------- IN YOUR OWN HAND: the same thing, said the way hold.js says it (how it's held, by which part, how thick it is there), worked out the first time you pick
// it up from its own shape: where a mug's handle is, how thick a bottle is where your hand goes, which end of a pan's the handle. null: it wants two hands
const _p = new THREE.Vector3(), _im = new THREE.Matrix4(), _pm = new THREE.Matrix4(), arr = (v) => [v.x, v.y, v.z];
function pointsOf(e) {      // (its corners, a couple of thousand at most, from its middle, in its own frame at its real size)
  const m = e.mesh, C = e.shape.centre, ws = m.getWorldScale(new THREE.Vector3()), P = []; m.updateMatrixWorld(true); _im.copy(m.matrixWorld).invert(); const L = []; let n = 0;
  m.traverse(o => { if (!o.isMesh || o.isSprite || !o.geometry) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && ((mt.transparent && mt.opacity < 0.6 && !/glass|cup|mug|jug/i.test(e.name || '')) || mt.blending === THREE.AdditiveBlending)) return; L.push(o); n += o.geometry.attributes.position.count; });
  const st = Math.max(1, Math.ceil(n / 2400)); for (const o of L) { _pm.multiplyMatrices(_im, o.matrixWorld); const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += st) P.push(_p.fromBufferAttribute(a, i).applyMatrix4(_pm).multiply(ws).sub(C).toArray()); }
  return P; }
// how thick it is between two heights along one of its ways: its middle there, and half its width each way
function cut(P, k, a, b) { const lo = [9, 9, 9], hi = [-9, -9, -9]; let n = 0; for (const p of P) if (p[k] >= a && p[k] <= b) { n++; for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; } } return n < 3 ? null : { c: lo.map((v, i) => (v + hi[i]) / 2), h: lo.map((v, i) => (hi[i] - v) / 2) }; }
export function mineOf(e) {
  const sh = e.shape, g = e.grip, name = (e.name || '').toLowerCase(); if (!sh || !g || g.two || !g.type) return null;
  const D = arr(sh.size), C = arr(sh.centre), u = sh.up, su = sh.upSign, [i, j] = [0, 1, 2].filter(q => q !== u), l = D[i] >= D[j] ? i : j, s = l === i ? j : i, H = D[u] / 2, big = Math.max(...D), small = Math.min(...D), P = pointsOf(e);
  const way = (k, m = 1) => { const a = [0, 0, 0]; a[k] = m; return a; }, U = way(u, su), dn = way(u, -su), at = (o) => { const a = [...C]; for (const [k, v] of o) a[k] += v; return a; }, clamp = THREE.MathUtils.clamp;
  // round it, stood up: there, or wherever it's cut at that height
  const round = (y, r0) => { const c = cut(P, u, y - 0.012, y + 0.012) || { c: [0, 0, 0], h: D.map(v => v / 2) }; return { axis: dn, up: way(s), at: at([[l, c.c[l]], [s, c.c[s]], [u, y]]), r: clamp(r0 || Math.min(c.h[l], c.h[s]), 0.004, 0.07) }; };
  // which end along that way is the thin one (the handle): 1 or -1
  const thin = (k) => { const o = [0, 1, 2].filter(q => q !== k), q = D[k] / 2, A = cut(P, k, q * 0.55, q), B = cut(P, k, -q, -q * 0.55), w = (c) => (c ? c.h[o[0]] * c.h[o[1]] + 0.02 * (c.h[o[0]] + c.h[o[1]]) : 9); return w(A) <= w(B) ? 1 : -1; };
  const rod = (k, e1, back, more) => { const y = e1 * Math.max(0, D[k] / 2 - back), c = cut(P, k, y - 0.012, y + 0.012) || { c: [0, 0, 0], h: D.map(v => v / 2) }, o = [0, 1, 2].filter(q => q !== k); return { axis: way(k, e1), up: k === u ? way(s) : U, at: at([[o[0], c.c[o[0]]], [o[1], c.c[o[1]]], [k, y]]), r: clamp(Math.min(c.h[o[0]], c.h[o[1]]), 0.004, 0.03), ...more }; };
  // flat: by the edge nearest you. Stood up: by the edge at the side, its front to you
  const flat = (tk) => { const f = Math.sign(1), c = cut(P, s, -D[s] / 2, -D[s] / 2 + Math.min(0.03, D[s] * 0.25)) || { c: [0, 0, 0], h: D.map(v => v / 2) }; return { under: 1, up: U, fwd: way(s, f), at: at([[s, -D[s] / 2], [u, c.c[u] - su * c.h[u]]]), t: tk || Math.max(0.004, c.h[u] * 2) }; };
  const stood = (tk) => { const f = sh.thin, F = way(f, sh.front || 1), k = [0, 1, 2].find(q => q !== f && q !== u), t = Math.min(tk || 0.026, D[f]), side = new THREE.Vector3(...U).cross(new THREE.Vector3(...F)); return { card: t, up: U, front: F, at: at([[k, side.getComponent(k) * D[k] / 2], [f, (sh.front || 1) * (D[f] / 2 - t / 2)], [u, -su * Math.min(0.06, H * 0.2)]]) }; };
  const palm = () => ({ palm: 1, up: U, fwd: way(s), at: at([[u, -su * H]]) }), edge = (tk) => (sh.thin === u ? flat(tk) : stood(tk));
  switch (g.type) {
    case 'hanger': return { hang: 1, axis: way(l), up: U, at: at([[u, su * (H - 0.02)]]), r: 0.008 };
    case 'shaft': { const k = D.indexOf(big), e1 = k === u ? -su : thin(k), y = -e1 * big * 0.1, c = cut(P, k, y - 0.03, y + 0.03) || { c: [0, 0, 0], h: [0.02, 0.02, 0.02] }, o = [0, 1, 2].filter(q => q !== k); return { axis: way(k, e1), up: way(o[0]), at: at([[k, y], [o[0], c.c[o[0]]], [o[1], c.c[o[1]]]]), r: clamp(Math.min(c.h[o[0]], c.h[o[1]]), 0.006, 0.03) }; }
    case 'edge': return edge();
    case 'squeeze': return edge(Math.min(0.05, D[sh.thin] * 0.7));
    case 'flat': return /plate|tray/.test(name) ? flat() : palm();
    case 'pinch': if (small > 0.05) return { r: small / 2, up: U, fwd: way(l), at: C }; if (small > 0.03 && big > 0.065) return D[u] > big * 0.7 ? round(0) : { r: Math.max(0.028, small / 2), up: U, fwd: way(l), at: C }; { const k = D.indexOf(small); return { tips: clamp(small / 2, 0.003, 0.027), pinch: way(k), up: k === u ? way(l) : U, at: C }; }
    case 'handle': {
      if (/shoe|trainer|boot|slipper|ugg/.test(name)) { const t = (m) => { let y = -9; for (const p of P) if (p[l] * m > D[l] * 0.25) y = Math.max(y, p[u] * su); return y; }, m = t(1) >= t(-1) ? 1 : -1; return { hang: 1, axis: way(s), up: U, at: at([[l, m * D[l] * 0.42], [u, su * (Math.max(t(1), t(-1)) - 0.012)]]), r: 0.007 }; }
      if (/\bpan\b|saucepan|torch|spirit/.test(name) && l !== u) return rod(l, thin(l), 0.06, { tool: 1 });
      if (/hammer|drill|hairdryer|clamp/.test(name)) { const k = D.indexOf(big); return rod(k, thin(k), Math.min(0.07, big * 0.3)); }
      const c = cut(P, u, su > 0 ? H - 0.012 : -H, su > 0 ? H : -H + 0.012) || { c: [0, 0, 0], h: D.map(v => v / 2) }, k = c.h[l] >= c.h[s] ? l : s; return { hang: 1, axis: way(k), up: U, at: at([[l, c.c[l]], [s, c.c[s]], [u, su * (H - 0.007)]]), r: 0.008 }; }
    case 'wrap': {
      if (D[l] - D[s] > 0.012 && D[s] < 0.13) {      // (a handle: the end that sticks out thin)
        const q = D[l] / 2, A = cut(P, l, q - 0.006, q), B = cut(P, l, -q, -q + 0.006), m = A && A.h[s] < D[s] * 0.28 ? 1 : B && B.h[s] < D[s] * 0.28 ? -1 : 0;
        if (m) { const c = m > 0 ? A : B, gap = D[l] - D[s]; if (gap >= 0.017) return { axis: dn, up: way(l, m), at: at([[l, m * (q - 0.006)], [s, c.c[s]], [u, c.c[u]]]), r: 0.0058, on: gap < 0.026 ? 0.006 : 0.002 }; return { axis: dn, out: way(l, m), at: at([[l, -m * gap / 2]]), r: clamp(D[s] / 2, 0.012, 0.07) }; } }
      const t = round(D[u] > 0.15 ? su * -H * 0.25 : 0); return t.r > 0.058 && D[u] < 0.12 ? palm() : t; }
    case 'palm': if (/remote|phone|tape measure|controller/.test(name) && D[u] < 0.05) return { lay: 1, axis: way(l), up: U, at: at([[l, D[l] * 0.12]]) }; if (D[s] > 0.075 && D[u] > 0.05) return palm(); if (D[s] > 0.05) return edge(); return rod(l, thin(l), Math.min(0.06, D[l] * 0.32), { tool: 1 });
    default: if (small > 0.11) return palm(); if (D[u] < 0.055) return D[s] > 0.05 ? flat() : rod(l, thin(l), D[l] * 0.35, { tool: 1 }); if (D[s] < 0.11) return round(D[u] > 0.15 ? su * -H * 0.25 : 0, clamp(D[s] / 2, 0.01, 0.06)); return palm();
  }
}
