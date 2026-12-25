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
import { takeData, keepData } from './piccache.js';
import { picOf } from './famtex.js';
import { letGo } from './letgo.js';
import { partsIn } from './legs.js';      // (legs and clothes marked in the model's own file: legs.js)
import { seatCloth, seatSwing } from './seating.js';      // (sat down, a dress lies on the seat)
import { buildCloth, clothStep, onFloor } from './skirt.js';      // (a long dress rebuilt as cloth, with legs under it: skirt.js)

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
  if (cl.length < 200 || top - lo < (partsIn(geo) ? 0.08 : 0.15) * kH) return null;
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
  return { K, J, ys, c: [pv.x, pv.z], p: Array.from(p), w, w2, near, legs: [uL, uR], caps, segs, db, rim: !r.skirtAll, env: !!partsIn(geo) };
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
  const m = r.mesh, F = r.faceRig, map = m && m.material && m.material.map, im = picOf(map); if (!m || !F || !im || !m.geometry.attributes.uv) return null;
  const kH = (r.height || 1.7) / 1.68, P = m.geometry.attributes.position, UV = m.geometry.attributes.uv, n = P.count;
  const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N);
  const px = g.getImageData(0, 0, N, N).data; letGo(cv); const flip = map.flipY, tex = (i) => { let u = UV.getX(i) % 1, w = UV.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; return (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4; };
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
// THE SHAPE OF EACH EYE'S OPENING (for the lid to follow, not a round patch over the socket): the scan's picture round the
// eye laid out flat, front on, at half a millimetre a pixel; what isn't skin (the whites, the iris, the lashes: darker, or
// greyer, than the skin round it) joined up from the middle; its two corners, the slope between them and how high the
// opening's top and bottom lines curve. And the lid's colour: the skin just above the eye, across it in three (by the nose,
// the middle, the outside), so a lid coming down is the colour of the skin over it, shading smoothly from one end to the other.
// Gives { L, R }: each { c (x, y), hw (half the width), tilt, hu, hl (the top and the bottom line's height over the middle),
// z, cols (three colours) }, in the scan's own frame
const EYE_SHAPE = { pu: 0.7, pl: 0.85 };      // (how pointed the corners are: the lines' heights go as (1 - u^2)^p)
export function eyeShapes(r, E, ov) {
  const m = r.mesh, map = m && m.material && m.material.map, im = picOf(map); if (!m || !im || !m.geometry.attributes.uv || !m.geometry.index) return null;
  const kH = (r.height || 1.7) / 1.68, P = m.geometry.attributes.position, UV = m.geometry.attributes.uv, idx = m.geometry.index.array, flip = map.flipY;
  const NT = 1024, cv = document.createElement('canvas'); cv.width = cv.height = NT; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, NT, NT); const px = g.getImageData(0, 0, NT, NT).data; letGo(cv);
  const S = 0.0005, sx = E.size.x, sy = E.size.y, W = Math.ceil(3.6 * sx / S), H = Math.ceil(3.6 * sy / S), out = {};
  const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (const key of ['L', 'R']) { const e = E[key], col = new Float32Array(W * H * 3), zb = new Float32Array(W * H).fill(-1e9), has = new Uint8Array(W * H);
    // (the picture, front on: the front-most skin at each point)
    for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], c = idx[f + 2], x0 = P.getX(a), x1 = P.getX(b), x2 = P.getX(c), y0 = P.getY(a), y1 = P.getY(b), y2 = P.getY(c);
      const xl = Math.min(x0, x1, x2), xh = Math.max(x0, x1, x2), yl = Math.min(y0, y1, y2), yh = Math.max(y0, y1, y2);
      if (xl > e.x + W * S / 2 || xh < e.x - W * S / 2 || yl > e.y + H * S / 2 || yh < e.y - H * S / 2 || Math.abs(P.getZ(a) - e.z) > 0.03 * kH) continue;
      const d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (d <= 1e-12) continue;      // (facing forwards only)
      const z0 = P.getZ(a), z1 = P.getZ(b), z2 = P.getZ(c);
      for (let py = Math.max(0, Math.floor((yl - e.y) / S + H / 2)); py <= Math.min(H - 1, Math.ceil((yh - e.y) / S + H / 2)); py++) for (let qx = Math.max(0, Math.floor((xl - e.x) / S + W / 2)); qx <= Math.min(W - 1, Math.ceil((xh - e.x) / S + W / 2)); qx++) {
        const X = e.x + (qx - W / 2 + 0.5) * S, Y = e.y + (py - H / 2 + 0.5) * S, wb = ((X - x0) * (y2 - y0) - (x2 - x0) * (Y - y0)) / d, wc = ((x1 - x0) * (Y - y0) - (X - x0) * (y1 - y0)) / d, wa = 1 - wb - wc;
        if (wa < -1e-4 || wb < -1e-4 || wc < -1e-4) continue; const z = wa * z0 + wb * z1 + wc * z2, o = py * W + qx; if (z < zb[o]) continue; zb[o] = z; has[o] = 1;
        let u = wa * UV.getX(a) + wb * UV.getX(b) + wc * UV.getX(c), v = wa * UV.getY(a) + wb * UV.getY(b) + wc * UV.getY(c); u %= 1; v %= 1; if (u < 0) u++; if (v < 0) v++;
        const t = (Math.min(NT - 1, Math.floor((flip ? 1 - v : v) * NT)) * NT + Math.min(NT - 1, Math.floor(u * NT))) * 4; col[o * 3] = px[t] / 255; col[o * 3 + 1] = px[t + 1] / 255; col[o * 3 + 2] = px[t + 2] / 255; } }
    const dx = (qx) => (qx - W / 2 + 0.5) * S, dy = (py) => (py - H / 2 + 0.5) * S, q = (qx, py) => (dx(qx) / sx) ** 2 + (dy(py) / sy) ** 2;
    const L = (o) => 0.3 * col[o * 3] + 0.59 * col[o * 3 + 1] + 0.11 * col[o * 3 + 2], C = (o) => (col[o * 3] - col[o * 3 + 2]) / Math.max(0.05, col[o * 3] + col[o * 3 + 1] + col[o * 3 + 2]);
    // the skin round it: a ring outside the eye, not up into the brow; its lighter, middling half
    const ring = []; for (let py = 0; py < H; py++) for (let qx = 0; qx < W; qx++) { const o = py * W + qx, qq = q(qx, py); if (has[o] && qq > 1.4 && qq < 2.8 && dy(py) < 1.1 * sy) ring.push(o); }
    if (ring.length >= 50) ring.sort((a, b) => L(a) - L(b)); const mid = ring.slice(Math.floor(ring.length * 0.4), Math.floor(ring.length * 0.85)); let rL = 0, rC = 0; for (const o of mid) { rL += L(o); rC += C(o); } rL /= Math.max(1, mid.length); rC /= Math.max(1, mid.length);
    // what isn't skin: darker (the iris, the lashes) or greyer (the whites) than it
    const ey = new Float32Array(W * H); for (let o = 0; o < W * H; o++) if (has[o]) ey[o] = Math.min(1, Math.max(0, (0.8 * rL - L(o)) / (0.3 * rL), (0.55 * rC - C(o)) / (0.35 * Math.max(0.02, rC))));
    // (by hand, family.js modelBody.eyes.shape: { L: { dx, dy, hw, hu, hl, tilt } } in metres from the eye's middle; else measured)
    const fb = { cx: 0, cy: 0, hw: 0.92 * sx, tilt: 0, hu: 0.6 * sy, hl: 0.45 * sy, why: '' };
    const detect = () => { if (ring.length < 50) return { ...fb, why: 'ring' };
      const mk = new Uint8Array(W * H); for (let py = 1; py < H - 1; py++) for (let qx = 1; qx < W - 1; qx++) { if (q(qx, py) > 1.6) continue; let s2 = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s2 += ey[(py + j) * W + qx + i]; if (s2 / 9 > 0.5) mk[py * W + qx] = 1; }
      // (joined up from the middle of the eye)
      const seen = new Uint8Array(W * H), st = []; for (let py = 0; py < H; py++) for (let qx = 0; qx < W; qx++) if (mk[py * W + qx] && q(qx, py) < 0.3) { seen[py * W + qx] = 1; st.push(py * W + qx); }
      while (st.length) { const o = st.pop(), qx = o % W, py = (o - qx) / W; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x2 = qx + i, y2 = py + j; if (x2 < 0 || y2 < 0 || x2 >= W || y2 >= H) continue; const o2 = y2 * W + x2; if (mk[o2] && !seen[o2]) { seen[o2] = 1; st.push(o2); } } }
      if (typeof window !== 'undefined' && window.__eyeDbg) (r.__eyeDbg || (r.__eyeDbg = {}))[key] = { W, H, ey: ey.slice(), seen: seen.slice(), rL, rC };
      const top = new Float32Array(W).fill(NaN), bot = new Float32Array(W).fill(NaN), cnt = new Uint16Array(W);
      // (the top line from the strongly dark only, the lashes along it, not a crease's softer shadow above)
      const top2 = new Float32Array(W).fill(NaN);
      for (let qx = 0; qx < W; qx++) for (let py = 0; py < H; py++) if (seen[py * W + qx]) { cnt[qx]++; const y = dy(py); if (!(top[qx] >= y)) top[qx] = y; if (!(bot[qx] <= y)) bot[qx] = y; if (ey[py * W + qx] > 0.75 && !(top2[qx] >= y)) top2[qx] = y; }
      for (let qx = 0; qx < W; qx++) if (top2[qx] === top2[qx]) top[qx] = top2[qx];
      // the corners: the run of columns through the middle with the opening in them
      let xa = Math.floor(W / 2), xb = xa; if (cnt[xa] < 2) return { ...fb, why: 'middle' };
      while (xa > 0 && cnt[xa - 1] >= 2) xa--; while (xb < W - 1 && cnt[xb + 1] >= 2) xb++;
      // (the iris, the darkest part, sits about the middle of the opening: a side that runs on much further from it than the
      //  other has run on into a shadow or the hair, and is cut back)
      let ix = 0, iw = 0; for (let py = 0; py < H; py++) for (let qx = xa; qx <= xb; qx++) { const o = py * W + qx; if (!seen[o]) continue; const k = Math.max(0, 0.75 * rL - L(o)); ix += k * k * qx; iw += k * k; }
      if (iw > 0) { ix /= iw; const eA = ix - xa, eB = xb - ix, lim = 1.3 * Math.min(eA, eB) + 2; if (eA > lim) xa = Math.ceil(ix - lim); if (eB > lim) xb = Math.floor(ix + lim); }
      const half = (xb - xa + 1) * S / 2;
      if (half < 0.6 * sx) return { ...fb, cx: iw > 0 ? dx(Math.round(ix)) : 0, hw: Math.max(0.72 * sx, half + 0.003 * kH), why: 'narrow ' + (half * 1000).toFixed(1) };      // (only the iris showed: a usual opening round it)
      if (half > 1.25 * sx) return { ...fb, why: 'width ' + (half * 1000).toFixed(1) };
      const endY = (from, dir) => { let s2 = 0, n2 = 0; for (let k = 0; k < 4; k++) { const qx = from + dir * k; if (cnt[qx] >= 2) { s2 += (top[qx] + bot[qx]) / 2; n2++; } } return s2 / Math.max(1, n2); };
      const ya = endY(xa, 1), yb = endY(xb, -1), tilt = Math.max(-0.22, Math.min(0.22, Math.atan2(yb - ya, dx(xb) - dx(xa)))), cxm = (dx(xa) + dx(xb)) / 2, cym = (ya + yb) / 2, hw = Math.min(1.05 * sx, Math.max(0.75 * sx, half + 0.0008 * kH));
      // how high the top and bottom lines curve, over the middle of the line between the corners
      const cs = Math.cos(tilt), sn = Math.sin(tilt), us = [], ls = [];
      for (let qx = xa; qx <= xb; qx++) { if (cnt[qx] < 2) continue; const X = dx(qx) - cxm, u = (X * cs + (0 - 0) * sn) / hw; if (Math.abs(u) > 0.75) continue; const w = 1 - u * u;
        const t = -X * sn + (top[qx] - cym) * cs, b2 = -X * sn + (bot[qx] - cym) * cs; us.push(t / Math.pow(w, EYE_SHAPE.pu)); ls.push(-b2 / Math.pow(w, EYE_SHAPE.pl)); }
      if (us.length < 6) return { ...fb, why: 'lines' };
      us.sort((a, b) => a - b); ls.sort((a, b) => a - b); const pc = (A, f) => A[Math.min(A.length - 1, Math.floor(A.length * f))];
      const hu = Math.min(0.0068 * kH, Math.max(0.0032 * kH, pc(us, 0.65) + 0.0004 * kH)), hl = Math.min(0.0052 * kH, Math.max(0.0022 * kH, pc(ls, 0.7) + 0.0003 * kH));
      return { cx: cxm, cy: cym, hw, tilt, hu, hl, xa, xb, why: 'ok' };
    };
    const hm = ov && ov[key], sh = hm && hm.hw ? { cx: hm.dx || 0, cy: hm.dy || 0, hw: hm.hw * kH, tilt: hm.tilt || 0, hu: hm.hu * kH, hl: hm.hl * kH, why: 'marked' } : detect();
    const { cx: cxm, cy: cym, hw, tilt, hu, hl } = sh, cs = Math.cos(tilt), sn = Math.sin(tilt);
    // the lid's colour: the skin from a millimetre to four and a half above the top line, its lighter middling half, in three across
    const cols = [[], [], []]; for (let py = 0; py < H; py++) for (let qx = 0; qx < W; qx++) { const o = py * W + qx; if (!has[o] || ey[o] > 0.3) continue; const X = dx(qx) - cxm, Y = dy(py) - cym, u = (X * cs + Y * sn) / hw, v = -X * sn + Y * cs; if (Math.abs(u) > 1) continue;
      const tl = hu * Math.pow(Math.max(0, 1 - u * u), EYE_SHAPE.pu); if (v < tl + 0.001 * kH || v > tl + 0.0045 * kH) continue; cols[u < -0.33 ? 0 : u > 0.33 ? 2 : 1].push(o); }
    const avg = (A) => { if (A.length < 8) return null; A.sort((a, b) => L(a) - L(b)); const B = A.slice(Math.floor(A.length * 0.25), Math.floor(A.length * 0.75)); const c = [0, 0, 0]; for (const o of B) for (let k = 0; k < 3; k++) c[k] += col[o * 3 + k] / B.length; return c; };
    let cc = cols.map(avg); const ref = (() => { const c = [0, 0, 0]; for (const o of mid) for (let k = 0; k < 3; k++) c[k] += col[o * 3 + k] / mid.length; return c; })(); cc = cc.map(c => c || cc[1] || ref); if (!mid.length) { out[key] = null; continue; }
    const mean = [0, 1, 2].map(k => (cc[0][k] + cc[1][k] + cc[2][k]) / 3); cc = cc.map(c => c.map((v, k) => v * 0.7 + mean[k] * 0.3));      // (each end drawn a little towards the middle: smooth across)
    // (and no lighter than the skin right round the opening: where the scan's shading darkens the socket (Michael), a lid in
    //  the brow's lighter colour read as a pale almond. The ring just outside the shape, all the way round)
    const rim = []; for (let py = 0; py < H; py++) for (let qx = 0; qx < W; qx++) { const o = py * W + qx; if (!has[o] || ey[o] > 0.3) continue; const X = dx(qx) - cxm, Y = dy(py) - cym, u = (X * cs + Y * sn) / hw, v = -X * sn + Y * cs, rr = Math.hypot(u, v / (v > 0 ? hu : hl)); if (rr > 1.12 && rr < 1.6) rim.push(o); }
    const rc = avg(rim), lum3 = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], rk = rc ? (lum3(cc[0]) + lum3(cc[1]) + lum3(cc[2])) / 3 / Math.max(0.02, lum3(rc)) : 1;
    if (rk > 1.03) { const f = 1.03 / rk; cc = cc.map(c => c.map((v, k) => (v * 0.75 + rc[k] * rk * 0.25) * f)); }
    const zs = []; for (let py = 0; py < H; py++) for (let qx = 0; qx < W; qx++) { const o = py * W + qx; if (has[o] && Math.abs(dx(qx) - cxm) < 0.7 * hw && Math.abs(dy(py) - cym) < hl) zs.push(zb[o]); } zs.sort((a, b) => a - b);
    out[key] = { c: [e.x + cxm, e.y + cym], hw, tilt, hu, hl, z: zs.length ? zs[zs.length >> 1] : e.z, cols: cc.map(c => new THREE.Color().setRGB(c[0] * 0.97, c[1] * 0.96, c[2] * 0.96, THREE.SRGBColorSpace)), why: sh.why, rk }; }
  return out;
}
// (worked out once for each person's picture, then kept: the next house has the same faces, and on the device for next time: piccache.js)
const EYES = new WeakMap(), icy = (v) => (v == null || typeof v !== 'object' ? v : v.isVector3 ? { $3: [v.x, v.y, v.z] } : v.isVector2 ? { $2: [v.x, v.y] } : v.isColor ? { $c: [v.r, v.g, v.b] } : Array.isArray(v) ? v.map(icy) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, icy(x)]))),
  warm = (v) => (v == null || typeof v !== 'object' ? v : v.$3 ? new THREE.Vector3(+v.$3[0], +v.$3[1], +v.$3[2]) : v.$2 ? new THREE.Vector2(+v.$2[0], +v.$2[1]) : v.$c ? new THREE.Color().setRGB(+v.$c[0], +v.$c[1], +v.$c[2], THREE.LinearSRGBColorSpace) : Array.isArray(v) ? v.map(warm) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, warm(x)])));
