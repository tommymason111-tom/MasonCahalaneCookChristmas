// EVERYTHING GREEN ROUND THE HOUSES (tools/greens/): hedges, bushes, palms, pots, flowers, garlands and house plants, made of pictures of their own leaves: every leaf's a leaf, with its rib and
// its veins, on shoots that stick out of the plant every way, over a dark middle you can't see through. (The Christmas trees are the same idea: firs.js. Which plants a house has, and where: greens_sandybay.js)
//   - all of a house's plants are one draw. The leaves you only see from close by (all down a hedge, the grass along a wall, what's blown into the corners) are in it too: what's in front of
//     you is picked out as you walk about and turn, and the ones for close to each grow out of the hedge as you come up to it, so nothing pops
//   - they're lit a corner at a time: the sun (and whether anything's in its way there), the sky, how deep in the plant it is, and the sun coming through a leaf from behind
//   - they move in the wind (wind.js) and bend out of your way (firs.js LEAN); neither from far off
//
//   start(place) / load(place)     fetch the pictures; the shapes are made here, as the house is built
//   takes(id)                      is this thing (js/things.js) one that's grown here instead? stand.js asks
//   plant(room, scene, list, gone, back)  all of a house's, once it's built (list: the things that were stood there. stand.js: gone(mesh, from, n, stays) hides some of a mesh's triangles, back() puts everything back)
//   pictures(), sharpen(renderer), forget()       as in firs.js
import * as THREE from 'three';
import { canAstc } from './famtex.js';
import { antialias, PHONE } from './quality.js';
import PACKS from './thingpacks.js';
import AT from './greenpage.js';
import { fetch } from './line.js';      // (each in its turn)
import { sharper, unzip } from './sharper.js';
import { WIND, BLOWN } from './wind.js';
import { careful } from './xmas/blackbox.js';
import { step } from './pace.js';
import { Lawn } from './blades.js';
import { LEAN, HEAD, roomLight, roomUniforms, lampsOf, lampsAt } from './firs.js';

const BASE = './assets/things/', at = (f) => BASE + f + (PACKS[f] ? '?v=' + PACKS[f] : ''), FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format };
const HOUSES = { sandybay: () => import('./greens_sandybay.js') };
const get = async (f) => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(at(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } } throw err; };
const open = async (blob) => { const buf = await unzip(blob), n = new DataView(buf).getUint32(0, true); return { j: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; }, levels = (F) => F.j.levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) }));
const setUp = (t) => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.userData.keep = true; t.needsUpdate = true; return t; };
let P = null, ON = null, HOUSE = null;      // (the pictures; what's planted; the house's own list of plants)
export function start(place) { if (!HOUSES[place] || P) return; const me = P = { t: null }; me.in = (async () => { if (canAstc()) { const F = await open(await get('greens.lo.tex')), lv = me.lo = levels(F); me.block = F.j.block; me.t = setUp(new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[me.block])); if (!careful()) { me.hi = PHONE ? 'later' : get('greens.hi.tex'); if (!PHONE) me.hi.catch(() => {}); } }
  else me.t = setUp(new THREE.Texture(await createImageBitmap(await get('greens.webp'), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))); me.ok = true; })(); me.in.catch(e => { console.warn('the plants', e); if (P === me) P = null; }); }
export const load = async (place) => { ON = HOUSE = null; if (!HOUSES[place]) return; start(place); try { HOUSE = await HOUSES[place](); } catch (e) { console.warn('the plants', e); } };
export const takes = (id) => !!(P && HOUSE && HOUSE.TAKES && id in HOUSE.TAKES), keeps = (id) => HOUSE.TAKES[id];
// (a thing's own shape with only what's kept of it: the pot a plant's in)
export const kept = (g, id) => { const stays = keeps(id), I = g.index.array, p = g.attributes.position, out = []; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]]; if (stays((p.getX(a) + p.getX(b) + p.getX(c)) / 3, (p.getY(a) + p.getY(b) + p.getY(c)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3, t / 3, g)) out.push(a, b, c); } if (!out.length) return null; const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(out); n.boundingBox = g.boundingBox; n.boundingSphere = g.boundingSphere; Object.assign(n.userData, g.userData); return n; };
export const pictures = async () => { const me = P, on = ON; if (!on) return; if (me) await me.in.catch(() => {}); if (me && me.ok) { for (const m of on.mats) m.uniforms.map.value = me.t; on.mat.map = me.t; on.mat.needsUpdate = true; on.all.geometry.userData.as = on.all.geometry.id + 0.5; } else { on.back(); ON = null; } };
export function forget() { if (P && P.t) P.t.dispose(); if (ON) for (const m of ON.mats) m.dispose(); P = ON = null; }
export async function sharpen(renderer, { pace = null } = {}) { const me = P; if (!me || !me.ok || !me.hi || !ON) return; const hi = me.hi; me.hi = null; try { const F = await open(await (hi === 'later' ? get('greens.hi.tex') : hi)); if (P !== me) return; if (pace) await pace(); await sharper(renderer, me.t, levels(F), me.lo, { block: me.block, pace, alive: () => P === me }); me.lo = null; } catch (e) { console.warn('the plants', e); } }
export const here = () => ON;

