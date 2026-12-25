// QUALITY TIERS: how much detail the characters (and the picture round them) get, picked for the device when the game
// loads, changeable in SETTINGS (AUTO / ULTRA / HIGH / MEDIUM / LOW), and stepped down on AUTO if the frame rate drops.
//
//   ULTRA  (computers)      the characters smoothed (each triangle split in four, curved to the surface), a 4096 x 4096
//                           skin and cloth detail atlas made on the graphics chip at load (pores, weave), sharper texture
//                           filtering, a 4096 sun shadow map, soft contact shadows under everyone indoors, a finer picture
//   HIGH   (iPhone/iPad,    exactly the game as it was before tiers: same models, same textures (1024 skins on a phone),
//           Android)        same shadows, same picture
//   MEDIUM (Meta Quest)     the full models up close (as on HIGH); only people over ~6 m away swap to a lighter copy
//                           (half the triangles, made by meshoptimizer's simplifier, which keeps the shape and the
//                           texture seams). Quest 3 / 3S / Pro: 2048 skins with 1024 surface detail (Quest 2: 1024 / 512),
//                           a 1024 shadow map, only nearby people cast shadows
//   LOW    (the floor the   lighter again, 512 skins, a 512 shadow map, only people right by you cast shadows, no
//           auto-drop stops at) antialiasing (next load)
//
// What changes at once: the picture's resolution, the shadow map, who casts shadows, which model each person shows (built
// in quiet moments, a person at a time). What waits for the next game (place) loaded: the textures, the ULTRA smoothing
// and detail (they'd need new shaders: building one mid-game is a stutter), antialiasing.
//
// THE FRAME-RATE WATCH (AUTO only): the real frame rate, averaged over a few seconds, ignoring hitches (a frame over
// 0.25s: loading, a tab switch), the first seconds of play, and anything that isn't play (paused, a cut scene, the
// receipt, the loading screen). The target is the screen's own refresh rate: 72 on the Quest (the headset's frame rate
// in VR), the owner's 72 on fast screens, and on a 60Hz screen (most phones and laptops, which can never show more than
// 60) it only steps down when it falls clearly under 60. One step down at a time, at most every 10s, never back up mid-game.
import * as THREE from 'three';
import { ver, takeData, keepData } from './piccache.js';

export const TIERS = ['ultra', 'high', 'medium', 'low'];
const NAMES = { auto: 'AUTO', ultra: 'ULTRA', high: 'HIGH', medium: 'MEDIUM', low: 'LOW' };
const KEY = 'rs_quality';
const UA = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
const TOUCH = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
// a phone or tablet (the same test ragdoll.js always used for its phone-sized pictures)
export const PHONE = /iPhone|iPad|iPod|Android/i.test(UA) || (TOUCH > 1 && /Macintosh/.test(UA));
// a newer headset (Quest 3 / 3S / Pro: twice the graphics memory of a Quest 2): sharper skins there
export const BIG_HEADSET = /Quest 3|Quest Pro|Quest 3S/i.test(UA);

// meshoptimizer's simplifier (wasm, ~20 KB): the lighter far-off copies of each person. Loaded in the background; if it
// can't load, the older grid method below makes them instead.
let SIMP = null;
import('meshoptimizer/simplifier').then(async (m) => { await m.MeshoptSimplifier.ready; SIMP = m.MeshoptSimplifier; }).catch((e) => console.warn('quality: no simplifier', e));

// ---------------------------------------------------------------- which device is this?
export function detectTier({ ua = UA, touch = TOUCH, mem = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 0, cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 0 } = {}) {
  if (/OculusBrowser|\bQuest\b|Pacific|PicoBrowser|Wolvic|\bVR\b.*Safari/i.test(ua)) return 'medium';      // (a standalone headset)
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'high';                       // (iPadOS says it's a Mac, with touch)
  if (/Android/i.test(ua)) return (mem && mem <= 2) || (cores && cores <= 2) ? 'medium' : 'high';              // (a clearly weak Android)
  if (/Mobile|Tablet|Silk|KAIOS/i.test(ua)) return 'high';
  return 'ultra';
}
const urlQ = (() => { try { const q = new URLSearchParams(location.search).get('q'); return q && TIERS.includes(q.toLowerCase()) ? q.toLowerCase() : null; } catch (e) { return null; } })();
const stored = () => { try { const s = localStorage.getItem(KEY); return s && (s === 'auto' || TIERS.includes(s)) ? s : 'auto'; } catch (e) { return 'auto'; } };
// automated browsers (the test suite) play at HIGH, the game as it always was, unless a test asks for a tier with ?q=
const AUTOMATED = typeof navigator !== 'undefined' && !!navigator.webdriver;
export const DETECTED = detectTier();
const S = {
  choice: urlQ || (AUTOMATED && stored() === 'auto' ? 'high' : stored()),      // auto | a tier
  dropped: null,          // AUTO's own step down this page (a tier), if it made one
  live: null,             // the tier in force now
  build: null,            // the tier this page's textures and shaders were made at (fixed for the page)
  fxOff: false,           // AUTO's first step when the frame rate drops: the finishing touches (look.js) off, the tier kept
};
const autoTier = () => S.dropped || DETECTED;
const want = () => (S.choice === 'auto' ? autoTier() : S.choice);
S.live = S.build = want();
export const quality = {
  get tier() { return S.live; }, get buildTier() { return S.build; }, get choice() { return S.choice; }, detected: DETECTED,
};

// ---------------------------------------------------------------- what each tier means
// skin: biggest character picture side; normal: biggest surface-detail picture side; geo: the levels of detail, near to
// far ('sub' = smoothed, 'base' = the model as it is, a number = that share of its triangles), with where each ends (m)
const SPEC = {
  ultra: { skin: 4096, normal: 1e9, aniso: 16, pr: [1.25, 2], shadow: 4096, casters: Infinity, geo: [['sub', 4.5], ['base', Infinity]], blob: true, aa: true, xrScale: 1, post: true, soft: true },
  high: { skin: PHONE ? 1024 : 4096, normal: PHONE ? 512 : 1e9, aniso: PHONE ? 8 : 16, pr: [0, 1.75], shadow: 2048, casters: Infinity, geo: [['base', Infinity]], aa: true, xrScale: 1, post: true, soft: true },
  medium: { skin: BIG_HEADSET ? 2048 : 1024, normal: BIG_HEADSET ? 1024 : 512, aniso: 4, pr: [0, 1.25], shadow: 1024, casters: 9, geo: [['base', 6], [0.5, Infinity]], aa: true, xrScale: 1 },
  low: { skin: 512, normal: 256, aniso: 2, pr: [0, 1], shadow: 512, casters: 4, geo: [[0.3, 3.5], [0.14, Infinity]], aa: false, xrScale: 0.85 },
};
export const spec = (t = S.live) => SPEC[t] || SPEC.high;
// the pictures are made once per model when it loads: at the page's own tier
export const skinCaps = () => ({ skin: SPEC[S.build].skin, normal: SPEC[S.build].normal, aniso: SPEC[S.build].aniso });
export const antialias = () => SPEC[S.build].aa;
// THE FINISHING TOUCHES (look.js: soft shading in the corners, the glow on the lights, the grade): HIGH and ULTRA, phones
// and computers, unless AUTO has turned them off to keep the frame rate (never in a headset: main.js draws straight there)
export const postOn = () => !!spec(S.live).post && !S.fxOff;
// softer sun shadows (17 filtered samples spread over a few texels, not 4): chosen when the game loads (a new shader)
export const softShadows = () => !!SPEC[S.build].soft;
export function pixelRatio(t = S.live) { const [lo, hi] = spec(t).pr, d = (typeof window !== 'undefined' && window.devicePixelRatio) || 1; return Math.min(hi, Math.max(lo, d)); }

