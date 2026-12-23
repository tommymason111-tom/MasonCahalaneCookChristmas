import * as THREE from 'three';
// LEGS AND CLOTHES MARKED IN THE MODEL'S OWN FILE. Some models come already taken apart below the waist (tools/legs.md): the
// clothes one piece, each leg (with its shoe) its own piece carried on up inside the clothes, cut along one smooth line.
// Each point says which it is (_HEADW's third number: 0 nothing said, 1 clothes, 2 the left leg, 3 the right leg), so
// nothing here is guessed from distances or colours: a leg only ever moves with its own thigh, shin and foot, the clothes
// never with a foot, and no triangle joins the two. (Guessed, a hem was half leg and half dress and tore as they walked.)
export const CLOTH = 1, LEG_L = 2, LEG_R = 3;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// which part each point is, or null for a model that doesn't say
export function partsIn(geo) {
  const a = geo.attributes._part; if (a) return a.array;
  const h = geo.attributes._headw; if (!h || h.itemSize < 3) return null;
  const out = new Uint8Array(h.count); let any = false; for (let i = 0; i < h.count; i++) { out[i] = Math.round(h.getZ(i) * 3); if (out[i]) any = true; }
  return any ? out : null;
}

// each leg's weights, from its shape alone: the thigh to the shin across the knee, the shin to the foot across the ankle; and
// where its foot is (ragdoll.js footAxes)
export function legWeights(r, geo, SI, SW) {
  const part = partsIn(geo); if (!part) return false;
  const P = geo.attributes.position, n = P.count, D = r.defs, kH = r.height / 1.68, ix = (nm) => D.findIndex(d => d.name === nm), v = new THREE.Vector3();
  r.footAxes = {}; r.footPose = {}; r.footBone = {};
  for (const [S, lb] of [['L', LEG_L], ['R', LEG_R]]) {
    const u = ix('uLeg' + S), l = ix('lLeg' + S), name = 'lLeg' + S, J = D[l].a, dir = D[l].dir.clone().add(D[u].dir).normalize(), rr = 0.085 * kH;
    let minY = Infinity; for (let i = 0; i < n; i++) if (part[i] === lb) minY = Math.min(minY, P.getY(i)); if (!isFinite(minY)) continue;
    const ankY = minY + (r.ankleH || 0.075) * kH; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, heel = 1e9, toe = -1e9;
    for (let i = 0; i < n; i++) { if (part[i] !== lb) continue; const y = P.getY(i), x = P.getX(i), z = P.getZ(i);
      if (y > ankY + 0.03 * kH && y < ankY + 0.075 * kH) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      if (y < minY + 0.045 * kH) { heel = Math.min(heel, z); toe = Math.max(toe, z); } }
    if (x1 < x0) continue; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, fb = D.length + r.extraBones.length;
    for (let i = 0; i < n; i++) { if (part[i] !== lb) continue; v.fromBufferAttribute(P, i);
      // (out in front of the shin, the instep and the shoe's tongue are the foot's as high as they go)
      const y = v.y - 0.6 * Math.max(0, v.z - cz - 0.03 * kH), f = 1 - sstep(ankY - 0.02 * kH, ankY + 0.045 * kH, y), t = sstep(-rr, rr, v.sub(J).dot(dir)), o = i * 4;
      const e = [[fb, f], [l, (1 - f) * t], [u, (1 - f) * (1 - t)]].filter(q => q[1] > 1e-3).sort((a, b) => b[1] - a[1]); let s = 0; for (const q of e) s += q[1];
      for (let j = 0; j < 4; j++) { SI[o + j] = e[j] ? e[j][0] : 0; SW[o + j] = e[j] ? e[j][1] / s : 0; } }
    r.footBone[name] = fb; r.extraBones.push({ kind: 'foot', name });
    r.footAxes[name] = { ankle: new THREE.Vector3(cx, ankY, cz), sole: minY, heel, toe, ball: heel + (toe - heel) * 0.72 };
    r.footPose[name] = { q: new THREE.Quaternion() };
  }
  return true;
}

