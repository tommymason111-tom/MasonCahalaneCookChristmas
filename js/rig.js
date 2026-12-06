// THE FINE RIG: the bones between the physics parts (docs/rig.md).
//
// A person is moved by 11 physics parts (ragdoll.js) plus the hands, fingers, feet and a long dress's panel. Skinned to
// those alone, a joint is two solid pieces whose shared skin is pulled between them: an elbow bent hard pinches flat, a
// wrist turned over twists to a thin "sweet wrapper", a shoulder raised drags the chest up with it, the seams show.
// This file cuts each person into their body parts and puts them back together through more bones: rings of bones round
// the joints, each turned part of the way between the two parts it joins (so the skin rounds the bend instead of folding),
// twist bones down each arm and leg (a turn of the hand spreads up the forearm; a turn of the arm down the upper arm), the
// collarbones, a spine of five, a neck of three, the jaw, cheeks, the breath in the chest, the belly, kneecaps and the toes.
//
// None of these bones is animated on its own: each frame they're worked out from the parts (and the hands and feet) as
// they are, so everything that drives the parts (the walk, the ragdoll, sitting, grips) drives them too. The skin's
// weights are refined once when the person is skinned (refineSkin) and kept with the finished skin (ragdoll.js).
import * as THREE from 'three';

const SLICES = { waist: 5, neck: 3, shoulder: 3, wrist: 2, hip: 3, knee: 3, ankle: 2 };

// ---------------------------------------------------------------- the bones (the same for a person every time)
// Each bone: { name, kind, R (where it is in the bind pose), ... }. Indices below the fine ones are ragdoll.js's own
// bones: the parts (defs order), then its extra bones (hands, dress, feet, fingers) in their order.
export function rigSpec(r) {
  const D = r.defs, nD = D.length, E = r.extraBones || [], h = r.height || 1.7, kH = h / 1.68;
  const di = (nm) => D.findIndex(d => d.name === nm), def = (nm) => D[di(nm)];
  const ei = (kind, nm) => { const j = E.findIndex(e => e.kind === kind && e.name === nm && !e.seg); return j < 0 ? -1 : nD + j; };
  const V = (p) => new THREE.Vector3(p.x, p.y, p.z);
  // (ragdoll.js's finger bones are the index finger's three ("fingers", which the ring and little fingers below follow) and the middle finger's three)
  // (a re-cut hand (segment.js) has the ring and little fingers' own three each as well ("fingers" bones named by .finger) and the thumb's three)
  const names = D.map(d => d.name).concat(E.map(e => (e.finger || { hand: 'hand', foot: 'foot', dress: 'skirt', fingers: 'index', middle: 'middle' }[e.kind] || e.kind) + (e.kind === 'dress' ? '' : e.name.slice(-1)) + (e.kind === 'fingers' || e.kind === 'middle' || e.kind === 'thumb' ? (e.seg || 0) + 1 : '')));
  const rest = D.map(d => V(d.center)).concat(E.map(e => V(r.parts[e.name].def.center)));
  const bones = [], at = (b) => { b.i = nD + E.length + bones.length; bones.push(b); names.push(b.name); rest.push(b.R); return b.i; };
  const axis = (d) => V(d.b).sub(d.a).normalize();
  // a ring of bones round a joint, turned part of the way from P to C: returns the chain [P, ring..., C]
  const fan = (name, P, C, J, n) => { const ch = [P]; for (let k = 1; k <= n; k++) ch.push(at({ name: name + k, kind: 'fan', P, C, t: k / (n + 1), R: V(J) })); ch.push(C); return ch; };
  const twists = (name, B, T, ax, J, extra) => { const ch = [B]; for (let k = 1; k <= 2; k++) ch.push(at({ name: name + k, kind: 'twist', B, T, ax, f: k / 3, R: V(J) })); return ch; };
  const pairs = [], chains = [], helpers = [];
  const pel = di('pelvis'), che = di('chest'), hed = di('head');
  if (pel < 0 || che < 0 || hed < 0) return null;
  const cD = def('chest'), hD = def('head');
  pairs.push({ P: pel, C: che, ch: fan('spine', pel, che, cD.a, SLICES.waist) });
  pairs.push({ P: che, C: hed, ch: fan('neck', che, hed, hD.a, SLICES.neck) });
  // the head: the jaw (opens about a point by the ears) and the cheeks (a smile lifts them)
  const Hh = hD.b.y - hD.a.y, hz = hD.a.z, hr = hD.r;
  // (the jaw hinges in front of the ears, a little below the tip of the nose: from the face as measured, measureFace)
  const F = r.faceRig, jaw = at({ name: 'jaw', kind: 'jaw', B: hed, R: F ? new THREE.Vector3(F.x, F.noseY - 0.012 * kH, F.noseZ - 0.09 * kH) : new THREE.Vector3(0, hD.a.y + 0.42 * Hh, hz - 0.15 * hr) });
  const cheek = (s) => at({ name: 'cheek' + (s > 0 ? 'L' : 'R'), kind: 'cheek', B: hed, R: new THREE.Vector3(s * 0.42 * hr, hD.a.y + 0.47 * Hh, hz + 0.7 * hr) });
  const chL = cheek(1), chR = cheek(-1);
  helpers.push({ bone: jaw, from: [hed], region: F ? 'mouth' : 'none', F }, { bone: chL, from: [hed], region: 'cheek' }, { bone: chR, from: [hed], region: 'cheek' });
  const breath = at({ name: 'breath', kind: 'breath', B: che, R: new THREE.Vector3(0, cD.a.y + 0.62 * (cD.b.y - cD.a.y), (cD.a.z || 0) + 0.25 * (cD.half ? cD.half[2] : 0.1)) });
  helpers.push({ bone: breath, from: [che], region: 'breath' });
  const spine = pairs[0].ch;
  const belly = at({ name: 'belly', kind: 'belly', B: spine[2], R: new THREE.Vector3(0, cD.a.y - 0.02 * kH, (cD.a.z || 0) + 0.12 * kH) });
  helpers.push({ bone: belly, from: [spine[1], spine[2], spine[3]], region: 'belly' });
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1;
    // ---- the arm: collarbone and shoulder ring (chest to the upper arm's swing), upper-arm twist, forearm twist, wrist ring (the elbow bends as the
    //      skinning made it: a ring there measured more stretched than without one)
    const uA = di('uArm' + s), lA = di('lArm' + s), uD = D[uA], lD = D[lA];
    if (uA >= 0 && lA >= 0) {
      const roll = at({ name: 'uArmRoll' + s, kind: 'swing', B: che, T: uA, ax: axis(uD), R: V(uD.a) });
      // (a shrug, rig.pose.clavicleX, turns it about the inner end of the collarbone, by the breastbone)
      const med = new THREE.Vector3(uD.a.x * 0.15, uD.a.y - 0.03 * kH, (cD.a.z || 0) + 0.04 * kH);
      const cl = at({ name: 'clavicle' + s, kind: 'fan', P: che, C: roll, t: 0.12, R: V(uD.a), piv: med });
      const sh = fan('shoulder' + s, cl, roll, uD.a, SLICES.shoulder);
      pairs.push({ P: che, C: uA, ch: [che, ...sh] });
      helpers.push({ bone: cl, from: [che], region: 'clavicle', J: V(uD.a), M: med, rad: 1.7 * uD.r });
      chains.push({ part: uA, ch: [...twists('uArmTwist' + s, roll, uA, axis(uD), uD.a), uA], a: V(uD.a), b: V(uD.b), from: 0.4 });      // (no turn where the shoulder's ring is, then spread down to the elbow)
      const hb = ei('hand', 'lArm' + s), ax = r.handAxes && r.handAxes['lArm' + s];
      const wristP = ax ? V(ax.wrist) : V(lD.b);
      if (hb >= 0) {
        // (turned about the line from the elbow to the wrist: the forearm part reaches on to the fingertips, and a scan's wrist is
        //  rarely on that line, so a turn about it would swing the wrist round in a circle)
        const fax = wristP.clone().sub(lD.a).normalize();
        const fw = twists('forearmTwist' + s, lA, hb, fax, lD.a);
        const wr = at({ name: 'wristRoll' + s, kind: 'twist', B: lA, T: hb, ax: fax, f: 1, R: V(lD.a) });
        chains.push({ part: lA, ch: [...fw, wr], a: V(lD.a), b: wristP, bias: 1.5, from: 0.25 });      // (a forearm turns mostly near the wrist: the elbow end hardly at all)
        pairs.push({ P: lA, C: hb, ch: fan('wrist' + s, wr, hb, wristP, SLICES.wrist) });
      }
    }
    // ---- the leg: hip ring (pelvis to the thigh's swing), thigh twist, knee ring and kneecap, shin twist, ankle ring, toes
    const uL = di('uLeg' + s), lL = di('lLeg' + s), ulD = D[uL], llD = D[lL];
    if (uL >= 0 && lL >= 0) {
      const roll = at({ name: 'thighRoll' + s, kind: 'swing', B: pel, T: uL, ax: axis(ulD), R: V(ulD.a) });
      pairs.push({ P: pel, C: uL, ch: fan('hip' + s, pel, roll, ulD.a, SLICES.hip) });
      chains.push({ part: uL, ch: [...twists('thighTwist' + s, roll, uL, axis(ulD), ulD.a), uL], a: V(ulD.a), b: V(ulD.b), from: 0.4 });
      const kn = fan('knee' + s, uL, lL, llD.a, SLICES.knee);
      pairs.push({ P: uL, C: lL, ch: kn });
      const pa = at({ name: 'patella' + s, kind: 'bulge', B: kn[2], R: V(llD.a), U: uL, L: lL, uAx: axis(ulD), lAx: axis(llD), dir: new THREE.Vector3(0, 0, 1), amt: 0.35 * llD.r });
      helpers.push({ bone: pa, from: [kn[2]], region: 'back', J: V(llD.a), dir: new THREE.Vector3(0, 0, 1), rad: 1.4 * ulD.r });
      const fb = ei('foot', 'lLeg' + s), fa = r.footAxes && r.footAxes['lLeg' + s];
      if (fb >= 0 && fa) {
        const ank = V(fa.ankle);
        const sax = ank.clone().sub(llD.a).normalize();
        const sw = twists('shinTwist' + s, lL, fb, sax, llD.a);
        const ar = at({ name: 'ankleRoll' + s, kind: 'twist', B: lL, T: fb, ax: sax, f: 1, R: V(llD.a) });
        chains.push({ part: lL, ch: [...sw, ar], a: V(llD.a), b: ank, bias: 1.5, from: 0.25 });
        pairs.push({ P: lL, C: fb, ch: fan('ankle' + s, ar, fb, ank, SLICES.ankle) });
        if (!r.rigidFeet) {
          const toes = at({ name: 'toes' + s, kind: 'toes', B: fb, R: new THREE.Vector3(ank.x, fa.sole, fa.ball), sole: fa.sole, ball: fa.ball, toe: fa.toe, other: null, side: s });
          helpers.push({ bone: toes, from: [fb], region: 'toes', ball: fa.ball, toe: fa.toe, sole: fa.sole, x: ank.x });
        }
      }
    }
  }
  const T = bones.filter(b => b.kind === 'toes'); if (T.length === 2) { T[0].other = T[1].i; T[1].other = T[0].i; }
  // STAGE 2, A SKIRT'S HEM: K chains hung round the dress from just under the hips to the hem, each of J+1 points (measureHem,
  // kept with the finished skin). Each point is a bone (skirt<k>_<j>, k round from the front, j down from the top): the top
  // ring rides where the skinning had the dress, the rest are springs that follow it, lag and swing, and are pushed off the legs
  const H = r.hemRing; let hem = null;
  if (H && H.db < nD + E.length) { hem = { ...H, bi: [] }; for (let k = 0; k < H.K; k++) for (let j = 0; j <= H.J; j++) { const m = k * (H.J + 1) + j;
    hem.bi[m] = at({ name: 'skirt' + k + '_' + j, kind: 'cloth', m, R: new THREE.Vector3(H.p[m * 3], H.p[m * 3 + 1], H.p[m * 3 + 2]) }); } }
  const dress = E.findIndex(e => e.kind === 'dress');
  const armBones = new Set(['uArmL', 'lArmL', 'uArmR', 'lArmR'].map(di).filter(i => i >= 0)); E.forEach((e, j) => { if (e.name.startsWith('lArm')) armBones.add(nD + j); });
  return { bones, names, rest, pairs, chains, helpers, armBones, pelvis: pel, nCoarse: nD + E.length, dress: dress < 0 ? -1 : nD + dress, hem, h, kH };
}

