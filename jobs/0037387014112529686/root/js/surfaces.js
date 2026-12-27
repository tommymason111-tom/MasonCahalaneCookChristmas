// THE FLOORS, WALLS AND OTHER BIG SURFACES, CLOSE UP (assets/surfaces/, made by tools/surfaces/): wood with its grain and bevelled edges,
// carpet with its pile, tiles set a hair unevenly in their grout, brick, turf, paving... Each is a seamless picture of its colours and one
// of its bumps, laid out plank for plank and tile for tile as the drawn ones are (sandybay_tex.js, tewkes_tex.js). The drawn ones are
// still there: if a file doesn't come, or there's no connection, they're what you see.
//
//   start(place) / load(place)            fetch and unpack both houses' and this one's
//   surf(name, per, old, dye)             one of them, for anywhere that takes a picture: per = how many metres one drawn picture covered
//                                         there; old() draws it the old way; dye = the colour it should be on average (carpets: one pile, many colours)
//   mat(what, opts)                       the material for it (or a plain one for a drawn picture). opts can have stripe: [how much, metres] (a mown lawn)
//   matFor(name, per, old, opts, dye)     the two together: old() is a whole material
//   PAINTED()                             what painted walls wear: the room's coloured shapes, with a roller's stipple on the ones marked `paint` (kit.js)
//   sharpen(renderer)                     phones and headsets: the full-size pictures, once they're here
import * as THREE from 'three';
import { canAstc } from './famtex.js';
import { unzip, spent, bits } from './sharper.js'; import { once, unzipped } from './spare.js';
import { PHONE } from './quality.js';
import { careful } from './xmas/blackbox.js';
import { vcLambert } from './geo.js';
import { wear, give } from './finish.js';      // (what the coloured shapes are made of)
import PACKS from './surfpacks.js'; import * as round from './roundroom.js';      // (the room that's in a polished floor)
import { fetch } from './line.js';      // (each in its turn)

const FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format, 8: THREE.RGBA_ASTC_8x8_Format }, BASE = './assets/surfaces/';
const OFF = (() => { try { return new URLSearchParams(location.search).get('surf') === 'old'; } catch (e) { return false; } })();      // (?surf=old: the drawn ones, to compare)
const SETS = new Map(), T = new Map(), LOOKS = new Map();