// a pair of shorts: the cloth goes with the thigh, giving a little at the back of the knee so a bent calf doesn't come through it
export function shortsWeights(r, geo, SI, SW) {
  const part = partsIn(geo); if (!part || !part.includes(CLOTH)) return false;      // (trousers: each leg is one closed piece, nothing to do)
  const P = geo.attributes.position, n = P.count, D = r.defs, kH = r.height / 1.68, ix = (nm) => D.findIndex(d => d.name === nm), v = new THREE.Vector3(), rr = 0.085 * kH;
  const L = { L: [ix('uLegL'), ix('lLegL')], R: [ix('uLegR'), ix('lLegR')] }, feet = new Map(Object.entries(r.footBone || {}).map(([nm, b]) => [b, nm.slice(-1)]));
  const pel = ix('pelvis'), hipTop = D[L.L[0]].a.y + 0.1 * kH;
  for (let i = 0; i < n; i++) { if (part[i] !== CLOTH && !(part[i] === 0 && P.getY(i) < hipTop && P.getY(i) > 0.3 * r.height)) continue; const o = i * 4, acc = new Map(), tot = { L: 0, R: 0 };
    for (let j = 0; j < 4; j++) { const b = SI[o + j], w = SW[o + j]; if (!(w > 0)) continue; const s = b === L.L[0] || b === L.L[1] ? 'L' : b === L.R[0] || b === L.R[1] ? 'R' : feet.get(b); if (s) tot[s] += w; else acc.set(b, (acc.get(b) || 0) + w); }
    // (the outside of the hip: with the hips under the shirt, going over to the thigh a hand lower down. A leg stood out to the
    //  side in the scan turns in under the body, and the top of the shorts' side went up and out past the shirt's edge)
    v.fromBufferAttribute(P, i); const hip = D[L[v.x > 0 ? 'L' : 'R'][0]].a, sd = sstep(0.6 * Math.abs(hip.x), 1.5 * Math.abs(hip.x), Math.abs(v.x)), keep = 1 - 0.55 * sd * sstep(hip.y - 0.26 * kH, hip.y + 0.03 * kH, v.y);
    if (keep < 1 && pel >= 0) for (const S of ['L', 'R']) { if (!(tot[S] > 0)) continue; acc.set(pel, (acc.get(pel) || 0) + tot[S] * (1 - keep)); tot[S] *= keep; }
    for (const S of ['L', 'R']) { if (!(tot[S] > 0)) continue; const [u, l] = L[S], d = D[l].dir.clone().add(D[u].dir).normalize(), t = 0.5 * sstep(-0.6 * rr, rr, v.fromBufferAttribute(P, i).sub(D[l].a).dot(d));
      acc.set(u, tot[S] * (1 - t)); if (t > 1e-3) acc.set(l, tot[S] * t); }
    const e = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const q of e) s += q[1]; for (let j = 0; j < 4; j++) { SI[o + j] = e[j] ? e[j][0] : 0; SW[o + j] = e[j] ? e[j][1] / s : 0; } }
  return true;
}

// LEGS NEVER SHOW THROUGH THE CLOTHES: each point of a leg that's up inside the clothes, standing, is marked (aUnder: 0 well below
// the hem, 1 from just under it). The person's material draws those a hand's width further from your eye (the same place on
// the screen, only behind the cloth: ragdoll.js), so however the cloth hangs mid-step a knee or a thigh can't come through it.
// (Shorts go with the thigh, so only a little, and only what's well inside: pushed as far as a dress's, the knee went behind
// the shorts' own turned-in hem)
// (_HEADW's fourth number: how bare a leg's skin is there, where a slit in the dress shows it)
// (and a bare ankle in a slit is drawn a little nearer, so the edge of the dress swinging by it doesn't lie across it as a strip)
export const UNDER = 0.1, OVER = 0.05;
export function underMarks(r, geo) {
  const part = partsIn(geo); if (!part) return false;
  const P = geo.attributes.position, n = P.count, kH = r.height / 1.68, cell = 0.02 * kH, near = 3, low = new Map(), key = (a, b) => (a + 512) * 1024 + b + 512;
  for (let i = 0; i < n; i++) { if (part[i] !== CLOTH) continue; const y = P.getY(i); if (y > 0.62 * r.height) continue; const k = key(Math.round(P.getX(i) / cell), Math.round(P.getZ(i) / cell)), o = low.get(k); if (o === undefined || y < o) low.set(k, y); }
  const A = new Uint8Array(n * 4), bare = geo.attributes._bare ? geo.attributes._bare.array : null;      // (bare: how much of the way round here a slit shows: that skin's in plain sight, and stays where it is)
  for (let i = 0; i < n; i++) { if (part[i] !== LEG_L && part[i] !== LEG_R) continue; if (bare && bare[i]) A[i * 4 + 1] = Math.round(bare[i] * (1 - sstep(0.13 * kH, 0.24 * kH, P.getY(i)))); const a = Math.round(P.getX(i) / cell), b = Math.round(P.getZ(i) / cell);
    // (the hem over this point: the lowest cloth close round it, looking a little further out if there's none close by)
    let lo = Infinity; for (let R = near; R <= 9 && lo === Infinity; R += 3) for (let u = -R; u <= R; u++) for (let w = -R; w <= R; w++) { const q = low.get(key(a + u, b + w)); if (q !== undefined && q < lo) lo = q; }
    if (lo === Infinity) continue; A[i * 4] = Math.round(r.skirt ? 255 * (bare ? 1 - bare[i] / 255 : 1) * sstep(lo - 0.08 * kH, lo - 0.03 * kH, P.getY(i)) : 100 * sstep(lo + 0.002 * kH, lo + 0.03 * kH, P.getY(i))); }
  geo.setAttribute('aUnder', new THREE.BufferAttribute(A, 4, true));
  return true;
}

