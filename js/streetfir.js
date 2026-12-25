// THE BIG SPRUCE IN THE FRONT BED AT TEWKES ROAD, thick with real needles (tools/trees/boughs.py; the ones indoors are firs.js). It's never nearer than three metres, so it's made of whole
// ends of boughs, each a picture of one with all its needles, laid down it like tiles, with how much light gets in to each worked out beforehand. It's one draw and has half the triangles of the plainer one:
//   - it's drawn nearest first, whichever side you're on, so what's behind a bough costs next to nothing; what's round the back isn't drawn at all, nor its small ones from down the road
//   - it's lit by the air round it, as every plant out there is (lightout.js), and moves in the wind with them (wind.js)
//
//   start(place) / load(place), has(id), stand(id, x, y, z, scene, old), pictures(), sharpen(renderer), forget()      all as in firs.js
import * as THREE from 'three';
import { canAstc } from './famtex.js';
import { antialias } from './quality.js';
import PACKS from './thingpacks.js';
import { fetch } from './line.js';      // (each in its turn)
import { sharper, unzip } from './sharper.js'; import { once, unzipped } from './spare.js';
import { makeWindy, windWeights, windDepth } from './wind.js';
import { careful } from './xmas/blackbox.js';

const BASE = './assets/things/', at = (f) => BASE + f + (PACKS[f] ? '?v=' + PACKS[f] : ''), FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format }, ID = 'out-spruce', LIGHT = [1.62, 1.55, 1.12];
const get = (f) => once(at(f), async () => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(at(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } } throw err; });
const open = (blob) => unzipped(blob, async () => { const buf = await unzip(blob), n = new DataView(buf).getUint32(0, true); return { j: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }), levels = (F) => F.j.levels.map(([width, height, k, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + F.j.at[k], l) }));
let P = null, ON = null;      // (what's been fetched: its shape and its pictures; the one that's up)
const setUp = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.userData.keep = true; t.needsUpdate = true; return t; };
export function start(place) { if (place !== 'tewkes' || P) return; const me = P = { F: null, t: null }, small = canAstc();
  me.in = (async () => { const F = await open(await get('fir-street.tex')); if (small) { const lv = me.lo = levels(F); me.block = F.j.block; me.t = setUp(new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[me.block])); if (!careful()) me.hi = 'later'; } me.F = F; })();
  me.pic = small ? me.in : (async () => { await me.in; me.t = setUp(new THREE.Texture(await createImageBitmap(await get('fir-street.webp'), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))); })();
  me.in.catch(e => { console.warn('the spruce', e); if (P === me) P = null; }); me.pic.catch(() => {}); }
export const ready = async (place) => { if (place !== 'tewkes' || !canAstc()) return; for (const f of ['fir-street.tex']) await open(await get(f)); };      // (another house's, fetched and unzipped and no more: spare.js)
export const load = async (place) => { ON = null; if (place !== 'tewkes') return; start(place); if (P) await Promise.race([P.in.catch(() => {}), new Promise(r => setTimeout(r, 9000))]); };      // (nine seconds at most: then it's the tree there was before)
export const has = (id) => id === ID && !!(P && P.F);
export const pictures = async () => { const me = P, on = ON; if (!on || on.t) return; if (me) await me.pic.catch(() => {}); if (me && me.t) { on.t = me.t; on.mesh.material.map = on.mesh.customDepthMaterial.map = me.t; on.mesh.material.needsUpdate = on.mesh.customDepthMaterial.needsUpdate = true; on.old.fine(); } else { on.mesh.removeFromParent(); on.old.back(); if (ON === on) ON = null; } };
export function forget() { if (P && P.t) P.t.dispose(); if (ON) { ON.mesh.material.dispose(); ON.mesh.customDepthMaterial.dispose(); } P = ON = null; }
export async function sharpen(renderer, { pace = null } = {}) { const me = P; if (!me || !me.t || !me.hi || !ON) return; me.hi = null; try { const F = await open(await get('fir-street.hi.tex')); if (P !== me) return; if (pace) await pace(); await sharper(renderer, me.t, levels(F), me.lo, { block: me.block, pace, alive: () => P === me }); me.lo = null; } catch (e) { console.warn('the spruce', e); } }
export const here = () => ON;

