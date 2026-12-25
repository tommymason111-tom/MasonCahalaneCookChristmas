// A CROWD: a couple of dozen of the neighbours at once, for less than two of them cost done in full. The same models and the same clothes, but what they're doing was all worked out beforehand
// (tools/crowd/bake.mjs: where every bone is, a row for each moment of each move, assets/folk/crowd/) and the graphics chip plays it back, everybody with the same model in the one go, each at their own
// place in it. Whoever you go up to, hit, grab, shoot or drive at is a full one (npc.js) by the time you get there, in the very same picture, stood just as they were; and afterwards they're one of the crowd again.
//
//   C = new Crowd(g, { packs: ['core', 'club'], full: 4, far: 45, max: 64, floor, name })      g: the game (g.npc: the Neighbours, whose models they are). full: how many can be full ones at once. far: not drawn
//                             beyond that. hold: nor what's in their hands beyond that (11). max: the most there'll ever be. floor: how high the ground is: a number, or (x, z) => one. The packs: tools/crowd/moves_<pack>.js, made by tools/crowd/bake.mjs
//   await C.ready(step)       everything fetched, made and on the graphics chip, a bit to a picture (step: pace.js). Do it before anybody can see where they'll be; people can be add()ed before or after
//   p = C.add({ who, x, z, y, yaw, sit, move, at, prop, group })
//        who    { id, name, m (which model), pitch, color, dye: { top, under, legs, hair, shoes, white }, lines: { hello, chat, hit, up ... } } as in npc_people.js. No two with the same id
//        sit    how high the seat is (they're put at 0.5: anything near that will do; 0.76 for a stool); left out: stood up
//        move   what they do when nothing else is going on; at: how far into it they start (seconds; left out: anywhere)       group: a name, for C.group(name)
//   p.do(move, secs, { then, rate })    changes over to that move in secs. One that's only done once goes back to what they were at (or: then). False if there isn't one called that
//   p.base = move; p.do(move)           for good
//   p.go([[x, z], ...], speed, { yaw, move, done })    walks there, then turns to yaw and gets on with it
//   p.tied = true             in the middle of something with somebody else: going up to them doesn't turn them into a full one (a hand, a throw or a shot still does)
//   p.look(at, secs)          a place ({ x, y, z }), another of them, or null: their head goes round to it
//   p.say(line)               a bubble, and their voice if they've got one
//   C.full(p, why)            the neighbour (npc.js Local), stood there instead of them, or null if there's nobody free to be (then they jump, and stay as they are). C.back(c): and back
//   C.update(dt, head)        every picture.   C.show(on): nothing's drawn or worked out while it's off.   C.dispose()
//   C.near(x, z, r) C.group(name) C.all C.bang(at, r) (they jump)
import * as THREE from 'three';
import { quality } from '../quality.js';
import { SMALL_DEVICE } from '../letgo.js';
import { step as pace, onLeave } from '../pace.js';
import { early } from '../early.js';
import { unzip } from '../sharper.js';
import { SQUAD } from '../squad.js';
import { babble } from '../audio.js';
import { voiceLine } from '../voices.js';
import { lineParts } from '../narration.js';
import { fetchModel } from '../ragdoll.js';
import { paintBubble, paintAside } from '../paintaside.js';
import { regions, tagPic } from './npc.js';
import { join, leave } from './npcvoice.js';
import { piecesOf } from './crowd_things.js';
import FILES from './crowd_files.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0), _a = V(), _b = V(), _c = V(), _d = V(), _q = Q(), _r = Q(), _m = new THREE.Matrix4(), _s = V(), rnd = (a, b) => a + Math.random() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (k) => k * k * (3 - 2 * k);
const N = 16, LIVE = 4, PARTS = 11, NEAR = [1.5, 3.4, 7.5], HALF = THREE.DataUtils.toHalfFloat;      // (N: numbers each of them has for the chip: where, what, looking where, whose colours)
export const crowds = () => OPEN;      // (all there are just now: hero/folkhit.js)
const OPEN = new Set(), STOCK = new Map();      // (STOCK: the tables on the chip, for as many crowds as use them)
 onLeave(() => { for (const C of [...OPEN]) C.dispose(); });

// ---------------------------------------------------------------- THE TABLES
// one body's moves, from one pack: the bones (a row for each moment), what the fingers are up to, and the list of what's where
async function table(pack, m, step) {
  const f = `${pack}_${m}.bin`, r = await fetch('./assets/folk/crowd/' + f + '?v=' + FILES[f], { priority: 'low' }); if (!r.ok) throw new Error('no moves: ' + f); const b = await unzip(await r.blob()), n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n + ((4 - (n & 3)) & 3), C = H.bones * 8, A = new Int16Array(H.rows * C), F = new Int16Array(H.rows * 16); await step();
  const back = function* (D, C, at) { const L = new Uint8Array(b, at, D.length), U = new Uint8Array(b, at + D.length, D.length), R = D.length / C; let k = 0; for (let c = 0; c < C; c++) { let p = 0; for (let y = 0; y < R; y++, k++) { const e = L[k] | U[k] << 8; p = p + (e >> 1 ^ -(e & 1)) << 16 >> 16; D[y * C + c] = p; } if (c % 48 === 47) yield; } };
  for (const _ of back(A, C, o)) await step(); for (const _ of back(F, 16, o + A.length * 2)) ; H.A = A; H.F = F; return H; }
// (each number the way the chip has it, worked out once. small steps: a picture's late if one of them's long)
let small = null;
// (all the packs somebody's model has, end to end: the rows at the top are how they're made (bone by bone, stood still) and four for whoever's just been a full one)
async function tables(packs, m, step) {
  const L = []; for (const p of packs) if (FILES[`${p}_${m}.bin`]) L.push(await table(p, m, step)); if (!L.length) throw new Error('no moves for ' + m); const H = L[0], W = H.bones, rows = 1 + LIVE + L.reduce((n, t) => n + t.rows, 0), moves = {}, half = new Uint16Array(rows * W * 8);
  let y = 1 + LIVE; for (const t of L) { if (t.bones !== W) throw new Error('moves of another shape: ' + m); for (const k in t.moves) moves[k] = { ...t.moves[k], at: t.moves[k].at - t.live + y, name: k }; t.y = y; y += t.rows; }
  for (let i = 0; i < W; i++) { const o = i * 8, r = H.rest[i]; half.set([HALF(r[0]), HALF(r[1]), HALF(r[2]), HALF(H.H[i]), 0, 0, 0, HALF(1)], o); for (let l = 1; l <= LIVE; l++) half.set([0, 0, 0, HALF(1), 0, 0, 0, HALF(1)], l * W * 8 + o); }
  const S = small || (small = new Int32Array(65536).fill(-1)); let n = 0; for (const t of L) { const to = t.y * W * 8; for (let i = 0; i < t.A.length; i++) { const x = t.A[i], q = x & 65535; let h = S[q]; if (h < 0) S[q] = h = HALF(x / 4096); half[to + i] = h; if (++n % 24000 === 0) await step(); } }
  return { m, W, rows, moves, half, packs: L, rest: H.rest, H: H.H, head: H.head, neck: H.neck, jaw: H.jaw, up: H.up, names: H.names, keep: null, pose: null, F: null };
}
// only the big bones, and the fingers, are looked at here (the rest's the chip's own business): kept small
function keepFew(T, bones) { T.keep = bones; const K = bones.length, P = T.pose = new Float32Array(T.rows * K * 8), F = T.F = new Float32Array(T.rows * 16); for (let k = 0; k < K; k++) for (let y = 0; y < T.rows; y++) P[(y * K + k) * 8 + 3] = P[(y * K + k) * 8 + 7] = 1; for (const t of T.packs) { const C = T.W * 8; for (let y = 0; y < t.rows; y++) { for (let k = 0; k < K; k++) for (let j = 0; j < 8; j++) P[((t.y + y) * K + k) * 8 + j] = t.A[y * C + bones[k] * 8 + j] / 4096; for (let j = 0; j < 16; j++) F[(t.y + y) * 16 + j] = t.F[y * 16 + j] / 1024; } } T.packs = null; }