// ---------------------------------------------------------------- what they're drawn with
// (aN: which way it faces; w: 1 something you can't see through; -1 petals, which take the colour of the clump they're in: the park's flowers. aO: from the middle of its spray to this corner, so it can grow and shrink; w: 1 not drawn from behind. aC: its own colour (twice over), and how much of the sky it's
//  open to. aW: how far it sways, how much it shivers, how much it bends out of your way, how far off it's gone (in sixteenths of sixteen metres; 0: never). uSh, uShM: the sun's own shadow picture)
export const SUNLIT = `uniform vec3 uSun, uTo, uHi, uLo; uniform sampler2D uSh; uniform mat4 uShM; uniform float uShOn;
const vec4 UNP = vec4( 0.99609375, 0.0038909912109375, 0.000015199184417724609, 0.00000005937181413173675 );
float inSun( vec3 p ) { if ( uShOn < 0.5 ) return 1.0; vec4 c = uShM * vec4( p, 1.0 ); vec3 s = c.xyz / c.w; if ( any( greaterThan( abs( s.xy - 0.5 ), vec2( 0.49 ) ) ) ) return 1.0; float l = 0.0, e = 0.0011; for ( int i = 0; i < 4; i ++ ) { vec2 o = vec2( i < 2 ? - e : e, i == 1 || i == 3 ? e : - e ); l += step( s.z - 0.0012, dot( textureLod( uSh, s.xy + o, 0.0 ), UNP ) ); } return l * 0.25; }`;
const VERT = (light, indoors) => `attribute vec4 aN, aO, aC, aW; uniform vec4 uH; uniform float uXmFar; varying vec2 vUv; varying vec3 vC, vS; flat varying float vK;
${BLOWN}
${LEAN}
${light}
void main() { vec3 o = aO.xyz * 0.5, c, n;
  #ifdef USE_INSTANCING
    c = ( instanceMatrix * vec4( position - o, 1.0 ) ).xyz; o = mat3( instanceMatrix ) * o; n = normalize( mat3( instanceMatrix ) * aN.xyz );
  #else
    c = ( modelMatrix * vec4( position - o, 1.0 ) ).xyz; o = mat3( modelMatrix ) * o; n = normalize( mat3( modelMatrix ) * aN.xyz );
  #endif
  vec3 to = uH.xyz - c; float d = length( to ), k = 1.0, R = aW.w * 16.0; vUv = uv; vK = aN.w;
  vec3 tint = aC.rgb * 2.0;
  #ifdef USE_INSTANCING_COLOR
    if ( aN.w < - 0.5 ) tint *= instanceColor;
  #endif
  if ( R > 0.0 ) k = smoothstep( R, R * 0.7, d ); if ( aO.w > 0.5 && dot( n, to ) < - 0.22 * d ) k = 0.0;
  if ( k <= 0.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  vec3 p = c + o * k - n * ( 1.0 - k ) * 0.06; lit( p, n, normalize( uH.xyz - p ), tint, aC.a, vC, vS );
  float still = smoothstep( 34.0, 20.0, d ); if ( still > 0.0 ) p += still * ${indoors ? 'uXmDr * ' : ''}xmWind( p, aW.xy * vec2( 0.10, 0.02 ) ) + aW.z * lean( p, uH );
  gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }`;
const OUT = SUNLIT + `
void lit( vec3 p, vec3 n, vec3 v, vec3 tint, float open, out vec3 c, out vec3 s ) { float sun = inSun( p + uTo * 0.16 + n * 0.05 ), l = dot( n, uTo ), thru = max( 0.0, - dot( v, uTo ) ); vec3 S = uSun * sun * open;
  c = tint * ( mix( uLo, uHi, 0.5 + 0.5 * n.y ) * open * open + S * ( max( 0.0, 0.12 + 0.88 * l ) + thru * thru * vec3( 0.55, 0.62, 0.12 ) ) );
  float h = max( 0.0, dot( normalize( uTo + v ), n ) ); s = uHi * 0.10 * open + S * 0.16 * h * h * h * h; }`;
