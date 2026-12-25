// THE CLATTERJACKS' SHAPES (foe.js): every part of all three kinds, near, middling and far, in one lot, and the pictures on them.
// For a set of your own: get(file, { file: its fingerprint }), lots(blob), pic(file, is it colour, fingerprints), join(L)
//   s = await shape()       { geo, map, nrm, orm, at(kind, part, lod) { start, count }, all(kind, lod) how many triangles, hit(kind, part) { P, I (triangles, for the laser), box, hull } }
// Made beforehand by tools/foe (make.mjs the shapes, paint.py the pictures: they say how); kind 'bits': what hangs out of them (foe_loose.js)
import * as THREE from 'three';
import { KINDS } from './foe_rig.js'; import { picture } from '../../pace.js'; import { pack, unpack } from './foe_pack.js';
const AT = './assets/hero/', FILES = {"foe.bin":"761f89bd40","foe_col.webp":"d10ee2a7d3","foe_nrm.webp":"9637211eaa","foe_orm.webp":"46631e2a52"};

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
export async function pic(f, colour, files = FILES) { const b = await createImageBitmap(await get(f, files), { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), t = new THREE.Texture(b); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; await picture(); return t; }

export async function shape() {
  let s, T; try { [s, ...T] = await Promise.all([get('foe.bin').then(lots), pic('foe_col.webp', true), pic('foe_nrm.webp'), pic('foe_orm.webp')]); } catch (e) { console.warn('clatterjacks', e); s = await join(boxes()); T = [dot1(200, 200, 200), dot1(128, 128, 255), dot1(0, 110, 200)]; T[0].colorSpace = THREE.SRGBColorSpace; }
  [s.map, s.nrm, s.orm] = T; s.dispose = () => { s.geo.dispose(); for (const t of T) t.dispose(); }; return s; }