// ================================================================= THE CHARACTERS' SHAPES
// Every character's model goes through here once it's skinned (ragdoll.js loadModel). The model as it is ('base') is
// kept; the tier's levels are made from it (smoothed for ULTRA, lighter for MEDIUM/LOW), and each frame the mesh shows
// the level for how far away it is (the same material: no new shader, ever).
const RAGS = new Set(), TIMES = { sub: 0, dec: 0, detail: 0 };
export function charGeo(rag, geo) {
  if (rag.ownLevels) return geo;      // (the dream: the police come with their lighter copies already made: folk.js)
  const q = rag.qlod = { base: geo, sub: null, dec: new Map(), levels: null, cur: 0, tier: null };
  if (S.build === 'ultra') { const t0 = performance.now(); try { q.sub = subdividePN(geo); } catch (e) { console.warn('quality: smoothing', e); } TIMES.sub += performance.now() - t0; }
  setLevels(rag, S.live);
  RAGS.add(rag);
  return q.levels[0].geo;
}
// the model shells (shoes, a uniform) are made from the near model as it is (never a far one, never the smoothed one)
export const shellGeo = (rag) => (rag.qlod ? (rag.qlod.levels && typeof rag.qlod.levels[0].kind === 'number' ? rag.qlod.levels[0].geo : rag.qlod.base) : rag.mesh.geometry);
function levelGeo(q, kind) {
  if (kind === 'base') return q.base;
  if (kind === 'sub') return q.sub || q.base;
  let g = q.dec.get(kind); if (!g) { const t0 = performance.now(); g = decimate(q.base, kind); TIMES.dec += performance.now() - t0; q.dec.set(kind, g); } return g;
}
function setLevels(rag, tier) {
  const q = rag.qlod; if (!q) return;
  q.levels = spec(tier).geo.map(([kind, far]) => { const g = levelGeo(q, kind); g.userData.keep = true; return { kind, far, geo: g }; });
  q.tier = tier; q.cur = 0;
  // whatever's no longer one of its levels goes (from the graphics chip, and the lighter copies from memory too)
  const used = new Set(q.levels.map(l => l.geo));
  for (const [k, g] of [...q.dec]) if (!used.has(g)) { q.dec.delete(k); g.userData.keep = false; if (!g.userData.shared) g.dispose(); }      // (a simplified copy shares the model's points: disposing it would drop theirs too)
  for (const g of [q.base, q.sub]) if (g && !used.has(g)) { g.userData.keep = false; }
  if (rag.mesh && rag.mesh.geometry !== q.levels[0].geo) rag.mesh.geometry = q.levels[0].geo;
}
const _cp = new THREE.Vector3();
function updateLods(camPos) {
  for (const rag of RAGS) {
    const q = rag.qlod;
    if (!rag.group.parent || !q) { RAGS.delete(rag); if (q) for (const g of [q.base, q.sub, ...q.dec.values()]) if (g) { g.userData.keep = false; g.dispose(); } continue; }      // (gone: let its shapes go)
    if (q.tier !== S.live && !q.pending) continue;
    if (!rag.mesh || q.levels.length < 2) continue;
    const pb = rag.parts && rag.parts.pelvis && rag.parts.pelvis.body; if (!pb) continue; const at = rag.drawnAt || pb.position;      // (drawnAt: their picture's somewhere else, sat in a car: dream/riders.js)
    const d = Math.hypot(at.x - camPos.x, at.y - camPos.y, at.z - camPos.z) / Math.max(0.6, (rag.height || 1.75) / 1.75);
    let i = q.cur;
    while (i < q.levels.length - 1 && d > q.levels[i].far * 1.08) i++;      // (a little either way of the line: no flicking back and forth on it)
    while (i > 0 && d < q.levels[i - 1].far * 0.92) i--;
    if (i !== q.cur) { q.cur = i; rag.mesh.geometry = q.levels[i].geo; }
  }
}
// somebody's lighter shape for a long way off, and how far off that is (farcopy.js). A change of tier makes their levels again: it's put back the next time it's asked
export function farShape(rag, base, geo, far) {
  const q = rag.qlod; if (!q || q.base !== base || !q.levels || !q.levels.length) return; const L = q.levels, end = L[L.length - 1]; if (end.kind === 'far') { L[L.length - 2].far = far; return; }
  if (end.geo.index.count <= geo.index.count) return; geo.userData.keep = true; end.far = far; L.push({ kind: 'far', far: Infinity, geo });
}
// leaving a house (main.js): nobody in it is anybody's any more
export function detach() { for (const rag of RAGS) { const q = rag.qlod; if (q) for (const g of [q.base, q.sub, q.shadow, ...q.dec.values()]) if (g) g.userData.keep = false; } RAGS.clear(); relevel = []; SHADOW_SIG = SH.sig = NaN; SH.still.length = SH.moving.length = SH.late.length = 0; SH.in = new Map(); SH.next = null; for (const k of ['kept', 'spare']) if (SH[k]) { SH[k].dispose(); SH[k] = null; } if (BLOB) { BLOB.removeFromParent(); BLOB = null; } R = null; W.last = 0; W.list.length = 0; W.sum = 0; }
// a tier change mid-game: each person's levels remade, one person at a time (a lighter model takes a few ms to make)
let relevel = [];
function queueRelevel() { relevel = [...RAGS]; }
function relevelStep() { const rag = relevel.shift(); if (rag && rag.qlod && rag.group.parent) setLevels(rag, S.live); }