// A SKIRT'S HEM RING, measured from the scan (once, kept with the finished skin): round the dress (ragdoll.js's dress panel),
// K chains from just under the hips down to the hem, each point on the outside of the cloth at its height; where the skinning
// carries each point (the weights of the nearest bit of dress); and the legs it's pushed off (capsules a little inside the
// legs' own skin, so the dress never touches them standing still)
const NO_HEM = typeof location !== 'undefined' && /[?&]hem=0/.test(location.search);
export function measureHem(r, geo, SI, SW) {
  const D = r.defs, nD = D.length, E = r.extraBones || [], de = E.findIndex(e => e.kind === 'dress'); if (de < 0 || !r.dressAxes) return null;
  const db = nD + de, P = geo.attributes.position, n = P.count, kH = (r.height || 1.7) / 1.68, pv = r.dressAxes.pivot, K = 12, J = 4;
  const hipY = D.find(d => d.name === 'uLegL').a.y, top = hipY - 0.06 * kH; let lo = 1e9; const cl = [];
  for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < 4; j++) if (SI[i * 4 + j] === db) w += SW[i * 4 + j]; if (w < 0.15 || P.getY(i) > top + 0.02 * kH) continue; cl.push(i); lo = Math.min(lo, P.getY(i)); }
  if (cl.length < 200 || top - lo < 0.15 * kH) return null;
  const ys = [], bot = lo + 0.01 * kH, kneeY = D.find(d => d.name === 'lLegL').a.y;
  // (a ring at the knee itself when the dress reaches well past it: bent, the cloth turns there, not across a chord through the knee)
  if (J === 4 && kneeY > bot + 0.1 * kH && kneeY < top - 0.1 * kH) ys.push(top, (top + kneeY) / 2, kneeY, (kneeY + bot) / 2, bot);
  else for (let j = 0; j <= J; j++) ys.push(top - (top - bot) * j / J);
  const rad = new Float32Array(K * (J + 1)).fill(-1);
  for (const i of cl) { const y = P.getY(i); let j = 0; for (let q = 1; q <= J; q++) if (Math.abs(y - ys[q]) < Math.abs(y - ys[j])) j = q; const step = j < J ? ys[j] - ys[j + 1] : ys[j - 1] - ys[j]; if (Math.abs(y - ys[j]) > 0.35 * step) continue;
    const dx = P.getX(i) - pv.x, dz = P.getZ(i) - pv.z; let th = Math.atan2(dx, dz); if (th < 0) th += 2 * Math.PI; const u = th / (2 * Math.PI) * K, k = Math.round(u) % K; if (Math.abs(u - Math.round(u)) > 0.3) continue;
    const m = k * (J + 1) + j; rad[m] = Math.max(rad[m], Math.hypot(dx, dz)); }
  for (let it = 0; it < 3; it++) for (let k = 0; k < K; k++) for (let j = 0; j <= J; j++) { const m = k * (J + 1) + j; if (rad[m] > 0) continue;
    const nb = [((k + 1) % K) * (J + 1) + j, ((k + K - 1) % K) * (J + 1) + j, j > 0 ? m - 1 : -1, j < J ? m + 1 : -1].filter(q => q >= 0 && rad[q] > 0); if (nb.length) rad[m] = nb.reduce((a, q) => a + rad[q], 0) / nb.length; }
  if ([...rad].some(x => x <= 0)) return null;
  const p = new Float32Array(K * (J + 1) * 3), w = [], near = [], _p = new THREE.Vector3();
  for (let k = 0; k < K; k++) { const th = 2 * Math.PI * k / K; for (let j = 0; j <= J; j++) { const m = k * (J + 1) + j; p[m * 3] = pv.x + Math.sin(th) * rad[m]; p[m * 3 + 1] = ys[j]; p[m * 3 + 2] = pv.z + Math.cos(th) * rad[m];
    let best = -1, bd = Infinity; for (const i of cl) { const d = (P.getX(i) - p[m * 3]) ** 2 + (P.getY(i) - ys[j]) ** 2 + (P.getZ(i) - p[m * 3 + 2]) ** 2; if (d < bd) { bd = d; best = i; } } near.push(best);
    const ws = []; for (let q = 0; q < 4; q++) if (SW[best * 4 + q] > 0.01 && SI[best * 4 + q] < nD + E.length) ws.push(SI[best * 4 + q], SW[best * 4 + q]);
    let tw = 0; for (let q = 1; q < ws.length; q += 2) tw += ws[q]; for (let q = 1; q < ws.length; q += 2) ws[q] /= tw || 1; w.push(ws); } }
  // (the legs: a capsule along each thigh and shin, as thick as the leg but never reaching the dress as it stands)
  const caps = [];
  for (const nm of ['uLegL', 'lLegL', 'uLegR', 'lLegR']) { const ci = D.findIndex(d => d.name === nm); if (ci < 0) continue; const d = D[ci];
    let md = Infinity; for (let m = 0; m < K * (J + 1); m++) { if (m % (J + 1) === 0) continue; _p.set(p[m * 3], p[m * 3 + 1], p[m * 3 + 2]); const ab = d.b.clone().sub(d.a), t = Math.min(1, Math.max(0, _p.clone().sub(d.a).dot(ab) / ab.lengthSq())); md = Math.min(md, _p.distanceTo(d.a.clone().addScaledVector(ab, t))); }
    // (the leg's own skin: how far most of it stands off the leg's line, plus a centimetre, so a knee coming forward meets the
    //  dress before it can poke through it)
    const ds = [], ab = d.b.clone().sub(d.a), L2 = ab.lengthSq();
    for (let i = 0; i < n; i += 3) { if (SI[i * 4] !== ci || SW[i * 4] < 0.6) continue; let wd = 0; for (let q = 0; q < 4; q++) if (SI[i * 4 + q] === db) wd += SW[i * 4 + q]; if (wd > 0.05) continue;
      _p.set(P.getX(i), P.getY(i), P.getZ(i)); const t = _p.clone().sub(d.a).dot(ab) / L2; if (t < 0.1 || t > 0.95) continue; ds.push(_p.distanceTo(d.a.clone().addScaledVector(ab, t))); }
    ds.sort((x, y) => x - y); const own = ds.length > 30 ? ds[Math.floor(ds.length * 0.85)] + 0.01 * kH : 0;
    const rr = Math.min(Math.max(d.r || 0.06 * kH, own), 0.95 * md); if (rr > 0.01 * kH) caps.push({ i: ci, a: [d.a.x, d.a.y, d.a.z], b: [d.b.x, d.b.y, d.b.z], r: rr, own: Math.max(d.r || 0, own) }); }
  // (and where each point goes with the legs alone: the thigh above the knee, the shin below, on its own side. Sitting, the
  //  dress lies along the lap and down over the shins instead of hanging from the waist with the knees through it: hemStep)
  const uL = D.findIndex(d => d.name === 'uLegL'), uR = D.findIndex(d => d.name === 'uLegR'), lL = D.findIndex(d => d.name === 'lLegL'), lR = D.findIndex(d => d.name === 'lLegR'), hx = Math.abs(D[uL].a.x), w2 = [];
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let m = 0; m < K * (J + 1); m++) { const x = p[m * 3], y = p[m * 3 + 1], sL = ss(-1.3 * hx, 1.3 * hx, x), th = ss(kneeY - 0.04 * kH, kneeY + 0.04 * kH, y);
    w2.push([[uL, sL * th], [uR, (1 - sL) * th], [lL, sL * (1 - th)], [lR, (1 - sL) * (1 - th)]].filter(e => e[1] > 1e-3).flat()); }
  // (and the four leg bones' lines as they are, for a tight dress kept off them: hemStep)
  const segs = [uL, lL, uR, lR].map(i => ({ i, a: D[i].a.toArray(), b: D[i].b.toArray() }));
  return { K, J, ys, c: [pv.x, pv.z], p: Array.from(p), w, w2, near, legs: [uL, uR], caps, segs, db };
}

