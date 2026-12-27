// THE CLATTERJACKS' SHAPES (foe.js): every part of all three kinds, near, middling and far, in one lot, and the pictures on them.
// For a set of your own: get(file, { file: its fingerprint }), lots(blob), pic(file, is it colour, fingerprints), join(L)
//   s = await shape(H)      its numbers and pictures on their way to the chip already, while its shaders are made (H: hero.js, for whose turn it is)      { geo, map, nrm, orm, at(kind, part, lod) { start, count }, all(kind, lod) how many triangles, hit(kind, part) { P, I (triangles, for the laser), box, hull } }
// Made beforehand by tools/foe (make.mjs the shapes, paint.py the pictures: they say how); kind 'bits': what hangs out of them (foe_loose.js)
//   pics('foe', files)      a set's three pictures. A headset or a phone has them packed for its chip already, every level of them (tools/foe/pics.py): nothing's unpacked, and it's handed an eighth as much. Anywhere else, or if those aren't
//                           the same pictures as the plain ones any more: the plain ones, as ever
import * as THREE from 'three';
import { KINDS } from './foe_rig.js'; import { ahead } from '../../early.js'; import { pack, unpack } from './foe_pack.js'; import { canAstc } from '../../famtex.js'; import { unzip } from '../../sharper.js';
const AT = './assets/hero/', FILES = {"foe.bin":"761f89bd40","foe_col.webp":"d10ee2a7d3","foe_nrm.webp":"9637211eaa","foe_orm.webp":"46631e2a52","foe.pics.tex":"91ebe186be"};

const dot1 = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; };
// L: { kind: [part: [lod: { P, N, U, C, I, S }]] }      S (if there is one): 0 to 255 for each corner, how much of it goes with what it hangs off (a soft elbow: 255 above the joint, 0 below it)
export const join = async (L) => lot(await pack(L));
// ... or straight from a file (foe_pack.js does the sums, out of the way)
export const lots = async (blob) => lot(await unpack(blob));
function lot({ P, N, U, C, I, soft, at, hit, nv }) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); if (soft) geo.setAttribute('soft', new THREE.BufferAttribute(soft, 4, true)); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  return { geo, soft: !!soft, bytes: I.BYTES_PER_ELEMENT, at: (k, p, l) => { const a = at[k][p]; return a[Math.min(l, a.length - 1)]; }, hit: (k, p) => hit[k][p], all: (k, l) => at[k].reduce((s, a) => s + a[Math.min(l, a.length - 1)].count / 3, 0), verts: nv }; }

// one drop of something, one across, all of it from one spot of the picture (u, v: 0 to 1, from the top left), that colour (three numbers, 0 to 255). For a set that's people: L.bits = [[drop(...)]]
export function drop(u, v, rgb) { const g = new THREE.LatheGeometry([[0, -0.48], [0.34, -0.36], [0.5, -0.06], [0.34, 0.22], [0, 0.42]].map(p => new THREE.Vector2(...p)), 8), n = g.attributes.position.count, C = new Uint8Array(n * 4), U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { C.set([...rgb, 255], i * 4); U[i * 2] = u; U[i * 2 + 1] = v; } return { P: g.attributes.position.array, N: g.attributes.normal.array, U, C, I: g.index.array }; }
// (plain boxes, one to a part: if the internet's gone)
function boxes() { const L = {}; for (const k of [...Object.keys(KINDS), 'bits']) L[k] = (KINDS[k] ? KINDS[k].parts : [0, 1, 2, 3].map(() => ({ id: '', box: [-0.02, -0.1, -0.02, 0.02, 0, 0.02] }))).map((p) => { const [a, b, c, d, e, f] = p.box, g = new THREE.BoxGeometry(d - a, e - b, f - c).translate((a + d) / 2, (b + e) / 2, (c + f) / 2), n = g.attributes.position.count, C = new Uint8Array(n * 4), hue = p.id === 'head' ? [150, 60, 40] : /hand|foot/.test(p.id) ? [60, 60, 66] : [110, 112, 118]; for (let i = 0; i < n; i++) C.set([...hue, 255], i * 4); return [{ P: g.attributes.position.array, N: g.attributes.normal.array, U: g.attributes.uv.array, C, I: g.index.array }]; }); return L; }
export const get = async (f, FILES_ = FILES) => { let err; for (let i = 0; i < 4; i++) try { const r = await fetch(AT + f + '?v=' + (FILES_[f] || 1), { priority: 'low' }); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } throw err; };
export async function pic(f, colour, files = FILES) { const b = await createImageBitmap(await get(f, files), { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new THREE.Texture(b); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }

const KINDS3 = ['col', 'nrm', 'orm'], BLOCK = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format, 8: THREE.RGBA_ASTC_8x8_Format };
async function packed(set, files) {
  const buf = await unzip(await get(set + '.pics.tex', files)), n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); for (const k of KINDS3) { const f = `${set}_${k}.webp`; if (H.from[f] !== files[f]) throw new Error('not made from this ' + f); }
  return KINDS3.map(k => { const { block, levels } = H.maps[k], L = levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(buf, 4 + n + o, l) })), t = new THREE.CompressedTexture(L, L[0].width, L[0].height, BLOCK[block]); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; if (k === 'col') t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }); }
export async function pics(set, files = FILES) {
  if (files[set + '.pics.tex'] && canAstc()) try { return await packed(set, files); } catch (e) { console.warn('hero, pictures', set, e); }
  return Promise.all(KINDS3.map(k => pic(`${set}_${k}.webp`, k === 'col', files))); }

// (off they go, all at once: each waits its turn among everybody else's jobs, and one after another that was most of the wait for the first of them)
export function off(s, H) { if (H) { const p = ahead(s.geo, [s.map, s.nrm, s.orm], () => !H.dead, H.wanted); if (p) p.then(() => { (self.__laps||[]).push(['R pics and shape sent',performance.now()]); }).catch(() => {}); } return s; }
export async function shape(H) {
  let s, T; try { [s, T] = await Promise.all([get('foe.bin').then(b => { (self.__laps||[]).push(['R bin here',performance.now()]); return b; }).then(lots).then(b => { (self.__laps||[]).push(['R bin unpacked',performance.now()]); return b; }), pics('foe').then(b => { (self.__laps||[]).push(['R pics open',performance.now()]); return b; })]); } catch (e) { console.warn('clatterjacks', e); s = await join(boxes()); T = [dot1(200, 200, 200), dot1(128, 128, 255), dot1(0, 110, 200)]; T[0].colorSpace = THREE.SRGBColorSpace; }
  [s.map, s.nrm, s.orm] = T; s.dispose = () => { s.geo.dispose(); for (const t of T) t.dispose(); }; return off(s, H); }
