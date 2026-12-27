// TEDDY'S BODY: Tommy's own model of him (assets/teddy/, made ready by tools/teddy/), its 52 bones, and how they move.
// (What he's thinking and doing, and how you play with him, is teddy.js: it tells this what it'd like and this works out the rest.)
//
//   startTeddy() / loadTeddy()     fetch him early / wait till he's here
//   sharpenTeddy(renderer)         headsets and phones: his full-size picture, once everything else is in
//   new Body(where)                one of him. body.root is in the scene; body.step(dt, s) moves him (s: where he is, see step())
//   body.want                      what he's asked for: { pose, look, happy, pant, mouth, lids, ears, sniff ... }
//   body.act(name, o)              a thing he does once: shake, scratch, stretch, yawn, bark, tilt, paw, five, roll, sneeze, lick, chew
//   body.at(bone, x, y, z, out)    where a bit of him is now (x, y, z: where it is on him stood still), in the world
//
// HOW HE MOVES. Every number that makes a pose (how high his hips are, how his back bends, which way his head's pitched ...) is on a
// spring of its own, so everything starts gently, arrives a little past and settles, and the light parts come after the heavy ones. His
// paws aren't posed at all: each stays put on the floor exactly where it was set down until it's picked up and put down somewhere else
// (a walk, a trot, a gallop, a step to turn round or to sit), and his legs are worked out from there up. His ears and tail are swung about
// by what the rest of him does. He's always breathing, and he blinks. One drawing for all of him.
import * as THREE from 'three';
import { canAstc } from '../famtex.js';
import { sharper, unzip } from '../sharper.js';
import { careful } from './blackbox.js';
import { SMALL_DEVICE } from '../letgo.js';
import { bonesMoved } from '../turns.js';
import { fetch } from '../line.js';      // (each in its turn)

const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, atan2, exp, sqrt, acos, random } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const rnd = (a, b) => a + random() * (b - a);
const bump = (u, a = 0.2, b = 0.8) => ss(0, a, u) * (1 - ss(b, 1, u));      // up, held, and down again

// ---------------------------------------------------------------------------------------------------- fetching him
const BASE = './assets/teddy/', FORMAT = { 4: THREE.RGBA_ASTC_4x4_Format, 5: THREE.RGBA_ASTC_5x5_Format, 6: THREE.RGBA_ASTC_6x6_Format };
/*<files>*/const FILES = {"teddy.bin": "3a2ca97269", "teddy.hi.tex": "e1216d3fa6", "teddy.lo.tex": "86857d2852", "teddy.webp": "47d07950e0", "teddy_n.webp": "8649279790"};/*</files>*/      // (filled in by tools/teddy/pack.py: each file's fingerprint, so a changed one's fetched afresh)
const get = async (f) => { let err; for (let i = 0; i < 4; i++) { try { const r = await fetch(BASE + f + (FILES[f] ? '?v=' + FILES[f] : '')); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.blob(); } catch (e) { err = e; await new Promise(r => setTimeout(r, 600 * (i + 1))); } } throw err; };
const open = async (blob, big = false) => { const buf = await (big ? unzip(blob) : new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(buf).getUint32(0, true); return { list: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), buf, at: 4 + n }; };
let fetched = null, IN = null, KIT = null, hiP = null;
export function startTeddy() { if (fetched) return; const a = canAstc(); fetched = [get('teddy.bin'), ...(a ? [get('teddy.lo.tex')] : [get('teddy.webp'), get('teddy_n.webp')])]; for (const p of fetched) p.catch(() => {}); }
const levels = (F, k) => F.list.maps[k].levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) }));
const setUp = (t, srgb) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.userData.keep = true; t.needsUpdate = true; return t; };
export function loadTeddy() {
  return IN || (IN = (async () => { try { startTeddy(); const [a, ...pics] = fetched, F = await open(await a); let map, nrm, lo = null;
    if (pics.length === 1) { lo = await open(await pics[0]); const tex = (k) => { const lv = levels(lo, k); return setUp(new THREE.CompressedTexture(lv, lv[0].width, lv[0].height, FORMAT[lo.list.maps[k].block]), k === 'map'); }; map = tex('map'); nrm = tex('nrm'); }
    else { const [p, q] = await Promise.all(pics.map(async (f) => createImageBitmap(await f, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))); map = new THREE.Texture(p); nrm = new THREE.Texture(q); map.flipY = nrm.flipY = false; setUp(map, true); setUp(nrm, false); }
    KIT = { ...shape(F), mat: coat(map, nrm), map, nrm, lo }; if (fetched) fetched = []; return KIT; } catch (e) { IN = fetched = null; throw e; } })());
}
export const teddyHere = () => !!KIT;
// (the graphics chip was taken away and given back: he's fetched again by the next house. That's the only time his files are wanted twice, so they're let go of as soon as they're opened: fetched, and hiP, only say it's been done)
export function forgetTeddy() { if (KIT) { KIT.map.dispose(); KIT.nrm.dispose(); KIT.geo.dispose(); KIT.mat.dispose(); } KIT = IN = fetched = hiP = null; }
export async function sharpenTeddy(renderer, pace = null) {
  const K = KIT; if (!K || !K.lo || careful() || hiP) return; hiP = get('teddy.hi.tex');
  try { const F = await open(await hiP, true); if (K !== KIT) return; hiP = true; for (const k of ['map', 'nrm']) { const t = K[k], hi = levels(F, k); if (!hi.length) continue; if (!await sharper(renderer, t, hi, levels(K.lo, k), { block: F.list.maps[k].block, pace, alive: () => K === KIT })) return; } K.lo = null; } catch (e) { hiP = null; console.warn('teddy: his big picture', e); }
}
// his shape. One list of points, and three lists of triangles one after another: near to (computers), near to (headsets and phones: a
// third fewer points, the same fur), and further off. Which of them's drawn is only which stretch of the list, so there's nothing to swap
function shape(F) {
  const H = F.list, n = SMALL_DEVICE ? H.n[1] : H.n[2], g = new THREE.BufferGeometry(), cut = (o, T, k) => new T(F.buf.slice(F.at + o, F.at + o + n * k * T.BYTES_PER_ELEMENT));
  g.setAttribute('position', new THREE.BufferAttribute(cut(H.pos, Int16Array, 4), 4, true)); g.setAttribute('normal', new THREE.BufferAttribute(cut(H.nor, Int8Array, 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(cut(H.uv, Uint16Array, 2), 2, true)); g.setAttribute('color', new THREE.BufferAttribute(cut(H.col, Uint8Array, 4), 4, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(cut(H.wi, Uint8Array, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(cut(H.ww, Uint8Array, 4), 4, true));
  const near = SMALL_DEVICE ? 1 : 0, I = (k) => new Uint16Array(F.buf, F.at + H['i' + k], H.tris[k] * 3), a = I(near), b = I(2), ix = new Uint16Array(a.length + b.length); ix.set(a); ix.set(b, a.length); g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.25, 0.02), 0.62); g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.6, -0.3, -0.6), new THREE.Vector3(0.6, 0.8, 0.6)); g.userData.keep = true; g.userData.shared = true;
  return { geo: g, near: [0, a.length], far: [a.length, b.length], bones: H.bones, lid: H.lid };
}
// his coat: the picture as it is, lit like everyone else, with a wet shine on just his eyes, nose and tongue (the colour's fourth number)
function coat(map, nrm) {
  const m = new THREE.MeshLambertMaterial({ map, normalMap: nrm, vertexColors: true, emissive: 0x262626, emissiveMap: map }); m.name = 'teddy'; m.userData.keep = true;
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'float tdWet = vColor.a; diffuseColor.rgb *= vColor.rgb;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;')
    .replace('#include <envmap_fragment>', `if ( tdWet > 0.02 ) { vec3 tdR = normalize( ( vec4( reflect( - geometryViewDir, normal ), 0.0 ) * viewMatrix ).xyz ); float tdL = dot( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3( 0.4 ) ) / max( dot( diffuseColor.rgb, vec3( 0.4 ) ), 0.004 );
    float tdS = smoothstep( 0.93, 0.985, dot( tdR, normalize( vec3( 0.35, 0.86, 0.36 ) ) ) ) + 0.35 * smoothstep( 0.90, 0.97, dot( tdR, normalize( vec3( - 0.62, 0.55, 0.5 ) ) ) ) + 0.05 * smoothstep( - 0.1, 0.7, tdR.y ); outgoingLight += tdWet * tdS * min( tdL, 1.4 ) * 0.55; }`); };
  m.customProgramCacheKey = () => 'teddy'; return m;
}

// ---------------------------------------------------------------------------------------------------- the sums (numbers in flat lists: nothing's made while he's moving)
const Q = (n) => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a[i * 4 + 3] = 1; return a; };
const qmul = (o, oi, a, ai, b, bi) => { const ax = a[ai], ay = a[ai + 1], az = a[ai + 2], aw = a[ai + 3], bx = b[bi], by = b[bi + 1], bz = b[bi + 2], bw = b[bi + 3];
  o[oi] = aw * bx + ax * bw + ay * bz - az * by; o[oi + 1] = aw * by - ax * bz + ay * bw + az * bx; o[oi + 2] = aw * bz + ax * by - ay * bx + az * bw; o[oi + 3] = aw * bw - ax * bx - ay * by - az * bz; };