// ---------------------------------------------------------------- the skin's weights onto the fine bones (once, cached)
// Every hand-tuned weight the skinning made is kept as it is and only spread further: a point the skinning shared between
// two parts at a joint (say 70% upper arm, 30% forearm) goes onto the ring bones at that share of the way round the joint;
// a point on one part alone goes down that part's twist bones by how far along the part it is; and the helpers (the
// collarbone, the breath, the belly, the kneecap, the toes, the jaw and cheeks) take a smooth share of
// the points in their patch. Nothing ever has more than 4 bones.
// The face measured from the skin (once, kept with the finished skin): the tip of the nose and the bottom of the chin, on the
// middle line of the head
export function measureFace(r, geo, SI, SW) {
  if (r.faceMarks) { const f = r.faceMarks; return { x: f.x || 0, noseY: f.noseY, noseZ: f.noseZ, chinY: f.chinY }; }      // (measured by hand: family.js modelBody.face)
  const D = r.defs, hi = D.findIndex(d => d.name === 'head'), hD = D[hi], P = geo.attributes.position, n = P.count, kH = (r.height || 1.7) / 1.68, Hh = hD.b.y - hD.a.y;
  let cx = 0, cn = 0; for (let i = 0; i < n; i++) if (SI[i * 4] === hi && SW[i * 4] > 0.8) { cx += P.getX(i); cn++; } if (cn < 50) return null; cx /= cn;
  let nz = -1e9, ny = 0;
  for (let i = 0; i < n; i++) { if (SI[i * 4] !== hi || SW[i * 4] < 0.8 || Math.abs(P.getX(i) - cx) > 0.015 * kH) continue; const y = P.getY(i); if (y < hD.a.y + 0.3 * Hh || y > hD.a.y + 0.75 * Hh) continue; if (P.getZ(i) > nz) { nz = P.getZ(i); ny = y; } }
  if (nz < -1e8) return null;
  let cy = 1e9; for (let i = 0; i < n; i++) { if (Math.abs(P.getX(i) - cx) > 0.015 * kH || P.getY(i) > ny || P.getZ(i) < nz - 0.045 * kH) continue; let w = 0; for (let j = 0; j < 4; j++) if (SI[i * 4 + j] === hi) w += SW[i * 4 + j]; if (w > 0.5 && P.getY(i) < cy) cy = P.getY(i); }
  if (!(cy < ny - 0.03 * kH) || ny - cy > 0.12 * kH) return null;
  return { x: cx, noseY: ny, noseZ: nz, chinY: cy };
}

// THE EYELIDS (the scans have none: their eyes are painted open). Each eye is found on the face, once: the dark of the iris
// and the lashes (the darkest of the skin's picture, either side of the nose, from the nose's height to under the brow, on
// the front of the face), and the lid's colour is the skin just above it. A blink draws the lid down over the eye in the
// skin's own shader (ragdoll.js: uBlink, uEyeL/R, uEyeSz, uLidCol), with a soft lash line at its edge: no extra mesh, so it
// lies exactly on the scanned surface and costs nothing when the eyes are open. family.js modelBody.eyes can set them by hand.
export function measureEyes(r) {
  const m = r.mesh, F = r.faceRig, map = m && m.material && m.material.map, im = map && map.image; if (!m || !F || !im || !m.geometry.attributes.uv) return null;
  const kH = (r.height || 1.7) / 1.68, P = m.geometry.attributes.position, UV = m.geometry.attributes.uv, n = P.count;
  const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N);
  const px = g.getImageData(0, 0, N, N).data, flip = map.flipY, tex = (i) => { let u = UV.getX(i) % 1, w = UV.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; return (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4; };
  const lum = (o) => (0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]) / 255;
  // the front of the face: the vertices within 6 mm of the furthest forward in their 3 mm square
  const y0 = F.noseY + 0.006 * kH, y1 = F.noseY + 0.05 * kH, front = new Map(), key = (x, y) => Math.round(x / 0.003) * 10007 + Math.round(y / 0.003), cand = [];
  for (let i = 0; i < n; i++) { const x = P.getX(i) - F.x, y = P.getY(i), z = P.getZ(i), ax = Math.abs(x); if (y < y0 || y > y1 + 0.02 * kH || ax > 0.058 * kH || z < F.noseZ - 0.07 * kH) continue; const k = key(x, y); if (!(front.get(k) >= z)) front.set(k, z); cand.push(i); }
  // (an eye-shaped window, 18 x 10 mm, slid over the front of the face either side of the nose: where it's darkest on
  //  average is the eye: the iris, the pupil and the lashes. A brow is above it and longer; the nostrils are below the range)
  const C = 0.002, dk = new Map(), ck = (cx, cy) => cx * 100003 + cy; const all = [];
  // (sampled all over each triangle there, not only at its corners: on a coarse scan the iris is painted inside a triangle)
  const ok = new Uint8Array(n); for (const i of cand) { const x = P.getX(i) - F.x, y = P.getY(i); if (P.getZ(i) >= front.get(key(x, y)) - 0.006) ok[i] = 1; }
  const idx = m.geometry.index ? m.geometry.index.array : null, T = idx ? idx.length : n, uvAt = (u, w) => { u %= 1; w %= 1; if (u < 0) u += 1; if (w < 0) w += 1; return (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4; };
  for (let f = 0; f < T; f += 3) { const a = idx ? idx[f] : f, b = idx ? idx[f + 1] : f + 1, c = idx ? idx[f + 2] : f + 2; if (!ok[a] || !ok[b] || !ok[c]) continue;
    const span = Math.max(Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b)), Math.hypot(P.getX(b) - P.getX(c), P.getY(b) - P.getY(c)), Math.hypot(P.getX(c) - P.getX(a), P.getY(c) - P.getY(a))), K = Math.max(1, Math.min(8, Math.ceil(span / 0.0012)));
    for (let p1 = 0; p1 <= K; p1++) for (let p2 = 0; p2 <= K - p1; p2++) { const wa = p1 / K, wb = p2 / K, wc = 1 - wa - wb;
      const x = wa * P.getX(a) + wb * P.getX(b) + wc * P.getX(c) - F.x, y = wa * P.getY(a) + wb * P.getY(b) + wc * P.getY(c), z = wa * P.getZ(a) + wb * P.getZ(b) + wc * P.getZ(c);
      const l = lum(uvAt(wa * UV.getX(a) + wb * UV.getX(b) + wc * UV.getX(c), wa * UV.getY(a) + wb * UV.getY(b) + wc * UV.getY(c))); all.push(l);
      const k = ck(Math.round(x / C), Math.round(y / C)), e = dk.get(k); if (e) { e[0] += l; e[1]++; e[2] += z; } else dk.set(k, [l, 1, z]); } }
  if (all.length < 60) { r.eyeWhy = 'few ' + all.length; return null; }
  all.sort((a, b) => a - b); const med = all[all.length >> 1];
  // (both eyes at once, mirrored about the middle of the face, so a shadow under one eye can't pull it off on its own; then
  //  each settled on its own within 4 mm)
  const win = (gx, gy) => { let sum = 0, num = 0, zs = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++) { const e = dk.get(ck(gx + dx, gy + dy)); if (!e) continue; sum += Math.max(0, 1 - e[0] / e[1] / med); num++; zs += e[2] / e[1]; } return num < 25 ? null : { sc: sum / 45, z: zs / num }; };
  const fx = 0; let best = null;      // (the grid's x is from the middle of the face already)
  const EM = r.eyeMarks || {}, up = EM.up || 0.046, wide = EM.wide || 0.044;      // (family.js modelBody.eyes: how far above the nose and out from the middle to look, where a fringe or a shadow gets in the way)
  for (let cy = Math.round((F.noseY + 0.014 * kH) / C); cy <= Math.round((F.noseY + up * kH) / C); cy++) for (let cx = Math.round(0.018 * kH / C); cx <= Math.round(wide * kH / C); cx++) {
    const a = win(fx + cx, cy), b = win(fx - cx, cy); if (!a || !b) continue; const sc = a.sc + b.sc - Math.abs(a.sc - b.sc) * 0.5; if (!best || sc > best.sc) best = { sc, cx, cy }; }
  if (!best || best.sc < 0.16) { r.eyeWhy = 'pale ' + (best ? best.sc.toFixed(3) : '-'); return null; }
  const eyes = [];
  for (const sd of [1, -1]) { let bb = null; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const gx = fx + sd * best.cx + dx, gy = best.cy + dy, w = win(gx, gy); if (w && (!bb || w.sc > bb.sc)) bb = { sc: w.sc, z: w.z, gx, gy }; }
    eyes.push(new THREE.Vector3(bb.gx * C + F.x, bb.gy * C, bb.z)); }
  const [L, R] = eyes; if (Math.abs(L.y - R.y) > 0.012 * kH) { r.eyeWhy = 'level ' + JSON.stringify([L, R]); return null; }      // (two eyes level)
  // the lid's colour: the skin round the eye (the lighter part of a ring just outside it, not the lashes, a brow or a shadow)
  const sk = EM.szK || [1, 1], sz = new THREE.Vector2(0.0155 * kH * sk[0], 0.0085 * kH * sk[1]), cols = [];      // (szK: an eye bigger than most, family.js)
  for (const E of eyes) for (let i = 0; i < n; i++) { const dx = (P.getX(i) - E.x) / sz.x, dy = (P.getY(i) - E.y) / sz.y, q = dx * dx + dy * dy; if (q < 1.6 || q > 3.2 || Math.abs(P.getZ(i) - E.z) > 0.015 * kH) continue; const o = tex(i); cols.push([lum(o), px[o], px[o + 1], px[o + 2]]); }
  if (cols.length < 6) { r.eyeWhy = 'nocol'; return null; } cols.sort((a, b) => a[0] - b[0]); const top = cols.slice(Math.floor(cols.length * 0.5), Math.floor(cols.length * 0.9)); const c = [0, 0, 0]; for (const t of top) for (let k = 0; k < 3; k++) c[k] += t[k + 1] / top.length;
  return { L, R, col: new THREE.Color().setRGB(c[0] / 255 * 0.96, c[1] / 255 * 0.95, c[2] / 255 * 0.95, THREE.SRGBColorSpace), size: sz };
}
function lidsFor(r) {
  const o = { v: 0, eyes: undefined, tries: 0,
    set(b) { const P = r.paint; if (!P || !P.uBlink) return;
      if (this.eyes === undefined) { if (!(r.mesh && r.mesh.material && r.mesh.material.map && r.mesh.material.map.image) || this.tries++ > 3) { if (this.tries > 3) this.eyes = null; return; }
        const H = r.eyeMarks && r.eyeMarks.L ? r.eyeMarks : null; try { this.eyes = H ? { L: new THREE.Vector3(...H.L), R: new THREE.Vector3(...H.R), col: null, size: new THREE.Vector2(...(H.size || [0.0155, 0.0085])) } : measureEyes(r); } catch (e) { console.warn('eyes', e); this.eyes = null; }
        if (H && this.eyes) { const M = measureEyes(r); this.eyes.col = H.col ? new THREE.Color(H.col) : M ? M.col : new THREE.Color(0xc89a84); }
        if (this.eyes) { P.uEyeL.value.copy(this.eyes.L); P.uEyeR.value.copy(this.eyes.R); P.uEyeSz.value.copy(this.eyes.size); P.uLidCol.value.copy(this.eyes.col); } }
      this.v = b; P.uBlink.value = this.eyes ? Math.max(0, Math.min(1, b)) : 0; } };
  return o;
}

