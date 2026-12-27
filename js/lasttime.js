// DONE ONCE, KEPT FOR NEXT TIME: sums about a shape that come out the same on every visit (where each wall is on the pictures of the light out of doors, where a door's handle is) aren't done again. What
// came of them is kept on the device (piccache.js) and found by the shape itself: every bit of every number that goes into the sums is mixed into four whole ones, a print of it. Reading a shape through
// for its print is a few thousandths of a second for the whole house. The sums were a tenth.
//   begin(), nums(a, b, ...), list(a typed list, or nothing), said()     a print: said() is it, in letters. Anything different at all, however small, is another print
//   const K = new Kept(which, version)     what was kept under that name last time, on its way. (version: ver() of everything that does the sums, so nothing from another version is ever found)
//     K.get(print)      its list of numbers (part of the one long one: copy what's wanted of it), or undefined: it isn't there, or isn't in yet. Then whoever asked does the sums, and:
//     K.set(print, a)   that's what came of it
//     K.save()          when they're all done: if a good few of them were new they're all kept, in a quiet moment and before anything else that's waiting to be, and that's the end of K. (Anything asked for after that isn't there)
// If there's nothing kept, or it's torn (it carries a print of itself) or slow to come, it's as if there never was: the sums are done as they always were
import { getData, keepData } from './piccache.js';
const P = new Int32Array(4), N = new Float64Array(64), NI = new Int32Array(N.buffer);
export const begin = () => { P[0] = 0x811c9dc5; P[1] = 0x2f0b4c47; P[2] = 0x4cf5ad43; P[3] = 0x38b34ae5; };
// (four going at once, each taking every fourth number. Turned round as well as multiplied: without, two corners' signs both changing cancelled out)
function mix(W, n) { let a = P[0], b = P[1], c = P[2], d = P[3], i = 0; for (const e = n & ~3; i < e; i += 4) { a = Math.imul(a ^ W[i], 0x9E3779B1); a = a << 13 | a >>> 19; b = Math.imul(b ^ W[i + 1], 0x85EBCA77); b = b << 13 | b >>> 19; c = Math.imul(c ^ W[i + 2], 0xC2B2AE3D); c = c << 13 | c >>> 19; d = Math.imul(d ^ W[i + 3], 0x27D4EB2F); d = d << 13 | d >>> 19; }
  for (; i < n; i++) { a = Math.imul(a ^ W[i], 0x9E3779B1); a = a << 13 | a >>> 19; b = Math.imul(b ^ a, 0x85EBCA77); b = b << 13 | b >>> 19; } P[0] = a; P[1] = b; P[2] = c; P[3] = d; }
export function nums(...v) { for (let i = 0; i < v.length; i += 64) { const k = Math.min(64, v.length - i); for (let j = 0; j < k; j++) N[j] = +v[i + j]; mix(NI, k * 2); } }
const KINDS = [Float32Array, Uint32Array, Uint16Array, Int16Array, Uint8Array, Int8Array, Int32Array, Float64Array, Uint8ClampedArray];
export function list(a) { if (!a) { nums(-1); return; } const n = a.byteLength; nums(KINDS.indexOf(a.constructor), a.length); if (a.byteOffset & 3 || n & 3) { const c = new Uint8Array(n + 3 & ~3); c.set(new Uint8Array(a.buffer, a.byteOffset, n)); mix(new Int32Array(c.buffer), c.length >> 2); } else mix(new Int32Array(a.buffer, a.byteOffset, n >> 2), n >> 2); }
export function said() { let [a, b, c, d] = P; for (let i = 0; i < 2; i++) { a = Math.imul(a ^ b >>> 15, 0x9E3779B1); b = Math.imul(b ^ c >>> 15, 0x85EBCA77); c = Math.imul(c ^ d >>> 15, 0xC2B2AE3D); d = Math.imul(d ^ a >>> 15, 0x27D4EB2F); } return [a, b, c, d].map(v => (v >>> 0).toString(36)).join('.'); }
// (kept as one long list, where each one's starts in it, and their prints)
const sumOf = (r) => { begin(); list(r.at); list(r.all); list(new TextEncoder().encode(r.prints)); return said(); };
function opened(r) { if (!r || typeof r.prints !== 'string' || !(r.at instanceof Uint32Array) || !ArrayBuffer.isView(r.all) || r.sum !== sumOf(r)) return null; const L = r.prints.split(' '), m = new Map(); if (L.length + 1 !== r.at.length) return null; L.forEach((p, i) => m.set(p, r.all.subarray(r.at[i], r.at[i + 1]))); return m; }
export class Kept {
  constructor(which, version) { this.group = 'fin|' + which; this.key = this.group + '|' + version; this.old = null; this.now = new Map(); this.over = false; this.used = this.made = 0; this.in = getData(this.key).then(r => { this.old = opened(r); }).catch(() => {}); }
  get(p) { const v = !this.over && this.old && this.old.get(p); if (!v) return undefined; this.used++; this.now.set(p, v); return v; }
  set(p, v) { if (this.over) return; if (!this.now.has(p)) this.made++; this.now.set(p, v); }
  // (only a few new ones: a dozen or two shapes come out a bit different every time, by chance, so they'd never be wanted again, and the whole lot was put away afresh after every visit for them. Left as it is.)
  // (what wasn't wanted this time is kept as well, up to half as much again: another game in the same house has a few shapes of its own)
  async save() { if (this.over) return false; this.over = true; await this.in; const { old, now, made, used } = this; this.old = this.now = null; if (!made || !now.size || (old && (made * 4 < used || [...now.keys()].every(p => old.has(p))))) return false; let n = 0; for (const v of now.values()) n += v.length; const most = n * 1.5; if (old) for (const [p, v] of old) if (!now.has(p) && n + v.length < most) { now.set(p, v); n += v.length; }
    const kind = [...now.values()][0].constructor, r = { prints: [...now.keys()].join(' '), at: new Uint32Array(now.size + 1), all: new kind(n) }; let i = 0, at = 0; for (const v of now.values()) { r.all.set(v, at); at += v.length; r.at[++i] = at; } r.sum = sumOf(r); keepData(this.key, this.group, r, true); return true; }
}