// ---------------------------------------------------------------- how each one takes the light
//   sort: 'in' (varnish, glaze: it shows a little of the room), 'out' (the sky), 'matte' (cloth, brick, grass)
//   shine: how much of that; fuzz: how much paler it goes seen along its pile; big: how much its tone drifts over a few metres
//   rows / cols / bond: its tiles or boards in one picture, each a touch lighter or darker than the next (by `each`), never the same twice across a room
//   boards: (rows only) each board's tone drifts along it instead
const HOW = {
  plank: { sort: 'in', shine: 1, big: 0.05, rows: 12, each: 0.10, boards: 1 }, herring: { sort: 'in', shine: 1, big: 0.10 }, carpet: { sort: 'matte', fuzz: 0.35, big: 0.07 },
  bfloor: { sort: 'in', shine: 0.9, big: 0.07 }, tileL: { sort: 'in', shine: 1, big: 0.03, rows: 4, cols: 2, bond: 0.5, each: 0.09 }, tileD: { sort: 'in', shine: 1, big: 0.04, rows: 4, cols: 2, bond: 0.5, each: 0.12 },
  marble: { sort: 'in', shine: 1, big: 0.02, rows: 4, cols: 2, each: 0.05 }, metro: { sort: 'in', shine: 1, big: 0.012, rows: 4, cols: 2, bond: 0.5, each: 0.03 }, wave: { sort: 'in', shine: 1.2, big: 0.02 },
  tng: { sort: 'in', shine: 0.7, big: 0.015, rows: 10, each: 0.025, boards: 1 }, oak: { sort: 'in', shine: 1, big: 0.05 }, kwood: { sort: 'in', shine: 0.8, big: 0.05 }, ktop: { sort: 'in', shine: 1, big: 0.04 }, rug: { sort: 'matte', fuzz: 0.3, big: 0.05 },
  // Nan's plot
  roof: { sort: 'matte', big: 0.05, rows: 4, cols: 3, each: 0.10 }, brickd: { sort: 'matte', big: 0.05, rows: 12, cols: 4, bond: 0.5, each: 0.16 }, cdeck: { sort: 'out', shine: 1, big: 0.03, rows: 7, each: 0.10, boards: 1 },
  pslab: { sort: 'matte', big: 0.05, rows: 2, cols: 2, each: 0.05 }, turf: { sort: 'matte', fuzz: 0.22, big: 0.06 }, laurel: { sort: 'out', shine: 1, big: 0.10 }, hedge: { sort: 'matte', fuzz: 0.1, big: 0.12 },
  lawn: { sort: 'matte', fuzz: 0.22, big: 0.07 }, paving: { sort: 'matte', big: 0.06, rows: 10, cols: 5, bond: 0.5, each: 0.09 }, tarmac: { sort: 'matte', fuzz: 0.25, big: 0.09 }, road: { sort: 'matte', fuzz: 0.25, big: 0.09 }, render: { sort: 'matte', big: 0.03 },
  // Tewkes Road, indoors then out
  slate: { sort: 'in', shine: 0.8, big: 0.04, rows: 2, cols: 2, each: 0.10 }, metrok: { sort: 'in', shine: 1, big: 0.012, rows: 16, cols: 4, bond: 0.5, each: 0.03 }, trav: { sort: 'in', shine: 0.9, big: 0.02, rows: 4, cols: 4, each: 0.05 }, travf: { sort: 'in', shine: 0.9, big: 0.03, rows: 2, cols: 2, each: 0.05 },
  mosaic: { sort: 'in', shine: 1.2, rows: 2, cols: 16, each: 0.14 }, mosaice: { sort: 'in', shine: 1.2, rows: 2, cols: 16, each: 0.14 }, gloss: { sort: 'in', shine: 1, big: 0.01, rows: 2, cols: 2, each: 0.015 }, check: { sort: 'in', shine: 0.9, big: 0.03, rows: 4, cols: 4, each: 0.05 },
  laminate: { sort: 'in', shine: 1, big: 0.05, rows: 8, each: 0.10, boards: 1 }, granite: { sort: 'in', shine: 1.2, big: 0.06 },
  brick: { sort: 'matte', big: 0.05, rows: 8, cols: 4, bond: 0.5, each: 0.14 }, rooft: { sort: 'matte', big: 0.09 }, pave: { sort: 'matte', big: 0.09 }, slab: { sort: 'matte', big: 0.05, rows: 2, cols: 2, each: 0.06 }, drive: { sort: 'matte', big: 0.07 }, deck: { sort: 'out', shine: 0.8, big: 0.03, rows: 8, each: 0.10, boards: 1 },
  astro: { sort: 'matte', fuzz: 0.22, big: 0.09 }, grass: { sort: 'matte', fuzz: 0.2, big: 0.13 }, frost: { sort: 'matte', fuzz: 0.25, big: 0.13 }, chips: { sort: 'matte', big: 0.05 }, gravel: { sort: 'matte', big: 0.06 }, kerb: { sort: 'matte', big: 0.05, rows: 1, cols: 1, each: 0.13 }, lap: { sort: 'matte', big: 0.05, rows: 16, each: 0.08, boards: 1 }, board: { sort: 'matte', big: 0.03, cols: 16, each: 0.14 },
  boardb: { sort: 'out', shine: 0.8, big: 0.03, cols: 16, each: 0.14 }, shed: { sort: 'out', shine: 0.8, big: 0.03, rows: 8, each: 0.08, boards: 1 }, felt: { sort: 'matte', fuzz: 0.2, big: 0.07 }, corr: { sort: 'out', shine: 1, big: 0.03 }, clad: { sort: 'out', shine: 0.9, big: 0.012, cols: 8, each: 0.02 }, logs: { sort: 'matte', big: 0.03 }, awning: { sort: 'matte', big: 0.03 },
};
const GRASS = new Set(['grass', 'frost', 'lawn']);      // (real grass, not the artificial lawns: tufts grow on it on HIGH / ULTRA, outdoor.js grassTufts)
// the bumps are in the pictures' red and green, and the shine in the blue (0.45 is as bright as glass), as in js/things.js
const DRIFT = `
  uniform vec4 suA, suB, suC;      // (metres in a picture across and down, how much it drifts, how much each differs) (tiles across and down, their bond, boards or not) (shine, fuzz, stripes, how many a metre)
  float suTone( vec2 uv ) { vec2 p = uv * suA.xy; float k = 1.0 + suA.z * ( 0.6 * sin( p.x * 1.7 + 2.1 * sin( p.y * 0.83 + 1.3 ) ) * sin( p.y * 1.9 + 1.7 * sin( p.x * 0.61 + 0.4 ) ) + 0.6 * sin( p.x * 0.47 + p.y * 0.39 + 1.5 * sin( p.y * 0.31 - p.x * 0.27 ) ) );
    vec2 c = uv * suB.xy, fw = fwidth( c ); float r = floor( c.y ), h = fract( sin( dot( vec2( floor( c.x + suB.z * ( 1.0 - mod( r, 2.0 ) ) ), r ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5;
    return k + suA.w * mix( h, 0.5 * sin( p.x * 1.1 + h * 40.0 ), suB.w ) * saturate( 1.4 - 2.0 * max( fw.x, fw.y ) ); }`;      // (and none of it once a tile's hardly bigger than a dot: it'd crawl)