export function refineSkin(r, geo, sk) {
  r.faceRig = null; try { r.faceRig = measureFace(r, geo, sk.skinIndex, sk.skinWeight); } catch (e) { console.warn('face', e); }
  r.hemRing = null; if (!NO_HEM) try { r.hemRing = measureHem(r, geo, sk.skinIndex, sk.skinWeight); } catch (e) { console.warn('hem ring', e); }
  const spec = rigSpec(r); if (!spec) return sk;
  const P = geo.attributes.position, n = P.count, SI = sk.skinIndex.slice(), SW = sk.skinWeight.slice();      // (on copies: a failure leaves the skin as it was)
  const pairOf = new Map(); for (const p of spec.pairs) pairOf.set(p.P * 4096 + p.C, p);
  const chainOf = new Map(); for (const c of spec.chains) { chainOf.set(c.part, c); if (c.ch[0] !== c.part) chainOf.set(c.ch[0], c); }      // (and the shoulder's and hip's own end, the arm's swing: down the twist bones as well, by how far along it is)
  const helpOf = new Map(); for (const hl of spec.helpers) for (const f of hl.from) (helpOf.get(f) || helpOf.set(f, []).get(f)).push(hl);
  const kH = spec.kH, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hD = r.defs.find(d => d.name === 'head'), cD = r.defs.find(d => d.name === 'chest'), Hh = hD.b.y - hD.a.y, hz = hD.a.z;
  const v = new THREE.Vector3(), tmp = new THREE.Vector3();
  const share = (hl) => {      // how much of a point's weight on `from` goes to this helper (0 to 1)
    switch (hl.region) {
      case 'cheek': { const d = tmp.copy(v).sub(spec.rest[hl.bone]).length() / (0.3 * hD.r); return v.z > hz ? 0.7 * Math.max(0, 1 - d * d) : 0; }
      case 'breath': { const y = (v.y - cD.a.y) / (cD.b.y - cD.a.y); return 0.9 * sstep(0.25, 0.45, y) * (1 - sstep(0.8, 0.95, y)) * (1 - sstep(0.55, 0.9, Math.abs(v.x) / (cD.half ? cD.half[0] : 0.17))); }
      case 'belly': { const f = (v.z - (cD.a.z || 0)) / (0.06 * kH); return 0.85 * sstep(0, 1, f) * (1 - sstep(0.5, 0.9, Math.abs(v.x) / (cD.half ? cD.half[0] : 0.17))); }
      case 'clavicle': {      // (the top of the shoulder, along the collarbone from the shoulder in towards the neck, most at the shoulder end)
        const ab = tmp.copy(hl.J).sub(hl.M), u = Math.min(1, Math.max(0, v.clone().sub(hl.M).dot(ab) / ab.lengthSq())), c = hl.M.clone().addScaledVector(ab, u), d = v.distanceTo(c) / hl.rad;
        return (v.y > c.y - 0.35 * hl.rad ? 1 : 0) * 0.9 * (0.35 + 0.65 * u) * Math.max(0, 1 - d * d); }
      case 'mouth': { const F = hl.F, H = F.noseY - F.chinY, low = F.chinY + 0.45 * H, top = F.chinY + 0.62 * H;      // (the chin and the lower lip; nothing from the mouth's line up, so the nose stays put)
        return (1 - sstep(low, top, v.y)) * sstep(F.chinY - 0.04 * kH, F.chinY, v.y) * (1 - sstep(0.045 * kH, 0.075 * kH, Math.abs(v.x - F.x))) * sstep(F.noseZ - 0.1 * kH, F.noseZ - 0.06 * kH, v.z); }
      case 'back': { const d = tmp.copy(v).sub(hl.J), g = d.dot(hl.dir) / hl.rad, far = d.length() / hl.rad; return sstep(0.15, 0.6, g) * Math.max(0, 1 - far * far * 0.25); }
      case 'toes': { if (v.y > hl.sole + 0.06 * kH || Math.abs(v.x - hl.x) > 0.12 * kH) return 0; return sstep(hl.ball, hl.ball + 0.25 * (hl.toe - hl.ball), v.z); }
    }
    return 0;
  };
  const hemV = new Uint8Array(n);
  const acc = new Map();
  const add = (b, w) => { if (w > 1e-5) acc.set(b, (acc.get(b) || 0) + w); };
  // (the dress itself: wholly on the hem's chains (hemSeams below puts it there), the two either side of it round the dress,
  //  the two points either side of it down them; its weights as a body part are worked out too, for where it turns out not to be the dress's)
  const wasDress = spec.wasDress = spec.hem ? new Uint8Array(n) : null;
  if (spec.hem) for (let i = 0; i < n; i++) { const o = i * 4; let wd = 0; for (let j = 0; j < 4; j++) if (SI[o + j] === spec.dress) wd += SW[o + j]; if (wd > 0.01) wasDress[i] = 1; if (wd >= 0.15 && P.getY(i) < spec.hem.ys[0]) hemV[i] = 1; }
  // (A DRESS ROUND THE HIPS, before the rest: the hips', the chest's and the legs' shares each kept to their own height round the
  //  hip joint, so they blend into each other from one point to the next instead of meeting in a seam. The scan's own
  //  skinning had the chest at the side of the hips, the thigh above the hip joint and the hips and the dress halfway down
  //  the thigh, side by side with points that had none: sitting, the thighs turn a quarter round and every seam like that
  //  tore open into spikes. What's taken off goes to the hips (above the joint) or the legs (below it))
  if (spec.hem) { const D = r.defs, ix = (nm) => D.findIndex(d => d.name === nm), uL = ix('uLegL'), uR = ix('uLegR'), lL = ix('lLegL'), lR = ix('lLegR'), ch = ix('chest'), hipY = D[uL].a.y, kneeY = D[lL].a.y, hx = Math.abs(D[uL].a.x), pel = spec.pelvis, db = spec.dress;
    spec.knee = { y: kneeY, sh: new Map([[uL, lL], [uR, lR]]) };
    const legW = spec.legW = (x, y) => { const sL = sstep(-1.3 * hx, 1.3 * hx, x), th = sstep(kneeY - 0.04 * kH, kneeY + 0.04 * kH, y); return [[uL, sL * th], [uR, (1 - sL) * th], [lL, sL * (1 - th)], [lR, (1 - sL) * (1 - th)]].filter(e => e[1] > 1e-3).flat(); };
    const leg = new Set([uL, uR, lL, lR]), am = new Map();
    for (let i = 0; i < n; i++) { const o = i * 4, x = P.getX(i), y = P.getY(i); if (y > hipY + 0.14 * kH || y < kneeY - 0.1 * kH) continue; let arm = false; for (let j = 0; j < 4; j++) if (SW[o + j] > 0.03 && spec.armBones.has(SI[o + j])) arm = true; if (arm) continue;
      const capT = sstep(hipY - 0.16 * kH, hipY - 0.01 * kH, y), capL = 1 - sstep(hipY - 0.01 * kH, hipY + 0.07 * kH, y), capC = sstep(hipY + 0.01 * kH, hipY + 0.13 * kH, y);
      am.clear(); let toPel = 0, toLeg = 0;
      for (let j = 0; j < 4; j++) { const b = SI[o + j], w = SW[o + j]; if (!(w > 0)) continue; let k = w;
        if (b === pel || b === db) { k = w * capT; toLeg += w - k; } else if (leg.has(b)) { k = w * capL; toPel += w - k; } else if (b === ch) { k = w * capC; toPel += w - k; }
        am.set(b, (am.get(b) || 0) + k); }
      if (toPel + toLeg < 1e-4) continue;
      if (toPel) am.set(pel, (am.get(pel) || 0) + toPel);
      if (toLeg) { const lw = legW(x, y); for (let q = 0; q < lw.length; q += 2) am.set(lw[q], (am.get(lw[q]) || 0) + toLeg * lw[q + 1]); }
      const out = [...am].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const e of out) t += e[1];
      for (let j = 0; j < 4; j++) { SI[o + j] = out[j] ? out[j][0] : 0; SW[o + j] = out[j] ? out[j][1] / t : 0; } }
    // (and then the hips' share against the legs' smoothed from point to point over the skin round the hips (a few dozen
    //  passes, each point towards its neighbours; the band's edges held as they are): two points side by side, one mostly
    //  hips and one mostly thigh, had been torn apart by every sitting down. Each point keeps how its legs' share splits
    //  between the two legs, and how its hips' share splits between the hips, the dress and the chest)
    if (geo.index) { const lo = kneeY - 0.02 * kH, hi = hipY + 0.12 * kH, tor = (b) => b === pel || b === db || b === ch;
      const wid = new Int32Array(n), seen = new Map(); let m = 0; for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 4000) + ',' + Math.round(P.getY(i) * 4000) + ',' + Math.round(P.getZ(i) * 4000); let j = seen.get(k); if (j === undefined) { j = m++; seen.set(k, j); } wid[i] = j; }
      const tau = new Float32Array(m), free = new Uint8Array(m), cnt = new Uint16Array(m);
      for (let i = 0; i < n; i++) { const o = i * 4, y = P.getY(i); let t = 0, a = false; for (let j = 0; j < 4; j++) { if (tor(SI[o + j])) t += SW[o + j]; if (SW[o + j] > 0.03 && (spec.armBones.has(SI[o + j]) || SI[o + j] >= r.defs.length && SI[o + j] !== db)) a = true; }
        tau[wid[i]] += t; cnt[wid[i]]++; if (y > lo && y < hi && !a) free[wid[i]] |= 1; else free[wid[i]] |= 2; }
      for (let k = 0; k < m; k++) { tau[k] /= cnt[k] || 1; if (free[k] !== 1) free[k] = 0; }
      const I = geo.index.array, nb = Array.from({ length: m }, () => null);
      for (let f = 0; f < I.length; f += 3) for (let e = 0; e < 3; e++) { const a = wid[I[f + e]], b = wid[I[f + (e + 1) % 3]]; if (a === b || !(free[a] || free[b])) continue; if (free[a]) (nb[a] || (nb[a] = new Set())).add(b); if (free[b]) (nb[b] || (nb[b] = new Set())).add(a); }
      const nbA = nb.map(x => x ? Int32Array.from(x) : null); let t2 = new Float32Array(tau);
      for (let it = 0; it < 40; it++) { for (let k = 0; k < m; k++) { const L = nbA[k]; if (!free[k] || !L) continue; let sm = tau[k]; for (let q = 0; q < L.length; q++) sm += tau[L[q]]; t2[k] = sm / (L.length + 1); } const tt = tau; tau.set(t2); t2 = tt; t2.set(tau); }
      for (let i = 0; i < n; i++) { const o = i * 4; if (!free[wid[i]]) continue; let t = 0, lg = 0; for (let j = 0; j < 4; j++) { if (tor(SI[o + j])) t += SW[o + j]; else lg += SW[o + j]; } const nt = Math.min(1, Math.max(0, tau[wid[i]]));
        if (Math.abs(nt - t) < 1e-3) continue; am.clear();
        for (let j = 0; j < 4; j++) { const b = SI[o + j], w = SW[o + j]; if (!(w > 0)) continue; am.set(b, (am.get(b) || 0) + w * (tor(b) ? nt / t : (1 - nt) / lg)); }
        if (!(t > 1e-4)) am.set(pel, (am.get(pel) || 0) + nt); if (!(lg > 1e-4)) { const lw = legW(P.getX(i), P.getY(i)); for (let q = 0; q < lw.length; q += 2) am.set(lw[q], (am.get(lw[q]) || 0) + (1 - nt) * lw[q + 1]); }
        for (const [b, w] of am) if (!Number.isFinite(w)) am.delete(b);
        const out = [...am].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); let s2 = 0; for (const e of out) s2 += e[1]; if (!(s2 > 0)) continue;
        for (let j = 0; j < 4; j++) { SI[o + j] = out[j] ? out[j][0] : 0; SW[o + j] = out[j] ? out[j][1] / s2 : 0; } } }
    // (the chains' top ring rides where the waist it meets is carried now)
    const H = spec.hem; H.w = H.w.slice(); for (let m = 0; m < H.K * (H.J + 1); m += H.J + 1) { const i = H.near[m], ws = []; let tw = 0; for (let q = 0; q < 4; q++) if (SW[i * 4 + q] > 0.01 && SI[i * 4 + q] < spec.nCoarse) { ws.push(SI[i * 4 + q], SW[i * 4 + q]); tw += SW[i * 4 + q]; } for (let q = 1; q < ws.length; q += 2) ws[q] /= tw || 1; if (ws.length) H.w[m] = ws; }
    r.hemRing.w = H.w; }
  for (let i = 0; i < n; i++) {
    const o = i * 4; let dressy = false;
    for (let j = 0; j < 4; j++) if (SW[o + j] > 0 && SI[o + j] === spec.dress) dressy = true;
    if (dressy && !spec.hem) continue;      // (a dress without its chains: as the skinning made it. With them, the waist goes onto the rings round the hips like the skin beside it)
    // (skin the scan fused between an arm and the hips, an arm held down by the side: left as the skinning made it)
    let arm = 0, hips = 0; for (let j = 0; j < 4; j++) { const b = SI[o + j], w = SW[o + j]; if (w > 0.03 && spec.armBones.has(b)) arm = 1; if (w > 0.03 && b === spec.pelvis) hips = 1; }
    if (arm && hips) continue;      // (a long dress's panel is left as the skinning made it: the dress has its own bone and swing)
    v.set(P.getX(i), P.getY(i), P.getZ(i));
    acc.clear(); for (let j = 0; j < 4; j++) add(SI[o + j], SW[o + j]);
    // 1. a point shared by the two parts at a joint: onto that joint's ring
    const top = [...acc].sort((a, b) => b[1] - a[1]);
    if (top.length >= 2) {
      const [a, wa] = top[0], [b, wb] = top[1], pr = pairOf.get(a * 4096 + b) || pairOf.get(b * 4096 + a);
      // (only near the joint itself: a scan stood with its arms down has skin shared between the chest and the arm far down its
      //  side, where turning it part of the way round the shoulder would only drag it; that stays as the skinning made it)
      if (pr && v.distanceTo(spec.rest[pr.ch[1]]) > 0.11 * spec.h) { /* left as it is */ }
      else if (pr) { const m = wa + wb, t = (a === pr.C ? wa : wb) / m, ch = pr.ch, N = ch.length - 1, u = t * N, k = Math.min(N - 1, Math.floor(u)), fr = u - k;
        acc.delete(a); acc.delete(b); add(ch[k], m * (1 - fr)); add(ch[k + 1], m * fr); }
    }
    // 2. what's left on an arm or leg part alone: down its twist bones by how far along the part it is
    for (const [b, w] of [...acc]) { const c = chainOf.get(b); if (!c) continue;
      const ab = tmp.copy(c.b).sub(c.a), f0 = Math.min(1, Math.max(0, v.clone().sub(c.a).dot(ab) / ab.lengthSq())), f = Math.pow(Math.max(0, (f0 - (c.from || 0)) / (1 - (c.from || 0))), c.bias || 1), N = c.ch.length - 1, u = f * N, k = Math.min(N - 1, Math.floor(u)), fr = u - k;
      acc.delete(b); add(c.ch[k], w * (1 - fr)); add(c.ch[k + 1], w * fr); }
    // 3. the helpers' patches
    for (const [b, w] of [...acc]) { const hs = helpOf.get(b); if (!hs) continue; let left = w;
      for (const hl of hs) { const g = share(hl); if (g > 0) { const m = left * g; left -= m; add(hl.bone, m); } }
      acc.set(b, left); }
    // the four biggest, adding up to 1
    // (a point shared by more than four bones after all that would lose some of its weight: it stays as the skinning made it)
    if ([...acc].filter(e => e[1] > 0.02).length > 4) continue;
    const out = [...acc].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const e of out) s += e[1];
    for (let j = 0; j < 4; j++) { const e = out[j]; SI[o + j] = e ? e[0] : 0; SW[o + j] = e ? e[1] / s : 0; }
  }
  if (spec.hem) try { spec.lum = r.skirtStiff != null && r._lum || null; spec.hipX = Math.abs(r.defs.find(d => d.name === 'uLegL').a.x); const out = hemSeams(geo, SI, SW, hemV, spec); r.hemSeamInfo = spec.hemSeamInfo || null; return out; } catch (e) { console.warn('hem seams', e); for (let i = 0; i < n; i++) if (hemV[i]) chainW(spec.hem, P.getX(i), P.getY(i), P.getZ(i), SI, SW, i * 4); }
  return { skinIndex: SI, skinWeight: SW };
}