// A NECK INSIDE A COLLAR (modelBody.neckIn: { u: where the head's half of the picture starts, y: the top of the collar, d: how far }): the head's own neck
// goes on down inside the shirt, only a few millimetres in, and here and there a corner of it came out through the cloth. Drawn that much further from you
// wherever it's down by the collar (the same trick as the legs above), it's the cloth that shows, whichever way the head turns.
export function neckMarks(r, geo) {
  const N = r.neckIn, uv = geo.attributes.uv; if (!N || !uv) return; const P = geo.attributes.position, n = P.count, A = geo.attributes.aUnder ? geo.attributes.aUnder.array : new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) if (uv.getX(i) > N.u) { const k = 1 - sstep(N.y, N.y + 0.03, P.getY(i)); if (k > 0) A[i * 4] = Math.max(A[i * 4], Math.round(255 * k * N.d / UNDER)); }
  if (!geo.attributes.aUnder) geo.setAttribute('aUnder', new THREE.BufferAttribute(A, 4, true));
}
// THE PLAIN LINING AT THE HIPS (modelBody.liningIn: { uv: its one colour's place on the picture, y: from here up, r: no further out than this }), which closes
// a dress off under a jacket: three of its points had been put out at the jacket's edge, not the dress's, and stood out past her waist as flat pink triangles
export function tuckLining(r, geo) {
  const K = r.liningIn, uv = geo.attributes.uv; if (!K || !uv) return; const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { if (P.getY(i) < K.y || Math.abs(uv.getX(i) - K.uv[0]) > 0.001 || Math.abs(uv.getY(i) - K.uv[1]) > 0.001) continue; const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z); if (d > K.r) { P.setX(i, x * K.r / d); P.setZ(i, z * K.r / d); } }
  P.needsUpdate = true;
}
// CREASES IRONED OUT (modelBody.iron: [[x, y, z, how far round], ...], metres on the model, stood as it was scanned): where the scan's front and back of a shirt met
// in a jagged step, not a seam, the cloth there is eased flat between what's round it. Open edges (a collar, a cuff) stay where they are
export function ironOut(r, geo) {
  const L = r.iron, ix = geo.index; if (!L || !ix) return; const P = geo.attributes.position, N = geo.attributes.normal, I = ix.array, v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), f = new THREE.Vector3();
  for (const [x, y, z, R] of L) {
    // (the points in reach, those in the same place taken as one)
    const at = new Map(), of = new Map(), Q = []; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const d = Math.hypot(v.x - x, v.y - y, v.z - z); if (d > R * 1.3) continue; const k = Math.round(v.x * 4000) + '_' + Math.round(v.y * 4000) + '_' + Math.round(v.z * 4000); let q = at.get(k); if (q === undefined) { at.set(k, q = Q.length); Q.push({ p: v.clone(), t: new THREE.Vector3(), n: new THREE.Vector3(), w: 1 - sstep(0.55 * R, R, d), nb: new Map(), is: [] }); } Q[q].is.push(i); of.set(i, q); }
    const T = []; for (let t = 0; t < I.length; t += 3) { const q = of.get(I[t]), s = of.get(I[t + 1]), u = of.get(I[t + 2]); if (q === undefined || s === undefined || u === undefined || q === s || s === u || u === q) continue; T.push([q, s, u]); for (const [g, h] of [[q, s], [s, u], [u, q]]) { Q[g].nb.set(h, (Q[g].nb.get(h) || 0) + 1); Q[h].nb.set(g, (Q[h].nb.get(g) || 0) + 1); } }
    for (const q of Q) for (const c of q.nb.values()) if (c === 1) { q.w = 0; break; }
    for (let s = 0; s < 24; s++) { for (const q of Q) { if (!(q.w > 0)) continue; q.t.set(0, 0, 0); for (const h of q.nb.keys()) q.t.add(Q[h].p); q.t.divideScalar(q.nb.size); } for (const q of Q) if (q.w > 0) q.p.lerp(q.t, 0.6 * q.w); }
    for (const [q, s, u] of T) { f.crossVectors(a.subVectors(Q[s].p, Q[q].p), b.subVectors(Q[u].p, Q[q].p)); Q[q].n.add(f); Q[s].n.add(f); Q[u].n.add(f); }
    for (const q of Q) { if (!(q.w > 0)) continue; q.n.normalize(); for (const i of q.is) { P.setXYZ(i, q.p.x, q.p.y, q.p.z); if (N) { v.fromBufferAttribute(N, i).lerp(q.n, q.w).normalize(); N.setXYZ(i, v.x, v.y, v.z); } } }
  }
  P.needsUpdate = true; if (N) N.needsUpdate = true;
}
