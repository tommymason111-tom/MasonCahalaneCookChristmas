// WHAT'S IN A POLISHED FLOOR. Everything that takes a polish (floorboards, tiles, worktops, a kettle, a glass, tin) used to show a made-up room: a pale ceiling and a couple of soft windows, the same
// wherever you were. Now it's the room it's really in: one small picture of everything round each room, taken beforehand in the game (tools/surfaces/roundshot.js), and each dot looks along its own
// reflected ray, out to that room's walls and back to where the picture was taken from, so the window's in the floor where the window is, and moves as you do. No second drawing of anything.
//   start(place) / load(place) / forget()      fetched, unpacked (called with the floors' own pictures, surfaces.js)
//   tick(head, dt, in)   which room you're in (in: you're indoors): that's the one shown. Going into another it fades to the made-up room and back up as the new one, over a few steps
//   U, SEE               what a shader needs. rrIn(p): how much of the real room there is to show here; rrSee(p, r, blur): what's along r from p. As bright as 1 all told, so times how lit it is there
//   outside(p)           which of the pictures is the out-of-doors one nearest p (xmas/ice.js)
import * as THREE from 'three';
import ROUND from './roundpacks.js'; import PACKS from './surfpacks.js'; import { MOOD } from './lightout.js'; import { once } from './spare.js'; import { fetch } from './line.js';      // (each in its turn)
const V4 = THREE.Vector4, blank = () => { const t = new THREE.DataArrayTexture(new Uint8Array([90, 90, 90, 255]), 1, 1, 1); t.userData.keep = true; t.needsUpdate = true; return t; };
export const U = { rrT: { value: blank() }, rrA: { value: new V4(0, 0, 0, 0) }, rrB: { value: new V4(1, 1, 1, 0) }, rrC: { value: new V4(0, 0, 0, 0) } };      // (A: the room's near corner, and its layer. B: its far one, and how much. C: where it was taken from, and, if it's out of doors, how light it is out there)
// (the picture's an octahedron opened out: up is the middle, down the four corners. Kept as the root of an eighth, so a window's still bright)
export const LOOK = `uniform sampler2DArray rrT;
  vec3 rrAlong( vec3 p, vec3 r, float blur, vec4 A, vec3 B, vec3 C ) { vec3 g = mix( r, vec3( 1e-4 ), lessThan( abs( r ), vec3( 1e-4 ) ) ), t = max( ( A.xyz - p ) / g, ( B - p ) / g ), d = p + r * max( min( t.x, min( t.y, t.z ) ), 0.0 ) - C; d /= abs( d.x ) + abs( d.y ) + abs( d.z );
    vec2 s = d.y < 0.0 ? ( 1.0 - abs( d.zx ) ) * vec2( d.x < 0.0 ? -1.0 : 1.0, d.z < 0.0 ? -1.0 : 1.0 ) : d.xz; vec3 c = textureLod( rrT, vec3( s * 0.5 + 0.5, A.w ), blur ).rgb; return c * c * 8.0; }`;
export const SEE = LOOK + `
  uniform vec4 rrA, rrB, rrC;
  float rrIn( vec3 p ) { if ( rrB.w <= 0.0 ) return 0.0; vec3 q = min( p - rrA.xyz, rrB.xyz - p ); return rrB.w * saturate( min( q.x, min( q.y, q.z ) ) * 4.0 + 1.0 ); }
  vec3 rrSee( vec3 p, vec3 r, float blur ) { return rrAlong( p, r, blur, rrA, rrB.xyz, rrC.xyz ); }
  #define rrAt() ( ( - vViewPosition - viewMatrix[ 3 ].xyz ) * mat3( viewMatrix ) )`;
export const give = (sh) => Object.assign(sh.uniforms, U);

let F = null, at = null, amount = 0, want = null;      // F: { place, in, rooms }
const OFF = (() => { try { return new URLSearchParams(location.search).get('round') === 'off'; } catch (e) { return false; } })();      // (?round=off: the made-up room, to compare)
const room = ([name, lo, hi, c, lit], i) => ({ name, lo, hi, c, i, lit, out: /garden$|road/.test(name) });
function wear(all, n) { const t = F.tex = new THREE.DataArrayTexture(all, n, n, F.rooms.length); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.userData.keep = true; t.needsUpdate = true; U.rrT.value = t; }
export function put(place, rooms, all, n) { forget(); F = { place, rooms: rooms.map(room), tex: null }; wear(all, n); }      // (freshly taken ones, to look at before they're packed)
export function start(place) { const P = ROUND[place]; if (OFF || !P || (F && F.place === place)) return; forget(); const f = F = { place, rooms: P.rooms.map(room), tex: null };
  f.in = read(place).then(({ all, n }) => { if (F === f) wear(all, n); }).catch(e => { if (F === f) F = null; console.warn('round', e); }); }
// (another house's, read and no more: spare.js)
export const ready = async (place) => { if (!OFF && ROUND[place]) await read(place); };
const read = (place) => once('round ' + place, async () => { const P = ROUND[place], r = await fetch(`./assets/surfaces/round_${place}.webp?v=${PACKS[`round_${place}.webp`] || P.v}`); if (!r.ok) throw new Error('round ' + r.status); const b = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), n = P.size, k = b.width / n, c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); b.close();
    const all = new Uint8Array(n * n * 4 * P.rooms.length); P.rooms.forEach((q, i) => all.set(g.getImageData(i % k * n, Math.floor(i / k) * n, n, n).data, i * n * n * 4)); return { all, n }; });
export async function load(place) { start(place); if (F) await F.in; }
export function forget() { if (F && F.tex) { F.tex.dispose(); U.rrT.value = blank(); } F = at = want = null; amount = 0; U.rrB.value.w = 0; }
const into = (q, p, m) => p.x > q.lo[0] - m && p.x < q.hi[0] + m && p.z > q.lo[2] - m && p.z < q.hi[2] + m && p.y < q.hi[1] + 1;
export function tick(p, dt, indoors) { if (!F || !F.tex) return; const io = !indoors; if (!at || at.out !== io || !into(at, p, io ? -0.4 : 0.12)) { let b = null, s = 1e9; for (const q of F.rooms) if (q.out === io && into(q, p, 0)) {      // (the out-of-doors ones reach right over the house, so it has to be asked: indoors it's only ever a room, or the made-up one)
      const a = (q.hi[0] - q.lo[0]) * (q.hi[2] - q.lo[2]); if (a < s) { s = a; b = q; } } want = b; } else want = at;
  if (want !== at) { amount = at ? Math.max(0, amount - dt * 5) : 0; if (!amount) { at = want; if (at) { U.rrA.value.set(...at.lo, at.i); U.rrB.value.set(...at.hi, 0); U.rrC.value.set(...at.c, 0); } } } else if (at && amount < 1) amount = Math.min(1, amount + dt * 4); U.rrB.value.w = at ? amount : 0; U.rrC.value.w = at && at.out ? amount * at.lit * (MOOD.r * 0.3 + MOOD.g * 0.5 + MOOD.b * 0.2) : 0; }
export const outside = (p) => { let b = null, s = 1e9; if (F) for (const q of F.rooms) if (q.out) { const d = Math.max(0, q.lo[0] - p.x, p.x - q.hi[0]) + Math.max(0, q.lo[2] - p.z, p.z - q.hi[2]); if (d < s) { s = d; b = q; } } return b; };
export const showing = () => (at ? at.name : 'nothing');      // (for looking into: which one's in the floor)