// ULTRA: every triangle split in four, the new corners lifted onto the curved surface the corners' normals describe
// (curved "PN" triangles), so outlines, heads, hands and fingers are rounder. Everything else on a new corner is the
// average of the edge's ends: texture position, the belly's shape, and the bone weights (the four biggest kept, adding
// up to one), so it bends with the skeleton exactly as the skin round it does.
export function subdividePN(geo, curve = 0.75) {
  if (!geo.index) return geo;
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, idx = geo.index.array;
  if (!N) return geo;
  // copies of one point (texture seams) share one curved normal and one new point per edge, so no seam can open
  const wid = new Int32Array(n), wmap = new Map(), wn = [];
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 8000) + ',' + Math.round(P.getY(i) * 8000) + ',' + Math.round(P.getZ(i) * 8000);
    let w = wmap.get(k); if (w === undefined) { w = wn.length / 3; wmap.set(k, w); wn.push(0, 0, 0); } wid[i] = w; wn[w * 3] += N.getX(i); wn[w * 3 + 1] += N.getY(i); wn[w * 3 + 2] += N.getZ(i); }
  for (let w = 0; w < wn.length; w += 3) { const l = Math.hypot(wn[w], wn[w + 1], wn[w + 2]) || 1; wn[w] /= l; wn[w + 1] /= l; wn[w + 2] /= l; }
  const edges = new Map(), mids = [];
  const T = idx.length / 3, out = new Uint32Array(T * 12);
  const mid = (a, b) => { const k = a < b ? a * n + b : b * n + a; let m = edges.get(k); if (m === undefined) { m = n + mids.length / 2; edges.set(k, m); mids.push(a < b ? a : b, a < b ? b : a); } return m; };
  for (let t = 0; t < T; t++) {
    const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a), o = t * 12;
    out[o] = a; out[o + 1] = ab; out[o + 2] = ca; out[o + 3] = ab; out[o + 4] = b; out[o + 5] = bc;
    out[o + 6] = ca; out[o + 7] = bc; out[o + 8] = c; out[o + 9] = ab; out[o + 10] = bc; out[o + 11] = ca;
  }
  const M = mids.length / 2, total = n + M, g = new THREE.BufferGeometry();
  const lerpAttr = (at, normalize) => {
    const k = at.itemSize, arr = new at.array.constructor(total * k);
    // (some are kept as whole numbers standing for 0 to 1, like the mark that tucks legs in under the clothes (legs.js): put back with
    //  setComponent, which knows. Written straight in, they all came out as nothing, and Sophie's leg showed through her dress)
    const out = new THREE.BufferAttribute(arr, k, at.normalized);
    for (let v = 0; v < n; v++) for (let c = 0; c < k; c++) out.setComponent(v, c, at.getComponent(v, c));
    for (let m = 0; m < M; m++) { const a = mids[m * 2], b = mids[m * 2 + 1]; let l = 0;
      for (let c = 0; c < k; c++) { const x = (at.getComponent(a, c) + at.getComponent(b, c)) * 0.5; out.setComponent(n + m, c, x); l += x * x; }
      if (normalize && l > 0) { l = Math.sqrt(l); for (let c = 0; c < k; c++) arr[(n + m) * k + c] /= l; } }
    return out;
  };
  for (const name of Object.keys(geo.attributes)) {
    if (name === 'skinIndex' || name === 'skinWeight' || name === 'position') continue;
    g.setAttribute(name, lerpAttr(geo.attributes[name], name === 'normal'));
  }
  // the curved new points (by the welded points and normals: both copies of a seam edge land on the same spot)
  { const arr = new Float32Array(total * 3);
    for (let v = 0; v < n; v++) { arr[v * 3] = P.getX(v); arr[v * 3 + 1] = P.getY(v); arr[v * 3 + 2] = P.getZ(v); }
    for (let m = 0; m < M; m++) { let a = mids[m * 2], b = mids[m * 2 + 1]; if (wid[a] > wid[b]) { const s = a; a = b; b = s; }
      const wa = wid[a] * 3, wb = wid[b] * 3, ax = P.getX(a), ay = P.getY(a), az = P.getZ(a), bx = P.getX(b), by = P.getY(b), bz = P.getZ(b);
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      const w12 = dx * wn[wa] + dy * wn[wa + 1] + dz * wn[wa + 2], w21 = -(dx * wn[wb] + dy * wn[wb + 1] + dz * wn[wb + 2]);
      const k = curve / 8;
      arr[(n + m) * 3] = (ax + bx) * 0.5 - k * (w12 * wn[wa] + w21 * wn[wb]);
      arr[(n + m) * 3 + 1] = (ay + by) * 0.5 - k * (w12 * wn[wa + 1] + w21 * wn[wb + 1]);
      arr[(n + m) * 3 + 2] = (az + bz) * 0.5 - k * (w12 * wn[wa + 2] + w21 * wn[wb + 2]); }
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); }
  // bone weights: both ends' weights shared half and half, the four biggest kept, adding up to one
  { const SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight;
    if (SI && SW) {
      const si = new SI.array.constructor(total * 4), sw = new Float32Array(total * 4);
      for (let v = 0; v < n; v++) for (let c = 0; c < 4; c++) { si[v * 4 + c] = SI.getComponent(v, c); sw[v * 4 + c] = SW.getComponent(v, c); }
      const acc = new Map();
      for (let m = 0; m < M; m++) { acc.clear();
        for (const e of [mids[m * 2], mids[m * 2 + 1]]) for (let c = 0; c < 4; c++) { const w = SW.getComponent(e, c); if (w > 0) { const b = SI.getComponent(e, c); acc.set(b, (acc.get(b) || 0) + w * 0.5); } }
        const top = [...acc].sort((x, y) => y[1] - x[1]).slice(0, 4), tot = top.reduce((s, x) => s + x[1], 0) || 1;
        for (let c = 0; c < 4; c++) { si[(n + m) * 4 + c] = top[c] ? top[c][0] : 0; sw[(n + m) * 4 + c] = top[c] ? top[c][1] / tot : 0; } }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    } }
  for (const name of Object.keys(geo.morphAttributes)) g.morphAttributes[name] = geo.morphAttributes[name].map(a => lerpAttr(a, false));
  g.morphTargetsRelative = geo.morphTargetsRelative;
  g.setIndex(new THREE.BufferAttribute(out, 1));
  return g;
}

// MEDIUM / LOW, the good way: meshoptimizer collapses the edges that change the shape least (flat cheeks and backs go
// first; noses, ears, fingers and the face's outline stay), and never pulls a texture seam apart. Only a new list of
// triangles is made: the points, their texture positions and bone weights are the original model's, shared.
// (FASTER LOADING: the lighter copy's triangles are kept on the device after the first time (piccache.js), keyed by the
// model's shape and this file: the next load just reads them back instead of simplifying everyone again)
// (the key: every point and every triangle of the shape (a triangle turned the other way round changes it, though the
// counts don't), and the code that makes the shape (ragdoll.js, the family's marks): any change makes it afresh)
const shapeFp = (geo) => { const p = geo.attributes.position.array, ix = geo.index.array; let h = 2166136261 | 0, k = 0x9e3779b9 | 0;
  for (let i = 0; i < p.length; i++) h = Math.imul(h ^ Math.round(p[i] * 1e4), 16777619);
  for (let i = 0; i < ix.length; i++) k = Math.imul(k ^ ix[i], 16777619);
  return p.length + ':' + (h >>> 0).toString(36) + ':' + ix.length + ':' + (k >>> 0).toString(36) + ':' + ver('js/ragdoll.js', 'js/xmas/family.js', 'js/squad.js'); };
function simplifyMesh(geo, share) {
  if (!geo.index) return null;
  try {
    const P = geo.attributes.position, n = P.count;
    const grp = 'lod|' + shapeFp(geo) + '|' + share, key = grp + '|' + ver('js/quality.js');
    let out = takeData(key);
    if (!out) { if (!SIMP) return null;
      const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = P.getX(i); pos[i * 3 + 1] = P.getY(i); pos[i * 3 + 2] = P.getZ(i); }
      const src = geo.index.array, idx = src instanceof Uint32Array ? src : new Uint32Array(src), T = idx.length / 3;
      const want = Math.max(3, Math.round(T * share) * 3);
      [out] = SIMP.simplify(idx, pos, 3, want, 0.05);
      if (out.length > want * 1.35) return null;      // (an unwelded model can get stuck: the grid method does those)
      keepData(key, grp, out); }
    const g = new THREE.BufferGeometry();
    for (const name of Object.keys(geo.attributes)) g.setAttribute(name, geo.attributes[name]);
    for (const name of Object.keys(geo.morphAttributes)) g.morphAttributes[name] = geo.morphAttributes[name];
    g.morphTargetsRelative = geo.morphTargetsRelative;
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? out : new Uint16Array(out), 1));
    g.userData.shared = true;
    return g;
  } catch (e) { console.warn('quality: simplify', e); return null; }
}
// MEDIUM / LOW, the fallback: a lighter model by gathering nearby points into one (a grid over the body, finer or coarser to keep the
// wanted share of triangles). Points are only gathered with others on the same bone (an arm never fuses to the body),
// and each kept point is a real point of the model with its own texture position and bone weights, so it's skinned
// exactly as before. Every copy of a point (texture seams) moves to the same spot, so nothing opens up.
export function decimate(geo, share) {
  if (!geo.index) return geo;
  const fine = simplifyMesh(geo, share); if (fine) return fine;
  const P = geo.attributes.position, n = P.count, idx = geo.index.array, T = idx.length / 3;
  const SI = geo.attributes.skinIndex, UV = geo.attributes.uv;
  geo.computeBoundingBox(); const bb = geo.boundingBox, size = bb.getSize(new THREE.Vector3());
  const bone = new Int32Array(n); for (let i = 0; i < n; i++) bone[i] = SI ? SI.getX(i) : 0;
  const run = (cell) => {
    const sp = new Map(), sid = new Int32Array(n), at = new Map(), aid = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const cx = Math.floor((P.getX(i) - bb.min.x) / cell), cy = Math.floor((P.getY(i) - bb.min.y) / cell), cz = Math.floor((P.getZ(i) - bb.min.z) / cell);
      const ks = ((cx * 2048 + cy) * 2048 + cz) * 64 + (bone[i] & 63);
      let s = sp.get(ks); if (s === undefined) { s = sp.size; sp.set(ks, s); } sid[i] = s;
      const ka = ks * 4096 + (UV ? Math.floor(UV.getX(i) * 48) * 64 + Math.floor(UV.getY(i) * 48) : 0);      // (a texture island never shares a point with another)
      let a = at.get(ka); if (a === undefined) { a = at.size; at.set(ka, a); } aid[i] = a;
    }
    let tris = 0; for (let t = 0; t < T; t++) { const a = aid[idx[t * 3]], b = aid[idx[t * 3 + 1]], c = aid[idx[t * 3 + 2]]; if (a !== b && b !== c && a !== c) tris++; }
    return { sid, aid, S: sp.size, A: at.size, tris };
  };
  // the cell size for the share wanted (halving the gap a few times)
  const area = 2 * (size.x * size.y + size.y * size.z + size.x * size.z);
  let lo = 0.001, hi = Math.sqrt(area / 50), best = null;
  for (let it = 0; it < 9; it++) { const c = Math.sqrt(lo * hi), r = run(c); if (r.tris > T * share) lo = c; else hi = c; if (!best || Math.abs(r.tris - T * share) < Math.abs(best.tris - T * share)) best = r; }
  const { sid, aid, S: NS, A: NA } = best;
  // each gathered point: the average spot of its points (shared by its copies), the real point nearest it for the rest
  const sum = new Float64Array(NS * 4);
  for (let i = 0; i < n; i++) { const s = sid[i] * 4; sum[s] += P.getX(i); sum[s + 1] += P.getY(i); sum[s + 2] += P.getZ(i); sum[s + 3]++; }
  const rep = new Int32Array(NA).fill(-1), repD = new Float64Array(NA).fill(Infinity);
  for (let i = 0; i < n; i++) { const s = sid[i] * 4, k = sum[s + 3], d = (P.getX(i) - sum[s] / k) ** 2 + (P.getY(i) - sum[s + 1] / k) ** 2 + (P.getZ(i) - sum[s + 2] / k) ** 2; const a = aid[i]; if (d < repD[a]) { repD[a] = d; rep[a] = i; } }
  const g = new THREE.BufferGeometry();
  for (const name of Object.keys(geo.attributes)) {
    const at = geo.attributes[name], k = at.itemSize, arr = new at.array.constructor(NA * k);
    const to = new THREE.BufferAttribute(arr, k, at.normalized); for (let a = 0; a < NA; a++) for (let c = 0; c < k; c++) to.setComponent(a, c, at.getComponent(rep[a], c));
    g.setAttribute(name, to);
  }
  { const p = g.attributes.position; for (let a = 0; a < NA; a++) { const s = sid[rep[a]] * 4, k = sum[s + 3]; p.setXYZ(a, sum[s] / k, sum[s + 1] / k, sum[s + 2] / k); } }
  for (const name of Object.keys(geo.morphAttributes)) g.morphAttributes[name] = geo.morphAttributes[name].map(at => {
    const k = at.itemSize, acc = new Float64Array(NS * k), arr = new Float32Array(NA * k);
    for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) acc[sid[i] * k + c] += at.getComponent(i, c);
    for (let a = 0; a < NA; a++) { const s = sid[rep[a]], cnt = sum[s * 4 + 3]; for (let c = 0; c < k; c++) arr[a * k + c] = acc[s * k + c] / cnt; }
    return new THREE.BufferAttribute(arr, k);
  });
  g.morphTargetsRelative = geo.morphTargetsRelative;
  const out = [], seen = new Set();
  for (let t = 0; t < T; t++) { const a = aid[idx[t * 3]], b = aid[idx[t * 3 + 1]], c = aid[idx[t * 3 + 2]]; if (a === b || b === c || a === c) continue;
    const m = Math.min(a, b, c), M = Math.max(a, b, c), key = (m * NA + (a + b + c - m - M)) * NA + M; if (seen.has(key)) continue; seen.add(key); out.push(a, b, c); }
  g.setIndex(new THREE.BufferAttribute(NA > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1));
  return g;
}