const E = new Float32Array(16);      // (odd turns being made up)
const eul = (oi, x, y, z) => { const c1 = cos(x / 2), s1 = sin(x / 2), c2 = cos(y / 2), s2 = sin(y / 2), c3 = cos(z / 2), s3 = sin(z / 2); E[oi] = s1 * c2 * c3 + c1 * s2 * s3; E[oi + 1] = c1 * s2 * c3 - s1 * c2 * s3; E[oi + 2] = c1 * c2 * s3 - s1 * s2 * c3; E[oi + 3] = c1 * c2 * c3 + s1 * s2 * s3; };      // (round y, then x, then z)
const axq = (oi, x, y, z, a) => { const s = sin(a / 2); E[oi] = x * s; E[oi + 1] = y * s; E[oi + 2] = z * s; E[oi + 3] = cos(a / 2); };
const V = new Float32Array(3), rot = (q, i, x, y, z) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); V[0] = x + w * tx + b * tz - c * ty; V[1] = y + w * ty + c * tx - a * tz; V[2] = z + w * tz + a * ty - b * tx; };
const inv = (q, i, x, y, z) => { const a = -q[i], b = -q[i + 1], c = -q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); V[0] = x + w * tx + b * tz - c * ty; V[1] = y + w * ty + c * tx - a * tz; V[2] = z + w * tz + a * ty - b * tx; };
// the turn that takes one pair of directions (along, and square to it) to another
const BA = new Float32Array(9), BB = new Float32Array(9), M9 = new Float32Array(9);
const basis = (o, dx, dy, dz, nx, ny, nz) => { let l = 1 / (hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l; const d = nx * dx + ny * dy + nz * dz; nx -= d * dx; ny -= d * dy; nz -= d * dz; l = 1 / (hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l; o[0] = dx; o[1] = dy; o[2] = dz; o[3] = nx; o[4] = ny; o[5] = nz; o[6] = dy * nz - dz * ny; o[7] = dz * nx - dx * nz; o[8] = dx * ny - dy * nx; };
const between = (o, oi) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M9[r * 3 + c] = BB[r] * BA[c] + BB[3 + r] * BA[3 + c] + BB[6 + r] * BA[6 + c];
  const t = M9[0] + M9[4] + M9[8]; let x, y, z, w; if (t > 0) { const s = sqrt(t + 1) * 2; w = s / 4; x = (M9[7] - M9[5]) / s; y = (M9[2] - M9[6]) / s; z = (M9[3] - M9[1]) / s; } else if (M9[0] > M9[4] && M9[0] > M9[8]) { const s = sqrt(1 + M9[0] - M9[4] - M9[8]) * 2; w = (M9[7] - M9[5]) / s; x = s / 4; y = (M9[1] + M9[3]) / s; z = (M9[2] + M9[6]) / s; }
  else if (M9[4] > M9[8]) { const s = sqrt(1 + M9[4] - M9[0] - M9[8]) * 2; w = (M9[2] - M9[6]) / s; x = (M9[1] + M9[3]) / s; y = s / 4; z = (M9[5] + M9[7]) / s; } else { const s = sqrt(1 + M9[8] - M9[0] - M9[4]) * 2; w = (M9[3] - M9[1]) / s; x = (M9[2] + M9[6]) / s; y = (M9[5] + M9[7]) / s; z = s / 4; }
  o[oi] = x; o[oi + 1] = y; o[oi + 2] = z; o[oi + 3] = w; };

// ---------------------------------------------------------------------------------------------------- his poses
// what each number is, and how quick and how springy it is: [how quick, how much it settles (1: not at all springy)]
const CH = { hx: [9, 0.9], hy: [9.5, 0.78], hz: [9, 0.9], hp: [9, 0.82], hw: [8, 0.9], hr: [8.5, 0.85],      // his hips: where, pitched, turned, rolled
  sp: [10, 0.8], sw: [7, 0.85], sr: [9, 0.8],      // his back: bent, turned, twisted
  nk: [10, 0.75], hd: [12, 0.7], ny: [8.5, 0.8], hr2: [8, 0.62], hz2: [10, 0.8],      // his neck and head: how they're pitched (to the world, so his head stays level whatever his back does), turned, tipped to one side, stuck out
  tl: [7, 0.6], tc: [6, 0.6], tw: [5, 0.8], jaw: [22, 0.75], tg: [14, 0.7], lid: [16, 1], br: [12, 0.8], ep: [11, 0.5], nz: [20, 0.8] };      // tail up, tail curled, jaw, tongue out, eyes narrowed, brows, ears pricked, nose
const CN = Object.keys(CH), C = Object.fromEntries(CN.map((k, i) => [k, i])), NC = CN.length;
const LEG = [      // his left is +x
  { n: 'FL', front: true, s: 1, b: ['scapL', 'farmL', 'foreL', 'wristL', 'ftoeL'] }, { n: 'FR', front: true, s: -1, b: ['scapR', 'farmR', 'foreR', 'wristR', 'ftoeR'] },
  { n: 'HL', front: false, s: 1, b: [null, 'thighL', 'shinL', 'hockL', 'htoeL'] }, { n: 'HR', front: false, s: -1, b: [null, 'thighR', 'shinR', 'hockR', 'htoeR'] }];
// when each paw comes down, of a stride: walking, trotting, galloping
const GAIT = { walk: [0.75, 0.25, 0, 0.5], trot: [0.5, 1, 0, 0.5], run: [0.55, 0.45, 1, 0.9] };
// A pose: numbers for the channels above (left out: nought, stood), and for each leg [across, along, paw's angle] from where it stands, or
// { free: [across, up, along] of the wrist or hock from the shoulder or hip, paw } for one that's off the floor. f, h: both front, both back
const POSES = {
  stand: {}, move: {},
  sit: { hy: -0.178, hz: 0.010, hp: -0.70, sp: 0.12, nk: -0.10, hd: 0.02, tl: 1.15, f: [0, 0.004, 0], h: [0.024, 0.112, -1.22] },
  beg: { hy: -0.178, hz: 0.010, hp: -0.76, sp: 0.10, nk: -0.34, hd: -0.26, tl: 1.2, br: 0.7, ep: 0.6, f: [0, 0.002, 0], h: [0.024, 0.112, -1.22] },
  lie: { hy: -0.190, hz: 0.0, hp: -0.06, sp: -0.02, nk: -0.02, hd: 0.06, tl: 0.10, f: [0.004, 0.135, -1.05], h: [0.020, 0.120, -1.30] },
  rest: { hy: -0.192, hz: 0.0, hp: -0.03, sp: 0.02, nk: 1.02, hd: 0.06, hz2: 0.012, tl: 0.02, lid: 0.55, f: [0.006, 0.140, -1.05], h: [0.024, 0.120, -1.30] },      // (flat out, chin on the floor)
  curl: { hy: -0.194, hz: 0.02, hx: -0.03, hp: 0.04, hr: -0.06, sp: 0.02, sw: 1.30, sr: 0.0, nk: 1.50, hd: 0.50, ny: 1.35, hr2: -0.10, tl: 0.05, tw: -2.6, lid: 1, f: [-0.03, 0.03, -1.05, 0.20], h: [0, 0.100, -1.30, 0.13] },      // (nose to tail, round to his left; the fourth number's how far both paws go that way)
  sniff: { hp: 0.26, hy: -0.012, sp: 0.06, nk: 1.28, hd: 0.50, hz2: 0.016, tl: 0.75, f: [0.006, 0.050, -0.18], h: [0, 0, 0] },
  eat: { hp: 0.28, hy: -0.014, sp: 0.06, nk: 1.32, hd: 0.62, hz2: 0.016, tl: 0.8, f: [0.008, 0.052, -0.2], h: [0, 0, 0] },
  up: { hy: -0.022, hz: -0.050, hp: -0.98, sp: -0.10, nk: -0.36, hd: 0.02, tl: 0.95, br: 0.5, ep: 0.6, h: [0.010, 0.022, -0.10], fr: { free: [0.006, -0.118, 0.030], paw: 1.0 } },
  bow: { hy: 0.012, hz: -0.02, hp: 0.44, sp: -0.10, nk: -0.10, hd: -0.12, tl: 1.55, ep: 0.8, f: [0.014, 0.135, -0.95], h: [0.012, -0.018, 0.10] },
  roll: { hy: -0.243, hp: -0.13, hr: 2.86, sp: 0.04, sr: 0.10, nk: 0.42, hd: 0.16, ny: 0.20, tl: 0.15, tg: 0.35, jaw: 0.20, lid: 0.35, fr: { free: [0.026, -0.058, 0.060], paw: 1.05 }, hi: { free: [0.050, -0.076, 0.055], paw: -0.3 } },
  held: { hy: -0.02, hp: -0.62, sp: 0.30, nk: -0.10, hd: 0.0, tl: -0.10, fr: { free: [0.0, -0.080, 0.052], paw: 1.6 }, hi: { free: [0.014, -0.100, 0.075], paw: 0.35 } },
  situp: { hy: -0.170, hz: -0.030, hp: -1.20, sp: -0.04, nk: -0.20, hd: -0.10, tl: 1.25, br: 0.7, ep: 0.6, h: [0.026, 0.100, -1.22], fr: { free: [-0.006, -0.110, 0.050], paw: 2.4 } },      // (sat up on his haunches, both front paws up: please?)
  land: { hy: -0.055, hp: 0.10, sp: 0.04, nk: 0.05, tl: 0.7, f: [0.006, 0.006, 0], h: [0.006, 0.02, 0] },      // (put down: his legs give a little)
};
const v3 = () => new THREE.Vector3();

// (the renderer only wants the list of matrices; quality.js looks at bones to see whether he's moved: one stand-in that says so)
class Bones extends THREE.Skeleton {
  constructor(n) { const b = new THREE.Bone(); super([b]); this.boneMatrices = new Float32Array(this.side(n) ** 2 * 4); this.n = n; this.boneTexture = null; }
  side(n) { return Math.ceil(sqrt(n * 4) / 4) * 4; }
  computeBoneTexture() { const s = this.side(this.n), t = new THREE.DataTexture(this.boneMatrices, s, s, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; this.boneTexture = t; return this; }
  update() { bonesMoved(this); }
}

// (what's just been worked out, into the list: number by number, as cutting out a piece to hand over made a new piece each time)
function four(Q, i) { Q[i] = E[0]; Q[i + 1] = E[1]; Q[i + 2] = E[2]; Q[i + 3] = E[3]; }
export class Body {
  constructor() {
    this.root = new THREE.Group(); this.root.name = 'teddy'; this.mesh = null; this.ready = false;
    this.P = new Float32Array(NC); this.Vl = new Float32Array(NC); this.T = new Float32Array(NC); this.O = new Float32Array(NC);      // (each number now, how fast it's going, where it's off to, and quick things laid on top)
    this.W = Float32Array.from(CN.map(k => CH[k][0])); this.Z = Float32Array.from(CN.map(k => CH[k][1]));
    this.want = { pose: 'stand', look: null, happy: 0, pant: 0, mouth: 0, lids: 0, ears: 0, wag: null, sniff: 0, lean: 0, leanY: 0, kick: 0, quick: 1 };
    this.t = random() * 20; this.ph = 0; this.speed = 0; this.gait = 0; this.run = 0; this.mv = 0; this.breath = 0; this.wagP = 0; this.wagA = 0; this.blinkT = 2; this.blink = 0; this.blinks = 0; this.shut = 0; this.gz = new Float32Array(4); this.sacT = 0;
    this.acts = []; this.F = LEG.map(() => ({ x: 0, y: 0, z: 0, u: -1, dur: 0.2, fx: 0, fy: 0, fz: 0, a: 0, free: 0, lx: 0, ly: 0, lz: 0, tx: 0, ty: 0, tz: 0, pw: 0, px: 0, py: 0, pz: 0, hit: 0 }));
    this.ears = [0, 0].map(() => ({ a: 0, b: 0, va: 0, vb: 0, a2: 0, b2: 0, a3: 0, b3: 0 })); this.hv = new Float32Array(9); this.tailS = new Float32Array(4); this.lastYaw = null; this.slope = 0; this.far = false; this.look2 = new Float32Array(3);
    if (KIT) this.dress(); else loadTeddy().then(() => this.dress(), (e) => console.warn('teddy', e));
  }
  // put his shape on (he's all here, just not to be seen, until it's arrived)
  dress() {
    if (this.ready || this.gone) return; const K = KIT, n = K.bones.length; this.n = n; this.id = {}; this.R = new Float32Array(n * 3); this.par = new Int16Array(n); K.bones.forEach(([name, p, at], i) => { this.id[name] = i; this.par[i] = p; this.R.set(at, i * 3); });
    this.X = Float32Array.from(this.R); this.Q = Q(n); this.sk = new Bones(n); const G = new THREE.BufferGeometry(); for (const k of Object.keys(K.geo.attributes)) G.setAttribute(k, K.geo.attributes[k]); G.setIndex(K.geo.index); G.boundingSphere = K.geo.boundingSphere.clone(); G.boundingBox = K.geo.boundingBox.clone(); G.userData.keep = true; G.setDrawRange(...K.near); this.kit = K;
    const m = this.mesh = new THREE.SkinnedMesh(G, K.mat); m.name = 'teddy'; m.bindMode = THREE.DetachedBindMode; m.bindMatrix.identity(); m.bindMatrixInverse.identity(); m.skeleton = this.sk; m.castShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.25, 0.02), 0.75); m.boundingBox = G.boundingBox; m.userData.live = true; this.root.add(m);
    // (his shadow's always drawn from the light one: it's the same shape on the floor)
    m.onBeforeShadow = () => { G.setDrawRange(...K.far); }; m.onAfterShadow = () => { G.setDrawRange(...(this.far ? K.far : K.near)); };
    const R = this.R, I = this.id; this.leg = LEG.map((L, i) => { const [s, a, b, c, t] = L.b.map(k => k == null ? -1 : I[k]), g = (k, j) => R[k * 3 + j], con = [g(t, 0), 0, g(t, 2) + (L.front ? 0.010 : 0.008)];
      const dx = g(c, 0) - g(a, 0), dy = g(c, 1) - g(a, 1), dz = g(c, 2) - g(a, 2), ll = dx * dx + dy * dy + dz * dz, ex = g(b, 0) - g(a, 0), ey = g(b, 1) - g(a, 1), ez = g(b, 2) - g(a, 2), k = (ex * dx + ey * dy + ez * dz) / ll, l = 1 / hypot(ex - k * dx, ey - k * dy, ez - k * dz);
      return { ...L, i, sc: s, a, b, c, t, up: L.front ? I.chest : I.hips, con, pole: [(ex - k * dx) * l, (ey - k * dy) * l, (ez - k * dz) * l], la: hypot(ex, ey, ez), lb: hypot(g(c, 0) - g(b, 0), g(c, 1) - g(b, 1), g(c, 2) - g(b, 2)), wr: [g(c, 0) - g(t, 0), g(c, 1) - g(t, 1), g(c, 2) - g(t, 2)], toe: [g(t, 0) - con[0], g(t, 1), g(t, 2) - con[2]] }; });
    this.ta = [0, -(R[I.tail3 * 3 + 2] - R[I.tail1 * 3 + 2]), R[I.tail3 * 3 + 1] - R[I.tail1 * 3 + 1]]; { const l = hypot(this.ta[1], this.ta[2]); this.ta[1] /= l; this.ta[2] /= l; }      // (what his tail wags about: square to it and to his sides)
    this.ready = true; this.snap = true;
  }
  dispose() { this.gone = true; if (this.root.parent) this.root.parent.remove(this.root); if (this.sk) this.sk.dispose(); if (this.mesh) this.mesh.geometry.dispose(); this.mesh = null; this.ready = false; }

  act(name, o = {}) { const D = ACTS[name]; if (!D) return null; const was = this.acts.find(a => a.name === name); if (was) { if (o.again) was.t = 0; return was; } const a = { name, t: 0, dur: o.dur || D.dur, D, ...o }; this.acts.push(a); return a; }
  doing(name) { for (const a of this.acts) if (!name || a.name === name) return a; return null; }
  stopAct(name) { for (const a of this.acts) if (!name || a.name === name) a.t = max(a.t, a.dur - 0.25); }

  // where a bit of him is now, in the world
  at(bone, x, y, z, out) { if (!this.ready) return out.set(x, y, z).applyQuaternion(this.root.quaternion).add(this.root.position); const i = this.id[bone]; rot(this.Q, i * 4, x - this.R[i * 3], y - this.R[i * 3 + 1], z - this.R[i * 3 + 2]); return out.set(V[0] + this.X[i * 3], V[1] + this.X[i * 3 + 1], V[2] + this.X[i * 3 + 2]).applyQuaternion(this.root.quaternion).add(this.root.position); }
  joint(bone, out) { const i = this.id[bone] * 3; return this.at(bone, this.R[i], this.R[i + 1], this.R[i + 2], out); }
  turn(bone, out) { const i = this.id[bone] * 4; return out.set(this.Q[i], this.Q[i + 1], this.Q[i + 2], this.Q[i + 3]).premultiply(this.root.quaternion); }
  // (out of the world, into his own space)
  toMe(x, y, z) { const r = this.root.position, c = cos(this.yaw), s = sin(this.yaw), dx = x - r.x, dz = z - r.z; V[0] = dx * c - dz * s; V[1] = y - r.y; V[2] = dx * s + dz * c; }

  // s: { x, y, z, yaw, speed, floor(x, z), lean (the slope he's on), held (in someone's arms: no floor), eye (the camera, for how far off he is) }
  step(dt, s) {
    this.t += dt; const snap = this.snap || !this.ready; if (!this.ready) { this.root.position.set(s.x, s.y, s.z); this.root.rotation.y = this.yaw = s.yaw; return; }
    if (dt > 0.05 && !snap) dt = 0.05; this.root.position.set(s.x, s.y, s.z); this.root.rotation.y = this.yaw = s.yaw; const w = this.want, T = this.T, O = this.O, P = this.P, t = this.t; this.lean = s.lean || 0;
    T.fill(0); O.fill(0); this.speed += (abs(s.speed) - this.speed) * (snap ? 1 : 1 - exp(-dt * 14)); const sp = this.speed, mv = s.held ? 0 : ss(0.03, 0.16, abs(s.speed)); this.mv = mv;
    const name = s.held ? 'held' : mv > 0.5 ? 'move' : POSES[w.pose] ? w.pose : 'stand', D = POSES[name]; if (name !== this.name) { this.was = this.name; this.name = name; this.nameT = 0; } this.nameT += dt;
    for (const k in D) { const i = C[k]; if (i !== undefined) T[i] = D[k]; } if (name === 'curl' && this.side < 0) for (let i = 0; i < FLIP.length; i++) T[C[FLIP[i]]] = -T[C[FLIP[i]]]; this.pose = D;
    // ---- standing and lying about: never quite still
    const idle = name === 'stand' ? 1 : name === 'sit' || name === 'beg' ? 0.7 : 0.25; T[C.ny] += (sin(t * 0.37) * 0.10 + sin(t * 0.83 + 1) * 0.05) * idle; T[C.hd] += sin(t * 0.61) * 0.035 * idle; T[C.hx] += sin(t * 0.47) * 0.006 * (name === 'stand' ? 1 : 0); T[C.hr] += sin(t * 0.47 + 0.4) * 0.02 * (name === 'stand' ? 1 : 0);
    this.gaits(dt, s, sp, mv);
    this.eyes(dt, name, mv, snap); this.mood(name, mv);
    // ---- things he does once. (a paw's only held up for as long as something's holding it up: every one's let go of first, so if he walks
    // off half way through a scratch his back leg comes down with him, and doesn't stay up by his ear)
    if (this.override) this.override.fill(null);
    for (let i = this.acts.length - 1; i >= 0; i--) { const a = this.acts[i]; a.t += dt; if (a.t >= a.dur || (mv > 0.6 && !a.D.moving)) { this.acts.splice(i, 1); if (a.end) a.end(); continue; } a.D.do(this, a.t / a.dur, a, T, O, dt); }
    this.springs(dt, mv, snap); this.winks(dt);
    this.breath += dt * TAU * (w.pant > 0.3 ? 3.4 : mv > 0.5 ? 1.6 : name === 'curl' || name === 'rest' ? 0.28 : 0.42);
    this.solve(dt, s, snap, name); this.snap = false;
    if (s.eye) { const d = hypot(s.eye.x - s.x, s.eye.y - s.y - 0.25, s.eye.z - s.z), far = this.far ? d > 5.4 : d > 6; if (far !== this.far) { this.far = far; this.mesh.geometry.setDrawRange(...(far ? this.kit.far : this.kit.near)); } }
  }

  // (each bit of it a piece of its own: all in one, some new thing he did, a yawn, a lie down, and the browser had to start again at making the lot of it quick)
  eyes(dt, name, mv, snap) {
    const w = this.want, T = this.T, P = this.P;
    // ---- what he's looking at: his eyes get there first, then his head, then his neck
    let eyeY = 0, eyeP = 0; const lk = w.look;
    if (lk && name !== 'sniff' && name !== 'eat' && name !== 'curl' && name !== 'rest' && name !== 'roll') { const I = this.id; this.toMe(lk.x, lk.y, lk.z); const hx = this.X[I.head * 3], hy = this.X[I.head * 3 + 1] + 0.03, hz = this.X[I.head * 3 + 2], ty = atan2(V[0] - hx, V[2] - hz), tp = -atan2(V[1] - hy, hypot(V[0] - hx, V[2] - hz)) , body = P[C.hw] + P[C.sw], k = (w.lookK ?? 1) * (mv > 0.5 ? 0.45 : 1);
      const yy = clamp(wrap(ty - body), -1.25, 1.25), pp = clamp(tp, -0.95, 0.75); T[C.ny] = mix(T[C.ny], yy, k * (abs(wrap(ty)) > 2.5 ? 0.2 : 1)); T[C.hd] = mix(T[C.hd], pp, k); T[C.nk] = mix(T[C.nk], T[C.nk] * 0.45 + pp * 0.5, k); eyeY = clamp((yy - P[C.ny]) * 0.8, -0.24, 0.24); eyeP = clamp((pp - P[C.hd]) * 0.8, -0.16, 0.16); }
    if ((this.sacT -= dt) <= 0) { this.sacT = rnd(0.6, 2.6); const g = this.gz; g[2] = lk ? rnd(-0.04, 0.04) : rnd(-0.16, 0.16); g[3] = lk ? rnd(-0.03, 0.03) : rnd(-0.08, 0.08); }
    { const g = this.gz, k = snap ? 1 : 1 - exp(-dt * 32); g[0] += (eyeY + g[2] - g[0]) * k; g[1] += (eyeP + g[3] - g[1]) * k; }
  }
  mood(name, mv) {
    const w = this.want, T = this.T, O = this.O, t = this.t;
    // ---- mood: tail, ears, mouth, eyes
    const happy = w.happy; T[C.tl] += (name === 'curl' || name === 'rest' || name === 'roll' || name === 'held' ? 0.15 : 0.62) * happy + (mv > 0.5 ? 0.42 : 0); T[C.ep] += w.ears; T[C.lid] = max(T[C.lid], w.lids); T[C.jaw] += w.mouth * 0.55;
    if (w.pant > 0) { const b = sin(this.breath) * 0.5 + 0.5; T[C.jaw] += w.pant * (0.21 + 0.06 * b); T[C.tg] += w.pant * (0.80 + 0.12 * b); T[C.hd] += w.pant * -0.05; O[C.hy] += w.pant * 0.0016 * sin(this.breath); }
    if (w.sniff > 0 || name === 'sniff') { const k = max(w.sniff, name === 'sniff' ? 0.8 : 0), q = max(0, sin(t * 26)) * (0.5 + 0.5 * sin(t * 2.3)); O[C.nz] += k * q; O[C.hd] += k * q * 0.02; if (name === 'sniff') { O[C.ny] += sin(t * 1.25) * 0.22 + sin(t * 3.1) * 0.05; O[C.hz2] += sin(t * 2.1) * 0.006; } }
    if (name === 'eat') { const q = sin(t * 13); O[C.hd] += 0.05 * q; O[C.jaw] += 0.16 + 0.16 * q; O[C.ny] += sin(t * 3.4) * 0.06; }
    // leaning in to a stroke, and a back leg that goes by itself when you've found the spot
    T[C.hr] += w.lean * 0.20; T[C.hx] += w.lean * 0.012; T[C.hr2] += w.lean * 0.30; T[C.ny] += w.lean * -0.10; T[C.hd] += w.leanY;
  }
  springs(dt, mv, snap) {
    const w = this.want, T = this.T, P = this.P;
    // ---- the springs (in small enough steps to stay steady at any rate)
    const W = this.W, Z = this.Z, A = this.Vl, q = (w.quick || 1) * (mv > 0.5 ? 1.25 : 1); if (snap) { P.set(T); A.fill(0); } else for (let n = Math.ceil(dt / 0.012), h = dt / n; n > 0; n--) for (let i = 0; i < NC; i++) { const o = W[i] * q; A[i] += (o * o * (T[i] - P[i]) - 2 * Z[i] * o * A[i]) * h; P[i] += A[i] * h; }
  }
  winks(dt) {
    // ---- blinking: every few seconds, now and then twice
    if (this.shut > 0) { this.shut -= dt; const u = 1 - max(0, this.shut) / 0.17; this.blink = u < 0.36 ? ss(0, 0.36, u) : 1 - ss(0.42, 1, u); if (this.shut <= 0) { this.blink = 0; if (this.blinks > 0) { this.blinks--; this.blinkT = 0.07; } } }
    else if ((this.blinkT -= dt) <= 0) { this.shut = 0.17; if (!this.blinks) { this.blinks = random() < 0.22 ? 1 : 0; } this.blinkT = rnd(1.8, 5.5); }
  }
  // ---- where his paws go
  gaits(dt, s, sp, mv) {
    const T = this.T, O = this.O, tr = ss(0.62, 1.05, sp), rn = ss(1.75, 2.35, sp), k = this.snap ? 1 : 1 - exp(-dt * 6); this.gait += (tr - this.gait) * k; this.run += (rn - this.run) * k; const g = this.gait, r = this.run;
    const f = mv <= 0 ? 0 : clamp(mix(mix(1.15 + 1.25 * sp, 1.55 + 0.85 * sp, g), 1.95 + 0.42 * sp, r), 1.1, 3.7), duty = mix(mix(0.63, 0.46, g), 0.30, r); this.f = f; this.duty = duty; this.ph = (this.ph + f * dt) % 1; const ph = this.ph * TAU;
    if (mv > 0) {      // his body, over them: a nod to the walk, a bounce to the trot, and all of him bending and stretching in the gallop
      const wk = (1 - g) * mv, t = g * (1 - r) * mv, G = r * mv; O[C.hy] += wk * 0.0035 * cos(2 * ph + 0.6) + t * 0.010 * cos(2 * ph + 2.4) + G * 0.026 * cos(2 * ph - 2.6); O[C.hr] += wk * 0.045 * sin(ph + 0.5) + t * 0.018 * sin(ph); O[C.hw] += wk * 0.050 * sin(ph + 0.2) + t * 0.030 * sin(ph); O[C.sw] -= wk * 0.075 * sin(ph + 0.2) + t * 0.045 * sin(ph); O[C.hx] += wk * 0.005 * sin(ph + 0.5);
      T[C.hy] -= 0.004 * wk + 0.008 * t + 0.020 * G; O[C.nk] += wk * 0.045 * sin(2 * ph + 1.2) + t * 0.030 * sin(2 * ph + 0.6); O[C.hd] += wk * 0.02 * sin(2 * ph + 0.4) - t * 0.02 * sin(2 * ph); T[C.nk] += 0.05 * wk - 0.06 * t + 0.16 * G; T[C.hd] += 0.03 * wk - 0.02 * G; T[C.ep] -= 0.2 * G;
      const F = cos(ph - 0.55); O[C.hp] += G * (-0.20 * F + 0.10 * sin(ph - 0.2)); O[C.sp] += G * 0.40 * F; O[C.nk] -= G * 0.10 * F; T[C.sp] += 0.03 * G; }
    // turning: his back bends round into it, his head goes first
    const dy = this.lastYaw == null || !dt ? 0 : clamp(wrap(s.yaw - this.lastYaw) / dt, -6, 6); this.lastYaw = s.yaw; this.tr = (this.tr || 0) + (dy - (this.tr || 0)) * (this.snap ? 1 : 1 - exp(-dt * 9)); T[C.sw] += clamp(this.tr * 0.09, -0.34, 0.34); T[C.ny] += clamp(this.tr * 0.13, -0.5, 0.5); T[C.hr] -= clamp(this.tr * sp * 0.05, -0.16, 0.16);
    const c = cos(s.yaw), n = sin(s.yaw), vx = n * s.speed, vz = c * s.speed; this.cy = c; this.sy = n;
    for (let i = 0; i < 4; i++) { const L = this.leg[i], F = this.F[i], D = this.pose, d = L.front ? D.f : D.h, fr = L.front ? D.fr : D.hi, off = mix(mix(GAIT.walk[i], GAIT.trot[i], g), GAIT.run[i], r);
      const free = this.override && this.override[i] ? 1 : fr ? 1 : 0; F.free += (free - F.free) * (this.snap ? 1 : 1 - exp(-dt * (free ? 11 : 9)));
      let hx = L.con[0] + (d ? d[0] * L.s + (d[3] ? this.side < 0 ? -d[3] : d[3] : 0) : 0), hz = L.con[2] + (d ? d[1] : 0), tx = s.x + hx * c + hz * n, tz = s.z - hx * n + hz * c; F.want = d && mv < 0.5 ? d[2] : 0; const h = F.hit; F.hit = 0;
      if (this.snap || F.free > 0.6 || s.held) { F.x = tx; F.z = tz; F.y = s.held ? s.y : s.floor(tx, tz); F.u = -1; F.lift = 0; F.roll = 0; continue; }
      if (mv > 0) { const p = (this.ph + off) % 1;
        if (p < duty) { if (F.u >= 0) { F.u = -1; F.x = F.nx ?? tx; F.z = F.nz ?? tz; F.y = s.floor(F.x, F.z); F.hit = min(1, 0.3 + sp * 0.5); } F.lift = 0; F.roll = 0.62 * ss(0.62, 1, p / duty) * (0.6 + 0.5 * g); }
        else { const u = (p - duty) / (1 - duty); if (F.u < 0) { F.fx = F.x; F.fz = F.z; F.fy = F.y; } F.u = u; const tl = (1 - u) * (1 - duty) / f + duty / f * (L.front ? 0.50 : 0.46), a = s.yaw + this.tr * tl * 0.6, ca = cos(a), sa = sin(a); F.nx = s.x + vx * tl + hx * ca + hz * sa; F.nz = s.z + vz * tl - hx * sa + hz * ca;
          const e = ss(0, 0.94, u); F.x = mix(F.fx, F.nx, e); F.z = mix(F.fz, F.nz, e); F.y = mix(F.fy, s.floor(F.nx, F.nz), ss(0, 0.7, u)); F.lift = sin(Math.PI * Math.pow(u, 0.85)) * (L.front ? 0.040 : 0.034) * (0.7 + 0.35 * g + 0.55 * r) * (0.55 + 0.45 * mv); F.roll = 0.62 * (0.6 + 0.5 * g) * (1 - ss(0, 0.25, u)) + sin(Math.PI * min(1, u * 1.25)) * (0.85 + 0.35 * r); } }
      else {      // stood: a paw that's not where it'd be comfortable is lifted and put there, one (or an opposite pair) at a time
        if (F.u >= 0) { F.u += dt / F.dur; F.nx = tx; F.nz = tz; const u = min(1, F.u), e = ss(0, 1, u); F.x = mix(F.fx, tx, e); F.z = mix(F.fz, tz, e); F.y = mix(F.fy, s.floor(tx, tz), e); F.lift = sin(Math.PI * u) * F.hi; F.roll = sin(Math.PI * u) * 0.5; if (u >= 1) { F.u = -1; F.lift = F.roll = 0; F.hit = 0.25; } }
        else { F.lift = 0; F.roll = 0; const e = hypot(tx - F.x, tz - F.z), o = this.F[(i + 1) ^ 0 ? i ^ 1 : 1]; if (e > 0.035 && (o.u < 0 || o.u > 0.55) && !(this.F[i ^ 2].u >= 0 && this.F[i ^ 2].u < 0.3)) { F.u = 0; F.fx = F.x; F.fz = F.z; F.fy = F.y; F.dur = clamp(0.13 + e * 0.7, 0.14, 0.26); F.hi = clamp(0.012 + e * 0.16, 0.012, 0.045); } else F.y += (s.floor(F.x, F.z) - F.y) * (1 - exp(-dt * 30)); } }
      // (pushed aside, or put somewhere else: his paws can't be left further behind than his legs are long)
      const far = hypot(tx - F.x, tz - F.z), lim = 0.21 + 0.10 * r; if (far > lim) { const q = (far - lim) / far; if (far > 0.8) { F.x = tx; F.z = tz; } else { F.x += (tx - F.x) * q; F.z += (tz - F.z) * q; } }
    }
  }

  // ---- everything on to the bones
  b(i, x, y, z) { eul(0, x, y, z); this.hang(i); }      // (bone i, turned this much from what it hangs from)
  hang(i, ax = 0, ay = 0, az = 0) { const p = this.par[i], X = this.X, R = this.R, Q = this.Q; qmul(Q, i * 4, Q, p * 4, E, 0); rot(Q, p * 4, R[i * 3] - R[p * 3] + ax, R[i * 3 + 1] - R[p * 3 + 1] + ay, R[i * 3 + 2] - R[p * 3 + 2] + az); X[i * 3] = X[p * 3] + V[0]; X[i * 3 + 1] = X[p * 3 + 1] + V[1]; X[i * 3 + 2] = X[p * 3 + 2] + V[2]; }
  solve(dt, s, snap, name) {
    const P = this.P, O = this.O, X = this.X, QQ = this.Q, R = this.R, I = this.id, g = (k) => P[C[k]] + O[C[k]], t = this.t, w = this.want; let i = I.hips;
    // hips and back. Rolled over, he turns about the middle of himself, not his backbone
    const hp = g('hp') + this.lean, hr = g('hr'), hw = g('hw'), sp = g('sp'), sw = g('sw'), sr = g('sr'), wg = this.tailS[2]; eul(0, hp, hw + wg * 0.05, hr + wg * 0.035); four(QQ, i * 4); X[i * 3] = R[i * 3] + g('hx'); X[i * 3 + 1] = R[i * 3 + 1] + g('hy'); X[i * 3 + 2] = R[i * 3 + 2] + g('hz');
    if (abs(hr) > 0.4) { const a = ss(0.4, 2.6, abs(hr)); X[i * 3] -= sin(hr) * 0.05 * (1 - a * 0.6); }
    const br = sin(this.breath); this.b(I.sp1, sp * 0.33, sw * 0.33 - wg * 0.03, sr * 0.33 - wg * 0.02); this.b(I.sp2, sp * 0.34, sw * 0.34, sr * 0.34); this.b(I.chest, sp * 0.33, sw * 0.33, sr * 0.33 - hr * 0.0); this.b(I.ribs, 0, 0, 0);
    // neck and head: pitched to the world, turned from his body
    const ch = hp + sp, over = abs(hr) > 1.3, nk = over ? g('nk') : g('nk') - ch, hd = over ? g('hd') : g('hd') - g('nk'), ny = g('ny'), tip = g('hr2'), out = g('hz2'), up = 1 - ss(0.9, 1.9, abs(hr)), lv = up * clamp(-(hr + sr) * 0.6, -0.5, 0.5); eul(0, nk * 0.5, ny * 0.28, lv * 0.3); this.hang(I.neck1); eul(0, nk * 0.5, ny * 0.30, lv * 0.3); this.hang(I.neck2, 0, 0, out); eul(0, hd, ny * 0.42, tip + lv * 0.4); this.hang(I.head);
    { const n = g('nz'); eul(0, -0.05 * n, 0.04 * n * sin(t * 31), 0); this.hang(I.nose, 0, 0.0016 * n, 0); }
    // jaw and tongue
    const tg = max(0, g('tg')), ov = ss(0.02, 0.34, tg), jaw = max(0, g('jaw'), 0.20 * ov); this.b(I.jaw, jaw, 0, 0); { const k = tg, o = min(k, 1), lick = this.lick || 0; eul(0, 0.02 - 0.15 * ov + 0.05 * o + jaw * 0.10, 0, 0); this.hang(I.tongue1, 0, 0.0022 * ov - 0.0014 * o, 0.017 * o + 0.012 * lick); eul(0, 0.16 * o - lick * 0.35, this.lickY || 0, 0); this.hang(I.tongue2, 0, 0, 0.007 * o + 0.004 * lick); eul(0, 0.62 * o - lick * 1.1, 0, 0); this.hang(I.tongue3, 0, 0, 0.006 * o); this.lick = 0; }
    // eyes and lids
    const G = this.gz, lidK = clamp(max(this.blink, g('lid')), 0, 1), sq = w.happy * 0.10; for (let e = 0; e < 2; e++) { const S = SIDES[e], L = this.kit.lid[S], AX = L.axis, ax = AX[0], ay = AX[1], az = AX[2], u = min(1, lidK + (1 - lidK) * sq * 0.5), l = min(1, lidK + (1 - lidK) * sq), push = 0.0007 * sin(Math.PI * min(1, u)) + 0.0004 * u, o = L.out;
      eul(0, G[1] , G[0], 0); this.hang(I[EYE[e]]); axq(0, ax, ay, az, L.up * u - G[1] * -0.25 * (1 - u)); this.hang(I[LIDU[e]], o[0] * push, o[1] * push, o[2] * push); axq(0, ax, ay, az, L.up * u * 0.5); this.hang(I[LIDH[e]], o[0] * push * 0.7, o[1] * push * 0.7, o[2] * push * 0.7); axq(0, ax, ay, az, -L.low * l); this.hang(I[LIDL[e]], o[0] * push * 0.7, o[1] * push * 0.7, o[2] * push * 0.7);
      const b = g('br') + (S === 'L' ? 1 : -1) * tip * 0.6 + (S === 'L' ? 1 : -1) * G[0] * 1.2; eul(0, 0, 0, 0); this.hang(I[BROW[e]], 0, clamp(b, -1.2, 1.4) * 0.0042 - u * 0.0014 * (1 - this.blink), 0); }
    this.earsAndTail(dt, s, snap, g, name);
    for (let k = 0; k < 4; k++) this.limb(this.leg[k], this.F[k], s, dt, snap);
    // ---- and into the matrices: turned about each joint from where it sits on the model
    const M = this.sk.boneMatrices; let h = 0; const rb = 1 + 0.020 * br + (w.pant > 0.3 ? 0.012 * br : 0);
    for (i = 0; i < this.n; i++) { const a = QQ[i * 4], b = QQ[i * 4 + 1], c = QQ[i * 4 + 2], d = QQ[i * 4 + 3], x = R[i * 3], y = R[i * 3 + 1], z = R[i * 3 + 2], o = i * 16, k = i === I.ribs ? rb : 1; h += a * 1.7 + b * 2.3 + c * 3.1 + X[i * 3 + 1];
      const m0 = (1 - 2 * (b * b + c * c)) * k, m1 = 2 * (a * b + c * d) * k, m2 = 2 * (a * c - b * d) * k, m4 = 2 * (a * b - c * d) * k, m5 = (1 - 2 * (a * a + c * c)) * k, m6 = 2 * (b * c + a * d) * k, m8 = 2 * (a * c + b * d), m9 = 2 * (b * c - a * d), m10 = 1 - 2 * (a * a + b * b);
      M[o] = m0; M[o + 1] = m1; M[o + 2] = m2; M[o + 3] = 0; M[o + 4] = m4; M[o + 5] = m5; M[o + 6] = m6; M[o + 7] = 0; M[o + 8] = m8; M[o + 9] = m9; M[o + 10] = m10; M[o + 11] = 0; M[o + 12] = X[i * 3] - (m0 * x + m4 * y + m8 * z); M[o + 13] = X[i * 3 + 1] - (m1 * x + m5 * y + m9 * z); M[o + 14] = X[i * 3 + 2] - (m2 * x + m6 * y + m10 * z); M[o + 15] = 1; }
    this.sk.bones[0].matrixWorld.elements[0] = h;
  }
  // a leg: from the shoulder or hip down to a paw that's where it is. It bends the way his do (elbows back, knees forward)
  limb(L, F, s, dt, snap) {
    const X = this.X, QQ = this.Q, R = this.R, A = L.a * 3, B = L.b * 3, K = L.c * 3, up = L.up; let fz = 0;
    const lift = F.lift || 0; this.toMe(F.x, F.y, F.z); let gx = V[0], gy = V[1] + lift, gz = V[2]; if (s.held) gy = 0; const fk = 1 - exp(-dt * 16); F.a = snap ? F.want : F.a + (F.want - F.a) * fk; const pa = F.a + (F.roll || 0);
    if (L.sc >= 0) { fz = clamp((gz - (X[up * 3 + 2] + L.con[2] - R[up * 3 + 2])) * 2.0, -0.34, 0.34) * (1 - F.free); eul(0, -fz, 0, 0); this.hang(L.sc); eul(0, 0, 0, 0); this.hang(L.a); } else { eul(0, 0, 0, 0); this.hang(L.a); }
    // where the wrist (or hock) has to be: over a planted paw (which rocks on the ball of it), or wherever he's holding it
    const c = cos(pa), n = sin(pa), wy = L.wr[1] * c - L.wr[2] * n, wz = L.wr[1] * n + L.wr[2] * c; let tx = gx + L.toe[0] + L.wr[0], ty = gy + max(L.toe[1] + wy, L.front ? 0.028 : 0.030), tz = gz + L.toe[2] + wz; const v = F.free, q = this.override && this.override[L.i], D = q || (L.front ? this.pose.fr : this.pose.hi);
    if (v > 0.001) { if (D) { const f = D.free; F.tx = f[0] * L.s; F.ty = f[1]; F.tz = f[2]; F.pw = D.paw || 0; F.wd = !!D.world; if (D.world) { this.toMe(D.world.x, D.world.y, D.world.z); F.tx = V[0]; F.ty = V[1]; F.tz = V[2]; } } const e = snap ? 1 : 1 - exp(-dt * 14); F.lx += (F.tx - F.lx) * e; F.ly += (F.ty - F.ly) * e; F.lz += (F.tz - F.lz) * e;
      if (F.wd) { V[0] = F.lx; V[1] = F.ly; V[2] = F.lz; } else { rot(QQ, up * 4, F.lx, F.ly, F.lz); V[0] += X[A]; V[1] += X[A + 1]; V[2] += X[A + 2]; } tx = mix(tx, V[0], v); ty = mix(ty, V[1], v); tz = mix(tz, V[2], v); }
    else { inv(QQ, up * 4, tx - X[A], ty - X[A + 1], tz - X[A + 2]); F.lx = V[0]; F.ly = V[1]; F.lz = V[2]; F.wd = false; }
    let dx = tx - X[A], dy = ty - X[A + 1], dz = tz - X[A + 2], d = hypot(dx, dy, dz) || 1e-4; const la = L.la, lb = L.lb, D2 = clamp(d, abs(la - lb) + 0.004, (la + lb) * 0.9985); dx /= d; dy /= d; dz /= d;
    // (which way it bends: like a hinge across him, elbows behind the leg and knees in front of it whichever way the leg's reaching, so it can't flip over)
    rot(QQ, up * 4, L.front ? 1 : -1, 0, 0); const hx = V[0], hy = V[1], hz = V[2], sp = L.pole[0] / (hypot(L.pole[1], L.pole[2]) || 1) * (L.front ? 1 : -1); let px = hy * dz - hz * dy + hx * sp, py = hz * dx - hx * dz + hy * sp, pz = hx * dy - hy * dx + hz * sp; const e = px * dx + py * dy + pz * dz; px -= e * dx; py -= e * dy; pz -= e * dz; const l = 1 / (hypot(px, py, pz) || 1); px *= l; py *= l; pz *= l;
    const ca = clamp((la * la + D2 * D2 - lb * lb) / (2 * la * D2), -1, 1), sa = sqrt(1 - ca * ca), ux = dx * ca + px * sa, uy = dy * ca + py * sa, uz = dz * ca + pz * sa; X[B] = X[A] + ux * la; X[B + 1] = X[A + 1] + uy * la; X[B + 2] = X[A + 2] + uz * la; X[K] = X[A] + dx * D2; X[K + 1] = X[A + 1] + dy * D2; X[K + 2] = X[A + 2] + dz * D2;
    const nx = dy * pz - dz * py, ny = dz * px - dx * pz, nz = dx * py - dy * px, r = L.rn || (L.rn = (() => { const ex = R[K] - R[A], ey = R[K + 1] - R[A + 1], ez = R[K + 2] - R[A + 2], p = L.pole; return [ey * p[2] - ez * p[1], ez * p[0] - ex * p[2], ex * p[1] - ey * p[0]]; })());
    basis(BA, R[B] - R[A], R[B + 1] - R[A + 1], R[B + 2] - R[A + 2], r[0], r[1], r[2]); basis(BB, ux, uy, uz, nx, ny, nz); between(QQ, L.a * 4); basis(BA, R[K] - R[B], R[K + 1] - R[B + 1], R[K + 2] - R[B + 2], r[0], r[1], r[2]); basis(BB, X[K] - X[B], X[K + 1] - X[B + 1], X[K + 2] - X[B + 2], nx, ny, nz); between(QQ, L.b * 4);
    // the paw: flat to the floor, or following on from the leg
    eul(0, pa + this.lean * 0.7 * (1 - v), 0, 0); if (v > 0.001) { eul(4, F.pw, 0, 0); qmul(E, 8, QQ, L.b * 4, E, 4); let k = E[0] * E[8] + E[1] * E[9] + E[2] * E[10] + E[3] * E[11], sg = k < 0 ? -1 : 1, m = 0; for (let j = 0; j < 4; j++) { E[j] = E[j] * (1 - v) + E[8 + j] * v * sg; m += E[j] * E[j]; } m = 1 / sqrt(m); for (let j = 0; j < 4; j++) E[j] *= m; } four(QQ, L.c * 4);
    const T = L.t, sw = F.u >= 0 ? 1 : 0; F.cu = (F.cu || 0) + (((sw ? 0.35 * sin(Math.PI * F.u) : 0) + v * 0.35) - (F.cu || 0)) * (snap ? 1 : 1 - exp(-dt * 30)); const back = F.a + (F.roll || 0) * (sw ? 0.35 : 1); eul(4, -back * (1 - v) + F.cu, 0, 0); qmul(QQ, T * 4, QQ, L.c * 4, E, 4); rot(QQ, L.c * 4, R[T * 3] - R[K], R[T * 3 + 1] - R[K + 1], R[T * 3 + 2] - R[K + 2]); X[T * 3] = X[K] + V[0]; X[T * 3 + 1] = X[K + 1] + V[1]; X[T * 3 + 2] = X[K + 2] + V[2];
  }
  // ---- ears and tail: hung from him, and swung about by the rest of him
  earsAndTail(dt, s, snap, g, name) {
    const I = this.id, X = this.X, QQ = this.Q, R = this.R, H = this.hv, hx = X[I.head * 3], hy = X[I.head * 3 + 1], hz = X[I.head * 3 + 2], c = this.cy, n = this.sy, wx = s.x + hx * c + hz * n, wy = s.y + hy, wz = s.z - hx * n + hz * c; const d = max(dt, 1e-3);
    let ax = 0, ay = 0, az = 0; if (snap || hypot(wx - H[0], wz - H[2]) > 0.5) { H[0] = wx; H[1] = wy; H[2] = wz; H[3] = H[4] = H[5] = 0; } else { const vx = (wx - H[0]) / d, vy = (wy - H[1]) / d, vz = (wz - H[2]) / d, k = 1 - exp(-dt * 30), ox = H[3], oy = H[4], oz = H[5]; H[3] += (vx - ox) * k; H[4] += (vy - oy) * k; H[5] += (vz - oz) * k; ax = clamp((H[3] - ox) / d, -25, 25); ay = clamp((H[4] - oy) / d, -25, 25); az = clamp((H[5] - oz) / d, -25, 25); H[0] = wx; H[1] = wy; H[2] = wz; }
    const lx = ax * c - az * n, lz = ax * n + az * c; inv(QQ, I.head * 4, lx, ay + 9.8, lz); const gx = -V[0], gy = -V[1], gz = -V[2], ep = g('ep');      // (which way 'down' feels, to an ear)
    for (let e = 0; e < 2; e++) { const E0 = this.ears[e], sd = e ? -1 : 1, S = SIDES[e], m = max(1.5, hypot(gx, gy, gz)); let bT = clamp(atan2(-gz, -gy + 2) * 0.8, -1.1, 1.1), aT = clamp(atan2(gx, max(-gy, -4) + 2) * 0.8 * sd, -0.05, 1.35);
      if (snap) { E0.a = E0.a2 = E0.a3 = aT; E0.b = E0.b2 = E0.b3 = bT; E0.va = E0.vb = 0; } else for (let q = Math.ceil(dt / 0.012), h = dt / q; q > 0; q--) { const wn = 13 * sqrt(clamp(m / 9.8, 0.5, 2)); E0.va += (wn * wn * (aT - E0.a) - 2 * 0.30 * wn * E0.va) * h; E0.vb += (wn * wn * (bT - E0.b) - 2 * 0.30 * wn * E0.vb) * h; E0.a += E0.va * h; E0.b += E0.vb * h; if (E0.a < -0.04) { E0.a = -0.04; E0.va *= -0.25; } const k = 1 - exp(-h * 16); E0.a2 += (E0.a - E0.a2) * k; E0.b2 += (E0.b - E0.b2) * k; E0.a3 += (E0.a2 - E0.a3) * k; E0.b3 += (E0.b2 - E0.b3) * k; }
      eul(0, E0.b * 0.42 - ep * 0.10, 0, sd * (E0.a * 0.42 + max(0, ep) * 0.13)); this.hang(I[EAR1[e]], 0, max(0, ep) * 0.004, 0); eul(0, E0.b2 * 0.40 + ep * 0.05, 0, sd * (E0.a2 * 0.40 - max(0, ep) * 0.05)); this.hang(I[EAR2[e]]); eul(0, E0.b3 * 0.55 - E0.b2 * 0.15, 0, sd * (E0.a3 * 0.55 - E0.a2 * 0.15)); this.hang(I[EAR3[e]]); }
    // the tail: wagged from the hips, each bit of it a moment after the one before
    const w = this.want, T = this.tailS, lie = name === 'lie' || name === 'rest' || name === 'curl' || name === 'held' || name === 'roll', wag = w.wag ?? (0.14 + 0.86 * w.happy) * (name === 'curl' ? 0 : name === 'rest' ? 0.25 : 1); this.wagA += (wag - this.wagA) * (snap ? 1 : 1 - exp(-dt * 4)); const A = this.wagA; this.wagP += dt * TAU * (1.1 + 2.0 * A); const p = this.wagP, amp = (0.10 + 0.42 * A) * (lie ? 0.55 : 1); T[2] = sin(p) * A * (lie ? 0.3 : 1); T[3] = sin(p + 0.5);
    const tl = g('tl'), tc = g('tc'), tw = g('tw'), ty = this.ta[1], tz = this.ta[2]; for (let i = 0; i < 5; i++) { eul(4, tl * TK[i] + tc * 0.24, 0, 0); axq(8, 0, ty, tz, sin(p - i * 0.55) * amp * TW[i] - this.tr * 0.03 + tw * 0.2); qmul(E, 0, E, 4, E, 8); const b = I[TN[i]], o = b * 3; this.hang(b);
      // (and it lies along the floor, not in it)
      if (!s.held && i < 5) { const nx = i < 4 ? I[TN[i + 1]] * 3 : -1, ex = nx < 0 ? 0.002 : R[nx] - R[o], ey = nx < 0 ? -0.010 : R[nx + 1] - R[o + 1], ez = nx < 0 ? -0.027 : R[nx + 2] - R[o + 2]; rot(QQ, b * 4, ex, ey, ez); const y = X[o + 1] + V[1], l = hypot(V[1], V[2]), lo = 0.026; if (y < lo && l > 1e-4) { const a0 = atan2(V[1], -V[2]), a1 = Math.asin(clamp((lo - X[o + 1]) / l, -1, 1)); axq(0, 1, 0, 0, clamp(a1 - a0, 0, 2.6)); E.copyWithin(4, 0, 4); E[8] = QQ[b * 4]; E[9] = QQ[b * 4 + 1]; E[10] = QQ[b * 4 + 2]; E[11] = QQ[b * 4 + 3]; qmul(QQ, b * 4, E, 4, E, 8); } } }
  }
}
const SIDES = ['L', 'R'], EYE = ['eyeL', 'eyeR'], LIDU = ['liduL', 'liduR'], LIDH = ['lidhL', 'lidhR'], LIDL = ['lidlL', 'lidlR'], BROW = ['browL', 'browR'], EAR1 = ['ear1L', 'ear1R'], EAR2 = ['ear2L', 'ear2R'], EAR3 = ['ear3L', 'ear3R'], TN = ['tail1', 'tail2', 'tail3', 'tail4', 'tail5'], TK = [0.46, 0.24, 0.14, 0.09, 0.07], TW = [0.62, 0.42, 0.40, 0.42, 0.45], FLIP = ['hx', 'hr', 'sw', 'sr', 'ny', 'hr2', 'tw'];