const NORMAL = `vec3 suN = texture2D( normalMap, vNormalMapUv ).xyz; { vec3 q = vec3( suN.xy * 2.0 - 1.0, 0.0 ); q.z = sqrt( max( 0.04, 1.0 - dot( q.xy, q.xy ) ) ); normal = normalize( tbn * q ); }`;
const LIT = `
  float suLit = dot( ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ) / max( diffuseColor.rgb, vec3( 0.004 ) ), vec3( 0.3, 0.5, 0.2 ) );
  vec3 suR = normalize( ( vec4( reflect( - geometryViewDir, normal ), 0.0 ) * viewMatrix ).xyz ); vec2 suW = fwidth( vMapUv ) * suA.xy;
  float suF = pow( 1.0 - saturate( dot( normal, geometryViewDir ) ), 5.0 ), suG = min( suN.z / 0.45, 1.0 ) / ( 1.0 + 18.0 * ( suW.x + suW.y ) ), suS = mix( 0.8, 0.06, suG );`;      // (further off it's duller: never a sparkle)
// (a room: a pale ceiling, darker walls, soft windows on every side, softer the duller it is)
const IN = LIT + `
  outgoingLight *= 1.0 - 0.3 * suF * suG; if ( suG > 0.06 ) { vec3 suP = rrAt(), e = vec3( 0.0 ); float suI = suC.y > 0.5 || rrC.w > 0.0 ? 0.0 : rrIn( suP );      // (dull, or so far off that it's dull: nothing to see in it, so it's not worked out)
    if ( suC.y > 0.5 ) e = mix( vec3( 0.25, 0.25, 0.24 ), mix( vec3( 1.45, 1.45, 1.45 ), vec3( 0.75, 0.9, 1.15 ), smoothstep( 0.05, 0.75, suR.y ) ), smoothstep( - 0.05 - suS, 0.12 + suS, suR.y ) );      // (out of doors: the sky, brightest low down)
    else if ( suI < 1.0 ) { vec2 a = abs( suR.xz ); e = mix( vec3( 0.36, 0.31, 0.27 ), vec3( 0.98, 0.95, 0.90 ), smoothstep( - 0.1 - suS * 0.6, 0.45 + suS * 0.5, suR.y ) );
      float w = smoothstep( 0.10 + suS * 0.35, 0.0, abs( suR.y - 0.30 ) - 0.13 ) * smoothstep( 0.12 + suS * 0.4, 0.0, abs( a.x - a.y * 0.55 ) - 0.10 ); e += vec3( 0.95, 1.0, 1.08 ) * w * 3.2 / ( 1.0 + suS * 6.0 ); }
    if ( suI > 0.0 ) e = mix( e, rrSee( suP, suR, suS * 6.0 ), suI );
    outgoingLight += e * suLit * suC.x * ( 0.045 + 0.55 * suF * suG ) * suG * suG; }`;