// (and in hand as plain numbers, once they've been worked out or fetched: somebody let go and brought back (the neighbours, the dream's people) comes with a new picture, and was measured
// all over again in the middle of playing, a fifth of a second each)
const SEEN = new Map();
const eyesOnce = (r, k, f) => { const m = r.mesh.material.map, grp = r.finKey && 'eyes|' + r.finKey.split('|')[1], key = r.finKey && 'eyes|' + r.finKey; let e = EYES.get(m); if (!e) { const was = key && (takeData(key) || SEEN.get(key)); if (was) SEEN.set(key, was); EYES.set(m, e = (was && warm(was)) || {}); }
  if (e[k]) return e[k]; const v = e[k] = f(); if (v && key && e.at && e.shape) { const was = icy(e); SEEN.set(key, was); keepData(key, grp, was); } return v; };
function lidsFor(r) {
  const o = { v: 0, eyes: undefined, tries: 0,
    set(b) { const P = r.paint; if (!P || !P.uBlink) return;
      if (this.eyes === undefined) { if (!(r.mesh && r.mesh.material && r.mesh.material.map && r.mesh.material.map.image) || this.tries++ > 3) { if (this.tries > 3) this.eyes = null; return; }
        const H = r.eyeMarks && r.eyeMarks.L ? r.eyeMarks : null; try { this.eyes = H ? { L: new THREE.Vector3(...H.L), R: new THREE.Vector3(...H.R), col: null, size: new THREE.Vector2(...(H.size || [0.0155, 0.0085])) } : eyesOnce(r, 'at', () => measureEyes(r)); } catch (e) { console.warn('eyes', e); this.eyes = null; }
        if (H && this.eyes) { const M = eyesOnce(r, 'at', () => measureEyes(r)); this.eyes.col = H.col ? new THREE.Color(H.col) : M ? M.col : new THREE.Color(0xc89a84); }
        if (this.eyes) { P.uEyeL.value.copy(this.eyes.L); P.uEyeR.value.copy(this.eyes.R); P.uEyeSz.value.copy(this.eyes.size); P.uLidCol.value.copy(this.eyes.col);
          // (the opening's own shape, and the lid's colours across it: eyeShapes; family.js modelBody.eyes.shape can adjust it)
          let SH = null; try { SH = eyesOnce(r, 'shape', () => eyeShapes(r, this.eyes, r.eyeMarks && r.eyeMarks.shape)); } catch (e) { console.warn('eye shape', e); } this.eyes.shape = SH;
          ['L', 'R'].forEach((k, i) => { const e = this.eyes[k], s = (SH && SH[k]) || { c: [e.x, e.y], hw: 0.92 * this.eyes.size.x, tilt: 0, hu: 0.6 * this.eyes.size.y, hl: 0.45 * this.eyes.size.y, z: e.z, cols: null };
            const A = i ? P.uEyeA1 : P.uEyeA0, B = i ? P.uEyeB1 : P.uEyeB0; A.value.set(s.c[0], s.c[1], s.hw, s.tilt); B.value.set(s.hu, s.hl, s.z, 0);
            for (let j = 0; j < 3; j++) P.uLidCs.value[i * 3 + j].copy(s.cols ? s.cols[j] : this.eyes.col); }); } }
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
      case 'toes': return sstep(hl.ball - 0.1 * (hl.toe - hl.ball), hl.ball + 0.35 * (hl.toe - hl.ball), v.z) * (1 - sstep(0.06 * kH, 0.1 * kH, v.y - hl.sole)) * (1 - sstep(0.12 * kH, 0.17 * kH, Math.abs(v.x - hl.x)));      // (eased out over the top of the toes: cut off at a line, a thick shoe tore there with every step)
    }
    return 0;
  };
  const hemV = new Uint8Array(n), part = partsIn(geo); spec.part = part;      // (the legs and the clothes, where the model's file says which is which: legs.js)
  const acc = new Map();
  const add = (b, w) => { if (w > 1e-5) acc.set(b, (acc.get(b) || 0) + w); };
  // (the dress itself: wholly on the hem's chains (hemSeams below puts it there), the two either side of it round the dress,
  //  the two points either side of it down them; its weights as a body part are worked out too, for where it turns out not to be the dress's)
  const wasDress = spec.wasDress = spec.hem ? new Uint8Array(n) : null;
  if (spec.hem) for (let i = 0; i < n; i++) { const o = i * 4; let wd = 0; for (let j = 0; j < 4; j++) if (SI[o + j] === spec.dress) wd += SW[o + j]; if (wd > 0.01) wasDress[i] = 1; if (wd >= 0.15 && P.getY(i) < spec.hem.ys[0]) hemV[i] = 1; if (part && part[i]) hemV[i] = part[i] === 1 && P.getY(i) < spec.hem.ys[0] ? 1 : 0; }
  // (A DRESS ROUND THE HIPS, before the rest: the hips', the chest's and the legs' shares each kept to their own height round the
  //  hip joint, so they blend into each other from one point to the next instead of meeting in a seam. The scan's own
  //  skinning had the chest at the side of the hips, the thigh above the hip joint and the hips and the dress halfway down
  //  the thigh, side by side with points that had none: sitting, the thighs turn a quarter round and every seam like that
  //  tore open into spikes. What's taken off goes to the hips (above the joint) or the legs (below it))
  if (spec.hem) { const D = r.defs, ix = (nm) => D.findIndex(d => d.name === nm), uL = ix('uLegL'), uR = ix('uLegR'), lL = ix('lLegL'), lR = ix('lLegR'), ch = ix('chest'), hipY = D[uL].a.y, kneeY = D[lL].a.y, hx = Math.abs(D[uL].a.x), pel = spec.pelvis, db = spec.dress;
    spec.knee = { y: kneeY, sh: new Map([[uL, lL], [uR, lR]]) };
    const legW = spec.legW = (x, y) => { const sL = sstep(-1.3 * hx, 1.3 * hx, x), th = sstep(kneeY - 0.04 * kH, kneeY + 0.04 * kH, y); return [[uL, sL * th], [uR, (1 - sL) * th], [lL, sL * (1 - th)], [lR, (1 - sL) * (1 - th)]].filter(e => e[1] > 1e-3).flat(); };
    const leg = new Set([uL, uR, lL, lR]), am = new Map();
    for (let i = 0; i < n; i++) { const o = i * 4, x = P.getX(i), y = P.getY(i); if (y > hipY + 0.14 * kH || y < kneeY - 0.1 * kH || (part && part[i] > 1)) continue; let arm = false; for (let j = 0; j < 4; j++) if (SW[o + j] > 0.03 && spec.armBones.has(SI[o + j])) arm = true; if (arm) continue;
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
        tau[wid[i]] += t; cnt[wid[i]]++; if (y > lo && y < hi && !a && !(part && part[i] > 1)) free[wid[i]] |= 1; else free[wid[i]] |= 2; }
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
  // (each point's weights in acc, at v, spread onto the fine bones: steps 1 to 3 below)
  let softPairs = !!r.inpaintOpt;      // (see fine, step 1)
  const fine = () => {
    // 1. a point shared by the two parts at a joint: onto that joint's ring
    const top = [...acc].sort((a, b) => b[1] - a[1]);
    if (top.length >= 2) {
      const [a, wa] = top[0], [b, wb] = top[1], pr = pairOf.get(a * 4096 + b) || pairOf.get(b * 4096 + a);
      // (only near the joint itself: a scan stood with its arms down has skin shared between the chest and the arm far down its
      //  side, where turning it part of the way round the shoulder would only drag it; that stays as the skinning made it)
      // (softPairs, the legs mended below: faded out from 9% to 13% of the height instead of cut off at 11%, so two points
      //  side by side either side of that line don't go one onto the ring and the other not)
      const dj = pr ? v.distanceTo(spec.rest[pr.ch[1]]) : 0, on = !pr ? 0 : softPairs ? 1 - sstep(0.09 * spec.h, 0.13 * spec.h, dj) : dj > 0.11 * spec.h ? 0 : 1;
      if (on > 0) { const m = wa + wb, t = (a === pr.C ? wa : wb) / m, ch = pr.ch, N = ch.length - 1, u = t * N, k = Math.min(N - 1, Math.floor(u)), fr = u - k;
        acc.set(a, wa * (1 - on)); acc.set(b, wb * (1 - on)); if (on >= 1) { acc.delete(a); acc.delete(b); } add(ch[k], m * on * (1 - fr)); add(ch[k + 1], m * on * fr); }
    }
    // 2. what's left on an arm or leg part alone: down its twist bones by how far along the part it is
    for (const [b, w] of [...acc]) { const c = chainOf.get(b); if (!c) continue;
      const ab = tmp.copy(c.b).sub(c.a), f0 = Math.min(1, Math.max(0, v.clone().sub(c.a).dot(ab) / ab.lengthSq())), f = Math.pow(Math.max(0, (f0 - (c.from || 0)) / (1 - (c.from || 0))), c.bias || 1), N = c.ch.length - 1, u = f * N, k = Math.min(N - 1, Math.floor(u)), fr = u - k;
      acc.delete(b); add(c.ch[k], w * (1 - fr)); add(c.ch[k + 1], w * fr); }
    // 3. the helpers' patches
    for (const [b, w] of [...acc]) { const hs = helpOf.get(b); if (!hs) continue; let left = w;
      for (const hl of hs) { const g = share(hl); if (g > 0) { const m = left * g; left -= m; add(hl.bone, m); } }
      acc.set(b, left); }
  };
  for (let i = 0; i < n; i++) {
    const o = i * 4; let dressy = false;
    for (let j = 0; j < 4; j++) if (SW[o + j] > 0 && SI[o + j] === spec.dress) dressy = true;
    if (dressy && !spec.hem) continue;      // (a dress without its chains: as the skinning made it. With them, the waist goes onto the rings round the hips like the skin beside it)
    // (skin the scan fused between an arm and the hips, an arm held down by the side: left as the skinning made it)
    let arm = 0, hips = 0; for (let j = 0; j < 4; j++) { const b = SI[o + j], w = SW[o + j]; if (w > 0.03 && spec.armBones.has(b)) arm = 1; if (w > 0.03 && b === spec.pelvis) hips = 1; }
    if (arm && hips) continue;      // (a long dress's panel is left as the skinning made it: the dress has its own bone and swing)
    v.set(P.getX(i), P.getY(i), P.getZ(i));
    acc.clear(); for (let j = 0; j < 4; j++) add(SI[o + j], SW[o + j]);
    fine();
    // the four biggest, adding up to 1
    // (a point shared by more than four bones after all that would lose some of its weight: it stays as the skinning made it)
    if ([...acc].filter(e => e[1] > 0.02).length > 4) continue;
    const out = [...acc].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const e of out) s += e[1];
    for (let j = 0; j < 4; j++) { const e = out[j]; SI[o + j] = e ? e[0] : 0; SW[o + j] = e ? e[1] / s : 0; }
  }
  if (spec.hem) try { spec.lum = r.skirtStiff != null && r._lum || null;
    // (the picture's brightness at a point by the geometry's own texture coordinates as they are now (copies made since the
    //  model loaded included): a tight dark dress tells cloth from skin by it)
    spec.lumAt = null; const tx = spec.lum && r._lum.tex, UVn = geo.attributes.uv; if (tx && UVn) { const { px, N, flip } = tx; spec.lumAt = (i) => { if (i >= UVn.count) return 0.5; let u = UVn.getX(i) % 1, w = UVn.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; const o = (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4; return (0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]) / 255; }; }
    spec.rgbAt = null; if (r._webTex && UVn) { const { px, N, flip } = r._webTex; spec.rgbAt = (i) => { let u = UVn.getX(i) % 1, w = UVn.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; const o = (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4; return [px[o], px[o + 1], px[o + 2]]; }; }
    spec.hipX = Math.abs(r.defs.find(d => d.name === 'uLegL').a.x); spec.iso = r.inpaintOpt && +r.inpaintOpt.iso || 0; const out = hemSeams(geo, SI, SW, hemV, spec); r.hemSeamInfo = spec.hemSeamInfo || null;
    // (the legs under a tight dress: underlay below)
    // (a point's weights on the parts (bone, weight, ...) spread onto the fine bones, as every point above: the four biggest)
    const fineOf = (x, y, z, ws) => { v.set(x, y, z); acc.clear(); for (let q = 0; q < ws.length; q += 2) add(ws[q], ws[q + 1]); fine();
      const o = [...acc].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const e of o) t += e[1]; return o.map(e => [e[0], e[1] / t]); };
    r.underlay = null; if (r.underOpt && geo.index) try { r.underlay = underlay(r, geo, out.skinIndex, out.skinWeight, spec, fineOf); } catch (e) { console.warn('underlay', e); r.underlay = null; }
    if (!part) try { r.ankleStrip = ankleStrip(r, geo, out.skinIndex, out.skinWeight, spec); } catch (e) { console.warn('ankle strip', e); }
    // (the legs' weights mended where they disagree with the skin round them: inpaintLegs below)
    r.inpaintInfo = null; if (r.inpaintOpt && !part && geo.index) try { r.inpaintInfo = inpaintLegs(r, geo, out.skinIndex, out.skinWeight, spec, fineOf); } catch (e) { console.warn('inpaint', e); }
    // (a long dress rebuilt as cloth, the scan's own dress and the legs under it cut away: skirt.js. Its own springs take over
    //  from the hem's chains, which go)
    r.cloth = null; if (r.clothOpt && !NO_HEM && geo.index) try { r.cloth = buildCloth(r, geo, out.skinIndex, out.skinWeight, spec, fineOf); if (r.cloth) r.hemRing = null; } catch (e) { console.warn('cloth', e); r.cloth = null; }
    return out; } catch (e) { console.warn('hem seams', e); for (let i = 0; i < n; i++) if (hemV[i]) chainW(spec.hem, P.getX(i), P.getY(i), P.getZ(i), SI, SW, i * 4); }
  return { skinIndex: SI, skinWeight: SW };
}