// ---------------------------------------------------------------- HOW THEY'RE DRAWN: the neighbours' own skin (ragdoll.js), its bones looked up in the table instead
const VERT = `
attribute vec4 cA, cB, cC, cD; attribute float aPiece; uniform highp sampler2D tMoves; uniform sampler2D tDyes; uniform vec4 uMoves; uniform vec4 uNeck; varying vec4 vCrC; varying float vCrB;
vec3 crTurn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
mat4 crMat(vec4 q, float s, vec3 t) { vec3 a = q.xyz * 2.0, b = q.xyz * a; float xy = q.x * a.y, xz = q.x * a.z, yz = q.y * a.z; vec3 w = q.w * a;
  mat3 r = mat3(1.0 - b.y - b.z, xy + w.z, xz - w.y, xy - w.z, 1.0 - b.x - b.z, yz + w.x, xz + w.y, yz - w.x, 1.0 - b.x - b.y) * s; vec3 u = vec3(0.0, uMoves.w, 0.0); return mat4(vec4(r[0], 0.0), vec4(r[1], 0.0), vec4(r[2], 0.0), vec4(t + u - r * u, 1.0)); }
// one bone, as it is this moment: between one row and the next (the chip does that), and between what they were doing and what they're off to do
void crBone(float i, out vec4 q, out vec4 t) {
  float u = (i * 2.0 + 0.5) * uMoves.x, v = u + uMoves.x, y = (cB.x + 0.5) * uMoves.y; q = normalize(textureLod(tMoves, vec2(u, y), 0.0)); t = textureLod(tMoves, vec2(v, y), 0.0);
  if (cB.z > 0.0) { y = (cB.y + 0.5) * uMoves.y; vec4 q2 = normalize(textureLod(tMoves, vec2(u, y), 0.0)), t2 = textureLod(tMoves, vec2(v, y), 0.0); vec3 a = texelFetch(tMoves, ivec2(int(i) * 2, 0), 0).xyz - vec3(0.0, uMoves.w, 0.0);
    vec3 p = mix(crTurn(q, a * t.w) + t.xyz, crTurn(q2, a * t2.w) + t2.xyz, cB.z); if (dot(q, q2) < 0.0) q2 = -q2; q = normalize(mix(q, q2, cB.z)); t.w = mix(t.w, t2.w, cB.z); t.xyz = p - crTurn(q, a * t.w); }
  if (i == uNeck.w) { float a = 0.15 * cC.z; vec4 j = vec4(sin(a), 0.0, 0.0, cos(a)); vec3 r = texelFetch(tMoves, ivec2(int(i) * 2, 0), 0).xyz - vec3(0.0, uMoves.w, 0.0), p = crTurn(q, r * t.w) + t.xyz; q = vec4(q.w * j.xyz + j.w * q.xyz + cross(q.xyz, j.xyz), q.w * j.w - dot(q.xyz, j.xyz)); t.xyz = p - crTurn(q, r * t.w); } }
mat4 crowdMatrix() {
  mat4 M = mat4(0.0); float h = 0.0; vec4 q, t;
  crBone(skinIndex.x, q, t); M += skinWeight.x * crMat(q, t.w, t.xyz); h += skinWeight.x * texelFetch(tMoves, ivec2(int(skinIndex.x) * 2, 0), 0).w;
  if (skinWeight.y > 0.0) { crBone(skinIndex.y, q, t); M += skinWeight.y * crMat(q, t.w, t.xyz); h += skinWeight.y * texelFetch(tMoves, ivec2(int(skinIndex.y) * 2, 0), 0).w; }
  if (skinWeight.z > 0.0) { crBone(skinIndex.z, q, t); M += skinWeight.z * crMat(q, t.w, t.xyz); h += skinWeight.z * texelFetch(tMoves, ivec2(int(skinIndex.z) * 2, 0), 0).w; }
  if (skinWeight.w > 0.0) { crBone(skinIndex.w, q, t); M += skinWeight.w * crMat(q, t.w, t.xyz); h += skinWeight.w * texelFetch(tMoves, ivec2(int(skinIndex.w) * 2, 0), 0).w; }
  // the head round to whoever it is they're looking at, the neck going some of the way with it
  if (h > 0.0 && abs(cC.x) + abs(cC.y) > 0.001) { crBone(CR_HEAD, q, t); vec3 n = (crMat(q, t.w, t.xyz) * vec4(uNeck.xyz, 1.0)).xyz; float cy = cos(cC.x * h), sy = sin(cC.x * h), cp = cos(cC.y * h), sp = sin(cC.y * h); mat3 L = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy) * mat3(1.0, 0.0, 0.0, 0.0, cp, sp, 0.0, -sp, cp); M = mat4(vec4(L[0], 0.0), vec4(L[1], 0.0), vec4(L[2], 0.0), vec4(n - L * n, 1.0)) * M; }
  float c = cos(cA.w), s = sin(cA.w); return mat4(vec4(c * cD.y * cB.w, 0.0, -s * cD.y * cB.w, 0.0), vec4(0.0, cB.w, 0.0, 0.0), vec4(s * cD.y * cB.w, 0.0, c * cD.y * cB.w, 0.0), vec4(cA.xyz, 1.0)) * M; }
`;
function crowdSkin(from, T, dyes) {
  const m = from.clone(), base = from.onBeforeCompile, key = from.customProgramCacheKey.call(from), U = { tMoves: { value: T.tex }, tDyes: { value: dyes }, uMoves: { value: new THREE.Vector4(1 / (T.W * 2), 1 / T.rows, T.W, T.up) }, uNeck: { value: new THREE.Vector4(...T.neck, T.jaw) } }; m.vertexColors = false; m.defines = { ...(m.defines || {}), USE_SKINNING: '', CR_HEAD: T.head.toFixed(1) }; m.userData.eyeOwn = true; m.name = 'crowd ' + T.m;
  m.onBeforeCompile = function (s, r) { base.call(this, s, r); for (const k of ['uOrange', 'uHair', 'uCoat']) if (s.uniforms[k]) s.uniforms[k] = { value: 0 }; if (s.uniforms.uFloor) s.uniforms.uFloor = { value: -1e4 }; Object.assign(s.uniforms, U);      // (its own: the one it's copied from might be lying on the floor)
    const v = s.vertexShader.replace('#include <skinning_pars_vertex>', '').replace('#include <skinbase_vertex>', 'mat4 skinMatrix = crowdMatrix();').replace('#include <skinnormal_vertex>', 'objectNormal = mat3(skinMatrix) * objectNormal;').replace('#include <skinning_vertex>', 'transformed = (skinMatrix * vec4(transformed, 1.0)).xyz;'); s.vertexShader = v.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <uv_vertex>', '#include <uv_vertex>\nvCrC = texelFetch(tDyes, ivec2(int(aPiece + 0.5), int(cD.x + 0.5)), 0); vCrB = cC.w;');
    s.fragmentShader = s.fragmentShader.replace(/\bvColor\b/g, 'vCrC').replace('uCoat, uBlink;', 'uCoat;').replace('#include <common>', '#include <common>\nvarying vec4 vCrC; varying float vCrB;\n#define uBlink vCrB'); }; m.customProgramCacheKey = () => key + '|crowd2'; return m; }