const MATTE = 'outgoingLight *= 1.0 + suC.y * pow( 1.0 - saturate( dot( nonPerturbedNormal, geometryViewDir ) ), 3.0 );';
const STRIPES = 'diffuseColor.rgb *= 1.0 + suC.z * clamp( 9.0 * sin( vMapUv.x * suA.x * suC.w ), -1.0, 1.0 );';
const PARTS = { in: IN, out: IN, matte: MATTE };      // (in and out are the one shader: suC.y says which)
function dress(m, L, stripe) { const name = L.name, h = HOW[name] || { sort: 'matte' }, S = T.get(name), p = S.m;
  const A = new THREE.Vector4(p[0], p[1], h.big || 0, h.each || 0), B = new THREE.Vector4(h.boards ? 0 : h.cols || 0, h.rows || 0, h.bond || 0, h.boards ? 1 : 0), C = new THREE.Vector4(h.shine || 0, h.sort === 'out' ? 1 : h.fuzz || 0, stripe ? stripe[0] : 0, stripe ? Math.PI / stripe[1] : 0), K = L.k;
  m.userData.solid = true; m.userData.surf = name; m.userData.noRelief = true;      // (solid: it's where it says it is, so it hides what's behind it: occlude.js)
  m.onBeforeCompile = (sh) => { sh.uniforms.suA = { value: A }; sh.uniforms.suB = { value: B }; sh.uniforms.suC = { value: C }; sh.uniforms.suK = { value: K }; if (h.sort !== 'matte') round.give(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n  uniform vec2 suK;').replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv *= suK; vNormalMapUv = vMapUv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + DRIFT + (h.sort !== 'matte' ? round.SEE : '')).replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= suTone( vMapUv );\n  ' + (h.sort === 'matte' ? STRIPES : '')).replace('#include <normal_fragment_maps>', NORMAL).replace('#include <envmap_fragment>', PARTS[h.sort]); };
  m.customProgramCacheKey = () => (h.sort === 'matte' ? 'surf-matte' : 'surf-in'); return m; }