// a point of a dress on the hem's chains: the two chains either side of it round the dress, the two points either side of it
// down them (bilinear), written into SI / SW at o
function chainW(H, x, y, z, SI, SW, o) {
  let j0 = 0; while (j0 < H.J - 1 && y < H.ys[j0 + 1]) j0++; const fb = Math.min(1, Math.max(0, (H.ys[j0] - y) / (H.ys[j0] - H.ys[j0 + 1])));
  let th = Math.atan2(x - H.c[0], z - H.c[1]); if (th < 0) th += 2 * Math.PI; const u = th / (2 * Math.PI) * H.K, k0 = Math.floor(u) % H.K, k1 = (k0 + 1) % H.K, fa = u - Math.floor(u);
  const B = (k, j) => H.bi[k * (H.J + 1) + j], ws = [[B(k0, j0), (1 - fa) * (1 - fb)], [B(k1, j0), fa * (1 - fb)], [B(k0, j0 + 1), (1 - fa) * fb], [B(k1, j0 + 1), fa * fb]].sort((p, q) => q[1] - p[1]);
  for (let j = 0; j < 4; j++) { SI[o + j] = ws[j][0]; SW[o + j] = ws[j][1]; }
}

// THE DRESS CUT FROM THE LEGS (once, kept with the finished skin). On a scan the dress and the legs are one surface: where the
// dress hangs against a leg (a slit, the hem over a shoe, the inside of the skirt by the thigh) a dress triangle and a leg
// triangle share their corners. The dress swings on its chains and the leg goes its own way, so the triangles between them
// were pulled into long webs and shards. Here the points below the hem's top ring are told apart (the dress's chains or the
// body), little islands of one inside the other are put with what's round them (a scrap of dress the skinning gave to a
// thigh, a fleck of leg in the dress), and each triangle goes wholly with what most of its corners are: a corner of the other
// kind gets a copy of its own carried that way. The dress's edge then simply lies against the leg, as cloth does.
const INNER = 0.7;
function hemSeams(geo, SI, SW, hemV, spec) {
  const H = spec.hem, P = geo.attributes.position, n = P.count, top = H.ys[0], idx = geo.index;
  if (!idx) { for (let i = 0; i < n; i++) if (hemV[i]) chainW(H, P.getX(i), P.getY(i), P.getZ(i), SI, SW, i * 4); return { skinIndex: SI, skinWeight: SW }; }
  // (copies of one point at a texture seam share a label)
  const wid = new Int32Array(n), seen = new Map(); let m = 0; const q = 4000;
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * q) + ',' + Math.round(P.getY(i) * q) + ',' + Math.round(P.getZ(i) * q); let j = seen.get(k); if (j === undefined) { j = m++; seen.set(k, j); } wid[i] = j; }
  // (the inside of the dress: the sheet a scan has between the legs, well inside the hem's ring, goes with the body as the
  //  skinning made it: on the chains, a point by the middle took whichever chain it happened to face and was torn across)
  const Rat = (x, y, z) => { let j0 = 0; while (j0 < H.J - 1 && y < H.ys[j0 + 1]) j0++; const fb = Math.min(1, Math.max(0, (H.ys[j0] - y) / (H.ys[j0] - H.ys[j0 + 1])));
    let th = Math.atan2(x - H.c[0], z - H.c[1]); if (th < 0) th += 2 * Math.PI; const u = th / (2 * Math.PI) * H.K, k0 = Math.floor(u) % H.K, k1 = (k0 + 1) % H.K, fa = u - Math.floor(u);
    const R = (k, j) => { const o = (k * (H.J + 1) + j) * 3; return Math.hypot(H.p[o] - H.c[0], H.p[o + 2] - H.c[1]); };
    return (1 - fb) * ((1 - fa) * R(k0, j0) + fa * R(k1, j0)) + fb * ((1 - fa) * R(k0, j0 + 1) + fa * R(k1, j0 + 1)); };
  const zone = new Uint8Array(m), lab = new Uint8Array(m); let inner = 0;
  for (let i = 0; i < n; i++) { if (P.getY(i) < top) zone[wid[i]] = 1; if (hemV[i]) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (Math.hypot(x - H.c[0], z - H.c[1]) < Math.min(INNER * Rat(x, y, z), 0.55 * spec.hipX)) { hemV[i] = 0; inner++; } else lab[wid[i]] = 1; } }
  for (let i = 0; i < n; i++) if (P.getY(i) >= top) zone[wid[i]] = 0;
  // (a plain dark dress: which is dress and which is leg by its colour, not by how it was skinned: a patch of the dress lying
  //  against the shin in the scan had gone with the shin, and sitting it sank into the leg and left a hole in the dress)
  if (spec.lum) { const dk = new Float32Array(m), cnt = new Uint8Array(m), ft = /^(foot|ankle\d|toes)/;
    for (let i = 0; i < n; i++) { const w = wid[i]; if (!zone[w]) continue; dk[w] += spec.lum(i) < 0.15 ? 1 : 0; cnt[w]++; }
    for (let i = 0; i < n; i++) { const w = wid[i]; if (!zone[w] || !cnt[w] || ft.test(spec.names[SI[i * 4]] || '')) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (Math.abs(x - H.c[0]) < 0.6 * spec.hipX && Math.hypot(x - H.c[0], z - H.c[1]) < INNER * Rat(x, y, z)) continue;      // (the sheet between the legs stays as it is)
      const d = dk[w] / cnt[w] >= 0.5 ? 1 : 0; if (d !== lab[w]) { lab[w] = d; hemV[i] = d; spec.recol = (spec.recol || 0) + 1; } } }
  const I = idx.array, nT = I.length / 3, nb = Array.from({ length: m }, () => null);
  for (let f = 0; f < nT; f++) for (let e = 0; e < 3; e++) { const a = wid[I[f * 3 + e]], b = wid[I[f * 3 + (e + 1) % 3]]; if (a === b || !zone[a] || !zone[b]) continue; (nb[a] || (nb[a] = new Set())).add(b); (nb[b] || (nb[b] = new Set())).add(a); }
  // (islands: a point with most of its neighbours the other kind goes over, a few rounds)
  let flips = 0;
  for (let it = 0; it < 4; it++) { const nl = lab.slice(); let ch = 0;
    for (let w = 0; w < m; w++) { if (!zone[w] || !nb[w]) continue; let h = 0, t = 0; for (const o of nb[w]) { t++; h += lab[o]; } const f = h / t;
      if (!lab[w] && f >= 0.7) { nl[w] = 1; ch++; } else if (lab[w] && f <= 0.3) { nl[w] = 0; ch++; } }
    lab.set(nl); flips += ch; if (!ch) break; }
  // (what's left of the dress below the chains' top that isn't on them (the sheet between the legs, scraps by the slit), and
  //  the skin round it: its share on the dress's own bone and on the hips goes with the legs, as the chains do sitting, fading
  //  in over a hand's width under their top. Left on the dress's bone it hung straight down from the hips with the lap gone
  //  forward, a curtain to the floor; and the hips' share the smoothing had spread down the skin by the slit pulled that skin,
  //  at the knee, halfway back to the hips: torn into spikes along the thigh)
  if (spec.legW) { const fade = 0.1 * spec.kH, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; spec.thighOf = spec.names.map(nm => /^(uLeg|thigh|hip)[A-Za-z]*([LR])\d?$/.test(nm) ? spec.knee.sh.get(spec.names.indexOf('uLeg' + nm.match(/([LR])\d?$/)[1])) : null);
    for (let i = 0; i < n; i++) { const o = i * 4, y = P.getY(i); if (!zone[wid[i]] || y >= top) continue;      // (on the chains' own points too: a copy of one kept with the body takes these)
      const lam = Math.min(1, (top - y) / fade), l2 = lam * lam * (3 - 2 * lam); let wd = 0; for (let j = 0; j < 4; j++) if (SI[o + j] === spec.dress || SI[o + j] === spec.pelvis) wd += SW[o + j]; wd *= l2;
      // (and the dress below the knee that the skinning hung from a thigh: from the shin on that side instead, or sitting it
      //  stuck out level with the lap, a flap over the shoes)
      const kf = 1 - (spec.wasDress && spec.wasDress[i] ? sstep(spec.knee.y - 0.04 * spec.kH, spec.knee.y + 0.04 * spec.kH, y) : sstep(spec.knee.y - 0.2 * spec.kH, spec.knee.y - 0.14 * spec.kH, y)); let th = 0;      // (a leg's own skin has a thigh's share only round the knee)
      if (kf > 0) for (let j = 0; j < 4; j++) if (SW[o + j] > 0 && spec.thighOf[SI[o + j]] != null) th += SW[o + j];
      if (wd < 1e-3 && th * kf < 1e-3) continue;
      const acc = new Map(); for (let j = 0; j < 4; j++) if (SW[o + j] > 0) { const b = SI[o + j], tb = kf > 0 ? spec.thighOf[b] : null, w = SW[o + j] * (b === spec.dress || b === spec.pelvis ? 1 - l2 : 1);
        if (tb != null) { acc.set(b, (acc.get(b) || 0) + w * (1 - kf)); acc.set(tb, (acc.get(tb) || 0) + w * kf); } else acc.set(b, (acc.get(b) || 0) + w); }
      const lw = spec.legW(P.getX(i), y); for (let q = 0; q < lw.length; q += 2) acc.set(lw[q], (acc.get(lw[q]) || 0) + wd * lw[q + 1]);
      const out = [...acc].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const e of out) t += e[1]; for (let j = 0; j < 4; j++) { SI[o + j] = out[j] ? out[j][0] : 0; SW[o + j] = out[j] ? out[j][1] / t : 0; } } }
  // each point's weights by its label; the chains' for the dress
  const CI = new Uint16Array(n * 4), CW = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) chainW(H, P.getX(i), P.getY(i), P.getZ(i), CI, CW, i * 4);
  const isH = (v) => zone[wid[v]] && lab[wid[v]];
  // each mixed triangle to its majority; the other corners copied
  const dup = new Map(), extra = []; const newI = new Uint32Array(I.length); let split = 0;
  for (let f = 0; f < nT; f++) { const v = [I[f * 3], I[f * 3 + 1], I[f * 3 + 2]];
    if (!v.every(x => zone[wid[x]])) { newI.set(v, f * 3); continue; }
    const hs = v.map(isH), k = hs.filter(Boolean).length;
    if (k === 0 || k === 3) { newI.set(v, f * 3); continue; }
    const own = k >= 2 ? 1 : 0; split++;
    for (let e = 0; e < 3; e++) { let x = v[e]; if ((hs[e] ? 1 : 0) !== own) { const key = x * 2 + own; let d = dup.get(key); if (d === undefined) { d = n + extra.length; extra.push([x, own]); dup.set(key, d); } x = d; } newI[f * 3 + e] = x; } }
  const N2 = n + extra.length, SI2 = new Uint16Array(N2 * 4), SW2 = new Float32Array(N2 * 4);
  const put = (dst, src, hem) => { for (let j = 0; j < 4; j++) { SI2[dst * 4 + j] = hem ? CI[src * 4 + j] : SI[src * 4 + j]; SW2[dst * 4 + j] = hem ? CW[src * 4 + j] : SW[src * 4 + j]; } };
  for (let i = 0; i < n; i++) put(i, i, isH(i));
  extra.forEach(([x, own], j) => put(n + j, x, own === 1));
  if (extra.length) { for (const name of Object.keys(geo.attributes)) { const a = geo.attributes[name], sz = a.itemSize, arr = new a.array.constructor(N2 * sz); arr.set(a.array);
      extra.forEach(([x], j) => { for (let c = 0; c < sz; c++) arr[(n + j) * sz + c] = a.array[x * sz + c]; }); geo.setAttribute(name, new THREE.BufferAttribute(arr, sz, a.normalized)); }
    geo.setIndex(new THREE.BufferAttribute(N2 > 65535 ? newI : new Uint16Array(newI), 1)); }
  spec.hemSeamInfo = { flips, split, copies: extra.length, inner, recol: spec.recol || 0 };
  return { skinIndex: SI2, skinWeight: SW2 };
}