// (indoors: the house's own lamps, as the Christmas trees are lit: firs.js. And they only stir when a door's open)
const INDOORS = `
void lit( vec3 p, vec3 n, vec3 v, vec3 tint, float open, out vec3 c, out vec3 s ) { if ( dot( n, v ) < 0.0 ) n = normalize( n - 1.4 * dot( n, v ) * v ); vec3 e = light( p, n ) * open; c = tint * e; s = e * 0.06; }`;
const FRAG = (soft) => `uniform sampler2D map; varying vec2 vUv; varying vec3 vC, vS; flat varying float vK;
void main() { vec4 q = texture2D( map, vUv ); float a = 1.0;
  if ( vK < 0.5 ) { vec2 z = vUv * vec2( textureSize( map, 0 ) ); float m = max( length( dFdx( z ) ), length( dFdy( z ) ) ); a = ( q.a - 0.5 ) * clamp( 1.2 / m, 1.0, 8.0 ) + 0.5; if ( a < ${soft ? '0.06' : '0.5'} ) discard; }
  gl_FragColor = vec4( q.rgb * vC + vS * q.g * q.g, a );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const uniforms = (more) => ({ map: { value: P.t }, uH: HEAD, uXmT: WIND.time, uXmD: WIND.dir, uXmS: WIND.strength, uXmDr: WIND.draught, uXmN: WIND.nudge, ...more });
export function material(name, light, more, vert = VERT(light, light.includes('uQ[')), frag = FRAG) { const soft = antialias(); return new THREE.ShaderMaterial({ name, side: THREE.DoubleSide, alphaToCoverage: soft, vertexShader: vert, fragmentShader: frag(soft), uniforms: uniforms(more) }); }

// ---------------------------------------------------------------- growing them
let nm, seed = 1; export const reseed = (n) => { seed = (Math.abs(Math.round(n)) % 2147483646) + 1; }, rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, U = (a, b) => a + (b - a) * rnd();
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), clamp = THREE.MathUtils.clamp; export { V };
const linear = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export class Bed {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.w = []; this.o = []; this.i = []; this.pieces = []; }
  corner(p, n, u, v, tint, open, sway, off, solid) { const o = off || [0, 0, 0, 0]; this.p.push(p.x, p.y, p.z); this.n.push(clamp(n.x, -1, 1) * 127, clamp(n.y, -1, 1) * 127, clamp(n.z, -1, 1) * 127, solid === 2 ? -127 : solid ? 127 : 0); this.u.push(u * 65535, v * 65535); this.c.push(...tint.map(t => clamp(t * 127.5, 0, 255)), clamp(open, 0, 1) * 255); this.w.push(...sway.map(s => clamp(s, 0, 1) * 255)); this.o.push(clamp(o[0] * 2, -1, 1) * 127, clamp(o[1] * 2, -1, 1) * 127, clamp(o[2] * 2, -1, 1) * 127, o[3] ? 127 : 0); return this.p.length / 3 - 1; }
  piece(from, at, how, f) { this.pieces.push([from, this.i.length - from, at.x, at.y, at.z, (how && how.gone) || 1e3, how && f && !how.back ? f : null]); }
  // (how: { tint, open, sway: [sways, shivers, bends], gone: how far off it's gone, back: drawn from behind too, out: which way's out of the plant })
  _(how, name) { const g = 1 / AT[name].g, t = how.tint || [1, 1, 1]; return { t: t.map(v => v * g), s: [how.sway?.[0] ?? 0.1, how.sway?.[1] ?? 0.3, how.sway?.[2] ?? 0.5, (how.gone || 0) / 16], open: how.open ?? 1, one: how.back ? 0 : 1 }; }
  // a spray seen from its tip: flat out round m, facing f, turned by spin, its middle standing out
  tuft(name, m, f, spin, k, how = {}) { const A = AT[name], [x0, x1, y0, y1] = A.m, [rx, ry, rw, rh] = A.r, h = this._(how, name), from = this.i.length, s = Math.abs(f.y) > 0.95 ? V(1, 0, 0) : V(0, 1, 0).cross(f).normalize(), t = V().crossVectors(f, s), C = Math.cos(spin), S = Math.sin(spin), a = s.clone().multiplyScalar(C).addScaledVector(t, S), b = t.multiplyScalar(C).addScaledVector(s, -S), out = how.out ? f.clone().lerp(how.out, 0.55).normalize() : f, [cx, cy] = A.c, puff = (how.puff ?? 0.035) * k;
    const put = (x, y, lift, open) => { const d = a.clone().multiplyScalar((x - cx) * k).addScaledVector(b, (y - cy) * k).addScaledVector(f, lift); return this.corner(d.clone().add(m), out, rx + (x - x0) / (x1 - x0) * rw, ry + (y1 - y) / (y1 - y0) * rh, h.t, open, h.s, [d.x, d.y, d.z, h.one], how.dyed && 2); };
    const c = how.flat ? -1 : put(cx, cy, puff, h.open), e = A.h.map(([x, y]) => put(x, y, how.flat ? 0 : -puff * 0.5, h.open * (how.flat ? 1 : 0.86))); if (how.flat) for (let i = 1; i < 5; i++) this.i.push(e[0], e[i], e[i + 1]); else for (let i = 0; i < 6; i++) this.i.push(c, e[i], e[(i + 1) % 6]); this.piece(from, m, how, out); }
  // one on its stalk: from m, along d, facing f; droop: how much it hangs over by its tip. rows: how many of the four lines across it are kept
  sprig(name, m, d, f, k, how = {}) { const A = AT[name], [x0, x1, y0, y1] = A.m, [rx, ry, rw, rh] = A.r, h = this._(how, name), from = this.i.length, s = V().crossVectors(d, f).normalize(), nn = V().crossVectors(s, d).normalize(), out = how.out ? nn.clone().lerp(how.out, 0.55).normalize() : nn, E = A.e, L = Math.max(Math.abs(E[0][0]), Math.abs(E[3][0])) || 1, dn = how.droop ?? 0.12, rows = how.rows === 2 ? [[E[0][0], Math.min(E[0][1], E[1][1]), Math.max(E[0][2], E[1][2])], [E[2][0], Math.min(E[1][1], E[2][1]), Math.max(E[1][2], E[2][2])], E[3]] : E, down = E[0][0] < -0.05 ? -1 : 1; let last = null;
    const mid = V().copy(d).multiplyScalar((E[0][0] + E[3][0]) / 2 * k * down); for (const [y, a, b] of rows) { const v = y * down, q = v / L, now = []; for (const x of [a, b]) { const r = d.clone().multiplyScalar(v * k).addScaledVector(s, x * k); r.y -= dn * q * q * L * k; if (how.fold) r.addScaledVector(nn, Math.abs(x) * how.fold * k); const w = r.clone().sub(mid); now.push(this.corner(r.add(m), out, rx + (x - x0) / (x1 - x0) * rw, ry + (y1 - y) / (y1 - y0) * rh, h.t, h.open * (how.foot === undefined ? 1 : how.foot + (1 - how.foot) * Math.min(1, q * 1.6)), h.s.map((g, i) => i < 3 ? g * (0.35 + 0.65 * q) : g), [w.x, w.y, w.z, h.one], how.dyed && 2)); } if (last) this.i.push(last[0], last[1], now[1], last[0], now[1], now[0]); last = now; } this.piece(from, m, how, out); }
  // whichever it is, pointing about the way f does
  put(name, m, f, k, how = {}) { if (AT[name].h) return this.tuft(name, m, f, U(0, 6.28), k, how); const d = f.clone().multiplyScalar(0.75).add(V(U(-0.55, 0.55), U(0.1, 0.9), U(-0.55, 0.55))).normalize(); this.sprig(name, m.clone().addScaledVector(d, -0.09 * k), d, f.clone().addScaledVector(d, -f.dot(d)).add(V(0, 0.35, 0)).normalize(), k, { rows: 2, out: f, ...how }); }
  // a long blade (a palm's): from m, setting off along d and arching over. n: how many bits long
  strap(name, m, d, L, W, arch, n, how = {}) { const A = AT[name], [rx, ry, rw, rh] = A.r, h = this._(how, name), from = this.i.length, p = m.clone(), e = d.clone().normalize(), s = V().crossVectors(e, UP).normalize(); let last = null; for (let i = 0; i <= n; i++) { const v = i / n, w = W * 0.5 * (v < 0.12 ? 0.72 + v * 2.3 : 1 - ((v - 0.12) / 0.88) ** 2.2 * 0.93), nn = V().crossVectors(s, e).normalize(), now = [-1, 1].map(x => this.corner(p.clone().addScaledVector(s, x * w).addScaledVector(nn, 0.10 * w), nn.clone().addScaledVector(s, x * 0.35).lerp(how.out || nn, 0.25).normalize(), rx + rw * (0.5 + x * (w / W) * 0.94), ry + rh * (1 - v * 0.995), h.t, h.open * (0.45 + 0.55 * Math.min(1, v * 2.2)), h.s.map((g, j) => j < 3 ? g * (0.15 + 0.85 * v * v) : g), null, true)); if (last) this.i.push(last[0], last[1], now[1], last[0], now[1], now[0]); last = now; p.addScaledVector(e, L / n); e.y -= arch / n; e.normalize(); } this.piece(from, m); }
  // the leaves behind the leaves: a sheet of them, na x nb pieces, from where(a, b) -> [place, way out, how open]
  sheet(name, na, nb, where, how = {}) { const [rx, ry, rw, rh] = AT[name].r, h = this._(how, name), N = how.solid === false ? false : true; for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const e = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => { const [p, n, o] = where(i + x, j + y); return this.corner(p, n, rx + rw * (how.half ? (x + (i & 1)) / 2 : x), ry + rh * (1 - (how.half ? (y + (j & 1)) / 2 : y)), h.t.map(v => v * (0.92 + 0.16 * Math.abs(Math.sin(i * 1.7 + x * 1.7 + (j + y) * 2.3)))), o, h.s, null, N); }); const f = this.i.length; this.i.push(e[0], e[1], e[2], e[0], e[2], e[3]); const [p, n] = where(i + 0.5, j + 0.5); this.piece(f, p, N ? { gone: how.gone } : how, n); } }
  geometry() { const g = new THREE.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(this.u), 2, true)); for (const [k, a, K] of [['aN', this.n, Int8Array], ['aO', this.o, Int8Array], ['aC', this.c, Uint8Array], ['aW', this.w, Uint8Array]]) g.setAttribute(k, new THREE.BufferAttribute(new K(a), 4, true)); g.setIndex(new THREE.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)(this.i), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
}
export const shade = (t = [1, 1, 1], a = 0.16, warm = 0.08) => { const v = U(1 - a, 1 + a), g = U(-warm, warm); return [t[0] * v * (1 + g), t[1] * v, t[2] * v * (1 - g)]; }, tint = linear;

// A CLIPPED HEDGE, x0..z1 and h high. K: { wall, size: how big its sheet of leaves is, tufts, side, tint, k, gap }. A few along its top edges are always there (S); all the rest are for close to (N)
export function hedge(S, N, [x0, x1, z0, z1, h, base = 0], K, clear = () => true) { reseed(x0 * 131 + z0 * 71 + 7); const dip = 0.045, X0 = x0 + dip, X1 = x1 - dip, Z0 = z0 + dip, Z1 = z1 - dip, H = h - dip, wob = (a, b, c) => 0.016 * (Math.sin(a * 5.1 + c) + Math.sin(b * 6.3 + a * 2.7 + c * 2)), sway = [0.16, 0.25, 0.6];
  const faces = [[1, 0, X0, X1, Z1], [-1, 0, X0, X1, Z0], [1, 1, Z0, Z1, X1], [-1, 1, Z0, Z1, X0]].filter(([sg, ax, a, b, at]) => clear(ax ? at + sg * 0.12 : (a + b) / 2, ax ? (a + b) / 2 : at + sg * 0.12));
  for (const [sg, ax, a, b, at] of faces) { const n = Math.max(1, Math.round((b - a) / K.size)), m = Math.max(1, Math.round((H - base) / K.size)); S.sheet(K.wall, n, m, (i, j) => { const u = a + (b - a) * i / n, y = base + (H - base) * j / m, o = i > 0 && i < n ? wob(u, y, at) : 0; return [ax ? V(at + sg * o, y, u) : V(u, y, at + sg * o), ax ? V(sg, j === m ? 0.7 : 0.12, 0).normalize() : V(0, j === m ? 0.7 : 0.12, sg).normalize(), 0.42 + 0.50 * Math.min(1, (y - base) / 0.6)]; }, { tint: (K.tint || [1, 1, 1]).map(v => v * (K.lift || 1)), sway: [0, 0, 0] });
    // (all down it)
    const g = K.gap; for (let y = base + g * 0.45, r = 0; y < h - 0.03; y += g * 0.86, r++) for (let u = a + g * (r % 2 ? 0.25 : 0.7); u < b; u += g) { const p = u + U(-0.4, 0.4) * g, q = y + U(-0.35, 0.35) * g, o = U(-0.015, 0.045), out = ax ? V(sg, 0.10, 0) : V(0, 0.10, sg), f = (ax ? V(sg, U(-0.1, 0.7), U(-0.5, 0.5)) : V(U(-0.5, 0.5), U(-0.1, 0.7), sg)).normalize(); N.put((nm = K.tufts[rnd() * K.tufts.length | 0]), ax ? V(at + sg * (dip + o), q, p) : V(p, q, at + sg * (dip + o)), f, K.k * (K.of?.[nm] || 1) * U(0.82, 1.18), { tint: shade(K.tint), out, open: (0.62 + 0.38 * Math.min(1, (q - base) / 0.5)) * U(0.86, 1), sway: [sway[0] * q / 1.6, sway[1], sway[2]], gone: U(4.2, 7.5) }); }
    // (its top edge, against the sky)
    for (let u = a + 0.1; u < b; u += K.edge * U(0.75, 1.25)) { const f = (ax ? V(sg * 0.7, 1, U(-0.5, 0.5)) : V(U(-0.5, 0.5), 1, sg * 0.7)).normalize(); S.put((nm = K.tufts[rnd() * K.tufts.length | 0]), ax ? V(at + sg * U(-0.05, 0.03), h - U(0.02, 0.05), u) : V(u, h - U(0.02, 0.05), at + sg * U(-0.05, 0.03)), f, K.k * (K.of?.[nm] || 1) * U(0.8, 1.15), { tint: shade(K.tint), open: 1, sway, back: true }); } }
  const n = Math.max(1, Math.round((x1 - x0) / K.size)), m = Math.max(1, Math.round((z1 - z0) / K.size)); S.sheet(K.wall, n, m, (i, j) => [V(X0 + (X1 - X0) * i / n, H + (i > 0 && i < n ? wob(i, j, 3) : 0), Z1 - (Z1 - Z0) * j / m), V(0, 1, 0), 0.95], { tint: K.tint, sway: [0, 0, 0] });
  const L = Math.max(x1 - x0, z1 - z0), W = Math.min(x1 - x0, z1 - z0), along = x1 - x0 > z1 - z0; for (let u = 0.15; u < L; u += K.gap * U(0.8, 1.2)) for (let w = K.gap * 0.6; w < W - 0.05; w += K.gap) { const p = V(along ? x0 + u : x0 + w + U(-0.06, 0.06), h - U(0, 0.05), along ? z0 + w + U(-0.06, 0.06) : z0 + u); N.put((nm = K.tufts[rnd() * K.tufts.length | 0]), p, V(U(-0.45, 0.45), 1, U(-0.45, 0.45)).normalize(), K.k * U(0.85, 1.2), { tint: shade(K.tint), open: U(0.9, 1), sway, back: true, gone: U(5, 8.5) }); }
  // (a sprig here and there that's grown since it was clipped)
  if (K.side) for (let u = U(0.2, 0.9); u < L; u += U(0.5, 1.5)) { const w = U(0.12, W - 0.12), d = V(U(-0.4, 0.4), 1, U(-0.4, 0.4)).normalize(), p = V(along ? x0 + u : x0 + w, h - 0.09, along ? z0 + w : z0 + u); N.sprig(K.side, p, d, V(U(-1, 1), 0.1, U(-1, 1)).normalize(), K.k * U(0.7, 1), { tint: shade(K.tint), rows: 2, sway: [0.3, 0.5, 0.8], back: true, gone: U(8, 13) }); } }

// A BUSH: an egg r across and h high standing on y: thick with leaves in the middle, n tufts all over it, and s stalks sticking out all round (those are what you see of its edge). K: { wall, half, tufts, side, tint, k, core, low, up,
// clip: how flat its stalks lie (a clipped ball) }
export function bush(S, x, y, z, r, h, K, n, s = 0) { reseed(x * 173 + z * 59 + 11); const cy = y + h * (K.up ?? 0.5), ry = h * 0.5, na = K.na || 8, nb = K.nb || 5, dn = K.low ?? -0.75, clip = K.clip || 0; const on = (a, b, k) => { const c = Math.cos(b), q = k * (1 + (1 - clip) * (0.07 * Math.sin(a * 3 + x) * c + 0.06 * Math.sin(a * 2 + b * 4 + z))); return V(x + Math.cos(a) * c * r * q, Math.max(y + 0.01, cy + Math.sin(b) * ry * q), z + Math.sin(a) * c * r * q); }, way = (a, b) => V(Math.cos(a) * Math.cos(b) / r, Math.sin(b) / ry, Math.sin(a) * Math.cos(b) / r).normalize();
  if (K.wall) S.sheet(K.wall, na, nb, (i, j) => { const a = -(i % na) / na * 6.2832, b = Math.asin(clamp(dn + (1 - dn) * j / nb, -1, 1)); return [on(a, b, K.core ?? 0.80), way(a, b), 0.42 + 0.45 * j / nb]; }, { tint: K.tint, sway: [0.10, 0, 0.35], half: K.half });
  for (let i = 0; i < n; i++) { const b = Math.asin(clamp(dn + (1 - dn) * (i + 0.5) / n, -1, 1)), a = i * 2.39996 + U(-0.2, 0.2), w = way(a, b), f = w.clone().add(V(U(-0.5, 0.5), U(-0.1, 0.6), U(-0.5, 0.5)).multiplyScalar(1 - clip * 0.6)).normalize(), up = (Math.sin(b) + 1) / 2; S.tuft((nm = K.tufts[rnd() * K.tufts.length | 0]), on(a, b, U(0.84, 0.97)), f, U(0, 6.28), K.k * U(0.82, 1.18), { tint: shade(K.tint, 0.2), out: w, open: (0.55 + 0.45 * up) * U(0.85, 1), sway: [0.10 + 0.25 * up, 0.35, 0.8], puff: 0.04 * (1 - clip * 0.5) }); }
  for (let i = 0; i < s; i++) { const b = Math.asin(clamp(dn + (0.98 - dn) * (i + 0.5) / s, -1, 1)), a = i * 2.39996 + 1 + U(-0.2, 0.2), w = way(a, b), l = (AT[K.side].m[3] - AT[K.side].m[2]) * K.k, d = w.clone().add(V(U(-0.4, 0.4), 0.45 + 0.8 * clip, U(-0.4, 0.4))).normalize(), up = (Math.sin(b) + 1) / 2, spin = U(-1, 1); S.sprig(K.side, on(a, b, 1.02).addScaledVector(d, -l * (K.stick ?? 0.72)), d, V(-Math.sin(a), spin, Math.cos(a)).lerp(w, 0.45).normalize(), K.k * U(0.8, 1.15), { tint: shade(K.tint, 0.2), out: w, rows: 2, open: (0.6 + 0.4 * up) * U(0.88, 1), sway: [0.2 + 0.25 * up, 0.5, 1], back: true }); } }
// A TRUNK of bark from a to b, ra to rb thick
export function trunk(S, a, b, ra, rb, tint, how = {}) { const L = a.distanceTo(b), n = Math.max(1, Math.round(L / 0.36)), m = how.round || 7, d = b.clone().sub(a).normalize(), s = V(1, 0, 0).addScaledVector(d, -d.x).normalize(), t = V().crossVectors(d, s); S.sheet('ba0', m, n, (i, j) => { const q = -(i % m) / m * 6.2832, w = s.clone().multiplyScalar(Math.cos(q)).addScaledVector(t, Math.sin(q)), k = j / n; return [a.clone().lerp(b, k).addScaledVector(w, (ra + (rb - ra) * k) * (1 + 0.04 * Math.sin(j * 2.3 + i))), w, 0.7 + 0.25 * k]; }, { tint, sway: [0, 0, 0] }); }

// ---------------------------------------------------------------- planted
const _v = new THREE.Vector3(), _d = new THREE.Vector3(), TURN = 0.12, MOST = 10000;
class Garden {
  constructor(room, scene, S, I, light, more, back, lawn) { this.room = room; this.scene = scene; this.back0 = back; this.light = light; this.mats = []; this.meshes = []; const m = this.mat = material('the plants', light, more); m.alphaTest = 0.5; this.mats.push(m);      // (alphaTest, and map once it's here: for its shadow, which three.js draws)
    // (its list of corners is in two halves: what's in front of you, written out afresh as you go; then all of it that throws a shadow, for the sun)
    const g = S.geometry(), all = g.index.array, n = S.pieces.length, dark = S.pieces.filter(q => q[5] >= 1e3), D = this.room_ = Math.min(all.length, MOST * 3), sh = dark.reduce((k, q) => k + q[1], 0), I2 = new all.constructor(D + sh); let k = D; for (const [f, c] of dark) { I2.set(all.subarray(f, f + c), k); k += c; } this.src = all; g.setIndex(new THREE.BufferAttribute(I2, 1)); g.index.setUsage(THREE.DynamicDrawUsage); g.setDrawRange(0, 0);
    const P = this.P = new Float32Array(n * 9), F = this.F = new Uint32Array(n * 2); S.pieces.forEach(([f, c, x, y, z, gone, w], i) => { F[i * 2] = f; F[i * 2 + 1] = c; P.set([x, y, z, gone >= 1e3 ? 1e3 : gone + 0.7, w ? w.x : 0, w ? w.y : 0, w ? w.z : 0, w ? 1 : 0, 0], i * 9); }); this.lot = new Uint8Array(n); this.lots = new Uint32Array(66);
    const s = this.all = new THREE.Mesh(g, m); s.name = 'the plants'; s.renderOrder = -2; s.frustumCulled = false; this.add(s); s.onBeforeRender = (r, sc, cam) => { this.look(cam); this.pick(cam); }; s.castShadow = true; let was = 0; s.onBeforeShadow = () => { was = g.drawRange.count; g.setDrawRange(D, sh); }; s.onAfterShadow = () => { g.setDrawRange(0, was); }; this.at = { x: 1e9, y: 0, z: 0, a: 0, up: false };
    if (I.pieces.length) { const m = this.inner = material('the house plants', roomLight() + INDOORS, roomUniforms()); this.mats.push(m); const h = this.house = new THREE.Mesh(I.geometry(), m); h.name = 'the house plants'; h.renderOrder = -1; this.add(h); this.mid = h.geometry.boundingSphere.center; h.onBeforeRender = (r, sc, cam) => { this.look(cam); const t = WIND.time.value; if (Math.abs(t - (this.t ?? -9)) < 0.2) return; if (!this.lamps || t - this.found > 20) { this.found = t; this.lamps = lampsOf(sc); } this.t = t; lampsAt(this.lamps, this.mid, m.uniforms); }; }
    if (lawn) { const g = this.lawn = new Lawn(lawn, light, BLOWN, LEAN, (name, vert, frag, own) => material(name, light, { ...more, ...own }, vert, frag)); this.mats.push(g.mat); this.add(g.mesh); if (room.start) g.follow(room.start.x, room.start.z); g.mesh.onBeforeRender = (r, sc, cam) => this.look(cam); } }
  // (one of a kind, for wherever else there is one: levels/park.js draws as many as it has. n: made ready with the rest, so there's nothing to make the first time you see one)
  lone(L) { if (!L) return; const m = this.many = material('the park plants', this.light, null); m.uniforms = { ...this.mat.uniforms }; this.mats.push(m); this.kinds = L; for (const id in L) L[id] = L[id].geometry(); const w = new THREE.InstancedMesh(Object.values(L)[0], m, 1); w.name = 'the park plants'; w.visible = false; this.add(w); const P = this.room.park; if (P) { P.plants = this; P.lots = undefined; P.dirty = true; } }
  bloom(name, hex) { const c = new THREE.Color(hex), m = AT[name].mean; return [c.r / m[0] / 1.15, c.g / m[1] / 1.15, c.b / m[2] / 1.15]; }      // (what to multiply a flower's picture by to make it that colour)
  add(m) { m.matrixAutoUpdate = false; m.raycast = () => {}; m.userData.greens = true; this.scene.add(m); m.updateMatrixWorld(true); this.meshes.push(m); return m; }
  // (just before they're drawn: where your head is, and the sun's shadow, once there is one)
  look(cam) { const e = cam.matrixWorld.elements; HEAD.value.set(e[12], e[13], e[14], 0.05); const u = this.mat.uniforms, s = this.room.sun && this.room.sun.shadow; if (u.uSh && s) { const t = s.map && s.map.texture; if (t && u.uSh.value !== t) { u.uSh.value = t; u.uShM.value = s.matrix; } u.uShOn.value = t && this.room.sun.castShadow ? 1 : 0; } }
  // WHAT'S IN FRONT OF YOU, nearest first (so what's behind it costs nothing): worked out again every time you've gone a couple of feet or turned a few degrees, as the park is (levels/park.js). It's sent with this picture and used from the next.
  // (in view: within about 72 degrees of straight ahead; looking well up or down, all round)
  pick(cam) { const g = this.all.geometry, A = this.at; if (this.next !== undefined) { g.setDrawRange(0, this.next); this.next = undefined; } _v.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(_d); const x = _v.x, y = _v.y, z = _v.z, up = Math.abs(_d.y) > 0.62, a = Math.atan2(_d.x, _d.z); if (this.lawn) { const out = !(this.room.indoors && this.room.indoors(x, z)); this.lawn.mesh.visible = out; if (out) this.lawn.follow(x, z); }
    let turn = Math.abs(a - A.a); if (turn > Math.PI) turn = 2 * Math.PI - turn; if (up === A.up && (x - A.x) ** 2 + (y - A.y) ** 2 + (z - A.z) ** 2 < 0.36 && (up || turn < TURN)) return; Object.assign(A, { x, y, z, a, up });
    const P = this.P, F = this.F, n = F.length / 2, L = this.lot, B = this.lots.fill(0), l = Math.hypot(_d.x, _d.z) || 1, fx = _d.x / l, fz = _d.z / l; for (let i = 0, o = 0; i < n; i++, o += 9) { L[i] = 255; const dx = P[o] - x, dy = P[o + 1] - y, dz = P[o + 2] - z, q = dx * dx + dy * dy + dz * dz, R = P[o + 3]; if (q > R * R) continue; const d = Math.sqrt(q); if (!up && dx * fx + dz * fz < 0.3 * d - 1.6) continue; if (P[o + 7] && P[o + 4] * dx + P[o + 5] * dy + P[o + 6] * dz > 0.25 * d + 0.6) continue; const b = L[i] = Math.min(63, d < 8 ? d * 5 | 0 : 40 + (d - 8) * 0.6 | 0); B[b + 1] += F[i * 2 + 1]; }
    for (let b = 1; b < 65; b++) B[b] += B[b - 1]; const I = g.index.array, S = this.src, most = this.room_; let end = 0; for (let i = 0; i < n; i++) { const b = L[i]; if (b === 255) continue; const f = F[i * 2], c = F[i * 2 + 1], k = B[b]; if (k + c > most) continue; B[b] = k + c; if (k + c > end) end = k + c; for (let j = 0; j < c; j++) I[k + j] = S[f + j]; } g.index.clearUpdateRanges(); g.index.addUpdateRange(0, end); g.index.needsUpdate = true; this.next = end; }
  back() { const P = this.room.park; if (P && P.plants === this) { P.plants = null; P.lots = undefined; P.dirty = true; } for (const m of this.meshes) m.removeFromParent(); if (this.back0) this.back0(); }
}
export async function plant(room, scene, list, gone, back) { ON = null; if (!P || !HOUSE) { back(); return null; } try { const S = new Bed(), I = new Bed(), r = await HOUSE.grow({ room, scene, list, S, N: S, I, step, gone }); await step(); ON = new Garden(room, scene, S, I, r.light || OUT, r.uniforms, () => { back(); if (r.back) r.back(); }, r.lawn); ON.lone(r.lone); return ON; } catch (e) { console.warn('the plants', e); back(); ON = null; return null; } }
