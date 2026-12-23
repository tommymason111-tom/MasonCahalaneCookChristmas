// THE FAMILY'S PICTURES, READY-MADE FOR PHONES AND HEADSETS (assets/family/astc/, made by tools/maketex.mjs).
//
// Each person's picture is 4096 dots wide. As WebP it's small to download, but a page has to unpack it to use it: 4 bytes a
// dot, up to 48 MB for one picture, two pictures a person, held by the page and again by the graphics chip. For the whole
// family that was over a gigabyte, and an iPhone closes a page that size as soon as a game starts. Phones' and headsets'
// graphics chips read ASTC as it is, so here the same full-size picture goes straight from the file to the chip at an
// eighth of the size, and no big picture is ever unpacked. Computers (and anything without ASTC) use the GLB's own, as before.
//
//   ready(url)        is there a ready-made set for this model, and can this device use it?
//   openSet(url)      its shape's address, and its pictures as three.js textures (the small levels first)
//   openPic / picOf   the little picture the engine reads colours from (eyes, hair, dresses): open only while it's needed
//   settle(url, r)    put the person's pictures on the chip now, at full size if the big levels are here yet
//   sharpenAll(r)     the rest of the big levels, one person at a time, as they arrive: whoever's nearest you first (nearest: a sum for each of them, least first)
//   fullPics(url)     the full-size pictures themselves, unpacked one after the other (only to cut a dress as cloth: skirt.js)
import * as THREE from 'three';
import { SMALL_DEVICE } from './letgo.js';
import { PHONE } from './quality.js';
import { careful } from './xmas/blackbox.js';
import { fetch, job, now } from './line.js';      // (each in its turn)
import { sharper, unzip } from './sharper.js';

const Q = (() => { try { return new URLSearchParams(location.search).get('tex'); } catch (e) { return null; } })();      // (?tex=webp / ?tex=astc: to compare)
const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format };
let can = null;
function usable() {
  if (can !== null) return can; can = false;
  if (Q === 'webp' || (Q !== 'astc' && !SMALL_DEVICE) || typeof DecompressionStream === 'undefined' || typeof createImageBitmap === 'undefined') return can;
  try { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('webgl2');
    if (g) { can = !!g.getExtension('WEBGL_compressed_texture_astc') && g.getParameter(g.MAX_TEXTURE_SIZE) >= 4096; const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); }      // (only asked: let go of straight away)
  } catch (e) {}
  return can;
}
export const canAstc = () => usable();      // (things.js: the same for the things you pick up)
const idOf = (url) => { const m = /assets\/(?:family|dream)\/([a-z]+)\.glb$/.exec(url); return m && m[1]; }, astcOf = (url) => url.replace(/[a-z]+\.glb$/, 'astc/');      // (assets/dream: the dream's people, made the same way)
const SETS = new Map();      // url -> { id, map, nrm, pic (a file), hi (a promise of the big levels, still packed), hiIn, full }
export const ready = (url) => !!idOf(url) && usable();
export const setOf = (url) => SETS.get(url) || null;

const get = async (u, by = fetch) => { let err; for (let i = 0; i < 4; i++) { try { const r = await by(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 600 * (i + 1))); } } throw err; };
async function unpack(blob, big = false) {
  const buf = await (big ? unzip(blob) : new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(buf).getUint32(0, true);
  return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at: (o, l) => new Uint8Array(buf, 4 + n + o, l) };
}
const levels = (F, k) => F.list.maps[k].levels.map(([width, height, o, l]) => ({ width, height, data: F.at(o, l) }));
function texture(F, k) {
  const lv = levels(F, k), t = new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[F.list.maps[k].block]);
  t.colorSpace = k === 'map' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  t.userData.keep = true; t.userData.astc = true; t.needsUpdate = true;
  t.onUpdate = () => { t.mipmaps = []; };      // (on the chip: the page's own copy goes)
  return t;
}
// the big levels download one after another, once everyone's shapes and small levels are in (so nobody's arrival waits for them), and before the house's.
// Whose is next is only settled as each one starts: whoever's in front of you by then
let queue = null, who = () => 0; const small = [], due = [];
// (a phone: not till this is done (everyone's in): their big pictures, their bodies and the house all arriving at once is more than it has room for)
let go1; const hold = PHONE ? new Promise(r => { go1 = r; }) : null; export const go = () => { if (go1) go1(); };
function hiFor(S) { const start = queue || (queue = Promise.resolve().then(async () => { let n = -1; while (n !== small.length) { n = small.length; await Promise.allSettled(small); await new Promise(r => setTimeout(r, 0)); } if (hold) await hold; }));
<<<<<<< HEAD
  const p = start.then(() => get(`${astcOf(S.url)}${S.id}.hi.tex`)); queue = p.catch(() => {}); p.then(b => { S.hiIn = b; }, () => {}); return p; }
=======
  const p = new Promise((done, no) => { start.then(() => { due.push({ S, done, no }); return job(async () => { due.sort((a, b) => who(a.S.id) - who(b.S.id)); const d = due.shift(); if (d) await get(`./assets/family/astc/${d.S.id}.hi.tex`, now).then(d.done, d.no); }, 8.9); }); }); p.then(b => { S.hiIn = b; }, () => {}); return p; }
>>>>>>> sweep-all