// ---------------------------------------------------------------- ONE OF THEM
class Person {
  constructor(C, o) {
    const P = o.who; this.C = C; this.P = P; this.id = P.id; this.name = P.name; this.m = P.m; this.x = o.x; this.z = o.z; this.y = o.y ?? C.floor(o.x, o.z); this.yaw = o.yaw || 0; this.sit = o.sit || 0; this.prop = o.prop || null; this.group = o.group || ''; this.home = { x: o.x, z: o.z, y: this.y, yaw: this.yaw, h: this.sit, front: o.front || 0.2, club: o.club }; this.base = o.move || (this.sit ? 'sit' : 'stand'); this.rate = o.rate || 1; this.lively = o.lively ?? 1;
    this.A = { M: null, t: o.at ?? -1, r: 1 }; this.B = { M: null, t: 0, r: 1 }; this.k = 0; this.kr = 0; this.next = null; this.then = null; this.T = null; this.ly = this.lp = 0; this.eye = null; this.eyeT = 0; this.talk = 0; this.speakT = 0; this.wink = rnd(1, 5); this.lid = 0; this.c = null; this.row = -1; this.path = null; this.hidden = false; this.big = P.big || 1; this.wide = P.wide || 1; this.off = 99; this.lod = 3; this.pri = 0; this.shy = 0; this.neighbour = false; this.vo = null; this.recent = []; this.pos = V(); this.scareT = 0; this.faceTo = null; this.tied = false; this.singing = false; }
  has(n) { return !!(this.T && this.T.moves[n]); }
  get move() { return (this.B.M || this.A.M || {}).name || this.base; }
  do(n, s = 0.4, o = {}) { if (!this.T) { this.base = n; return true; } const M = this.T.moves[n]; if (!M) return false; if (this.k > 0 && this.B.M) { if (this.B.M === M) return true; this.next = [n, s, o]; this.kr = Math.max(this.kr, 7); return true; }      // (half way into something else: that first, quickly)
    if (this.A.M === M && !M.once) { this.A.r = o.rate || 1; return true; } this.B.M = M; this.B.t = M.once ? 0 : o.at ?? Math.random() * M.s; this.B.r = o.rate || 1; this.k = 0.0001; this.kr = 1 / Math.max(0.05, s); this.then = M.once ? o.then || this.base : null; return true; }
  go(L, sp = 0.8, o = {}) { this.path = { L: L.map(p => [p[0], p[1]]), i: 0, sp, v: 0, o }; this.do(o.walk || 'walk', 0.35, { rate: this.gaitOf(o.walk || 'walk', sp) }); return this; }
  gaitOf(n, sp) { const M = this.T && this.T.moves[n]; return M && M.speed ? sp / (M.speed * this.big) : 1; }
  look(at, s = 3) { this.eye = at; this.eyeT = s; }
  stop() { this.path = null; }
  headPos(o = V()) { if (this.c) return this.c.headPos(o); const T = this.T; if (!T) return o.set(this.x, this.y + 1.5, this.z); this.C.bone(this, T.head, _a, _q); return o.copy(_a).add(_b.set(0, 0.07, 0)); }
  // ---- words (the same shape as one of the full ones has them, so npcvoice.js can give either their voice)
  fill(t, who = '') { return t.replace(/\{you\}/g, this.C.npc ? this.C.npc.you : 'you').replace(/\{who\}/g, who); }
  pickFrom(L) { const f = L.filter(l => !this.recent.includes(l)), l = (f.length ? f : L)[Math.floor(Math.random() * (f.length || L.length))]; this.recent.push(l); if (this.recent.length > 5) this.recent.shift(); return l; }
  speak(bank, pri = 3, who = '') { const L = this.P.lines && this.P.lines[bank]; return !!(L && L.length) && this.say(this.fill(this.pickFrom(L), who), pri); }
  say(t, pri = 3) { if (this.c) return this.c.say(t, pri); return this.C.speak(this, t, pri); }
  dispose() {}
}

// ---------------------------------------------------------------- THE LOT OF THEM
export class Crowd {
  constructor(g, o = {}) {
    this.g = g; this.o = o; this.npc = g.npc; this.all = []; this.by = new Map(); this.models = new Map(); this.things = new Map(); this.on = false; this.gone = false; this.t = 0; this.due = 0; this.hot = []; this.isReady = false; this.lent = []; this.quiet = 0; this.root = new THREE.Group(); this.root.name = 'crowd ' + (o.name || ''); this.root.visible = false; this.root.matrixAutoUpdate = false; g.scene.add(this.root); this.max = o.max || 64;
    this.dyes = new THREE.DataTexture(new Uint8Array(8 * this.max * 4).fill(191), 8, this.max, THREE.RGBAFormat); this.dyes.needsUpdate = true; this.rowsOfDye = new Map(); this.stats = { drawn: 0, tris: 0, calls: 0, full: 0 }; OPEN.add(this); this.hook = () => {}; }
  get lite() { return SMALL_DEVICE || this.g.renderer.xr.isPresenting || !(quality.tier === 'high' || quality.tier === 'ultra'); }
  get mostFull() { return this.o.full || (this.lite ? 4 : 7); }
  floor(x, z) { const F = this.o.floor; return typeof F === 'number' ? F : F ? F(x, z) : 0; }
  group(n) { return this.all.filter(p => p.group === n); }
  near(x, z, r) { return this.all.filter(p => Math.hypot(p.x - x, p.z - z) < r); }
  add(o) { const p = new Person(this, o); if (this.by.has(p.id)) throw new Error('two of ' + p.id); this.by.set(p.id, p); this.all.push(p); this.dye(p); const M = this.models.get(p.m); if (M && M.T) this.settle(p, M); return p; }
  remove(p) { if (p.c) this.back(p.c, true); const i = this.all.indexOf(p); if (i >= 0) this.all.splice(i, 1); this.by.delete(p.id); leave(p); this.rowsOfDye.delete(p.id); }
  settle(p, M) { p.T = M.T; p.A.M = M.T.moves[p.base] || M.T.moves[p.sit ? 'sit' : 'stand'] || Object.values(M.T.moves)[0]; if (p.A.t < 0) p.A.t = Math.random() * p.A.M.s; p.A.r = 1; }
  // (their colours: a line of eight dots each, one for each thing they've on: npc.js colours(), only looked up by the chip)
  dye(p) { const used = new Set(this.rowsOfDye.values()); let y = 0; while (used.has(y)) y++; if (y >= this.max) throw new Error('too many'); this.rowsOfDye.set(p.id, y); p.dyeRow = y; const k = new THREE.Color(), d = this.dyes.image.data, D = p.P.dye || {}; ['', 'top', 'under', 'legs', 'hair', 'shoes', '', ''].forEach((n, i) => { const h = n && D[n]; if (h) k.set(h); d.set(h ? [Math.sqrt(k.r) * 255, Math.sqrt(k.g) * 255, Math.sqrt(k.b) * 255, i === 1 && D.white ? 255 : 0] : [191, 191, 191, 0], (y * 8 + i) * 4); }); this.dyes.needsUpdate = true; }

