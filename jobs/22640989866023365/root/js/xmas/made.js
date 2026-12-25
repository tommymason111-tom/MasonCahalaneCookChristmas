// READY-MADE: the gadgets lying about the house (extras/), the tricks' things (antics_props.js) and Jimmy's trunk (hero/wardrobe.js), made beforehand by tools/gadgets/ and only read in here. Making them on
// the headset took a third of a second of work, in the middle of the game, and the suitcase wasn't there till a couple of minutes after you were. Each file is typed lists of numbers, exactly as the
// chip wants them, and pictures already packed for it (ASTC) with all their smaller copies. It's fetched when it was going to be made, never on the way in, and unpacked off to the side.
//   const M = await made('headset')     null: there isn't one, it couldn't be fetched, or what it was made from has changed since (each file says which scripts it's from, and each script knows its own
//                                       fingerprint: stamp.py's ?v=). Then whoever asked makes it itself, as it always did. (?noready, or ?nomade: never)
//   await M.shape(name)                 the very shape it would have made
//   M.picture(name)                     its picture, or null: this chip can't have it packed (a computer), so it's painted. Upside down in the file, as a picture that's been painted goes to the chip
//                                       (own: it's got words on it in the device's own letters. Those are a headset's, so a phone paints its own)
//   M.told[name]                        anything else it made with it
import * as THREE from 'three';
import { canAstc } from '../famtex.js'; import { fetch } from '../line.js'; import { unzip } from '../sharper.js'; import { step } from '../pace.js'; import { ver } from '../piccache.js';

/*<files>*/const FILES = {"headset.bin":"adb6d37693","headset.tex":"1db9e5e53a","scanner.bin":"87338dd73f","scanner.tex":"dc726c215a","stars.bin":"5758646866","suitcase.bin":"9572a9d651","suitcase.tex":"b8c1843366","tricks.bin":"9ed28b34b9","tricks.tex":"b180ebb36f","trunk.bin":"6185a3bf70","trunk.tex":"e27680f44f","wood.bin":"fad2cfc556"};/*</files>*/
const NONE = (() => { try { return /[?&](noready|nomade)/.test(location.search); } catch (e) { return false; } })(), HEADSET = /OculusBrowser|Quest/i.test(typeof navigator === 'undefined' ? '' : navigator.userAgent);
const LIST = { f32: Float32Array, u32: Uint32Array, u16: Uint16Array, i16: Int16Array, u8: Uint8Array, i8: Int8Array }, FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format };
const open = async (f) => { const r = await fetch(`./assets/made/${f}?v=${FILES[f]}`); if (!r.ok) throw new Error(f + ' ' + r.status); const buf = await unzip(await r.blob()), n = new DataView(buf).getUint32(0, true); return { ...JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; };
const good = (F) => Object.entries(F.from).every(([f, h]) => ver(f) === h);
const OWN = new Set(['scanner', 'tricks']);      // (nothing but own pictures in these: a phone's no use for the file, so it isn't fetched)
export const stats = {};      // (for the tests: which were read in, and which had to be made)
export async function made(name) {
  if (NONE || !FILES[name + '.bin']) return null;
  try { const [S, P] = await Promise.all([open(name + '.bin'), FILES[name + '.tex'] && canAstc() && (HEADSET || !OWN.has(name)) ? open(name + '.tex') : null]); stats[name] = good(S); if (!stats[name]) return null; await step(); return new Made(S, P); } catch (e) { stats[name] = false; if (/called off/.test(e && e.message)) throw e; console.warn('ready-made ' + name, e && e.message); return null; }
}
class Made {
  constructor(S, P) { this.S = S; this.P = P; this.told = S.told || {}; }
  list([k, o, n]) { const A = LIST[k], a = this.S.at + o; return new A(this.S.buf, a, n); }      // (looked at where it is, not copied out: they're all lined up)
  async shape(name) {
    const r = this.S.shapes[name], g = new THREE.BufferGeometry(); await step(); for (const [k, size, norm, ...L] of r.has) g.setAttribute(k, new THREE.BufferAttribute(this.list(L), size, norm)); if (r.ix) g.setIndex(new THREE.BufferAttribute(this.list(r.ix), 1));
    if (r.name) g.name = r.name; const [b, s] = r.round; g.boundingBox = new THREE.Box3(new THREE.Vector3(...b), new THREE.Vector3(...b.slice(3))); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...s), s[3]); return g; }
  picture(name) {
    const F = this.P, p = F && F.pictures[name]; if (!p || (p.own && !HEADSET)) return null; const L = p.levels.map(([width, height, o, n]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, n) })), t = new THREE.CompressedTexture(L, L[0].width, L[0].height, FORMAT[p.block]);
    if (p.srgb) t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false; t.magFilter = THREE.LinearFilter; t.minFilter = L.length > 1 ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = p.aniso; if (p.again) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.name = 'ready-made ' + name; t.needsUpdate = true; return t; }
}