// THE STRIP BETWEEN THE ANKLES (under a long dress). Some scans join the two shins low down by a little web of skin, and the
// skinning gave each of its points half to one shin and half to the other: striding, the shins part and every such point
// sat halfway between them, the web pulled out up to 15 times its length. Each point goes wholly to its nearer shin, and a
// triangle of the web with corners on both shins (hidden between the ankles, inside the dress) is left out.
function ankleStrip(r, geo, SI, SW, spec) {
  const side = new Map(); spec.names.forEach((nm, b) => { const m = /^(lLeg|uLeg|knee\d|shinTwist\d|ankleRoll|foot)([LR])$/.exec(nm); if (m) side.set(b, m[2]); });
  const twin = new Map(); side.forEach((s2, b) => { const o = spec.names.indexOf(spec.names[b].slice(0, -1) + (s2 === 'L' ? 'R' : 'L')); if (o >= 0) twin.set(b, o); });      // (each bone's own on the other side)
  const sh = { L: spec.names.indexOf('lLegL'), R: spec.names.indexOf('lLegR') }; if (sh.L < 0 || sh.R < 0) return null;
  const dL = r.defs.find(d => d.name === 'lLegL'), dR = r.defs.find(d => d.name === 'lLegR'); if (!dL || !dR) return null;
  const at = (d, y) => { const t = Math.min(1, Math.max(0, (y - d.a.y) / ((d.b.y - d.a.y) || 1e-6))); return [d.a.x + (d.b.x - d.a.x) * t, d.a.z + (d.b.z - d.a.z) * t]; };
  const P = geo.attributes.position, n = P.count, strip = new Uint8Array(n), sd = new Int8Array(n); let moved = 0;
  const yMax = dL.a.y;      // (below the knees)
  for (let i = 0; i < n; i++) { if (P.getY(i) > yMax) continue; const o = i * 4; let mL = 0, mR = 0, tot = 0;
    for (let j = 0; j < 4; j++) { const w = SW[o + j]; if (!(w > 0)) continue; tot += w; const s2 = side.get(SI[o + j]); if (s2 === 'L') mL += w; else if (s2 === 'R') mR += w; }
    if (Math.min(mL, mR) < 0.1 * tot || mL + mR < 0.9 * tot) continue;
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = at(dL, y), b = at(dR, y), keep = (x - a[0]) ** 2 + (z - a[1]) ** 2 <= (x - b[0]) ** 2 + (z - b[1]) ** 2 ? 'L' : 'R';
    const acc = new Map(); for (let j = 0; j < 4; j++) { const w = SW[o + j]; if (!(w > 0)) continue; let bn = SI[o + j]; const s2 = side.get(bn); if (s2 && s2 !== keep) bn = twin.get(bn) ?? sh[keep]; acc.set(bn, (acc.get(bn) || 0) + w); }
    const out = [...acc].sort((p, q) => q[1] - p[1]).slice(0, 4); let t = 0; for (const e of out) t += e[1]; for (let j = 0; j < 4; j++) { SI[o + j] = out[j] ? out[j][0] : 0; SW[o + j] = out[j] ? out[j][1] / t : 0; }
    strip[i] = 1; sd[i] = keep === 'L' ? 1 : -1; moved++; }
  if (moved) for (let i = 0; i < n; i++) if (!sd[i]) { const o = i * 4; let mL = 0, mR = 0; for (let j = 0; j < 4; j++) { const s2 = side.get(SI[o + j]); if (s2 === 'L') mL += SW[o + j]; else if (s2 === 'R') mR += SW[o + j]; } sd[i] = mL > 0.8 ? 1 : mR > 0.8 ? -1 : 0; }
  let cut = 0; if (moved && geo.index) { const I = geo.index.array, keepT = [];
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if ((strip[a] || strip[b] || strip[c]) && (sd[a] * sd[b] < 0 || sd[b] * sd[c] < 0 || sd[a] * sd[c] < 0)) { cut++; continue; } keepT.push(a, b, c); }
    if (cut) geo.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(keepT) : Uint16Array.from(keepT), 1)); }
  return moved ? { moved, cut } : null;
}

