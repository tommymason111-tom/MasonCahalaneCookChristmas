// Character ragdoll: 11 rigid bodies (pelvis, chest, head, upper/lower arms,
// upper/lower legs) with realistic joints.
//
// Standing / walking ('anim' mode): the bodies are kinematic and follow an
// animated pose exactly (forward kinematics), so characters look and move like
// normal people — no wobble, no flop.
// Knocked out / grabbed ('ragdoll' mode): the bodies go dynamic and it is a
// normal limp ragdoll — elbows and
// knees are hinges that only bend the right way, every joint has swing and
// twist limits, and joint friction + damping make it drop like a heavy body
// instead of rippling like jelly. Getting up ('blend' mode) smoothly blends from
// wherever the body landed back into the animated pose.
//
// The visual model can be Tommy's scanned mesh (auto-skinned to one bone per
// body) or a procedural character built from shapes (see squad.js).
import { stand, shift, about, bend, shrink, apart, TURN } from './bonesums.js';
import * as THREE from 'three';
const _hm = new THREE.Matrix4(), _hm2 = new THREE.Matrix4(), _hm3 = new THREE.Matrix4(), _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _hq2 = new THREE.Quaternion(), _hs = new THREE.Vector3();
// a rotation q about the point p, as a matrix
const _pmR = new THREE.Matrix4(), _pmT = new THREE.Matrix4();
const _dp = new THREE.Vector3(), _dv1 = new THREE.Vector3(), _dv2 = new THREE.Vector3(), _dv3 = new THREE.Vector3(), _dq = new THREE.Quaternion(), _dqI = new THREE.Quaternion();      // (the dress's spring)
const _hw = new THREE.Matrix4();
const pivotM = (p, q) => _hm3.makeTranslation(p.x, p.y, p.z).multiply(_pmR.makeRotationFromQuaternion(q)).multiply(_pmT.makeTranslation(-p.x, -p.y, -p.z));
import * as CANNON from 'cannon-es';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { fetch } from './line.js';      // (each in its turn)
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
// (the family scans are shipped compressed: meshopt, quantized ints. Every attribute is turned back into plain floats before the skinning works on it)
export function toFloat(geo) { for (const k of Object.keys(geo.attributes)) { const a = geo.attributes[k]; if (a.array instanceof Float32Array && !a.normalized && !a.isInterleavedBufferAttribute) continue;
    const n = a.count, sz = a.itemSize, out = new Float32Array(n * sz); for (let i = 0; i < n; i++) { out[i * sz] = a.getX(i); if (sz > 1) out[i * sz + 1] = a.getY(i); if (sz > 2) out[i * sz + 2] = a.getZ(i); if (sz > 3) out[i * sz + 3] = a.getW(i); }
    geo.setAttribute(k, new THREE.BufferAttribute(out, sz)); }
  return geo; }
import { naturalShoulders } from './shoulders.js';
import { characterGroup, GROUP } from './physics.js';
import { skinCaps, charGeo, charMat, shellGeo, quality } from './quality.js';      // (QUALITY TIERS: quality.js)
import { getData, keepData, ver } from './piccache.js';
import * as famtex from './famtex.js';      // (phones and headsets: each person's pictures ready-made for the graphics chip)
import { picOf } from './famtex.js';
import { SMALL_DEVICE } from './letgo.js';
import { Rig, refineSkin, underlayMesh, rigSpec } from './rig.js';      // (THE FINE RIG: the bones between the parts, rig.js)
import { clothMeshes, pixels as clothPixels } from './skirt.js';      // (a long dress rebuilt as cloth: skirt.js)
import { partsIn, legWeights, shortsWeights, underMarks, neckMarks, tuckLining, ironOut, UNDER, OVER, CLOTH } from './legs.js';      // (legs and clothes marked in the model's own file: legs.js)
import { texSampler, hemSplit, handCut, handWeights, armSeparate } from './segment.js';      // (body parts told apart by the scan's shape and picture: segment.js)
const NO_SHOULDERS = typeof location !== 'undefined' && /[?&]shoulders=0\b/.test(location.search);      // (?shoulders=0: without shoulders.js, to compare, and for tools/shoulders.py to measure from)
const NO_RIG = typeof location !== 'undefined' && /[?&]rig=0\b/.test(location.search);      // (?rig=0: without it, to compare)
// FASTER LOADING: Ragdoll.pace (main.js sets it) is awaited between the big steps of skinning someone, so a person
// skinned while you're already playing takes a frame's slice at a time instead of one long stop
const pace = () => (Ragdoll.pace ? Ragdoll.pace() : null);
// the finished skin's own state kept as plain numbers (vectors and turns as short lists): anything else means it's not kept
const freeze = (v) => { if (v == null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') return v;
  if (ArrayBuffer.isView(v)) return v.slice(); if (v.isVector3) return { __v3: [v.x, v.y, v.z] }; if (v.isQuaternion) return { __q: [v.x, v.y, v.z, v.w] };
  if (Array.isArray(v)) return v.map(freeze); if (typeof v === 'object' && v.constructor === Object) { const o = {}; for (const k in v) o[k] = freeze(v[k]); return o; }
  throw new Error('not plain'); };
const thaw = (v) => { if (v == null || typeof v !== 'object') return v; if (ArrayBuffer.isView(v)) return v; if (Array.isArray(v)) return v.map(thaw);
  if (v.__v3) return new THREE.Vector3(...v.__v3); if (v.__q) return new THREE.Quaternion(...v.__q); const o = {}; for (const k in v) o[k] = thaw(v[k]); return o; };
// (the parts and their bones: the finishing steps mustn't have changed them, or what's kept wouldn't be the whole story)
const finGuard = (r) => { try { return JSON.stringify([r.defs.map(d => [d.name, d.a, d.b, d.r, d.parent]), Object.keys(r.parts)]); } catch (e) { return Math.random(); } };
const finGeo = (F) => { const g = new THREE.BufferGeometry(); for (const a of F.attrs) g.setAttribute(a.name, new THREE.BufferAttribute(a.array, a.itemSize, a.normalized));
  if (F.index) g.setIndex(new THREE.BufferAttribute(F.index, 1)); for (const gr of F.groups || []) g.addGroup(gr.start, gr.count, gr.materialIndex); return g; };
function finPut(key, url, geo, sk, r, before, guard0, pre) { try {
  if (finGuard(r) !== guard0 || (geo.morphAttributes && Object.keys(geo.morphAttributes).length)) return;
  const state = {}; for (const [k, v] of Object.entries(r)) { if (before.has(k) && before.get(k) === v) continue; if (k === '_lum' || k === '_lumPic' || k === '_webTex' || k === '_clothTex') continue; state[k] = freeze(v); }
  keepData(key, 'fin|' + url, { attrs: Object.entries(geo.attributes).map(([name, a]) => ({ name, array: a.array.slice(), itemSize: a.itemSize, normalized: a.normalized })),
    index: geo.index ? geo.index.array.slice() : null, groups: geo.groups.map(g => ({ ...g })), pre, si: sk.skinIndex.slice(), sw: sk.skinWeight.slice(), state });
} catch (e) {} }

// THE SKIN'S OWN LOWEST POINTS (so a body lying on the floor lies ON it): for each part, the points of its skin furthest out
// in each of 26 directions (its corners, as near as matters), from where they're scanned, relative to the part. The
// collision shapes are a little slimmer than the scans in places (a puff sleeve, a big jumper, a hip), and lying on the
// floor the skin went up to 5 cm into it. Every bit of the skin counts, with whichever part carries most of it (the rings round
// the joints, the hips under a dress: rig.js's fine bones ride on those), but not a skirt's own cloth, which lies on the floor by
// itself (skirt.js onFloor). The feet have theirs from the ankle, two more lists after the parts' (footPose turns them: limpFeet)
function skinLowPoints(r, geo, SI, SW) {
  const P = geo.attributes.position, n = P.count, D = r.defs, nd = D.length, EB = r.extraBones || [], nc = nd + EB.length, FA = r.footAxes || {}, feet = ['lLegL', 'lLegR'], part = (name) => D.findIndex(d => d.name === name);
  // (which list each bone's skin goes to: a part's, a foot's, or none; a ring between two parts is the nearer one's)
  const map = [], spec = r.fineRig !== false && !NO_RIG && !r.rigid ? rigSpec(r) : null; for (let k = 0; k < nd; k++) map[k] = k;
  EB.forEach((eb, j) => { map[nd + j] = eb.kind === 'foot' && FA[eb.name] ? nd + feet.indexOf(eb.name) : part(eb.name); });
  if (spec) for (const b of spec.bones) map[b.i] = b.kind === 'cloth' ? -1 : map[b.kind === 'fan' ? (b.t > 0.5 ? b.C : b.P) : b.kind === 'swing' ? b.T : b.kind === 'bulge' && b.B == null ? b.U : b.B] ?? -1;
  const L = nd + 2, at0 = (k) => k < nd ? D[k].center : FA[feet[k - nd]] && FA[feet[k - nd]].ankle, sum = new Float32Array(L);
  const dirs = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) { const l = Math.hypot(x, y, z); dirs.push(x / l, y / l, z / l); }
  const nD = dirs.length / 3, bs = new Float32Array(L * nD).fill(-Infinity), bi = new Int32Array(L * nD).fill(-1);
  for (let i = 0; i < n; i++) { sum.fill(0); let k = -1, off = 0; for (let q = i * 4; q < i * 4 + 4; q++) { const w = SW[q]; if (!(w > 0)) continue; const m = map[SI[q]] ?? -1; if (m < 0) { off += w; continue; } sum[m] += w; if (k < 0 || sum[m] > sum[k]) k = m; }
    if (k < 0 || off > 0.3 || sum[k] < 0.4) continue; const c = at0(k); if (!c) continue; const x = P.getX(i) - c.x, y = P.getY(i) - c.y, z = P.getZ(i) - c.z;
    for (let j = 0; j < nD; j++) { const s = x * dirs[j * 3] + y * dirs[j * 3 + 1] + z * dirs[j * 3 + 2]; if (s > bs[k * nD + j]) { bs[k * nD + j] = s; bi[k * nD + j] = i; } } }
  const at = new Uint16Array(L + 1), pts = [];
  for (let k = 0; k < L; k++) { at[k] = pts.length / 3; const seen = new Set(), c = at0(k); for (let j = 0; j < nD; j++) { const i = bi[k * nD + j]; if (i < 0 || seen.has(i)) continue; seen.add(i); pts.push(P.getX(i) - c.x, P.getY(i) - c.y, P.getZ(i) - c.z); } }
  at[L] = pts.length / 3;
  return { at, p: new Float32Array(pts) };
}

// Every model is downloaded once (shared by every character that uses it), started as early as possible
// (while you're still on the menu), and retried if the connection drops, so nobody turns up invisible.
const MODELS = new Map();
// raised floors: the level can tell the ragdolls how high the floor is at (x, z)
// (up: how far over it the bottoms of their feet are put: 2 cm over the bare boards (the pictures of everyone), or only just over the floor you see: main.js)
export const FLOOR = { at: null, up: 0.02 };
const loadGLB = async (url) => { let err;
  for (let i = 0; i < 4; i++) {
    try { const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const g = await ld.parseAsync(await r.arrayBuffer(), url.replace(/[^/]*$/, '')); g.parser = null; return g; }      // (the loader keeps the whole download and its pieces too: only the model's needed)
    catch (e) { err = e; await new Promise(r => setTimeout(r, 600 * (i + 1))); }
  }
  throw err; };