// which body part each bone belongs to (the colour-labelled parts on the rig sheets, and the self-collision check)
export const PART_OF = (nm) => {
  const s = /[LR]\d?$/.test(nm) ? nm.replace(/^.*?([LR])\d?$/, '$1') : '';
  if (/^(head|jaw|cheek)/.test(nm)) return 'head';
  if (/^neck/.test(nm)) return 'neck';
  if (/^(chest|breath|clavicle)/.test(nm)) return 'upper torso';
  if (/^(spine|belly)/.test(nm)) return 'lower torso';
  if (/^(pelvis|hip)/.test(nm)) return 'pelvis';
  if (/^skirt/.test(nm)) return 'skirt panel';
  if (/^(uArm|shoulder)/.test(nm)) return 'upper arm ' + s;
  if (/^(lArm|elbow|forearm|wristRoll)/.test(nm)) return 'forearm ' + s;
  if (/^(hand|wrist\d|meta)/.test(nm)) return 'hand ' + s;
  if (/^thumb/.test(nm)) return 'thumb ' + s;
  if (/^(index|middle|ring|pinky)/.test(nm)) return 'fingers ' + s;
  if (/^(uLeg|thigh)/.test(nm)) return 'thigh ' + s;
  if (/^(lLeg|knee|patella|shin|ankleRoll)/.test(nm)) return 'shin ' + s;
  if (/^(foot|ankle\d)/.test(nm)) return 'foot ' + s;
  if (/^toes/.test(nm)) return 'toes ' + s;
  return 'other';
};