// THE LEGS' WEIGHTS MENDED (modelBody.inpaint; once, kept with the finished skin). After the dress is cut from the legs, the
// legs' skin under and round it has been through several rules one after the other (the skinning's own, the dress's share
// handed to the legs, the knee's share by height, the colour test), and side by side two points can come out of different
// ones: wholly on the shin right beside one half on the thigh. Walking and sitting tore every such pair into a shard. After
// Abdrashitov et al. 2023 (robust skin weights by inpainting): each point of the legs, from the hips down to the ankles,
// is judged on its weights as parts (the fine bones folded back onto the thigh, shin, hips and so on). A point is not
// trusted where they differ sharply from its neighbours', where its main part is the wrong one for where it is (the thigh
// well below the knee, the shin well above it) or where it goes mostly with the other leg though it's on this one. The
// trusted points are kept as they are; the others are worked out again as the smoothest blend between them (each the
// average of its neighbours, weighted by nearness, until it settles), then spread onto the fine bones as any other point.
// The dress's own points (on the chains) and the feet take no part, so the slit's and the hem's edges stay apart.
function inpaintLegs(r, geo, SI, SW, spec, fineOf) {
  const P = geo.attributes.position, n = P.count, D = r.defs, kH = spec.kH, nC = spec.nCoarse, I = geo.index.array;
  const ix = (nm) => D.findIndex(d => d.name === nm), uL = ix('uLegL'), uR = ix('uLegR'), lL = ix('lLegL'), lR = ix('lLegR'); if (uL < 0 || uR < 0 || lL < 0 || lR < 0) return null;
  // (each bone folded back onto the parts: a ring at its share of the way between its two, a twist bone onto its limb, a helper onto what it rides)
  const part = new Map(); for (const c of spec.chains) for (const b of c.ch) if (b !== c.part && !part.has(b)) part.set(b, c.part);
  const memo = new Map(), col = (b) => { let o = memo.get(b); if (o !== undefined) return o;
    if (b < nC) o = [[b, 1]]; else { const B = spec.bones[b - nC];
      if (!B || B.kind === 'cloth') o = null; else if (part.has(b)) o = col(part.get(b));
      else if (B.kind === 'fan') { const a = col(B.P), c = col(B.C); o = a && c ? a.map(e => [e[0], e[1] * (1 - B.t)]).concat(c.map(e => [e[0], e[1] * B.t])) : null; }
      else if (B.B != null) o = col(B.B); else o = [[b, 1]]; }
    memo.set(b, o); return o; };
  const feet = new Set(); spec.names.forEach((nm, b) => { if (/^(foot|toes|ankle\d)/.test(nm) || spec.armBones.has(b) || /^(hand|index|middle|ring|pinky|thumb|wrist\d|lArm|uArm|forearm|shoulder|clavicle)/.test(nm)) feet.add(b); });
  const y0 = Math.min(D[lL].b.y, D[lR].b.y) + 0.02 * kH, y1 = spec.hem.ys[0] - (+(r.inpaintOpt.top ?? 0.1)) * kH;      // (from a hand's width under the chains' top, where the dress's and the hips' share has gone to the legs (hemSeams), down to the ankles)
  // the points taking part: below the hips, above the ankles, on the body (not the chains), not the feet or the hands
  const dims = [], dimOf = new Map(), cv = new Map(), wid = new Int32Array(n).fill(-1), keyOf = new Map(), pts = [];
  for (let i = 0; i < n; i++) { const y = P.getY(i); if (y > y1 + 0.03 * kH || y < y0 - 0.03 * kH) continue; const o = i * 4; let ok = true, fixed = y > y1 || y < y0; const c = new Map();
    for (let j = 0; j < 4; j++) { const w = SW[o + j]; if (!(w > 1e-4)) continue; const b = SI[o + j], f = col(b); if (!f) { ok = false; break; } if (feet.has(b)) fixed = true; for (const [cb, cw] of f) c.set(cb, (c.get(cb) || 0) + w * cw); }
    if (!ok) continue;
    const k = Math.round(P.getX(i) * 4000) + ',' + Math.round(y * 4000) + ',' + Math.round(P.getZ(i) * 4000); let q = keyOf.get(k);
    if (q === undefined) { q = pts.length; keyOf.set(k, q); pts.push({ x: P.getX(i), y, z: P.getZ(i), c, fixed, vs: [] }); }
    else if (fixed) pts[q].fixed = true;
    pts[q].vs.push(i); wid[i] = q; for (const b of c.keys()) if (!dimOf.has(b)) { dimOf.set(b, dims.length); dims.push(b); } }
  const m = pts.length, K = dims.length; if (!m) return null;
  // (a point touching the chains' top ring, or where a copy of one of its points stands, is held as it is: that ring was
  //  given the weights of the waist it meets. Lower down the dress was cut from the legs, and the slit's edge is free)
  const yT = spec.hem.ys[0] - 0.04 * kH;
  { const onCh = new Uint8Array(n); for (let i = 0; i < n; i++) if (wid[i] < 0 && P.getY(i) <= y1 + 0.03 * kH && P.getY(i) >= yT) { onCh[i] = 1; const q = keyOf.get(Math.round(P.getX(i) * 4000) + ',' + Math.round(P.getY(i) * 4000) + ',' + Math.round(P.getZ(i) * 4000)); if (q !== undefined) pts[q].fixed = true; }
    for (let f = 0; f < I.length; f += 3) { const a = I[f], b = I[f + 1], c = I[f + 2]; if (onCh[a] || onCh[b] || onCh[c]) for (const x of [a, b, c]) if (wid[x] >= 0) pts[wid[x]].fixed = true; } }
  const C = new Float32Array(m * K); pts.forEach((p, q) => { for (const [b, w] of p.c) C[q * K + dimOf.get(b)] += w; });
  // neighbours over the skin (only between points taking part: the dress's chains and the feet stand apart), nearer counting more
  const nb = Array.from({ length: m }, () => new Map());
  for (let f = 0; f < I.length; f += 3) for (let e = 0; e < 3; e++) { const a = wid[I[f + e]], b = wid[I[f + (e + 1) % 3]]; if (a < 0 || b < 0 || a === b) continue;
    const w = 1 / Math.max(0.002 * kH, Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y, pts[a].z - pts[b].z)); nb[a].set(b, w); nb[b].set(a, w); }
  // trust: like its neighbours, the right part for where it is (along the leg from the knee, + towards the foot), the right leg
  const legs = [{ u: uL, l: lL }, { u: uR, l: lR }].map(L => { const U = D[L.u], Lo = D[L.l]; return { ...L, ui: dimOf.get(L.u), li: dimOf.get(L.l), U, Lo, dir: Lo.dir.clone().add(U.dir).normalize() }; });
  const segD = (p, a, b) => { const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z, t = Math.min(1, Math.max(0, ((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / (abx * abx + aby * aby + abz * abz || 1))); return Math.hypot(p.x - a.x - abx * t, p.y - a.y - aby * t, p.z - a.z - abz * t); };
  // (how sharply they change from a point to its neighbours, per metre: a blend over a knee changes by about 9 a metre at most;
  //  a share changing by a quarter over a centimetre tears open at any bend)
  const G = +(r.inpaintOpt.grad || 15), band = 0.1 * kH, side = 0.03 * kH, bad = new Uint8Array(m); let nA = 0, nB = 0, nS = 0;
  for (let q = 0; q < m; q++) { const p = pts[q]; if (p.fixed || !nb[q].size) continue; let gm = 0;
    for (const [o, w] of nb[q]) { let tv = 0; for (let k = 0; k < K; k++) tv += Math.abs(C[q * K + k] - C[o * K + k]); gm = Math.max(gm, tv / 2 * w); }
    if (gm > G) { bad[q] = 1; nA++; continue; }
    const g = (k) => k === undefined ? 0 : C[q * K + k], dl = legs.map(L => Math.min(segD(p, L.U.a, L.U.b), segD(p, L.Lo.a, L.Lo.b)));
    for (let s = 0; s < 2; s++) { const L = legs[s], th = g(L.ui), sh = g(L.li), a = (p.x - L.Lo.a.x) * L.dir.x + (p.y - L.Lo.a.y) * L.dir.y + (p.z - L.Lo.a.z) * L.dir.z;
      if (th > 0.5 && a > band || sh > 0.5 && a < -band) { bad[q] = 1; nB++; }
      if (th + sh > 0.5 && dl[1 - s] < dl[s] - side) { bad[q] = 1; nS++; } } }
  // (and the ring round each one not trusted: a seam has two sides, and the one beside the wrong point is pulled by it too)
  const grow = +(r.inpaintOpt.grow ?? 1); for (let it = 0; it < grow; it++) { const b2 = bad.slice(); for (let q = 0; q < m; q++) if (bad[q]) for (const o of nb[q].keys()) if (!pts[o].fixed) b2[o] = 1; bad.set(b2); }
  // the untrusted, solved as the smoothest blend of the trusted round them (Gauss-Seidel on the weighted graph Laplacian)
  const U = []; for (let q = 0; q < m; q++) if (bad[q]) U.push(q); if (!U.length) return { bad: 0 };
  // (a patch with no trusted point anywhere round it is left as it was)
  const reach = new Uint8Array(m); { const st = []; for (let q = 0; q < m; q++) if (!bad[q]) { reach[q] = 1; } for (const q of U) for (const o of nb[q].keys()) if (!bad[o]) { reach[q] = 1; st.push(q); break; }
    while (st.length) { const q = st.pop(); for (const o of nb[q].keys()) if (!reach[o]) { reach[o] = 1; st.push(o); } } }
  const tmp = new Float32Array(K); let it = 0, dmax = 1;
  for (; it < 2000 && dmax > 1e-5; it++) { dmax = 0; for (const q of U) { if (!reach[q]) continue; let ws = 0; tmp.fill(0); for (const [o, w] of nb[q]) { ws += w; for (let k = 0; k < K; k++) tmp[k] += w * C[o * K + k]; }
    for (let k = 0; k < K; k++) { const x = tmp[k] / ws, d = Math.abs(x - C[q * K + k]); if (d > dmax) dmax = d; C[q * K + k] = x; } } }
  // back onto the fine bones: every point taking part, trusted or not, the same way (the scan's own fine weights there came
  // from different rules too), the far edge of the hips' ring faded (softPairs)
  let moved = 0; for (let q = 0; q < m; q++) { if (pts[q].fixed || bad[q] && !reach[q]) continue; const p = pts[q], ws = []; for (let k = 0; k < K; k++) if (C[q * K + k] > 1e-3) ws.push(dims[k], C[q * K + k]);
    const fw = fineOf(p.x, p.y, p.z, ws); for (const i of p.vs) { for (let j = 0; j < 4; j++) { SI[i * 4 + j] = fw[j] ? fw[j][0] : 0; SW[i * 4 + j] = fw[j] ? fw[j][1] : 0; } moved++; } }
  return { pts: m, bad: U.length, nA, nB, nS, it, moved };
}

// a point of a dress on the hem's chains: the two chains either side of it round the dress, the two points either side of it
// down them (bilinear), written into SI / SW at o
function chainW(H, x, y, z, SI, SW, o) {
  let j0 = 0; while (j0 < H.J - 1 && y < H.ys[j0 + 1]) j0++; const fb = Math.min(1, Math.max(0, (H.ys[j0] - y) / (H.ys[j0] - H.ys[j0 + 1])));
  let th = Math.atan2(x - H.c[0], z - H.c[1]); if (th < 0) th += 2 * Math.PI; const u = th / (2 * Math.PI) * H.K, k0 = Math.floor(u) % H.K, k1 = (k0 + 1) % H.K, fa = u - Math.floor(u);
  const B = (k, j) => H.bi[k * (H.J + 1) + j], ws = [[B(k0, j0), (1 - fa) * (1 - fb)], [B(k1, j0), fa * (1 - fb)], [B(k0, j0 + 1), (1 - fa) * fb], [B(k1, j0 + 1), fa * fb]].sort((p, q) => q[1] - p[1]);
  // (a point of the hem's inner rim, folded in near the dress's middle: neighbours there sit at very different angles round
  //  it, so by angle alone they went with chains on opposite sides and, striding, the tiny triangles between them were pulled
  //  out five to eight times. Near the middle a point goes partly with the chains across from it as well, all of it halfway
  //  at the very middle, so it moves with the rim around it)
  // (not a dress split up the side, whose flaps hang free)
  if (H.rim && j0 === H.J - 1 && fb >= 0.5) { const R = (k) => Math.hypot(H.p[(k * (H.J + 1) + H.J) * 3] - H.c[0], H.p[(k * (H.J + 1) + H.J) * 3 + 2] - H.c[1]);
    const f = Math.hypot(x - H.c[0], z - H.c[1]) / (0.6 * ((1 - fa) * R(k0) + fa * R(k1)));
    if (f < 1) { const s = 0.5 + 0.5 * f, h = H.K / 2, q0 = (k0 + h) % H.K, q1 = (k1 + h) % H.K, g = f < 0.9 ? 0 : (f - 0.9) / 0.1, gg = g * g * (3 - 2 * g), acc = new Map(), ad = (b, w) => acc.set(b, (acc.get(b) || 0) + w);
      for (const e of ws) ad(e[0], e[1] * gg);
      ad(B(k0, H.J), (1 - fa) * s * (1 - gg)); ad(B(k1, H.J), fa * s * (1 - gg)); ad(B(q0, H.J), (1 - fa) * (1 - s) * (1 - gg)); ad(B(q1, H.J), fa * (1 - s) * (1 - gg));
      const w2 = [...acc].sort((p, q) => q[1] - p[1]).slice(0, 4); let t = 0; for (const e of w2) t += e[1];
      for (let j = 0; j < 4; j++) { SI[o + j] = w2[j] ? w2[j][0] : 0; SW[o + j] = w2[j] ? w2[j][1] / t : 0; } return; } }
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
  const zone = new Uint8Array(m), lab = new Uint8Array(m), part = spec.part; let inner = 0;
  for (let i = 0; i < n; i++) { if (P.getY(i) < top) zone[wid[i]] = 1; if (hemV[i]) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (!part && Math.hypot(x - H.c[0], z - H.c[1]) < Math.min(INNER * Rat(x, y, z), 0.55 * spec.hipX)) { hemV[i] = 0; inner++; } else lab[wid[i]] = 1; } }
  for (let i = 0; i < n; i++) if (P.getY(i) >= top) zone[wid[i]] = 0;
  // (a plain dark dress: which is dress and which is leg by its colour, not by how it was skinned: a patch of the dress lying
  //  against the shin in the scan had gone with the shin, and sitting it sank into the leg and left a hole in the dress)
  if (spec.lum && !part) { const dk = new Float32Array(m), cnt = new Uint8Array(m), ft = /^(foot|ankle\d|toes)/;
    for (let i = 0; i < n; i++) { const w = wid[i]; if (!zone[w]) continue; dk[w] += spec.lum(i) < 0.15 ? 1 : 0; cnt[w]++; }
    for (let i = 0; i < n; i++) { const w = wid[i]; if (!zone[w] || !cnt[w] || ft.test(spec.names[SI[i * 4]] || '')) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (Math.abs(x - H.c[0]) < 0.6 * spec.hipX && Math.hypot(x - H.c[0], z - H.c[1]) < INNER * Rat(x, y, z) && !(spec.iso && spec.knee && y < spec.knee.y)) continue;      // (the sheet between the legs stays as it is)
      // (but not below the knees with inpaint.iso: a tight dress is that narrow down there, and its own front by the middle had
      //  stayed with a shin by that rule; walking swung it out behind the leg as a black flame)
      const d = dk[w] / cnt[w] >= 0.5 ? 1 : 0; if (d !== lab[w]) { lab[w] = d; hemV[i] = d; spec.recol = (spec.recol || 0) + 1; } } }
  const I = idx.array, nT = I.length / 3, nb = Array.from({ length: m }, () => null);
  for (let f = 0; f < nT; f++) for (let e = 0; e < 3; e++) { const a = wid[I[f * 3 + e]], b = wid[I[f * 3 + (e + 1) % 3]]; if (a === b || !zone[a] || !zone[b]) continue; (nb[a] || (nb[a] = new Set())).add(b); (nb[b] || (nb[b] = new Set())).add(a); }
  // (islands: a point with most of its neighbours the other kind goes over, a few rounds)
  let flips = 0;
  if (!part) for (let it = 0; it < 4; it++) { const nl = lab.slice(); let ch = 0;
    for (let w = 0; w < m; w++) { if (!zone[w] || !nb[w]) continue; let h = 0, t = 0; for (const o of nb[w]) { t++; h += lab[o]; } const f = h / t;
      if (!lab[w] && f >= 0.7) { nl[w] = 1; ch++; } else if (lab[w] && f <= 0.3) { nl[w] = 0; ch++; } }
    lab.set(nl); flips += ch; if (!ch) break; }
  // (inpaint.web, a light dress over bare legs: the scan joined the hem's bottom edge to the shins with a web of skin-coloured
  //  triangles, and the skinning put it on the chains; walking, the hem swung it out as skin-coloured shards round the ankles.
  //  Which points of the hem are that web, by their colour (nearer the legs' own than the dress's, over the point and its
  //  neighbours, the pattern's dots evened out), and they go with the legs: hugging the shins there they're just more leg.
  //  (Leaving its triangles out instead tore the hem's edge into holes with scraps hanging in them)
  let web = null;      // (per welded point)
  if (spec.rgbAt && !part) { const nbW = Array.from({ length: m }, () => null); for (let f = 0; f < nT; f++) for (let e = 0; e < 3; e++) { const a = wid[I[f * 3 + e]], b = wid[I[f * 3 + (e + 1) % 3]]; if (a === b || !zone[a] || !zone[b]) continue; (nbW[a] || (nbW[a] = [])).push(b); }
    const yb = H.ys[H.ys.length - 1], yr = H.ys[H.ys.length - 2], C = new Float32Array(m * 3), cn = new Uint16Array(m), sk = [0, 0, 0, 0], dr = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) { const w = wid[i]; if (!zone[w]) continue; const c = spec.rgbAt(i); C[w * 3] += c[0]; C[w * 3 + 1] += c[1]; C[w * 3 + 2] += c[2]; cn[w]++; }
    for (let w = 0; w < m; w++) if (cn[w]) { C[w * 3] /= cn[w]; C[w * 3 + 1] /= cn[w]; C[w * 3 + 2] /= cn[w]; }
    for (let i = 0; i < n; i++) { const w = wid[i], y = P.getY(i); if (!zone[w] || !cn[w]) continue; const t = lab[w] && y > yr && y < H.ys[1] ? dr : !lab[w] && hemV[i] === 0 && y < yb && y > yb - 0.15 * spec.kH ? sk : null; if (t) { t[0] += C[w * 3]; t[1] += C[w * 3 + 1]; t[2] += C[w * 3 + 2]; t[3]++; } }
    if (sk[3] > 20 && dr[3] > 20) { for (const t of [sk, dr]) for (let c = 0; c < 3; c++) t[c] /= t[3]; web = new Uint8Array(m); 
      for (let w = 0; w < m; w++) { if (!zone[w] || !lab[w] || !nbW[w]) continue; const c = [C[w * 3], C[w * 3 + 1], C[w * 3 + 2]]; for (const o of nbW[w]) for (let q = 0; q < 3; q++) c[q] += C[o * 3 + q]; for (let q = 0; q < 3; q++) c[q] /= nbW[w].length + 1;
        const ds = Math.hypot(c[0] - sk[0], c[1] - sk[1], c[2] - sk[2]), dd = Math.hypot(c[0] - dr[0], c[1] - dr[1], c[2] - dr[2]); if (ds < dd) web[w] = 1; }
      // (only the skin-coloured patches that reach the hem's bottom edge or the leg's own skin, through each other: a shadowed fold
      //  of the dress higher up is about as dark, and isn't the web)
      const yw = new Float32Array(m).fill(1e9); for (let i = 0; i < n; i++) { const w = wid[i]; if (zone[w]) yw[w] = Math.min(yw[w], P.getY(i)); }
      const cand = web; web = new Uint8Array(m); const st = []; for (let w = 0; w < m; w++) { if (!cand[w] || yw[w] > yr) continue; let seed = yw[w] < yb + 0.03 * spec.kH; if (!seed && nbW[w]) for (const o of nbW[w]) if (!lab[o]) { seed = true; break; } if (seed) { web[w] = 1; st.push(w); } }
      while (st.length) { const w = st.pop(); if (nbW[w]) for (const o of nbW[w]) if (cand[o] && !web[o] && yw[o] <= yr) { web[o] = 1; st.push(o); } }
      spec.webC = { skin: sk.slice(0, 3).map(Math.round), dress: dr.slice(0, 3).map(Math.round), n: 0 };
      for (let i = 0; i < n; i++) if (web[wid[i]]) hemV[i] = 0; for (let w = 0; w < m; w++) if (web[w]) { lab[w] = 0; spec.webC.n++; } } }
  // (what's left of the dress below the chains' top that isn't on them (the sheet between the legs, scraps by the slit), and
  //  the skin round it: its share on the dress's own bone and on the hips goes with the legs, as the chains do sitting, fading
  //  in over a hand's width under their top. Left on the dress's bone it hung straight down from the hips with the lap gone
  //  forward, a curtain to the floor; and the hips' share the smoothing had spread down the skin by the slit pulled that skin,
  //  at the knee, halfway back to the hips: torn into spikes along the thigh)
  if (spec.legW) { const fade = 0.1 * spec.kH, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; spec.thighOf = spec.names.map(nm => /^(uLeg|thigh|hip)[A-Za-z]*([LR])\d?$/.test(nm) ? spec.knee.sh.get(spec.names.indexOf('uLeg' + nm.match(/([LR])\d?$/)[1])) : null);
    for (let i = 0; i < n; i++) { const o = i * 4, y = P.getY(i); if (!zone[wid[i]] || y >= top || (part && part[i])) continue;      // (on the chains' own points too: a copy of one kept with the body takes these)
      const lam = Math.min(1, (top - y) / fade), l2 = lam * lam * (3 - 2 * lam); let wd = 0; for (let j = 0; j < 4; j++) if (SI[o + j] === spec.dress || SI[o + j] === spec.pelvis) wd += SW[o + j]; wd *= l2;
      // (and the dress below the knee that the skinning hung from a thigh: from the shin on that side instead, or sitting it
      //  stuck out level with the lap, a flap over the shoes)
      // (but by its colour, the skin by the slit the skinning had on the dress is skin: with the dress's rule it went wholly
      //  onto the shin a hand below the knee, beside skin still on the knee's rings, and sitting tore into teeth there)
      const kf = 1 - (spec.wasDress && spec.wasDress[i] && !(spec.lumAt && spec.lumAt(i) >= 0.15) ? sstep(spec.knee.y - 0.04 * spec.kH, spec.knee.y + 0.04 * spec.kH, y) : sstep(spec.knee.y - 0.2 * spec.kH, spec.knee.y - 0.14 * spec.kH, y)); let th = 0;      // (a leg's own skin has a thigh's share only round the knee)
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
  // (inpaint.iso, a tight dark dress: the line between the dress and the leg cut straight through the triangles instead of round
  //  them. Which is which is smoothed over the skin a few times and cut where it's half and half: each triangle the line crosses
  //  is split in three along it, the new points made twice (one on the chains, one with the leg). By whole triangles the line
  //  zigzagged, and walking pulled every zig apart into a tooth of dress on the leg or of leg on the dress)
  if (spec.iso) {
    const F = new Float32Array(m); for (let w = 0; w < m; w++) F[w] = lab[w];
    for (let it = 0; it < spec.iso; it++) { const F2 = F.slice(); for (let w = 0; w < m; w++) { if (!zone[w] || !nb[w]) continue; let sm = F[w], c = 1; for (const o of nb[w]) { sm += F[o]; c++; } F2[w] = sm / c; } F.set(F2); }
    const sd = (v) => F[wid[v]] >= 0.5 ? 1 : 0, ex = [], ek = new Map();
    const cross = (a, b, own) => { const lo = Math.min(a, b), hi = Math.max(a, b), key = (lo * n + hi) * 2 + own; let d = ek.get(key);
      if (d === undefined) { const fl = F[wid[lo]], fh = F[wid[hi]], t = Math.min(0.98, Math.max(0.02, Math.abs(fh - fl) > 1e-6 ? (0.5 - fl) / (fh - fl) : 0.5)); d = n + ex.length; ex.push([lo, hi, t, own]); ek.set(key, d); } return d; };
    const out = [];
    for (let f = 0; f < nT; f++) { const v = [I[f * 3], I[f * 3 + 1], I[f * 3 + 2]];
      if (!v.every(x => zone[wid[x]])) { out.push(...v); continue; } const S = v.map(sd); if (S[0] === S[1] && S[1] === S[2]) { out.push(...v); continue; }
      const k = S[0] !== S[1] && S[0] !== S[2] ? 0 : S[1] !== S[0] && S[1] !== S[2] ? 1 : 2, a = v[k], b = v[(k + 1) % 3], c = v[(k + 2) % 3], la = S[k], lb = 1 - la;
      out.push(a, cross(a, b, la), cross(a, c, la), cross(a, b, lb), b, c, cross(a, b, lb), c, cross(a, c, lb)); }
    const N2 = n + ex.length, SI2 = new Uint16Array(N2 * 4), SW2 = new Float32Array(N2 * 4);
    for (let i = 0; i < n; i++) { const hm = zone[wid[i]] && sd(i); for (let j = 0; j < 4; j++) { SI2[i * 4 + j] = hm ? CI[i * 4 + j] : SI[i * 4 + j]; SW2[i * 4 + j] = hm ? CW[i * 4 + j] : SW[i * 4 + j]; } }
    for (const name of Object.keys(geo.attributes)) { const A = geo.attributes[name], sz = A.itemSize, arr = new A.array.constructor(N2 * sz); arr.set(A.array); const rnd = !(arr instanceof Float32Array || arr instanceof Float64Array);
      ex.forEach(([a, b, t], j) => { for (let c = 0; c < sz; c++) { const x = A.array[a * sz + c] * (1 - t) + A.array[b * sz + c] * t; arr[(n + j) * sz + c] = rnd ? Math.round(x) : x; } }); geo.setAttribute(name, new THREE.BufferAttribute(arr, sz, A.normalized)); }
    const Pn = geo.attributes.position, acc = new Map();
    ex.forEach(([a, b, t, own], j) => { const o = (n + j) * 4;
      if (own) { chainW(H, Pn.getX(n + j), Pn.getY(n + j), Pn.getZ(n + j), SI2, SW2, o); return; }
      acc.clear(); for (const [x, f] of [[a, 1 - t], [b, t]]) for (let q = 0; q < 4; q++) { const w = SW[x * 4 + q] * f; if (w > 0) acc.set(SI[x * 4 + q], (acc.get(SI[x * 4 + q]) || 0) + w); }
      const ws = [...acc].sort((p, q) => q[1] - p[1]).slice(0, 4); let tw = 0; for (const e of ws) tw += e[1]; for (let q = 0; q < 4; q++) { SI2[o + q] = ws[q] ? ws[q][0] : 0; SW2[o + q] = ws[q] ? ws[q][1] / tw : 0; } });
    geo.setIndex(new THREE.BufferAttribute(N2 > 65535 ? Uint32Array.from(out) : Uint16Array.from(out), 1));
    spec.hemSeamInfo = { flips, iso: spec.iso, cut: ex.length, inner, recol: spec.recol || 0 };
    return { skinIndex: SI2, skinWeight: SW2 };
  }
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
  spec.hemSeamInfo = { flips, split, copies: extra.length, inner, recol: spec.recol || 0, web: spec.webC || null };
  return { skinIndex: SI2, skinWeight: SW2 };
}

// THE LEGS UNDER A TIGHT DRESS (modelBody.underlay; once, kept with the finished skin). The scan is one surface: under the
// dress there are no legs, only the dress's own inside. Where the slit's edge or the hem comes away from the leg (sitting,
// striding) you looked into that hollow: dark teeth along the slit and the hem. So each leg gets a hidden leg of its own
// under the dress: a tube round the thigh and the shin from under the hips to above the ankle, as thick as that leg's own
// skin where the slit shows it (else the other leg's, mirrored) and always a centimetre and a half inside the dress as it
// stands, carried by that thigh and shin alone (the knee's rings between them, no cloth), and coloured like the skin of that
// leg nearest it. Drawn from the outside only, as a separate mesh on the same skeleton (ragdoll.js). Out of sight under the
// dress; through any gap it's leg, not the hollow.
const UA = 16;      // (round each leg)
function underlay(r, geo, SI, SW, spec, fineOf) {
  const H = spec.hem, P = geo.attributes.position, UV = geo.attributes.uv, n = P.count, kH = spec.kH, D = r.defs;
  const ix = (nm) => D.findIndex(d => d.name === nm), sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const legs = [['uLegL', 'lLegL'], ['uLegR', 'lLegR']].map(([u, l]) => ({ u: ix(u), l: ix(l) }));
  const chain = new Set(H.bi), onChain = (v) => { let any = false; for (let j = 0; j < 4; j++) { const w = SW[v * 4 + j]; if (!(w > 1e-3)) continue; if (!chain.has(SI[v * 4 + j])) return false; any = true; } return any; };
  const legB = new Set(); for (let i = 0; i < spec.names.length; i++) if (/^(uLeg|lLeg|thigh|shin|knee|patella|ankleRoll|hip[LR])/.test(spec.names[i])) legB.add(i);
  const isSkin = (v) => { let lw = 0; for (let q = 0; q < 4; q++) if (legB.has(SI[v * 4 + q])) lw += SW[v * 4 + q]; return lw > 0.95; };
  const _p = new THREE.Vector3();
  // the rows down each leg, level rings (the scan stands straight): from under the chains' top to the knee, the knee to above
  // the ankle. Each ring's middle is the middle of that leg's own skin and dress there (a leg's bone runs down the front of the
  // shin, not through its middle)
  const top = H.ys[0] - 0.01 * kH, NT = 8, NS = 10, NR = NT + NS + 1, mid = (D[legs[0].u].a.x + D[legs[1].u].a.x) / 2, rows = [];
  for (let s = 0; s < 2; s++) { const U = D[legs[s].u], Lg = D[legs[s].l], y0 = Math.min(top, U.a.y - 0.08 * kH), yk = Lg.a.y, y1 = Lg.b.y + 0.035 * kH;
    for (let j = 0; j < NR; j++) rows.push({ s, y: j <= NT ? y0 + (yk - y0) * j / NT : yk + (y1 - yk) * (j - NT) / NS, x: 0, z: 0, k: 0 }); }
  const dy = (rows[1].y - rows[0].y) / 2, sideOf = (x) => (x - mid) * Math.sign(D[legs[0].u].a.x - mid) >= 0 ? 0 : 1;
  const rowOf = (s, y) => { let best = -1, bd = Infinity; for (let j = 0; j < NR; j++) { const d = Math.abs(rows[s * NR + j].y - y); if (d < bd) { bd = d; best = j; } } return bd <= Math.abs(rows[s * NR + 1].y - rows[s * NR].y) * 0.6 + 1e-4 ? best : -1; };
  const kind = new Uint8Array(n), rowI = new Int16Array(n).fill(-1);
  for (let v = 0; v < n; v++) { const y = P.getY(v); if (y > top + 0.03 * kH || y < 0.02 * kH) continue; kind[v] = onChain(v) ? 1 : isSkin(v) ? 2 : 0; if (!kind[v]) continue;
    const s = sideOf(P.getX(v)), j = rowOf(s, y); if (j < 0) continue; rowI[v] = j; const R = rows[s * NR + j]; (R.pts || (R.pts = [])).push(P.getX(v), P.getZ(v));
    // (the leg's own skin sets the middle, where the slit shows it: on that leg, and mirrored onto the other, which matches it)
    if (kind[v] === 2) { (R.sk || (R.sk = [])).push(P.getX(v), P.getZ(v)); const j2 = rowOf(1 - s, y); if (j2 >= 0) { const R2 = rows[(1 - s) * NR + j2]; (R2.sm || (R2.sm = [])).push(2 * mid - P.getX(v), P.getZ(v)); } } }
  // (round the middle of most of them: the dress's panel between the legs, low down, isn't the leg)
  const med = (A) => { A.sort((x, y) => x - y); return A[A.length >> 1]; };
  // (the skin the slit shows is only part of the way round the leg: a circle through it (a least-squares fit) finds the leg's
  //  middle and thickness; without enough skin, the middle of the dress round it and the leg's own part's thickness)
  const circ = (A) => { let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, g = 0, h = 0, k = 0; const m = A.length / 2;
    for (let q = 0; q < A.length; q += 2) { const x = A[q], z = A[q + 1], w = -(x * x + z * z); a += x * x; b += x * z; c += x; d += z * z; e += z; g += w * x; h += w * z; k += w; } f = m;
    const M = new THREE.Matrix3().set(a, b, c, b, d, e, c, e, f); if (Math.abs(M.determinant()) < 1e-14) return null; const S = new THREE.Vector3(g, h, k).applyMatrix3(M.invert());
    const cx = -S.x / 2, cz = -S.y / 2, r2 = cx * cx + cz * cz - S.z; return r2 > 0 ? [cx, cz, Math.sqrt(r2)] : null; };
  for (const R of rows) { const dl = R.s ? legs[1] : legs[0], Lg = R.y > D[dl.l].a.y ? D[dl.u] : D[dl.l], t = (Lg.a.y - R.y) / (Lg.a.y - Lg.b.y || 1), bx = Lg.a.x + (Lg.b.x - Lg.a.x) * t, bz = Lg.a.z + (Lg.b.z - Lg.a.z) * t;
    if (!(R.sk && R.sk.length >= 24)) R.sk = (R.sk || []).concat(R.sm || []); const C = R.sk.length >= 24 ? circ(R.sk) : null;
    if (C && C[2] > 0.025 * kH && C[2] < 0.1 * kH && Math.hypot(C[0] - bx, C[1] - bz) < 0.12 * kH) { R.x = C[0] * R.sk.length; R.z = C[1] * R.sk.length; R.k = R.sk.length; R.r = C[2]; }
    else { const A = R.pts; if (A && A.length >= 16) { const mx = med(A.filter((_, q) => !(q & 1))), mz = med(A.filter((_, q) => q & 1));
      for (let q = 0; q < A.length; q += 2) if (Math.hypot(A[q] - mx, A[q + 1] - mz) < 0.09 * kH) { R.x += A[q] * 0.25; R.z += A[q + 1] * 0.25; R.k += 0.25; } } }
    R.pts = R.sk = R.sm = null; }
  // (a straight line down the thigh and another down the shin through those middles, fitted: the scan's rings are ragged)
  for (let s = 0; s < 2; s++) for (const [j0, j1] of [[0, NT], [NT, NR - 1]]) { let W = 0, sy = 0, sx = 0, sz = 0, syy = 0, sxy = 0, szy = 0;
    for (let j = j0; j <= j1; j++) { const R = rows[s * NR + j]; if (!R.k) continue; const w = R.k, y = R.y, x = R.x / R.k, z = R.z / R.k; W += w; sy += w * y; sx += w * x; sz += w * z; syy += w * y * y; sxy += w * x * y; szy += w * z * y; }
    const dn = W * syy - sy * sy, Lg = D[j0 ? legs[s].l : legs[s].u];
    for (let j = j0; j <= j1; j++) { const R = rows[s * NR + j], y = R.y; let x, z;
      if (W > 20 && Math.abs(dn) > 1e-9) { const bx = (W * sxy - sx * sy) / dn, bz = (W * szy - sz * sy) / dn; x = (sx - bx * sy) / W + bx * y; z = (sz - bz * sy) / W + bz * y; }
      else { const t = (Lg.a.y - y) / (Lg.a.y - Lg.b.y || 1); x = Lg.a.x + (Lg.b.x - Lg.a.x) * t; z = Lg.a.z + (Lg.b.z - Lg.a.z) * t; }
      // (down to the ankle itself towards the end of the shin, where the leg is thin round its bone: the sandal's straps and
      //  the dress's hem there had pulled the fitted line off it)
      if (j0) { const f = sstep(0.55, 1, (j - NT) / NS), t = (Lg.a.y - y) / (Lg.a.y - Lg.b.y || 1); x += (Lg.a.x + (Lg.b.x - Lg.a.x) * t - x) * f; z += (Lg.a.z + (Lg.b.z - Lg.a.z) * t - 0.01 * kH - z) * f; }
      if (j === NT && j0 === NT && R.c) { R.c.x = (R.c.x + x) / 2; R.c.z = (R.c.z + z) / 2; } else R.c = new THREE.Vector3(x, y, z); } }
  // what stands round each ring, in UA sectors (from the front, round towards -x): the nearest dress and the leg's own skin
  const dressA = Array.from({ length: 2 * NR * UA }, () => []), skinA = Array.from({ length: 2 * NR * UA }, () => []);
  for (let v = 0; v < n; v++) { const j = rowI[v]; if (j < 0) continue; const s = sideOf(P.getX(v)), c = rows[s * NR + j].c, dx = P.getX(v) - c.x, dz = P.getZ(v) - c.z, d = Math.hypot(dx, dz); if (d > 0.12 * kH) continue;
    let th = Math.atan2(-dx, dz); if (th < 0) th += 2 * Math.PI; const o = (s * NR + j) * UA + Math.round(th / (2 * Math.PI) * UA) % UA;
    (kind[v] === 1 ? dressA : skinA)[o].push(d); const R = rows[s * NR + j]; (R.pol || (R.pol = [])).push(v, th, d); }
  // (the leg's own skin that the dress covers as she stands (a patch of the far knee the scanner caught under the cloth): it
  //  can only ever come through the dress, never be seen by itself, so it goes; this hidden leg takes its place)
  const hid = new Uint8Array(n), aw = 2 * Math.PI / 48;
  for (let k = 0; k < 2 * NR; k++) { const A = rows[k].pol; if (!A) continue; const j = k % NR, near = [A]; if (j > 0 && rows[k - 1].pol) near.push(rows[k - 1].pol); if (j < NR - 1 && rows[k + 1].pol) near.push(rows[k + 1].pol);
    for (let q = 0; q < A.length; q += 3) { const v = A[q]; if (kind[v] !== 2 || P.getY(v) < rows[rows[k].s * NR + NT + 4].y) continue; const th = A[q + 1], d = A[q + 2], y = P.getY(v);
      let cover = false; for (const B of near) { for (let t = 0; t < B.length && !cover; t += 3) { const w = B[t]; if (kind[w] !== 1 || Math.abs(P.getY(w) - y) > 0.012 * kH) continue; let dt = Math.abs(B[t + 1] - th); if (dt > Math.PI) dt = 2 * Math.PI - dt; if (dt < aw && B[t + 2] > d + 0.008 * kH) cover = true; } if (cover) break; }
      if (cover) hid[v] = 1; } rows[k].pol = null; }

  const skinR = new Float32Array(2 * NR * UA).fill(NaN), dressMin = new Float32Array(2 * NR * UA).fill(Infinity);
  for (let o = 0; o < skinR.length; o++) { const A = skinA[o], B = dressA[o]; if (A.length >= 2) { A.sort((x, y) => x - y); skinR[o] = A[Math.floor(A.length * 0.5)]; } if (B.length) { B.sort((x, y) => x - y); dressMin[o] = B[Math.floor(B.length * 0.1)]; } }
  // (each sector: inside the dress by a centimetre and a half, and inside the leg's own skin (or the other leg's, mirrored);
  //  a sector with neither: from those either side round the ring, else the rings above and below)
  const rad = new Float32Array(2 * NR * UA).fill(NaN), off = 0.015 * kH;
  for (let s = 0; s < 2; s++) for (let j = 0; j < NR; j++) for (let q = 0; q < UA; q++) { const o = (s * NR + j) * UA + q, om = ((1 - s) * NR + j) * UA + (UA - q) % UA; let r = Infinity;
    if (dressMin[o] < 9) r = Math.min(r, dressMin[o] - off); if (skinR[o] === skinR[o]) r = Math.min(r, 0.95 * skinR[o]); if (skinR[om] === skinR[om]) r = Math.min(r, 0.95 * skinR[om]);
    if (r < 9) rad[o] = r; }
  // (each ring round: as thick as most of what was measured round it (the scan's rings are ragged), smoothed down the leg; a
  //  ring with nothing measured takes the nearest one's. The drawing keeps it behind the dress and the skin anyway: underlayMesh)
  const rr = new Float32Array(2 * NR).fill(NaN);
  for (let k = 0; k < 2 * NR; k++) { if (rows[k].r) { rr[k] = 0.93 * rows[k].r; continue; } const A = Array.from(rad.slice(k * UA, k * UA + UA)).filter(x => x === x && x > 0.005 * kH).sort((x, y) => x - y); if (A.length >= 4) rr[k] = Math.min(A[A.length >> 1], (D[rows[k].y > D[legs[rows[k].s].l].a.y ? legs[rows[k].s].u : legs[rows[k].s].l].r || 0.05 * kH) * 0.9); }
  for (let s = 0; s < 2; s++) { for (let j = 0; j < NR; j++) { const k = s * NR + j; if (rr[k] === rr[k]) continue; for (let d = 1; d < NR; d++) { const jj = [j - d, j + d].find(x => x >= 0 && x < NR && rr[s * NR + x] === rr[s * NR + x]); if (jj !== undefined) { rr[k] = rr[s * NR + jj]; break; } } if (!(rr[k] === rr[k])) rr[k] = 0.045 * kH; }
    for (let it = 0; it < 3; it++) { const t = rr.slice(s * NR, s * NR + NR); for (let j = 0; j < NR; j++) rr[s * NR + j] = (t[Math.max(0, j - 1)] + 2 * t[j] + t[Math.min(NR - 1, j + 1)]) / 4; } }
  for (let k = 0; k < 2 * NR; k++) { const j = k % NR; rad.fill(rr[k] * (j > NT ? 1 - 0.3 * sstep(0.6, 1, (j - NT) / NS) : 1) * (j === NT + 3 ? 0.8 : j === NT + 4 ? 0.5 : 1), k * UA, k * UA + UA); }      // (and closing in at its end, below the knee, inside the shin)      // (thinner towards the ankle: inside the scan's own)
  // the tube's points, carried by that leg alone (the thigh above the knee, the shin below, the knee's rings between)
  // (the tube goes from the hip to just past the knee: the shins are the scan's own, and a tube down them stood out beside
  //  them as a leg too many. And a ring where the leg's own skin, still shown, goes most of the way round needs none either)
  const cov = new Uint8Array(2 * NR * UA), ownRow = new Uint8Array(2 * NR);
  for (let v = 0; v < n; v++) { const j = rowI[v]; if (j < 0 || kind[v] !== 2 || hid[v]) continue; const s = sideOf(P.getX(v)), c = rows[s * NR + j].c, dx = P.getX(v) - c.x, dz = P.getZ(v) - c.z; if (Math.hypot(dx, dz) > 0.12 * kH) continue;
    let th = Math.atan2(-dx, dz); if (th < 0) th += 2 * Math.PI; cov[(s * NR + j) * UA + Math.round(th / (2 * Math.PI) * UA) % UA] = 1; }
  for (let k = 0; k < 2 * NR; k++) { let c = 0; for (let q = 0; q < UA; q++) c += cov[k * UA + q]; ownRow[k] = c >= 0.6 * UA ? 1 : 0; }
  const m = 2 * NR * UA, pos = new Float32Array(m * 3), si = new Uint16Array(m * 4), sw = new Float32Array(m * 4), side = new Uint8Array(m), idx = [];
  for (let s = 0; s < 2; s++) for (let j = 0; j < NR; j++) { const R = rows[s * NR + j], Lg = legs[s], kY = D[Lg.l].a.y;
    for (let q = 0; q < UA; q++) { const o = (s * NR + j) * UA + q, th = 2 * Math.PI * q / UA; _p.set(R.c.x - Math.sin(th) * rad[o], R.y, R.c.z + Math.cos(th) * rad[o]); pos.set([_p.x, _p.y, _p.z], o * 3); side[o] = s;
      const tk = sstep(kY - 0.04 * kH, kY + 0.04 * kH, _p.y), w0 = []; if (tk > 1e-4) w0.push(Lg.u, tk); if (tk < 1 - 1e-4) w0.push(Lg.l, 1 - tk); const ws = fineOf(_p.x, _p.y, _p.z, w0);
      for (let k = 0; k < 4; k++) { si[o * 4 + k] = ws[k] ? ws[k][0] : 0; sw[o * 4 + k] = ws[k] ? ws[k][1] : 0; } }
    // (wound to face out: the sectors run from the front towards -x, the rings downwards)
    if (j < NT + 4 && !(ownRow[s * NR + j] && ownRow[s * NR + j + 1])) for (let q = 0; q < UA; q++) { const a = (s * NR + j) * UA + q, b = (s * NR + j) * UA + (q + 1) % UA, c = a + UA, d = b + UA; idx.push(a, b, c, b, d, c); } }

  // the colour: the skin of the same leg seen through the slit (and the other's, mirrored), nearest first (the scan's own
  // picture). A thigh no slit shows is the dress's own colour instead: the cloth's inside, as it was, where a fold of the lap
  // opens (bare skin there read as a hole in the dress); below the knee it's leg again, as a hem lifted off the shins shows
  const tex = r._lum && r._lum.tex, col = new Float32Array(m * 3), avg = [0.55, 0.38, 0.28], dcol = [0.01, 0.01, 0.01];
  if (tex && UV) { const { px, N, flip } = tex, own = [[], []], mir = [[], []], sum = [0, 0, 0, 0], ds = [0, 0, 0, 0], lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    for (let v = 0; v < n; v++) { const y = P.getY(v); if (y > top || y < 0.1 * kH || !kind[v] && !isSkin(v) && !onChain(v)) continue;
      let u = UV.getX(v) % 1, w = UV.getY(v) % 1; if (u < 0) u += 1; if (w < 0) w += 1; const o = (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4;
      const c = [lin(px[o]), lin(px[o + 1]), lin(px[o + 2])], dark = (0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]) / 255 < 0.15;
      if (onChain(v)) { if (dark) { ds[0] += c[0]; ds[1] += c[1]; ds[2] += c[2]; ds[3]++; } continue; }
      if (dark || !isSkin(v)) continue; const s = sideOf(P.getX(v));
      own[s].push(P.getX(v), y, P.getZ(v), ...c); mir[1 - s].push(2 * mid - P.getX(v), y, P.getZ(v), ...c); sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; sum[3]++; }
    if (sum[3] > 20) for (let q = 0; q < 3; q++) avg[q] = sum[q] / sum[3]; if (ds[3] > 20) for (let q = 0; q < 3; q++) dcol[q] = ds[q] / ds[3];
    const R2 = (0.07 * kH) ** 2, near = (S, x, y, z, out) => { let a = 0; out[0] = out[1] = out[2] = 0; for (let q = 0; q < S.length; q += 6) { const d2 = (S[q] - x) ** 2 + (S[q + 1] - y) ** 2 + (S[q + 2] - z) ** 2; if (d2 > R2) continue; const w = 1 - d2 / R2; a += w; out[0] += w * S[q + 3]; out[1] += w * S[q + 4]; out[2] += w * S[q + 5]; } return a; };
    const cO = [0, 0, 0], cM = [0, 0, 0];
    for (let j = 0; j < m; j++) { const s = side[j], x = pos[j * 3], y = pos[j * 3 + 1], z = pos[j * 3 + 2], aO = near(own[s], x, y, z, cO), aM = near(mir[s], x, y, z, cM), a = aO + aM, k = Math.min(1, a / 1.5);
      const sk = [0, 1, 2].map(t => a > 0 ? ((cO[t] + cM[t]) / a) * k + avg[t] * (1 - k) : avg[t]), kY = D[legs[s].l].a.y, f = (1 - Math.min(1, aO / 1.5)) * sstep(kY - 0.02 * kH, kY + 0.08 * kH, y);
      for (let t = 0; t < 3; t++) col[j * 3 + t] = sk[t] + (dcol[t] - sk[t]) * f; } }
  else for (let j = 0; j < m; j++) col.set(avg, j * 3);
  // (smoothed over the layer once: no blotches)
  const nb = Array.from({ length: m }, () => new Set()); for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const a = idx[f + e], b = idx[f + (e + 1) % 3]; nb[a].add(b); nb[b].add(a); }
  { const c2 = col.slice(); for (let j = 0; j < m; j++) { let k = 2; for (let t = 0; t < 3; t++) c2[j * 3 + t] *= 2; for (const q of nb[j]) { k++; for (let t = 0; t < 3; t++) c2[j * 3 + t] += col[q * 3 + t]; } for (let t = 0; t < 3; t++) c2[j * 3 + t] /= k; } col.set(c2); }
  { const I = geo.index.array, keep = []; let cut = 0; for (let f = 0; f < I.length; f += 3) { if (hid[I[f]] && hid[I[f + 1]] && hid[I[f + 2]]) { cut++; continue; } keep.push(I[f], I[f + 1], I[f + 2]); }
    if (cut) geo.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(keep) : Uint16Array.from(keep), 1)); r.underCut = cut; }
  return { p: pos, c: col, i: m > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx), si, sw, avg, tris: idx.length / 3 };
}
// the hidden legs as a mesh on the person's own skeleton (ragdoll.js, once skinned): the front of each triangle only
export function underlayMesh(r, mesh) {
  const U = r.underlay; if (!U || !U.p) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(U.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(U.c, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(U.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(U.sw, 4)); g.setIndex(new THREE.BufferAttribute(U.i, 1)); g.computeVertexNormals();
  // (lit like the scan's own skin: its picture times 0.9, plus a little of itself as a glow (ragdoll.js's material))
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xe6e6e6, side: THREE.FrontSide }); const e = new THREE.Color(0x3a3a3a); mat.emissive.setRGB(e.r * U.avg[0], e.g * U.avg[1], e.b * U.avg[2]);
  // (drawn as if a couple of centimetres further from the eye: wherever the dress or the leg's own skin lies over it, they're
  //  what's seen, so it never shows through them; through a gap it's still in front of the dress's far side)
  const push = { value: 0.025 * (r.height || 1.7) / 1.68 };
  mat.onBeforeCompile = (sh) => { sh.uniforms.uPush = push; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPush;')
    .replace('#include <project_vertex>', '#include <project_vertex>\n  mvPosition.xyz += normalize(mvPosition.xyz) * uPush; gl_Position = projectionMatrix * mvPosition;'); };
  mat.customProgramCacheKey = () => 'xm-underlay-1';
  const u = new THREE.SkinnedMesh(g, mat); u.name = 'underlay'; u.frustumCulled = false; u.position.copy(mesh.position); u.quaternion.copy(mesh.quaternion); u.scale.copy(mesh.scale);
  mesh.parent.add(u); u.updateMatrixWorld(true); u.bind(mesh.skeleton, mesh.bindMatrix); return u;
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
    this.drawnAt = 0; this.now = 1 / 60;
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
    this.now = dt; for (let i = 0; i < s.bones.length; i++) fine(this, s.bones[i], seen);
    if (r.clothObj) clothStep(this, dt, seen);      // (the skirt rebuilt as cloth: skirt.js)
  }
}
// (one of the fine bones, worked out from the big ones either side of it)
function fine(g, b, seen) {
      const s = g.spec, nC = s.nCoarse, P = g.P, Q = g.Q, S = g.S;
      const i = b.i, p = P[i], q = Q[i], sc = S[i];
      switch (b.kind) {
        case 'fan': q.copy(Q[b.P]).slerp(Q[b.C], b.t); g.D(b.P, b.R, p); p.lerp(g.D(b.C, b.R, _v), b.t); sc.copy(S[b.P]).lerp(S[b.C], b.t); break;
        case 'swing': { _q.copy(Q[b.B]).invert().multiply(Q[b.T]); twistOf(_q, b.ax, _q2); q.copy(Q[b.B]).multiply(_q.multiply(_q2.invert())); g.D(b.T, b.R, p); sc.copy(S[b.T]); break; }
        case 'twist': { _q.copy(Q[b.B]).invert().multiply(Q[b.T]); const th = twistAngle(_q, b.ax); q.copy(Q[b.B]).multiply(_q2.setFromAxisAngle(b.ax, th * b.f)); g.D(b.B, b.R, p); sc.copy(S[b.B]); break; }
        case 'bulge': { q.copy(Q[b.B]); sc.copy(S[b.B]); g.D(b.B, b.R, p);
          const c = _v.copy(b.uAx).applyQuaternion(Q[b.U]).dot(_v2.copy(b.lAx).applyQuaternion(Q[b.L])), bend = Math.acos(Math.max(-1, Math.min(1, c)));
          p.add(_v.copy(b.dir).applyQuaternion(q).multiplyScalar(b.amt * Math.sin(Math.min(bend, 2.4) * 0.5))); break; }
        case 'breath': { q.copy(Q[b.B]); g.D(b.B, b.R, p); const br = g.params.breath != null ? g.params.breath : 0.5 + 0.5 * Math.sin(g.t * Math.PI * 2 * g.rate);
          sc.copy(S[b.B]).multiply(_v.set(1 + 0.012 * br, 1 + 0.004 * br, 1 + 0.03 * br)); break; }
        case 'belly': { q.copy(Q[b.B]); sc.copy(S[b.B]); g.D(b.B, b.R, p);
          // (a soft spring: the belly lags a little behind a jolt or a landing; only for people being drawn)
          const B = g.belly, dt = g.now;
          if (seen && dt > 0 && B.last) { const vel = _v.copy(p).sub(B.last).divideScalar(dt), acc = _v2.copy(vel).sub(B.lastV).divideScalar(dt);
            B.v.addScaledVector(acc.clampLength(0, 40), -dt).addScaledVector(B.o, -260 * dt).multiplyScalar(Math.exp(-14 * dt)); B.o.addScaledVector(B.v, dt).clampLength(0, 0.012 * s.kH); B.lastV.copy(vel); }
          else { B.o.set(0, 0, 0); B.v.set(0, 0, 0); B.lastV.set(0, 0, 0); }
          (B.last || (B.last = new THREE.Vector3())).copy(p); p.add(B.o); break; }
        case 'cloth': { const C = g.cloth, m = b.m; p.set(C.x[m * 3], C.x[m * 3 + 1], C.x[m * 3 + 2]); q.copy(C.q[m]); sc.copy(S[s.hem.db]); break; }
        case 'jaw': q.copy(Q[b.B]).multiply(_q.setFromAxisAngle(_X, 0.3 * (g.params.jaw || 0))); g.D(b.B, b.R, p); sc.copy(S[b.B]); break;
        case 'cheek': { q.copy(Q[b.B]); g.D(b.B, b.R, p); const sm = g.params.smile || 0; sc.copy(S[b.B]).multiplyScalar(1 + 0.1 * sm); p.add(_v.set(0, 0.004 * s.kH * sm, 0).applyQuaternion(q)); break; }
        case 'toes': { q.copy(Q[b.B]); g.D(b.B, b.R, p); sc.copy(S[b.B]);
          // (the toes stay flat on the floor as the heel comes up, on the foot that's down)
          const fwd = _v.set(0, 0, 1).applyQuaternion(q), pitch = Math.asin(Math.max(-1, Math.min(1, -fwd.y)));
          const low = b.other == null || p.y <= P[b.other].y + 0.03 * s.kH;      // (the other foot's toes are worked out the frame before: near enough)
          if (pitch > 0.02 && low) q.multiply(_q.setFromAxisAngle(_X, -Math.min(0.9, pitch))); break; }
      }
      const po = g.pose[b.name];
      if (po && b.piv) { const dm = _v3.copy(b.piv).sub(b.R).multiply(sc).applyQuaternion(q).add(p); q.multiply(po); p.copy(dm).sub(_v.copy(b.piv).sub(b.R).multiply(sc).applyQuaternion(q)); }
      else if (po) q.multiply(po);
      const bone = g.bones[i - nC]; bone.position.copy(p); bone.quaternion.copy(q); bone.scale.copy(sc);
}
// STAGE 2, THE HEM'S SPRINGS (each frame, before the bones): each point of the hem's chains follows where the skinning would
// carry it (its target), lagging and swinging with how the hips move, kept its length from the point above, pushed off the
// legs, and never more than a hand's width from its target. Only for people drawn lately (anyone else's hangs where the
// skinning puts it), and at the rate the person is updated (every other frame far away or off screen: main.js).
// (Math.sqrt, not Math.hypot, all through the part that's done every picture: hypot makes something and throws it away every time, and this was a third of all the rubbish
//  the browser had to stop and clear up)
Rig.prototype.hemStep = function (dt, seen) {
  const H = this.spec.hem, K = H.K, J1 = H.J + 1, N = K * J1, kH = this.spec.kH;
  let C = this.cloth;
  if (!C) { C = this.cloth = { x: new Float32Array(N * 3), pv: new Float32Array(N * 3), t: new Float32Array(N * 3), q: Array.from({ length: N }, () => new THREE.Quaternion()), live: false, cap: H.caps.map(() => [new THREE.Vector3(), new THREE.Vector3()]), rest: [] };
    C.ring = new Float32Array(N); C.lj = new Float32Array(N); C.pt = new Float32Array(N * 3);
    for (let m = 0; m < N; m++) { const q = ((Math.floor(m / J1) + 1) % K) * J1 + m % J1; C.ring[m] = Math.hypot(H.p[m * 3] - H.p[q * 3], H.p[m * 3 + 1] - H.p[q * 3 + 1], H.p[m * 3 + 2] - H.p[q * 3 + 2]); }
    for (let m = 0; m < N; m++) { const j = m % J1; C.rest[m] = j ? Math.hypot(H.p[m * 3] - H.p[m * 3 - 3], H.p[m * 3 + 1] - H.p[m * 3 - 2], H.p[m * 3 + 2] - H.p[m * 3 - 1]) : 0; } }
  const X = C.x, PV = C.pv, T = C.t;
  // (where the skinning carries each point: each bone that carries any of them as a matrix, once a frame, then blended)
  if (!C.ub) { C.ub = [...new Set(H.w.concat(H.w2 || []).flatMap(w => w.filter((_, q) => q % 2 === 0)))]; C.M = new Float64Array(C.ub.length * 12); C.slot = new Map(C.ub.map((b, i) => [b, i * 12])); C.wm = H.w.map(w => w.map((v, q) => q % 2 === 0 ? C.slot.get(v) : v)); C.wm2 = H.w2 ? H.w2.map(w => w.map((v, q) => q % 2 === 0 ? C.slot.get(v) : v)) : null;
    if (this.r.skirtStiff != null && H.segs) { const nc = H.segs.length; C.d0 = new Float32Array(N * nc); C.sd = new Float32Array(N); C.seg = H.segs.map(() => [new THREE.Vector3(), new THREE.Vector3()]);
      for (let m = 0; m < N; m++) { const x = H.p[m * 3], y = H.p[m * 3 + 1], z = H.p[m * 3 + 2]; C.sd[m] = Math.min(1, Math.max(0, (Math.abs(x) / Math.abs(this.r.defs[H.legs[0]].a.x) - 0.4) / 0.4));
        H.segs.forEach((c, ci) => { const ax = c.b[0] - c.a[0], ay = c.b[1] - c.a[1], az = c.b[2] - c.a[2], t = Math.min(1, Math.max(0, ((x - c.a[0]) * ax + (y - c.a[1]) * ay + (z - c.a[2]) * az) / (ax * ax + ay * ay + az * az || 1)));
          C.d0[m * nc + ci] = Math.hypot(x - c.a[0] - ax * t, y - c.a[1] - ay * t, z - c.a[2] - az * t); }); } }
    C.sit = new Float32Array(2); C.hx = Math.abs(this.r.defs[H.legs ? H.legs[0] : 0].a.x) || 0.1; C.ld = H.legs ? H.legs.map(i => { const d = this.r.defs[i]; return d.b.clone().sub(d.a).normalize(); }) : null; }
  // (how far each thigh is lifted from the hips: sitting, the dress goes with the legs instead (w2); walking, as it hangs)
  if (C.wm2) for (let s = 0; s < 2; s++) { _v.copy(C.ld[s]).applyQuaternion(this.Q[H.legs[s]]); _v2.set(0, -1, 0).applyQuaternion(this.Q[this.spec.pelvis]); const a = Math.acos(Math.max(-1, Math.min(1, _v.dot(_v2)))), t = Math.min(1, Math.max(0, (a - 0.8) / 0.5)); C.sit[s] = t * t * (3 - 2 * t); }
  if (!C.f) C.f = new Float64Array(6); C.f[0] = kH; const M = C.M, Q = this.Q, S = this.S, P = this.P, R = this.spec.rest;
  ends(this, H.caps, C.cap);
  if (C.seg) ends(this, H.segs, C.seg);
  for (let u = 0; u < C.ub.length; u++) { const b = C.ub[u], q = Q[b], sc = S[b], o = u * 12, x = q.x, y = q.y, z = q.z, w = q.w;
    const r00 = 1 - 2 * (y * y + z * z), r01 = 2 * (x * y - z * w), r02 = 2 * (x * z + y * w), r10 = 2 * (x * y + z * w), r11 = 1 - 2 * (x * x + z * z), r12 = 2 * (y * z - x * w), r20 = 2 * (x * z - y * w), r21 = 2 * (y * z + x * w), r22 = 1 - 2 * (x * x + y * y);
    M[o] = r00 * sc.x; M[o + 1] = r01 * sc.y; M[o + 2] = r02 * sc.z; M[o + 4] = r10 * sc.x; M[o + 5] = r11 * sc.y; M[o + 6] = r12 * sc.z; M[o + 8] = r20 * sc.x; M[o + 9] = r21 * sc.y; M[o + 10] = r22 * sc.z;
    const rb = R[b]; M[o + 3] = P[b].x - (M[o] * rb.x + M[o + 1] * rb.y + M[o + 2] * rb.z); M[o + 7] = P[b].y - (M[o + 4] * rb.x + M[o + 5] * rb.y + M[o + 6] * rb.z); M[o + 11] = P[b].z - (M[o + 8] * rb.x + M[o + 9] * rb.y + M[o + 10] * rb.z); }
  for (let m = 0; m < N; m++) hangs(C, H, m, J1);
  // (THE LEGS UNDER THE CLOTH, for a model whose clothes and legs are separate pieces (legs.js): at each ring's height, where each
  //  leg is and how thick; the cloth is never inside that, measured straight out from the dress's middle, so a thigh coming
  //  forward carries the front of the dress with it instead of coming through between two chains)
  if (H.env && H.segs) { const K2 = Math.PI / K, ry = _q.copy(this.Q[H.db]); _v.set(0, 0, 1).applyQuaternion(ry); const yaw = Math.atan2(_v.x, _v.z);
    const PU = C.pu || (C.pu = new Float32Array(N)), PP = C.pp || (C.pp = new Float32Array(N)), PT2 = C.pt2 || (C.pt2 = new Float32Array(K));
    if (!C.own) C.own = H.segs.map(g => { const c = H.caps.find(q => q.i === g.i); return (c ? c.own || c.r : 0.06 * kH) + 0.006 * kH; });
    if (!C.seg) C.seg = H.segs.map(() => [new THREE.Vector3(), new THREE.Vector3()]);
    ends(this, H.segs, C.seg);
    for (let j = 1; j < J1; j++) { let ox = 0, oy = 0, oz = 0; for (let k = 0; k < K; k++) { const o = (k * J1 + j) * 3; ox += T[o]; oy += T[o + 1]; oz += T[o + 2]; } ox /= K; oy /= K; oz /= K;
      for (let k = 0; k < K; k++) { const o = (k * J1 + j) * 3, th = 2 * Math.PI * k / K + yaw, ux = Math.sin(th), uz = Math.cos(th), y = T[o + 1], now = (T[o] - ox) * ux + (T[o + 2] - oz) * uz, hc = Math.max(0.02 * kH, now * K2); let far = now;
        for (let ci = 0; ci < H.segs.length; ci++) { const s = C.sit[ci >> 1]; if (s >= 1) continue; const A = C.seg[ci][0], B = C.seg[ci][1], hx = B.x - A.x, hz = B.z - A.z, r = C.own[ci] * (1 + Math.min(0.9, (Math.sqrt(hx * hx + hz * hz) / (Math.abs(B.y - A.y) + 1e-3)) * 0.7) * Math.abs(hx * ux + hz * uz) / (Math.sqrt(hx * hx + hz * hz) + 1e-6)), t = (y - A.y) / ((B.y - A.y) || 1e-6); if (t < -0.05 || t > 1.04) continue; const tt = Math.min(1, Math.max(0, t));
          const cx = A.x + (B.x - A.x) * tt - ox, cz = A.z + (B.z - A.z) * tt - oz, al = cx * ux + cz * uz, pe = Math.abs(cx * uz - cz * ux), w = r + hc; if (al < 0 || pe >= w) continue;
          far = Math.max(far, now + (1 - s) * (al + r * Math.sqrt(1 - (pe / w) * (pe / w)) - now)); }
        PU[k * J1 + j] = far - now; }
      // (and it hangs from there as cloth does: what a knee carries forward carries what hangs under it, and its neighbours each
      //  side part of the way, instead of one chain poking out by itself with a fold either side)
      for (let k = 0; k < K; k++) PU[k * J1 + j] = Math.max(PU[k * J1 + j], 0.9 * (j > 1 ? PU[k * J1 + j - 1] : 0));
      for (let it = 0; it < 2; it++) { for (let k = 0; k < K; k++) PT2[k] = Math.max(PU[k * J1 + j], 0.5 * PU[k * J1 + j] + 0.27 * (PU[((k + 1) % K) * J1 + j] + PU[((k + K - 1) % K) * J1 + j])); for (let k = 0; k < K; k++) PU[k * J1 + j] = PT2[k]; }
      for (let k = 0; k < K; k++) { const o = (k * J1 + j) * 3, th = 2 * Math.PI * k / K + yaw, m = k * J1 + j; let q = PU[m]; if (C.sitK) { const was = PP[m], l = 1.5 * Math.min(dt, 1 / 20); q = Math.min(was + l, Math.max(was - l, q)); } PP[m] = q; if (q > 0) { T[o] += Math.sin(th) * q; T[o + 2] += Math.cos(th) * q; } } } }      // (getting up out of a seat, let out no faster than cloth falls: the thighs going from level to upright flicked it right out and back)
  seatCloth(this.r, C, T, N, J1, seen ? Math.min(dt, 1 / 20) : 1);      // (and sat down, on the seat and over its front edge, not down through it)
  onFloor(T, N, P[0].x, P[0].z, 0.008);      // (where it should hang, where that's down through the floor: lying on it)
  const h = Math.min(dt, 1 / 20);
  let snap = !seen || !C.live || !(h > 0);
  if (!snap) for (let m = 0; m < N; m += J1) if (Math.abs(T[m * 3] - X[m * 3]) + Math.abs(T[m * 3 + 2] - X[m * 3 + 2]) > 0.4) { snap = true; break; }      // (a jump: a teleport, sat down from across the room)
  if (snap) { X.set(T); PV.set(T); C.pt.set(T); C.live = seen; }
  else {
    const F = C.f, PT = C.pt; F[1] = h; F[2] = Math.exp(-2.5 * h); F[3] = 0.07 * kH; F[4] = 1.2 * h;
    for (let m = 0; m < N; m++) swings(C, H, m, J1);
    // (round the hem: neighbouring chains never spread more than 1.3 times as far apart as they hang at rest, so the cloth
    //  between them can't fan out into a stretched panel; then back within reach of where each should hang. Close round the
    //  legs that reach is nearly nothing, so there it stretches only as the skinning itself does, never more)
    for (let it = 0; it < 3; it++) for (let m = 0; m < N; m++) holds(C, m, J1, K);
    for (let m = 0; m < N; m++) within(C, m, J1);
    PT.set(T); if (C.sitK) seatSwing(this.r, C, X, T, N, J1); onFloor(X, N, P[0].x, P[0].z, 0.008);
  }
  // each point's turn: the dress's, swung so its rest line down the chain lies along where the chain should hang (the top
  // ring half of the way, so the waist above it turns smoothly into the cloth). The spring's own lag and swing only shift the
  // cloth, never turn it: turned about its chain on the outside, the dress's inside between the legs swung out through it)
  // (Folded right back on itself, as Karen's jumper is over her lap, that could turn over in a single frame as she got up: it goes round quickly instead, never at once)
  const Qd = this.Q[H.db], SW = C.sw || (C.sw = Array.from({ length: N }, () => new THREE.Quaternion())), most = 20 * h;
  C.f[5] = most; for (let m = 0; m < N; m++) turns(C, H, m, J1, Qd, snap);
};
// (what's done to each point of a hem, a little piece of its own for each: all in one long piece it was so big, and asked for so seldom, that the browser was minutes making it quick, and every sum in it
//  left a number behind till then. C.f: the numbers they share: how tall they are, the time gone by, how much of its swing it keeps, how far and how fast it can go, how far round)
function ends(rig, L, to) { for (let i = 0; i < L.length; i++) { const c = L[i], a = c.a, b = c.b; rig.D(c.i, _v3.set(a[0], a[1], a[2]), to[i][0]); rig.D(c.i, _v3.set(b[0], b[1], b[2]), to[i][1]); } }
function hangs(C, H, m, J1) { const M = C.M, T = C.t, kH = C.f[0];
    const w = C.wm[m], px = H.p[m * 3], py = H.p[m * 3 + 1], pz = H.p[m * 3 + 2]; let tx = 0, ty = 0, tz = 0;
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
        const dx = tx - (A.x + ax * t), dy = ty - (A.y + ay * t), dz = tz - (A.z + az * t), d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < r && d > 1e-6) { const k = r / d; tx = A.x + ax * t + dx * k; ty = A.y + ay * t + dy * k; tz = A.z + az * t + dz * k; } } }
    T[m * 3] = tx; T[m * 3 + 1] = ty; T[m * 3 + 2] = tz; }