// ================================================================= ULTRA: SKIN AND CLOTH DETAIL
// A 4096 x 4096 detail atlas over each character's own texture layout (2048 on a phone or tablet set to ULTRA), drawn
// once on the graphics chip when the game loads (no files, nothing to download): skin gets pores and fine creases, clothes
// a woven texture. Each character's shader reads it, finds skin or cloth by the colour under it, and bends the light by
// it (and shades its little hollows), only up close: further off it averages away to the picture as it always was.
const DETAIL = { value: null }, DET_STR = { value: 0 };
const DETAIL_GLSL = `
  float rsDetShade = 1.0;
  #ifdef USE_NORMALMAP_TANGENTSPACE
  vec4 rsD = texture2D(uDetail, vNormalMapUv);
  if (uDetStr > 0.0 && rsD.r + rsD.g + rsD.b + rsD.a > 0.01) {      // (blank if the graphics chip has lost it: that leant every piece of cloth and skin its own way, in dark patches)
    vec3 rsC = diffuseColor.rgb; float rsL = dot(rsC, vec3(0.299, 0.587, 0.114));
    float rsSkin = smoothstep(0.03, 0.1, rsC.r - rsC.b) * step(rsC.g, rsC.r) * smoothstep(0.12, 0.25, rsL);
    vec2 rsN = mix(rsD.ba, rsD.rg, rsSkin) * 2.0 - 1.0;
    normal = normalize(normal + tbn * vec3(rsN * uDetStr * mix(0.9, 0.35, rsSkin), 0.0));
    rsDetShade = 1.0 + dot(rsN, vec2(-0.5, 0.8)) * uDetStr * mix(0.3, 0.1, rsSkin);
    diffuseColor.rgb *= rsDetShade;
  }
  #endif`;
export function charMat(mat) {
  if (S.build !== 'ultra') return mat;
  const base = mat.onBeforeCompile;
  mat.onBeforeCompile = function (sh, r) {
    base.call(this, sh, r);
    sh.uniforms.uDetail = DETAIL; sh.uniforms.uDetStr = DET_STR;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDetail; uniform float uDetStr;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + DETAIL_GLSL)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= rsDetShade;');
  };
  const key = base.toString() + '|rs-detail-1';
  mat.customProgramCacheKey = () => key;
  const a = SPEC.ultra.aniso; for (const t of [mat.map, mat.normalMap]) if (t) t.anisotropy = a;
  return mat;
}
const DETAIL_FRAG = `
  precision highp float; varying vec2 vUv; uniform float uSize;
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec2 h22(vec2 p) { float a = h21(p); return vec2(a, h21(p + a + 17.0)); }
  // value noise that repeats every 'per' cells
  float vnoise(vec2 p, float per) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    float a = h21(mod(i, per)), b = h21(mod(i + vec2(1, 0), per)), c = h21(mod(i + vec2(0, 1), per)), d = h21(mod(i + vec2(1, 1), per));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y); }
  // pores: the distance to the nearest of one scattered point per cell
  float pores(vec2 p, float per) { vec2 i = floor(p), f = fract(p); float d = 9.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), c = mod(i + o, per), r = h22(c) * 0.8 + 0.1;
      vec2 q = o + r - f; d = min(d, dot(q, q) * (0.6 + h21(c + 3.1))); }
    return d; }
  float skinH(vec2 uv) {
    float s = uSize, pr = s / 5.0;                                    // a pore every ~5 texels
    float h = -exp(-pores(uv * pr, pr) / 0.035) * 0.9;
    h += (vnoise(uv * s / 24.0, s / 24.0) - 0.5) * 0.9 + (vnoise(uv * s / 9.0, s / 9.0) - 0.5) * 0.45;
    float cr = vnoise(vec2(uv.x * s / 40.0, uv.y * s / 6.0), s / 40.0);   // fine creases
    h -= smoothstep(0.08, 0.0, abs(cr - 0.5)) * 0.35;
    return h; }
  float clothH(vec2 uv) {
    float per = uSize / 8.0; vec2 q = uv * per, i = floor(q), f = fract(q);      // a thread every ~8 texels, over and under
    float over = mod(i.x + i.y, 2.0);
    float wu = sqrt(max(0.0, sin(3.14159 * f.y))), wv = sqrt(max(0.0, sin(3.14159 * f.x)));
    float bend = sin(3.14159 * (over > 0.5 ? f.x : f.y));
    float h = max(wu * mix(0.55, 1.0, over) * (0.75 + 0.25 * (over > 0.5 ? bend : 1.0)), wv * mix(1.0, 0.55, over) * (0.75 + 0.25 * (over < 0.5 ? bend : 1.0)));
    h += (vnoise(uv * uSize / 2.0, uSize / 2.0) - 0.5) * 0.25 + (vnoise(uv * uSize / 64.0, uSize / 64.0) - 0.5) * 0.4;
    return h; }
  void main() { gl_FragColor = vec4(skinH(vUv), clothH(vUv), 0.0, 1.0); }`;