// ---------------------------------------------------------------- each frame
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _X = new THREE.Vector3(1, 0, 0);
export class Rig {
  constructor(r) {
    this.r = r; this.spec = rigSpec(r);
    const s = this.spec, n = s.rest.length;
    this.bones = []; this.pose = {};          // pose[name]: an extra turn (a quaternion) on that fine bone, about its own joint
    this.params = { breath: null, jaw: 0, smile: 0 };      // breath null: breathes on its own (a number 0..1 holds it there)
    this.P = Array.from({ length: n }, () => new THREE.Vector3()); this.Q = Array.from({ length: n }, () => new THREE.Quaternion()); this.S = Array.from({ length: n }, () => new THREE.Vector3(1, 1, 1));
    this.t = Math.random() * 10; this.rate = 0.25 + 0.05 * Math.random();
    this.belly = { o: new THREE.Vector3(), v: new THREE.Vector3(), last: null, lastV: new THREE.Vector3() };
    this.drawnAt = 0;
    this.lids = lidsFor(r);      // (the eyelids: a blink, motion.js; measureEyes)
  }
  // the fine bones, added to the skeleton after ragdoll.js's own (in the bind pose: each where its joint is)
  makeBones(group) { for (const b of this.spec.bones) { const bone = new THREE.Bone(); bone.name = b.name; bone.position.copy(b.R); group.add(bone); this.bones.push(bone); } return this.bones; }
  get names() { return this.spec.names; }
  // where the point x (bind pose) is carried by bone i now
  D(i, x, out) { return out.copy(x).sub(this.spec.rest[i]).multiply(this.S[i]).applyQuaternion(this.Q[i]).add(this.P[i]); }
  update(dt = 1 / 60) {
    const r = this.r, s = this.spec; if (!s || !this.bones.length) return;
    const all = r.bones, nC = s.nCoarse, P = this.P, Q = this.Q, S = this.S;
    for (let i = 0; i < nC; i++) { const b = all[i]; P[i].copy(b.position); Q[i].copy(b.quaternion); S[i].copy(b.scale); }
    this.t += dt; const now = performance.now(), seen = now - this.drawnAt < 600;
    if (s.hem) this.hemStep(dt, seen);
    for (const b of s.bones) {
      const i = b.i, p = P[i], q = Q[i], sc = S[i];
      switch (b.kind) {
        case 'fan': q.copy(Q[b.P]).slerp(Q[b.C], b.t); this.D(b.P, b.R, p); p.lerp(this.D(b.C, b.R, _v), b.t); sc.copy(S[b.P]).lerp(S[b.C], b.t); break;
        case 'swing': { _q.copy(Q[b.B]).invert().multiply(Q[b.T]); twistOf(_q, b.ax, _q2); q.copy(Q[b.B]).multiply(_q.multiply(_q2.invert())); this.D(b.T, b.R, p); sc.copy(S[b.T]); break; }
        case 'twist': { _q.copy(Q[b.B]).invert().multiply(Q[b.T]); const th = twistAngle(_q, b.ax); q.copy(Q[b.B]).multiply(_q2.setFromAxisAngle(b.ax, th * b.f)); this.D(b.B, b.R, p); sc.copy(S[b.B]); break; }
        case 'bulge': { q.copy(Q[b.B]); sc.copy(S[b.B]); this.D(b.B, b.R, p);
          const c = _v.copy(b.uAx).applyQuaternion(Q[b.U]).dot(_v2.copy(b.lAx).applyQuaternion(Q[b.L])), bend = Math.acos(Math.max(-1, Math.min(1, c)));
          p.add(_v.copy(b.dir).applyQuaternion(q).multiplyScalar(b.amt * Math.sin(Math.min(bend, 2.4) * 0.5))); break; }
        case 'breath': { q.copy(Q[b.B]); this.D(b.B, b.R, p); const br = this.params.breath != null ? this.params.breath : 0.5 + 0.5 * Math.sin(this.t * Math.PI * 2 * this.rate);
          sc.copy(S[b.B]).multiply(_v.set(1 + 0.012 * br, 1 + 0.004 * br, 1 + 0.03 * br)); break; }
        case 'belly': { q.copy(Q[b.B]); sc.copy(S[b.B]); this.D(b.B, b.R, p);
          // (a soft spring: the belly lags a little behind a jolt or a landing; only for people being drawn)
          const B = this.belly;
          if (seen && dt > 0 && B.last) { const vel = _v.copy(p).sub(B.last).divideScalar(dt), acc = _v2.copy(vel).sub(B.lastV).divideScalar(dt);
            B.v.addScaledVector(acc.clampLength(0, 40), -dt).addScaledVector(B.o, -260 * dt).multiplyScalar(Math.exp(-14 * dt)); B.o.addScaledVector(B.v, dt).clampLength(0, 0.012 * s.kH); B.lastV.copy(vel); }
          else { B.o.set(0, 0, 0); B.v.set(0, 0, 0); B.lastV.set(0, 0, 0); }
          (B.last || (B.last = new THREE.Vector3())).copy(p); p.add(B.o); break; }
        case 'cloth': { const C = this.cloth, m = b.m; p.set(C.x[m * 3], C.x[m * 3 + 1], C.x[m * 3 + 2]); q.copy(C.q[m]); sc.copy(S[s.hem.db]); break; }
        case 'jaw': q.copy(Q[b.B]).multiply(_q.setFromAxisAngle(_X, 0.3 * (this.params.jaw || 0))); this.D(b.B, b.R, p); sc.copy(S[b.B]); break;
        case 'cheek': { q.copy(Q[b.B]); this.D(b.B, b.R, p); const sm = this.params.smile || 0; sc.copy(S[b.B]).multiplyScalar(1 + 0.1 * sm); p.add(_v.set(0, 0.004 * s.kH * sm, 0).applyQuaternion(q)); break; }
        case 'toes': { q.copy(Q[b.B]); this.D(b.B, b.R, p); sc.copy(S[b.B]);
          // (the toes stay flat on the floor as the heel comes up, on the foot that's down)
          const fwd = _v.set(0, 0, 1).applyQuaternion(q), pitch = Math.asin(Math.max(-1, Math.min(1, -fwd.y)));
          const low = b.other == null || p.y <= P[b.other].y + 0.03 * s.kH;      // (the other foot's toes are worked out the frame before: near enough)
          if (pitch > 0.02 && low) q.multiply(_q.setFromAxisAngle(_X, -Math.min(0.9, pitch))); break; }
      }
      const po = this.pose[b.name];
      if (po && b.piv) { const dm = _v3.copy(b.piv).sub(b.R).multiply(sc).applyQuaternion(q).add(p); q.multiply(po); p.copy(dm).sub(_v.copy(b.piv).sub(b.R).multiply(sc).applyQuaternion(q)); }
      else if (po) q.multiply(po);
      const bone = this.bones[i - nC]; bone.position.copy(p); bone.quaternion.copy(q); bone.scale.copy(sc);
    }
  }
}
// STAGE 2, THE HEM'S SPRINGS (each frame, before the bones): each point of the hem's chains follows where the skinning would
// carry it (its target), lagging and swinging with how the hips move, kept its length from the point above, pushed off the
// legs, and never more than a hand's width from its target. Only for people drawn lately (anyone else's hangs where the
// skinning puts it), and at the rate the person is updated (every other frame far away or off screen: main.js).
Rig.prototype.hemStep = function (dt, seen) {
  const H = this.spec.hem, K = H.K, J1 = H.J + 1, N = K * J1, kH = this.spec.kH;
  let C = this.cloth;
  if (!C) { C = this.cloth = { x: new Float32Array(N * 3), pv: new Float32Array(N * 3), t: new Float32Array(N * 3), q: Array.from({ length: N }, () => new THREE.Quaternion()), live: false, cap: H.caps.map(() => [new THREE.Vector3(), new THREE.Vector3()]), rest: [] };
    C.ring = new Float32Array(N); C.lj = new Float32Array(N); C.pt = new Float32Array(N * 3);
    for (let m = 0; m < N; m++) { const q = ((Math.floor(m / J1) + 1) % K) * J1 + m % J1; C.ring[m] = Math.hypot(H.p[m * 3] - H.p[q * 3], H.p[m * 3 + 1] - H.p[q * 3 + 1], H.p[m * 3 + 2] - H.p[q * 3 + 2]); }
    for (let m = 0; m < N; m++) { const j = m % J1; C.rest[m] = j ? Math.hypot(H.p[m * 3] - H.p[m * 3 - 3], H.p[m * 3 + 1] - H.p[m * 3 - 2], H.p[m * 3 + 2] - H.p[m * 3 - 1]) : 0; } }
  const X = C.x, PV = C.pv, T = C.t, pt = _v3;
  // (where the skinning carries each point: each bone that carries any of them as a matrix, once a frame, then blended)
  if (!C.ub) { C.ub = [...new Set(H.w.concat(H.w2 || []).flatMap(w => w.filter((_, q) => q % 2 === 0)))]; C.M = new Float64Array(C.ub.length * 12); C.slot = new Map(C.ub.map((b, i) => [b, i * 12])); C.wm = H.w.map(w => w.map((v, q) => q % 2 === 0 ? C.slot.get(v) : v)); C.wm2 = H.w2 ? H.w2.map(w => w.map((v, q) => q % 2 === 0 ? C.slot.get(v) : v)) : null;
    if (this.r.skirtStiff != null && H.segs) { const nc = H.segs.length; C.d0 = new Float32Array(N * nc); C.sd = new Float32Array(N); C.seg = H.segs.map(() => [new THREE.Vector3(), new THREE.Vector3()]);
      for (let m = 0; m < N; m++) { const x = H.p[m * 3], y = H.p[m * 3 + 1], z = H.p[m * 3 + 2]; C.sd[m] = Math.min(1, Math.max(0, (Math.abs(x) / Math.abs(this.r.defs[H.legs[0]].a.x) - 0.4) / 0.4));
        H.segs.forEach((c, ci) => { const ax = c.b[0] - c.a[0], ay = c.b[1] - c.a[1], az = c.b[2] - c.a[2], t = Math.min(1, Math.max(0, ((x - c.a[0]) * ax + (y - c.a[1]) * ay + (z - c.a[2]) * az) / (ax * ax + ay * ay + az * az || 1)));
          C.d0[m * nc + ci] = Math.hypot(x - c.a[0] - ax * t, y - c.a[1] - ay * t, z - c.a[2] - az * t); }); } }
    C.sit = new Float32Array(2); C.hx = Math.abs(this.r.defs[H.legs ? H.legs[0] : 0].a.x) || 0.1; C.ld = H.legs ? H.legs.map(i => { const d = this.r.defs[i]; return d.b.clone().sub(d.a).normalize(); }) : null; }
  // (how far each thigh is lifted from the hips: sitting, the dress goes with the legs instead (w2); walking, as it hangs)
  if (C.wm2) for (let s = 0; s < 2; s++) { _v.copy(C.ld[s]).applyQuaternion(this.Q[H.legs[s]]); _v2.set(0, -1, 0).applyQuaternion(this.Q[this.spec.pelvis]); const a = Math.acos(Math.max(-1, Math.min(1, _v.dot(_v2)))), t = Math.min(1, Math.max(0, (a - 0.8) / 0.5)); C.sit[s] = t * t * (3 - 2 * t); }
  const M = C.M, Q = this.Q, S = this.S, P = this.P, R = this.spec.rest;
  H.caps.forEach((c, ci) => { const A = C.cap[ci][0], B = C.cap[ci][1]; this.D(c.i, pt.set(c.a[0], c.a[1], c.a[2]), A); this.D(c.i, pt.set(c.b[0], c.b[1], c.b[2]), B); });
  if (C.seg) H.segs.forEach((c, ci) => { this.D(c.i, pt.set(c.a[0], c.a[1], c.a[2]), C.seg[ci][0]); this.D(c.i, pt.set(c.b[0], c.b[1], c.b[2]), C.seg[ci][1]); });
  for (let u = 0; u < C.ub.length; u++) { const b = C.ub[u], q = Q[b], sc = S[b], o = u * 12, x = q.x, y = q.y, z = q.z, w = q.w;
    const r00 = 1 - 2 * (y * y + z * z), r01 = 2 * (x * y - z * w), r02 = 2 * (x * z + y * w), r10 = 2 * (x * y + z * w), r11 = 1 - 2 * (x * x + z * z), r12 = 2 * (y * z - x * w), r20 = 2 * (x * z - y * w), r21 = 2 * (y * z + x * w), r22 = 1 - 2 * (x * x + y * y);
    M[o] = r00 * sc.x; M[o + 1] = r01 * sc.y; M[o + 2] = r02 * sc.z; M[o + 4] = r10 * sc.x; M[o + 5] = r11 * sc.y; M[o + 6] = r12 * sc.z; M[o + 8] = r20 * sc.x; M[o + 9] = r21 * sc.y; M[o + 10] = r22 * sc.z;
    const rb = R[b]; M[o + 3] = P[b].x - (M[o] * rb.x + M[o + 1] * rb.y + M[o + 2] * rb.z); M[o + 7] = P[b].y - (M[o + 4] * rb.x + M[o + 5] * rb.y + M[o + 6] * rb.z); M[o + 11] = P[b].z - (M[o + 8] * rb.x + M[o + 9] * rb.y + M[o + 10] * rb.z); }
  for (let m = 0; m < N; m++) { const w = C.wm[m], px = H.p[m * 3], py = H.p[m * 3 + 1], pz = H.p[m * 3 + 2]; let tx = 0, ty = 0, tz = 0;
    for (let q = 0; q < w.length; q += 2) { const o = w[q], k = w[q + 1]; tx += k * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 3]); ty += k * (M[o + 4] * px + M[o + 5] * py + M[o + 6] * pz + M[o + 7]); tz += k * (M[o + 8] * px + M[o + 9] * py + M[o + 10] * pz + M[o + 11]); }
    if (C.wm2 && m % J1 && (C.sit[0] > 0 || C.sit[1] > 0)) { const sL = Math.min(1, Math.max(0, (px / C.hx + 1.3) / 2.6)), f = sL * C.sit[0] + (1 - sL) * C.sit[1];
      if (f > 0) { const w2 = C.wm2[m]; let ux = 0, uy = 0, uz = 0; for (let q = 0; q < w2.length; q += 2) { const o = w2[q], k = w2[q + 1]; ux += k * (M[o] * px + M[o + 1] * py + M[o + 2] * pz + M[o + 3]); uy += k * (M[o + 4] * px + M[o + 5] * py + M[o + 6] * pz + M[o + 7]); uz += k * (M[o + 8] * px + M[o + 9] * py + M[o + 10] * pz + M[o + 11]); }
        tx += (ux - tx) * f; ty += (uy - ty) * f; tz += (uz - tz) * f; } }
    // (a tight dress (skirtStiff), sitting: never nearer a leg than it hangs off it standing, and a little more, so a knee or a
    //  calf bent up under it can't come through between the chains. Walking it hangs as before. Only the dress round each leg's own side: between the
    //  legs and behind them it was pushed both ways at once; and a full skirt stands off the legs anyway)
    if (C.d0 && m % J1) { const sd = C.sd[m], fs = C.wm2 ? Math.min(1, 2 * ((Math.min(1, Math.max(0, (px / C.hx + 1.3) / 2.6))) * C.sit[0] + (1 - Math.min(1, Math.max(0, (px / C.hx + 1.3) / 2.6))) * C.sit[1])) : 0;
      if (sd * fs > 0) for (let ci = 0; ci < H.segs.length; ci++) { if ((H.segs[ci].a[0] > 0) !== (px > 0)) continue; const A = C.seg[ci][0], B = C.seg[ci][1], r = (C.d0[m * H.segs.length + ci] + SITOFF * kH) * sd * fs;
        const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, t = Math.min(1, Math.max(0, ((tx - A.x) * ax + (ty - A.y) * ay + (tz - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        const dx = tx - (A.x + ax * t), dy = ty - (A.y + ay * t), dz = tz - (A.z + az * t), d = Math.hypot(dx, dy, dz);
        if (d < r && d > 1e-6) { const k = r / d; tx = A.x + ax * t + dx * k; ty = A.y + ay * t + dy * k; tz = A.z + az * t + dz * k; } } }
    T[m * 3] = tx; T[m * 3 + 1] = ty; T[m * 3 + 2] = tz; }
  const h = Math.min(dt, 1 / 20);
  let snap = !seen || !C.live || !(h > 0);
  if (!snap) for (let m = 0; m < N; m += J1) if (Math.abs(T[m * 3] - X[m * 3]) + Math.abs(T[m * 3 + 2] - X[m * 3 + 2]) > 0.4) { snap = true; break; }      // (a jump: a teleport, sat down from across the room)
  if (snap) { X.set(T); PV.set(T); C.pt.set(T); C.live = seen; }
  else {
    const drag = Math.exp(-2.5 * h), lim = 0.07 * kH, vmax = 1.2 * h, PT = C.pt;
    for (let m = 0; m < N; m++) { const j = m % J1, o = m * 3;
      if (!j) { X[o] = T[o]; X[o + 1] = T[o + 1]; X[o + 2] = T[o + 2]; PV[o] = T[o]; PV[o + 1] = T[o + 1]; PV[o + 2] = T[o + 2]; continue; }
      const f = 1 - Math.exp(-(26 - 3 * j) * h);      // (the pull to where it should hang: firmer high up, looser at the hem)
      for (let c = 0; c < 3; c++) { const x = X[o + c], v = (x - PV[o + c]) * drag; PV[o + c] = x; X[o + c] = x + v + (T[o + c] - x - v) * f; }
      // (and never faster than 1.2 m/s against where it should hang: a sudden turn can't fling it out)
      { const ex = X[o] - PV[o] - (T[o] - PT[o]), ey = X[o + 1] - PV[o + 1] - (T[o + 1] - PT[o + 1]), ez = X[o + 2] - PV[o + 2] - (T[o + 2] - PT[o + 2]), ev = Math.hypot(ex, ey, ez);
        if (ev > vmax) { const k = 1 - vmax / ev; X[o] -= ex * k; X[o + 1] -= ey * k; X[o + 2] -= ez * k; } }
      // (its length from the point above)
      const u = o - 3; let dx = X[o] - X[u], dy = X[o + 1] - X[u + 1], dz = X[o + 2] - X[u + 2]; const L = Math.hypot(dx, dy, dz) || 1, R = C.rest[m];
      if (L > 1.03 * R || L < 0.85 * R) { const k = Math.min(1.03 * R, Math.max(0.85 * R, L)) / L; X[o] = X[u] + dx * k; X[o + 1] = X[u + 1] + dy * k; X[o + 2] = X[u + 2] + dz * k; }
      // (off the legs)
      let room = Infinity;
      for (let ci = 0; ci < H.caps.length; ci++) { const A = C.cap[ci][0], B = C.cap[ci][1], rc = H.caps[ci].r;
        const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, t = Math.min(1, Math.max(0, ((X[o] - A.x) * ax + (X[o + 1] - A.y) * ay + (X[o + 2] - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        // (and never nearer the leg than where it should hang is, up to the leg's own thickness: a dress hanging close to the leg
        //  isn't left behind for the knee or calf to come through it)
        const tt = Math.min(1, Math.max(0, ((T[o] - A.x) * ax + (T[o + 1] - A.y) * ay + (T[o + 2] - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        const dT = Math.hypot(T[o] - (A.x + ax * tt), T[o + 1] - (A.y + ay * tt), T[o + 2] - (A.z + az * tt)), r = Math.max(rc, Math.min(0.98 * dT, H.caps[ci].own || 0));
        room = Math.min(room, dT - (H.caps[ci].own || rc));
        dx = X[o] - (A.x + ax * t); dy = X[o + 1] - (A.y + ay * t); dz = X[o + 2] - (A.z + az * t); const d = Math.hypot(dx, dy, dz);
        if (d < r && d > 1e-6) { const k = r / d; X[o] = A.x + ax * t + dx * k; X[o + 1] = A.y + ay * t + dy * k; X[o + 2] = A.z + az * t + dz * k; } }
      // (never far from where it should hang)
      // (as far as it hangs off the nearest leg's skin: a dress close round the calf or the back of the knee can't be left behind
      //  for the leg to come through it between the chains)
      dx = X[o] - T[o]; dy = X[o + 1] - T[o + 1]; dz = X[o + 2] - T[o + 2]; const e = Math.hypot(dx, dy, dz), lj = lim * j / H.J * Math.min(1, Math.max(0, room / (0.06 * kH)));
      if (e > lj) { const k = lj / e; X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; }
      C.lj[m] = lj;
    }
    // (round the hem: neighbouring chains never spread more than 1.3 times as far apart as they hang at rest, so the cloth
    //  between them can't fan out into a stretched panel; then back within reach of where each should hang. Close round the
    //  legs that reach is nearly nothing, so there it stretches only as the skinning itself does, never more)
    for (let it = 0; it < 3; it++) for (let m = 0; m < N; m++) { const j = m % J1; if (!j) continue; const q = ((Math.floor(m / J1) + 1) % K) * J1 + j, a = m * 3, b = q * 3;
      const dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = Math.hypot(dx, dy, dz), mx = RINGMAX * C.ring[m];
      if (d > mx) { const k = 0.5 * (d - mx) / d; X[a] += dx * k; X[a + 1] += dy * k; X[a + 2] += dz * k; X[b] -= dx * k; X[b + 1] -= dy * k; X[b + 2] -= dz * k; } }
    for (let m = 0; m < N; m++) { if (!(m % J1)) continue; const o = m * 3, dx = X[o] - T[o], dy = X[o + 1] - T[o + 1], dz = X[o + 2] - T[o + 2], e = Math.hypot(dx, dy, dz), lj = C.lj[m];
      if (e > lj) { const k = lj / e; X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; } }
    PT.set(T);
  }
  // each point's turn: the dress's, swung so its rest line down the chain lies along where the chain should hang (the top
  // ring half of the way, so the waist above it turns smoothly into the cloth). The spring's own lag and swing only shift the
  // cloth, never turn it: turned about its chain on the outside, the dress's inside between the legs swung out through it)
  const Qd = this.Q[H.db];
  for (let m = 0; m < N; m++) { const j = m % J1, a = j ? m - 1 : m, b = j ? m : m + 1;
    _v.set(H.p[b * 3] - H.p[a * 3], H.p[b * 3 + 1] - H.p[a * 3 + 1], H.p[b * 3 + 2] - H.p[a * 3 + 2]).applyQuaternion(Qd).normalize();
    _v2.set(T[b * 3] - T[a * 3], T[b * 3 + 1] - T[a * 3 + 1], T[b * 3 + 2] - T[a * 3 + 2]).normalize();
    _q.setFromUnitVectors(_v, _v2); if (!j) _q.slerp(_qI, 0.5); C.q[m].copy(_q).multiply(Qd); }
};
const _qI = new THREE.Quaternion(), RINGMAX = 1.3, SITOFF = 0.015;
// the twist of q about the axis ax (a unit vector), as a quaternion / an angle
function twistOf(q, ax, out) { const d = q.x * ax.x + q.y * ax.y + q.z * ax.z; out.set(ax.x * d, ax.y * d, ax.z * d, q.w); const l = out.length(); return l < 1e-6 ? out.set(0, 0, 0, 1) : out.set(out.x / l, out.y / l, out.z / l, out.w / l); }
function twistAngle(q, ax) { let d = q.x * ax.x + q.y * ax.y + q.z * ax.z, w = q.w; if (w < 0) { d = -d; w = -w; } return 2 * Math.atan2(d, w); }