// (a phone or headset that can't use the ready-made pictures: the models' own, unpacked one person at a time and cut down to
// what the device is given before the next, never everybody's at full size at once)
let oneAtATime = Promise.resolve();
export const forgetModels = () => { MODELS.clear(); famtex.forget(); }, forgetModel = (url) => { MODELS.delete(url); famtex.forgetOne(url); };      // (main.js: the graphics chip was taken away and given back)
export function fetchModel(url) {
  if (!MODELS.has(url)) {
    const p = (async () => {
      if (famtex.ready(url)) try { return await famtex.openSet(url, loadGLB); } catch (e) { console.warn('ready-made pictures', e); }
      if (SMALL_DEVICE) { const r = oneAtATime.then(async () => { const g = await loadGLB(url); let m = null; g.scene.traverse(o => { if (o.isMesh && !m) m = o.material; }); if (m) { skinOf(g, m); phoneNormal(g, m.normalMap); } return g; }); oneAtATime = r.catch(() => {}); return await r; }
      return await loadGLB(url);
    })();
    p.catch(() => MODELS.delete(url));
    MODELS.set(url, p);
  }
  return MODELS.get(url);
}
// THE SKIN CACHE (IndexedDB, on this device): a model's geometry and its smoothed skin weights, the slow part of skinning a
// scan (seconds on a phone, for each of the family), kept after the first load. The key is the model (its address and a
// fingerprint of its points), the person's body options (family.js) and this file's own fingerprint (the ?v= the page
// loads it with), so any change to the model, the marks or this code skins it afresh. Nothing is ever kept in a private
// window or where storage is blocked: it just skins as before.
const SKIN_DB = 'xm-skins' + (typeof location !== 'undefined' && /\/quest\//.test(location.pathname) ? '-test' : ''), SKIN_STORE = 'skins', SKIN_V = 1;
const skinCache = (() => {
  let dbP = null;
  const open = () => dbP || (dbP = new Promise((res) => { try { if (!self.indexedDB || /[?&]noskincache/.test(location.search)) return res(null); const rq = indexedDB.open(SKIN_DB, SKIN_V);
    rq.onupgradeneeded = () => { try { rq.result.createObjectStore(SKIN_STORE); } catch (e) {} }; rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); rq.onblocked = () => res(null); } catch (e) { res(null); } }));
  const tx = (db, mode) => db.transaction(SKIN_STORE, mode).objectStore(SKIN_STORE);
  const hs = (a) => { if (!a) return ''; let h = 7; for (let i = 0; i < a.count; i += 7) h = (Math.imul(h, 31) + Math.round(a.getX(i) * 255) + (a.itemSize > 2 ? Math.round(a.getZ(i) * 255) * 257 : 0)) | 0; return ':' + h; };      // (how the head's turn is shared, see headShare)
  const fp = (src) => { const p = src.geometry.attributes.position, n = p.count; let h = n | 0; const step = Math.max(1, Math.floor(n / 512)); for (let i = 0; i < n; i += step) h = (Math.imul(h, 31) + Math.round(p.getX(i) * 1e4) + Math.round(p.getY(i) * 1e4) * 7 + Math.round(p.getZ(i) * 1e4) * 13) | 0; return n + ':' + h + ':' + (src.geometry.index ? src.geometry.index.count : 0) + hs(src.geometry.attributes._headw); };
  return {
    // (the key straight away; read(): what's kept under it, or null. A phone and a headset have the same ready-made pictures (famtex.js), so everyone's
    //  body comes out the same on either, and the ready-made ones do for both. By how big the picture is otherwise)
    async get(rag, url, src) {
      const out = { key: null, hit: null, read: () => this.read(out) };
      try { if (!rag._optsKey) return out; out.key = [url, fp(src), import.meta.url.split('?')[1] || '', famtex.canAstc() ? 'packed' : skinCaps().skin, rag._optsKey].join('|'); } catch (e) { out.key = null; }
      return out;
    },
    async read(out) { if (!out.key) return null;
      try { const db = await open(); if (!db) return null;
        const rec = await new Promise((res) => { try { const rq = tx(db, 'readonly').get(out.key); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => res(null); } catch (e) { res(null); } });
        if (!rec || !rec.attrs) return null;
        const geo = new THREE.BufferGeometry();
        for (const a of rec.attrs) geo.setAttribute(a.name, new THREE.BufferAttribute(a.array, a.itemSize, a.normalized));
        if (rec.index) geo.setIndex(new THREE.BufferAttribute(rec.index, 1));
        return { geo, si: rec.si, sw: rec.sw, rigged: rec.rigged, cutTris: rec.cutTris ? Array.from(rec.cutTris) : rec.cutTris, cutTriangles: rec.cutTriangles };
      } catch (e) { return null; }
    },
    put(SK, geo, si, sw, rag) {
      if (!SK.key) return;
      try { const rec = { attrs: Object.entries(geo.attributes).map(([name, a]) => ({ name, array: a.array.slice(), itemSize: a.itemSize, normalized: a.normalized })), index: geo.index ? geo.index.array.slice() : null,
          si: si.slice(), sw: sw.slice(), rigged: rag.rigged, cutTris: rag._cutTris ? Int32Array.from(rag._cutTris) : rag._cutTris, cutTriangles: rag.cutTriangles };
        open().then((db) => { if (!db) return; try { const st = tx(db, 'readwrite'); const url = SK.key.split('|')[0];
          // (older copies of this model go: a different fingerprint, marks or code)
          const rq = st.openCursor(); rq.onsuccess = () => { const c = rq.result; if (!c) { st.put(rec, SK.key); return; } if (c.key !== SK.key && String(c.key).split('|')[0] === url) c.delete(); c.continue(); };
        } catch (e) {} });
      } catch (e) {}
    },
  };
})();
// A character's picture and its cut-out mask (the eye openings; the model keeps it in its occlusion slot) made into
// ONE picture: the mask goes in the colour picture's spare alpha channel. Drawn exactly the same (the mask is cut at
// the same 0.5 either way, and filtered the same), but one picture on the graphics chip instead of two, and the
// originals let go of. Done once per model, shared by everything that shows that person.
// phones (an iPhone above all) get the characters' skins at 1024 x 1024: still sharper than a phone screen ever shows a
// character, and less than half the memory each (with the whole squad about, 1536 x 1536 was ~95MB more than this)
const SKIN_MAX = () => skinCaps().skin;      // (HIGH: as above. The other tiers: quality.js)
// ...and their surface detail (the normal map) at 512 on a phone: you can't tell at phone size, and it's a quarter of the memory
function phoneNormal(gltf, n) {
  if (gltf.__normal) return gltf.__normal; const NM = skinCaps().normal; if (!n || NM >= 1e8) return n || null;
  try { const im = n.image; if (!im || !im.width || im.width <= NM) return (gltf.__normal = n);
    const c = document.createElement('canvas'), k = NM / Math.max(im.width, im.height); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.flipY = n.flipY; t.wrapS = n.wrapS; t.wrapT = n.wrapT; t.channel = n.channel; t.colorSpace = n.colorSpace;
    t.offset.copy(n.offset); t.repeat.copy(n.repeat); t.rotation = n.rotation; t.center.copy(n.center); t.anisotropy = 4; t.userData.keep = true;
    try { im.close && im.close(); } catch (e) {} n.dispose();
    return (gltf.__normal = t); } catch (e) { return (gltf.__normal = n); }
}
export function skinOf(gltf, old) {
  if (gltf.__skin) return gltf.__skin;
  const m = old.map, a = old.aoMap, mi = m && m.image; let out = { map: m || null, alphaMap: a || null, thumb: null };
  try {
    if (mi && mi.width) { const th = document.createElement('canvas'); th.width = th.height = 128; th.getContext('2d').drawImage(mi, 0, 0, 128, 128); out.thumb = th; }      // (a little copy: emotes read skin colour from it)
    const same = a && a.image && a.image.width && a.channel === m.channel && a.offset.equals(m.offset) && a.repeat.equals(m.repeat) && a.rotation === m.rotation;
    if (mi && mi.width && same) {
      const k = Math.min(1, SKIN_MAX() / Math.max(mi.width, mi.height)), w = Math.round(mi.width * k), h = Math.round(mi.height * k), c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(mi, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data;
      g.clearRect(0, 0, w, h); g.drawImage(a.image, 0, 0, w, h); const al = g.getImageData(0, 0, w, h).data;
      for (let i = 3; i < px.length; i += 4) px[i] = al[i - 2];                  // (the mask's green, as three.js reads it)
      c.width = c.height = 1;
      const t = new THREE.DataTexture(px, w, h, THREE.RGBAFormat);
      t.colorSpace = THREE.SRGBColorSpace; t.flipY = m.flipY; t.wrapS = m.wrapS; t.wrapT = m.wrapT; t.channel = m.channel;
      t.offset.copy(m.offset); t.repeat.copy(m.repeat); t.rotation = m.rotation; t.center.copy(m.center);
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
      t.userData.keep = true; t.userData.thumb = out.thumb; t.needsUpdate = true;
      t.onUpdate = () => { t.image = { data: null, width: w, height: h }; };      // (on the chip: the spare copy goes)
      out = { map: t, alphaMap: null, packed: true, thumb: out.thumb };
      for (const im of [mi, a.image]) try { im.close && im.close(); } catch (e) {}
    } else if (mi && mi.width && SMALL_DEVICE) {      // (no cut-out mask: the same limit all the same. A model without one used to go to a phone's graphics chip at whatever size it came)
      const k = Math.min(1, (quality.buildTier === 'high' ? 2048 : SKIN_MAX()) / Math.max(mi.width, mi.height));
      if (k < 1) { const c = document.createElement('canvas'); c.width = Math.round(mi.width * k); c.height = Math.round(mi.height * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(mi, 0, 0, c.width, c.height);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = m.flipY; t.wrapS = m.wrapS; t.wrapT = m.wrapT; t.channel = m.channel; t.offset.copy(m.offset); t.repeat.copy(m.repeat); t.rotation = m.rotation; t.center.copy(m.center); t.anisotropy = 4; t.userData.keep = true;
        try { mi.close && mi.close(); } catch (e) {} m.dispose(); out = { map: t, alphaMap: a || null, thumb: out.thumb }; }
    }
  } catch (e) { console.warn('skin', e); }
  if (out.map) out.map.userData.thumb = out.thumb;
  return (gltf.__skin = out);
}
export const preloadModels = (urls) => Promise.allSettled(urls.map(fetchModel));
// which of our 11 parts each bone of a rigged model belongs to, by its name (Mixamo, Blender, Character Creator, the
// procedural people's own names: hips/spine/head, uArmL/lArmL, thighL/shinL...). Their left is our +X (L).
export function rigMap(bones, defs) {
  const ix = (nm) => defs.findIndex(d => d.name === nm);
  return bones.map(b => {
    const raw = String(b.name || ''), n = raw.toLowerCase().replace(/^.*[:|]/, '').replace(/[^a-z0-9_.]/g, '');
    const side = /left/.test(n) ? 'L' : /right/.test(n) ? 'R' : /(^|[_.])l([_.]|$)|l$|_l\d*$/.test(n) ? 'L' : /(^|[_.])r([_.]|$)|r$|_r\d*$/.test(n) ? 'R' : null;
    if (side && !/eye|lid|brow|ear$|cheek|lip/.test(n)) {
      if (/forearm|lowerarm|lower_arm|larm|hand|finger|thumb|index|middle|ring|pinky|wrist/.test(n)) return ix('lArm' + side);
      if (/upperarm|upper_arm|uarm|^arm|arm[lr]?$|leftarm|rightarm/.test(n)) return ix('uArm' + side);
      if (/thigh|upleg|upperleg|upper_leg/.test(n)) return ix('uLeg' + side);
      if (/shin|calf|lowerleg|lower_leg|knee|foot|toe|ankle|leg/.test(n)) return ix('lLeg' + side);
      if (/shoulder|clavicle|collar/.test(n)) return ix('chest');
    }
    if (/head|jaw|eye|hair|brow|lid|face|nose|ear|teeth|tongue/.test(n)) return ix('head');
    if (/hips|pelvis|root$|^root|hip$/.test(n) && !/thigh|upleg/.test(n)) return ix('pelvis');
    if (/neck/.test(n)) return ix('chest');
    return ix('chest');      // (spine, chest, anything unrecognised: the torso)
  }).map(k => k < 0 ? 0 : k);
}
const legSide = (d) => d.name.includes('Leg') ? (d.name.endsWith('L') ? 1 : -1) : 0;

// Bind pose (T-pose), measured from Tommy's model: metres, faces +Z, his left is +X.
// Other characters scale it by height (h), shoulder width (sw) and girth.
//  a→b: bone segment   r: thickness for skinning   half: box size
//  joint: 'cone' (ball joint with swing limit) or 'hinge' (elbow/knee)
//  twist: max twist (rad)   hinge: [axis, min, max]
// A skeleton measured from a model in any pose (arms down, T-pose, arms forward).
// All values in metres on the model; left side given, right side mirrored.
//  sh/el/ha: shoulder, elbow, fingertip   hipX/hipY/kneeY (kneeX/ankX: feet apart): legs   neckY/topY/headZ: head
//  chestW/chestD/pelvisW: half sizes   arm/leg: limb thickness (half)   zOff: body depth offset
function boundDefs(b) {
  const z = b.zOff || 0, mir = (p, s) => [s * p[0], p[1], p[2]];
  const gx = b.girth || 1, h = b.h;
  const hipY = b.hipY, kneeY = b.kneeY ?? hipY * 0.55, ankY = 0.04 * h / 1.68;
  const kz = b.kneeZ ?? z, kneeX = b.kneeX ?? b.hipX, ankX = b.ankX ?? kneeX;      // (a scan stood with its feet apart: the legs slope out to the knees and ankles)
  const arm = (side, s) => [
    { name: 'uArm' + side, parent: 'chest', a: mir(b.sh, s), b: mir(b.el, s), r: b.arm * 1.25, t: b.arm, mass: 2.2 * gx, joint: 'cone', cone: 2.4, twist: 1.0 },
    { name: 'lArm' + side, parent: 'uArm' + side, a: mir(b.el, s), b: mir(b.ha, s), r: b.arm, t: b.arm * 0.85, mass: 1.6 * gx, joint: 'hinge', bend: 'fwd', lim: [0, 2.5] },
  ];
  const leg = (side, s) => [
    { name: 'uLeg' + side, parent: 'pelvis', a: [s * b.hipX, hipY, z], b: [s * kneeX, kneeY, kz], r: b.leg * 1.1, t: b.leg, mass: 6 * gx, joint: 'cone', cone: 1.05, twist: 0.5 },
    { name: 'lLeg' + side, parent: 'uLeg' + side, a: [s * kneeX, kneeY, kz], b: [s * ankX, ankY, b.ankZ ?? z + 0.03], r: b.leg * 0.85, t: b.leg * 0.8, mass: 4 * Math.sqrt(gx), joint: 'hinge', bend: 'back', lim: [-0.05, 2.4] },
  ];
  const pelB = hipY + 0.14 * h / 1.68;
  const defs = [
    { name: 'pelvis', a: [0, hipY - 0.04 * h / 1.68, z], b: [0, pelB, z], r: b.pelvisW * 1.05, half: [b.pelvisW, (pelB - hipY + 0.04 * h / 1.68) / 2, b.chestD * 0.95], mass: 10 * gx },
    { name: 'chest', parent: 'pelvis', a: [0, pelB, z], b: [0, b.neckY - 0.02, z], r: b.chestW * 1.15, half: [b.chestW, (b.neckY - 0.02 - pelB) / 2, b.chestD], mass: 14 * gx, joint: 'cone', cone: 0.45, twist: 0.4 },
    { name: 'head', parent: 'chest', a: [0, b.neckY, b.headZ ?? z], b: [0, b.topY, b.headZ ?? z], r: 0.11 * h / 1.68, sphere: 0.12 * h / 1.68, mass: 4.5, joint: 'cone', cone: 0.6, twist: 0.7 },
    ...arm('L', 1), ...arm('R', -1), ...leg('L', 1), ...leg('R', -1),
  ];
  const k = h / 1.68;
  for (const d of defs) d.mass *= k * k * k;
  return defs;
}

export function partDefs(opts = {}) {
  if (opts.bind) return boundDefs({ h: opts.h, girth: opts.girth, ...opts.bind });
  const { h = 1.68, sw = 1, girth = 1, limb = 1 } = opts;
  const k = h / 1.68, gx = girth, sh = sw;
  const arm = (side, s) => [
    { name: 'uArm' + side, parent: 'chest', a: [s(0.21 * sh), 1.35, 0], b: [s(0.21 * sh + 0.29), 1.35, 0], r: 0.065 * limb, t: 0.052 * limb, mass: 2.2 * limb, joint: 'cone', cone: 2.4, twist: 1.0 },
    { name: 'lArm' + side, parent: 'uArm' + side, a: [s(0.21 * sh + 0.29), 1.35, 0], b: [s(0.21 * sh + 0.63), 1.33, 0], r: 0.05 * limb, t: 0.045 * limb, mass: 1.6 * limb, joint: 'hinge', bend: 'fwd', lim: [0, 2.5] },
  ];
  const leg = (side, s) => [
    { name: 'uLeg' + side, parent: 'pelvis', a: [s(0.10 * gx), 0.84, 0], b: [s(0.10 * gx), 0.47, 0], r: 0.085 * limb * Math.sqrt(gx), t: 0.078 * limb * Math.sqrt(gx), mass: 6 * gx, joint: 'cone', cone: 1.4, twist: 0.6 },
    { name: 'lLeg' + side, parent: 'uLeg' + side, a: [s(0.10 * gx), 0.47, 0], b: [s(0.10 * gx), 0.04, 0.03], r: 0.065 * limb, t: 0.065 * limb, mass: 4 * Math.sqrt(gx), joint: 'hinge', bend: 'back', lim: [-0.05, 2.4] },
  ];
  const defs = [
    { name: 'pelvis', a: [0, 0.80, 0], b: [0, 0.98, 0], r: 0.17 * gx, half: [0.16 * gx, 0.1, 0.11 * gx], mass: 10 * gx },
    { name: 'chest', parent: 'pelvis', a: [0, 0.98, 0], b: [0, 1.38, 0], r: 0.2 * Math.max(gx, sh * 0.95), half: [0.17 * Math.max(gx, sh), 0.19, 0.11 * gx], mass: 14 * gx * sh, joint: 'cone', cone: 0.45, twist: 0.4 },
    { name: 'head', parent: 'chest', a: [0, 1.40, 0.02], b: [0, 1.66, 0.02], r: 0.11, sphere: 0.12, mass: 4.5, joint: 'cone', cone: 0.6, twist: 0.7 },
    ...arm('L', (x) => x), ...arm('R', (x) => -x), ...leg('L', (x) => x), ...leg('R', (x) => -x),
  ];
  // scale everything by height (keeps Tommy exactly as measured when h = 1.68)
  for (const d of defs) {
    d.a = d.a.map(v => v * k); d.b = d.b.map(v => v * k);
    d.r *= k; if (d.t) d.t *= k; if (d.half) d.half = d.half.map(v => v * k); if (d.sphere) d.sphere *= k;
    d.mass *= k * k * k;
  }
  return defs;
}

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
const _cv = new CANNON.Vec3(), _cv2 = new CANNON.Vec3(), _fl = new THREE.Vector3();
const _lq = new THREE.Quaternion(), _lq2 = new THREE.Quaternion(), _lqi = new THREE.Quaternion(), _lq3 = new THREE.Quaternion(), _lv = new THREE.Vector3(), _lX = new THREE.Vector3();      // (limpFeet)
const Y_AXIS = new THREE.Vector3(0, 1, 0);

// the thumb's opposition axis: along the hand, through the base of the thumb, the way round that brings the thumb's tip in
// front of the palm (a positive turn), so it can come across to meet the fingertips (a pinch) and not only fold down
export function thumbOpp(T, along, palm) { const d = T.j.clone().sub(T.c), a = along.clone().normalize(); return new THREE.Vector3().crossVectors(a, d).dot(palm) >= 0 ? a : a.negate(); }
// the thumb's SWING ACROSS the palm (about the palm's normal through the base of the thumb, the way that brings its tip in
// towards the index finger's tip) and its ROLL (about its own line, the way that turns its pad from the palm's way round to
// face the fingers): together with the opposition above, the thumb's base can bring its pad onto the first two fingertips
export function thumbSwing(T, palm, to) { const d = T.j.clone().sub(T.c), n = palm.clone().normalize(); return new THREE.Vector3().crossVectors(n, d).dot(to.clone().sub(T.j)) >= 0 ? n : n.negate(); }
export function thumbRoll(T, palm, to) { const d = T.j.clone().sub(T.c).normalize(); return new THREE.Vector3().crossVectors(d, palm).dot(to.clone().sub(T.j)) >= 0 ? d : d.negate(); }
export const THUMB_ROLL = 0.8;      // (the roll that comes with the swing across, per radian: a saddle joint turns as it swings)

// (a part's place put straight on its bone; and one bone of a hand, curled at the knuckles as posed, from _hm on. Each a piece of its own, asked hundreds of times a picture, so the browser soon has them quick and nothing's wrapped up on the way)
function onto(b, bone) { const p = b.position, q = b.quaternion, P = bone.position, R = bone.quaternion, S = bone.scale; P.x = p.x; P.y = p.y; P.z = p.z; R._x = q.x; R._y = q.y; R._z = q.z; R._w = q.w; R._onChangeCallback(); S.x = S.y = S.z = 1; }
function finger(eb, ax, hp) {
    // (each finger on a re-cut hand bends about its own line at its own joints (handAxes.f), and takes hp.index / .ring / .pinky
    //  when they're set, else the curl; the thumb takes hp.thumb, else most of the curl, up to a little over half closed)
    const F = ax.f && (eb.kind === 'middle' ? ax.f.middle : eb.kind === 'fingers' ? ax.f[eb.finger || 'index'] : null), sg0 = eb.seg || 0;
    if (eb.kind === 'thumb' && ax.thumb) { const T = ax.thumb, c = hp.thumb != null ? hp.thumb : Math.min(0.6, 0.75 * (hp.curl || 0));
      if (hp.opp && T.opp) { TURN[0] = hp.opp; bend(_hm, T.c, T.opp); }      // (OPPOSITION: the whole thumb swung across in front of the palm, towards the fingers, about the base of the thumb)
      if (hp.swing && T.sw) { TURN[0] = hp.swing; bend(_hm, T.c, T.sw); TURN[0] = hp.swing * THUMB_ROLL; bend(_hm, T.c, T.roll); }      // (and across the palm towards the fingertips, rolling its pad round to face them)
      if (c) { TURN[0] = c * 0.5; bend(_hm, T.c, T.bend); if (sg0 >= 1) { TURN[0] = c * 0.6; bend(_hm, T.k, T.bend); } if (sg0 >= 2) { TURN[0] = c * 0.8; bend(_hm, T.j, T.bend); } } }
    const curl = eb.kind === 'fingers' ? (F && hp[eb.finger] != null ? hp[eb.finger] : hp.curl) : eb.kind === 'middle' ? hp.mid : 0;
    if (curl && F) { const a = curl * 1.55;
      TURN[0] = a * 0.55; bend(_hm, F.k, F.bend);
      if (sg0 >= 1) { TURN[0] = a * 0.7; bend(_hm, F.j2, F.bend); }
      if (sg0 >= 2) { TURN[0] = a * 0.5; bend(_hm, F.j3, F.bend); } }
    // (the knuckle takes about half the curl, each further joint a bit more, so a closing hand wraps round, not folds flat)
    else if (curl) { const sg = eb.seg || 0, a = curl * 1.55 * ax.curlSign;
      TURN[0] = sg ? a * 0.55 : a * (ax.joint2 ? 0.55 : 1); bend(_hm, ax.knuckle, ax.width);
      if (sg >= 1) { TURN[0] = a * 0.7; bend(_hm, ax.joint2, ax.width); }
      if (sg >= 2) { TURN[0] = a * 0.5; bend(_hm, ax.joint3, ax.width); } }
}
export class Ragdoll {
  constructor(scene, physics, bodyOpts = {}) {
    this.scene = scene;
    this.physics = physics;
    this.world = physics.world;
    this.defs = partDefs(bodyOpts);
    this._optsKey = (() => { try { return JSON.stringify(bodyOpts); } catch (e) { return null; } })();      // (the skin cache's key: SKIN_CACHE)
    this.height = bodyOpts.h || 1.68;
    this.fitModel = !!bodyOpts.fit;
    this.splayed = !bodyOpts.wideStance && !!(bodyOpts.bind && bodyOpts.bind.ankX != null && Math.abs(bodyOpts.bind.ankX - bodyOpts.bind.hipX) > 0.02);      // (wideStance: stays stood as scanned, e.g. a long dress over the feet)      // (feet apart in the scan: gait.js stands them under the hips)
    this.fingerMarks = bodyOpts.fingers || null;      // (where each finger is on this model: xmas/fingermarks.js)
    this.shoulderOf = bodyOpts.shoulders || null;      // (whose shoulders: shoulders.js)
    this.softShoulders = !!bodyOpts.softShoulders; this.shoulderBand = bodyOpts.shoulderBand || null;
    this.neckR = bodyOpts.neckR || 0;
    this.ankleH = bodyOpts.ankleH || 0;      // (how high the ankle is off the floor, a share of the usual height: heels stand it higher)
    this.thumbEase = bodyOpts.thumbEase || null;      // (a hand's own easing out of the thumb's smoothed share past its knuckle, metres: segment.js handWeights)
    this.fineFingers = !!bodyOpts.fineFingers;      // (an older, coarser scan's fingers cut finer so they bend round: subdivFingers)
    this.faceMarks = bodyOpts.face || null; this.eyeMarks = bodyOpts.eyes || null;      // (the tip of the nose and the bottom of the chin, measured by hand where the scan's own measure fails: rig.js measureFace)
    this.rigid = !!bodyOpts.rigid; this.armFix = !!bodyOpts.armFix; this.armSplit = bodyOpts.armSplit || 0;      // (armSplit: an arm fused to the side of the body in the scan comes away from it below the armpit: see the cut)
    this.smooth = bodyOpts.smooth || 0; this.noCut = !!bodyOpts.noCut;      // (noCut: nothing's cut apart at the seams: they bend (with smooth) instead of opening holes) this.hairTex = bodyOpts.hairTex || 0;      // (armFix: the arms' skin found by a cut inside the arm, not nearest bone: see the skinning)      // (every part a solid piece: see rigidify)
    this.narrow = bodyOpts.narrow || null; this.neckIn = bodyOpts.neckIn || null; this.liningIn = bodyOpts.liningIn || null; this.iron = bodyOpts.iron || null;      // (legs.js: a neck drawn inside its collar; a lining kept inside its dress; a crease ironed out)
    this.skirt = bodyOpts.skirt || 0; this.skirtShin = bodyOpts.skirtShin || 0; this.skirtStiff = bodyOpts.skirtStiff; this.skirtTube = bodyOpts.skirtTube || 0; this.skirtAll = !!bodyOpts.skirtAll; this.underOpt = !!bodyOpts.underlay; this.clothOpt = bodyOpts.cloth || null; this.inpaintOpt = bodyOpts.inpaint || null; this.rigidFeet = !!bodyOpts.rigidFeet; this.rigidAnkles = !!bodyOpts.rigidAnkles; this.shoeLum = bodyOpts.shoeLum || 0; this.doubleSide = !!bodyOpts.doubleSide; this.webbed = !!bodyOpts.webbed;      // (skirtStiff: how much the legs swing it, 0..1)      // (a dress: its hem's height, a fraction of the person's: see the skinning)      // (arms-up scans: see the skinning)      // (scale the model to this height: see loadModel)
    this.parts = {};
    this.list = [];
    this.mode = 'anim';         // 'anim' | 'ragdoll' | 'blend'
    this.strength = 0;          // ragdoll mode only: 0 = limp, >0 = weak flailing muscles (when held)
    this.root = new THREE.Vector3();      // feet position (anim mode)
    this.bob = 0;               // extra hip height (walk bob)
    this.shiftZ = 0;            // the hips moved forward (+) / back (-) along the way they face (sitting back in a chair)
    this.swayX = 0;             // the hips moved to their left (+) / right (-): the weight over one foot (gait.js)
    this.frameNo = 0;           // (counts the frames this body's been placed: gait.js moves on once a frame)
    this.constrain = null;      // (root) => keeps the root out of walls / furniture
    this._fk = this.defs.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() }));
    this._from = this.defs.map(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion() }));
    this.yaw = 0;
    this.moveVel = new THREE.Vector3();   // desired walking velocity (world)
    this.standHeight = 0.9 * this.height / 1.68;
    this.joints = [];
    this.pose = {};             // part name -> target local quaternion (THREE)
    this.yawQ = new THREE.Quaternion();
    this.group = new THREE.Group();
    scene.add(this.group);
    this.ready = false;
    for (const d of this.defs) {
      d.a = new THREE.Vector3(...d.a); d.b = new THREE.Vector3(...d.b);
      d.center = d.a.clone().add(d.b).multiplyScalar(0.5);
      d.dir = d.b.clone().sub(d.a).normalize();
      this.pose[d.name] = new THREE.Quaternion();
    }
    const cy = (n) => this.defs.find(d => d.name === n).center;
    this.standHeight = cy('pelvis').y + 0.01;
    this.chestUp = cy('chest').y - cy('pelvis').y;
    this.headUp = cy('head').y - cy('chest').y;
    this.buildBodies();
    this._ctrl = () => this.control();
    this.world.addEventListener('preStep', this._ctrl);
  }

  buildBodies() {
    const cg = characterGroup();
    for (const d of this.defs) {
      const body = new CANNON.Body({
        mass: d.mass,
        // a character's own parts pass through each other, except the two legs, which
        // collide so they can't cross through each other when the body falls
        collisionFilterGroup: cg.group | (legSide(d) === 1 ? GROUP.LLEG : legSide(d) === -1 ? GROUP.RLEG : 0),
        collisionFilterMask: cg.mask | (legSide(d) === 1 ? GROUP.RLEG : legSide(d) === -1 ? GROUP.LLEG : 0),
        linearDamping: 0.08, angularDamping: 0.45,
      });
      if (d.sphere) body.addShape(new CANNON.Sphere(d.sphere));
      else if (d.t) {          // limb: a box along the bone, whatever direction it points in the bind pose
        const len = d.a.distanceTo(d.b);
        d.half = [d.t, len / 2, d.t];
        _q.setFromUnitVectors(Y_AXIS, d.dir);
        body.addShape(new CANNON.Box(new CANNON.Vec3(d.t, len / 2, d.t)), new CANNON.Vec3(0, 0, 0), new CANNON.Quaternion(_q.x, _q.y, _q.z, _q.w));
      } else body.addShape(new CANNON.Box(new CANNON.Vec3(...d.half)));
      body.position.set(d.center.x, d.center.y, d.center.z);
      body.part = d.name;
      body.ragdoll = this;
      body.type = CANNON.Body.KINEMATIC;
      this.world.addBody(body);
      const p = { def: d, body, name: d.name, radius: d.sphere || Math.max(...d.half) };
      this.parts[d.name] = p; this.list.push(p);
    }
    for (const d of this.defs) {
      if (!d.parent) continue;
      const parent = this.parts[d.parent].def, A = this.parts[d.parent].body, B = this.parts[d.name].body;
      const pivotA = new CANNON.Vec3(d.a.x - parent.center.x, d.a.y - parent.center.y, d.a.z - parent.center.z);
      const pivotB = new CANNON.Vec3(d.a.x - d.center.x, d.a.y - d.center.y, d.a.z - d.center.z);
      let c, axis;
      if (d.joint === 'hinge') {
        // elbows and knees: a hinge, plus angle limits enforced in limits().
        // The axis is sideways to the bone, so a positive angle bends the elbow
        // forward and the knee backward, whatever pose the model was made in.
        axis = new THREE.Vector3().crossVectors(d.dir, _v.set(0, 0, 1));
        if (axis.lengthSq() < 1e-4) axis.set(d.dir.y > 0 ? -1 : 1, 0, 0);
        axis.normalize();
        if (d.bend === 'back') axis.negate();
        d.hinge = [axis.toArray(), d.lim[0], d.lim[1]];
        const ca = new CANNON.Vec3(axis.x, axis.y, axis.z);
        c = new CANNON.HingeConstraint(A, B, { pivotA, pivotB, axisA: ca, axisB: ca.clone(), collideConnected: false });
      } else {
        // ball joints: cannon's cone limit for swing; twist is limited in limits()
        // (cannon's own twist limit also blocks swing, so it's left wide open)
        axis = d.dir.clone();
        const ca = new CANNON.Vec3(axis.x, axis.y, axis.z);
        c = new CANNON.ConeTwistConstraint(A, B, { pivotA, pivotB, axisA: ca, axisB: ca.clone(), angle: d.cone, twistAngle: Math.PI, collideConnected: false });
      }
      for (const eq of c.equations) { eq.setSpookParams(5e7, 3, this.physics.STEP); }   // stiff joints: no stretching
      this.world.addConstraint(c);
      this.joints.push({ c, A, B, def: d, axis, hinge: d.joint === 'hinge' ? d.hinge : null, twist: d.twist || 0 });
    }
    this.jointsOn = true; this.syncJoints();
  }
  // The joints only matter while the body is a ragdoll (physics moving it). While it's being animated every part is
  // placed by the animation, so the joints are taken out of the physics world: solving them was most of the physics
  // cost (every character's ten-odd joints, sixteen passes, every step, for nothing)
  syncJoints() {
    const want = this.mode === 'ragdoll'; if (want === this.jointsOn) return; this.jointsOn = want;
    for (const j of this.joints) { if (want) this.world.addConstraint(j.c); else this.world.removeConstraint(j.c); }
  }

  // Remove this ragdoll from the physics world (used when a squad member leaves).
  dispose() {
    for (const j of this.joints) this.world.removeConstraint(j.c);
    for (const p of this.list) this.world.removeBody(p.body);
    this.world.removeEventListener('preStep', this._ctrl);
    this.scene.remove(this.group);
  }

  // Joint limits (hinge range, twist) + joint friction. Runs every substep, muscles or not.
  limits() {
    const limp = true;
    for (const j of this.joints) {
      const qa = j.A.quaternion, qb = j.B.quaternion;
      _q.set(qa.x, qa.y, qa.z, qa.w).invert();
      _q2.set(qb.x, qb.y, qb.z, qb.w);
      _q.multiply(_q2);                                  // child relative to parent (identity at bind)
      if (_q.w < 0) { _q.x = -_q.x; _q.y = -_q.y; _q.z = -_q.z; _q.w = -_q.w; }
      const ax = j.axis;
      const ang = 2 * Math.atan2(_q.x * ax.x + _q.y * ax.y + _q.z * ax.z, _q.w);   // rotation about the joint axis
      let lo, hi;
      if (j.hinge) { lo = j.hinge[1]; hi = j.hinge[2]; } else { lo = -j.twist; hi = j.twist; }
      // joint axis in world space (on the child: a twist leaves the bone axis where it is)
      _v.copy(ax).applyQuaternion(_q2.set(qb.x, qb.y, qb.z, qb.w));
      const wa = j.A.angularVelocity, wb = j.B.angularVelocity;
      const rel = (wb.x - wa.x) * _v.x + (wb.y - wa.y) * _v.y + (wb.z - wa.z) * _v.z;
      let fix = 0;
      if (ang > hi) fix = Math.min(0, (hi - ang) * 30 - rel);
      else if (ang < lo) fix = Math.max(0, (lo - ang) * 30 - rel);
      if (fix) {
        const ia = 1 / j.A.mass, ib = 1 / j.B.mass, sum = ia + ib;
        wb.x += _v.x * fix * ib / sum; wb.y += _v.y * fix * ib / sum; wb.z += _v.z * fix * ib / sum;
        wa.x -= _v.x * fix * ia / sum; wa.y -= _v.y * fix * ia / sum; wa.z -= _v.z * fix * ia / sum;
      }
      if (limp) {   // joint friction: neighbouring parts resist spinning against each other
        const f = 0.07, ia = 1 / j.A.mass, ib = 1 / j.B.mass, sum = ia + ib;
        const dx = (wb.x - wa.x) * f, dy = (wb.y - wa.y) * f, dz = (wb.z - wa.z) * f;
        wb.x -= dx * ib / sum; wb.y -= dy * ib / sum; wb.z -= dz * ib / sum;
        wa.x += dx * ia / sum; wa.y += dy * ia / sum; wa.z += dz * ia / sum;
      }
    }
  }

  // Use a pre-built skinned geometry (procedural characters): skinIndex already set.
  setMesh(geo, mat) {
    this.bones = this.defs.map(d => { const b = new THREE.Bone(); b.position.copy(d.center); this.group.add(b); return b; });
    this.mesh = new THREE.SkinnedMesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);
    this.group.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.bones), this.mesh.matrixWorld);
    this.ready = true;
    this.sync();
  }

  async loadModel(url) {
    const gltf = await fetchModel(url), done = await famtex.openPic(gltf);      // (the little picture colours are read from: open while they're skinned)
    try { await this._loadModel(url, gltf); if (gltf.__set && this.rig && this.rig.lids) this.rig.lids.set(0); }      // (their eyes are measured now too, while it's open)
    finally { done(); }
  }
  async _loadModel(url, gltf) {
    let src = null;
    gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
    src.updateWorldMatrix(true, false);
    // SKIN CACHE: everything up to the smoothed skin weights is kept on the device after the first time (skinCache below),
    // so the next load only does the light finishing steps
    // (THE FINISHED SKIN FIRST, further down: if that's kept, or came ready-made with the game (piccache.js), nothing else is needed)
    const SK = await skinCache.get(this, url, src), FK = SK.key ? 'fin|' + SK.key + '|' + ver('js/ragdoll.js', 'js/xmas/family.js', 'js/xmas/fingermarks.js', 'js/squad.js', 'js/quality.js', 'js/rig.js', 'js/segment.js', 'js/skirt.js', 'js/famtex.js', 'js/legs.js') + (NO_RIG ? '|norig' : '') + (this.shoulderOf ? '|' + ver('js/shoulders.js', 'js/xmas/shoulders/' + this.shoulderOf + '.js') + (NO_SHOULDERS ? 'off' : '') : '') : null, FIN = FK ? await getData(FK) : null;
    if (!FIN) SK.hit = await SK.read();
    const hit = FIN ? { ...FIN.pre, geo: finGeo(FIN), si: FIN.si, sw: FIN.sw } : SK.hit;
    let geo;
    if (hit) geo = hit.geo; else {
    const quantN = src.geometry.attributes.normal && !(src.geometry.attributes.normal.array instanceof Float32Array);      // (squashed into 8 bits: too rough for the smoothing up close)
    geo = toFloat(src.geometry.clone());
    if (quantN) { const { mergeVertices } = await import('three/addons/utils/BufferGeometryUtils.js'); const keep = geo.attributes.uv, qn = geo.attributes.normal, hw = geo.attributes._headw; geo.deleteAttribute('normal'); if (hw) geo.deleteAttribute('_headw');
      // smooth normals across the texture seams (welded by position for the sums, then copied back to every vertex)
      const welded = mergeVertices(geo.clone().deleteAttribute('uv'), 1e-5); welded.computeVertexNormals();
      const map = new Map(), wp = welded.attributes.position, wn = welded.attributes.normal, key = (x, y, z) => Math.round(x * 1e5) + ',' + Math.round(y * 1e5) + ',' + Math.round(z * 1e5);
      for (let i = 0; i < wp.count; i++) map.set(key(wp.getX(i), wp.getY(i), wp.getZ(i)), i);
      const gp = geo.attributes.position, N = new Float32Array(gp.count * 3);
      for (let i = 0; i < gp.count; i++) { const j = map.get(key(gp.getX(i), gp.getY(i), gp.getZ(i))); if (j != null) { N[i * 3] = wn.getX(j); N[i * 3 + 1] = wn.getY(j); N[i * 3 + 2] = wn.getZ(j); } else N[i * 3 + 1] = 1; }
      // (but where the light over the join of the neck was set in the model's own file (_headw's second number), that's kept)
      if (hw && hw.itemSize > 1) for (let i = 0; i < gp.count; i++) if (hw.getY(i) > 0.5) { N[i * 3] = qn.getX(i); N[i * 3 + 1] = qn.getY(i); N[i * 3 + 2] = qn.getZ(i); }
      geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (keep) geo.setAttribute('uv', keep); if (hw) geo.setAttribute('_headw', hw); }
    geo.applyMatrix4(src.matrixWorld);
    // a model made at any size (the family scans are 1 unit tall): stood on the floor, centred, scaled to the person's height
    // (centred on the torso, not the whole box: arms held out in front would pull the middle forward)
    if (this.fitModel) { geo.computeBoundingBox(); const b0 = geo.boundingBox, pa = geo.attributes.position, mx0 = (b0.min.x + b0.max.x) / 2;
      // (scaled by the top of the HEAD, not the whole box: a scan with its arms up has its hands above its head)
      let top = -Infinity; const bw = b0.max.y - b0.min.y; for (let i = 0; i < pa.count; i++) if (Math.abs(pa.getX(i) - mx0) < 0.07 * bw) top = Math.max(top, pa.getY(i));
      const hh = top > b0.min.y ? top - b0.min.y : bw, k0 = this.height / hh;
      // (the middle of the chest, front to back, between the shoulders: a belly or a bust doesn't pull it forward)
      let cx = 0, cn = 0, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < pa.count; i++) { const y = (pa.getY(i) - b0.min.y) / hh, x = pa.getX(i) - (b0.min.x + b0.max.x) / 2;
        if (y > 0.5 && y < 0.72 && Math.abs(x) < 0.16 * hh) { cx += pa.getX(i); cn++; }
        if (y > 0.7 && y < 0.79 && Math.abs(x) < 0.08 * hh) { z0 = Math.min(z0, pa.getZ(i)); z1 = Math.max(z1, pa.getZ(i)); } }
      cx = cn ? cx / cn : (b0.min.x + b0.max.x) / 2; const cz = z1 > z0 ? (z0 + z1) / 2 : (b0.min.z + b0.max.z) / 2;
      geo.translate(-cx, -b0.min.y, -cz); geo.scale(k0, k0, k0); }
    // LEGS BROUGHT TOGETHER (modelBody.narrow: { kneeX, ankX, hipY, kneeY }, the scan's own leg line in metres): a scan stood with
    // its feet wide apart is reshaped once, here, into legs straight down under the hips (the bind marks give where they end up).
    // Each leg (and whatever's outside it) slides in by how far its line comes in at that height; the gap between the legs
    // (a dress's middle) closes up with it. The feet keep their shape: they only slide
    if (this.narrow) { const N = this.narrow, pa = geo.attributes.position, uL = this.defs.find(d => d.name === 'uLegL'), lL = this.defs.find(d => d.name === 'lLegL');
      const line = (y, hx, kx, ax, hy, ky, ay) => y >= hy ? hx : y >= ky ? kx + (hx - kx) * (y - ky) / (hy - ky) : y >= ay ? ax + (kx - ax) * (y - ay) / (ky - ay) : ax;
      const hy = uL.a.y, ky = lL.a.y, ay = lL.b.y, legR = 0.055 * this.height / 1.68;
      for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y >= hy) continue; const x = pa.getX(i), ax = Math.abs(x), sg = Math.sign(x) || 1;
        const from = line(y, Math.abs(uL.a.x), N.kneeX, N.ankX, hy, ky, ay), to = line(y, Math.abs(uL.a.x), Math.abs(lL.a.x), Math.abs(lL.b.x), hy, ky, ay), D = from - to; if (D <= 0) continue;
        const inner = Math.max(0.005, from - legR * (y < ay + legR ? 1.9 : 1));      // (a foot is wider than the leg: a sandal's inner straps, squeezed in as the gap, were left between the feet)
        pa.setX(i, ax >= inner ? x - sg * D : x * Math.max(0.05, (inner - D) / inner)); }
      pa.needsUpdate = true; }
    tuckLining(this, geo); ironOut(this, geo);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    }
    const old = src.material;
    // a little self-lighting from his own texture softens the low-poly facets under harsh lights
    const skin = skinOf(gltf, old);
    // the model's own picture, small, for telling things apart by colour (a black dress from a tan shoe, hair from a sleeve)
    this._lum = null;
    const webTex = !!(this.inpaintOpt && this.inpaintOpt.web); this._webTex = null;
    if ((this.skirtStiff != null || this.hairTex || webTex) && geo.attributes.uv && picOf(skin.map)) try {
      const im = picOf(skin.map), N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g2 = cv.getContext('2d', { willReadFrequently: true }); g2.drawImage(im, 0, 0, N, N);
      const px = g2.getImageData(0, 0, N, N).data, uv = geo.attributes.uv, flip = skin.map.flipY; cv.width = cv.height = 1;
      this._lum = (i) => { let u = uv.getX(i) % 1, w = uv.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; const o = (Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)) * N + Math.min(N - 1, Math.floor(u * N))) * 4; return (0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]) / 255; }; this._lum.tex = { px, N, flip };      // (and the picture itself, small: the hidden legs' colour, rig.js underlay)
      if (webTex) { this._webTex = this._lum.tex; if (this.skirtStiff == null && !this.hairTex) this._lum = null; }      // (just the picture, for rig.js hemSeams' web)
    } catch (e) { this._lum = null; }
    // (the full picture and its surface detail, for a dress rebuilt as cloth to take its look from: skirt.js. Let go of once skinned)
    this._clothTex = this.clothOpt && skin.map && skin.map.image ? { map: skin.map.image, flip: skin.map.flipY, nrm: old.normalMap && old.normalMap.image || null, nflip: old.normalMap ? old.normalMap.flipY : false, small: SMALL_DEVICE } : null;
    const vcol = !skin.map && !!geo.attributes.color;      // (a made-up person: their colours are painted on the vertices, no picture)
    const mat = new THREE.MeshLambertMaterial({ map: skin.map, normalMap: phoneNormal(gltf, old.normalMap), color: vcol ? 0xffffff : 0xe6e6e6, emissive: vcol ? 0x161616 : 0x3a3a3a, emissiveMap: skin.map, vertexColors: vcol, side: this.doubleSide ? THREE.DoubleSide : (old.side || THREE.FrontSide) });      // (doubleSide: a scan with gaps where it was pressed together (Charli's sides): the inside shows, not the room behind)   // (double-sided if the model says so)
    if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
    mat.userData.eyeOwn = true;      // (aUnder, below, moves points along the way the eye's looking: each eye needs its own. stereo.js)
    // the eye openings are cut out with a smooth mask (stored in the model's occlusion slot; packed into the picture's alpha)
    if (old.aoMap) { mat.alphaMap = skin.alphaMap; mat.alphaTest = 0.5; mat.side = THREE.DoubleSide; }   // double-sided: steep views into a socket never see through his head
    mat.map && (mat.map.anisotropy = 4);
    // emote paint: dye the hair (dark texels on the top of the head), turn the skin orange, put a navy coat on (clothes
    // between the knees and the neck), all from the model's own texture. Heights are bind-pose fractions of the model.
    geo.computeBoundingBox(); const bb = hit && hit.bb ? hit.bb : { min: { y: geo.boundingBox.min.y }, max: { y: geo.boundingBox.max.y } }, hgt = bb.max.y - bb.min.y;
    const paint = this.paint = { uFloor: { value: -1e4 }, uOrange: { value: 0 }, uHair: { value: 0 }, uHairCol: { value: new THREE.Color(0x39ff14) }, uCoat: { value: 0 }, uCoatCol: { value: new THREE.Color(0x14213d) },
      uHairY: { value: bb.max.y - hgt * 0.065 }, uCoatY: { value: new THREE.Vector2(bb.min.y + hgt * 0.3, bb.min.y + hgt * 0.84) },
      uBlink: { value: 0 }, uEyeL: { value: new THREE.Vector3() }, uEyeR: { value: new THREE.Vector3() }, uEyeSz: { value: new THREE.Vector2(0.015, 0.008) }, uLidCol: { value: new THREE.Color() },
      uEyeA0: { value: new THREE.Vector4() }, uEyeA1: { value: new THREE.Vector4() }, uEyeB0: { value: new THREE.Vector4() }, uEyeB1: { value: new THREE.Vector4() }, uLidCs: { value: Array.from({ length: 6 }, () => new THREE.Color()) } };      // (the eyelids: rig.js measureEyes, eyeShapes)
    this.paintBB = { min: bb.min.y, h: hgt };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, paint);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vBindY; varying vec3 vBindP;')
        // (a closing lid's own normal, rounded over the eye like a lid over an eyeball, so it lights as smooth skin, not with the
        //  scan's sculpted fold through it: in the scan's frame, carried through the skinning like the normal itself)
        .replace('#include <common>', '#include <common>\nuniform vec4 uEyeA0, uEyeA1, uEyeB0, uEyeB1; varying vec3 vLidN;')
        .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
        { bool e0 = abs(position.x - uEyeA0.x) < abs(position.x - uEyeA1.x); vec4 EA = e0 ? uEyeA0 : uEyeA1, EB = e0 ? uEyeB0 : uEyeB1;
          vec3 ln = normalize(vec3(0.55 * (position.x - EA.x), 0.75 * (position.y - EA.y), position.z - EB.z + 0.013));
          #ifdef USE_SKINNING
          ln = (skinMatrix * vec4(ln, 0.0)).xyz;
          #endif
          vLidN = normalMatrix * ln;
          #ifdef FLIP_SIDED
          vLidN = -vLidN;
          #endif
        }`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvBindY = position.y; vBindP = position;')
        // (a leg up inside the clothes is drawn behind them: legs.js underMarks)
        .replace('#include <common>', '#include <common>\nattribute vec4 aUnder;')
        // (PRESSED ON THE FLOOR: whatever of them is a little way down in it, a hip or a sleeve they're lying on, a hem, is flat on top of
        //  it, as it is on a real floor: floorDrawn)
        .replace('#include <common>', '#include <common>\nuniform float uFloor;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed.y = max(transformed.y, uFloor);')
        .replace('#include <project_vertex>', `#include <project_vertex>
        if (aUnder.x + aUnder.y > 0.0) { vec4 uv4 = mvPosition; uv4.xyz += normalize(mvPosition.xyz) * (aUnder.x * ${UNDER.toFixed(3)} - aUnder.y * ${OVER.toFixed(3)}); gl_Position = projectionMatrix * uv4; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBindY; varying vec3 vBindP; uniform float uOrange, uHair, uHairY, uCoat, uBlink; uniform vec3 uHairCol, uCoatCol, uEyeL, uEyeR, uLidCol; uniform vec2 uCoatY, uEyeSz; uniform vec4 uEyeA0, uEyeA1, uEyeB0, uEyeB1; uniform vec3 uLidCs[6]; varying vec3 vLidN;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        // A BLINK: the upper lid comes down over the painted eye (nothing when open). The lid follows the eye's own opening
        // (rig.js eyeShapes: its corners, its slope, the curve of its top and bottom lines, an almond), from just over the top
        // line down to just over the bottom one; it's the colour of the skin just above the eye, shading across it from the
        // nose out, rounded over the eyeball, soft at every edge, with a curved lash line along its bottom edge
        float lidK = 0.0; vec3 lidC = uLidCol;
        if (uBlink > 0.002) { bool e0 = abs(vBindP.x - uEyeA0.x) < abs(vBindP.x - uEyeA1.x); vec4 EA = e0 ? uEyeA0 : uEyeA1, EB = e0 ? uEyeB0 : uEyeB1;
          vec2 p = vBindP.xy - EA.xy; float cs = cos(EA.w), sn = sin(EA.w), x = (p.x * cs + p.y * sn) / EA.z, y = -p.x * sn + p.y * cs;
          float ax = abs(x), w = max(0.0, 1.0 - x * x), up = EB.x * pow(w, 0.7), lo = -EB.y * pow(w, 0.85);
          float shut = lo + 0.18 * EB.y * w;      // (closed, the lid's edge lies a little over the bottom line, curving down with it)
          float edge = mix(up + 0.0004, shut, uBlink), top = up + (0.3 + 0.35 * uBlink) * EB.x + 0.0008 + 0.0006 * uBlink, sf = 0.00035 + 0.0002 * (1.0 - w);
          // (closing, the lid covers further up too: the lashes and the dark line along the top of the opening come down with it,
          //  instead of staying above a pale lid)
          float zk = 1.0 - smoothstep(0.012, 0.02, abs(vBindP.z - EB.z)), side = 1.0 - smoothstep(0.84, 1.05, ax);
          float lidA = smoothstep(edge - sf, edge + sf, y) * (1.0 - smoothstep(up + 0.0002 + 0.001 * uBlink, top + 0.0012, y));
          lidK = lidA * side * zk;
          // (its colour: the skin above the eye, across it from one corner to the other)
          int i0 = e0 ? 0 : 3; vec3 c0 = uLidCs[i0], c1 = uLidCs[i0 + 1], c2 = uLidCs[i0 + 2];
          lidC = x < 0.0 ? mix(c1, c0, smoothstep(0.0, 1.0, -x)) : mix(c1, c2, smoothstep(0.0, 1.0, x));
          // (rounded over the eyeball: lit across its middle, shading down into the lash line and out to the corners; a soft
          //  fold of a crease where the top of the opening was, as it closes)
          float t = clamp((y - edge) / max(1e-4, up - shut), 0.0, 1.0);
          float rnd = (0.86 + 0.14 * smoothstep(0.0, 0.5, t)) * (0.94 + 0.06 * w) + 0.02 * w * exp(-(t - 0.6) * (t - 0.6) * 10.0);
          float cr = (y - up - 0.12 * EB.x) / 0.0007, crease = exp(-cr * cr) * smoothstep(0.45, 0.9, uBlink) * w;
          lidC *= rnd * (1.0 - 0.13 * crease);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * lidC, lidK);
          // (THE LASH LINE: along the lid's edge, curved with it, thickest in the middle and fading out to the corners, coming
          //  in as the lid closes; and the lashes' soft shadow just under it)
          float th = 0.00028 + 0.0004 * w, dl = y - edge + 0.25 * th;
          float lash = (1.0 - smoothstep(0.35 * th, th, abs(dl))) * (1.0 - smoothstep(0.72, 0.98, ax)) * smoothstep(0.06, 0.35, uBlink) * zk;
          float shade = (1.0 - smoothstep(0.0, 0.0011, edge - y)) * step(y, edge) * side * zk * smoothstep(0.02, 0.2, uBlink) * (1.0 - 0.6 * uBlink);
          diffuseColor.rgb *= 1.0 - 0.3 * shade;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.24, 0.2, 0.19), 0.72 * lash); }
        if (uOrange + uHair + uCoat > 0.0) { vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(0.299, 0.587, 0.114));
          float skin = smoothstep(0.03, 0.1, c.r - c.b) * step(c.g, c.r) * smoothstep(0.12, 0.25, lum);
          float hair = uHair * smoothstep(uHairY - 0.015, uHairY + 0.015, vBindY) * (1.0 - smoothstep(0.1, 0.22, lum));
          float coat = uCoat * (1.0 - skin) * smoothstep(uCoatY.x - 0.02, uCoatY.x + 0.02, vBindY) * (1.0 - smoothstep(uCoatY.y - 0.02, uCoatY.y + 0.02, vBindY));
          c = mix(c, vec3(1.0, 0.17, 0.01) * (0.45 + lum * 1.1), uOrange * mix(0.8, 1.0, skin));
          c = mix(c, uHairCol * (0.75 + lum * 2.0), hair);
          c = mix(c, uCoatCol * (0.7 + lum * 0.8), coat);
          diffuseColor.rgb = c; }`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n        normal = normalize(mix(normal, normalize(vLidN) * faceDirection, 0.85 * lidK));')      // (the lid: its own rounded normal, above)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n        totalEmissiveRadiance = mix(totalEmissiveRadiance, emissive * lidC, lidK);\n        totalEmissiveRadiance = mix(totalEmissiveRadiance, diffuseColor.rgb * 0.3, clamp(uOrange + uHair + uCoat, 0.0, 1.0));');
    };

    charMat(mat);      // (ULTRA's skin and cloth detail: quality.js)

    // ---- automatic skinning: weight each vertex by closeness to each bone segment ----
    let skinIndex, skinWeight;
    if (hit) { skinIndex = hit.si; skinWeight = hit.sw; this.rigged = hit.rigged; this._cutTris = hit.cutTris && Array.from(hit.cutTris); this.cutTriangles = hit.cutTriangles; } else {
    const pos = geo.attributes.position, n = pos.count;
    skinIndex = new Uint16Array(n * 4); skinWeight = new Float32Array(n * 4);
    const ds = new Float32Array(this.defs.length);
    const parentIdx = this.defs.map(d => d.parent ? this.defs.findIndex(e => e.name === d.parent) : -1);
    const adjacent = (i, j) => parentIdx[i] === j || parentIdx[j] === i;
    const headIdx = this.defs.findIndex(d => d.name === 'head'), chestIdx = this.defs.findIndex(d => d.name === 'chest');
    const kH = this.height / 1.68, neckY = this.defs[headIdx].a.y;
    const shoulderX = Math.abs(this.defs.find(d => d.name === 'uArmL').a.x);
    const tposeSoft = this.softShoulders && Math.abs(this.defs.find(d => d.name === 'uArmL').dir.y) < 0.2;      // (softShoulders on a scan stood with its arms out straight)
    const armSh = this.defs.map(d => d.name.startsWith('uArm') || d.name.startsWith('lArm') ? this.defs.find(e => e.name === 'uArm' + d.name.slice(-1)).a : null);
    const sideOf = this.defs.map(d => d.name.includes('Leg') ? (d.name.endsWith('L') ? 1 : -1) : 0);
    const pelvisIdx = this.defs.findIndex(d => d.name === 'pelvis'), hipJointY = this.defs.find(d => d.name === 'uLegL').a.y;
    const nrm = geo.attributes.normal, _n = new THREE.Vector3(), _c = new THREE.Vector3();
    const slotK = new Int32Array(this.defs.length + 2), slotW = new Float64Array(this.defs.length + 2);      // (one vertex's bones and weights)
    // A RIGGED MODEL (its own skeleton and skin weights, e.g. from Mixamo, a scan app's auto-rig, or the procedural
    // people): its weights are used as they are, each of its bones joined to the nearest of our 11 (by name), so the
    // skin bends the way the model's maker meant and nothing is guessed. Anything else is weighted by the code below.
    const rigW = src.isSkinnedMesh && src.skeleton && geo.attributes.skinIndex ? rigMap(src.skeleton.bones, this.defs) : null;
    if (rigW) {
      const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, acc = new Float64Array(this.defs.length);
      for (let i = 0; i < n; i++) {
        acc.fill(0); for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > 0) acc[rigW[si.getComponent(i, j)]] += w; }
        const order = [...acc.keys()].filter(k => acc[k] > 0.001).sort((x, y) => acc[y] - acc[x]).slice(0, 4); let tot = 0; for (const k of order) tot += acc[k];
        for (let j = 0; j < 4; j++) { const k = order[j]; skinIndex[i * 4 + j] = k ?? 0; skinWeight[i * 4 + j] = k == null ? 0 : acc[k] / (tot || 1); }
      }
      this.rigged = true; geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight');
    } else {
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(pos, i);
      if (nrm) _n.fromBufferAttribute(nrm, i);
      let best = 0;
      for (let k = 0; k < this.defs.length; k++) {
        const d = this.defs[k];
        ds[k] = segDist(_v, d.a, d.b) - d.r;
        // skin belongs to a bone only if it faces away from it: stops the side of
        // the torso being glued to an arm hanging against it (and vice versa)
        // (only where arms meet the torso — elsewhere inside-facing folds would be mis-assigned)
        const nearSide = Math.abs(_v.x) < shoulderX + 0.06 * kH && _v.y > hipJointY - 0.1 * kH;
        if (nrm && nearSide && (d.name === 'chest' || d.name === 'pelvis' || d.name.includes('Arm'))) {
          closestOnSeg(_v, d.a, d.b, _c); _c.subVectors(_v, _c);
          const l = _c.length();
          if (l > 0.01 && _n.dot(_c) / l < -0.3) ds[k] += 0.25;
        }
        // the pelvis only owns skin above the tops of the thighs (shorts follow the legs)
        if (k === pelvisIdx && _v.y < hipJointY - 0.03 * kH && Math.abs(_v.x) > 0.03 * kH) ds[k] += 0.3;
        // arms don't own collars / hoods: nothing inboard of the shoulder joint, at or above it
        if (armSh[k] && _v.y > armSh[k].y - 0.08 * kH && Math.abs(_v.x) < Math.abs(armSh[k].x) - 0.035 * kH) ds[k] += 1;
        if (armSh[k] && _v.y > neckY + 0.03 * kH && Math.abs(_v.x) < Math.abs(armSh[k].x) + 0.06 * kH) ds[k] += 1;
        // (a T-pose scan: the arms own nothing of the front and back of the body below and inside the shoulder: an open jacket's
        // fronts were pulled open by the arm coming down)
        if (tposeSoft && armSh[k] && _v.y < armSh[k].y - 0.045 * kH && Math.abs(_v.x) < Math.abs(armSh[k].x) + 0.035 * kH) ds[k] += 1;
        if (tposeSoft && armSh[k] && _v.y < armSh[k].y - 0.12 * kH && Math.abs(_v.x) < Math.abs(armSh[k].x) + 0.16 * kH) ds[k] += 1;      // (nor a jacket hanging open well below the arm)
        if (k === headIdx && Math.abs(_v.x) > 0.13 * kH) ds[k] += 1;      // (and the head owns nothing out over the shoulders)      // (nor anything of the head: a T-posed arm's top is near the jaw)
        // thighs never own the torso (belly, shirt hem) above the hips
        if (sideOf[k] && this.defs[k].name.startsWith('uLeg') && _v.y > hipJointY + 0.05 * kH) ds[k] += 1;
        // legs never own skin from the other side of the body (legs pressed together)
        if (sideOf[k] && sideOf[k] * _v.x < -0.005) ds[k] += 1;
        if (ds[k] < ds[best]) best = k;
      }
      // blend smoothly with the bones joined to the nearest one
      // (worked in two small reused buffers, not new arrays for every vertex: a model has tens of thousands of vertices
      // and every squad member is skinned while the level loads, so the throwaway arrays were a lot of
      // garbage while the level loads. Same weights, same order, to the last bit as the arrays gave)
      const sigma = 0.025;
      let total = 0, ns = 1; slotK[0] = best; slotW[0] = 1;
      for (let k = 0; k < this.defs.length; k++) {
        if (k === best || !adjacent(k, best)) continue;
        let w = Math.exp(-(ds[k] - ds[best]) / sigma);
        // only blend near the joint the two bones share (arms hanging against the
        // torso must not be glued to the chest along their whole length)
        const joint = parentIdx[k] === best ? this.defs[k].a : this.defs[best].a;
        // (a scan made with its arms UP: the shoulder skin has to stretch a long way when the arm comes down, so the arm and
        // the chest blend over a much wider, softer band there, and it stretches smoothly instead of tearing into shards)
        const shJ = this.softShoulders && ((this.defs[k].name.startsWith('uArm') && this.defs[best].name === 'chest') || (this.defs[best].name.startsWith('uArm') && this.defs[k].name === 'chest'));
        if (shJ) w = Math.exp(-(ds[k] - ds[best]) / 0.09);
        // (arms-up scans: the top of the shoulder, in from the joint, stays with the chest when the arm comes down: it stood up
        // in a flap)
        if (shJ && this.defs[k].name.startsWith('uArm') && _v.y > this.defs[k].a.y - 0.01 * kH && Math.abs(_v.x) < Math.abs(this.defs[k].a.x) + 0.02 * kH) w *= 0.15;
        w *= Math.max(0, 1 - _v.distanceTo(joint) / ((shJ ? 0.2 : 0.09) * kH));
        if (w > 0.02) { slotK[ns] = k; slotW[ns] = w; ns++; }
      }
      // (a T-pose scan, over the top of the shoulder: the arm turns ~80 degrees down, and skin half on the chest and half on
      // the arm ends up halfway between, standing out as a fin. So up there it goes over from chest to arm across a short
      // band just inside the shoulder joint, by how far out it is: the shoulder folds over like a real one)
      if (tposeSoft && (this.defs[best].name.startsWith('uArm') || best === chestIdx)) {
        const side = _v.x >= 0 ? 'L' : 'R', ka = this.defs.findIndex(d => d.name === 'uArm' + side), sj = this.defs[ka].a, ax = Math.abs(_v.x), sx = Math.abs(sj.x);
        if (_v.y > sj.y - 0.02 * kH && ax > sx - 0.07 * kH && ax < sx + Math.max(0.12, (this.shoulderBand || [0, 0])[1] + 0.02) * kH && _v.y < neckY + 0.06 * kH) {
          const SB = this.shoulderBand || [-0.02, 0.035], wa = THREE.MathUtils.smoothstep(ax, sx + SB[0] * kH, sx + SB[1] * kH);      // (shoulderBand: a big puff sleeve (Nan's) folds over a longer band, so its top isn't all stretched in one place)
          ns = 0; if (wa > 0.01) { slotK[ns] = ka; slotW[ns] = wa; ns++; } if (wa < 0.99) { slotK[ns] = chestIdx; slotW[ns] = 1 - wa; ns++; }
        }
      }
      // the head is rigid: everything above the jaw follows the head bone 100%
      // (so the face moves exactly with the eyes, which are attached to that bone);
      // only a short band across the neck blends between chest and head
      // (decided by position, not by nearest bone: the chest's thick capsule used to
      // claim the chin and mouth, splitting the face in two when the head turned)
      const headA = this.defs[headIdx].a, rh = Math.hypot(_v.x - headA.x, _v.z - headA.z);
      const inHead = (rh < 0.14 * kH || (rh < 0.2 * kH && _v.y > neckY + 0.07 * kH)) && !this.defs[best].name.includes('Arm');      // (well above the shoulders, a nose or a big jaw further forward is still head)
      if (best === headIdx || best === chestIdx || inHead) {
        const y = _v.y, lo = neckY - 0.045 * kH, hi = neckY + 0.025 * kH;
        // (the whole head is one piece: the chin and the underside of the jaw dip below the neck mark at the front, so in front of
        // the neck they're head down to the mark itself; the neck below blends)
        const jaw = (best === headIdx || inHead) && y >= neckY - 0.01 * kH && (_v.z - headA.z) > 0.035 * kH;
        // (rigid pieces: the hair hanging down the back of the neck goes with the head too, so the head turns with all its hair)
        const hairBack = this.rigid && y > lo - 0.05 * kH && _v.z < headA.z - 0.02 * kH && rh < 0.12 * kH && !this.defs[best].name.includes('Arm');
        if ((best === headIdx || inHead || hairBack) && (y >= hi || jaw || hairBack)) { ns = 1; slotK[0] = headIdx; slotW[0] = 1; }
        else if (y > lo && y < hi && Math.abs(_v.x) < 0.12 * kH && rh < (this.neckR || 1) * kH) { const he = (_v.z - headA.z) > 0.035 * kH ? neckY - 0.01 * kH : hi, t = Math.min(1, (y - lo) / (he - lo)); ns = 2; slotK[0] = headIdx; slotW[0] = t; slotK[1] = chestIdx; slotW[1] = 1 - t; }
        else if (this.neckR && y < hi && rh >= this.neckR * kH && !this.defs[best].name.includes('Arm')) { ns = 1; slotK[0] = chestIdx; slotW[0] = 1; }
        else if (best === chestIdx) { let m = 0; for (let j = 0; j < ns; j++) if (slotK[j] !== headIdx) { slotK[m] = slotK[j]; slotW[m] = slotW[j]; m++; } ns = m; }
      }
      // (neckR, a scan stood with its shoulders up: only the neck itself blends into the head, not the top of the back)
      // heaviest first (a stable sort, as Array.sort is: equal weights keep their order), the top four kept
      for (let j = 1; j < ns; j++) { const kk = slotK[j], ww = slotW[j]; let q = j - 1; while (q >= 0 && slotW[q] < ww) { slotK[q + 1] = slotK[q]; slotW[q + 1] = slotW[q]; q--; } slotK[q + 1] = kk; slotW[q + 1] = ww; }
      if (ns > 4) ns = 4;
      for (let j = 0; j < ns; j++) total += slotW[j];
      for (let j = 0; j < ns; j++) { skinIndex[i * 4 + j] = slotK[j]; skinWeight[i * 4 + j] = slotW[j] / total; }
    }
    await pace();      // (FASTER LOADING: a breath between the big steps, see pace below)
    // RIGID SCANS, THE ARMS: a scan with its arms against its body (or held out in front) had most of the arm's skin given
    // to the chest (nearest bone), so only a thin strip went with the arm and the rest stayed behind as a ghost of the arm.
    // Here the arm is everything out past a cut just inside the arm (the shoulder joint less the arm's own thickness), from
    // the hips up to the shoulder, plus anything near the arm out in front of the chest; each of those goes to the upper arm
    // or the forearm, whichever bone it's nearer
    if (this.rigid || this.armFix) {
      const cD = this.defs[chestIdx], front = cD.center.z + (cD.half ? cD.half[2] : 0.1 * kH);
      for (const S of ['L', 'R']) {
        const ku = this.defs.findIndex(d => d.name === 'uArm' + S), kl = this.defs.findIndex(d => d.name === 'lArm' + S); if (ku < 0 || kl < 0) continue;
        const u = this.defs[ku], l = this.defs[kl], sx = S === 'L' ? 1 : -1, cut = Math.abs(u.a.x) - (this.armCut || 0.042) * kH, top = u.a.y + 0.05 * kH, bot = hipJointY + 0.03 * kH;
        for (let i = 0; i < n; i++) { _v.fromBufferAttribute(pos, i); if (_v.y > top || _v.x * sx <= 0.02 * kH) continue;
          const b0 = this.defs[skinIndex[i * 4]]; if (b0 && b0.name === 'head') continue;
          if (b0 && b0.name.includes('Leg') && _v.distanceTo(l.b) >= 0.16 * kH) continue;
          const du = segDist(_v, u.a, u.b), dl = segDist(_v, l.a, l.b), dm = Math.min(du, dl);
          const side = _v.x * sx > cut && _v.y > bot && dm < 0.072 * kH, ahead = _v.z > front + 0.02 * kH && dm < 0.07 * kH;
          const hand = _v.distanceTo(l.b) < 0.16 * kH && _v.y < l.b.y + 0.04 * kH && (_v.x * sx > Math.abs(l.b.x) - 0.05 * kH);      // (the hand, held against the hip or thigh in the scan: all of it's the arm's)
          if (!(side || ahead || hand || (b0 && b0.name.includes('Arm')))) continue;
          const k = du <= dl ? ku : kl; skinIndex[i * 4] = k; skinWeight[i * 4] = 1; for (let j = 1; j < 4; j++) { skinIndex[i * 4 + j] = 0; skinWeight[i * 4 + j] = 0; } }
      }
      // (long hair hanging down over the shoulders and the arms (modelBody.hairTex): told apart from the sleeve by its colour in
      // the model's own picture (lighter, warmer than a dark top), and it goes with the head, all of it, never the arm)
      if (this.hairTex && geo.attributes.uv && picOf(skin.map)) try {
        const im = picOf(skin.map), cv = document.createElement('canvas'), N = 256; cv.width = cv.height = N; const g2 = cv.getContext('2d', { willReadFrequently: true }); g2.drawImage(im, 0, 0, N, N);
        const px = g2.getImageData(0, 0, N, N).data, uv = geo.attributes.uv, flip = skin.map.flipY, shY = this.defs.find(d => d.name === 'uArmL').a.y, shX = Math.abs(this.defs.find(d => d.name === 'uArmL').a.x);
        for (let i = 0; i < n; i++) { _v.fromBufferAttribute(pos, i); if (_v.y < shY - 0.32 * kH || Math.abs(_v.x) > shX + 0.06 * kH) continue;
          const b0 = this.defs[skinIndex[i * 4]]; if (!b0 || b0.name === 'head') continue;
          let u = uv.getX(i) % 1, w = uv.getY(i) % 1; if (u < 0) u += 1; if (w < 0) w += 1; const X = Math.min(N - 1, Math.floor(u * N)), Y = Math.min(N - 1, Math.floor((flip ? 1 - w : w) * N)), o = (Y * N + X) * 4;
          const r = px[o] / 255, gg = px[o + 1] / 255, bb = px[o + 2] / 255, lum = 0.3 * r + 0.59 * gg + 0.11 * bb;
          if (lum > this.hairTex && r - bb > 0.05 && r < 0.75) { skinIndex[i * 4] = headIdx; skinWeight[i * 4] = 1; for (let j = 1; j < 4; j++) { skinIndex[i * 4 + j] = 0; skinWeight[i * 4 + j] = 0; } } }
        cv.width = cv.height = 1;
      } catch (e) { console.warn('hairTex', e); }
      // (and skin of the body out in the air away from the torso, beside an arm (a hand held out in front in the scan): the arm's)
      const torso = [chestIdx, pelvisIdx], arms = this.defs.map((d, i) => d.name.includes('Arm') ? i : -1).filter(i => i >= 0);
      for (let i = 0; i < n; i++) { if (!torso.includes(skinIndex[i * 4])) continue; _v.fromBufferAttribute(pos, i);
        let dt = Infinity; for (const k of torso) { const D = this.defs[k]; dt = Math.min(dt, segDist(_v, D.a, D.b) - (D.half ? Math.max(D.half[0], D.half[2]) : 0.12 * kH)); }
        if (dt < 0.06 * kH) continue; let best = -1, bd = 0.09 * kH; for (const k of arms) { const d = segDist(_v, this.defs[k].a, this.defs[k].b); if (d < bd) { bd = d; best = k; } }
        if (best >= 0) { skinIndex[i * 4] = best; skinWeight[i * 4] = 1; for (let j = 1; j < 4; j++) { skinIndex[i * 4 + j] = 0; skinWeight[i * 4 + j] = 0; } } }
    }
    // (an arm fused to the side of the body in the scan: the arm's skin and the body's told apart by which way they face, and
    //  the skin the arm hid given its own part's picture: segment.js)
    if (this.armSplit && geo.index) try { this.armSplitInfo = armSeparate(this, geo, skinIndex, skinWeight, texSampler(skin.map, geo.attributes.uv)); } catch (e) { console.warn('arm split', e); }
    await pace();      // (FASTER LOADING: a breath between the big steps, see pace below)
    // Elbows and knees bend smoothly: across a band either side of the joint the skin blends from the upper bone to
    // the lower one by how far along the limb it is (nearest-bone weights left sharp creases and spikes there)
    for (const [up, lo] of [['uArmL', 'lArmL'], ['uArmR', 'lArmR'], ['uLegL', 'lLegL'], ['uLegR', 'lLegR']]) {
      const iu = this.defs.findIndex(d => d.name === up), il = this.defs.findIndex(d => d.name === lo); if (iu < 0 || il < 0) continue;
      const J = this.defs[il].a, dir = this.defs[il].dir.clone().add(this.defs[iu].dir).normalize(), r = (up.startsWith('uArm') ? 0.075 : 0.085) * kH;
      for (let i = 0; i < n; i++) { const b0 = skinIndex[i * 4]; if (b0 !== iu && b0 !== il) continue;
        _v.fromBufferAttribute(pos, i); const sAlong = _v.clone().sub(J).dot(dir); if (Math.abs(sAlong) > r * 1.6) continue;
        const w = THREE.MathUtils.smoothstep(sAlong, -r, r);
        skinIndex[i * 4] = il; skinWeight[i * 4] = w; skinIndex[i * 4 + 1] = iu; skinWeight[i * 4 + 1] = 1 - w; skinIndex[i * 4 + 2] = skinIndex[i * 4 + 3] = 0; skinWeight[i * 4 + 2] = skinWeight[i * 4 + 3] = 0;
        if (w > 0.5) continue; skinIndex[i * 4] = iu; skinWeight[i * 4] = 1 - w; skinIndex[i * 4 + 1] = il; skinWeight[i * 4 + 1] = w;      // (the bigger share first)
      }
    }
    await pace();      // (FASTER LOADING: a breath between the big steps, see pace below)
    // the chest never owns anything down at the legs (a belly overhanging the thighs in the scan, a shirt's hem against them):
    // it goes with the thigh on its side, or it stretched in a strand from the thigh to the chest with every step
    { const uLi = this.defs.findIndex(d => d.name === 'uLegL'), uRi = this.defs.findIndex(d => d.name === 'uLegR'), lowY = hipJointY - 0.06 * kH;
      for (let i = 0; i < n; i++) { if (skinIndex[i * 4] !== chestIdx && !(skinIndex[i * 4 + 1] === chestIdx && skinWeight[i * 4 + 1] > 0)) continue; const y = pos.getY(i); if (y > lowY) continue;
        const leg = pos.getX(i) >= 0 ? uLi : uRi; for (let j = 0; j < 4; j++) if (skinIndex[i * 4 + j] === chestIdx) skinIndex[i * 4 + j] = leg;
        // (two slots now on the same bone: merge them)
        for (let j = 1; j < 4; j++) for (let q = 0; q < j; q++) if (skinIndex[i * 4 + j] === skinIndex[i * 4 + q] && skinWeight[i * 4 + j] > 0) { skinWeight[i * 4 + q] += skinWeight[i * 4 + j]; skinWeight[i * 4 + j] = 0; skinIndex[i * 4 + j] = 0; } } }
    await pace();      // (FASTER LOADING: a breath between the big steps, see pace below)
    // A DRESS OR A SKIRT (modelBody.skirt: the hem's height, a fraction of the person's): the cloth below the hips that
    // isn't the leg itself (the scan's skirt surface, the part between the legs) moves as one piece of cloth: held at the
    // waist, swung by the two thighs by how far over to each side it hangs, never by the shins (so it doesn't fold at the
    // knee). Nearest-bone weights had torn it into two trouser legs and dragged ragged strips between them.
    const cloth = this._clothMask = this.skirt ? new Uint8Array(n) : null, marked = partsIn(geo);
    if (cloth) {
      let hemY = this.skirt * this.height; if (marked) { let y = Infinity; for (let i = 0; i < n; i++) if (marked[i] === CLOTH) y = Math.min(y, pos.getY(i)); hemY = y - 0.02 * kH; }      // (marked: the hem is where the clothes end)
      const legs = ['uLegL', 'lLegL', 'uLegR', 'lLegR'].map(nm => this.defs.find(d => d.name === nm)), uL = this.defs.indexOf(legs[0]), uR = this.defs.indexOf(legs[2]), lL = this.defs.indexOf(legs[1]), lR = this.defs.indexOf(legs[3]);
      const hx = Math.abs(legs[0].a.x), top = hipJointY + 0.04 * kH, acc = new Float64Array(this.defs.length);
      for (let i = 0; i < n; i++) {
        _v.fromBufferAttribute(pos, i); if (_v.y < hemY || _v.y > top) continue; if (marked && marked[i] > CLOTH) continue;      // (a leg, marked as one)
        if (this.skirtStiff != null && this._lum && (this.skirtAll || _v.y < legs[1].a.y) && this._lum(i) >= 0.15) continue;      // (a dark dress: the skin and the sandal straps below the knee, through its slit, are the legs', not the dress's)
        // how far it is from the nearest leg's middle line: the leg's own skin is near it, cloth stands off it
        // (a leg is thick at the top of the thigh and thin at the ankle: the leg's skin is within that of its middle line)
        let dl = Infinity; for (const d of legs) { closestOnSeg(_v, d.a, d.b, _c); const tt = d.a.distanceTo(d.b) > 1e-4 ? _c.distanceTo(d.a) / d.a.distanceTo(d.b) : 0;
          dl = Math.min(dl, _v.distanceTo(_c) - (d.name[0] === 'u' ? 0.095 - 0.03 * tt : 0.062 - 0.022 * tt) * kH); }
        // (and the shoes are the feet's, whatever hangs over them)
        let foot = 0; if (!marked) for (const d of [legs[1], legs[3]]) if (_v.y < 0.065 * kH) foot = Math.max(foot, (1 - THREE.MathUtils.smoothstep(Math.hypot(_v.x - d.b.x, (_v.z - d.b.z) * 0.6), (this.skirtStiff != null ? 0.028 : 0.045) * kH, (this.skirtStiff != null ? 0.042 : 0.07) * kH)) * (1 - THREE.MathUtils.smoothstep(_v.y, 0.035 * kH, 0.065 * kH)));      // (fading out round the shoe: a hem over it goes partly with it)
        if (foot > 0 && this._lum && (this.skirtStiff != null ? this._lum(i) < 0.1 : this.shoeLum && this._lum(i) < this.shoeLum)) foot = 0;      // (dark: the dress's hem round the shoe, not the shoe; shoeLum: a patterned skirt's over a pale shoe)
        const c = (1 - foot) * (this.skirtAll || (marked && marked[i] === CLOTH) ? 1 : THREE.MathUtils.smoothstep(dl, 0.008 * kH, 0.03 * kH)) * THREE.MathUtils.smoothstep(_v.y, hemY - 0.01 * kH, hemY + 0.01 * kH) * (1 - THREE.MathUtils.smoothstep(_v.y, hipJointY - 0.02 * kH, top));
        if (c <= 0) continue;
        const t = THREE.MathUtils.clamp((hipJointY - _v.y) / Math.max(0.05, hipJointY - hemY), 0, 1);
        const wPel = 1 - (this.skirtStiff ?? 0.72) * THREE.MathUtils.smoothstep(t, 0, 0.55), sL0 = THREE.MathUtils.smoothstep(_v.x, -1.3 * hx, 1.3 * hx), tube = (this.skirtTube || 0) * THREE.MathUtils.smoothstep(t, 0.4, 0.75), sL = sL0 + (0.5 - sL0) * tube;      // (skirtTube: below the knee, a tube on both legs equally)
        acc.fill(0);
        for (let j = 0; j < 4; j++) acc[skinIndex[i * 4 + j]] += skinWeight[i * 4 + j] * (1 - c);
        // (a tight dress: lower down, the shins take a share too, so the feet don't kick out of the bottom of it)
        const shin = Math.max(this.skirtShin || 0, tube * 0.6) * THREE.MathUtils.smoothstep(t, 0.45, 1), wLeg = c * (1 - wPel);
        acc[pelvisIdx] += c * wPel; acc[uL] += wLeg * sL * (1 - shin); acc[uR] += wLeg * (1 - sL) * (1 - shin); acc[lL] += wLeg * sL * shin; acc[lR] += wLeg * (1 - sL) * shin;
        const order = [...acc.keys()].filter(k => acc[k] > 0.001).sort((x, y) => acc[y] - acc[x]).slice(0, 4); let tot = 0; for (const k of order) tot += acc[k];
        for (let j = 0; j < 4; j++) { const k = order[j]; skinIndex[i * 4 + j] = k ?? 0; skinWeight[i * 4 + j] = k == null ? 0 : acc[k] / tot; }
        if (c > 0.3) cloth[i] = 1;
      }
    }
    await pace();      // (FASTER LOADING: a breath between the big steps, see pace below)
    // Scans made with arms down have the arms fused to the torso/hips where they
    // touched. Cut triangles that bridge body parts which aren't joined (e.g.
    // forearm↔hip), and joined parts away from their joint (upper arm↔side of
    // chest), so nothing stretches when the limbs move.
    if (geo.index) {
      const idx = geo.index.array, keep = [];
      // first, tidy the labels: skin that's mostly surrounded by arm (e.g. the palm
      // where it pressed against the thigh) becomes arm too, so it moves with the hand
      {
        const nb = Array.from({ length: n }, () => []);
        for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const p = idx[f + e], q = idx[f + (e + 1) % 3]; nb[p].push(q); nb[q].push(p); }
        const arm = this.defs.map(d => d.name.startsWith('lArm') || d.name.startsWith('uArm'));
        const handTips = this.defs.filter(d => d.name.startsWith('lArm')).map(d => d.b);
        for (let it = 0; it < 4; it++) {
          const changes = [];
          for (let i = 0; i < n; i++) {
            const me = skinIndex[i * 4];
            if (arm[me] || this.defs[me].name === 'head') continue;
            _v.fromBufferAttribute(pos, i);
            if (!handTips.some(t => _v.distanceTo(t) < 0.11 * kH)) continue;   // only the palm area
            const cnt = {};
            for (const q of nb[i]) { const b = skinIndex[q * 4]; cnt[b] = (cnt[b] || 0) + 1; }
            let bestB = me, bestC = cnt[me] || 0;
            for (const b in cnt) if (arm[b] && cnt[b] > bestC) { bestB = +b; bestC = cnt[b]; }
            if (bestB !== me) changes.push([i, bestB]);
          }
          for (const [i, b] of changes) { skinIndex[i * 4] = b; skinWeight[i * 4] = 1; for (let j = 1; j < 4; j++) { skinIndex[i * 4 + j] = 0; skinWeight[i * 4 + j] = 0; } }
          if (!changes.length) break;
        }
      }
      const near = (a, b, cx, cy, cz, k = 1) => {
        const j = parentIdx[b] === a ? this.defs[b].a : this.defs[a].a;
        return Math.hypot(cx - j.x, cy - j.y, cz - j.z) < 0.11 * kH * k;
      };
      const isArm = this.defs.map(d => d.name.includes('Arm'));
      const shoulder = (a, b) => this.defs[a].name.startsWith('uArm') && this.defs[b].name === 'chest';
      const core = this.defs.map(d => d.name === 'pelvis' || d.name === 'chest' || d.name.startsWith('uLeg'));
      const hipTop = this.defs.find(d => d.name === 'pelvis').a.y + 0.02 * kH;
      // (armSplit: below the armpit (that far under the shoulder joint, a fraction of the height) the inner arm and the side of
      //  the body are fused in the scan: they come apart there, and the skin between is kept on both, see capCuts)
      const pitY = Math.min(...['uArmL', 'uArmR'].map(nm => this.defs.find(d => d.name === nm).a.y)) - this.armSplit * kH;
      let cut = 0; this._cutTris = [];
      for (let f = 0; f < (this.rigid || this.noCut ? 0 : idx.length); f += 3) {      // (rigid pieces: nothing's cut, every triangle across two parts is copied onto both: rigidify)
        const a = skinIndex[idx[f] * 4], b = skinIndex[idx[f + 1] * 4], c = skinIndex[idx[f + 2] * 4];
        let ok = true;
        if ((a !== b || b !== c) && !(cloth && (cloth[idx[f]] || cloth[idx[f + 1]] || cloth[idx[f + 2]])) && !(marked && marked[idx[f]] > CLOTH)) {      // (a skirt stretches, never tears)
          const cx = (pos.getX(idx[f]) + pos.getX(idx[f + 1]) + pos.getX(idx[f + 2])) / 3;
          const cy = (pos.getY(idx[f]) + pos.getY(idx[f + 1]) + pos.getY(idx[f + 2])) / 3;
          const cz = (pos.getZ(idx[f]) + pos.getZ(idx[f + 1]) + pos.getZ(idx[f + 2])) / 3;
          for (const [p, q] of [[a, b], [b, c], [a, c]]) {
            if (p === q) continue;
            if (core[p] && core[q] && !(sideOf[p] && sideOf[q] && sideOf[p] !== sideOf[q])) continue;   // shirt hems over the hips stay joined (but the two legs come apart)
            if (adjacent(p, q) && (shoulder(p, q) || shoulder(q, p)) && !(this.armSplit && cy < pitY)) continue;        // the armpit: the skin stretches with the arm, never tears open (but an arm held against the body in the scan comes away from it further down)
            if (!adjacent(p, q) || ((isArm[p] || isArm[q]) && !near(p, q, cx, cy, cz))) { ok = false; break; }
          }
        }
        if (ok) keep.push(idx[f], idx[f + 1], idx[f + 2]); else { cut++; this._cutTris.push(idx[f], idx[f + 1], idx[f + 2]); }
      }
      if (cut && !this.rigid && !this.noCut) geo.setIndex(keep);
      this.cutTriangles = cut;
    }
    }
    await pace();      // (FASTER LOADING: a breath between the big steps, see pace below)
    // SMOOTHED SEAMS (modelBody.smooth: passes): each vertex's weights averaged with its neighbours' a few times, between
    // parts that are joined, so a hard seam between two parts (an arm found by a cut, a dress over the legs) bends over a
    // band of skin instead of stretching one row of triangles (the head, the hands and the feet are left as they are)
    if (this.smooth && geo.index) this.smoothWeights(geo, skinIndex, skinWeight, this.smooth);
    skinCache.put(SK, geo, skinIndex, skinWeight, this);
    }
    // THE FINISHED SKIN KEPT TOO (FASTER LOADING): everything from here to the skeleton (the hands and fingers split, the
    // feet tidied, the seams welded, the shoes' seams, the caps on the cuts) is kept on the device the first time (piccache.js,
    // keyed like the skin cache above and by this file's, the family's and the squad's own fingerprints, so any change to how
    // anyone's skinned makes it afresh), with what those steps work out about the person (where their hands, feet and fingers
    // are), and simply put back the next time. Anything those steps make that can't be kept as plain numbers: it's not kept,
    // and done afresh each time as before
    this.finKey = FK;      // (which finished skin this is: what's worked out about their hands later is kept by it too, xmas/habits.js)
    let sk = null;
    if (FIN) try { for (const k in FIN.state) this[k] = thaw(FIN.state[k]); sk = { skinIndex: FIN.si, skinWeight: FIN.sw }; this.finCached = true; } catch (e) { sk = null; }
    if (!sk) {
      const before = new Map(Object.entries(this)), guard0 = finGuard(this);
      // (a phone or headset doesn't keep the full-size pictures: a dress that's cut as cloth reads them from the model's own file, the first time only)
      if (this._clothTex && this._clothTex.small) try { Object.assign(this._clothTex, await famtex.fullPics(url, clothPixels)); } catch (e) { console.warn('cloth pictures', e); this._clothTex = null; }
      await pace();
      this.solidifyPieces(geo, skinIndex, skinWeight);
      this.headShare(geo, skinIndex, skinWeight);
      await pace();
      this.measureHands(geo, skinIndex, skinWeight);
      await pace();
      this.splitHands(geo, skinIndex, skinWeight);
      await pace();
      if (this.fineFingers) try { const o = this.subdivFingers(geo, skinIndex, skinWeight); if (o) { skinIndex = o.skinIndex; skinWeight = o.skinWeight; } } catch (e) { console.warn('fine fingers', e); }
      const marked = !!geo.attributes._part;      // (the legs and the clothes marked in the file: legs.js instead of working them out)
      if (marked) legWeights(this, geo, skinIndex, skinWeight); else try { this.splitFeet(geo, skinIndex, skinWeight); } catch (e) { console.warn('feet', e); this.footAxes = null; }
      await pace();
      if (!marked) try { this.tidyFeet(geo, skinIndex, skinWeight); } catch (e) { console.warn('tidy feet', e); }
      // (a long dress: the dress and the shoes never share a triangle: the hem that touched the shoe in the scan comes away from
      // it, so a stepping foot doesn't drag a strip of dress behind it)
      await pace();
      if (!marked && this.skirtStiff != null && geo.index && this.footBone) {
        const fb = new Set(Object.values(this.footBone)), legI = new Set(['uLegL', 'uLegR', 'lLegL', 'lLegR'].map(nm => this.defs.findIndex(d => d.name === nm))), pel = this.defs.findIndex(d => d.name === 'pelvis');
        const isFoot = (v) => fb.has(skinIndex[v * 4]) && skinWeight[v * 4] > 0.5, isDress = (v) => { let w = 0; for (let j = 0; j < 4; j++) if (skinIndex[v * 4 + j] === pel) w += skinWeight[v * 4 + j]; return w > 0.35; };
        const idx = geo.index.array, keep = []; let cutN = 0;
        // (and below the knee, where the dress's slit meets the shin: a triangle half on the shin and half on the dress was pulled
        //  into a ragged spike along the panel's edge with every step; the panel's edge comes away from the leg instead)
        const lLi = new Set(['lLegL', 'lLegR'].map(nm => this.defs.findIndex(d => d.name === nm))), kneeY = this.defs.find(d => d.name === 'lLegL').a.y;
        const isShin = (v) => { let w = 0; for (let j = 0; j < 4; j++) if (lLi.has(skinIndex[v * 4 + j])) w += skinWeight[v * 4 + j]; return w > 0.5; }, P = geo.attributes.position;
        const dark = (v) => !!this._lum && this._lum(v) < 0.15;
        for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], c = idx[f + 2], ft = isFoot(a) || isFoot(b) || isFoot(c), dr = isDress(a) || isDress(b) || isDress(c);
          if (ft && dr) { cutN++; continue; }
          // (but not the dress itself, by its colour: a patch of it the skinning gave the shin is the dress's again in rig.js,
          //  and cut round it here it left holes in the dress that opened as she sat)
          if (dr && (isShin(a) || isShin(b) || isShin(c)) && Math.max(P.getY(a), P.getY(b), P.getY(c)) < kneeY && !(dark(a) && dark(b) && dark(c))) { cutN++; continue; }
          keep.push(a, b, c); }
        if (cutN) geo.setIndex(keep); this.hemCut = cutN;
      }
      await pace();
      this.bellyRides(geo, skinIndex, skinWeight);
      await pace();
      this.weldWeights(geo, skinIndex, skinWeight);
      await pace();
      if (this._clothMask) try { const pI = this.defs.findIndex(d => d.name === 'pelvis'), hY = this.defs.find(d => d.name === 'uLegL').a.y; this.dressBone(geo, this._clothMask, skinIndex, skinWeight, pI, hY); this._clothMask = null; } catch (e) { console.warn('dress', e); }
      await pace();
      sk = this.capCuts(geo, skinIndex, skinWeight);
      await pace();
      if (!marked) try { sk = this.shoeSeams(geo, sk.skinIndex, sk.skinWeight); } catch (e) { console.warn('shoe seams', e); }
      // (a pair of shorts' hem at the knee: the cloth with the thigh, the skin below it with the shin: segment.js)
      if (marked) { if (!this.skirt) shortsWeights(this, geo, sk.skinIndex, sk.skinWeight); }
      else if (!this.rigid && !this.skirt) try { this.hemInfo = hemSplit(this, geo, sk.skinIndex, sk.skinWeight, texSampler(skin.map, geo.attributes.uv)); } catch (e) { console.warn('hem', e); }
      if (this.rigid) sk = this.rigidify(geo, sk.skinIndex, sk.skinWeight);      // (modelBody.rigid: every part a separate solid piece)
      // (THE FINE RIG: each point's weights spread onto the rings round the joints, the twist bones and the helpers: rig.js)
      else if (this.fineRig !== false && !NO_RIG) { await pace(); try { sk = refineSkin(this, geo, sk); } catch (e) { console.warn('rig', e); this.fineRig = false; } }
      if (marked) { underMarks(this, geo); geo.deleteAttribute('_part'); geo.deleteAttribute('_bare'); }
      neckMarks(this, geo);
      // (NATURAL SHOULDERS: the arms hang from sloping shoulders, not from a ball: shoulders.js)
      if (this.shoulderOf && this.fineRig !== false && !NO_RIG && !this.rigid && !NO_SHOULDERS) { await pace(); try { const D = (await import('./xmas/shoulders/' + this.shoulderOf + '.js')).default; sk = await naturalShoulders(this, geo, sk, D, pace); } catch (e) { console.warn('shoulders', e); } }
      try { this.skinLow = skinLowPoints(this, geo, sk.skinIndex, sk.skinWeight); } catch (e) { console.warn('skin low', e); this.skinLow = null; }      // (the skin's own lowest points, for the floor: overFloor)
      if (FK) finPut(FK, url, geo, sk, this, before, guard0, { rigged: this.rigged, cutTris: this._cutTris ? Int32Array.from(this._cutTris) : this._cutTris, cutTriangles: this.cutTriangles, bb });
    }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sk.skinIndex, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sk.skinWeight, 4));

    // ---- one bone per body, all siblings, bind = T-pose ----
    this.bones = this.defs.map(d => { const b = new THREE.Bone(); b.position.copy(d.center); this.group.add(b); return b; });
    for (const eb of this.extraBones || []) { const b = new THREE.Bone(); b.position.copy(this.parts[eb.name].def.center); this.group.add(b); this.bones.push(b); }
    // the fine rig's bones after those (worked out from them each frame in sync: rig.js)
    this.rig = null;
    if (!this.rigid && this.fineRig !== false && !NO_RIG) try { const rig = new Rig(this); if (rig.spec) { this.bones.push(...rig.makeBones(this.group)); this.rig = rig; } } catch (e) { console.warn('rig', e); }
    this.addBellyMorph(geo);
    this.mesh = new THREE.SkinnedMesh(charGeo(this, geo), mat);      // (the tier's levels of detail: quality.js)
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);
    if (this.rig) { const rig = this.rig; this.mesh.onBeforeRender = () => { rig.drawnAt = performance.now(); }; }      // (its springs only move while it's being drawn)
    this.group.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.bones), this.mesh.matrixWorld);
    // (the legs under a tight dress, on the same skeleton: rig.js underlay)
    this.underMesh = null; if (this.underlay) try { this.underMesh = underlayMesh(this, this.mesh); } catch (e) { console.warn('underlay', e); }
    // (a long dress rebuilt as cloth, and the legs under it, on the same skeleton: skirt.js)
    this.clothObj = null; if (this.cloth && this.rig) try { this.clothObj = clothMeshes(this, this.mesh); } catch (e) { console.warn('cloth', e); } this._clothTex = null;
    if (geo.morphAttributes.position) { this.mesh.updateMorphTargets(); this.mesh.morphTargetInfluences[0] = 0; }
    this.ready = true;
    this.modelLoaded = true;
    this.sync();
    try { window.__onModelReady && window.__onModelReady(); } catch (e) {}      // (main.js builds its shaders, and its shadow's, straight away)
    // (clothes going wrong must never fail the model: that used to put a second, made-up body inside this one)
    if (this.wantUniform) try { this.wearUniform(); } catch (e) { console.warn('uniform', e); }
    if (this.wantShoes) try { this.wearShoes(this.wantShoes); } catch (e) { console.warn('shoes', e); }
  }

  // A Lidl staff uniform: a navy polo shirt (short sleeves, yellow trim) and navy trousers made from
  // the body itself (the torso, upper arms and legs of the skin, pushed out a little and skinned to
  // the same bones, so it moves exactly with them), a Lidl badge on the chest and a name badge.
  // The head, forearms, hands and shoes stay as they are.
  // Trainers: a shell round each foot made from the model's own foot (so it fits and moves with the leg):
  // the upper in `color` with a slight sheen, a darker sole.
  wearShoes(color = 0x111111) {
    this.wantShoes = color;
    if (!this.modelLoaded || this.shoes) return;
    const src = shellGeo(this), pos = src.attributes.position, nrm = src.attributes.normal, n = pos.count;
    if (!nrm) return;
    const si = src.attributes.skinIndex, D = this.defs, kH = this.height / 1.68, v = new THREE.Vector3();
    const legs = D.map((d, i) => d.name.startsWith('lLeg') ? i : -1).filter(i => i >= 0).concat(Object.values(this.footBone || {}));      // (the feet have their own bones)
    let minY = Infinity; for (let i = 0; i < n; i++) if (legs.includes(si.getX(i))) minY = Math.min(minY, pos.getY(i));
    const top = minY + 0.11 * kH, sole = minY + 0.028 * kH;
    const kind = new Uint8Array(n);
    for (let i = 0; i < n; i++) { if (!legs.includes(si.getX(i))) continue; const y = pos.getY(i); if (y < top) kind[i] = 1; }
    const geo = new THREE.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3), up = new THREE.Color(color), dark = new THREE.Color(0x3a3a3a), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const y = pos.getY(i), off = (y < sole ? 0.016 : 0.011) * kH;
      P[i * 3] = pos.getX(i) + nrm.getX(i) * off; P[i * 3 + 1] = Math.max(minY - 0.004, pos.getY(i) + nrm.getY(i) * off); P[i * 3 + 2] = pos.getZ(i) + nrm.getZ(i) * off;
      c.copy(y < minY + 0.018 * kH ? dark : up); c.multiplyScalar(0.92 + 0.08 * Math.sin(i * 7.31));
      C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', nrm.clone()); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    geo.setAttribute('skinIndex', si.clone()); geo.setAttribute('skinWeight', src.attributes.skinWeight.clone());
    const idx = src.index ? src.index.array : Array.from({ length: n }, (_, i) => i), keep = [];
    for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], cc = idx[f + 2]; if (kind[a] + kind[b] + kind[cc] >= 2) keep.push(a, b, cc); }
    for (const i of keep) if (!kind[i]) P[i * 3 + 1] = Math.min(P[i * 3 + 1], top);          // a clean line round the ankle, no spikes
    geo.setIndex(keep);
    const shell = new THREE.SkinnedMesh(geo, new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: 40, specular: 0x333333 })); shell.frustumCulled = false;
    this.group.add(shell); shell.bind(this.mesh.skeleton, this.mesh.bindMatrix);
    this.shoes = shell;
  }

  wearUniform(name = '') {
    this.wantUniform = true; this.uniformName = name || this.uniformName || '';
    if (!this.modelLoaded || this.uniform) return;
    const src = shellGeo(this), pos = src.attributes.position, nrm = src.attributes.normal, n = pos.count;
    if (!nrm) return;
    const si = src.attributes.skinIndex, D = this.defs, kH = this.height / 1.68;
    const ix = (nm) => D.findIndex(d => d.name === nm), head = ix('head'), chest = ix('chest'), pelvis = ix('pelvis');
    const neckY = D[head].a.y, hipY = D[ix('uLegL')].a.y, beltY = hipY + 0.07 * kH, collarY = neckY - 0.045 * kH;
    const v = new THREE.Vector3(), segT = (d) => { const ab = v.clone().sub(d.a), L = d.b.distanceTo(d.a); return L > 1e-4 ? ab.dot(d.dir) / L : 0; };
    // per vertex: 0 = not clothing, 1 = shirt, 2 = trousers; plus a trim flag
    const kind = new Uint8Array(n), trim = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, i);
      const b = si.getX(i), d = D[b]; if (!d) continue;      // (the hands have their own bones now: no uniform on them)
      const nm = d.name;
      if (b === head) continue;
      if (b === chest) {       // everything but a round neck opening (the shoulders stay covered right up to the top)
        const r = Math.hypot(v.x - D[head].a.x, v.z - D[head].a.z);
        if (v.y > collarY && r < 0.095 * kH) continue;
        if (v.y > collarY - 0.06 * kH && r < 0.11 * kH && v.y > collarY - 0.06 * kH + (r - 0.06 * kH) * 0.6) trim[i] = 1;
        kind[i] = v.y > beltY ? 1 : 2; continue;
      }
      if (b === pelvis) { kind[i] = v.y > beltY ? 1 : 2; continue; }
      if (nm.startsWith('uArm')) { kind[i] = 1; continue; }
      if (nm.startsWith('lArm')) { const t = segT(d); if (t < 0.8) { kind[i] = 1; if (t > 0.72) trim[i] = 1; } continue; }   // long sleeves, a cuff at the wrist
      if (nm.startsWith('uLeg')) { kind[i] = 2; continue; }
      if (nm.startsWith('lLeg')) { if (segT(d) < 0.86) kind[i] = 2; continue; }
    }
    // the shell: the same vertices, pushed out along their normals (shirt a touch looser than the trousers)
    const geo = new THREE.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3);
    const NAVY = new THREE.Color(0x1b2a52), DARK = new THREE.Color(0x141b33), YEL = new THREE.Color(0xffd400), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const off = (kind[i] === 2 ? 0.011 : 0.014) * kH;
      P[i * 3] = pos.getX(i) + nrm.getX(i) * off; P[i * 3 + 1] = pos.getY(i) + nrm.getY(i) * off; P[i * 3 + 2] = pos.getZ(i) + nrm.getZ(i) * off;
      c.copy(kind[i] === 2 ? DARK : NAVY);
      const shade = 0.97 + 0.03 * Math.sin(i * 12.9898); c.multiplyScalar(shade);     // a little weave
      C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('normal', nrm.clone());
    geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    geo.setAttribute('skinIndex', si.clone()); geo.setAttribute('skinWeight', src.attributes.skinWeight.clone());
    const idx = src.index ? src.index.array : Array.from({ length: n }, (_, i) => i), keep = [];
    for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], cc = idx[f + 2]; if ((kind[a] ? 1 : 0) + (kind[b] ? 1 : 0) + (kind[cc] ? 1 : 0) >= 2) keep.push(a, b, cc); }   // (2 of 3: smoother edges)
    geo.setIndex(keep);
    if (src.morphAttributes.position) { geo.morphAttributes.position = src.morphAttributes.position; geo.morphTargetsRelative = src.morphTargetsRelative; }     // (the shirt grows with the belly)
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x0b0f1c, side: THREE.DoubleSide });
    const shell = new THREE.SkinnedMesh(geo, mat); shell.frustumCulled = false; if (geo.morphAttributes.position) shell.updateMorphTargets();
    this.group.add(shell); shell.bind(this.mesh.skeleton, this.mesh.bindMatrix);
    // badges on the chest: the Lidl logo over the heart, a name badge on the other side
    const front = (sx) => {     // the front of the chest at this side, just under the collar
      let best = null;
      for (let i = 0; i < n; i++) { if (kind[i] !== 1) continue; v.fromBufferAttribute(pos, i);
        if (v.y < neckY - 0.2 * kH || v.y > neckY - 0.11 * kH || Math.abs(v.x - sx * 0.065 * kH) > 0.03 * kH) continue;
        if (!best || v.z > best.z) best = v.clone(); }
      return best;
    };
    const cb = this.bones[chest], cc = D[chest].center;
    const badge = (tex, w, h, p) => { if (!p) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(w * kH, h * kH), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.position.set(p.x - cc.x, p.y - cc.y, p.z - cc.z + 0.018 * kH); cb.add(m); };
    // a proper polo collar: a yellow-edged navy band round the neck opening, on the chest bone
    { const na = D[head].a, ring = new THREE.TorusGeometry(0.097 * kH, 0.014 * kH, 8, 28); ring.rotateX(Math.PI / 2); ring.scale(1, 1, 0.9);
      const col = new THREE.Mesh(ring, new THREE.MeshLambertMaterial({ color: 0x1b2a52, emissive: 0x0b0f1c }));
      col.position.set(na.x - cc.x, collarY + 0.012 * kH - cc.y, na.z - cc.z - 0.004 * kH); col.rotation.x = 0.18; cb.add(col);
      const edge = new THREE.Mesh(new THREE.TorusGeometry(0.106 * kH, 0.004 * kH, 6, 28), new THREE.MeshLambertMaterial({ color: 0xffd400, emissive: 0x332a00 }));
      edge.geometry.rotateX(Math.PI / 2); edge.scale.set(1, 1, 0.9); edge.position.copy(col.position).add(new THREE.Vector3(0, 0.012 * kH, 0)); edge.rotation.x = 0.18; cb.add(edge);
      // placket: two buttons down the front
      for (let k = 0; k < 2; k++) { const fp = front(0); if (!fp) break; const bt = new THREE.Mesh(new THREE.SphereGeometry(0.006 * kH, 6, 4), new THREE.MeshLambertMaterial({ color: 0xffd400 })); bt.position.set(fp.x - cc.x, fp.y + 0.03 * kH - k * 0.035 * kH - cc.y, fp.z - cc.z + 0.016 * kH); cb.add(bt); } }
    badge(UNIFORM_TEX.logo(), 0.075, 0.075, front(1));
    badge(UNIFORM_TEX.name(this.uniformName), 0.075, 0.03, front(-1));
    this.uniform = shell;
  }

  // Keep every loose piece of the scan in one piece. Scans contain small
  // separate fragments (and splitting arms from the body leaves slivers); if a
  // fragment's vertices follow different bones it tears apart and drifts around
  // the body. Each separate piece is found (vertices welded by position), the
  // main body is left alone, every other piece follows a single bone rigidly
  // (whichever bone most of it already followed), and tiny specks are removed.
  // Where each hand really is on the scan: the middle of the hand's own skin
  // (wrist to fingertips), so held things sit in the palm, not off the fingertips.
  measureHands(geo, skinIndex, skinWeight) {
    const pos = geo.attributes.position, kH = this.height / 1.68, v = new THREE.Vector3(), dir = new THREE.Vector3();
    this.handC = {};
    for (const name of ['lArmL', 'lArmR']) {
      const k = this.defs.findIndex(d => d.name === name), d = this.defs[k];
      dir.subVectors(d.b, d.a).normalize();
      const len = 0.15 * kH, sum = new THREE.Vector3(); let n = 0;
      for (let i = 0; i < pos.count; i++) {
        if (skinIndex[i * 4] !== k || skinWeight[i * 4] < 0.5) continue;
        v.fromBufferAttribute(pos, i);
        const along = v.clone().sub(d.b).dot(dir);       // 0 at the fingertips, negative toward the elbow
        if (along < -len || along > 0.03 * kH || v.distanceTo(d.b) > len * 1.3) continue;
        sum.add(v); n++;
      }
      if (n > 20) this.handC[name] = sum.multiplyScalar(1 / n);
    }
  }
  // A "fat" shape for the scanned model (used for players getting bigger in multiplayer): the lower front of the
  // torso swells into a round belly that pushes out and sags a little, the waist and hips widen, love handles at the
  // sides. Stored as a morph (0 = as scanned, 1 = the biggest) so it rides along with the skinning.
  // The skin that joined two parts that move apart (an arm pressed against the side, the palm on the thigh) used to be
  // cut out, which left holes in the body when the arms swung. Instead it's put back, stuck fast to the body (the
  // chest, the hips, or a thigh): the body stays whole and the limb just moves away from it.
  // Copies of the same point (where the texture has a seam) must move together, or the skin splits open along the
  // seam when a limb moves: every copy gets the same (averaged) bone weights.
  // HOW MUCH OF THE HEAD'S TURN EACH POINT FOLLOWS, worked out beforehand for everyone (tools/headshare.py) and kept in the
  // model's file (_HEADW): the face and the skull all of it, collars and clothes none, the skin of the neck easing between
  // them, and hanging hair one even fade from the jaw to its ends. So the neck twists like a neck, a collar stays still, and
  // long hair swings and drapes in one piece instead of tearing where one strand went with the head and the next with the chest
  headShare(geo, skinIndex, skinWeight) {
    const a = geo.attributes._headw; if (!a) return; const mk = partsIn(geo); geo.deleteAttribute('_headw'); if (mk) geo.setAttribute('_part', new THREE.BufferAttribute(mk, 1));
    if (mk && a.itemSize > 3) { const br = new Uint8Array(a.count); let any = false; for (let i = 0; i < a.count; i++) if ((br[i] = Math.round(a.getW(i) * 255))) any = true; if (any) geo.setAttribute('_bare', new THREE.BufferAttribute(br, 1)); }      // (skin a slit shows: legs.js underMarks)
         // (kept until everyone's skinned: legs.js)
    const hd = this.defs.findIndex(d => d.name === 'head'), ch = this.defs.findIndex(d => d.name === 'chest'); if (hd < 0 || ch < 0) return;
    for (let i = 0; i < a.count; i++) {
      const t = a.getX(i), o = i * 4;
      if (t > 0.002) { skinIndex[o] = t >= 0.5 ? hd : ch; skinWeight[o] = Math.max(t, 1 - t); skinIndex[o + 1] = t >= 0.5 ? ch : hd; skinWeight[o + 1] = Math.min(t, 1 - t); for (let j = 2; j < 4; j++) { skinIndex[o + j] = 0; skinWeight[o + j] = 0; } continue; }
      // (nothing of the head's: any share it was given goes to the chest)
      let w = 0; for (let j = 0; j < 4; j++) if (skinIndex[o + j] === hd) { w += skinWeight[o + j]; skinWeight[o + j] = 0; skinIndex[o + j] = 0; }
      if (w > 0) { let k = -1; for (let j = 0; j < 4; j++) if (skinIndex[o + j] === ch && skinWeight[o + j] > 0) k = j; if (k < 0) for (let j = 0; j < 4 && k < 0; j++) if (skinWeight[o + j] === 0) k = j; if (k < 0) k = 3; skinIndex[o + k] = ch; skinWeight[o + k] += w; }
      // (heaviest first, as everything after expects)
      for (let j = 1; j < 4; j++) for (let q = j; q > 0 && skinWeight[o + q] > skinWeight[o + q - 1]; q--) { const x = skinWeight[o + q], y = skinIndex[o + q]; skinWeight[o + q] = skinWeight[o + q - 1]; skinIndex[o + q] = skinIndex[o + q - 1]; skinWeight[o + q - 1] = x; skinIndex[o + q - 1] = y; }
    }
    this.headShared = true;
  }
  weldWeights(geo, skinIndex, skinWeight) {
    const pos = geo.attributes.position, n = pos.count, groups = new Map();
    for (let i = 0; i < n; i++) { const key = `${Math.round(pos.getX(i) * 4000)},${Math.round(pos.getY(i) * 4000)},${Math.round(pos.getZ(i) * 4000)}`; const g = groups.get(key); if (g) g.push(i); else groups.set(key, [i]); }
    let fixed = 0;
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      let same = true; for (const i of g) for (let j = 0; j < 4; j++) if (skinIndex[i * 4 + j] !== skinIndex[g[0] * 4 + j] || Math.abs(skinWeight[i * 4 + j] - skinWeight[g[0] * 4 + j]) > 1e-3) same = false;
      if (same) continue;
      // only copies on joined parts (a seam on the arm, the shoulder...): a palm resting on a thigh in the scan shares
      // points with the thigh, and averaging those made a strip of skin stretch from the hand to the leg
      const doms = [...new Set(g.map(i => skinIndex[i * 4]))], par = (b) => { const d = this.defs[b]; return d && d.parent ? this.defs.findIndex(e => e.name === d.parent) : -1; };
      if (doms.some(a => doms.some(b => a !== b && par(a) !== b && par(b) !== a))) continue;
      const acc = new Map(); for (const i of g) for (let j = 0; j < 4; j++) { const w = skinWeight[i * 4 + j]; if (w > 0) acc.set(skinIndex[i * 4 + j], (acc.get(skinIndex[i * 4 + j]) || 0) + w); }
      const top = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top.reduce((t, x) => t + x[1], 0);
      for (const i of g) for (let j = 0; j < 4; j++) { skinIndex[i * 4 + j] = top[j] ? top[j][0] : 0; skinWeight[i * 4 + j] = top[j] ? top[j][1] / tot : 0; }
      fixed++;
    }
    this.weldedSeams = fixed;
  }
  // RIGID PIECES (modelBody.rigid): for a scan whose skin stretched between parts (arms held against the body in the scan),
  // every vertex goes 100% with the one part it mostly belonged to, so the upper arm, forearm, hand, thigh, shin, foot, torso
  // and head each move as a solid piece and nothing can stretch between them. Triangles that straddled two parts are
  // copied, one copy riding on each part (fresh vertices: no piece shares one with another), so a bent joint overlaps a
  // little where the pieces meet instead of opening a hole.
  smoothWeights(geo, skinIndex, skinWeight, passes) {
    const n = geo.attributes.position.count, idx = geo.index.array, D = this.defs, B = D.length;
    const nb = Array.from({ length: n }, () => new Set()); for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const p = idx[f + e], q = idx[f + (e + 1) % 3]; nb[p].add(q); nb[q].add(p); }
    const par = D.map(d => d.parent ? D.findIndex(e => e.name === d.parent) : -1), joined = (a, b) => a === b || par[a] === b || par[b] === a;
    const fixed = (k) => k >= B || D[k].name === 'head';
    let W = new Float32Array(n * B), W2 = new Float32Array(n * B);
    for (let v = 0; v < n; v++) for (let j = 0; j < 4; j++) { const k = skinIndex[v * 4 + j], w = skinWeight[v * 4 + j]; if (w > 0 && k < B) W[v * B + k] += w; }
    const skip = new Uint8Array(n); for (let v = 0; v < n; v++) for (let j = 0; j < 4; j++) if (skinWeight[v * 4 + j] > 0.01 && fixed(skinIndex[v * 4 + j])) skip[v] = 1;
    for (let it = 0; it < passes; it++) {
      W2.set(W);
      for (let v = 0; v < n; v++) { if (skip[v]) continue; let main = 0; for (let k = 1; k < B; k++) if (W[v * B + k] > W[v * B + main]) main = k;
        let c = 1; const acc = W2.subarray(v * B, v * B + B); acc.fill(0); for (let k = 0; k < B; k++) acc[k] = W[v * B + k];
        for (const q of nb[v]) { if (skip[q]) continue; c++; for (let k = 0; k < B; k++) if (W[q * B + k] && joined(k, main)) acc[k] += W[q * B + k]; }
        let t = 0; for (let k = 0; k < B; k++) t += acc[k]; for (let k = 0; k < B; k++) acc[k] /= t || 1; }
      const tmp = W; W = W2; W2 = tmp;
    }
    for (let v = 0; v < n; v++) { if (skip[v]) continue; const ks = []; for (let k = 0; k < B; k++) if (W[v * B + k] > 0.01) ks.push(k); ks.sort((a, b) => W[v * B + b] - W[v * B + a]); ks.length = Math.min(4, ks.length);
      let t = 0; for (const k of ks) t += W[v * B + k]; for (let j = 0; j < 4; j++) { const k = ks[j]; skinIndex[v * 4 + j] = k ?? 0; skinWeight[v * 4 + j] = k == null ? 0 : W[v * B + k] / t; } }
  }
  rigidify(geo, skinIndex, skinWeight) {
    if (!geo.index) return { skinIndex, skinWeight };
    const n = geo.attributes.position.count, idx = geo.index.array, prim = new Int32Array(n);
    for (let v = 0; v < n; v++) { let b = 0; for (let j = 1; j < 4; j++) if (skinWeight[v * 4 + j] > skinWeight[v * 4 + b]) b = j; prim[v] = skinIndex[v * 4 + b]; }
    // (bits of the body left out in the air, away from the torso but beside an arm, e.g. skin of a hand held out in front in
    // the scan: those are the arm's, or they'd hang in the air where the arm was)
    { const D = this.defs, kH = this.height / 1.68, pos = geo.attributes.position, _p = new THREE.Vector3(), torso = D.map((d, i) => d.name === 'chest' || d.name === 'pelvis' ? i : -1).filter(i => i >= 0), arms = D.map((d, i) => d.name.includes('Arm') ? i : -1).filter(i => i >= 0);
      for (let v = 0; v < n; v++) { if (!torso.includes(prim[v])) continue; _p.fromBufferAttribute(pos, v);
        let dt = Infinity; for (const k of torso) dt = Math.min(dt, segDist(_p, D[k].a, D[k].b) - (D[k].half ? Math.max(D[k].half[0], D[k].half[2]) : 0.12 * kH));
        if (dt < 0.06 * kH) continue; let best = -1, bd = 0.09 * kH; for (const k of arms) { const d = segDist(_p, D[k].a, D[k].b); if (d < bd) { bd = d; best = k; } }
        if (best >= 0) prim[v] = best; } }
    // (specks: a vertex on a part none of its neighbours are on goes with the part most of them are on)
    { const nb = Array.from({ length: n }, () => []); for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const p = idx[f + e], q = idx[f + (e + 1) % 3]; nb[p].push(q); nb[q].push(p); }
      const cnt = new Map();
      for (let it = 0; it < 4; it++) { let ch = 0; for (let v = 0; v < n; v++) { const L = nb[v]; if (L.length < 3) continue; cnt.clear(); for (const q of L) cnt.set(prim[q], (cnt.get(prim[q]) || 0) + 1);
          const own = cnt.get(prim[v]) || 0; if (own * 4 >= L.length) continue; let best = prim[v], bc = own; for (const [k, c] of cnt) if (c > bc) { bc = c; best = k; } if (best !== prim[v]) { prim[v] = best; ch++; } }
        if (!ch) break; } }
    const dup = new Map(), extra = [], out = [];
    for (let f = 0; f < idx.length; f += 3) {
      const a = idx[f], b = idx[f + 1], c = idx[f + 2], pa = prim[a], pb = prim[b], pc = prim[c];
      if (pa === pb && pb === pc) { out.push(a, b, c); continue; }
      for (const B of new Set([pa, pb, pc])) for (const v of [a, b, c]) {
        if (prim[v] === B) { out.push(v); continue; }
        const key = v * 512 + B; let nv = dup.get(key); if (nv === undefined) { nv = n + extra.length; dup.set(key, nv); extra.push([v, B]); }
        out.push(nv);
      }
    }
    const m = n + extra.length;
    for (const name of Object.keys(geo.attributes)) {
      const at = geo.attributes[name], k = at.itemSize, arr = new at.array.constructor(m * k);
      for (let v = 0; v < n; v++) for (let c = 0; c < k; c++) arr[v * k + c] = at.getComponent(v, c);
      extra.forEach(([v], j) => { for (let c = 0; c < k; c++) arr[(n + j) * k + c] = at.getComponent(v, c); });
      geo.setAttribute(name, new THREE.BufferAttribute(arr, k, at.normalized));
    }
    const si = new Uint16Array(m * 4), sw = new Float32Array(m * 4);
    for (let v = 0; v < n; v++) { si[v * 4] = prim[v]; sw[v * 4] = 1; }
    extra.forEach(([, B], j) => { si[(n + j) * 4] = B; sw[(n + j) * 4] = 1; });
    geo.setIndex(m > 65535 ? new THREE.BufferAttribute(new Uint32Array(out), 1) : new THREE.BufferAttribute(new Uint16Array(out), 1));
    this.rigidSeams = extra.length;
    return { skinIndex: si, skinWeight: sw };
  }
  capCuts(geo, skinIndex, skinWeight) {
    const tris = this._cutTris || []; this._cutTris = null; if (!tris.length || !geo.index) return { skinIndex, skinWeight };
    const D = this.defs, n = geo.attributes.position.count, rank = (b) => { const nm = D[b] ? D[b].name : ''; return nm === 'chest' ? 5 : nm === 'pelvis' ? 4 : nm.startsWith('uLeg') ? 3 : nm === 'head' ? 2 : nm.startsWith('lLeg') ? 1 : 0; };
    const dup = new Map(), extra = [], newTris = [];
    for (let f = 0; f < tris.length; f += 3) {
      const vs = [tris[f], tris[f + 1], tris[f + 2]], ls = vs.map(v => skinIndex[v * 4]);
      if (ls.some(l => !D[l] || D[l].name.startsWith('lArm'))) continue;      // (skin where a hand touched the thigh is just dropped: put back, it hung off the leg like a strip)
      if (ls.every(l => D[l].name.startsWith('lLeg')) && new Set(ls.map(l => D[l].name)).size > 1) continue;      // (and where the two ankles touched in the scan: put back on one of them, it stuck out of the ankle like a fin with every step)
      let target = ls[0]; for (const l of ls) if (rank(l) > rank(target)) target = l;
      if (rank(target) === 0) { target = ls.find((l, i) => ls.indexOf(l) !== i) ?? ls[0]; }        // (no body part in it: whichever two of them share)
      // (armSplit: skin between an upper arm and the side of the body, fused in the scan, is kept on both: the body's copy keeps
      //  its side whole and the arm's keeps the inside of the arm whole, so lifting the arm opens no hole on either, in the
      //  scan's own picture)
      const ua = this.armSplit ? ls.find(l => D[l].name.startsWith('uArm')) : undefined, both = ua != null && ls.every(l => l === ua || D[l].name === 'chest');
      for (const T of both ? [target, ua] : [target]) for (const v of vs) {
        if (skinIndex[v * 4] === T && skinWeight[v * 4] > 0.99) { newTris.push(v); continue; }
        const key = v * 64 + T; let nv = dup.get(key); if (nv === undefined) { nv = n + extra.length; dup.set(key, nv); extra.push([v, T]); }
        newTris.push(nv);
      }
      if (both) this.armSplitTris = (this.armSplitTris || 0) + 1;
    }
    const m = n + extra.length;
    for (const name of Object.keys(geo.attributes)) {
      const at = geo.attributes[name], k = at.itemSize, arr = new at.array.constructor(m * k);
      for (let v = 0; v < n; v++) for (let c = 0; c < k; c++) arr[v * k + c] = at.getComponent(v, c);          // (works for interleaved data too)
      extra.forEach(([v], j) => { for (let c = 0; c < k; c++) arr[(n + j) * k + c] = at.getComponent(v, c); });
      geo.setAttribute(name, new THREE.BufferAttribute(arr, k, at.normalized));
    }
    const si = new Uint16Array(m * 4), sw = new Float32Array(m * 4); si.set(skinIndex); sw.set(skinWeight);
    extra.forEach(([, t], j) => { si[(n + j) * 4] = t; sw[(n + j) * 4] = 1; });
    geo.setIndex(Array.from(geo.index.array).concat(newTris));
    this.cappedTriangles = tris.length / 3;
    return { skinIndex: si, skinWeight: sw };
  }

  // SPECKS AND FLAPS BELOW THE KNEE: a few points of one part left among another's (a dark thread of a sandal's strap
  // taken for the dress, a bit of one boot where the feet touched in the scan taken for the other leg) went their own way
  // with each step, as specks and flaps round the ankles. Each takes its neighbours' part when nearly all of them are another.
  tidyFeet(geo, skinIndex, skinWeight) {
    if (!this.footBone || !geo.index) return;
    const pos = geo.attributes.position, n = pos.count, idx = geo.index.array, D = this.defs, fL = this.footBone.lLegL, fR = this.footBone.lLegR;
    const lL = D.findIndex(d => d.name === 'lLegL'), lR = D.findIndex(d => d.name === 'lLegR'), knee = Math.min(D[lL].a.y, D[lR].a.y) - 0.03 * this.height / 1.68;
    const cls = new Int8Array(n).fill(-1), sideOf = (v) => { let a = 0, b = 0, t = 0; for (let j = 0; j < 4; j++) { const bi = skinIndex[v * 4 + j], w = skinWeight[v * 4 + j]; t += w; if (bi === fL || bi === lL) a += w; else if (bi === fR || bi === lR) b += w; } return a > 0.5 * t ? 0 : b > 0.5 * t ? 1 : 2; };
    // (skin, not cloth, well below the knee is the shin's, never the thigh's: a heel's back half on the thigh swung out with it)
    const uL = D.findIndex(d => d.name === 'uLegL'), uR = D.findIndex(d => d.name === 'uLegR'), cloth = this._clothMask, shinY = knee - 0.04 * this.height / 1.68;
    for (let v = 0; v < n; v++) { if (pos.getY(v) >= shinY || (cloth && cloth[v])) continue;
      for (let j = 0; j < 4; j++) { const b = skinIndex[v * 4 + j]; if (b !== uL && b !== uR) continue; const to = b === uL ? lL : lR; let slot = -1; for (let q = 0; q < 4; q++) if (q !== j && skinIndex[v * 4 + q] === to && skinWeight[v * 4 + q] > 0) slot = q;
        if (slot >= 0) { skinWeight[v * 4 + slot] += skinWeight[v * 4 + j]; skinWeight[v * 4 + j] = 0; skinIndex[v * 4 + j] = 0; } else skinIndex[v * 4 + j] = to; }
      for (let a = 1; a < 4; a++) for (let c = a; c > 0 && skinWeight[v * 4 + c] > skinWeight[v * 4 + c - 1]; c--) { const ti = skinIndex[v * 4 + c], tw = skinWeight[v * 4 + c]; skinIndex[v * 4 + c] = skinIndex[v * 4 + c - 1]; skinWeight[v * 4 + c] = skinWeight[v * 4 + c - 1]; skinIndex[v * 4 + c - 1] = ti; skinWeight[v * 4 + c - 1] = tw; } }
    const low = new Uint8Array(n); for (let v = 0; v < n; v++) if (pos.getY(v) < knee) { low[v] = 1; cls[v] = sideOf(v); }
    const nb = Array.from({ length: n }, () => null);
    for (let f = 0; f < idx.length; f += 3) for (let e = 0; e < 3; e++) { const p = idx[f + e], q = idx[f + (e + 1) % 3]; if (!low[p] || !low[q]) continue; (nb[p] || (nb[p] = [])).push(q); (nb[q] || (nb[q] = [])).push(p); }
    let fixed = 0;
    for (let it = 0; it < 4; it++) { const ch = [];
      for (let v = 0; v < n; v++) { const L = nb[v]; if (!L || L.length < 3) continue; const c = [0, 0, 0]; for (const q of L) c[cls[q]]++;
        let best = cls[v]; for (let k = 0; k < 2; k++) if (k !== cls[v] && c[k] >= 0.75 * L.length) best = k;      // (only ever onto a leg or foot: a leg point taken onto the dress spread up her shin, pass by pass, and her shins swung with the hips)
        if (best !== cls[v]) { let src = -1; for (const q of L) if (cls[q] === best) { src = q; break; } ch.push([v, src, best]); } }
      for (const [v, src, b] of ch) { for (let j = 0; j < 4; j++) { skinIndex[v * 4 + j] = skinIndex[src * 4 + j]; skinWeight[v * 4 + j] = skinWeight[src * 4 + j]; } cls[v] = b; }
      fixed += ch.length; if (!ch.length) break; }
    // (a skirt to the floor over rigid shoes, Lisa's: no shin ever shows, so whatever below the knee is on a shin and not
    //  the shoe is the skirt's inside, and swung out through the hem as flaps with each step: it goes with the skirt nearest it)
    // (strappy sandals under a dress that stops above them, Sophie's, after her feet were brought together: bits of strap and
    //  ankle went with the dress, the thigh or the other leg, and were left by her ankles as chips and shards with every step.
    //  Each foot and its ankle, up to a hand's width above it and blending into the shin above that, now go with that foot,
    //  all but the black of the dress; a bit near the floor by neither foot is dropped)
    if (this.rigidAnkles && this.footAxes) { const kH = this.height / 1.68, feet = Object.entries(this.footAxes).map(([nm, a]) => ({ f: this.footBone[nm], s: nm === 'lLegL' ? lL : lR, a })), y0 = Math.max(...feet.map(F => F.a.ankle.y));
      const lo = y0 + 0.05 * kH, hi = y0 + 0.12 * kH; this._dropLow = new Uint8Array(n);
      for (let v = 0; v < n; v++) { if (!low[v]) continue; const y = pos.getY(v); if (y > hi) continue; if (this._lum && this._lum(v) < 0.1) continue;
        let F = null, bd = 0.11 * kH; for (const G of feet) { const d = Math.hypot(pos.getX(v) - G.a.ankle.x, pos.getZ(v) - G.a.ankle.z); if (d < bd) { bd = d; F = G; } }
        if (!F) { if (y < lo) this._dropLow[v] = 1; continue; }
        const t = y <= lo ? 1 : 1 - (y - lo) / (hi - lo); skinIndex[v * 4] = F.f; skinWeight[v * 4] = t; skinIndex[v * 4 + 1] = F.s; skinWeight[v * 4 + 1] = 1 - t; skinIndex[v * 4 + 2] = skinIndex[v * 4 + 3] = 0; skinWeight[v * 4 + 2] = skinWeight[v * 4 + 3] = 0;
        if (t < 0.5) { skinIndex[v * 4] = F.s; skinWeight[v * 4] = 1 - t; skinIndex[v * 4 + 1] = F.f; skinWeight[v * 4 + 1] = t; } cls[v] = F.s === lL ? 0 : 1; fixed++; }
      let k = 0; const keep = []; for (let t = 0; t < idx.length; t += 3) { const a0 = idx[t], b0 = idx[t + 1], c0 = idx[t + 2]; if (this._dropLow[a0] || this._dropLow[b0] || this._dropLow[c0]) { k++; continue; } keep.push(a0, b0, c0); }
      if (k) geo.setIndex(keep); this.droppedChips = k; this._dropLow = null; }
    if (this.rigidFeet && this.skirt && this.shoeLum) { const fw = (v) => { let w = 0; for (let j = 0; j < 4; j++) { const b = skinIndex[v * 4 + j]; if (b === fL || b === fR) w += skinWeight[v * 4 + j]; } return w; };
      // (the trainers are whole pieces of the scan's picture of their own, touching the floor; the skirt's pieces stop above it.
      //  A piece reaching the floor (or a small one wholly below the shoe's top: its laces, its collar) within a shoe's reach of
      //  an ankle is that shoe, all of it (its ankle too, under the skirt), and nothing else is. Before, the shoe was guessed by a box round the ankle: the trainer sat a little outside the leg's
      //  line in the scan, so part of it stayed on the skirt and tore away, and the box carried bits of hem as flaps. A piece
      //  wider or longer than a shoe is the hem lying on the floor, and goes with the skirt.)
      const kH0 = this.height / 1.68, shoe = new Int32Array(n).fill(-1); {
        const par = new Int32Array(n); for (let v = 0; v < n; v++) par[v] = v; const fd = (v) => { while (par[v] !== v) { par[v] = par[par[v]]; v = par[v]; } return v; };
        for (let t = 0; t < idx.length; t += 3) { const a0 = idx[t], b0 = idx[t + 1], c0 = idx[t + 2]; if (!low[a0] || !low[b0] || !low[c0]) continue; par[fd(a0)] = fd(b0); par[fd(b0)] = fd(c0); }
        const C = new Map(); for (let v = 0; v < n; v++) { if (!low[v]) continue; const r = fd(v); let o = C.get(r); if (!o) C.set(r, o = { n: 0, x: 0, z: 0, y0: 1e9, y1: -1e9, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }); o.n++; const x = pos.getX(v), z = pos.getZ(v); o.x += x; o.z += z; o.y0 = Math.min(o.y0, pos.getY(v)); o.y1 = Math.max(o.y1, pos.getY(v)); o.x0 = Math.min(o.x0, x); o.x1 = Math.max(o.x1, x); o.z0 = Math.min(o.z0, z); o.z1 = Math.max(o.z1, z); }
        const feet = Object.entries(this.footAxes || {}).map(([nm, a]) => ({ f: this.footBone[nm], a }));
        for (const o of C.values()) { o.x /= o.n; o.z /= o.n; o.f = -1; const lowest = Math.min(...feet.map(F => F.a.ankle.y)); if (o.y0 > 0.02 * kH0 && o.y1 > lowest + 0.05 * kH0) continue; if (o.x1 - o.x0 > 0.17 * kH0 || o.z1 - o.z0 > 0.34 * kH0) { o.hem = true; continue; }
          let bd = 0.16 * kH0; for (const F of feet) { const d = Math.hypot(o.x - F.a.ankle.x, o.z - F.a.ankle.z); if (d < bd) { bd = d; o.f = F.f; } } }
        // (and any piece lying wholly inside a shoe, its lining or insole, goes with it: left on the skirt it trailed behind as a stick)
        for (const F of feet) { const S = [...C.values()].filter(o => o.f === F.f); if (!S.length) continue; const B = [Math.min(...S.map(o => o.x0)), Math.max(...S.map(o => o.x1)), Math.min(...S.map(o => o.z0)), Math.max(...S.map(o => o.z1)), Math.max(...S.map(o => o.y1))], e = 0.01 * kH0;
          for (const o of C.values()) if (o.f < 0 && !o.hem && o.x0 > B[0] - e && o.x1 < B[1] + e && o.z0 > B[2] - e && o.z1 < B[3] + e && o.y1 < B[4] + e) o.f = F.f; }
        for (let v = 0; v < n; v++) { if (!low[v]) continue; const o = C.get(fd(v)); if (o.hem) { cls[v] = 3; continue; } if (o.f < 0) continue; const F = feet.find(F => F.f === o.f); if (pos.getY(v) < F.a.ankle.y + 0.11 * kH0) shoe[v] = o.f; } }
      // (parts of the scan's trainers face inward, so from some sides they vanished and only a sliver of the shoe showed, like a
      //  stick: each shoe's faces and normals are turned to face out from its middle)
      { const nor = geo.attributes.normal, A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3(), N = new THREE.Vector3(), M = new THREE.Vector3();
        for (const f of new Set(shoe)) { if (f < 0) continue; const mid = new THREE.Vector3(); let k = 0; for (let v = 0; v < n; v++) if (shoe[v] === f) { mid.x += pos.getX(v); mid.y += pos.getY(v); mid.z += pos.getZ(v); k++; } mid.divideScalar(k);
          for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2]; if (shoe[a] !== f || shoe[b] !== f || shoe[c] !== f) continue;
            A.fromBufferAttribute(pos, a); B.fromBufferAttribute(pos, b); Cc.fromBufferAttribute(pos, c); N.subVectors(B, A).cross(M.subVectors(Cc, A)); M.copy(A).add(B).add(Cc).divideScalar(3).sub(mid);
            if (N.dot(M) < 0) { idx[t + 1] = c; idx[t + 2] = b; } }
          if (nor) for (let v = 0; v < n; v++) if (shoe[v] === f) { N.fromBufferAttribute(nor, v); M.set(pos.getX(v), pos.getY(v), pos.getZ(v)).sub(mid); if (N.dot(M) < 0) nor.setXYZ(v, -N.x, -N.y, -N.z); } }
        geo.index.needsUpdate = true; if (nor) nor.needsUpdate = true; }
      const footW = (v) => shoe[v] >= 0 ? 1 : 0;
      // (the trainer goes wholly onto its foot)
      for (let v = 0; v < n; v++) { if (shoe[v] < 0) continue; skinIndex[v * 4] = shoe[v]; skinWeight[v * 4] = 1; for (let j = 1; j < 4; j++) { skinIndex[v * 4 + j] = 0; skinWeight[v * 4 + j] = 0; } cls[v] = shoe[v] === fL ? 0 : 1; fixed++; }
      const from = new Int32Array(n).fill(-1), queue = []; for (let v = 0; v < n; v++) if (low[v] && cls[v] === 2) { from[v] = v; queue.push(v); }
      for (let h = 0; h < queue.length; h++) { const v = queue[h]; for (const q of nb[v] || []) if (from[q] < 0 && cls[q] !== 2 && footW(q) < 0.3) { from[q] = from[v]; queue.push(q); } }
      // (a bit not joined to the skirt below the knee, only to the shoe, takes the nearest of the skirt's points)
      const seeds = queue.filter(v => from[v] === v); let lost = 0;
      for (let v = 0; v < n; v++) { if (!low[v] || from[v] >= 0 || cls[v] === 2 || footW(v)) continue; let best = -1, bd = 1e9; const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
        for (const q of seeds) { const d = (pos.getX(q) - x) ** 2 + (pos.getY(q) - y) ** 2 + (pos.getZ(q) - z) ** 2; if (d < bd) { bd = d; best = q; } } if (best >= 0) { from[v] = best; lost++; } }
      this.tidiedLost = lost;
      for (let v = 0; v < n; v++) { const src = from[v]; if (src < 0 || src === v) continue; for (let j = 0; j < 4; j++) { skinIndex[v * 4 + j] = skinIndex[src * 4 + j]; skinWeight[v * 4 + j] = skinWeight[src * 4 + j]; } fixed++; }
      // (and the skirt's own points there that were part on a shin let go of it: half-pulled by a stepping leg, they tore)
      for (let v = 0; v < n; v++) { if (!low[v] || footW(v) >= 0.3) continue; let t = 0, s = 0; for (let j = 0; j < 4; j++) { const b = skinIndex[v * 4 + j], w = skinWeight[v * 4 + j]; t += w; if (b === lL || b === lR) s += w; }
        if (s <= 0 || s >= t - 1e-4) continue; for (let j = 0; j < 4; j++) { const b = skinIndex[v * 4 + j]; if (b === lL || b === lR) { skinWeight[v * 4 + j] = 0; skinIndex[v * 4 + j] = 0; } else skinWeight[v * 4 + j] /= (t - s) / t || 1; }
        for (let a = 1; a < 4; a++) for (let c = a; c > 0 && skinWeight[v * 4 + c] > skinWeight[v * 4 + c - 1]; c--) { const ti = skinIndex[v * 4 + c], tw = skinWeight[v * 4 + c]; skinIndex[v * 4 + c] = skinIndex[v * 4 + c - 1]; skinWeight[v * 4 + c] = skinWeight[v * 4 + c - 1]; skinIndex[v * 4 + c - 1] = ti; skinWeight[v * 4 + c - 1] = tw; }
        fixed++; } }
    this.tidiedFeet = fixed;
  }
  // WHERE A SHOE TOUCHED SOMETHING ELSE IN THE SCAN (a hem resting on it, a dress's train round the heel, the other leg):
  // the triangles joining the shoe to it were stretched by every step into long flat shards along the floor. Each such
  // triangle now goes wholly with the other side (its corners on the shoe are copied, skinned as that side), so the shoe
  // stays one solid piece and what touched it moves on its own, nothing stretched between them.
  shoeSeams(geo, skinIndex, skinWeight) {
    if (!this.footBone || !geo.index) return { skinIndex, skinWeight };
    const feet = Object.entries(this.footBone).map(([nm, f]) => [f, this.defs.findIndex(d => d.name === nm)]), n = geo.attributes.position.count, idx = geo.index.array, pos = geo.attributes.position, kH = this.height / 1.68;
    const kneeY = {}; for (const [, k] of feet) kneeY[k] = this.defs[k].a.y - 0.04 * kH;
    const topY = this.footAxes ? Math.max(...Object.values(this.footAxes).map(a => a.ankle.y)) + 0.03 * kH : 0;
    const share = (v, b) => { let w = 0; for (let j = 0; j < 4; j++) if (skinIndex[v * 4 + j] === b) w += skinWeight[v * 4 + j]; return w; };
    const dup = new Map(), extra = [], out = Array.from(idx); let seams = 0;
    for (let f = 0; f < idx.length; f += 3) {
      for (const [fb, k] of feet) {
        const vs = [idx[f], idx[f + 1], idx[f + 2]], side = vs.map(v => share(v, fb) + share(v, k));
        if (!vs.some(v => share(v, fb) >= 0.3) && !(pos.getY(vs[0]) < kneeY[k] && side.some(x => x >= 0.5))) continue;      // (the shoe, or the shin below the knee: a hem against the ankle too)
        let src = 0, hi = 0; for (let e = 1; e < 3; e++) { if (side[e] < side[src]) src = e; if (side[e] > side[hi]) hi = e; }
        if (side[hi] - side[src] < 0.3) continue;
        // (the triangle goes with the side that has two of its corners: the odd corner is copied, skinned as that side)
        const midS = (side[hi] + side[src]) / 2, up = [0, 1, 2].filter(e => side[e] >= midS);
        if (up.length >= 2) { const lo = [0, 1, 2].filter(e => !up.includes(e)); for (const e of lo) { const key = vs[e] + ',' + vs[hi]; let nv = dup.get(key); if (nv === undefined) { nv = n + extra.length; dup.set(key, nv); extra.push([vs[e], vs[hi]]); } out[f + e] = nv; } seams++; break; }
        if (this.skirt && this.footAxes && Math.max(pos.getY(vs[0]), pos.getY(vs[1]), pos.getY(vs[2])) < topY) { out[f] = out[f + 1] = out[f + 2] = -1; seams++; break; }      // (a hem's own edge on the shoe: given to the hem it lay on the floor where the foot had been, a sliver at every step; it's under the skirt, so it goes)
        for (let e = 0; e < 3; e++) { if (side[e] < midS) continue; const key = vs[e] + ',' + vs[src]; let nv = dup.get(key); if (nv === undefined) { nv = n + extra.length; dup.set(key, nv); extra.push([vs[e], vs[src]]); } out[f + e] = nv; }
        seams++; break;
      }
    }
    if (out.includes(-1)) { const kept = out.filter(x => x >= 0); out.length = 0; for (const x of kept) out.push(x); if (!extra.length) { geo.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(out), 1) : out); this.shoeSeamTris = seams; return { skinIndex, skinWeight }; } }
    if (!extra.length) return { skinIndex, skinWeight };
    const m = n + extra.length;
    for (const name of Object.keys(geo.attributes)) {
      const at = geo.attributes[name], k = at.itemSize, arr = new at.array.constructor(m * k);
      for (let v = 0; v < n; v++) for (let c = 0; c < k; c++) arr[v * k + c] = at.getComponent(v, c);
      extra.forEach(([v], j) => { for (let c = 0; c < k; c++) arr[(n + j) * k + c] = at.getComponent(v, c); });
      geo.setAttribute(name, new THREE.BufferAttribute(arr, k, at.normalized));
    }
    const si = new Uint16Array(m * 4), sw = new Float32Array(m * 4); si.set(skinIndex.subarray ? skinIndex.subarray(0, n * 4) : skinIndex); sw.set(skinWeight.subarray ? skinWeight.subarray(0, n * 4) : skinWeight);
    extra.forEach(([, src], j) => { for (let c = 0; c < 4; c++) { si[(n + j) * 4 + c] = skinIndex[src * 4 + c]; sw[(n + j) * 4 + c] = skinWeight[src * 4 + c]; } });
    geo.setIndex(m > 65535 ? new THREE.BufferAttribute(new Uint32Array(out), 1) : out);
    this.shoeSeamTris = seams;
    return { skinIndex: si, skinWeight: sw };
  }
  addBellyMorph(geo) {
    const ch = this.parts.chest && this.parts.chest.def, pe = this.parts.pelvis && this.parts.pelvis.def; if (!ch || !pe) return;
    const pos = geo.attributes.position, d = new Float32Array(pos.count * 3), v = new THREE.Vector3(), kH = this.height / 1.68;
    const y0 = pe.a.y, y1 = ch.b.y, bellyY = y0 + (y1 - y0) * 0.36, zc = ch.center.z, W = (ch.half ? ch.half[0] : 0.17) * 1.25, D = ch.half ? ch.half[2] : 0.12;
    // (only the torso's own skin swells forwards and down: the belly's push is shared out by how much each point is skinned
    // to the pelvis and chest. The tops of the thighs used to get it too, and since it rides along with the thigh, a high
    // knee (a sprint, sitting down) turned that forward push upwards, straight through the shirt: a big tear at the hips)
    const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, torso = new Set(['pelvis', 'chest'].map(n => this.defs.findIndex(d => d.name === n)));
    const torsoShare = (i) => { if (!si || !sw) return 1; let t = 0; for (let j = 0; j < 4; j++) if (torso.has(si.getComponent(i, j))) t += sw.getComponent(i, j); return t; };
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); if (v.y < y0 - 0.12 * kH || v.y > y1 - 0.05 * kH) continue;
      const fy = Math.exp(-(((v.y - bellyY) / (0.2 * kH)) ** 2)), fx = Math.exp(-((v.x / (W * 1.4)) ** 2)), front = THREE.MathUtils.smoothstep(v.z - zc, -D * 0.6, D * 0.9);
      if (Math.abs(v.x) > W * 2.2) continue;                                               // (not the arms hanging by the sides)
      const ts = torsoShare(i), belly = fy * fx * front * ts, waist = Math.exp(-(((v.y - (y0 + (y1 - y0) * 0.22)) / (0.22 * kH)) ** 2));
      d[i * 3] = v.x * 0.38 * waist;                                                        // wider at the waist and hips (sideways: fine on a thigh whichever way it swings)
      d[i * 3 + 1] = -0.035 * kH * belly;                                                   // the belly hangs a bit
      d[i * 3 + 2] = 0.2 * kH * belly + (v.z - zc) * 0.25 * waist * ts;                     // out the front (and a bit deeper all round)
    }
    geo.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; geo.morphTargetsRelative = true;
  }
  // Give each scanned hand (wrist to fingertips) its own bone that normally just follows the forearm, so a hand
  // can be tucked away inside the forearm (scaled to nothing) while a posed gesture hand stands in for it (emotes).
  // FINER FINGERS (modelBody.fineFingers: Paul's older, coarser scan): every triangle on the fingers and thumbs is cut in four
  // (each edge's middle a new point, rounded out between the two ends' own normals (Phong tessellation), its picture and
  // weights halfway between theirs), and the triangles next to them are cut to meet those points (no cracks). A curled
  // finger then bends over twice as many points and stays round instead of folding into flat facets. Once, at skin time;
  // kept with the finished skin.
  subdivFingers(geo, SI, SW) {
    if (!geo.index || !this.extraBones) return null;
    const B = this.defs.length, E = this.extraBones, pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count, idx = geo.index.array;
    const isF = new Uint8Array(E.length); E.forEach((e, k) => { if (e.kind === 'fingers' || e.kind === 'middle' || e.kind === 'thumb') isF[k] = 1; });
    const fw = new Float32Array(n); for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < 4; j++) { const b = SI[i * 4 + j] - B; if (b >= 0 && isF[b]) w += SW[i * 4 + j]; } fw[i] = w; }
    // (points welded by position: the same edge either side of a seam in the picture is cut the same way, at the same place)
    const pk = new Int32Array(n), pmap = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 2e4) + ',' + Math.round(pos.getY(i) * 2e4) + ',' + Math.round(pos.getZ(i) * 2e4); let id = pmap.get(k); if (id === undefined) { id = pmap.size; pmap.set(k, id); } pk[i] = id; }
    const NN = new Float32Array(pmap.size * 3); if (nor) for (let i = 0; i < n; i++) { NN[pk[i] * 3] += nor.getX(i); NN[pk[i] * 3 + 1] += nor.getY(i); NN[pk[i] * 3 + 2] += nor.getZ(i); }
    for (let k = 0; k < pmap.size; k++) { const l = Math.hypot(NN[k * 3], NN[k * 3 + 1], NN[k * 3 + 2]) || 1; NN[k * 3] /= l; NN[k * 3 + 1] /= l; NN[k * 3 + 2] /= l; }
    const ek = (a, b) => { const x = pk[a], y = pk[b]; return x < y ? x * 4194304 + y : y * 4194304 + x; }, cutE = new Set();
    let nT = 0; for (let f = 0; f < idx.length; f += 3) { const a = idx[f], b = idx[f + 1], c = idx[f + 2]; if (Math.max(fw[a], fw[b], fw[c]) < 0.25) continue; nT++; cutE.add(ek(a, b)); cutE.add(ek(b, c)); cutE.add(ek(c, a)); }
    if (!nT) return null;
    // the new points
    const names = Object.keys(geo.attributes).filter(k => k !== 'skinIndex' && k !== 'skinWeight'), src = names.map(k => geo.attributes[k]), add = names.map(() => []), sIA = [], sWA = [];
    const mid = new Map(); let m = n; const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), M = new THREE.Vector3(), Q = new THREE.Vector3(), R = new THREE.Vector3(), N0 = new THREE.Vector3(), N1 = new THREE.Vector3(), wm = new Map();
    const midOf = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; let v = mid.get(k); if (v !== undefined) return v; v = m++; mid.set(k, v);
      names.forEach((nm, q) => { const A = src[q], s2 = A.itemSize; for (let j = 0; j < s2; j++) add[q].push((A.array[a * s2 + j] + A.array[b * s2 + j]) / 2); });
      // (rounded out: the middle moved onto each end's own tangent plane, and three quarters of the way there)
      P0.fromBufferAttribute(pos, a); P1.fromBufferAttribute(pos, b); M.addVectors(P0, P1).multiplyScalar(0.5); N0.fromArray(NN, pk[a] * 3); N1.fromArray(NN, pk[b] * 3);
      Q.copy(M).addScaledVector(N0, -M.clone().sub(P0).dot(N0)); R.copy(M).addScaledVector(N1, -M.clone().sub(P1).dot(N1)); M.lerp(Q.add(R).multiplyScalar(0.5), 0.75);
      const pi = names.indexOf('position'), o = add[pi].length - 3; add[pi][o] = M.x; add[pi][o + 1] = M.y; add[pi][o + 2] = M.z;
      const ni = names.indexOf('normal'); if (ni >= 0) { const o2 = add[ni].length - 3; N0.add(N1).normalize(); add[ni][o2] = N0.x; add[ni][o2 + 1] = N0.y; add[ni][o2 + 2] = N0.z; }
      wm.clear(); for (const u of [a, b]) for (let j = 0; j < 4; j++) { const w = SW[u * 4 + j]; if (w > 0) wm.set(SI[u * 4 + j], (wm.get(SI[u * 4 + j]) || 0) + w / 2); }
      const top = [...wm.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4), tot = top.reduce((s3, x) => s3 + x[1], 0) || 1;
      for (let j = 0; j < 4; j++) { sIA.push(top[j] ? top[j][0] : 0); sWA.push(top[j] ? top[j][1] / tot : 0); }
      return v; };
    const out = [];
    for (let f = 0; f < idx.length; f += 3) { let a = idx[f], b = idx[f + 1], c = idx[f + 2]; let s0 = cutE.has(ek(a, b)), s1 = cutE.has(ek(b, c)), s2 = cutE.has(ek(c, a)); const cnt = s0 + s1 + s2;
      if (!cnt) { out.push(a, b, c); continue; }
      if (cnt === 3) { const ab = midOf(a, b), bc = midOf(b, c), ca = midOf(c, a); out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); continue; }
      // (turned round so the cut edges come first, keeping the winding)
      while (!(cnt === 1 ? s0 : s0 && s1)) { [a, b, c] = [b, c, a]; [s0, s1, s2] = [s1, s2, s0]; }
      if (cnt === 1) { const ab = midOf(a, b); out.push(a, ab, c, ab, b, c); }
      else { const ab = midOf(a, b), bc = midOf(b, c); out.push(ab, b, bc, a, ab, bc, a, bc, c); } }
    names.forEach((nm, q) => { const A = src[q], arr = new A.array.constructor(m * A.itemSize); arr.set(A.array); arr.set(add[q], n * A.itemSize); geo.setAttribute(nm, new THREE.BufferAttribute(arr, A.itemSize, A.normalized)); });
    const nSI = new SI.constructor(m * 4), nSW = new SW.constructor(m * 4); nSI.set(SI); nSW.set(SW); nSI.set(sIA, n * 4); nSW.set(sWA, n * 4);
    geo.setIndex(new THREE.BufferAttribute(m > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1));
    this.fineFingerInfo = { tris: nT, added: m - n, before: n };
    return { skinIndex: nSI, skinWeight: nSW };
  }
  splitHands(geo, skinIndex, skinWeight) {
    const pos = geo.attributes.position, kH = this.height / 1.68, v = new THREE.Vector3(), dir = new THREE.Vector3();
    this.handBone = {}; this.handHide = { lArmL: false, lArmR: false }; this.handLen = 0.165 * kH;
    this.extraBones = []; this.handAxes = {}; this.handPose = {};
    const handVerts = {};
    ['lArmL', 'lArmR'].forEach((name) => {
      const k = this.defs.findIndex(d => d.name === name); if (k < 0) return; const d = this.defs[k], nb = this.defs.length + this.extraBones.length;
      dir.subVectors(d.b, d.a).normalize(); const list = [];
      for (let i = 0; i < pos.count; i++) {
        if (skinIndex[i * 4] !== k) continue;
        v.fromBufferAttribute(pos, i); if (v.clone().sub(d.b).dot(dir) < -this.handLen) continue;      // (up the arm from the wrist)
        for (let sl = 0; sl < 4; sl++) if (skinIndex[i * 4 + sl] === k) skinIndex[i * 4 + sl] = nb;
        list.push(i);
      }
      if (list.length) { this.handBone[name] = nb; this.extraBones.push({ kind: 'hand', name }); handVerts[name] = list; }
    });
    // the fingers of the model's own hand: two more bones per hand (the middle finger, and the rest), hinged across
    // the knuckles, so a hand can make a fist or flip someone off with its own fingers
    for (const name of Object.keys(handVerts)) try { this.splitFingers(geo, name, handVerts[name], pos, skinIndex, skinWeight, dir.subVectors(this.parts[name].def.b, this.parts[name].def.a).normalize().clone()); } catch (e) { console.warn('fingers', e); }
  }
  // The lower front of the torso (the belly just above each hip joint) takes a share of the thigh on its side, as a real
  // belly is pushed up by a knee coming up. Stood still it changes nothing (every bone is where it was bound); with the
  // knee driven up (a sprint, sitting down) the belly above it lifts and folds with it, where before the thigh swung
  // forward through it and the shorts tore up through the shirt (worst with a big belly: see addBellyMorph)
  // A DRESS THAT SWINGS: the dress's share that hangs from the waist (see the skirt's skinning above) hangs from its own
  // bone, the pelvis's but on a spring about the hips: it trails a little when they set off, swings on when they stop, and
  // flares out a touch when they turn. Never more than ~3 degrees (a couple of centimetres at the hem, inside the room
  // the cloth already stands off the legs), and nothing at the waist itself (the turn's about the hips), so it never tears.
  dressBone(geo, cloth, skinIndex, skinWeight, pelvisIdx, hipY) {
    const kH = this.height / 1.68, pos = geo.attributes.position, n = pos.count, db = this.defs.length + this.extraBones.length; let cnt = 0, lo = 1e9, cx = 0, cz = 0;
    for (let i = 0; i < n; i++) { if (!cloth[i]) continue; let hit = false; for (let j = 0; j < 4; j++) if (skinIndex[i * 4 + j] === pelvisIdx && skinWeight[i * 4 + j] > 0) { skinIndex[i * 4 + j] = db; hit = true; }
      if (hit) { cnt++; lo = Math.min(lo, pos.getY(i)); cx += pos.getX(i); cz += pos.getZ(i); } }
    if (!cnt) return;
    this.extraBones.push({ kind: 'dress', name: 'pelvis' });
    this.dressAxes = { pivot: new THREE.Vector3(cx / cnt, hipY + 0.02 * kH, cz / cnt), L: Math.max(0.2 * kH, hipY - lo), vel: new THREE.Vector3() };
  }
  bellyRides(geo, skinIndex, skinWeight) {
    const D = this.defs, ix = (n) => D.findIndex(d => d.name === n), pel = ix('pelvis'), chest = ix('chest'), uL = ix('uLegL'), uR = ix('uLegR'); if (pel < 0 || uL < 0 || uR < 0) return;
    const pos = geo.attributes.position, kH = this.height / 1.68, hipY = D[uL].a.y, hipZ = (D[uL].a.z + D[uR].a.z) / 2, v = new THREE.Vector3();
    let n = 0;
    for (let i = 0; i < pos.count; i++) {
      let t = 0; for (let j = 0; j < 4; j++) { const b = skinIndex[i * 4 + j]; if (b === pel || b === chest) t += skinWeight[i * 4 + j]; }
      if (t < 0.5) continue;
      v.fromBufferAttribute(pos, i); const dy = v.y - hipY;
      if (dy < -0.05 * kH || dy > 0.17 * kH) continue;
      const band = THREE.MathUtils.smoothstep(dy, -0.05 * kH, 0.0) * (1 - THREE.MathUtils.smoothstep(dy, 0.06 * kH, 0.17 * kH));
      const front = THREE.MathUtils.smoothstep(v.z - hipZ, 0.0, 0.08 * kH), w = 0.65 * band * front * Math.min(1, t);
      if (w < 0.01) continue;
      const sL = THREE.MathUtils.clamp(0.5 + v.x / (0.12 * kH), 0, 1), add = [[uL, w * sL], [uR, w * (1 - sL)]];
      for (let j = 0; j < 4; j++) skinWeight[i * 4 + j] *= 1 - w;
      for (const [b, aw] of add) { if (aw < 0.005) continue;
        let slot = -1; for (let j = 0; j < 4; j++) if (skinIndex[i * 4 + j] === b && skinWeight[i * 4 + j] > 0) slot = j;
        if (slot < 0) { let lo = 1e9; for (let j = 0; j < 4; j++) if (skinWeight[i * 4 + j] < lo) { lo = skinWeight[i * 4 + j]; slot = j; } skinIndex[i * 4 + slot] = b; skinWeight[i * 4 + slot] = aw; }
        else skinWeight[i * 4 + slot] += aw; }
      let tot = 0; for (let j = 0; j < 4; j++) tot += skinWeight[i * 4 + j]; for (let j = 0; j < 4; j++) skinWeight[i * 4 + j] /= tot || 1;
      // (heaviest first, as everything else expects: the first slot is the bone the point "belongs" to)
      for (let a = 1; a < 4; a++) for (let c = a; c > 0 && skinWeight[i * 4 + c] > skinWeight[i * 4 + c - 1]; c--) { const ti = skinIndex[i * 4 + c], tw = skinWeight[i * 4 + c]; skinIndex[i * 4 + c] = skinIndex[i * 4 + c - 1]; skinWeight[i * 4 + c] = skinWeight[i * 4 + c - 1]; skinIndex[i * 4 + c - 1] = ti; skinWeight[i * 4 + c - 1] = tw; }
      n++;
    }
    this.bellyRiders = n;
  }
  // Give each scanned foot its own bone, hinged at the ankle, so it can stay flat on the floor while the shin rolls over it
  // and roll heel to toe (gait.js). Measured from the model: the sole (the lowest point of the leg's own skin), the ankle
  // (the middle of the leg just above the foot, ~7.5 cm up for someone 1.68 m tall), the back of the heel and the toes.
  // The skin across the ankle blends from the shin to the foot, as at the knee.
  splitFeet(geo, skinIndex, skinWeight) {
    const pos = geo.attributes.position, kH = this.height / 1.68, n = pos.count;
    this.footAxes = {}; this.footPose = {}; this.footBone = {};
    for (const name of ['lLegL', 'lLegR']) {
      const k = this.defs.findIndex(d => d.name === name); if (k < 0) continue;
      let minY = Infinity; for (let i = 0; i < n; i++) if (skinIndex[i * 4] === k && skinWeight[i * 4] > 0.5) { const y = pos.getY(i); if (y < minY) minY = y; }
      if (!isFinite(minY)) continue;
      const ankY = minY + 0.075 * kH;
      // the leg's middle just above the foot
      let cx = 0, cz = 0, cn = 0; for (let i = 0; i < n; i++) { if (skinIndex[i * 4] !== k) continue; const y = pos.getY(i); if (y > minY + 0.11 * kH && y < minY + 0.16 * kH) { cx += pos.getX(i); cz += pos.getZ(i); cn++; } }
      if (cn < 8) { if (!this.skirt) continue; cx = this.defs[k].b.x; cz = this.defs[k].b.z; } else { cx /= cn; cz /= cn; }      // (a long dress over the ankle: the leg's own line)
      // the foot: the leg's skin below the top of the ankle; the heel and toes from the part of it near the floor
      // (under a dress, the cloth skinning and the smoothing had given much of the shoe to the thigh or the dress, so the
      // shoe bent at the ankle and its toes stayed with the dress: there, anything of this leg's side in the shoe's
      // footprint that isn't the dress's dark cloth is the shoe)
      const other = this.defs.find(d => d.name === (name === 'lLegL' ? 'lLegR' : 'lLegL')), mine = this.skirt ? new Set(['pelvis', name, name === 'lLegL' ? 'uLegL' : 'uLegR'].map(nm => this.defs.findIndex(d => d.name === nm))) : null;
      const own = (i) => skinIndex[i * 4] === k || (mine && mine.has(skinIndex[i * 4]) && !(other && Math.abs(pos.getX(i) - other.b.x) < Math.abs(pos.getX(i) - cx)) && !(this._lum && this.skirtStiff != null && this._lum(i) < 0.1));
      let heel = Infinity, toe = -Infinity, fn = 0;
      for (let i = 0; i < n; i++) { if (skinIndex[i * 4] !== k) continue; const y = pos.getY(i); if (y > minY + 0.045 * kH) continue; const z = pos.getZ(i); if (Math.abs(pos.getX(i) - cx) > 0.09 * kH) continue; if (z < heel) heel = z; if (z > toe) toe = z; fn++; }
      if (fn < 8 || !(toe - heel > (this.skirt ? 0.05 : 0.12) * kH)) continue;      // (in heels or under a long dress, less of the foot's on the floor)
      if (this.skirt) { heel = Math.min(heel, cz - 0.08 * kH); toe = Math.max(toe, cz + 0.2 * kH); }      // (and the toes under it: a heel's sole is mostly off the floor)
      const nb = this.defs.length + this.extraBones.length, lo = ankY - 0.015 * kH, hi = ankY + 0.03 * kH;
      for (let i = 0; i < n; i++) {
        if (!own(i)) continue; const y = pos.getY(i) - 0.6 * Math.max(0, pos.getZ(i) - cz - 0.03 * kH); if (y > hi) continue;      // (out in front of the shin, the instep and a sandal's strap over it are the foot's, as high as they go)
        if (this.skirt && this.shoeLum && this._lum && skinIndex[i * 4] !== k && this._lum(i) < this.shoeLum) continue;      // (a patterned hem lying over a pale shoe isn't the shoe)
        if (this.skirt && (Math.abs(pos.getX(i) - cx) > 0.1 * kH || pos.getZ(i) < heel - 0.015 * kH || pos.getZ(i) > toe + 0.015 * kH || (this._lum && this.skirtStiff != null && this._lum(i) < 0.1))) continue;      // (a dress's hem round the shoe isn't the foot)
        const w = this.rigidFeet ? (y < (lo + hi) / 2 ? 1 : 0) : 1 - THREE.MathUtils.smoothstep(y, lo, hi);       // (1 = all foot, below the ankle; rigidFeet: the shoe one solid piece)
        if (w > 0.5) { skinIndex[i * 4] = nb; skinWeight[i * 4] = w; skinIndex[i * 4 + 1] = k; skinWeight[i * 4 + 1] = 1 - w; }
        else { skinIndex[i * 4] = k; skinWeight[i * 4] = 1 - w; skinIndex[i * 4 + 1] = nb; skinWeight[i * 4 + 1] = w; }
        skinIndex[i * 4 + 2] = skinIndex[i * 4 + 3] = 0; skinWeight[i * 4 + 2] = skinWeight[i * 4 + 3] = 0;
      }
      this.footBone[name] = nb; this.extraBones.push({ kind: 'foot', name });
      // the ball of the foot is ~72% of the way from the heel to the toes
      this.footAxes[name] = { ankle: new THREE.Vector3(cx, ankY, cz), sole: minY, heel, toe, ball: heel + (toe - heel) * 0.72 };
      this.footPose[name] = { q: new THREE.Quaternion() };
    }
    if (!Object.keys(this.footAxes).length) { this.footAxes = null; this.footPose = null; }
  }
  splitFingers(geo, name, list, pos, skinIndex, skinWeight, armDir) {
    const kH = this.height / 1.68, v = new THREE.Vector3(), hc = new THREE.Vector3();
    for (const i of list) hc.add(v.fromBufferAttribute(pos, i)); hc.multiplyScalar(1 / list.length);
    // the hand's shape: longest spread = along the fingers, next = across the knuckles, least = through the palm
    const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const i of list) { v.fromBufferAttribute(pos, i).sub(hc); const a = [v.x, v.y, v.z]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r][c] += a[r] * a[c]; }
    const mul = (x) => new THREE.Vector3(C[0][0] * x.x + C[0][1] * x.y + C[0][2] * x.z, C[1][0] * x.x + C[1][1] * x.y + C[1][2] * x.z, C[2][0] * x.x + C[2][1] * x.y + C[2][2] * x.z);
    const eig = (seed, not) => { let x = seed.clone(); for (let it = 0; it < 60; it++) { if (not) x.addScaledVector(not, -x.dot(not)); x = mul(x).normalize(); } if (not) { x.addScaledVector(not, -x.dot(not)).normalize(); } return x; };
    const along = eig(armDir.clone().add(new THREE.Vector3(0.1, 0.05, 0.02)).normalize()); if (along.dot(armDir) < 0) along.negate();
    const FA = this.fingerMarks && this.fingerMarks[name] && this.fingerMarks[name].a; if (FA) along.set(FA[0], FA[1], FA[2]).normalize();      // (told which way it points, where it's known: the dream's people. A short wide hand with its thumb out spreads further across than along, and was hung sideways)
    let width = eig(new THREE.Vector3(0.3, 0.2, 1).normalize(), along), palm = new THREE.Vector3().crossVectors(along, width).normalize();
    // which way the palm faces: in towards the body (arms down) or down (arms out)
    const inward = new THREE.Vector3(-Math.sign(hc.x) || 1, 0, 0);
    if (Math.abs(palm.y) > Math.abs(palm.x)) { if (palm.y > 0) palm.negate(); } else if (palm.dot(inward) < 0) palm.negate();
    width.crossVectors(palm, along).normalize();
    if (width.z < 0) { width.negate(); }           // (+width = the thumb / index finger side: forwards, for arms hanging down)
    let aMin = 1e9, aMax = -1e9; for (const i of list) { const t = v.fromBufferAttribute(pos, i).sub(hc).dot(along); aMin = Math.min(aMin, t); aMax = Math.max(aMax, t); }
    const fl = Math.min(0.085 * kH, (aMax - aMin) * 0.47), knA = aMax - fl, blend = 0.012 * kH;
    const fing = list.filter(i => v.fromBufferAttribute(pos, i).sub(hc).dot(along) > knA - blend);
    let uMin = 1e9, uMax = -1e9; for (const i of fing) { const u = v.fromBufferAttribute(pos, i).sub(hc).dot(width); uMin = Math.min(uMin, u); uMax = Math.max(uMax, u); }
    const hb = this.handBone[name], restB = this.defs.length + this.extraBones.length, midB = restB + 1;
    // (three rigid segments a finger, like a real one: from the knuckle, the middle joint at ~45% of the finger's length,
    // the last joint at ~75%. Each further segment is its own bone that bends at its joint as well as at the ones before it)
    // (three segments a finger, like a real one: from the knuckle, the middle joint at ~45% of the finger's length, the last
    // joint at ~75%. Each further segment is its own bone that bends at its joint as well as at the ones before it. Either
    // side of each joint the skin is shared by the two segments over a band about a quarter of a segment wide (it was 7 mm:
    // a curled finger broke into pieces at its joints), and across the hand the middle finger's share fades in and out over
    // the gaps between the fingers, so the skin joining it to the others (scanned fingers are often joined up) stretches
    // smoothly when it moves on its own. Nothing is cut away: every triangle stays joined to its neighbours as it bends)
    // THE HAND RE-CUT FROM ITS SHAPE (segment.js): where the scan's fingers and thumb are apart, each finger on its own three
    // bones along its own line and the thumb on three of its own; the even split below is for hands that can't be cut
    const knuckle0 = hc.clone().addScaledVector(along, knA).addScaledVector(palm, 0.006 * kH);
    let cut = null; try { cut = handCut(geo, list, { knuckle: knuckle0, along, width, palm }, kH, this.fingerMarks && this.fingerMarks[name]); } catch (e) { console.warn('hand cut', e); }
    if (cut) {
      const B = { hand: hb, index: [restB, restB + 2, restB + 4], middle: [midB, midB + 2, midB + 4], ring: [restB + 6, restB + 7, restB + 8], pinky: [restB + 9, restB + 10, restB + 11], thumb: cut.thumb ? [restB + 12, restB + 13, restB + 14] : null };
      handWeights(geo, list, cut, { knuckle: knuckle0, along, width, palm }, kH, B, skinIndex, skinWeight, this.thumbEase && this.thumbEase[name]);
      const curlSign = new THREE.Vector3().crossVectors(width, along).dot(palm) > 0 ? 1 : -1, fl2 = cut.fingers.middle.len;
      const f = {}; for (const k in cut.fingers) { const F = cut.fingers[k]; f[k] = { k: F.k, j2: F.j2, j3: F.j3, bend: F.bend }; }
      this.handAxes[name] = { along, width, palm, knuckle: knuckle0, wrist: hc.clone().addScaledVector(along, aMin + 0.01 * kH), curlSign, joint2: knuckle0.clone().addScaledVector(along, fl2 * 0.45), joint3: knuckle0.clone().addScaledVector(along, fl2 * 0.75),
        f, thumb: cut.thumb ? (() => { const T = cut.thumb, I = cut.fingers.index, to = I.k.clone().addScaledVector(I.dir, I.len); return { c: T.c, k: T.k, j: T.j, bend: T.bend, opp: thumbOpp(T, along, palm), sw: thumbSwing(T, palm, to), roll: thumbRoll(T, palm, to) }; })() : null };
      this.handPose[name] = { q: new THREE.Quaternion(), curl: 0, mid: 0 };
      this.extraBones.push({ kind: 'fingers', name, finger: 'index' }, { kind: 'middle', name }, { kind: 'fingers', name, seg: 1, finger: 'index' }, { kind: 'middle', name, seg: 1 }, { kind: 'fingers', name, seg: 2, finger: 'index' }, { kind: 'middle', name, seg: 2 });
      for (const fn of ['ring', 'pinky']) for (let sg = 0; sg < 3; sg++) this.extraBones.push({ kind: 'fingers', name, seg: sg, finger: fn });
      if (cut.thumb) for (let sg = 0; sg < 3; sg++) this.extraBones.push({ kind: 'thumb', name, seg: sg });
      (this.handCutInfo || (this.handCutInfo = {}))[name] = { thumb: !!cut.thumb, lens: Object.fromEntries(Object.entries(cut.fingers).map(([k, F]) => [k, +F.len.toFixed(3)])) };
      return;
    }
    (this.handCutInfo || (this.handCutInfo = {}))[name] = null;
    const j2 = knA + fl * 0.45, j3 = knA + fl * 0.75, jb = fl * 0.13, ss = THREE.MathUtils.smoothstep, ent = [];
    for (const i of fing) {
      v.fromBufferAttribute(pos, i).sub(hc); const t = v.dot(along), un = (v.dot(width) - uMin) / Math.max(1e-6, uMax - uMin);
      const w = ss(t, knA - blend, knA + blend), a2 = ss(t, j2 - jb, j2 + jb), a3 = ss(t, j3 - jb, j3 + jb), sg = [1 - a2, a2 - a3, a3];
      const m = this.webbed ? 0 : ss(un, 0.44, 0.52) * (1 - ss(un, 0.71, 0.79));      // (webbed: a scan whose fingers are joined by skin all the way along: they close together)
      ent.length = 0; ent.push([hb, 1 - w]); for (let k = 0; k < 3; k++) ent.push([restB + 2 * k, w * (1 - m) * sg[k]], [midB + 2 * k, w * m * sg[k]]);
      ent.sort((p, q) => q[1] - p[1]); let tot = 0; for (let j = 0; j < 4; j++) tot += ent[j][1];
      for (let j = 0; j < 4; j++) { const e = ent[j], k = e[1] > 1e-4; skinIndex[i * 4 + j] = k ? e[0] : 0; skinWeight[i * 4 + j] = k ? e[1] / tot : 0; }
    }
    const knuckle = hc.clone().addScaledVector(along, knA).addScaledVector(palm, 0.006 * kH), wristP = hc.clone().addScaledVector(along, aMin + 0.01 * kH);
    // which way round the knuckle line curls the fingers in towards the palm
    const curlSign = new THREE.Vector3().crossVectors(width, along).dot(palm) > 0 ? 1 : -1;
    this.handAxes[name] = { along, width, palm, knuckle, wrist: wristP, curlSign, joint2: knuckle.clone().addScaledVector(along, fl * 0.45), joint3: knuckle.clone().addScaledVector(along, fl * 0.75) };
    this.handPose[name] = { q: new THREE.Quaternion(), curl: 0, mid: 0 };
    this.extraBones.push({ kind: 'fingers', name }, { kind: 'middle', name }, { kind: 'fingers', name, seg: 1 }, { kind: 'middle', name, seg: 1 }, { kind: 'fingers', name, seg: 2 }, { kind: 'middle', name, seg: 2 });
  }
  // world position of the middle of a hand (falls back to just short of the fingertips)
  grip(name, out) {
    const p = this.parts[name], d = p.def, b = p.body;
    if (this.handC && this.handC[name]) out.copy(this.handC[name]);
    else out.copy(d.b).lerp(d.a, 0.07 * (this.height / 1.68) / d.a.distanceTo(d.b));
    out.sub(d.center);
    _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    return out.applyQuaternion(_q).add(_v2.set(b.position.x, b.position.y, b.position.z));
  }
  // the forearm's orientation (bind pose = identity)
  partQuat(name, out) { const q = this.parts[name].body.quaternion; return out.set(q.x, q.y, q.z, q.w); }

  solidifyPieces(geo, skinIndex, skinWeight) {
    if (!geo.index) return;
    const pos = geo.attributes.position, n = pos.count, idx = geo.index.array;
    const parent = new Int32Array(n); for (let i = 0; i < n; i++) parent[i] = i;
    const find = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
    const unite = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
    const seen = new Map();
    for (let i = 0; i < n; i++) {
      const key = `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
      const j = seen.get(key); if (j === undefined) seen.set(key, i); else unite(i, j);
    }
    for (let f = 0; f < idx.length; f += 3) { unite(idx[f], idx[f + 1]); unite(idx[f], idx[f + 2]); }
    const tris = new Map();                       // piece root -> triangle count
    for (let f = 0; f < idx.length; f += 3) { const r = find(idx[f]); tris.set(r, (tris.get(r) || 0) + 1); }
    let main = -1, best = 0;
    for (const [r, c] of tris) if (c > best) { best = c; main = r; }
    // small pieces (buttons, strings, flaps, fragments) move rigidly with the bone
    // nearest their middle; big separate parts (leggings, a sleeve) keep normal skinning
    const box = new Map();
    for (let i = 0; i < n; i++) {
      const r = find(i); if (r === main) continue;
      let b = box.get(r); if (!b) box.set(r, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z);
    }
    const kH = this.height / 1.68, boneOf = new Map(), c = new THREE.Vector3();
    for (const [r, b] of box) {
      if (Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) > 0.22 * kH) continue;
      c.set((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2);
      let best = 0, bd = 1e9;
      this.defs.forEach((d, k) => { const dd = segDist(c, d.a, d.b) - d.r; if (dd < bd) { bd = dd; best = k; } });
      boneOf.set(r, best);
    }
    for (let i = 0; i < n; i++) {
      const b = boneOf.get(find(i)); if (b === undefined) continue;
      skinIndex[i * 4] = b; skinWeight[i * 4] = 1;
      for (let j = 1; j < 4; j++) { skinIndex[i * 4 + j] = 0; skinWeight[i * 4 + j] = 0; }
    }
    // drop specks (a handful of triangles) — scan noise that would only ever float
    const minTris = Math.max(12, best * 0.0015);
    const keep = [];
    let dropped = 0, pieces = 0;
    for (let f = 0; f < idx.length; f += 3) {
      const r = find(idx[f]);
      if (r !== main && tris.get(r) < minTris) { dropped++; continue; }
      keep.push(idx[f], idx[f + 1], idx[f + 2]);
    }
    for (const [r, c] of tris) if (r !== main && c >= minTris) pieces++;
    if (dropped) geo.setIndex(keep);
    this.pieceInfo = { pieces, dropped };
  }

  // THE FLOOR UNDER THE HIPS, eased over a step: stepping down off a deck or up a stair the hips go down or up over a
  // moment (an S-curve: two critically damped springs in a row), as the weight goes over onto the other foot. Taken
  // straight from under the middle of them, the whole body dropped the step's height in one frame (Michael coming down
  // the deck steps at Tewkes Road: a jolt right through him and his stick). The feet always go where the floor really is
  easeFloor(dt) {
    const f = FLOOR.at ? FLOOR.at(this.root.x, this.root.z) : 0, S = this._fs || (this._fs = { y: f, v: 0, m: f, mv: 0 });
    if (!(dt > 0) || !this._lastP || Math.abs(f - S.y) > 0.6) { S.y = S.m = f; S.v = S.mv = 0; return; }
    const w = 13, h = Math.min(dt, 0.1) / 2;
    for (let i = 0; i < 2; i++) { S.mv += (w * w * (f - S.m) - 2 * w * S.mv) * h; S.m += S.mv * h; S.v += (w * w * (S.m - S.y) - 2 * w * S.v) * h; S.y += S.v * h; }
    if (Math.abs(f - S.y) < 1e-4 && Math.abs(S.v) < 1e-3) { S.y = S.m = f; S.v = S.mv = 0; }
  }
  rootFloor() { return this._fs && this.mode !== 'ragdoll' ? this._fs.y : FLOOR.at ? FLOOR.at(this.root.x, this.root.z) : 0; }

  // Forward kinematics: world transform of every part for the current pose,
  // root (feet) position and yaw.
  computeFK(out) {
    this.yawQ.setFromAxisAngle(Y_AXIS, this.yaw);
    // (three.js's own sums, in the same order, on plain numbers: nothing's made. up: which one each hangs from)
    const Y = this.yawQ, yx = Y._x, yy = Y._y, yz = Y._z, yw = Y._w, D = this.defs, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); let bx = this.root.x, by = FLOOR.up + this.bob + this.rootFloor(), bz = this.root.z;
    if (this.shiftZ) { bx += sy * this.shiftZ; bz += cy * this.shiftZ; }
    if (this.swayX) { bx += cy * this.swayX; bz -= sy * this.swayX; }      // (the hips over the foot that's down: gait.js)
    let up = this._up; if (!up || this._upOf !== D) { this._upOf = D; up = this._up = D.map(d => d.parent ? D.indexOf(this.parts[d.parent].def) : -1); }
    for (let i = 0; i < D.length; i++) {     // parents always come first in defs
      const d = D[i], o = out[i], p = this.pose[d.name], px = p._x, py = p._y, pz = p._z, pw = p._w, A = d.a, C = d.center, q = o.q, k = up[i];
      const x = yx * pw + yw * px + yy * pz - yz * py, y = yy * pw + yw * py + yz * px - yx * pz, z = yz * pw + yw * pz + yx * py - yy * px, w = yw * pw - yx * px - yy * py - yz * pz; q._x = x; q._y = y; q._z = z; q._w = w; q._onChangeCallback();
      let vx = A.x, vy = A.y, vz = A.z, ex, ey, ez, hx = yx, hy = yy, hz = yz, hw = yw; if (k < 0) { ex = bx; ey = by; ez = bz; } else { const pc = D[k].center, H = out[k].q, e = out[k].p; vx -= pc.x; vy -= pc.y; vz -= pc.z; hx = H._x; hy = H._y; hz = H._z; hw = H._w; ex = e.x; ey = e.y; ez = e.z; }
      let tx = 2 * (hy * vz - hz * vy), ty = 2 * (hz * vx - hx * vz), tz = 2 * (hx * vy - hy * vx); ex = vx + hw * tx + hy * tz - hz * ty + ex; ey = vy + hw * ty + hz * tx - hx * tz + ey; ez = vz + hw * tz + hx * ty - hy * tx + ez;
      vx = C.x - A.x; vy = C.y - A.y; vz = C.z - A.z; tx = 2 * (y * vz - z * vy); ty = 2 * (z * vx - x * vz); tz = 2 * (x * vy - y * vx); const O = o.p; O.x = vx + w * tx + y * tz - z * ty + ex; O.y = vy + w * ty + z * tx - x * tz + ey; O.z = vz + w * tz + x * ty - y * tx + ez;
    }
    return out;
  }

  // Spawn / teleport: stand at (x, z) facing yaw, animated.
  placeAt(x, z, yaw) {
    this.yaw = yaw; this.root.set(x, 0, z); this._lastP = null; this.constrainForget && this.constrainForget();
    this.setMode('anim');
    this.animate(0);
    for (const p of this.list) { p.body.velocity.setZero(); p.body.angularVelocity.setZero(); }
  }

  // Switch between animated (kinematic) and ragdoll (dynamic) bodies.
  setMode(mode, strength = 0) {
    this.strength = mode === 'ragdoll' ? strength : 0;
    if (mode === this.mode) return;
    const dyn = mode === 'ragdoll'; if (dyn) { this._lastP = null; this.fkReady = false; }
    for (const p of this.list) {
      const b = p.body;
      b.type = dyn ? CANNON.Body.DYNAMIC : CANNON.Body.KINEMATIC;
      if (!dyn) { b.velocity.setZero(); b.angularVelocity.setZero(); }
      b.updateSolveMassProperties(); b.wakeUp();
    }
    if (mode === 'blend') {
      this.list.forEach((p, i) => { const b = p.body; this._from[i].p.set(b.position.x, b.position.y, b.position.z); this._from[i].q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); });
      this.blendT = 0;
    }
    this.mode = mode; this.syncJoints();
  }

  // Start getting up: stand where the hips landed, facing where the body faces.
  getUp(duration = 0.9) {
    const pel = this.parts.pelvis.body;
    this.root.set(pel.position.x, 0, pel.position.z);
    if (this.constrain) this.constrain(this.root);
    const q = pel.quaternion; _q.set(q.x, q.y, q.z, q.w);
    _v.set(0, 0, 1).applyQuaternion(_q);
    if (Math.hypot(_v.x, _v.z) > 0.2) this.yaw = Math.atan2(_v.x, _v.z);
    else { _v.set(0, 1, 0).applyQuaternion(_q); this.yaw = Math.atan2(-_v.x, -_v.z); }   // lying flat: face away from where the head points
    this.blendDur = duration;
    this.setMode('blend');
  }

  // Drive the bodies from the animation (anim / blend modes). Call once per frame.
  animate(dt) {
    this._dt = dt;
    if (this.mode === 'ragdoll') { this.frameNo = (this.frameNo || 0) + 1; return; }
    if (this.constrain) this.constrain(this.root);
    this.easeFloor(dt);
    // the legs again from where the body really is now it's moved this frame (gait.js: planted feet stay planted)
    if (this.legIK) this.legIK.late();
    this.frameNo = (this.frameNo || 0) + 1;
    if (this.armLate) this.armLate(dt);      // (a hand that has to meet something: the arm worked out from exactly where the shoulder's ended up. js/xmas/handto.js)
    const fk = this.computeFK(this._fk);
    let k = 1;
    if (this.mode === 'blend') {
      this.blendT += dt;
      const t = Math.min(1, this.blendT / this.blendDur);
      k = t * t * (3 - 2 * t);
    }
    const last = this._lastP || (this._lastP = this.list.map(() => null)); this.fkReady = true;
    for (let i = 0; i < this.list.length; i++) {
      const b = this.list[i].body;
      let P = fk[i].p, Q = fk[i].q;
      if (k < 1) { P = _v.copy(this._from[i].p).lerp(fk[i].p, k); Q = _q.copy(this._from[i].q).slerp(fk[i].q, k); }
      // (blending out of a heap on the floor: a limb turning about its middle swings its end through the floor, so each part is
      // kept on top of it)
      if (k < 1) { const up = -this.overFloor(i, P, Q); if (up > 0) P.y += up; }      // (its shape, its skin, its foot)
      // its speed is how far the ANIMATION moved it since last frame, never measured from where the body is now: the physics
      // step carries a moving body on past its spot, and measuring from there fed back on itself (an arm overshooting further
      // each frame, then swinging metres either side of the body; worst at a headset's 72/90 frames a second)
      const had = last[i], L = had || (last[i] = P.clone()), v = b.velocity, u = b.angularVelocity, x = P.x, y = P.y, z = P.z, dx = L.x - x, dy = L.y - y, dz = L.z - z;
      if (dt > 0 && had && dx * dx + dy * dy + dz * dz < 1) { v.x = (x - L.x) / dt; v.y = (y - L.y) / dt; v.z = (z - L.z) / dt; } else v.x = v.y = v.z = 0;
      L.x = x; L.y = y; L.z = z; const p = b.position, q = b.quaternion; p.x = x; p.y = y; p.z = z; q.x = Q._x; q.y = Q._y; q.z = Q._z; q.w = Q._w;
      u.x = u.y = u.z = 0;
    }
    if (this.mode === 'blend' && k >= 1) this.setMode('anim');
  }

  // HOW FAR A PART IS CLEAR OF THE FLOOR (minus: down in it), at p, turned q: its shape, its skin's own furthest points and, for a
  // shin, its foot as it's turned at the ankle, each against the floor right under it. (A floor well over the one under its middle
  // is the side of a step it's hanging over, not something it's down in)
  overFloor(i, p, q) {
    const F = FLOOR.at, f0 = F ? F(p.x, p.z) : 0, d = this.list[i].def, SL = this.skinLow, nd = this.list.length; let lo = Infinity;
    if (d.sphere) lo = p.y - d.sphere - f0; else if (d.t) for (const e of [d.a, d.b]) { _fl.copy(e).sub(d.center).applyQuaternion(q); lo = Math.min(lo, _fl.y + p.y - d.t - (F ? this.floorNear(f0, p.x + _fl.x, p.z + _fl.z) : 0)); }
    if (!SL || SL.at.length !== nd + 3 || p.y > f0 + 0.7) return lo;
    for (let j = SL.at[i]; j < SL.at[i + 1]; j++) { _fl.set(SL.p[j * 3], SL.p[j * 3 + 1], SL.p[j * 3 + 2]).applyQuaternion(q); const y = _fl.y + p.y; if (y - f0 < lo + 0.1) lo = Math.min(lo, y - (F ? this.floorNear(f0, p.x + _fl.x, p.z + _fl.z) : 0)); }
    const s = d.name === 'lLegL' ? 0 : d.name === 'lLegR' ? 1 : -1, fa = s >= 0 && this.footAxes && this.footAxes[d.name], fp = fa && this.footPose && this.footPose[d.name];
    if (fp) for (let j = SL.at[nd + s]; j < SL.at[nd + s + 1]; j++) { _fl.set(SL.p[j * 3], SL.p[j * 3 + 1], SL.p[j * 3 + 2]).applyQuaternion(fp.q).add(fa.ankle).sub(d.center).applyQuaternion(q); const y = _fl.y + p.y; if (y - f0 < lo + 0.1) lo = Math.min(lo, y - (F ? this.floorNear(f0, p.x + _fl.x, p.z + _fl.z) : 0)); }
    return lo; }
  floorNear(f0, x, z) { const f = FLOOR.at(x, z); return f > f0 + 0.1 ? f0 : f; }

  // LIMP FEET (anyone who's down: flung, knocked over, lying there, getting up): no gait to set them, so each foot goes slack (back
  // towards how it was scanned) and is turned at the ankle, whichever way brings its deepest point (heel, toes, the side of the shoe)
  // up off the floor, as far as an ankle goes. They kept the last pose the walk gave them, and a body lying on its front had its toes
  // 5-12 cm down in the floor. (What an ankle can't do, the shin's lifted for: overFloor)
  limpFeet() {
    const FP = this.footPose, FA = this.footAxes, SL = this.skinLow, F = FLOOR.at, nd = this.list.length; if (!FP || !FA || !SL || SL.at.length !== nd + 3) return;
    for (let s = 0; s < 2; s++) { const name = s ? 'lLegR' : 'lLegL', fa = FA[name], fp = FP[name], part = this.parts[name]; if (!fa || !fp || !part) continue;
      const b = part.body, c = part.def.center, was = _lq3.copy(fp.q); _lq.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
      if (fp.q.w < 0.99999) fp.q.slerp(_lqi.identity(), 0.06);
      const an = _lv.copy(fa.ankle).sub(c).applyQuaternion(_lq), ax = an.x + b.position.x, ay = an.y + b.position.y, az = an.z + b.position.z, f0 = F ? F(ax, az) : 0; if (ay > f0 + 0.35) continue;      // (well up off the floor: nothing to do)
      for (let it = 0; it < 4; it++) { let dip = 0, bx = 0, bz = 0; _lq2.copy(_lq).multiply(fp.q);
        for (let j = SL.at[nd + s]; j < SL.at[nd + s + 1]; j++) { _lv.set(SL.p[j * 3], SL.p[j * 3 + 1], SL.p[j * 3 + 2]).applyQuaternion(_lq2); if (_lv.y + ay > f0 + 0.1) continue; const e = (F ? this.floorNear(f0, ax + _lv.x, az + _lv.z) : 0) + 0.002 - _lv.y - ay; if (e > dip) { dip = e; bx = _lv.x; bz = _lv.z; } }
        const arm = Math.hypot(bx, bz); if (dip <= 0 || arm < 0.02) break;
        // (about the level line through the ankle square to it, in the shin's own frame)
        _lX.set(-bz / arm, 0, bx / arm).applyQuaternion(_lq2.copy(_lq).invert()); fp.q.premultiply(_lq2.setFromAxisAngle(_lX, Math.min(0.5, dip / arm))); }
      const a = 2 * Math.acos(Math.min(1, Math.abs(fp.q.w))); if (a > 1.1) fp.q.slerp(_lqi.identity(), 1 - 1.1 / a);
      const step = was.angleTo(fp.q); if (step > 0.3) fp.q.copy(was.slerp(fp.q, 0.3 / step)); }      // (eased: never a snap)
  }

  // Helper: target local rotation that points a limb (bind direction) along dir.
  aim(name, x, y, z) {
    const d = this.parts[name].def;
    _v.set(x, y, z).normalize();
    this.pose[name].setFromUnitVectors(d.dir, _v);
  }

  // a safety net under a ragdoll: no part ever ends up under the floor (a raised floor, a deck, a step: FLOOR.at gives its height
  // at x, z), and nothing goes fast enough to tunnel through a floor in one step (hit hard: the speed is capped at 14 m/s, 40 if they were flung on purpose)
  floorNet() {
    // (well down in the floor they're over: let go of with your hand under it. They're brought up on top all in one piece, and still. Each
    //  part by itself pulled every joint apart, and with the ground pushing back at them as well they shot metres into the air)
    const F = FLOOR.at, hp = this.parts.pelvis.body.position, fh = F ? F(hp.x, hp.z) : 0; let deep = 0; for (const p of this.list) { const b = p.body.position, f = F ? F(b.x, b.z) : 0, d = f + Math.min(0.12, p.radius || 0.08) - b.y; if (d > deep && Math.abs(f - fh) < 0.1) deep = d; }
    if (deep > 0.22) for (const p of this.list) { const b = p.body, v = b.velocity, h = Math.hypot(v.x, v.z), k = h > 2 && !this.flung ? 2 / h : 1; b.position.y += deep; v.set(v.x * k, Math.min(0, v.y) * 0.3, v.z * k); if (!this.flung) b.angularVelocity.set(0, 0, 0); }
    for (const p of this.list) { const b = p.body, v = b.velocity, sp = v.x * v.x + v.y * v.y + v.z * v.z;
      const cap = this.flung ? 40 : 14;      // (flung on purpose (Fling the Family: Character.released): fast enough to go the length of the lane)
      if (sp > cap * cap) { const k = cap / Math.sqrt(sp); v.x *= k; v.y *= k; v.z *= k; }
      const f = FLOOR.at ? FLOOR.at(b.position.x, b.position.z) : 0, r = Math.min(0.12, p.radius || 0.08);
      if (b.position.y < f + r * 0.5 - 0.06 || b.position.y < -0.3) { b.position.y = Math.max(f, 0) + r; if (v.y < 0) v.y = 0; }
    }
    // (and the skin itself, not only its collision shape, kept on top of the floor: lifted out by what's under, the way the
    // floor's contact would, with the grip the contact would have given it (or, lying there, it would skate))
    this.list.forEach((p, k) => { const b = p.body; if (b.position.y > (FLOOR.at ? FLOOR.at(b.position.x, b.position.z) : 0) + 0.6) return;
      _q2.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); const dip = -this.overFloor(k, b.position, _q2);
      if (dip > 0) { const v = b.velocity; b.position.y += dip; if (v.y < 0) v.y = 0; v.x *= 0.92; v.z *= 0.92; b.angularVelocity.scale(0.95, b.angularVelocity); } });
  }
  // ---- ragdoll mode: joint limits every substep, plus weak flailing muscles when held ----
  control() {
    if (this.mode !== 'ragdoll') return;
    this.yawQ.setFromAxisAngle(Y_AXIS, this.yaw);
    this.floorNet();
    this.limits();
    const s = this.strength;
    if (s <= 0.001) return;
    for (const p of this.list) {
      const b = p.body;
      if (p.grabbed) continue;
      _q.copy(this.yawQ).multiply(this.pose[p.name]);
      _q2.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).invert();
      _q.multiply(_q2);
      if (_q.w < 0) { _q.x = -_q.x; _q.y = -_q.y; _q.z = -_q.z; _q.w = -_q.w; }
      const sinHalf = Math.sqrt(_q.x * _q.x + _q.y * _q.y + _q.z * _q.z);
      const ang = 2 * Math.atan2(sinHalf, _q.w);
      let tx = 0, ty = 0, tz = 0;
      if (sinHalf > 1e-5) { const f = ang * 12 / sinHalf; tx = _q.x * f; ty = _q.y * f; tz = _q.z * f; }
      const w = b.angularVelocity, k = 0.3 * s;
      w.x += (tx - w.x) * k; w.y += (ty - w.y) * k; w.z += (tz - w.z) * k;
    }
  }

  sync() {
    if (!this.bones) return;
    // (all of this straight from one to the other: each number handed over to be set was wrapped up first, thousands a picture with everybody in)
    for (let i = 0; i < this.list.length; i++) onto(this.list[i].body, this.bones[i]);
    // getting fatter (players in multiplayer, as they go up the stages): the belly and waist swell, mostly forwards,
    // the hips and thighs thicken; 0 = as they are, 1 = the biggest
    // (plus a wobble when a heavy body lands on each step: gait.js)
    const fatNow = Math.max(0, (this.fat || 0) * (1 + (this.jiggle || 0)));
    if (this.mesh && this.mesh.morphTargetInfluences) this.mesh.morphTargetInfluences[0] = fatNow;
    if (this.uniform && this.uniform.morphTargetInfluences) this.uniform.morphTargetInfluences[0] = fatNow;     // (the belly: see addBellyMorph)
    if (this.fat > 0.001) for (const name of ['uLegL', 'uLegR']) { const part = this.parts[name]; if (!part) continue; const k = 1 + 0.22 * this.fat; this.bones[this.list.indexOf(part)].scale.set(k, 1, k); }   // thicker thighs
    if (this.hideHead) { const hb = this.bones[this.list.indexOf(this.parts.head)]; hb && hb.scale.setScalar(0.001); }   // (your own body, seen from inside your head)
    // a limb that's come off (an emote): it shrinks away into the joint it hung from, leaving a stump
    if (this.partHide) for (const name in this.partHide) { if (!this.partHide[name]) continue; const part = this.parts[name], bone = part && this.bones[this.list.indexOf(part)]; if (!bone) continue;
      const b = part.body, c = part.def.center, a = part.def.a;
      _hm.compose(_hp.set(b.position.x, b.position.y, b.position.z), _hq.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w), _hs.set(1, 1, 1)).multiply(_hm2.makeTranslation(-c.x, -c.y, -c.z))
        .multiply(_hm3.makeTranslation(a.x, a.y, a.z).multiply(_pmR.makeScale(0.001, 0.001, 0.001)).multiply(_pmT.makeTranslation(-a.x, -a.y, -a.z))).multiply(_hm2.makeTranslation(c.x, c.y, c.z));
      _hm.decompose(bone.position, bone.quaternion, bone.scale); }
    // the hands (and their fingers) ride on the forearms, turned at the wrist and curled at the knuckles as posed
    // (the sums are bonesums.js's. A hand's own place is worked out once and all its fingers start from that)
    const EB = this.extraBones; let was = null; if (EB) for (let j = 0; j < EB.length; j++) {
      const eb = EB[j], bone = this.bones[this.defs.length + j]; if (!bone) continue; const name = eb.name, part = this.parts[name], b = part.body, c = part.def.center, ax = this.handAxes && this.handAxes[name], hp = this.handPose && this.handPose[name];
      // a foot: turned at the ankle (gait.js keeps it flat on the floor, rolls it heel to toe); gone with its leg if that's gone
      if (eb.kind === 'dress') { stand(_hm, b.position, b.quaternion, c); this.swingDress(_hm); shift(_hm, c); apart(_hm, bone); continue; }
      if (eb.kind === 'foot') { stand(_hm, b.position, b.quaternion, c); const fa = this.footAxes[name], fp = this.footPose[name];
        if (fp && fp.q.w < 0.99999) about(_hm, fa.ankle, fp.q);
        if (this.partHide && this.partHide[name]) shrink(_hm, part.def.a);
        shift(_hm, c); apart(_hm, bone); continue; }
      if (was !== name) { was = name; stand(_hw, b.position, b.quaternion, c); if (ax && hp && hp.q.w < 0.99999) about(_hw, ax.wrist, hp.q); } _hm.copy(_hw);
      if (ax && hp) {
        finger(eb, ax, hp);
      }
      // a hand that's hidden (a gesture hand stands in for it) shrinks away into the wrist, not the middle of the arm
      if (this.handHide[name]) shrink(_hm, ax ? ax.wrist : part.def.b);
      shift(_hm, c); apart(_hm, bone);
    }
    if (this.rig && this.bones[this.bones.length - 1] === this.rig.bones[this.rig.bones.length - 1]) this.rig.update(Math.min(0.1, this._dt || 1 / 60));
    this.applyScale(); this.floorDrawn();
    this.cullBounds();
  }
  // the floor they're drawn on: the lowest there is under any of them (half over the edge of a step, a leg hanging down it isn't
  // flattened on the top one), just over it. None for the pictures (no house round them) or somebody drawn bigger
  floorDrawn() {
    if (!this.paint) return; const F = FLOOR.at; let f = Infinity; if (F && this.group.scale.y === 1) for (let i = 0; i < this.list.length; i++) { const p = this.list[i].body.position, y = F(p.x, p.z); if (y < f) f = y; }
    this.paint.uFloor.value = f < 1e3 ? f + 0.002 : -1e4;
  }
  // only drawn while it's in view: each frame, a ball round where the body really is (from its parts, with room for the
  // flesh, the belly and the hands), so the graphics chip can skip a character behind you or out of the way. Characters
  // used to be drawn wherever they were (an animated body's own bounds don't move with it): with twelve players, every
  // phone drew all eleven others every frame, looking at them or not. Nothing in view looks any different
  cullBounds() {
    if (!this.mesh || !this.list.length) return;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < this.list.length; i++) { const q = this.list[i].body.position, x = q.x, y = q.y, z = q.z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const S = this._cs || (this._cs = new THREE.Sphere()), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, C = S.center; C.x = cx; C.y = cy; C.z = cz;
    let r = 0; for (let i = 0; i < this.list.length; i++) { const q = this.list[i].body.position, dx = cx - q.x, dy = cy - q.y, dz = cz - q.z; r = Math.max(r, Math.sqrt(dx * dx + dy * dy + dz * dz)); }
    S.radius = r + 0.5 * (this.height / 1.68) * (1 + Math.max(0, this.fat || 0));
    if (!Number.isFinite(S.radius) || !Number.isFinite(S.center.x)) { S.center.set(0, 0, 0); S.radius = 1e6; }      // (never hidden by a bad number)
    // (and the box they fit in, hands, hair, clothes and all, stood on the floor: what's wholly behind a wall isn't drawn in a headset: occlude.js)
    { const B = S.box || (S.box = new THREE.Box3()), m = 0.42 * (this.height / 1.68) * (1 + Math.max(0, this.fat || 0)), fl = FLOOR.at ? FLOOR.at(S.center.x, S.center.z) || 0 : 0; const a = B.min, b = B.max; a.x = x0 - m; a.y = y0 - m; a.z = z0 - m; b.x = x1 + m; b.y = y1 + m; b.z = z1 + m; if (B.min.y < fl && y0 > fl - 0.1) B.min.y = fl + 0.001; if (S.radius > 1e5) B.makeEmpty(); }
    if (!this._skin || this._skinN !== this.group.children.length) { this._skinN = this.group.children.length; this._skin = []; this.group.traverse(o => { if (o.isSkinnedMesh) this._skin.push(o); }); }
    for (const m of this._skin) { m.boundingSphere = S; m.frustumCulled = true; }
  }
  // how big the body is drawn, around where it stands: bulk (a player's stage in multiplayer: taller and much wider)
  // times an emote's stretch (tall and thin...)
  // the dress's spring (see dressBone): M is the pelvis's (rest pose to the world); its hem's middle a weight on a spring
  // that follows where the hem would hang, the dress turned about the hips towards where it's got to
  swingDress(M) {
    const H = this.dressAxes; if (!H) return; const dt = Math.min(0.05, Math.max(0, this._dt || 1 / 60));
    const P = _dp.copy(H.pivot).applyMatrix4(M), rest = _dv1.set(H.pivot.x, H.pivot.y - H.L, H.pivot.z).applyMatrix4(M).sub(P).normalize();
    // (moved by how the hips speed up, slow down and turn, not by how fast they're going: walking along steadily, it hangs)
    if (!H.prevP || this.mode === 'ragdoll' || dt <= 0 || H.prevP.distanceTo(P) > 0.5) { H.prevP = (H.prevP || new THREE.Vector3()).copy(P); H.prevV = (H.prevV || new THREE.Vector3()).set(0, 0, 0); H.off = (H.off || new THREE.Vector3()).set(0, 0, 0); H.vel.set(0, 0, 0); return; }
    const v = _dv2.copy(P).sub(H.prevP).divideScalar(dt); H.prevP.copy(P);
    v.y = 0; const acc = _dv3.copy(H.prevV); H.prevV.lerp(v, Math.min(1, dt / 0.2)); acc.sub(H.prevV).multiplyScalar(-0.6 / dt); if (acc.length() > 4) acc.setLength(4);      // (smoothed over a fifth of a second: not every step's bob)
    const k = 60, damp = 6; H.vel.addScaledVector(H.off, -k * dt).addScaledVector(H.vel, -damp * dt).addScaledVector(acc, -dt); H.off.addScaledVector(H.vel, dt);
    const dn = _dv2.copy(rest).multiplyScalar(H.L).add(H.off).normalize();
    const a = Math.acos(Math.min(1, Math.max(-1, dn.dot(rest)))), MAX = 0.055;
    if (a > MAX) { _dq.setFromUnitVectors(rest, dn); _dq.slerp(_dqI, 1 - MAX / a); dn.copy(rest).applyQuaternion(_dq); H.off.multiplyScalar(MAX / a); H.vel.multiplyScalar(0.6); }
    if (dn.dot(rest) > 0.999999) return;
    _dq.setFromUnitVectors(rest, dn);
    M.premultiply(_hm3.makeTranslation(P.x, P.y, P.z).multiply(_pmR.makeRotationFromQuaternion(_dq)).multiply(_pmT.makeTranslation(-P.x, -P.y, -P.z)));
  }
  applyScale() {
    const g = this.group; if (!g) return; const B = this.bulk, S = this.stretchS, W = (B ? B.w : 1) * (S ? S[0] : 1), H = (B ? B.h : 1) * (S ? S[1] : 1);
    if (W === 1 && H === 1) { if (g.scale.x !== 1 || g.scale.y !== 1) { g.scale.set(1, 1, 1); g.position.set(0, 0, 0); } return; }
    g.scale.set(W, H, W); g.position.set(this.root.x * (1 - W), 0, this.root.z * (1 - W));
  }
  // a world point on the body (from the physics) moved to where it's drawn when the body is drawn bigger
  drawn(v) { const g = this.group; if (!g || (g.scale.x === 1 && g.scale.y === 1)) return v; v.x = this.root.x + (v.x - this.root.x) * g.scale.x; v.y *= g.scale.y; v.z = this.root.z + (v.z - this.root.z) * g.scale.z; return v; }
  // the wrist (where the hand starts) and the way the forearm points, in the world
  wrist(name, out, dirOut) {
    const p = this.parts[name], d = p.def, b = p.body; _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    dirOut.copy(d.dir).applyQuaternion(_q).normalize();
    return this.tip(name, out).addScaledVector(dirOut, -(this.handLen || 0.165 * this.height / 1.68));
  }

  // ---- queries ----
  pos(name, out) { const b = this.parts[name].body.position; return out.set(b.x, b.y, b.z); }
  animPos(name, out) { const i = this.list.indexOf(this.parts[name]), L = this._lastP && this._lastP[i]; if (this.fkReady && L) return out.copy(L); return this.pos(name, out); }
  animQuat(name, out) { const i = this.list.indexOf(this.parts[name]); if (this.fkReady && this._fk && this._fk[i]) return out.copy(this._fk[i].q); return this.partQuat(name, out); }
  vel(name, out) { const b = this.parts[name].body.velocity; return out.set(b.x, b.y, b.z); }
  // world point at the end of a limb (e.g. the hand)
  tip(name, out) {
    const p = this.parts[name], d = p.def, b = p.body;
    out.copy(d.b).sub(d.center);
    _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    return out.applyQuaternion(_q).add(_v2.set(b.position.x, b.position.y, b.position.z));
  }
  upright() { const q = this.parts.chest.body.quaternion; _q.set(q.x, q.y, q.z, q.w); return _v.set(0, 1, 0).applyQuaternion(_q).y; }
  speed() { const v = this.parts.chest.body.velocity; return Math.hypot(v.x, v.y, v.z); }

  // Nearest body part to a point (within its own size + extra).
  nearestPart(point, extra = 0) {
    let best = null, bd = Infinity;
    for (const p of this.list) {
      const b = p.body.position;
      const d = Math.hypot(point.x - b.x, point.y - b.y, point.z - b.z) - p.radius - extra;
      if (d < 0 && d < bd) { bd = d; best = p; }
    }
    return best;
  }

  hit(part, point, impulse) {
    if (this.mode !== 'ragdoll') return;
    const b = part.body;
    _cv.set(impulse.x, impulse.y, impulse.z);
    _cv2.set(point.x - b.position.x, point.y - b.position.y, point.z - b.position.z);
    b.applyImpulse(_cv, _cv2);
  }

  // Push the whole body (e.g. a big launch)
  shove(vx, vy, vz) { for (const p of this.list) { p.body.velocity.x += vx; p.body.velocity.y += vy; p.body.velocity.z += vz; } }
}