// (second pass: the heights' slopes, from the texels either side, as the two surface-detail normals)
const DETAIL_NORMALS = `
  precision highp float; varying vec2 vUv; uniform float uSize; uniform sampler2D uH;
  void main() {
    float e = 1.0 / uSize;
    vec2 l = texture2D(uH, vUv - vec2(e, 0)).rg, r = texture2D(uH, vUv + vec2(e, 0)).rg, d = texture2D(uH, vUv - vec2(0, e)).rg, u = texture2D(uH, vUv + vec2(0, e)).rg;
    vec2 sn = vec2(l.x - r.x, d.x - u.x) * 0.9, cn = vec2(l.y - r.y, d.y - u.y) * 0.8;
    sn /= max(1.0, length(sn)); cn /= max(1.0, length(cn));
    gl_FragColor = vec4(sn * 0.5 + 0.5, cn * 0.5 + 0.5);
  }`;
function makeDetail(renderer) {
  if (S.build !== 'ultra' || DETAIL.value) return;
  const size = PHONE ? 2048 : Math.min(4096, renderer.capabilities.maxTextureSize || 4096);
  const rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, colorSpace: THREE.NoColorSpace });
  rt.texture.anisotropy = SPEC.ultra.aniso; rt.texture.userData.keep = true;
  const hrt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, type: (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float')) ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, colorSpace: THREE.NoColorSpace });
  const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const m1 = new THREE.ShaderMaterial({ uniforms: { uSize: { value: size } }, vertexShader: VS, fragmentShader: DETAIL_FRAG, depthTest: false, depthWrite: false });
  const m2 = new THREE.ShaderMaterial({ uniforms: { uSize: { value: size }, uH: { value: hrt.texture } }, vertexShader: VS, fragmentShader: DETAIL_NORMALS, depthTest: false, depthWrite: false });
  const sc = new THREE.Scene(), cam = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m1); quad.frustumCulled = false; sc.add(quad);
  const was = renderer.getRenderTarget(), xr = renderer.xr.enabled, t0 = performance.now();
  try { renderer.xr.enabled = false; renderer.setRenderTarget(hrt); renderer.render(sc, cam); quad.material = m2; renderer.setRenderTarget(rt); renderer.render(sc, cam); } catch (e) { console.warn('quality: detail', e); }
  finally { renderer.setRenderTarget(was); renderer.xr.enabled = xr; }
  TIMES.detail = performance.now() - t0;
  m1.dispose(); m2.dispose(); quad.geometry.dispose(); hrt.dispose();
  DETAIL.value = rt.texture; DETAIL.rt = rt; DET_STR.value = 1;
}