function swings(C, H, m, J1) { const X = C.x, PV = C.pv, T = C.t, PT = C.pt, F = C.f, kH = F[0], h = F[1], drag = F[2], lim = F[3], vmax = F[4];
    const j = m % J1, o = m * 3;
      if (!j) { X[o] = T[o]; X[o + 1] = T[o + 1]; X[o + 2] = T[o + 2]; PV[o] = T[o]; PV[o + 1] = T[o + 1]; PV[o + 2] = T[o + 2]; return; }
      const f = 1 - Math.exp(-(26 - 3 * j) * h);      // (the pull to where it should hang: firmer high up, looser at the hem)
      for (let c = 0; c < 3; c++) { const x = X[o + c], v = (x - PV[o + c]) * drag; PV[o + c] = x; X[o + c] = x + v + (T[o + c] - x - v) * f; }
      // (and never faster than 1.2 m/s against where it should hang: a sudden turn can't fling it out)
      { const ex = X[o] - PV[o] - (T[o] - PT[o]), ey = X[o + 1] - PV[o + 1] - (T[o + 1] - PT[o + 1]), ez = X[o + 2] - PV[o + 2] - (T[o + 2] - PT[o + 2]), ev = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (ev > vmax) { const k = 1 - vmax / ev; X[o] -= ex * k; X[o + 1] -= ey * k; X[o + 2] -= ez * k; } }
      // (its length from the point above)
      const u = o - 3; let dx = X[o] - X[u], dy = X[o + 1] - X[u + 1], dz = X[o + 2] - X[u + 2]; const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, R = C.rest[m];
      if (L > 1.03 * R || L < 0.85 * R) { const k = Math.min(1.03 * R, Math.max(0.85 * R, L)) / L; X[o] = X[u] + dx * k; X[o + 1] = X[u + 1] + dy * k; X[o + 2] = X[u + 2] + dz * k; }
      // (off the legs)
      let room = Infinity;
      for (let ci = 0; ci < H.caps.length; ci++) { const A = C.cap[ci][0], B = C.cap[ci][1], rc = H.caps[ci].r;
        const ax = B.x - A.x, ay = B.y - A.y, az = B.z - A.z, t = Math.min(1, Math.max(0, ((X[o] - A.x) * ax + (X[o + 1] - A.y) * ay + (X[o + 2] - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        // (and never nearer the leg than where it should hang is, up to the leg's own thickness: a dress hanging close to the leg
        //  isn't left behind for the knee or calf to come through it)
        const tt = Math.min(1, Math.max(0, ((T[o] - A.x) * ax + (T[o + 1] - A.y) * ay + (T[o + 2] - A.z) * az) / (ax * ax + ay * ay + az * az || 1)));
        const e0 = T[o] - (A.x + ax * tt), e1 = T[o + 1] - (A.y + ay * tt), e2 = T[o + 2] - (A.z + az * tt), dT = Math.sqrt(e0 * e0 + e1 * e1 + e2 * e2), r = Math.max(rc, Math.min(0.98 * dT, H.caps[ci].own || 0));
        room = Math.min(room, dT - (H.caps[ci].own || rc));
        dx = X[o] - (A.x + ax * t); dy = X[o + 1] - (A.y + ay * t); dz = X[o + 2] - (A.z + az * t); const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < r && d > 1e-6) { const k = r / d; X[o] = A.x + ax * t + dx * k; X[o + 1] = A.y + ay * t + dy * k; X[o + 2] = A.z + az * t + dz * k; } }
      // (never far from where it should hang)
      // (as far as it hangs off the nearest leg's skin: a dress close round the calf or the back of the knee can't be left behind
      //  for the leg to come through it between the chains)
      dx = X[o] - T[o]; dy = X[o + 1] - T[o + 1]; dz = X[o + 2] - T[o + 2]; const e = Math.sqrt(dx * dx + dy * dy + dz * dz), lj = lim * j / H.J * Math.min(1, Math.max(0, room / (0.06 * kH)));
      if (e > lj) { const k = lj / e; X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; }
      C.lj[m] = lj;
    }
function holds(C, m, J1, K) { const X = C.x;
    const j = m % J1; if (!j) return; const q = ((Math.floor(m / J1) + 1) % K) * J1 + j, a = m * 3, b = q * 3;
      const dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), mx = RINGMAX * C.ring[m];
      if (d > mx) { const k = 0.5 * (d - mx) / d; X[a] += dx * k; X[a + 1] += dy * k; X[a + 2] += dz * k; X[b] -= dx * k; X[b + 1] -= dy * k; X[b + 2] -= dz * k; } }
function within(C, m, J1) { const X = C.x, T = C.t;
    if (!(m % J1)) return; const o = m * 3, dx = X[o] - T[o], dy = X[o + 1] - T[o + 1], dz = X[o + 2] - T[o + 2], e = Math.sqrt(dx * dx + dy * dy + dz * dz), lj = C.lj[m];
      if (e > lj) { const k = lj / e; X[o] = T[o] + dx * k; X[o + 1] = T[o + 1] + dy * k; X[o + 2] = T[o + 2] + dz * k; } }
function turns(C, H, m, J1, Qd, snap) { const T = C.t, SW = C.sw, most = C.f[5];
    const j = m % J1, a = j ? m - 1 : m, b = j ? m : m + 1;
    _v.set(H.p[b * 3] - H.p[a * 3], H.p[b * 3 + 1] - H.p[a * 3 + 1], H.p[b * 3 + 2] - H.p[a * 3 + 2]).applyQuaternion(Qd).normalize();
    _v2.set(T[b * 3] - T[a * 3], T[b * 3 + 1] - T[a * 3 + 1], T[b * 3 + 2] - T[a * 3 + 2]).normalize();
    _q.setFromUnitVectors(_v, _v2); if (!j) _q.slerp(_qI, 0.5); const a2 = snap ? 0 : SW[m].angleTo(_q); if (a2 > most) SW[m].slerp(_q, most / a2); else SW[m].copy(_q); C.q[m].copy(SW[m]).multiply(Qd); }
const _qI = new THREE.Quaternion(), RINGMAX = 1.3, SITOFF = 0.015;
// the twist of q about the axis ax (a unit vector), as a quaternion / an angle
function twistOf(q, ax, out) { const d = q.x * ax.x + q.y * ax.y + q.z * ax.z; out.set(ax.x * d, ax.y * d, ax.z * d, q.w); const l = out.length(); return l < 1e-6 ? out.set(0, 0, 0, 1) : out.set(out.x / l, out.y / l, out.z / l, out.w / l); }
function twistAngle(q, ax) { let d = q.x * ax.x + q.y * ax.y + q.z * ax.z, w = q.w; if (w < 0) { d = -d; w = -w; } return 2 * Math.atan2(d, w); }