  // ---- made: each model's moves, a full one of each to be whoever's wanted, the shapes, the things in their hands, and all of it to the chip
  async ready(step = pace, want = () => true) {
    const g = this.g, R = g.renderer, ok = () => !this.gone && want(); this.npc = g.npc; if (!this.npc) return false; const need = [...new Set([...this.all.map(p => p.m), ...(this.o.models || [])])];
    for (const m of need) { if (this.models.has(m)) continue; const M = { m, T: null, lods: [], spares: [], live: 0, S: null, box: new THREE.Sphere(V(), 1) }; this.models.set(m, M);
      const packs = this.o.packs || ['core'], key = packs.join() + '|' + m; let K = STOCK.get(key); if (!K) STOCK.set(key, K = { n: 0, key, T: null, coming: null }); K.n++; M.K = K; if (!K.T) await (K.coming || (K.coming = tables(packs, m, step).then(T => { K.T = T; })));      // (two crowds with the same moves: the one table)
      const T = K.T; if (!ok()) return false; const G = await fetchModel('./assets/folk/' + m + '.glb'), cut = regions(G); if (!ok()) return false;
      const kept = this.npc.crowdKept || (this.npc.crowdKept = new Map()); let E = kept.get(m); if (!E) kept.set(m, E = { L: [], n: 0, first: null }); E.n++; M.E = E; M.spares = E.L; if (!E.L.length) await (E.first || (E.first = this.spare(M, ok))); const c = E.L[0]; if (!c || !ok()) return false; M.S = this.npc.shapes.get(m); M.S.crowd = (M.S.crowd || 0) + 1; if (c.rag.bones.length !== T.W) throw new Error(`${m} has ${c.rag.bones.length} bones, its moves ${T.W}: node tools/crowd/bake.mjs`);
      if (!T.keep) keepFew(T, [...Array(PARTS).keys(), ...['lArmL', 'lArmR'].map(n => c.rag.handBone[n]), ...['lLegL', 'lLegR'].map(n => (c.rag.footBone && c.rag.footBone[n]) ?? 0)]); await step(); if (!ok()) return false;
      { const n = M.S.g0.attributes.position.count; M.piece = new THREE.BufferAttribute(cut && cut.length === n ? cut : new Uint8Array(n), 1); } if (!T.tex) await (T.going || (T.going = this.send(T, R, step, ok))); if (!ok()) return false; M.T = T; this.build(M, c); for (const p of this.all) if (p.m === m && !p.T) this.settle(p, M); await step(); if (!ok()) return false; }
    // (and their things)
    const kinds = new Set(); for (const M of this.models.values()) for (const k in M.T.moves) for (const n in M.T.moves[k].things || {}) kinds.add(n); for (const k of kinds) if (!this.things.has(k)) { this.thing(k); await step(); if (!ok()) return false; } if (!this.blobs) this.shade();
    // (its shaders, pictures and shapes ahead of time: early.js, out of sight)
    const seen = this.root.visible; this.root.visible = true; for (const o of [...this.root.children]) { if (o.userData.sent) continue; o.userData.sent = true; o.geometry.instanceCount = 0; o.count = o.isInstancedMesh ? 0 : undefined; o.userData.live = true; await early(o, [this.dyes], ok); if (!ok()) return false; } this.root.visible = seen; this.isReady = true; if (this.on) this.root.visible = true; return true;
  }
  // the table onto the chip, a strip at a time
  async send(T, R, step, ok) { const X = T.tex = new THREE.DataTexture(null, T.W * 2, T.rows, THREE.RGBAFormat, THREE.HalfFloatType); X.minFilter = X.magFilter = THREE.LinearFilter; X.generateMipmaps = false; X.colorSpace = THREE.NoColorSpace; X.source.dataReady = false; X.needsUpdate = true; R.initTexture(X);
    const S = 96, w = T.W * 8; for (let y = 0; y < T.rows; y += S) { const n = Math.min(S, T.rows - y); this.strip(R, X, T.half.subarray(y * w, (y + n) * w), T.W * 2, n, y); await step(); if (!ok()) return; } T.half = null; }
  strip(R, X, data, w, h, y) { const s = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.HalfFloatType); s.needsUpdate = true; R.copyTextureToTexture(s, X, null, new THREE.Vector2(0, y)); s.dispose(); }
  // one draw for each size of them there is
  build(M, c) { const g0 = M.S.g0, R = M.piece; M.mat = crowdSkin(c.solid, M.T, this.dyes);
    M.S.L.forEach((ix, i) => { const g = new THREE.InstancedBufferGeometry(); for (const k in g0.attributes) if (k !== 'color') g.setAttribute(k, g0.attributes[k]); g.setAttribute('aPiece', R); g.setIndex(ix); const a = new Float32Array(this.max * N), b = new THREE.InstancedInterleavedBuffer(a, N, 1); b.setUsage(THREE.DynamicDrawUsage); ['cA', 'cB', 'cC', 'cD'].forEach((k, j) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, j * 4))); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(V(), 1e5); g.userData.keep = true;
      const o = new THREE.Mesh(g, M.mat); o.name = `crowd ${M.m} ${i}`; o.frustumCulled = false; o.matrixAutoUpdate = false; o.raycast = () => {}; o.userData.live = true; o.visible = false; this.root.add(o); M.lods.push({ o, g, a, b, n: 0, tris: ix.count / 3 }); }); }
  thing(k) { const L = piecesOf(k).map(([g, m]) => { const o = new THREE.InstancedMesh(g, m, 24); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.count = 0; o.frustumCulled = false; o.matrixAutoUpdate = false; o.raycast = () => {}; o.userData.live = true; o.visible = false; o.name = 'crowd ' + k; if (m.transparent) o.renderOrder = 3; this.root.add(o); return o; }); this.things.set(k, { L, n: 0 }); }
  shade() { const c = this.models.values().next().value.spares[0], b = c.fx.children[0], o = this.blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), b.material.clone(), this.max); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.count = 0; o.frustumCulled = false; o.matrixAutoUpdate = false; o.raycast = () => {}; o.userData.live = true; o.material.opacity = 1; o.name = 'crowd shade'; this.root.add(o); }

  // ---------------------------------------------------------------- THE FULL ONES
  // somebody with this model, out of sight, to be whichever of them's wanted
  async spare(M, ok) { const c = await this.npc.make({ id: 'crowd_' + M.m + '_' + M.spares.length, name: '', m: M.m, pitch: 1, color: '#c62828', dye: {}, lines: { hello: [''], up: [''], hit: [''] }, does: 'crowd', hands: 0.5, at: {} }, { x: 0, z: 0, yaw: 0, h: 0 }, () => !ok()); if (!c) return null; c.crowd = this; c.who = null; c.asked = 0; this.away(c); M.spares.push(c);
    const pose = c.personalityPose; c.personalityPose = function (t) { pose.call(this, t); if (this.who) this.who.C.follow(this, this.who); }; c.w = null; return c; }
  away(c) { const r = c.rag; if (r.mode !== 'anim') r.setMode('anim'); r.flung = false; r.group.visible = c.fx.visible = false; c.tag.visible = c.bubble.visible = false; c.updateStars(false, c.pos); c.faded = 0.99; c.fade(0); c.fadeTo = 0; for (const q of r.list) { q.body.velocity.setZero(); q.body.angularVelocity.setZero(); q.body.position.y -= 80; q.body.aabbNeedsUpdate = true; } }
  // dressed as them, ready: their name, their colours, what they say (done a moment beforehand, as you come near)
  cast(c, p) { if (c.for === p) return; const P = p.P, was = c.P.id, N_ = this.npc; leave(c); delete SQUAD[was]; const S = { ...c.def, name: P.name, color: P.color || '#c62828', banks: { ...P.lines, up: P.lines && (P.lines.up || P.lines.hit), vegHit: P.lines && P.lines.hit }, voicePitch: P.pitch || 1 }; SQUAD[P.id] = c.def = S; c.for = p; c.P = { hands: 0.7, ...P, does: 'crowd', at: {}, prop: null, way: null }; c.id = P.id; c.name = P.name; c.color = S.color; c.banks = S.banks; Object.assign(c.cfg, { id: P.id, name: P.name, color: S.color, banks: S.banks, voicePitch: S.voicePitch, gestures: P.hands ?? 0.7 }); c.mem = N_.memory(P.id); tagPic(c.tag, P.name, S.color);
    const col = c.far[0].attributes.color, R = this.models.get(p.m).piece.array, d = this.dyes.image.data, y = p.dyeRow * 8 * 4, A = col.array; for (let i = 0, n = R.length; i < n; i++) { const s = y + R[i] * 4, o = i * 4; A[o] = d[s]; A[o + 1] = d[s + 1]; A[o + 2] = d[s + 2]; A[o + 3] = d[s + 3]; } col.needsUpdate = true; join(c); }
  free(p) { const M = this.models.get(p.m); if (!M) return null; return M.spares.find(c => !c.who && c.for === p) || M.spares.find(c => !c.who) || null; }
  full(p, why = 'near') {
    if (p.c) return p.c; if (!this.isReady || !p.T || p.hidden) return null; let c = this.free(p); if (!c || this.lent.length >= this.mostFull + (why === 'near' ? 0 : 2)) { const L = this.lent.filter(q => q !== c && this.calm(q) && (c || q.P.m === p.m)).sort((a, b) => b.off - a.off); if (L[0] && (why !== 'near' || L[0].off > p.off + 0.8)) { this.back(L[0]); c = this.free(p); } else c = null; }
    if (!c) { if (why !== 'near') this.jump(p); return null; } this.cast(c, p); const r = c.rag, H = p.home, T = p.T;
    p.path = null; c.who = p; p.c = c; c.home = { x: H.x, z: H.z, yaw: H.yaw, h: H.h, front: H.front, club: true, info: null }; if (!H.h) { c.home.x = p.x; c.home.z = p.z; c.home.yaw = p.yaw; } c.state = 'idle'; c.stateT = 0; c.path = null; c.moveTarget = null; c.t = this.t + 50; c.seated = false; c.glide = null; c.crouchK = 0; c.life = null; c.lookAt = null; c.lookUntil = 0; c.speakT = 0; c.speakPri = 0; c.waveT = c.jumpT = c.holdT = c.flewT = c.air = c.boings = 0; c.moanT = undefined; c.how = null; c.out = c.leaving = false; c.outT = 0; c.hits = 0; c.hp = 1; c.met = p.met || 0; c.late = 0; c.skip = 0; c.pendingLine = null; c.faceYaw = p.yaw; c.crowd = this; c.settle = undefined; c.nextMove = rnd(4, 8); c._spr = c._smooth = null; c._wasSat = undefined; c.followK = c.cupK = 1; c.busyT = 0; c.calmT = 0; if (c.motion && c.motion.reset) c.motion.reset();
    r.placeAt(p.x, p.z, p.yaw); if (p.sit) c.sitAt(c.home); c.personalityPose(c.t);
    // (every bit of them where it is in the crowd this very moment, and from there into their own)
    r.list.forEach((q, i) => { this.bone(p, i, _a, _q); const d = r.defs[i].center; _b.set(d.x - T.rest[i][0], d.y - T.rest[i][1], d.z - T.rest[i][2]); q.body.position.set(_a.x, _a.y, _a.z); q.body.quaternion.set(_q.x, _q.y, _q.z, _q.w); q.body.aabbNeedsUpdate = true; }); r.mode = 'ragdoll'; r.blendDur = 0.35; r.setMode('blend');
    c.faded = 0.99; c.fade(1); c.fadeTo = 1; r.group.visible = c.fx.visible = true; c.rag.mesh.visible = true; c.tag.visible = false; c.level(Math.min(p.lod, c.far.length - 1)); this.npc.on.push(c); this.lent.push(c); this.hook('full', p, why); return c; }
  // which way their body goes while they're a full one: the same move, from the same table, till there's something better to do
  follow(c, p) {
    const T = p.T, r = c.rag, off = c.down || c.have || c.state !== 'idle' || c.holdT > 0.02 || c.jumpT > 0 || p.sit && !c.seated || !p.sit && Math.hypot(r.root.x - p.x, r.root.z - p.z) > 0.3, busy = off || c.waveT > 0 || c.speakT > 0 || c.lookUntil > c.t, S = p.k > 0.5 && p.B.M ? p.B : p.A; c.followK = clamp((c.followK ?? 1) + (busy ? -4 : 2) / 60, 0, 1);
    // (with a cup in their hand, or a microphone: their arms stay as they were while they look round and talk to you, or it'd be all down their front)
    c.cupK = clamp((c.cupK ?? 1) + (off ? -4 : 2) / 60, 0, 1); if (!p.A.M || !T.pose) return; const w0 = ease(c.followK), w1 = S.M && S.M.things ? ease(c.cupK) : w0; if (w0 <= 0 && w1 <= 0) return; const K = T.keep;
    for (let i = 0; i < PARTS; i++) { const n = r.defs[i].name; if (!p.sit && /Leg/.test(n)) continue; const w = /Arm/.test(n) ? w1 : w0; if (w <= 0) continue; this.local(p, i, _c, _q); r.pose[n].slerp(_q, w); if (i === 0) { const pe = r.defs[0]; _d.copy(pe.center).sub(pe.a).applyQuaternion(_q); r.bob += (_c.y - pe.a.y - _d.y - r.bob) * w; r.shiftZ += (_c.z - pe.a.z - _d.z - (r.shiftZ || 0)) * w; r.swayX = (r.swayX || 0) + (_c.x - pe.a.x - _d.x - (r.swayX || 0)) * w; } }
    const w = w1, y = this.rowOf(S), F = T.F, o = Math.round(y) * 16; ['lArmL', 'lArmR'].forEach((n, s) => { const hp = r.handPose && r.handPose[n]; if (!hp) return; this.local(p, K[PARTS + s], _c, _q, PARTS + s); this.local(p, s ? r.defs.findIndex(d => d.name === n) : r.defs.findIndex(d => d.name === n), _c, _r); hp.q.slerp(_r.invert().multiply(_q), w); let j = o + s; for (const k of ['curl', 'mid', 'index', 'ring', 'pinky', 'thumb', 'opp', 'swing']) { hp[k] = (hp[k] ?? hp.curl ?? 0) + (F[j] - (hp[k] ?? hp.curl ?? 0)) * w; j += 2; } hp.heldF = r.frameNo + 1; }); }
  // nothing's the matter with them: stood (or sat) where they belong, not talking, not holding anything
  calm(c) { return !c.gone && c.who && !c.down && !c.have && c.state === 'idle' && c.rag.mode === 'anim' && c.speakT <= 0 && !c.voicePending && c.waveT <= 0 && c.jumpT <= 0 && !c.path && !(c.who.sit && !c.seated) && c.atHome && !c.leaving && !(this.npc.scene2 && this.npc.scene2.who.includes(c)); }
  // one of the crowd again, just as they're stood
  back(c, quick = false) {
    const p = c.who; if (!p) return; const N_ = this.npc, r = c.rag, M = this.models.get(p.m), T = p.T; for (const L of [N_.on, N_.all]) { const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); } { const i = this.lent.indexOf(c); if (i >= 0) this.lent.splice(i, 1); }
    if (!quick && r.mode === 'anim') { const y = 1 + (T.live = ((T.live ?? -1) + 1) % LIVE); this.write(M, r, y); p.x = r.root.x; p.z = r.root.z; p.yaw = r.yaw; if (p.B.M) { p.A.M = p.B.M; p.A.t = p.B.t; p.B.M = null; } p.B.M = p.A.M; p.B.t = p.A.t; p.B.r = p.A.r; p.A.M = { at: y, n: 1, s: 1, live: true }; p.A.t = 0; p.k = 0.0001; p.kr = 1.6; p.then = null; p.ly = p.lp = 0; } else { p.x = p.home.x; p.z = p.home.z; p.yaw = p.home.yaw; }
    p.met = c.met; p.speakT = 0; c.who = null; p.c = null; if (p.sit) { p.x = p.home.x; p.z = p.home.z; } else if (Math.hypot(p.x - p.home.x, p.z - p.home.z) < 0.4) p.faceTo = p.home.yaw; this.away(c); this.hook('back', p); }
  // (a puff, and they're gone: npc.js. Back in the crowd a while later, when nobody's looking)
  puffed(c) { const p = c.who; if (!p) return; p.hidden = true; p.hiddenT = rnd(14, 24); this.back(c, true); }
  write(M, r, y) { const T = M.T, W = T.W, d = new Uint16Array(W * 8), k = -r.yaw; _r.setFromAxisAngle(UP, k); const fl = r.rootFloor(); for (let i = 0; i < W; i++) { const b = r.bones[i], R = T.rest[i], s = (b.scale.x + b.scale.y + b.scale.z) / 3; _q.copy(_r).multiply(b.quaternion); _a.copy(b.position); _a.x -= r.root.x; _a.z -= r.root.z; _a.y -= fl; _a.applyQuaternion(_r); _b.set(R[0], R[1] - T.up, R[2]).multiplyScalar(s).applyQuaternion(_q); d.set([HALF(_q.x), HALF(_q.y), HALF(_q.z), HALF(_q.w), HALF(_a.x - _b.x), HALF(_a.y - T.up - _b.y), HALF(_a.z - _b.z), HALF(s)], i * 8); const q = T.keep.indexOf(i); if (q >= 0) T.pose.set([_q.x, _q.y, _q.z, _q.w, _a.x - _b.x, _a.y - T.up - _b.y, _a.z - _b.z, s], (y * T.keep.length + q) * 8); } this.strip(this.g.renderer, T.tex, d, W * 2, 1, y); }

  // ---------------------------------------------------------------- WHERE A BONE OF THEIRS IS (only the big ones: T.keep), from the table, as the chip does it
  rowOf(S) { const M = S.M; if (M.n < 2) return M.at; const u = M.once ? Math.min(1, S.t / M.s) : (S.t / M.s) % 1; return M.at + u * (M.n - 1); }
  at(T, y, k, q, t) { const K = T.keep.length, i = Math.floor(y), f = y - i, a = (i * K + k) * 8, b = f > 0 ? a + K * 8 : a, P = T.pose; q.set(P[a] + (P[b] - P[a]) * f, P[a + 1] + (P[b + 1] - P[a + 1]) * f, P[a + 2] + (P[b + 2] - P[a + 2]) * f, P[a + 3] + (P[b + 3] - P[a + 3]) * f).normalize(); t.set(P[a + 4] + (P[b + 4] - P[a + 4]) * f, P[a + 5] + (P[b + 5] - P[a + 5]) * f, P[a + 6] + (P[b + 6] - P[a + 6]) * f); const s = P[a + 7] + (P[b + 7] - P[a + 7]) * f; const R = T.rest[T.keep[k]]; t.add(_s.set(R[0], R[1] - T.up, R[2]).multiplyScalar(s).applyQuaternion(q)); t.y += T.up; }
  local(p, i, P, q, k = i) { const T = p.T; this.at(T, this.rowOf(p.A), k, q, P); if (p.k > 0 && p.B.M) { this.at(T, this.rowOf(p.B), k, _q2, _p2); const e = ease(Math.min(1, p.k)); P.lerp(_p2, e); if (q.dot(_q2) < 0) _q2.set(-_q2.x, -_q2.y, -_q2.z, -_q2.w); q.set(q.x + (_q2.x - q.x) * e, q.y + (_q2.y - q.y) * e, q.z + (_q2.z - q.z) * e, q.w + (_q2.w - q.w) * e).normalize(); } return P; }
  bone(p, i, P, q) { this.local(p, i, P, q); P.x *= p.big * p.wide; P.z *= p.big * p.wide; P.y *= p.big; _r.setFromAxisAngle(UP, p.yaw); P.applyQuaternion(_r); q.premultiply(_r); P.x += p.x; P.y += p.y; P.z += p.z; return P; }

  // ---------------------------------------------------------------- WORDS: three bubbles between them
  speak(p, t, pri) { if (!this.on || p.off > 9 || p.speakT > 0.6 && pri < p.pri) return false; const talking = this.all.filter(q => q.speakT > 0 && q !== p).length; if (talking >= 2 && pri < 4) return false; p.pri = pri; const at = p.headPos(V());
    const show = (d) => { if (p.c || this.gone) return; p.speakT = p.speakFor = Math.max(2.2 + t.length * 0.055, (d || 0) + 0.6); this.bubble(p, t); }; if (voiceLine(p.id, t, at, { key: 'npc_' + p.id, onStart: show })) { p.speakT = 1; return true; } show(0); babble(at, Math.min(14, 4 + Math.floor(t.length / 8)), p.P.pitch || 1); return true; }
  bubble(p, t) { const L = this.bubs || (this.bubs = []); let b = L.find(q => q.p === p) || L.find(q => !q.p) || (L.length < 3 ? null : L.sort((x, y) => x.p.speakT - y.p.speakT)[0]);
    if (!b) { const c = document.createElement('canvas'), k = 0.75; c.width = 1024 * k; c.height = 512 * k; const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.generateMipmaps = false; x.minFilter = THREE.LinearFilter; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 12; s.visible = false; s.userData.live = true; b = { c, x, s, k, p: null, h: V() }; const cp = V(); s.userData.head = b.h; s.userData.place = (cam) => { const d = b.h.distanceTo(cam), k = Math.min(1, Math.max(0.35, d * 0.46)) * Math.min(1, Math.max(0.001, (26 - d) / 8)); s.scale.set(1.2 * k, 0.6 * k, 1); s.position.set(b.h.x, b.h.y + 0.12 + 0.43 * k, b.h.z); s.updateMatrixWorld(); }; s.onBeforeRender = (r, sc, cam) => { cp.setFromMatrixPosition(cam.matrixWorld); s.userData.place(cp); }; this.g.scene.add(s); L.push(b); }
    b.p = p; p.headPos(b.h); const d = { text: String(t), lp: lineParts(t), color: p.P.color || '#c62828', name: p.name.toUpperCase(), k: b.k }; const here = () => { paintBubble(b.c.getContext('2d'), d); b.x.needsUpdate = true; b.s.visible = b.p === p; }, wait = paintAside('bubble', d, b.c.width, b.c.height, b.x, b, () => { b.s.visible = b.p === p && p.speakT > 0; }, here); if (!wait) here(); }

  // ---------------------------------------------------------------- WHAT GOES ON ROUND THEM
  jump(p) { if (this.t - p.scareT < 1.4) return; p.scareT = this.t; p.do(p.sit ? 'sitShock' : 'shock', 0.12); }
  bang(at, r = 12) { for (const p of this.all) { const d = Math.hypot(p.x - at.x, p.z - at.z); if (d < r && !p.c) { p.look(at, 2.5); if (Math.random() < p.lively) this.later(d * 0.02 + Math.random() * 0.12, () => this.jump(p)); } } }
  later(s, f) { this.hot.push([this.t + s, f]); }
  // who's near enough to need to be a full one: right by you, or about to be reached by a hand, something thrown, a shot or a car
  who(h) {
    const g = this.g, pl = g.player, f = pl.fwd, fl = f ? Math.hypot(f.x, f.z) || 1 : 1, hands = pl.flatMode ? null : pl.hands, car = this.npc.o.car && this.npc.o.car(); let gun = null; if (pl.flatMode) { const q = pl.flatHolder && pl.flatHolder.held; if (q && q.def && q.def.gun) gun = 'eyes'; } else for (const q of pl.hands) if (q.held && q.held.def && q.held.def.gun) gun = q; const D = g.dream && g.dream.guns; if (!gun && D && (D.held || D.gun)) gun = 'eyes';
    const L = []; for (const p of this.all) { const dx = p.x - h.x, dz = p.z - h.z, d = p.off = Math.hypot(dx, dz); if (p.hidden) { if ((p.hiddenT -= 0.1) < 0 && (d > 14 || f && (dx * f.x + dz * f.z) / (d * fl) < 0)) p.hidden = false; continue; } if (p.c) continue; let s = 0; const a = f ? (dx * f.x + dz * f.z) / ((d || 1) * fl) : 1;
      if (!p.tied && (d < 1.15 || d < 2.15 && a > 0.55)) s = 3 - d; if (hands) for (const q of hands) if (q.pos && Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < (p.tied ? 0.3 : 0.6)) s = 9; if (car && Math.abs(car.v) > 1) { const x = p.x - car.x, z = p.z - car.z, l = Math.hypot(x, z); if (l < 3.5 + Math.abs(car.v) * 0.9 && (x * Math.sin(car.ry) + z * Math.cos(car.ry)) * Math.sign(car.v) > -2 && Math.abs(x * Math.cos(car.ry) - z * Math.sin(car.ry)) < 2.2) s = 8; }
      if (gun === 'eyes' && d < 16 && f) { const t = (dx * f.x + dz * f.z) / fl, off = Math.sqrt(Math.max(0, d * d - t * t)); if (t > 0 && off < 0.45 + t * 0.02) s = Math.max(s, 6 - t * 0.1); } if (s > 0) L.push([s, p]); else if (d < 4.2 && a > 0.3) L.push([-d, p]); }
    L.sort((a, b) => b[0] - a[0]); let n = 0; for (const [s, p] of L) { if (s > 0) { if (n++ < 2) this.full(p, s >= 6 ? 'soon' : 'near'); } else { const c = this.free(p); if (c && !c.for) { this.cast(c, p); break; } if (c && c.for !== p && c.for.off > p.off + 1) { this.cast(c, p); break; } } }      // (one dressed at a time: a few hundredths of a hundredth of a second)
    for (let i = this.lent.length - 1; i >= 0; i--) { const c = this.lent[i], d = Math.hypot(c.pos.x - h.x, c.pos.z - h.z); c.calmT = this.calm(c) && d > 2.9 && !(hands && hands.some(q => q.pos && Math.hypot(q.pos.x - c.pos.x, q.pos.z - c.pos.z) < 0.9)) ? c.calmT + 0.1 : 0; if (c.calmT > 0.8) this.back(c); } }
  // (every picture: anything flying through the air at one of them)
  thrown() { const I = this.g.items && this.g.items.items; if (!I) return; for (const it of I) { if (it.resting || it.heldBy || it.dead || !it.vel) continue; const v = it.vel, s2 = v.x * v.x + v.z * v.z; if (s2 < 3) continue; const l = s2 * 0.09 + 0.3; for (const p of this.all) { if (p.c || p.hidden) continue; const dx = p.x - it.pos.x, dz = p.z - it.pos.z, d2 = dx * dx + dz * dz; if (d2 > l + 0.6) continue; const k = (dx * v.x + dz * v.z) / s2; if (k < -0.02 || k > 0.32) continue; const ex = dx - v.x * k, ez = dz - v.z * k, y = it.pos.y + v.y * k - 4.9 * k * k; if (ex * ex + ez * ez < 0.2 && y > p.y - 0.1 && y < p.y + 1.95) this.full(p, 'thrown'); } } }

  // ---------------------------------------------------------------- EVERY PICTURE
  show(on) { if (on === this.on) return; this.on = on; this.root.visible = on && this.isReady; if (!on) { while (this.lent.length) this.back(this.lent[0], true); for (const b of this.bubs || []) { b.s.visible = false; b.p = null; } } }
  update(dt, h) {
    if (!this.on || !this.isReady || this.gone) return; this.t += dt; const t = this.t; for (let i = this.hot.length - 1; i >= 0; i--) if (this.hot[i][0] <= t) this.hot.splice(i, 1)[0][1]();
    if ((this.due -= dt) <= 0) { this.due = 0.1; this.who(h); } this.thrown(); for (const p of this.all) this.live(p, dt, h); this.draw(h); for (const b of this.bubs || []) if (b.p) { if (b.p.speakT <= 0 || b.p.c || b.p.hidden) { b.p = null; b.s.visible = false; } else b.p.headPos(b.h); } }
  live(p, dt, h) {
    const A = p.A, B = p.B; if (!A.M) return; A.t += dt * A.r * p.rate; if (B.M) { B.t += dt * B.r * p.rate; p.k += dt * p.kr; if (p.k >= 1) { p.A = B; p.B = A; A.M = null; p.k = 0; if (p.next) { const [n, s, o] = p.next; p.next = null; p.do(n, s, o); } } } else if (A.M.once && A.t > A.M.s - 0.12) { const n = p.then || p.base; p.then = null; p.do(n, 0.45); } const M = p.A.M; if (!M.once && !M.live && p.A.t > M.s * 64) p.A.t %= M.s;
    if (p.speakT > 0) { p.speakT -= dt; const u = p.speakFor - p.speakT; p.talk += ((p.speakT > 0.7 ? 0.35 + 0.65 * Math.abs(Math.sin(u * 11) * Math.sin(u * 4.3 + 1)) : 0) - p.talk) * Math.min(1, dt * 18); } else if (p.singing) p.talk = 0.25 + 0.55 * Math.abs(Math.sin(this.t * 6.1) * Math.sin(this.t * 2.3)); else if (p.talk > 0.001) p.talk *= Math.max(0, 1 - dt * 12); else p.talk = 0; if (p.c) return;
    p.wink -= dt; if (p.wink < 0) p.wink = rnd(2, 6); p.lid = p.move === 'sitSleep' ? 1 : p.wink < 0.16 ? Math.sin(p.wink / 0.16 * Math.PI) : 0;
    // walking: along to each place in turn, round to the way they're going, and slower into the last of it
    const W = p.path; if (W) { const [tx, tz] = W.L[W.i], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), last = W.i === W.L.length - 1, want = Math.atan2(dx, dz), dy = wrap(want - p.yaw); if (d > 0.05) p.yaw += clamp(dy, -dt * 5, dt * 5); W.v += (W.sp * (Math.abs(dy) > 1 ? 0.15 : 1) * (last ? clamp(d / 0.5, 0.35, 1) : 1) - W.v) * Math.min(1, dt * 5); const s = Math.min(d, W.v * dt); if (d > 1e-4) { p.x += dx / d * s; p.z += dz / d * s; p.y = this.floor(p.x, p.z); } const G = p.B.M && p.B.M.speed ? p.B : p.A; if (G.M.speed) G.r = Math.max(0.3, W.v / (G.M.speed * p.big)); if (d < (last ? 0.06 : 0.3)) { if (!last) W.i++; else { p.path = null; if (W.o.yaw !== undefined) p.faceTo = W.o.yaw; if (W.o.move) p.base = W.o.move; p.do(p.base, 0.4); if (W.o.done) W.o.done(p); } } }
    else if (p.faceTo !== null) { const dy = wrap(p.faceTo - p.yaw); p.yaw += clamp(dy, -dt * 3.2, dt * 3.2) * Math.min(1, 0.25 + Math.abs(dy) * 2); if (Math.abs(dy) < 0.01) { p.yaw = p.faceTo; p.faceTo = null; } }
    // looking: at whoever's been asked for; or at you, if you're near and there's nothing better on
    let y = 0, x = 0, at = null; if (p.eyeT > 0) { p.eyeT -= dt; at = p.eye; } else if (p.off < 3.4 && p.shy <= 0 && p.move !== 'sitSleep') at = h; if (at && p.move !== 'sitSleep') { const e = at.headPos ? at.headPos(_d) : at, dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1, a = wrap(Math.atan2(dx, dz) - p.yaw); if (Math.abs(a) < 2) { y = clamp(a, -1.05, 1.05); x = clamp(-Math.atan2(e.y - (p.y + (p.sit ? p.sit + 0.72 : 1.5) * p.big), d), -0.45, 0.5); } } const k = 1 - Math.exp(-dt * 5); p.ly += (y - p.ly) * k; p.lp += (x - p.lp) * k; }
  // who's in the picture, how much of each is drawn, and their numbers off to the chip
  draw(h) {
    const f = this.g.player.fwd, fl = f ? Math.hypot(f.x, f.y || 0, f.z) || 1 : 1, big = !this.lite, km = big ? 2 : 1, most = big ? 420000 : 120000, L = this.seen || (this.seen = []); L.length = 0; let tris = 0; for (const M of this.models.values()) for (const l of M.lods) l.n = 0; for (const X of this.things.values()) X.n = 0; let nb = 0;
    for (const p of this.all) { if (p.c || p.hidden || !p.T) continue; const dx = p.x - h.x, dy = p.y + 0.9 - h.y, dz = p.z - h.z, d = Math.hypot(dx, dy, dz); p.d3 = d; if (d > (this.o.far || 45)) continue; if (f && d > 2.4 && (dx * f.x + dy * (f.y || 0) + dz * f.z) / (d * fl) < 0.3 - 1.1 / d) continue; let i = L.length; L.push(p); while (i > 0 && L[i - 1].d3 > d) { L[i] = L[i - 1]; i--; } L[i] = p; }
    for (const p of L) { const M = this.models.get(p.m), n = M.lods.length, w = (q) => NEAR[q] * km * (p.lod <= q ? 1.08 : 0.92); p.lod = Math.min(n - 1, p.d3 < w(0) ? 0 : p.d3 < w(1) ? 1 : p.d3 < w(2) ? 2 : 3); tris += M.lods[p.lod].tris; }
    for (let q = 0; q < 3 && tris > most; q++) for (let i = L.length - 1; i >= 0 && tris > most; i--) { const p = L[i], M = this.models.get(p.m); if (p.lod <= q && p.lod < M.lods.length - 1) { tris -= M.lods[p.lod].tris - M.lods[p.lod + 1].tris; p.lod++; } }
    for (const p of L) { const M = this.models.get(p.m), l = M.lods[p.lod], a = l.a, o = l.n++ * N, two = p.k > 0 && p.B.M; a[o] = p.x; a[o + 1] = p.y; a[o + 2] = p.z; a[o + 3] = p.yaw; a[o + 4] = this.rowOf(p.A); a[o + 5] = two ? this.rowOf(p.B) : 0; a[o + 6] = two ? ease(Math.min(1, p.k)) : 0; a[o + 7] = p.big; a[o + 8] = p.ly; a[o + 9] = p.lp; a[o + 10] = p.talk; a[o + 11] = p.lid; a[o + 12] = p.dyeRow; a[o + 13] = p.wide;
      if (this.blobs && p.d3 < 14) { _m.makeTranslation(p.x, p.y + 0.006, p.z); this.blobs.setMatrixAt(nb++, _m); } if (p.d3 < (this.o.hold || 11)) this.carry(p); }
    for (const c of this.lent) if (c.who && !c.have && !c.down && c.off < 9) this.carry(c.who, c);
    for (const M of this.models.values()) for (const l of M.lods) { l.g.instanceCount = l.n; l.o.visible = l.n > 0; if (l.n) { l.b.clearUpdateRanges(); l.b.addUpdateRange(0, l.n * N); l.b.needsUpdate = true; } } if (this.blobs) { this.blobs.count = nb; this.blobs.visible = nb > 0; this.blobs.instanceMatrix.needsUpdate = true; } for (const X of this.things.values()) for (const o of X.L) { o.count = X.n; o.visible = X.n > 0; if (X.n) o.instanceMatrix.needsUpdate = true; } this.stats.drawn = L.length; this.stats.tris = tris; this.stats.full = this.lent.length; }
  // what's in their hands: where it was, that moment, when the move was made
  // (and with a full one of them: in their own hand, wherever that's got to. c: who it is)
  carry(p, c = null) { const S = p.k > 0.5 && p.B.M ? p.B : p.A, M = S.M, TH = M.things; if (!TH) return; const two = p.k > 0 && p.B.M, O = two ? (S === p.B ? p.A : p.B) : null, u = (M.once ? Math.min(1, S.t / M.s) : (S.t / M.s) % 1) * (M.n - 1), i = Math.floor(u), f = u - i, j = Math.min(M.n - 1, i + 1), cu = c ? ease(c.cupK ?? 1) : 1, sc0 = two ? (S === p.B ? clamp(p.k * 2 - 1, 0, 1) : clamp(1 - p.k * 2, 0, 1)) : 1;
    for (const kind in TH) { const X = this.things.get(kind), D = TH[kind]; if (!X || X.n >= 24) continue; const a = i * 8, b = j * 8; if (D[a + 7] < 0.01) continue; const D2 = O && O.M.things && O.M.things[kind], sc = cu * (D2 ? 1 : sc0); _q.set(D[a] + (D[b] - D[a]) * f, D[a + 1] + (D[b + 1] - D[a + 1]) * f, D[a + 2] + (D[b + 2] - D[a + 2]) * f, D[a + 3] + (D[b + 3] - D[a + 3]) * f).normalize(); _a.set(D[a + 4] + (D[b + 4] - D[a + 4]) * f, D[a + 5] + (D[b + 5] - D[a + 5]) * f, D[a + 6] + (D[b + 6] - D[a + 6]) * f);
      // (the same thing in the next move too: along with the hand from the one to the other)
      if (D2) { const v = (O.M.once ? Math.min(1, O.t / O.M.s) : (O.t / O.M.s) % 1) * (O.M.n - 1), e = Math.floor(v) * 8, g = S === p.B ? 1 - ease(Math.min(1, p.k)) : ease(Math.min(1, p.k)); _a.lerp(_p2.set(D2[e + 4], D2[e + 5], D2[e + 6]), g); _q.slerp(_q2.set(D2[e], D2[e + 1], D2[e + 2], D2[e + 3]), g); }
      _a.multiplyScalar(p.big); _r.setFromAxisAngle(UP, p.yaw); _a.applyQuaternion(_r); _q.premultiply(_r); _a.x += p.x; _a.y += p.y; _a.z += p.z; if (c) this.toHand(p, c); _m.compose(_a, _q, _s.setScalar(D[a + 7] * Math.max(0.001, sc))); for (const o of X.L) o.setMatrixAt(X.n, _m); X.n++; } }
  toHand(p, c) { const T = p.T, r = c.rag; let bd = 9; for (let s = 0; s < 2; s++) { this.local(p, T.keep[PARTS + s], _p3, _q3, PARTS + s); _r.setFromAxisAngle(UP, p.yaw); _p3.applyQuaternion(_r); _q3.premultiply(_r); _p3.x += p.x; _p3.y += p.y; _p3.z += p.z; const d = _p3.distanceTo(_a); if (d < bd) { bd = d; _p4.copy(_p3); _q4.copy(_q3); this.side = s; } } const b = r.bones[T.keep[PARTS + this.side]]; _q4.invert(); _a.sub(_p4).applyQuaternion(_q4).applyQuaternion(b.quaternion).add(b.position); _q.premultiply(_q4).premultiply(b.quaternion); }
  dispose() {
    if (this.gone) return; this.gone = true; OPEN.delete(this); while (this.lent.length) this.back(this.lent[0], true); for (const p of this.all) leave(p); for (const M of this.models.values()) { if (M.E && --M.E.n <= 0) { for (const c of M.E.L) { c.crowd = null; c.dispose(); } this.npc.crowdKept.delete(M.m); } if (M.K && --M.K.n <= 0) { if (M.K.T && M.K.T.tex) M.K.T.tex.dispose(); STOCK.delete(M.K.key); } for (const l of M.lods) { for (const k in l.g.attributes) if (!/^c[A-D]$/.test(k)) delete l.g.attributes[k]; l.g.index = null; l.g.userData.keep = false; l.g.dispose(); } if (M.mat) M.mat.dispose(); if (M.S) { M.S.crowd--; if (this.npc) this.npc.release(M.m); } }
    for (const X of this.things.values()) for (const o of X.L) { o.geometry.dispose(); o.dispose(); } if (this.blobs) { this.blobs.geometry.dispose(); this.blobs.material.dispose(); this.blobs.dispose(); } for (const b of this.bubs || []) { b.s.removeFromParent(); b.x.dispose(); b.s.material.dispose(); } this.dyes.dispose(); this.root.removeFromParent(); this.models.clear(); this.all.length = 0; this.hot.length = 0; }
}
const _q2 = Q(), _p2 = V(), _q3 = Q(), _p3 = V(), _q4 = Q(), _p4 = V();