// ================================================================= THE PICTURE: resolution, shadows, contact shadows
let R = null;      // { renderer, scene, camera, room }
export function attach(o) {
  R = o; S.t0 = now(); S.grace = 8;
  wrapShadows(o.renderer, o.scene);
  makeDetail(o.renderer);
  if (S.build === 'ultra' && !(o.room && o.room.shadows)) makeBlobs(o.scene);
  applyLive(true);
  try { window.__quality = API; } catch (e) {}
}
function applyLive(first) {
  if (!R) return;
  const r = R.renderer, sp = spec();
  if (!r.xr.isPresenting) { const pr = pixelRatio(); if (Math.abs(r.getPixelRatio() - pr) > 1e-3) r.setPixelRatio(pr); try { r.xr.setFramebufferScaleFactor(sp.xrScale); } catch (e) {} }
  const sun = R.room && R.room.shadows && R.room.sun;
  if (sun && sun.shadow) { const want = Math.min(sp.shadow, r.capabilities.maxTextureSize || 4096);
    if (sun.shadow.mapSize.x !== want) { sun.shadow.mapSize.set(want, want); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } }
  DET_STR.value = DETAIL.value && S.live === 'ultra' ? 1 : 0;
  if (BLOB) BLOB.visible = S.live === 'ultra';
  if (!first) queueRelevel();
}
// MEDIUM / LOW: only people near you cast a shadow (the sun's shadow map is drawn again every frame: each body in it is
// another draw of every triangle)
const _wp = new THREE.Vector3();
function updateCasters(camPos) {
  const lim = spec().casters;
  for (const rag of RAGS) { const m = rag.mesh; if (!m || !m.userData.shad) continue;      // (only those the level made cast one)
    const pb = rag.parts && rag.parts.pelvis && rag.parts.pelvis.body; if (!pb) continue;
    const on = lim === Infinity || Math.hypot(pb.position.x - camPos.x, pb.position.z - camPos.z) < lim;
    if (m.castShadow !== on) rag.group.traverse(o => { if (o.isSkinnedMesh || (o.isMesh && o.parent && o.parent.isBone)) o.castShadow = on; }); }
}
// THE SUN'S SHADOWS, SMOOTHER (every tier, nothing looks different):
//  - only drawn again when something that casts one has moved (or appeared, or gone): a still frame, a still house, no
//    second drawing of every caster just to get the same picture
//  - each person's shadow is drawn from a lighter copy of their own model (the same points and bones, about a third of the
//    triangles, made once each in the quiet moments after loading). At the shadow's sharpness (a couple of centimetres to a
//    texel) it's the same shadow, for a fraction of the work: nine 55k-triangle people were the biggest part of it
//  - the house itself hardly ever moves, so its part of the shadow is drawn once and kept: each picture that's copied in and
//    only what's moving (the people, Teddy, a chair in your hand, a door) is drawn on top, by the same depth test: the very
//    same shadow, without drawing the whole house again because the dog wagged his tail. (Up to MEDIUM's size of shadow map, a
//    headset's: copying a bigger one every picture costs a phone or computer more than drawing the house in it again)
//  - and when something in the house's part does move (a door opened, a mug picked up) the house isn't drawn again in that one picture: it was
//    the longest picture of a door opening, two to eight times over. What's come to rest is added to the kept one on its own. What's gone from
//    it: another's drawn, a little a picture (about a tenth of a second), and they change over once it's all there. Meanwhile whatever's
//    moving, or isn't in the kept one yet, is drawn every picture, so nothing's ever without its shadow
let SHADOW_SIG = NaN, SHADOW_SKIPS = 0, SHADOW_DRAWS = 0, SHADOW_SWAPS = 0, SHADOW_HOUSE = 0, SHADOW_BITS = 0;
const _sm = [], STILL = 45;      // (a thing's part of the house again once it's been still for this many pictures)
const SH = { still: [], moving: [], kept: null, sig: NaN, was: new WeakMap(), n: 0, light: NaN, in: new Map(), next: null, spare: null, late: [], f: 0 }, NONE = [], SOME = 14, MANY = 45000;      // (light: where the sun was when it was drawn; in: what's in it, and where each was; next: the one being drawn, SOME things or MANY triangles a picture; spare: what it's drawn on; f: which picture this is)
const kindRank = (o) => (o.isBatchedMesh ? 3 : o.isInstancedMesh ? 2 : o.isSkinnedMesh ? 1 : 0);
// where a caster is, as a number: any move, turn, new shape, or a copy moved within it, changes it
// (its lighter copy for a long way off (farcopy.js) counts as the same shape: finer than the shadow's own dots, so the house's part isn't drawn again for it)
function whereIs(o) {
  const e = o.matrixWorld.elements, g = o.geometry, p = g.attributes.position;
  let h = e[0] * 1.3 + e[1] * 1.7 + e[2] * 2.3 + e[5] * 2.9 + e[9] * 3.1 + e[12] * 3.7 + e[13] * 4.1 + e[14] * 4.7 + (g.userData.as || g.id) * 0.37 + (p ? p.version || 0 : 0) * 5.9;
  if (o.isSkinnedMesh && o.skeleton) { const b = o.skeleton.bones; for (let i = 0; i < b.length; i++) { const m = b[i].matrixWorld.elements; h += m[0] * 0.7 + m[4] * 1.1 + m[9] * 1.9 + m[12] * 2.3 + m[13] * 2.7 + m[14] * 3.3; } }
  if (o.morphTargetInfluences) for (const v of o.morphTargetInfluences) h += v * 5.3;
  if (o.isInstancedMesh) h += o.instanceMatrix.version * 7.7 + o.count * 0.53;
  if (o.isBatchedMesh) h += (o._matricesTexture ? o._matricesTexture.version : 0) * 7.7 + (o._visibilityChanged ? ++SH.n : 0);
  return h;
}
const KEEP_UP_TO = 1024;
// (a bigger map: just whether anything at all has moved)
function shadowSig(scene) {
  let h = 0, n = 0;
  scene.traverseVisible((o) => { if (!o.castShadow || !(o.isMesh || o.isPoints || o.isLine)) return; n++; const e = o.matrixWorld.elements;
    h += e[0] * 1.3 + e[1] * 1.7 + e[2] * 2.3 + e[5] * 2.9 + e[9] * 3.1 + e[12] * 3.7 + e[13] * 4.1 + e[14] * 4.7 + n * 1e-3;
    if (o.isSkinnedMesh && o.skeleton) { const b = o.skeleton.bones; for (let i = 0; i < b.length; i++) { const m = b[i].matrixWorld.elements; h += m[0] * 0.7 + m[4] * 1.1 + m[9] * 1.9 + m[12] * 2.3 + m[13] * 2.7 + m[14] * 3.3; } }
    if (o.morphTargetInfluences) for (const v of o.morphTargetInfluences) h += v * 5.3; });
  return h + n * 1e6;
}
// everything that casts a shadow, sorted into what's still and what's moving. Gives back a number for each lot
function sortCasters(scene, light) {
  SH.still.length = SH.moving.length = 0; SH.f++; let hs = 0, hm = 0;
  scene.traverseVisible((o) => { if (!o.castShadow || !(o.isMesh || o.isPoints || o.isLine)) return;
    const h = whereIs(o); let w = SH.was.get(o); if (!w) SH.was.set(o, w = { h, t: SH.kept ? 0 : STILL }); else if (w.h !== h) { w.h = h; w.t = 0; } else if (w.t < STILL) w.t++;
    if (o.isSkinnedMesh || w.t < STILL || o.customDepthMaterial) { SH.moving.push(o); hm += h * (1 + SH.moving.length * 1e-3); }      // (a plant in the wind sways in its own shader: it's always on the move)
    else { SH.still.push(o); w.f = SH.f; hs += h * (1 + SH.still.length * 1e-3); } });
  const l = light.matrixWorld.elements, c = light.shadow.camera.projectionMatrix.elements, t = light.target.matrixWorld.elements;
  const li = l[12] * 11.3 + l[13] * 12.7 + l[14] * 13.9 + t[12] * 15.1 + t[13] * 16.3 + t[14] * 17.9 + c[0] * 19.7 + c[5] * 21.1 + c[10] * 23.3 + c[12] * 25.7 + c[13] * 27.1;
  return [hs + SH.still.length * 1e6 + li, hm + SH.moving.length * 1e6, li];
}
// (a list of things, as the scene three.js's shadow drawing wants: each on its own, whatever's hung on it is in the list itself)
const asScene = (list) => ({ visible: true, layers: { test: () => false }, children: list });
const placeOf = (o) => SH.was.get(o).h, sizeOf = (o) => { const g = o.geometry; return (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3 * (o.isInstancedMesh ? o.count : 1); };
const target = (R0, m) => (R0 && R0.width === m.width && R0.height === m.height ? R0 : (R0 && R0.dispose(), new THREE.WebGLRenderTarget(m.width, m.height, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })));
// the kept one, a little nearer to how the house is now. true: it's just as it is now
function catchUp(sm, base, sun, cam, renderer) {
  const lights = [sun], map = sun.shadow.map, into = (rt, list, on) => { sun.shadow.map = rt; try { drawCasters(sm, base, lights, cam, renderer, list, on); } finally { sun.shadow.map = map; } }; let here = 0; SH.late.length = 0;
  for (const o of SH.still) if (SH.in.get(o) === placeOf(o)) here++; else SH.late.push(o);
  const gone = SH.in.size > here; let N = SH.next;
  if (!gone) { if (N) SH.next = null; if (!SH.late.length) return true; const L = SH.late.splice(0, SOME); into(SH.kept, L, true); for (const o of L) SH.in.set(o, placeOf(o)); return !SH.late.length; }
  if (!N) { SH.spare = target(SH.spare, map); N = SH.next = { list: SH.still.slice(), i: 0, in: new Map() }; }
  const L = [], first = N.i === 0; let t = 0; while (N.i < N.list.length && L.length < SOME && t < MANY) { const o = N.list[N.i++]; if (SH.was.get(o).f !== SH.f) continue; L.push(o); t += sizeOf(o); N.in.set(o, placeOf(o)); }
  if (L.length || first) { into(SH.spare, L, !first); SHADOW_BITS++; } if (N.i < N.list.length) return false;
  [SH.kept, SH.spare] = [SH.spare, SH.kept]; SH.in = N.in; SH.next = null; SH.late.length = 0; let n = 0; for (const o of SH.still) if (SH.in.get(o) === placeOf(o)) n++; else SH.late.push(o); return !SH.late.length && SH.in.size === n;
}
function drawCasters(sm, base, lights, cam, renderer, list, keepWhatsThere) {
  list.sort((a, b) => kindRank(a) - kindRank(b)); const kids = []; for (const o of list) { kids.push(o.children); o.children = NONE; }
  const clear = renderer.clear; if (keepWhatsThere) renderer.clear = () => {};
  try { base.call(sm, lights, asScene(list), cam); } finally { renderer.clear = clear; for (let i = 0; i < list.length; i++) list[i].children = kids[i]; }
}
// one drawing surface copied on to another of the same size, depth and all
function copySurface(renderer, from, to) {
  const P = renderer.properties, gl = renderer.getContext(), st = renderer.state;
  st.setScissorTest(false); st.bindFramebuffer(gl.READ_FRAMEBUFFER, P.get(from).__webglFramebuffer); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.get(to).__webglFramebuffer);
  gl.blitFramebuffer(0, 0, from.width, from.height, 0, 0, to.width, to.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
}
// the lighter copies stand in just for this drawing (the frame's own drawing has already taken the full models)
function lighter() { _sm.length = 0;
  for (const rag of RAGS) { const m = rag.mesh, q = rag.qlod; if (m && q && q.shadow && m.geometry === q.base && m.castShadow) { _sm.push(m); m.geometry = q.shadow; } }
  SHADOW_SWAPS += _sm.length; }
function fuller() { for (const m of _sm) m.geometry = m.userData.rag.qlod.base; }
// WHICH PROGRAM IT NEEDS, WORKED OUT ONCE. Thirty times a picture three.js was working out all over again which program on the chip a thing's drawn with, and
// getting the same answer. For two reasons:
//  - every shadow's drawn in one and the same material, whatever's casting it, so each time it went from a batch to a person to a plain shape it was asked again.
//    Here a batch, a lot of copies and a person each have one of their own, just the same in every way (only while the shadows are being drawn: nothing else sees it)
//  - a slip in this version of it (r170): it looks for a batch's colours under the wrong name (colorTexture), so a batch with none was asked about at every drawing
let casting = false; const DEPTHS = new Map();
const depthOf = (k) => { let m = DEPTHS.get(k); if (!m) DEPTHS.set(k, m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); return m; };
const holed = (m) => (Array.isArray(m) ? m.some(holed) : m.alphaTest > 0 || !!m.clippingPlanes || !!m.displacementMap);      // (three.js makes these one each itself)
const long = (a) => (a ? a.length : 0);
for (const [C, kind] of [[THREE.BatchedMesh, (o) => 'batch' + !!o._colorsTexture], [THREE.InstancedMesh, (o) => 'copies' + !!o.instanceColor + !!o.morphTexture + long(o.geometry.morphAttributes.position)],
  [THREE.SkinnedMesh, (o) => { const a = o.geometry.morphAttributes; return 'person' + long(a.position) + '.' + long(a.normal) + '.' + long(a.color); }]])
  Object.defineProperty(C.prototype, 'customDepthMaterial', { configurable: true, get() { return this.__depth || (casting && !holed(this.material) ? depthOf(kind(this)) : undefined); }, set(m) { this.__depth = m; } });