// ---------------------------------------------------------------- fetching and unpacking (as js/things.js does)
const at = (f) => BASE + f + (PACKS[f] ? '?v=' + PACKS[f] : '');
const get = (u) => once(u, async () => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } throw err; });
const list = (buf) => { const n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; };
const unpack = (blob, big = false) => (big ? unpackOne(blob, big) : unzipped(blob, () => unpackOne(blob, !PHONE)));
const unpackOne = async (blob, big) => list(await (big ? unzip(blob) : new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
const setUp = (t, srgb) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.userData.keep = true; t.needsUpdate = true; return t; };
const levels = (F, name, k) => { const q = F.list[name] && F.list[name][k]; return q && q.l ? q.l.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) })) : []; };
// (a headset, from one house to the next: the pictures both of them use stay on the graphics chip, as in js/things.js)
const KEPT = new Map(), whole = (S, there) => (S.fine ? S.pics.every(p => there(p[2])) : !S.sharp && !!S.lo && S.pics.every(p => p[2].mipmaps.length > 0)), bin = (S) => { for (const p of S.pics) p[2].dispose(); }, only = (want) => { for (const [n, K] of KEPT) if (!want.includes(n)) { bin(K); KEPT.delete(n); } };
function open(name) {
  let S = SETS.get(name); if (S) return S; S = { name, pics: [] }; SETS.set(name, S); const small = canAstc();
  const hold = (n, r, c, nr) => { if (n === 'tarmac' && PACKS['street.lo.tex']) return; if (c) { c.userData.surf = n; if (GRASS.has(n)) c.userData.grass = true; c.userData.mean = r.k; S.pics.push([n, 'c', c]); } if (nr) S.pics.push([n, 'n', nr]); T.set(n, { set: S, m: r.m, k: r.k, c, n: nr }); give(n, nr); }, shared = () => { for (const [n, r] of T) if (r.set === S && typeof S.names[n].n === 'string') r.n = T.get(S.names[n].n).n; };
  const K = KEPT.get(name); if (K) { KEPT.delete(name); if (whole(K, K.there)) { Object.assign(S, { names: K.names, lo: K.lo, hi: K.hi, sharp: K.sharp, fine: K.fine }); const had = new Map(K.pics.map(([n, k, t]) => { t.userData = { keep: true }; return [n + k, t]; })); for (const [n, r] of Object.entries(S.names)) hold(n, r, had.get(n + 'c') || null, had.get(n + 'n') || null); shared(); S.in = Promise.resolve(); return S; } bin(K); }
  const first = get(at(name + (small ? '.lo.tex' : '.pic.tex'))); first.catch(() => {}); S.in = (async () => { const b = await first;
    if (small) { const L = S.lo = await unpack(b); S.names = L.list; const tex = (n, k) => { const lv = levels(L, n, k); return setUp(new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[L.list[n][k].b]), k === 'c'); };
      for (const [n, r] of Object.entries(L.list)) hold(n, r, r.c ? tex(n, 'c') : null, !r.n || typeof r.n === 'string' ? null : tex(n, 'n')); if (!careful()) { S.hi = PHONE ? 'later' : get(at(name + '.hi.tex')); if (!PHONE) S.hi.catch(() => {}); } }
    else { const F = list(await b.arrayBuffer()); S.names = F.list; const pic = async (q, srgb) => setUp(new THREE.Texture(await createImageBitmap(new Blob([new Uint8Array(F.buf, F.at + q[0], q[1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })), srgb);
      await Promise.all(Object.entries(F.list).map(async ([n, r]) => { const [c, q] = await Promise.all([r.c && pic(r.c, true), r.n && typeof r.n !== 'string' && pic(r.n, false)]); hold(n, r, c, q); })); }
    shared(); })();
  S.in.catch(e => { SETS.delete(name); console.warn('surfaces', name, e); }); return S;
}
const names = (place) => ['both', 'finish', place, { tewkes: 'mirrors', sandybay: 'mirrors_sb' }[place], place === 'tewkes' && 'street'].filter(n => n && (PACKS[n + '.lo.tex'] || PACKS[n + '.pic.tex']));
export async function ready(place, turn = async () => true) { if (!OFF && canAstc()) for (const n of names(place)) if (await turn()) await unpack(await get(at(n + '.lo.tex'))); if (await turn()) await round.ready(place); }      // (another house's, fetched and unzipped and no more: spare.js)
export function start(place) { if (OFF) return; if (place) round.start(place); try { for (const n of names(place)) open(n); } catch (e) { console.warn('surfaces', e); } }
const drop = (S) => { for (const [, , t] of S.pics) t.dispose(); for (const [n, r] of T) if (r.set === S) T.delete(n); SETS.delete(S.name); };
export async function load(place) { if (OFF) return; const want = names(place); only(want); for (const [n, S] of SETS) if (!want.includes(n)) drop(S); LOOKS.clear(); await Promise.all([...want.map(n => open(n).in.catch(() => {})), round.load(place)]); }
//   next, there: (a headset) which house is next, and whether a picture's on the chip: js/things.js. Says which pictures are to stay there
export function forget(next = null, there = null) { const want = next && there && !OFF && !PHONE && canAstc() ? names(next) : []; only(want);
  for (const S of [...SETS.values()]) { if (want.includes(S.name) && S.names && S.pics.length && whole(S, there)) { KEPT.set(S.name, { pics: S.pics, names: S.names, lo: S.lo, hi: S.hi, sharp: S.sharp, fine: S.fine, there }); S.pics = []; } drop(S); } LOOKS.clear(); round.forget(); return [...KEPT.values()].flatMap(K => K.pics.map(p => p[2])); }
export async function sharpen(renderer, { after = null, pace = null } = {}) { if (PHONE && after) await after; for (const S of [...SETS.values()]) { if (!S.hi || S.sharp) continue; S.sharp = true; let F = null; try { const b = await (S.hi === 'later' ? get(at(S.name + '.hi.tex')) : S.hi); S.hi = null; F = PHONE && b.size > 4e6 ? await bits(b) : await unpack(b, true);
  // (a phone's big ones, a picture at a time as they're sent, so they're gone through in the order they're in the file)
  const where = ([n, k]) => { const q = F.list[n] && F.list[n][k]; return q && q.l ? q.l[0][2] : -1; }, one = async (n, k) => { if (!F.get) return levels(F, n, k); const L = F.list[n] && F.list[n][k] && F.list[n][k].l || []; if (!L.length) return []; const o = L[0][2], d = await F.get(o, L.reduce((s, q) => Math.max(s, q[2] + q[3]), 0) - o); return L.map(([width, height, q, l]) => ({ width, height, data: d.subarray(q - o, q - o + l) })); };
  for (const [n, k, t] of F.get ? S.pics.slice().sort((a, b) => where(a) - where(b)) : S.pics) { if (SETS.get(S.name) !== S) break; const hi = await one(n, k); if (!hi.length) continue; if (pace) { await pace(); if (SETS.get(S.name) !== S) break; } t.dispose(); t.image = { width: hi[0].width, height: hi[0].height }; t.mipmaps = hi.concat(levels(S.lo, n, k)); t.needsUpdate = true; renderer.initTexture(t); t.mipmaps = []; } S.fine = true; spent(F.buf); S.lo = null; } catch (e) { console.warn('surfaces', S.name, e); } finally { if (F && F.end) F.end(); F = null; } } }

// ---------------------------------------------------------------- wearing them
export const has = (name) => T.has(name);
export const picture = (name) => { const S = T.get(name); return S ? S.c : null; };      // (just its picture: levels/mirrors.js)
const lin = (dye) => { if (Array.isArray(dye)) return new THREE.Color().setRGB(dye[0] / 255, dye[1] / 255, dye[2] / 255, THREE.SRGBColorSpace); return new THREE.Color(dye); };
export function surf(name, per, old, dye = null) { const S = T.get(name); if (!S || !S.c) return old(); const key = name + ':' + JSON.stringify(dye) + ':' + per; let L = LOOKS.get(key); if (L) return L;
  const p = Array.isArray(per) ? per : [per, per], tint = dye != null ? lin(dye) : null; if (tint) { tint.r /= S.k[0]; tint.g /= S.k[1]; tint.b /= S.k[2]; }
  L = { isSurf: true, uuid: THREE.MathUtils.generateUUID(), name, tint, k: new THREE.Vector2(p[0] / S.m[0], p[1] / S.m[1]), userData: {} };      // (k: how many pictures to one of what the shape's laid out in)
  LOOKS.set(key, L); return L; }
export function mat(what, { stripe = null, ...opts } = {}) { if (!what.isSurf) return new THREE.MeshLambertMaterial({ map: what, ...opts }); const S = T.get(what.name), m = new THREE.MeshLambertMaterial({ map: S.c, normalMap: S.n, ...opts }); if (what.tint) m.color.multiply(what.tint); return dress(m, what, stripe); }
export function matFor(name, per, old, opts = {}, dye = null) { const L = surf(name, per, () => null, dye); return L ? mat(L, opts) : old(); }

// PAINTED WALLS are coloured shapes with no picture, merged with everything else in their part of the house. The ones marked `paint` have their
// normals at half length (paintMark), and there the stipple a roller leaves is laid on by where the wall is: one more picture read, on those walls only
let PM = null;
export const paintMark = (g) => { const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] *= 0.5; };
export function PAINTED() { const S = T.get('plaster'); if (!S) return vcLambert; if (PM && PM.userData.of === S) return PM; const m = PM = wear(vcLambert.clone()); m.userData = { solid: true, of: S, noRelief: true }; return m; }
