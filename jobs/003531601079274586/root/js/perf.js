// Drawing less often for the same picture (phones and headsets choke on draw calls long before triangles).
// Nothing here changes how anything looks.
//
// FEWER MATERIAL SWITCHES: a shape painted with several materials is drawn once per painted part ("group"). A product
// box with its front picture on one face and the plain side picture on the other five was SIX draws per batch of boxes,
// though five of them used the very same material. Here every shape in the level is rearranged so all the faces that
// share a material sit together: that box becomes two draws. The triangles themselves don't change at all.
import * as THREE from 'three';
import { letGoAfterUpload } from './letgo.js';
import { step, onLeave } from './pace.js';
import { drawOrder, byDepth } from './nearest.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const regrouped = new Map();      // geometry uuid + which material each part uses -> the rearranged copy (shared)
onLeave(() => regrouped.clear());
export function mergeMaterialGroups(root) {
  let saved = 0;
  root.traverse(o => {
    if (!(o.isMesh || o.isInstancedMesh) || o.isSkinnedMesh || !Array.isArray(o.material) || o.userData.park) return;
    const g = o.geometry; if (!g || !g.groups || g.groups.length < 2 || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return;
    const mats = o.material, uniq = [], slot = new Map();
    for (const gr of g.groups) { const m = mats[gr.materialIndex]; if (!m) return; if (!slot.has(m)) { slot.set(m, uniq.length); uniq.push(m); } }
    if (uniq.length >= g.groups.length) return;      // (every part has its own material already)
    const key = g.uuid + ':' + g.groups.map(gr => slot.get(mats[gr.materialIndex])).join(',');
    let ng = regrouped.get(key);
    if (!ng) {
      const idx = g.index ? g.index.array : null; if (!idx && !g.attributes.position) return;
      const src = idx || null, out = [];
      const groups = []; let start = 0;
      for (let s = 0; s < uniq.length; s++) {
        const from = out.length;
        for (const gr of g.groups) { if (slot.get(mats[gr.materialIndex]) !== s) continue;
          const end = Math.min(gr.start + gr.count, src ? src.length : g.attributes.position.count);
          for (let i = gr.start; i < end; i++) out.push(src ? src[i] : i); }
        groups.push({ start: from, count: out.length - from, materialIndex: s }); start = out.length;
      }
      ng = new THREE.BufferGeometry();
      for (const [k, a] of Object.entries(g.attributes)) ng.setAttribute(k, a);      // (the same vertex data, shared: only the order they're drawn in changes)
      const vcount = g.attributes.position.count;
      ng.setIndex(new (vcount > 65535 ? THREE.Uint32BufferAttribute : THREE.Uint16BufferAttribute)(out, 1));
      for (const gr of groups) ng.addGroup(gr.start, gr.count, gr.materialIndex);
      if (g.boundingSphere) ng.boundingSphere = g.boundingSphere.clone(); else ng.computeBoundingSphere();
      if (g.boundingBox) ng.boundingBox = g.boundingBox.clone();
      ng.userData = g.userData; ng.name = g.name;
      regrouped.set(key, ng);
    }
    saved += (g.groups.length - uniq.length) * (o.isInstancedMesh ? 1 : 1);
    o.geometry = ng; o.material = uniq;
  });
  return saved;
}

// MANY SPRITES, ONE DRAW: a layer of camera-facing squares sharing one picture, each with its own place, size and tint,
// drawn together (a separate sprite each was a separate draw: e.g. the glow on every bit of food in Lidl). Looks the
// same as sprites: the same picture, tint, see-through-ness, blending and haze. Fill it each frame with begin/push/end.
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color();
export function billboardMaterial(opts) {
  const m = new THREE.MeshBasicMaterial(opts);
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    mvPosition.xy += position.xy * length(instanceMatrix[0].xyz);
    gl_Position = projectionMatrix * mvPosition;`); };
  m.customProgramCacheKey = () => 'billboard';
  return m;
}
export class SpriteLayer {
  constructor(scene, { max = 1024, renderOrder = 0, ...mat } = {}) {
    this.scene = scene; this.max = max;
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), billboardMaterial({ transparent: true, depthWrite: false, ...mat }), max);
    const im = this.mesh; im.count = 0; im.frustumCulled = false; im.renderOrder = renderOrder; im.raycast = () => {};
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.setColorAt(0, _c.set(0xffffff)); im.instanceColor.setUsage(THREE.DynamicDrawUsage);
    scene.add(im); this.n = 0;
  }
  begin() { this.n = 0; if (!this.mesh.parent) this.scene.add(this.mesh); }
  push(pos, size, color = 0xffffff) { if (this.n >= this.max) return; _m.compose(_p.copy(pos), _q, _s.setScalar(size)); this.mesh.setMatrixAt(this.n, _m); this.mesh.setColorAt(this.n, _c.set(color)); this.n++; }
  end() { const im = this.mesh; im.count = this.n; if (this.n) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } }
  clear() { this.n = 0; this.end(); }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

// SIGNS ON ONE SHEET: the level's flat signs, posters and labels (each its own picture: ~170 draws in the pub) are packed
// onto a few big picture sheets, at their full size (not a pixel smaller), and the signs in each part of the map become
// one shape. Signs that get drawn on again later (a fruit machine's screen) are marked userData.live and left alone, and
// if one is drawn on anyway it simply comes back out as its own sign again (unpackSign), so nothing can go stale.
const isCanvas = (im) => (typeof HTMLCanvasElement !== 'undefined' && im instanceof HTMLCanvasElement) || (typeof OffscreenCanvas !== 'undefined' && im instanceof OffscreenCanvas);
const OTHER_MAPS = ['normalMap', 'emissiveMap', 'alphaMap', 'aoMap', 'bumpMap', 'lightMap', 'specularMap', 'envMap'];
const matKey = (m) => [m.type, m.transparent, m.opacity, m.side, m.depthWrite, m.depthTest, m.alphaTest, m.color && m.color.getHex(), m.emissive && m.emissive.getHex(), m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.toneMapped, m.fog, m.blending, m.map.colorSpace].join('|');
// home(x, z): is that indoors? A house's own signs are one shape a sheet (the squares of the map
// met in the middle of the house, so it was four). doors: what the ones stuck to a door hang on: a door's lot is one shape too, and swings with it.
export async function atlasSigns(scene, { page = 2048, pad = 8, cell = 24, home = null, doors = [] } = {}) {
  const DOOR = new Map(); doors.forEach((d, i) => { if (d) for (const o of d.children) DOOR.set(o, i); });
  // (a level built inside a group of its own (Tewkes Road, a tenth wider than drawn) marks it userData.still: its signs too)
  const cands = [scene, ...scene.children.filter(o => o.userData.still), ...doors.filter(Boolean)].flatMap(h => h.children).filter(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.userData.sign || o.userData.live || o.userData.sign === 'photo' || !o.visible || o.children.length) return false;
    const m = o.material, t = m && m.map, g = o.geometry;
    if (Array.isArray(m) || !t || !t.image || !isCanvas(t.image) || !g.attributes.uv || g.attributes.position.count > 64 || g.groups.length > 1) return false;
    if (!(m.isMeshLambertMaterial || m.isMeshBasicMaterial) || m.vertexColors || OTHER_MAPS.some(k => m[k])) return false;
    if (t.repeat.x !== 1 || t.repeat.y !== 1 || t.offset.x || t.offset.y || t.rotation || t.flipY !== true) return false;
    const w = t.image.width, h = t.image.height; if (!w || !h || w + pad * 2 > page || h + pad * 2 > page) return false;
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); if (u < -1e-4 || u > 1.0001 || v < -1e-4 || v > 1.0001) return false; }
    return true;
  });
  const groups = new Map(); for (const o of cands) { const k = matKey(o.material); (groups.get(k) || groups.set(k, []).get(k)).push(o); }
  // every picture's users in the whole level (a picture shared with something that isn't packed must be kept as it is)
  const users = new Map(); scene.traverse(o => { if (!o.material) return; for (const m of [].concat(o.material)) for (const k of ['map', ...OTHER_MAPS]) { const t = m[k]; if (t && t.isTexture) users.set(t, (users.get(t) || 0) + 1); } });
  let packed = 0, pages = 0, draws = 0;
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    // pack the pictures, tallest first, in rows across sheets
    const inHouse = (o) => { if (DOOR.has(o)) return true; if (!home) return false; o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements; return !!home(e[12], e[14]); }, IN = new Set(list.filter(inHouse));
    const pics = [...new Set(list.map(o => o.material.map))].sort((a, b) => b.image.height - a.image.height);
    const sheets = []; let sh = null;
    const newSheet = () => { sh = { x: pad, y: pad, rowH: 0, items: [] }; sheets.push(sh); };
    newSheet(); const where = new Map();
    for (const t of pics) { const w = t.image.width, h = t.image.height;
      if (sh.x + w + pad > page) { sh.x = pad; sh.y += sh.rowH + pad * 2; sh.rowH = 0; }
      if (sh.y + h + pad > page) newSheet();
      where.set(t, { sheet: sh, x: sh.x, y: sh.y, w, h }); sh.items.push(t); sh.x += w + pad * 2; sh.rowH = Math.max(sh.rowH, h); }
    for (const s of sheets) {
      const H = Math.min(page, s.y + s.rowH + pad), cv = document.createElement('canvas'); cv.width = page; cv.height = H; const g = cv.getContext('2d');
      for (const t of s.items) { const r = where.get(t);
        g.drawImage(t.image, r.x - pad, r.y - pad, r.w + pad * 2, r.h + pad * 2);      // (the picture stretched a little underneath: its edges carry on into the gap, so nothing bleeds in from next door)
        g.drawImage(t.image, r.x, r.y, r.w, r.h); await step(); }
      const tex = new THREE.CanvasTexture(cv); const t0 = s.items[0];
      tex.colorSpace = t0.colorSpace; tex.anisotropy = Math.max(...s.items.map(t => t.anisotropy || 1)); tex.magFilter = t0.magFilter; tex.minFilter = t0.minFilter; tex.generateMipmaps = t0.generateMipmaps;
      letGoAfterUpload(tex); s.tex = tex; s.H = H; pages++; await step();
    }
    // each sheet's signs, part of the map by part of the map, as one shape
    const byCell = new Map();
    for (const o of list) { const r = where.get(o.material.map); o.updateWorldMatrix(true, false); const p = o.getWorldPosition(new THREE.Vector3());
      const k = sheets.indexOf(r.sheet) + ':' + (DOOR.has(o) ? 'door ' + DOOR.get(o) : IN.has(o) ? 'home' : Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell)); (byCell.get(k) || byCell.set(k, []).get(k)).push(o); }
    for (const members of byCell.values()) {
      const r0 = where.get(members[0].material.map), sheet = r0.sheet, parts = [], door = DOOR.has(members[0]) ? doors[DOOR.get(members[0])] : null;
      for (const o of members) { const r = where.get(o.material.map), g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        if (!g.attributes.normal) g.computeVertexNormals();
        if (door) o.updateMatrix(); g.applyMatrix4(door ? o.matrix : o.matrixWorld); const uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (r.x + uv.getX(i) * r.w) / page, 1 - (r.y + (1 - uv.getY(i)) * r.h) / sheet.H);
        g.clearGroups(); parts.push(g); }
      const merged = mergeGeometries(parts, false); if (!merged) continue;
      merged.userData.keepCPU = true;      // (kept: a sign that's drawn on again is taken back out of it)
      const mat = members[0].material.clone(); mat.map = sheet.tex;
      const mesh = new THREE.Mesh(merged, mat); mesh.name = 'signs'; mesh.renderOrder = members[0].renderOrder; mesh.receiveShadow = members.some(o => o.receiveShadow); mesh.castShadow = members.some(o => o.castShadow);
      mesh.matrixAutoUpdate = false; mesh.updateMatrix(); (door || scene).add(mesh); draws++; await step();
      let at = 0; for (const o of members) { const n = o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count;
        const t = o.material.map; o.userData.packed = { mesh, start: at, count: n, on: o.parent }; at += n;
        o.removeFromParent(); packed++;
        // (if anything draws on this sign's picture again, it comes back out as its own sign: see unpackSign)
        // (held loosely: some pictures are shared by every house, and one that held on to its sign kept a whole old house in
        // memory. The sheet the sign's packed in holds the sign, so it lasts exactly as long as its house)
        (mesh.__signs || (mesh.__signs = [])).push(o); (t.__packedSigns = (t.__packedSigns || []).filter(w => w.deref())).push(new WeakRef(o));
        t.__onRedraw = redraw(t, new WeakRef(scene));
        // the sign's own picture isn't drawn any more: let go of it (as memory.js does once a picture's on the chip). If
        // whoever drew it still has it, it comes back the moment it's drawn on (memory.js), and the sign with it
        t.__packedN = (t.__packedN || 0) + 1;
        if (!t.userData.keep && t.__packedN === users.get(t) && !t.__cvRef && typeof WeakRef !== 'undefined') { const im = t.image; t.__cvRef = new WeakRef(im); t.source.data = { width: im.width, height: im.height }; } }
    }
  }
  return { packed, pages, draws };
}
const redraw = (t, sc) => () => { const scene = sc.deref(); for (const w of t.__packedSigns.splice(0)) { const s = w.deref(); if (s && scene) unpackSign(scene, s); } };      // (made out here, so it can't hold anything of the house's)
export function unpackSign(scene, o) {
  const pk = o.userData.packed; if (!pk) return; o.userData.packed = null;
  const pos = pk.mesh.geometry.attributes.position; if (pos.array) { for (let i = pk.start; i < pk.start + pk.count; i++) pos.setXYZ(i, 0, -1000, 0); pos.needsUpdate = true; }
  (pk.on || scene).add(o);
}

// FURNITURE NEAR A SPOT: the level's blocking boxes (room.blockers: thousands in the pub) sorted into 2m squares, so
// keeping someone out of the furniture only looks at what's near them instead of everything in the level, every person,
// every frame. Gives the boxes in their original order (callers push out of them one after another, the same as before).
// Anything within NEAR_SAFE metres of the spot is always included; callers fall back to the full list if they end up
// further than that from where they started.
export const NEAR_SAFE = 0.6;
const GRID = 2, MARGIN = 1.2;
export function nearBlockers(room, x, z) {
  const B = room.blockers || [];
  let g = room.__bgrid;
  if (!g || g.arr !== B || ((g.L.length !== B.length || (B.length && g.L[B.length - 1].b !== B[B.length - 1])) && !caughtUp(g, B))) { g = room.__bgrid = { arr: B, L: [], n: 0, at: 0, cells: new Map(), out: [] }; for (const b of B) sortIn(g, b); }
  // (a few of them looked at again each time: a big door's own box is put away while it stands open and comes back as it shuts, so it's sorted in wherever it's turned up since)
  for (let i = 0; i < 3 && g.L.length; i++) { const e = g.L[g.at = (g.at + 1) % g.L.length], b = e.b; if (b.x0 > -9000 && (Math.floor((b.x0 - MARGIN) / GRID) < e.x0 || Math.floor((b.x1 + MARGIN) / GRID) > e.x1 || Math.floor((b.z0 - MARGIN) / GRID) < e.z0 || Math.floor((b.z1 + MARGIN) / GRID) > e.z1)) lay(g, e); }
  const l = g.cells.get(Math.floor(x / GRID) * 100003 + Math.floor(z / GRID));
  const out = g.out, n = l ? l.length : 0; for (let i = 0; i < n; i++) out[i] = l[i].b; if (out.length !== n) out.length = n;      // (filled in over the last lot: emptied first, the browser threw the list's room away and made it again, for everyone, every picture)
 
  return out;
}
// one box into every square it's near (after the ones that were there before it)
function lay(g, e) { const b = e.b, x0 = Math.floor((b.x0 - MARGIN) / GRID), x1 = Math.floor((b.x1 + MARGIN) / GRID), z0 = Math.floor((b.z0 - MARGIN) / GRID), z1 = Math.floor((b.z1 + MARGIN) / GRID);
  for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) { const k = cx * 100003 + cz; let l = g.cells.get(k); if (!l) g.cells.set(k, l = []); let i = l.length; while (i > 0 && l[i - 1].n > e.n) i--; if (i && l[i - 1] === e) continue; if (i === l.length) l.push(e); else l.splice(i, 0, e); }
  if (!e.in) { e.in = true; e.x0 = x0; e.x1 = x1; e.z0 = z0; e.z1 = z1; } else { e.x0 = Math.min(e.x0, x0); e.x1 = Math.max(e.x1, x1); e.z0 = Math.min(e.z0, z0); e.z1 = Math.max(e.z1, z1); } }
function sortIn(g, b) { const e = { b, n: g.n++, in: false, x0: 0, x1: 0, z0: 0, z1: 0 }; g.L.push(e); lay(g, e); }
// A CUPBOARD OPENED (or a drawer, or shut again) puts one box in the list or takes one out. Every one of the house's and the park's used to be sorted all over again for it, in the very picture it
// started to open and again as it shut: only the one that's come or gone is, now. (more than a few at once: all of them, as ever)
function caughtUp(g, B) { const L = g.L; let j = 0, gone = null; for (let i = 0; i < L.length; i++) if (j < B.length && L[i].b === B[j]) j++; else { (gone || (gone = [])).push(i); if (gone.length > 8) return false; } if (B.length - j > 24) return false;
  if (gone) for (let k = gone.length - 1; k >= 0; k--) { const e = L[gone[k]]; L.splice(gone[k], 1); for (let cx = e.x0; cx <= e.x1; cx++) for (let cz = e.z0; cz <= e.z1; cz++) { const l = g.cells.get(cx * 100003 + cz), i = l ? l.indexOf(e) : -1; if (i >= 0) l.splice(i, 1); } }
  for (; j < B.length; j++) sortIn(g, B[j]); return true; }

// ONE KIND OF THING PER MATERIAL, FOR THE SAME PICTURE. three.js keeps one shader per material: when the same material is on a
// plain mesh, then an instanced one, then a batched one (the house's vertex-coloured material is on all three), it works out
// which shader it wants again at every change, and sends every light to it again: dozens of times a picture, twice over in a
// headset. So each kind gets its own copy of the material (the same shader and colours: nothing new is built or kept on the
// chip). And a see-through material with two sides is normally drawn twice over, back then front, being worked out from
// scratch each time: a pane of glass is flat, so once is the very same picture.
//   settleMaterials(root)     go through these things (once they're made; again for anything added later)
//   sameFor(material, mesh)   the copy of a material for this kind of thing
//     (its own settings too: three.js's copy puts them back to the ordinary ones, and a robot cut in half on a phone was drawn as two whole ones)
const kindsOf = new WeakMap(), copies = new WeakMap();      // (copies: a copy -> the one it's a copy of)
const kindOf = (o, m) => { const g = o.geometry, A = (g && g.attributes) || {}, M = (g && g.morphAttributes) || {};
  return (o.isInstancedMesh ? (o.instanceColor ? 'ic' : 'i') : o.isBatchedMesh ? (o._colorsTexture ? 'bc' : 'b') : o.isSkinnedMesh ? 's' : '') + (m.vertexColors && A.color && A.color.itemSize === 4 ? 'a' : '') + (A.tangent && m.normalMap ? 't' : '') + (M.position || M.normal || M.color ? 'm' + (M.position || M.normal || M.color).length : ''); };
export const firstOf = (m) => copies.get(m) || m;
export function sameFor(m, o) {
  if (m && copies.has(m)) m = copies.get(m);
  if (!m || !(m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshBasicMaterial || m.isMeshStandardMaterial)) return m;
  const k = kindOf(o, m); let K = kindsOf.get(m); if (!K) kindsOf.set(m, K = new Map());
  let c = K.get(k); if (c) return c;
  if (!K.size && !m.vertexColors || k === '') c = m;      // (the first kind keeps the material itself, and so does a plain mesh, always)
  else { const u = m.userData; m.userData = {}; c = m.clone(); if (m.defines) c.defines = { ...m.defines }; m.userData = c.userData = u; for (const f of ['onBeforeCompile', 'customProgramCacheKey']) if (Object.prototype.hasOwnProperty.call(m, f)) c[f] = m[f]; copies.set(c, m); }
  K.set(k, c); return c;
}
// (something put up once the game's going, in a material that other kinds of thing are in: the park's cars and homes, the porches. The plain ones keep the material itself. Eight times a picture three.js
// was working out from scratch which shader it wanted: a list of a hundred names and a string of them all, each time)
const PLAIN = {}, ownOne = (m, o) => { if (m) sameFor(m, PLAIN); return sameFor(m, o); };
export function ownFor(o) { o.material = Array.isArray(o.material) ? o.material.map(m => ownOne(m, o)) : ownOne(o.material, o); return o; }
export function settleMaterials(root) {
  const plain = [], rest = [];
  root.traverse(o => { if (!o.material || !(o.isMesh || o.isLine || o.isPoints)) return; (o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh ? rest : plain).push(o); });
  for (const o of plain.concat(rest)) {
    o.material = Array.isArray(o.material) ? o.material.map(m => sameFor(m, o)) : sameFor(o.material, o);
    for (const m of [].concat(o.material)) if (m && m.transparent && m.side === THREE.DoubleSide) m.forceSinglePass = true; }
}
// (a lot drawn as one, put in order nearest first by three.js: the same order, out of lists that are kept)
{ const P = THREE.BatchedMesh.prototype, was = P.onBeforeRender; let through = false; const sorts = (l) => byDepth(l, through);
  if (was && !P.keptSort) { P.keptSort = true; P.onBeforeRender = function (r, scene, cam, geo, m, group) { through = m.transparent; const own = this.customSort; if (own === null) this.customSort = sorts; was.call(this, r, scene, cam, geo, m, group); if (own === null) this.customSort = null; }; } }
// ...and the solid things are drawn shader by shader (they were in the order their materials were made, so the shader kept
// changing back and forth). They hide each other by depth, so the order can't be seen
export function sortByShader(renderer) {
  const rank = (m) => { const p = renderer.properties.get(m).currentProgram; if (!p) return 0; Object.defineProperty(m, '__shader', { value: p.id, writable: true, enumerable: false, configurable: true }); return p.id; };
  // (kind: one thing, copies of a thing, a person. Two kinds in the same material want two shaders, and three.js works out which it wants all over again at every change from one to the other: so each material's are kept together)
  const kind = (o) => o.isInstancedMesh ? 1 : o.isBatchedMesh ? 2 : o.isSkinnedMesh ? 3 : 0;
  renderer.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.material.__shader ?? rank(a.material)) - (b.material.__shader ?? rank(b.material)) || a.material.id - b.material.id || kind(a.object) - kind(b.object) || (a.z < b.z ? -1 : a.z > b.z ? 1 : a.id - b.id));      // (1 or -1, not how much further: a number with a point in it was made and thrown away for every pair)
  renderer.setTransparentSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.z < b.z ? 1 : a.z > b.z ? -1 : a.id - b.id));      // (three.js's own order, asked the same way)
  // (and the sorting itself out of lists that are kept: nearest.js. The two above are for if a newer three.js keeps its lists somewhere else)
  const LS = renderer.renderLists, get = LS && LS.get; if (!get) return; const solid = function () { drawOrder(this, false, rank, kind); return this; }, clear = function () { drawOrder(this, true); return this; };
  LS.get = function (scene, deep) { const l = get.call(this, scene, deep); if (!l.kept && l.opaque && l.transparent && l.transmissive) { l.kept = true; l.opaque.sort = solid; l.transmissive.sort = l.transparent.sort = clear; } return l; };
}