if (!('colorTexture' in THREE.BatchedMesh.prototype)) Object.defineProperty(THREE.BatchedMesh.prototype, 'colorTexture', { configurable: true, get() { return this._colorsTexture; } });
function wrapShadows(renderer, scene) {
  const sm = renderer && renderer.shadowMap; if (!sm || sm.__xmWrapped) return; sm.__xmWrapped = true;
  const base0 = sm.render, base = function (...a) { casting = true; try { return base0.apply(this, a); } finally { casting = false; } };
  sm.render = function (lights, sc, cam) {
    if (!sm.enabled || !lights || !lights.length) return base.call(this, lights, sc, cam);
    if (SH.off || lights.length > 1 || !lights[0].isDirectionalLight || !lights[0].shadow) return base.call(this, lights, sc, cam);      // (only ever the sun here)
    const sun = lights[0], P = renderer.properties, map = sun.shadow.map, K = SH.kept;
    if (sun.shadow.mapSize.x > KEEP_UP_TO) { const sig = shadowSig(sc); if (map && sig === SHADOW_SIG) { SHADOW_SKIPS++; return; } SHADOW_SIG = sig; SHADOW_DRAWS++; if (K) { K.dispose(); SH.kept = null; SH.sig = NaN; if (SH.spare) { SH.spare.dispose(); SH.spare = null; } }
      lighter(); try { return base.call(this, lights, sc, cam); } finally { fuller(); } }
    const [hs, hm, li] = sortCasters(sc, sun);
    const ready = map && K && K.width === map.width && K.height === map.height && P.get(K).__webglFramebuffer && P.get(map).__webglFramebuffer, sig = hs + hm * 1.618;
    if (ready && hs === SH.sig && sig === SHADOW_SIG) { SHADOW_SKIPS++; return; }
    SHADOW_SIG = sig; SHADOW_DRAWS++;
    lighter(); try {
      if (!ready || li !== SH.light) {      // (the first time, or the sun's moved: all of the house's part)
        SHADOW_HOUSE++; drawCasters(this, base, lights, cam, renderer, SH.still, false); const m = sun.shadow.map; SH.kept = target(SH.kept, m); if (!P.get(SH.kept).__webglFramebuffer) renderer.initRenderTarget(SH.kept);
        copySurface(renderer, m, SH.kept); SH.sig = hs; SH.light = li; SH.next = null; SH.late.length = 0; SH.in = new Map(); for (const o of SH.still) SH.in.set(o, placeOf(o));
      } else { SH.sig = hs === SH.sig || catchUp(this, base, sun, cam, renderer) ? hs : NaN; copySurface(renderer, SH.kept, map); for (const o of SH.late) SH.moving.push(o); }      // (something in the house has moved, or come to rest: a little of it)
      if (SH.moving.length) drawCasters(this, base, lights, cam, renderer, SH.moving, true);
      else renderer.setRenderTarget(renderer.getRenderTarget(), renderer.getActiveCubeFace(), renderer.getActiveMipmapLevel());
    } finally { fuller(); }
  };
}
const SHADES = new Map();
// a person's shadow copy: their model with about a third of the triangles (the same points: nothing extra on the chip but an index)
function makeShadowGeo(rag) {
  const q = rag.qlod; if (!q || q.shadow !== undefined || !SIMP || !q.base.index) return false;
  q.shadow = null;
  try { const geo = q.base, P = geo.attributes.position, n = P.count, len = geo.index.count;
    // (worked out once for each person's shape: the next house has the same people in it. kept on the device too, like the lighter copies above)
    const grp = 'shade|' + shapeFp(geo), key = grp + '|' + ver('js/quality.js'); let out = SHADES.get(key) || takeData(key);
    if (!out) { const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = P.getX(i); pos[i * 3 + 1] = P.getY(i); pos[i * 3 + 2] = P.getZ(i); }
      const src = geo.index.array, idx = src instanceof Uint32Array ? src : new Uint32Array(src), want = Math.max(3, Math.round(len / 3 * 0.33) * 3);
      [out] = SIMP.simplify(idx, pos, 3, want, 0.01); keepData(key, grp, out); }
    SHADES.set(key, out);
    if (out.length > len * 0.7) return true;      // (couldn't get it much lighter without changing its outline: the full model it is)
    const g = new THREE.BufferGeometry();
    for (const name of Object.keys(geo.attributes)) g.setAttribute(name, geo.attributes[name]);
    for (const name of Object.keys(geo.morphAttributes)) g.morphAttributes[name] = geo.morphAttributes[name];
    g.morphTargetsRelative = geo.morphTargetsRelative; g.setIndex(new THREE.BufferAttribute(n > 65535 ? out : new Uint16Array(out), 1));
    g.userData.shared = true; g.userData.keep = true; if (geo.boundingSphere) g.boundingSphere = geo.boundingSphere; if (geo.boundingBox) g.boundingBox = geo.boundingBox;
    q.shadow = g; rag.mesh.userData.rag = rag;
  } catch (e) { console.warn('quality: shadow copy', e); }
  return true;
}
// (behind the headset's hallway: everyone's made there and then, one at a time, rather than one a picture once you're in the house)
export async function readyShadows(rest) { if (SIMP && R && R.room && R.room.shadows) for (const rag of [...RAGS]) if (rag.mesh && inHouse(rag) && makeShadowGeo(rag)) await rest(); }
// (not the copies of people stood in a studio for the family photos: they never cast one)
const inHouse = (rag) => { let o = rag.group; while (o.parent) o = o.parent; return o === R.scene; };
export const shadowStats = () => ({ skips: SHADOW_SKIPS, draws: SHADOW_DRAWS, house: SHADOW_HOUSE, bits: SHADOW_BITS, still: SH.still.length, moving: SH.moving.length, swaps: SHADOW_SWAPS, copies: [...RAGS].filter(r => r.qlod && r.qlod.shadow).length });
// ULTRA indoors (no sun): a soft contact shadow on the floor under everyone, all of them in one draw
let BLOB = null; const BLOB_N = 32;
function makeBlobs(scene) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.userData.keep = true;
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mat.userData.keep = true;
  BLOB = new THREE.InstancedMesh(geo, mat, BLOB_N); BLOB.name = 'contact shadows'; BLOB.frustumCulled = false; BLOB.renderOrder = -1; BLOB.raycast = () => {};
  const m = new THREE.Matrix4().makeTranslation(0, -1000, 0); for (let i = 0; i < BLOB_N; i++) BLOB.setMatrixAt(i, m);
  scene.add(BLOB);
}
const _bm = new THREE.Matrix4(), _bq = new THREE.Quaternion(), _bs = new THREE.Vector3(), _bp = new THREE.Vector3();
function updateBlobs() {
  if (!BLOB || !BLOB.visible) return;
  let i = 0; const fl = R.room && R.room.floorAt;
  for (const rag of RAGS) { if (i >= BLOB_N) break; const m = rag.mesh; if (!m || !rag.group.visible || !m.visible || (m.material && (m.material.transparent || m.material.opacity < 1))) continue;
    let vis = true; for (let p = rag.group.parent; p; p = p.parent) if (!p.visible) { vis = false; break; } if (!vis) continue;
    const pb = rag.parts && rag.parts.pelvis && rag.parts.pelvis.body; if (!pb) continue;
    const x = pb.position.x, z = pb.position.z, y = (fl ? fl(x, z) || 0 : 0), up = Math.max(0, pb.position.y - y - rag.standHeight * 0.5), k = (rag.height || 1.75) / 1.75;
    const s = Math.max(0.2, 0.95 - up * 0.5) * k;
    _bm.compose(_bp.set(x, y + 0.006, z), _bq.identity(), _bs.set(s * 0.95, 1, s * 0.95)); BLOB.setMatrixAt(i++, _bm); }
  _bm.makeTranslation(0, -1000, 0); for (let j = i; j < BLOB_N; j++) BLOB.setMatrixAt(j, _bm);
  BLOB.instanceMatrix.needsUpdate = true;
}