function material(t, gain) { const soft = antialias(), m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.45, alphaToCoverage: soft }); m.name = 'the big spruce'; m.color.setRGB(...LIGHT.map(v => v / gain));
  // (lit by which way out of the tree it is, whichever side of a bough you're on)
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = nonPerturbedNormal = normalize( vNormal );').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= 1.05;'); };      // (the light from the sky comes through between the needles, so its shady side's never black)
  m.customProgramCacheKey = () => 'big spruce, lit through'; return makeWindy(m); }
const WAYS = 12, NEAR = 9;
export function stand(id, x, y, z, scene, old) { ON = null; try { const { F: { j, buf, at: o }, t } = P, n = j.n, q = new Uint16Array(buf, o + j.at.p, n * 3), v = new Int8Array(buf, o + j.at.v, n * 4), c4 = new Uint8Array(buf, o + j.at.c, n * 4), p = new Float32Array(n * 3), k = new Float32Array(n * 3), col = new Float32Array(n * 3), C = Math.cos(old.ry || 0), S = Math.sin(old.ry || 0), sw = old.sway === true || !old.sway ? {} : old.sway;
  for (let i = 0; i < n; i++) { const a = i * 3, b = i * 4, u = j.lo[0] + q[a] / 65535 * j.d[0], w = j.lo[2] + q[a + 2] / 65535 * j.d[2]; p[a] = x + u * C + w * S; p[a + 1] = y + j.lo[1] + q[a + 1] / 65535 * j.d[1]; p[a + 2] = z - u * S + w * C; k[a] = (v[b] * C + v[b + 2] * S) / 127; k[a + 1] = v[b + 1] / 127; k[a + 2] = (v[b + 2] * C - v[b] * S) / 127; for (let e = 0; e < 3; e++) { const l = c4[b + e] / 255; col[a + e] = l * l * 1.7; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(k, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf.slice(o + j.at.u, o + j.at.u + n * 4)), 2, true)); g.computeBoundingBox(); g.computeBoundingSphere(); windWeights(g, { sway: sw.by ?? 0.05, flutter: sw.leaves ?? 0.006, base: y, h: j.lo[1] + j.d[1] });
  // (which boughs, in what order, from each of twelve ways round it; then the same again for from further off, without its small ones)
  const I = new Uint16Array(buf, o + j.at.i, j.t * 3), all = [], R = []; for (const far of [0, 1]) for (let w = 0; w < WAYS; w++) { const a = w / WAYS * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), L = []; for (const e of j.pieces) { const px = e[2] * C + e[3] * S, pz = e[3] * C - e[2] * S, d = px * c + pz * s; if ((far && e[4]) || d < -0.30 * Math.max(0.12, Math.hypot(px, pz))) continue; L.push([d, e]); } L.sort((l, m) => m[0] - l[0]); const from = all.length; for (const [, [f, m]] of L) for (let i = f; i < f + m; i++) all.push(I[i]); R.push([from, all.length - from]); }
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(all), 1)); g.setDrawRange(...R[0]);
  const m = new THREE.Mesh(g, material(t, j.gain)); m.name = 'the big spruce'; m.matrixAutoUpdate = false; m.userData.windy = 'plant'; m.castShadow = true; m.customDepthMaterial = windDepth(); m.customDepthMaterial.map = t; m.customDepthMaterial.alphaTest = 0.5; m.customDepthMaterial.side = THREE.DoubleSide;
  m.onBeforeRender = (r, sc, cam) => { const e = cam.matrixWorld.elements, dx = e[12] - x, dz = e[14] - z, w = (Math.round(Math.atan2(dz, dx) / (Math.PI * 2) * WAYS) + WAYS) % WAYS; g.setDrawRange(...R[Math.hypot(dx, dz) > NEAR ? w + WAYS : w]); };
  ON = { mesh: m, old, t }; scene.add(m); m.updateMatrixWorld(true); } catch (e) { console.warn('the spruce', e); if (ON) ON.mesh.removeFromParent(); ON = null; old.back(); } return ON; }