function closestOnSeg(p, a, b, out) {
  out.subVectors(b, a);
  const l2 = out.lengthSq();
  const t = l2 > 0 ? Math.max(0, Math.min(1, _v2.subVectors(p, a).dot(out) / l2)) : 0;
  return out.multiplyScalar(t).add(a);
}

function segDist(p, a, b) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const apx = p.x - a.x, apy = p.y - a.y, apz = p.z - a.z;
  const l2 = abx * abx + aby * aby + abz * abz;
  const t = l2 > 0 ? Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / l2)) : 0;
  const dx = apx - abx * t, dy = apy - aby * t, dz = apz - abz * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// ---- Lidl uniform badges ----
const UNIFORM_TEX = {
  _logo: null,
  logo() {
    if (this._logo) return this._logo;
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#1e4ea8'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#ffd400'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill();
    g.strokeStyle = '#e53935'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 49, 0, 7); g.stroke();
    g.fillStyle = '#1e4ea8'; g.font = '900 38px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Lidl', 64, 67);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (this._logo = t);
  },
  name(nm) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#1e4ea8'; g.fillRect(0, 0, 256, 26);
    g.fillStyle = '#ffd400'; g.font = '900 20px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIDL', 128, 14);
    g.fillStyle = '#111'; g.font = '900 40px Arial, sans-serif'; g.fillText((nm || 'STAFF').toUpperCase(), 128, 62);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  },
};