export async function openSet(url, loadShape) {
  const S = { id: idOf(url), url }, base = astcOf(url) + S.id;
  const lo = get(base + '.lo.tex'), shape = loadShape(base + '.glb'); small.push(lo, shape); S.got = [lo, shape]; shape.catch(() => {}); lo.catch(() => {});
  S.hi = careful() ? Promise.reject(new Error('careful')) : hiFor(S); S.hi.catch(() => {});      // (the game's closed by itself twice lately: blackbox.js. Everyone at 1024 then: it runs)
  const F = await unpack(await lo), g = await shape;
  S.lo = F; S.map = texture(F, 'map'); S.nrm = texture(F, 'nrm'); S.pic = new Blob([F.at(...F.list.pic)], { type: 'image/webp' });
  g.__skin = { map: S.map, alphaMap: null, packed: true, thumb: null }; g.__normal = S.nrm; g.__set = S; SETS.set(url, S);
  return g;
}

// ---- the little picture the engine reads colours from (1024 x 1024): unpacked when someone's being skinned, let go of after
export async function openPic(gltf) {
  const S = gltf && gltf.__set; if (!S) return () => {};
  S.users = (S.users || 0) + 1;
  try { if (!S.picP) S.picP = createImageBitmap(S.pic, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); S.map.userData.pic = await S.picP; } catch (e) { console.warn('pic', e); }
  return () => { if (--S.users) return; const b = S.map.userData.pic; S.map.userData.pic = null; S.picP = null; try { b && b.close(); } catch (e) {} };
}
// a texture's readable picture: the little one if it's a ready-made texture, its own otherwise (nothing if there isn't one)
export const picOf = (t) => (t ? (t.userData && t.userData.astc ? t.userData.pic || null : t.image && t.image.width && t.image.data === undefined ? t.image : null) : null);

// ---- onto the chip
async function sharpen(S, renderer, pace = null, fade = 0) {
  if (S.full || !S.hiIn) return false; S.full = true;
  try { const F = await unpack(S.hiIn, true); S.hiIn = null;
    for (const k of ['map', 'nrm']) { const t = S[k], hi = levels(F, k); if (!hi.length) continue; if (!await sharper(renderer, t, hi, levels(S.lo, k), { block: F.list.maps[k].block, pace, fade, alive: () => SETS.get(S.url) === S })) return false; }
    S.lo = null; return true;
  } catch (e) { console.warn('sharpen ' + S.id, e); S.full = 'no'; for (const k of ['map', 'nrm']) if (S.lo && !S[k].mipmaps.length) { const lv = levels(S.lo, k); S[k].dispose(); S[k].image = { width: lv[0].width, height: lv[0].height }; S[k].mipmaps = lv; S[k].needsUpdate = true; } return false; }
}
export async function settle(url, renderer, pace = null) { const S = SETS.get(url); if (!S || S.full) return; if (S.hiIn) await sharpen(S, renderer, pace); }
let going = Promise.resolve();
// (the graphics chip was taken away and given back: what was sent straight to it is gone, so everyone's read again)
<<<<<<< HEAD
export const forgetOne = (url) => { const S = SETS.get(url); if (S) for (const t of [S.map, S.nrm]) if (t) t.dispose(); if (S && S.got) for (const p of S.got) { const i = small.indexOf(p); if (i >= 0) small.splice(i, 1); } SETS.delete(url); };      // (the dream: its people's, when it's put away: out of the queue as well, or their files are never let go of)
export function forget() { for (const S of SETS.values()) for (const t of [S.map, S.nrm]) if (t) t.dispose(); SETS.clear(); going = queue = null; small.length = 0; }
export function sharpenAll(renderer, urls, pace, load) {
  return (going = (going || Promise.resolve()).then(async () => { for (const u of urls) { try { await load(u); } catch (e) { continue; } const S = SETS.get(u); if (!S) continue; try { await S.hi; } catch (e) { continue; } if (S.full) continue; if (pace) await pace(); await sharpen(S, renderer); } }));
=======
export function forget() { for (const S of SETS.values()) for (const t of [S.map, S.nrm]) if (t) t.dispose(); SETS.clear(); queue = null; going = Promise.resolve(); small.length = due.length = 0; }
export function sharpenAll(renderer, urls, pace, load, nearest = null) {
  if (nearest) who = nearest;
  return Promise.all(urls.map(async (u) => { try { await load(u); const S = SETS.get(u); if (!S) return; await S.hi; await (going = going.then(() => S.full || sharpen(S, renderer, pace, 0.25)).catch(() => {})); } catch (e) {} }));
>>>>>>> sweep-all
}

// ---- the full-size pictures, from the model's own file: read one at a time, each let go of before the next
export async function fullPics(url, read) {
  const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), m = j.materials[0];
  const one = async (T) => { if (!T) return null; const t = j.textures[T.index], w = t.extensions && t.extensions.EXT_texture_webp, im = j.images[w ? w.source : t.source], v = j.bufferViews[im.bufferView];
    const bmp = await createImageBitmap(new Blob([new Uint8Array(b, 28 + n + (v.byteOffset || 0), v.byteLength)], { type: im.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    try { return read(bmp); } finally { bmp.close(); } };
  return { px: await one(m.pbrMetallicRoughness.baseColorTexture), npx: await one(m.normalTexture) };
}