// ---------------------------------------------------------------------------------------------------- things he does once. u: how far through (0 to 1)
const ACTS = {
  shake: { dur: 1.35, do(b, u, a, T, O) { const k = bump(u, 0.18, 0.78), q = b.t * TAU * 5.2; T[C.nk] += 0.25 * k; T[C.lid] = max(T[C.lid], 0.8 * k); T[C.hy] -= 0.012 * k; const h = ss(0.05, 0.25, u) * (1 - ss(0.62, 0.86, u)), m = ss(0.15, 0.4, u) * (1 - ss(0.72, 0.94, u)), r = ss(0.25, 0.5, u) * (1 - ss(0.82, 1, u)); O[C.hr2] += 0.62 * h * sin(q); O[C.sr] += 0.30 * m * sin(q - 0.9); O[C.hr] += 0.17 * r * sin(q - 1.8); O[C.ep] += 0.4 * h; if (b.tailS) O[C.tl] += 0.3 * r; } },
  stretch: { dur: 2.6, do(b, u, a, T) { const k = bump(u, 0.28, 0.72); if (k > 0.05) b.lend('bow', k, T); T[C.lid] = max(T[C.lid], 0.5 * k); T[C.jaw] += 0.42 * bump((u - 0.3) / 0.45, 0.3, 0.7) * (u > 0.3 && u < 0.75 ? 1 : 0); } },
  yawn: { dur: 1.9, do(b, u, a, T) { const k = bump(u, 0.35, 0.68); T[C.jaw] += 0.62 * k; T[C.tg] += 0.45 * k; T[C.hd] -= 0.30 * k; T[C.lid] = max(T[C.lid], ss(0.2, 0.45, u) * (1 - ss(0.7, 0.95, u))); T[C.ep] -= 0.5 * k; } },
  bark: { dur: 0.34, moving: true, do(b, u, a, T, O) { const k = sin(Math.PI * min(1, u * 1.15)); O[C.jaw] += 0.50 * max(0, k); O[C.hd] -= 0.16 * k; O[C.nk] -= 0.07 * k; O[C.hz2] += 0.010 * k; O[C.hy] += 0.006 * k; O[C.sp] -= 0.05 * k; O[C.ep] += 0.35 * k; } },
  tilt: { dur: 2.4, do(b, u, a, T) { const k = bump(u, 0.16, 0.84), s = a.side || (a.side = random() < 0.5 ? 1 : -1); T[C.hr2] += 0.46 * k * s; T[C.ep] += 0.9 * k; T[C.br] += 0.8 * k; } },
  sneeze: { dur: 0.7, do(b, u, a, T, O) { const q = ss(0.0, 0.4, u) * (1 - ss(0.4, 0.5, u)), k = ss(0.4, 0.5, u) * (1 - ss(0.6, 1, u)); O[C.hd] += -0.22 * q + 0.42 * k; O[C.nk] += -0.08 * q + 0.24 * k; O[C.jaw] += 0.2 * k; T[C.lid] = max(T[C.lid], 1 - ss(0.7, 1, u)); } },
  lick: { dur: 0.9, moving: true, do(b, u, a, T, O) { const q = sin(u * TAU * 2 - 1.2) * 0.5 + 0.5, k = bump(u, 0.15, 0.85); T[C.jaw] += 0.24 * k; T[C.tg] += 0.75 * k * q; b.lick = k * q; O[C.hd] -= 0.10 * k * q; } },
  chew: { dur: 1.6, moving: true, do(b, u, a, T, O) { const k = bump(u, 0.1, 0.85), q = sin(b.t * 19); O[C.jaw] += k * (0.10 + 0.10 * q); O[C.hd] += k * 0.025 * q; T[C.ep] += 0.3 * k; } },
  nip: { dur: 0.5, moving: true, do(b, u, a, T, O) { O[C.jaw] += 0.36 * sin(Math.PI * min(1, u * 1.1)); } },      // (takes something, ever so gently)
  paw: { dur: 3.2, do(b, u, a, T) { const k = bump(u, 0.12, 0.88), s = a.side || 1, i = s > 0 ? 0 : 1; b.lift(i, k, a.five ? [0.004, -0.008, 0.110] : [0.004, -0.076, 0.094], a.five ? 0.45 : 0.30, a.at); T[C.hr] -= 0.10 * s * k; T[C.sr] -= 0.06 * s * k; T[C.hx] -= 0.012 * s * k; T[C.nk] -= (a.five ? 0.12 : 0) * k; T[C.ep] += 0.5 * k; T[C.br] += 0.5 * k; } },
  // ---- playing, waiting for you to throw it (teddyfetch.js)
  // a pretend growl: his head down, and a good shake of nothing at all
  growl: { dur: 1.55, do(b, u, a, T, O) { const k = bump(u, 0.12, 0.86), m = bump(clamp((u - 0.28) / 0.55, 0, 1), 0.2, 0.8), q = b.t * TAU * 4.2; T[C.nk] += 0.30 * k; T[C.hd] += 0.04 * k; T[C.br] -= 0.7 * k; T[C.ep] -= 0.45 * k; O[C.jaw] += k * (0.13 + 0.035 * sin(b.t * 51)); O[C.hr2] += 0.30 * m * sin(q); O[C.ny] += 0.34 * m * sin(q - 0.7); O[C.sr] += 0.10 * m * sin(q - 1.5); O[C.hw] += 0.05 * m * sin(q - 2.2); T[C.hy] -= 0.010 * k; T[C.tl] += 0.4 * k; } },
  // his whole back end going
  wiggle: { dur: 2.0, do(b, u, a, T, O) { const k = bump(u, 0.12, 0.88), q = b.t * TAU * 2.7; O[C.hw] += 0.17 * k * sin(q); O[C.sw] -= 0.19 * k * sin(q); O[C.hx] += 0.013 * k * sin(q); O[C.hr] += 0.07 * k * sin(q - 0.5); T[C.tl] += 0.5 * k; } },
  // three little jumps on the spot
  hop: { dur: 1.5, do(b, u, a, T, O) { const p = (u * 3) % 1, air = clamp((p - 0.24) / 0.60, 0, 1), h = 0.105 * 4 * air * (1 - air), c = sin(Math.PI * clamp(p / 0.24, 0, 1)) + 0.8 * sin(Math.PI * clamp((p - 0.84) / 0.16, 0, 1)); O[C.hy] += h - 0.030 * c; O[C.hp] -= 0.20 * sin(Math.PI * air) * (1 - air * 0.8); O[C.ep] += 0.8 * (air > 0 && air < 1 ? 0.5 - air : 0); O[C.nk] -= 0.10 * sin(Math.PI * air); T[C.tl] += 0.4; for (let i = 0; i < 4; i++) { const F = b.F[i], q = max(0, h - (i < 2 ? 0 : 0.018)); F.lift += q; F.roll += 0.5 * min(1, q * 14); } } },
  // got hold of something heavy, and going backwards with it: head low, haunches down, a heave every so often
  tug: { dur: 1e9, moving: true, do(b, u, a, T, O) { const k = min(1, a.t / 0.3, (a.dur - a.t) / 0.25), q = b.t * TAU * 1.35, h = Math.pow(max(0, sin(q)), 2); T[C.nk] += 0.62 * k; T[C.hd] -= 0.10 * k; T[C.jaw] += 0.24 * k; T[C.hy] -= 0.022 * k; T[C.hz] -= 0.016 * k; T[C.hp] -= 0.07 * k; T[C.br] -= 0.4 * k; O[C.hz] -= 0.018 * h * k; O[C.nk] -= 0.10 * h * k; O[C.ny] += 0.10 * sin(q * 0.5) * k; T[C.tl] += 0.45 * k; } },
  // (found the spot: a back leg that goes all by itself)
  kick: { dur: 1.5, do(b, u, a, T, O) { const k = bump(u, 0.12, 0.8), s = a.side || 1, i = s > 0 ? 2 : 3, q = sin(b.t * TAU * 6.4), r = b.name === 'roll'; if (r) b.lift(i, k, [0.050, -0.080 + 0.020 * q, 0.052 + 0.030 * q], -0.3); else if (b.name !== 'held' && b.name !== 'lie') b.lift(i, k, [0.040, (b.name === 'sit' ? -0.030 : -0.120) + 0.014 * q, 0.070 + 0.022 * q], 0.5); O[C.hy] += 0.0014 * q * k; T[C.sw] += (r ? 0.16 : 0.10) * s * k; T[C.ny] += 0.12 * s * k; } },
  scratch: { dur: 2.9, do(b, u, a, T, O) { const k = bump(u, 0.18, 0.84), s = a.side || (a.side = random() < 0.5 ? 1 : -1), i = s > 0 ? 2 : 3, q = sin(b.t * TAU * 6.2); b.lift(i, k, [0.052, 0.012 + 0.010 * q * k, 0.148 + 0.016 * q * k], 0.55); T[C.hr] -= 0.24 * s * k; T[C.sw] += 0.42 * s * k; T[C.ny] += 0.45 * s * k; T[C.hr2] += 0.55 * s * k; T[C.nk] += 0.38 * k; T[C.hd] += 0.30 * k; T[C.lid] = max(T[C.lid], 0.7 * k); O[C.hr2] += 0.03 * q * k; O[C.hy] += 0.0018 * q * k; } },
};
// (an action that borrows a whole pose for a while: its numbers, this much of them)
Body.prototype.lend = function (name, k, T) { const D = POSES[name], M = this.pose; for (const c in D) { const i = C[c]; if (i !== undefined) T[i] = mix(T[i], D[c], k); } if (k > 0.35) this.pose = { ...M, f: D.f, h: D.h, fr: undefined, hi: undefined }; };
// (a paw held up: where its wrist goes, from the shoulder; or `at`: somewhere in the world)
Body.prototype.lift = function (i, k, free, paw, at) { const o = this.override || (this.override = [null, null, null, null]), h = this.held_ || (this.held_ = [0, 1, 2, 3].map(() => ({ free: [0, 0, 0], paw: 0, world: null, t: 0 }))); if (k > 0.12) { const q = h[i]; q.free[0] = free[0]; q.free[1] = free[1]; q.free[2] = free[2]; q.paw = paw; q.world = at || null; o[i] = q; } else o[i] = null; };
export { POSES, ACTS, CH };