// ================================================================= THE FRAME-RATE WATCH
let now = () => performance.now();
// the screen's own refresh rate, from the browser's frame timing while the menu and loading screen are up
const HZ = { value: 60, samples: [] };
const SNAP = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];
export const snapHz = (hz) => SNAP.reduce((b, s) => Math.abs(s - hz) < Math.abs(b - hz) ? s : b, 60);
export function estimateHz(intervals) { const v = intervals.filter(x => x > 2 && x < 60).sort((a, b) => a - b); if (v.length < 8) return 60; return snapHz(1000 / v[Math.floor(v.length / 2)]); }
if (typeof requestAnimationFrame !== 'undefined') { let last = 0, n = 0; const tick = (t) => { if (last) HZ.samples.push(t - last); last = t; if (++n < 90) requestAnimationFrame(tick); else HZ.value = estimateHz(HZ.samples); }; requestAnimationFrame(tick); }
// the frame rate it steps down under: the owner's 72 (a Quest, a fast screen), clearly under 60 on a 60Hz screen
export function dropBelow(hz) { return hz >= 70 ? 72 * 0.94 : hz * 0.92; }
const targetHz = () => { const r = R && R.renderer; if (r && r.xr.isPresenting) { const s = r.xr.getSession && r.xr.getSession(); return (s && s.frameRate) || 72; } return HZ.value; };
const W = { last: 0, sum: 0, n: 0, list: [], nextCheck: 0, cool: 0 };
const WINDOW = 3, COOLDOWN = 10;
export function frame(simDt, busy, cam) {
  if (!R) return;
  if (relevel.length) relevelStep();
  else if (SIMP && R.room && R.room.shadows) for (const rag of RAGS) if (rag.mesh && inHouse(rag) && makeShadowGeo(rag)) break;      // (one person's shadow copy a frame, until everyone has one)
  const c = cam || R.camera; c.getWorldPosition(_cp);
  updateLods(_cp); updateCasters(_cp); updateBlobs();
  if (simDt != null) return;      // (a test stepping the game by hand: no real frames to time)
  const t = now(), dt = W.last ? (t - W.last) / 1000 : 0; W.last = t;
  if (S.choice !== 'auto' || busy || document.hidden) { W.list.length = 0; W.sum = 0; W.grace = Math.max(W.grace || 0, 2); return; }
  if (S.grace > 0) { S.grace -= Math.min(dt, 0.25) * (R.renderer && R.renderer.xr.isPresenting ? 0.4 : 1); return; }       // (the first seconds of play: 20 in a headset, so a slow start's never taken for how it runs)
  if (W.grace > 0) { W.grace -= Math.min(dt, 0.25); return; }       // (and just after anything that isn't play)
  if (W.cool > 0) W.cool -= Math.min(dt, 0.25);
  if (!dt || dt > 0.25) return;                                        // (a hitch: loading something, a tab switch)
  W.list.push(dt); W.sum += dt; while (W.sum > WINDOW && W.list.length > 1) W.sum -= W.list.shift();
  if (W.sum < WINDOW * 0.95 || W.cool > 0) return;
  const fps = W.list.length / W.sum; W.fps = fps;
  if (fps < dropBelow(targetHz())) stepDown(fps);
}
function stepDown(fps) {
  if (postOn()) { S.fxOff = true; W.cool = COOLDOWN; W.list.length = 0; W.sum = 0; S.drops = (S.drops || 0) + 1; refreshUI(); console.log('quality: finishing touches off at', Math.round(fps), 'fps'); return; }      // (first the effects, the tier kept)
  const i = TIERS.indexOf(S.live); if (i < 0 || i >= TIERS.length - 1) return;
  S.dropped = TIERS[i + 1]; S.live = S.dropped; W.cool = COOLDOWN; W.list.length = 0; W.sum = 0; S.drops = (S.drops || 0) + 1;
  applyLive(); refreshUI();
  // (no pop-up: the owner doesn't want a 'quality lowered' notice)
  console.log('quality: stepped down to', S.live, 'at', Math.round(fps), 'fps');
}

// ================================================================= SETTINGS
export function setChoice(c) {
  if (c !== 'auto' && !TIERS.includes(c)) return;
  S.choice = c; S.dropped = null; S.fxOff = false; try { localStorage.setItem(KEY, c); } catch (e) {}
  const was = S.live; S.live = want();
  if (was !== S.live) applyLive();
  refreshUI();
  return { tier: S.live, nextGame: needsReload() };
}
const needsReload = () => S.live !== S.build && (S.live === 'ultra' || S.build === 'ultra' || spec(S.live).skin !== spec(S.build).skin);
const ORDER = ['auto', 'ultra', 'high', 'medium', 'low'];
const label = () => `✨ QUALITY: ${S.choice === 'auto' ? 'AUTO · ' + NAMES[S.live] : NAMES[S.choice]}${spec(S.live).post && S.fxOff ? ' (EFFECTS OFF)' : ''}`;
function refreshUI() {
  if (typeof document === 'undefined') return;
  for (const id of ['set-quality', 'pause-quality']) { const b = document.getElementById(id); if (b) b.textContent = label(); }
  const nt = document.getElementById('set-quality-note'); if (nt) nt.textContent = noteText();
}
const noteText = () => (needsReload() && R ? `Characters switch to ${NAMES[S.live]} detail at the next game` : S.choice === 'auto' ? `AUTO picked ${NAMES[DETECTED]} for this device (steps down if it can't keep up)` : 'Your choice: AUTO picks for this device');
function cycle() {
  const c = ORDER[(ORDER.indexOf(S.choice) + 1) % ORDER.length], r = setChoice(c);
  if (R) toast(r.nextGame ? `Quality: ${NAMES[c]}. Characters change at the next game` : `Quality: ${NAMES[c]}`);
}
function wire() {
  for (const id of ['set-quality', 'pause-quality']) { const b = document.getElementById(id); if (b && !b.__q) { b.__q = true; b.addEventListener('click', cycle); } }
  refreshUI();
}
if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire(); }
let toastT = 0;
function toast(msg) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('q-toast');
  if (!el) { el = document.createElement('div'); el.id = 'q-toast'; el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:90;max-width:calc(100vw - 32px);box-sizing:border-box;padding:8px 14px;border-radius:12px;background:rgba(17,20,40,0.92);border:2px solid #ffd400;color:#fff;font:700 13px Arial,sans-serif;text-align:center;pointer-events:none;transition:opacity .3s;opacity:0';
    document.body.appendChild(el); }
  el.textContent = '✨ ' + msg; el.style.opacity = '1'; clearTimeout(toastT); toastT = setTimeout(() => { el.style.opacity = '0'; }, 3200);
  S.lastToast = msg;
}

// for tests and the developer: what's going on
const API = {
  get times() { return { sub: Math.round(TIMES.sub), dec: Math.round(TIMES.dec), detail: Math.round(TIMES.detail) }; },
  get state() { return { choice: S.choice, tier: S.live, build: S.build, detected: DETECTED, dropped: S.dropped, drops: S.drops || 0, post: postOn(), fxOff: S.fxOff, hz: HZ.value, fps: W.fps || 0, toast: S.lastToast || '' }; },
  setChoice, detectTier, dropBelow, estimateHz, frame, spec,
  setClock(f) { now = f || (() => performance.now()); W.last = 0; },
  setHz(h) { HZ.value = h; },
  resetWatch() { S.fxOff = false; S.grace = 0; W.grace = 0; W.cool = 0; W.list.length = 0; W.sum = 0; W.last = 0; },
  // every character's triangles (the level showing now, and each level)
  shadows: () => shadowStats(), keepShadows(on) { SH.off = !on; SH.sig = SH.light = SHADOW_SIG = NaN; },      // (off: everything drawn into the shadow every picture, to compare)
  chars() { return [...RAGS].filter(r => r.qlod && r.mesh).map(r => ({ id: r.qlodId || '', tris: r.mesh.geometry.index.count / 3, levels: r.qlod.levels.map(l => ({ kind: l.kind, far: l.far, tris: l.geo.index.count / 3 })), cur: r.qlod.cur, base: r.qlod.base.index.count / 3 })); },
  detail: () => (DETAIL.value ? DETAIL.value.image.width || DETAIL.rt.width : 0),
  blobs: () => !!(BLOB && BLOB.visible),
};
try { if (typeof window !== 'undefined') window.__quality = API; } catch (e) {}
