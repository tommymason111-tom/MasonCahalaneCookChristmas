// THE POOL TABLE at the clubhouse: its balls, its cue and whose go it is (clubin.js draws the table itself; clubballs.js does the sums; your own shot's in xmas/poolshot.js). A pub's set: seven reds, seven yellows, the black, the white.
//
//   new ClubPool(group, uniforms, room)   group: the clubhouse's; room: the piece of shader that shows the room in what shines
//   update(dt, a, b)      every picture you're in the clubhouse for, with where you are (the building's metres): rolls them, and shows them if you're near enough to see
//   play(dt, game, hint)  you at the table: hands, cue, the view over the white (poolshot.js, fetched when you first come near)
//   tap(ray, reach)       phone and mouse: a tap on the table gets you down to it. True if it was the table
//   still, d, over        nothing's rolling; how far off you are; it's about to be set up again
//   x, z, vx, vz, up      every ball's (the table's own metres, from its middle: x across, z along; up: 2 on the table, 1 dropping, 0 gone). 0-6 red, 7 the black, 8-14 yellow, 15 the white. sums: the lot (clubballs.js)
//
// A PROPER GAME (xmas/poolgame.js). Till game's set the table looks after itself: the white comes back, it racks up again when it's over, and anybody can have a go
//   game = anything       it does nothing by itself from now on: onShot is told once everything's stopped, and that's it
//   can(by)               whose go it is: 'me' is whoever's in the headset or on the screen; anybody else's hit doesn't count. null: anybody's
//   onShot(s)             { by, first: 'red' | 'yellow' | 'black' | null, potted: ['red', ...] in order, ids, white: it went in, cushion: how many balls touched one after the first hit, off: [], time }
//   onPot(kind, i)        the moment one goes down
//   wrong(i), who()       (yours to set, if you like) a ball you're not to hit first: the line goes red on it; where whoever's go it is is stood, [x, z] in the table's own metres: the view on a screen keeps clear of them
//   rack(), place(x, z), hand(on)      set up; the white put down there (the table's own metres), or as near as it fits; the white's yours to put down behind the line till you hit it
//   shoot(x, z, v, spin, by)           a shot from the white towards x, z (the BUILDING's metres), v metres a second (0.8 soft, 2, 4 hard, 6.5 to break), spin { side, top } -1 to 1. The cue comes off the rails and plays it. False if it can't
//   strike(nx, nz, v, spin, by)        the same, now, with no cue shown: for somebody who's got their own in their hands
//   view(on), onPlay(), onBack(), onCue()      down over the white, or stood up again; PLAY POOL and BACK were pressed (if you've set them: otherwise they just happen); you've picked the cue up
//   aiming                you're lining one up
//   RACK, spare(at, dir, fat)     the four cues stood in the rack on the wall (the table's own metres); a second cue, shown there (null: it's not): the one on the table while yours is one off the wall, or the one in the rack you're pointing at
//   glow(a, b)            how brightly the two of them are lit up (1: as they are)
//   dispose()
//
// Nothing's worked out while they're still, and none of it's in the physics.
import * as THREE from 'three';
import { POOL } from './clubspec.js';
import { sfx } from '../audio.js';
import { Balls, N, WHITE, BLACK, H, HA, HB, HEAD, TOP, kindOf } from './clubballs.js';

const BED = POOL.bed, RAIL = POOL.rail, LONG = 1.45;
// (as tools/park/clubin_left.py cuerack() has them: leant back against the wall a touch)
export const RACK = [-0.27, -0.162, 0.162, 0.27].map(u => ({ at: new THREE.Vector3(3.348 - POOL.x, 0.5, 8.22 - u - POOL.z), dir: new THREE.Vector3(-0.012, 1, 0).normalize() }));
const LAMPS = [-0.52, 0, 0.52], LAMPY = 1.86;      // (the three shades over it, along the table; where the light in them is)
const LIT = { top: [2.7, 2.42, 1.86], low: [0.03, 0.26, 0.1], day: [0.3, 0.29, 0.27] };      // (how bright it is on the cloth, as the light worked out for the room has it: under the lamps, off the cloth, from everywhere else)
const TINT = { red: [0.62, 0.02, 0.018], yellow: [0.86, 0.5, 0.02], black: [0.012, 0.012, 0.014], white: [0.86, 0.82, 0.7] };
const V = () => new THREE.Vector3(), _a = V(), _c = V(), _d = V(), _p = V(), _s = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _one = V().setScalar(1), UP = new THREE.Vector3(0, 1, 0), num = (v) => (+v).toFixed(4);

const VERT = `
attribute vec3 tint; attribute float part; attribute vec4 dye; varying vec2 vUv; varying vec3 vTint, vN, vO, vAt, vEye; flat varying float vPart, vKind;
void main() {
  vUv = uv; vTint = tint * dye.rgb; vKind = dye.a; vPart = part; vO = normal; vN = mat3( instanceMatrix ) * normal; vec3 p;
  if ( part > 1.5 ) { p = ( instanceMatrix * vec4( 0.0, position.y, 0.0, 1.0 ) ).xyz; vec3 q = ( instanceMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz; vec2 s = normalize( vec2( - q.z, q.x ) + vec2( 1e-6 ) ) * position.x; p = vec3( p.x + s.x, ${num(BED + 0.0008)}, p.z + s.y ); }      // (the cue's shadow: flat on the cloth under it)
  else if ( part > 0.5 ) p = vec3( instanceMatrix[ 3 ].x + position.x, ${num(BED + 0.0009)} + float( gl_InstanceID ) * 0.00003, instanceMatrix[ 3 ].z + position.z );      // (a ball's, and it doesn't roll with it)
  else p = ( instanceMatrix * vec4( position, 1.0 ) ).xyz;
  vAt = p; vEye = ( cameraPosition - modelMatrix[ 3 ].xyz ) * mat3( modelMatrix ); gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
}`;
const FRAG = (room) => `
uniform mediump sampler2DArray tRound; uniform float uShow; varying vec2 vUv; varying vec3 vTint, vN, vO, vAt, vEye; flat varying float vPart, vKind;
${room}
const vec3 TOPL = vec3( ${LIT.top.map(num)} ), LOWL = vec3( ${LIT.low.map(num)} ), DAY = vec3( ${LIT.day.map(num)} ); const vec2 AT = vec2( ${num(POOL.x)}, ${num(POOL.z)} );
void main() {
  vec2 on = abs( vAt.xz - AT );
  if ( vPart > 0.5 ) { if ( on.x > ${num(HA - 0.001)} || on.y > ${num(HB - 0.001)} ) discard; float k;
    if ( vPart > 1.5 ) k = 0.42 * smoothstep( 1.0, 0.1, abs( vUv.x ) ) * smoothstep( 0.0, 0.06, vUv.y ) * smoothstep( 1.0, 0.97, vUv.y ); else { float l = 1.0 / sqrt( 1.0 + dot( vUv, vUv ) * 9.0 ); k = clamp( ( l * l * l - 0.0317 ) * 0.92, 0.0, 1.0 ); }
    gl_FragColor = vec4( 0.0, 0.0, 0.0, k ); return; }
  vec3 n = normalize( vN ), v = normalize( vEye - vAt ), r = reflect( - v, n ), a = vTint; float up = n.y * 0.5 + 0.5, over = step( on.x, ${num(HA + 0.06)} ) * step( on.y, ${num(HB + 0.06)} );
  if ( vKind > 0.5 ) { vec2 q = vO.xy / 0.42; float e = fwidth( q.x ) + 0.01, d = length( q ); if ( d < 1.0 ) { float i = min( abs( length( ( q - vec2( 0.0, 0.29 ) ) * vec2( 1.0, 1.05 ) ) - 0.21 ), abs( length( q + vec2( 0.0, 0.25 ) ) - 0.27 ) ); a = mix( a, vec3( 0.82, 0.8, 0.72 ) * smoothstep( 0.085 - e, 0.085 + e, i ), smoothstep( 1.0, 1.0 - e * 2.0, d ) ); } }      // (the black's 8, in its white spot)
  // the three lamps over the table: how much of each this bit of it faces, and each one seen in it as a round shine
  float dn = 0.0; vec3 s = room( vAt, r, 0.12, 2.0 );
  for ( int i = 0; i < 3; i ++ ) { vec3 to = vec3( AT.x, ${num(LAMPY)}, AT.y + float( i - 1 ) * ${num(LAMPS[2])} ) - vAt; dn += max( dot( n, normalize( to ) ), 0.0 ) / max( 0.4, dot( to, to ) ); if ( r.y > 0.05 ) { vec2 h = r.xz * ( to.y / r.y ) - to.xz; float d = length( h ); s = mix( s, vec3( 5.2, 4.7, 3.9 ) * ( 1.0 + 2.5 * smoothstep( 0.05, 0.03, d ) ), smoothstep( 0.172, 0.158, d ) ); } }
  float low = smoothstep( 0.0, 0.05, vAt.y - ${num(BED)} ); vec3 l = TOPL * dn * 0.42 * mix( 0.45, 1.0, over ) + DAY * ( 0.35 + 0.65 * up ) + LOWL * ( 1.0 - up ) * ( 0.35 + 0.65 * low ) * over;
  float w = pow( 1.0 - max( dot( n, v ), 0.0 ), 5.0 ); vec3 c = a * l + s * ( 0.045 + 0.6 * w ) * mix( 0.3, 1.0, up );
  c *= uShow; c = mix( c, 0.62 + 0.38 * ( 1.0 - exp( - ( c - 0.62 ) / 0.38 ) ), step( 0.62, c ) ); gl_FragColor = vec4( c, 1.0 );
  #include <colorspace_fragment>
}`;

// a ball and its shadow; a cue stood on its fat end, and its shadow
function shape(rings, flat) { const P = [], T = [], K = [], M = [], U = [], I = [], add = (p, n, t, k, u) => { P.push(...p); M.push(...n); T.push(...t); K.push(k); U.push(...u); return K.length - 1; }; rings(add, I); flat(add, I); const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', M, 3], ['tint', T, 3], ['part', K, 1], ['uv', U, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(POOL.x, BED, POOL.z), 1.4); return g; }
const ballShape = () => shape((add, I) => { const A = 22, B = 14, r = POOL.ball; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const t = j / B * Math.PI, f = i / A * 2 * Math.PI, n = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)], q = add(n.map(v => v * r), n, [1, 1, 1], 0, [0, 0]); if (j < B && i < A) { if (j) I.push(q, q + 1, q + A + 1); if (j < B - 1) I.push(q + 1, q + A + 2, q + A + 1); } } },
  (add, I) => { const s = POOL.ball * 3, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => add([x * s, 0, z * s], [0, 1, 0], [0, 0, 0], 1, [x, z])); I.push(q[0], q[2], q[1], q[0], q[3], q[2]); });
const CUE = [[0, 0.0145, 0x18181a], [0.03, 0.0145, 0x18181a], [0.031, 0.0145, 0x4e281a], [0.36, 0.0125, 0x4e281a], [0.361, 0.0125, 0x1c1a1a], [0.372, 0.0124, 0x1c1a1a], [0.373, 0.0124, 0xdeb070], [LONG - 0.025, 0.0056, 0xe8c082], [LONG - 0.024, 0.0058, 0xcea860], [LONG - 0.008, 0.0056, 0xcea860], [LONG - 0.007, 0.0055, 0x3c6eb0], [LONG, 0.0042, 0x3c6eb0]];
const cueShape = () => shape((add, I) => { const A = 14, col = new THREE.Color(), e = add([0, 0, 0], [0, -1, 0], [0.01, 0.01, 0.01], 0, [0, 0]); let q0 = 0; CUE.forEach(([y, r, h], j) => { col.set(h); for (let i = 0; i <= A; i++) { const f = i / A * 2 * Math.PI, q = add([Math.cos(f) * r, y, Math.sin(f) * r], [Math.cos(f), 0, Math.sin(f)], [col.r, col.g, col.b], 0, [0, 0]); if (!j && !i) q0 = q; if (i < A) { if (j < CUE.length - 1) I.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); if (!j) I.push(e, q, q + 1); } } });
  const t = add([0, LONG + 0.001, 0], [0, 1, 0], [0.05, 0.16, 0.42], 0, [0, 0]), last = q0 + (CUE.length - 1) * (A + 1); for (let i = 0; i < A; i++) I.push(t, last + i + 1, last + i); },
  (add, I) => { const w = 0.03, q = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, y]) => add([x * w, y * LONG, 0], [0, 1, 0], [0, 0, 0], 2, [x, y])); I.push(q[0], q[2], q[1], q[0], q[3], q[2], q[0], q[1], q[2], q[0], q[2], q[3]); });

const SHOT = { at: V(), dir: V() };
export class ClubPool {
  constructor(group, uniforms, room) {
    const m = this.mat = new THREE.ShaderMaterial({ uniforms: { tRound: uniforms.tRound, uShow: uniforms.uShow }, vertexShader: VERT, fragmentShader: FRAG(room), toneMapped: false, transparent: true }); m.name = 'clubhouse: pool balls'; m.userData.eyeOwn = m.userData.keep = true; this.group = group;
    const inst = (g, n, name) => { const o = new THREE.InstancedMesh(g, m, n); o.name = name; o.userData.live = o.userData.park = true; o.frustumCulled = true; o.raycast = () => {}; o.matrixAutoUpdate = false; o.visible = false; o.renderOrder = 1; o.boundingSphere = g.boundingSphere; g.userData.keep = true; group.add(o); o.updateMatrixWorld(true); return o; };
    const bg = ballShape(), dye = new Float32Array(N * 4), cg = cueShape(); for (let i = 0; i < N; i++) dye.set([...(i === WHITE ? TINT.white : i === BLACK ? TINT.black : i < BLACK ? TINT.red : TINT.yellow), i === BLACK ? 1 : 0], i * 4);
    bg.setAttribute('dye', new THREE.InstancedBufferAttribute(dye, 4)); this.dye = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, 0, 1, 1, 1, 0]), 4); this.dye.setUsage(THREE.DynamicDrawUsage); cg.setAttribute('dye', this.dye); this.balls = inst(bg, N, 'clubhouse: the pool balls'); this.stick = inst(cg, 2, 'clubhouse: the cue'); this.stick.count = 1; this.stick.frustumCulled = false;
    const t = this.sums = new Balls(); for (const k of ['x', 'z', 'y', 'vx', 'vz', 'up']) this[k] = t[k]; t.hear = (what, w, i) => this.heard(what, w, i); this.q = Array.from({ length: N }, () => new THREE.Quaternion()); this.white = { x: 0, z: 0 }; this.acc = 0;
    this.game = null; this.turn = null; this.by = null; this.live = false; this.inHand = false; this.onShot = this.onPot = this.onPlay = this.onBack = this.onCue = this.wrong = this.who = this.onRack = null; this.me = null; this.asked = false; this.over = 0;
    this.cue = { at: V(), dir: V(), to: V(), tod: V(), mode: 'rest', t: 0, hand: null, len: 1, from: null }; this.t = 0; this.d = 99; this.rack(); this.restCue(true); this.draw();
  }
  get still() { return !this.sums.moving; }
  get moving() { return this.sums.moving; }
  get aiming() { return !!(this.me && this.me.aiming); }
  // ---- whose go it is, and what happened
  can(by) { this.turn = by == null ? null : by; if (this.me) this.me.turned(); }
  mayI(by = 'me') { return this.turn === null || this.turn === by; }
  // set up for a new game: the triangle with its black on the spot, the white just behind the line
  rack() { this.sums.rack(); for (let b = 0; b < N; b++) this.q[b].setFromEuler(new THREE.Euler(b === BLACK ? -1.1 : b * 2.1, b * 1.3, b === BLACK ? 0.3 : b)); this.over = 0; this.live = false; this.acc = 0; this.dirty = true; }
  place(x, z) { const p = this.sums.place(x, z, this.inHand ? HEAD : HB); this.dirty = true; return p; }
  hand(on = true) { this.inHand = !!on; if (on) this.place(0, HEAD - 0.03); }
  strike(nx, nz, v, spin, by) { if (!this.still || this.over || this.up[WHITE] !== 2 || by !== undefined && !this.mayI(by)) return false; this.by = by !== undefined ? by : this.turn; this.inHand = false; this.live = true; this.acc = 0; this.sums.strike(nx, nz, v, spin); this.say('poolball', Math.min(1, 0.25 + v * 0.2), this.x[WHITE], this.z[WHITE]); return true; }
  knock(i, vx, vz) { const v = Math.hypot(vx, vz); if (i === WHITE && this.still && v > 0.05) this.strike(vx / v, vz / v, v, null); else this.sums.push(i, vx, vz); }
  // they've all stopped. In a proper game that's for whoever's running it; otherwise the white comes back if it went down, and it's set up again once the black's gone (or everything else has)
  settle() {
    this.dirty = true; const s = this.sums.shot; if (this.live && s) { this.live = false; if (this.onShot) this.onShot({ by: this.by, ...s }); } if (this.game) return;
    let left = 0; for (let i = 0; i < WHITE; i++) if (this.up[i] && i !== BLACK) left++; if (!this.up[BLACK] || (!left && !this.up[WHITE])) { this.over = 2.5; return; } if (!this.up[WHITE]) { this.hand(true); this.say('clack', 0.3, this.x[WHITE], this.z[WHITE]); } }
  heard(what, w, i) { if (what === 'ball') this.click('poolball', w, i); else if (what === 'cushion') this.click('hit_soft', w * 0.6, i); else if (what === 'pot') { this.say('hit_soft', Math.min(0.8, 0.3 + w * 0.15), this.x[i], this.z[i]); if (this.onPot && this.live) this.onPot(kindOf(i), i); } else this.say('thud', 0.35, this.x[i], this.z[i]); }
  click(name, v, i) { if (v < 0.03 || this.t - (this.clicked || 0) < 0.03 && v < (this.hard || 0)) return; this.clicked = this.t; this.hard = v; this.say(name, Math.min(1, 0.12 + v * 0.35), this.x[i], this.z[i]); }

  // lying across the end they break from, on the two long rails
  // (from: which of the rack's it is, if it's one of those: it goes back there)
  restCue(now) { const c = this.cue; c.mode = 'rest'; c.hand = null; c.t = 0; c.len = 1; this.home(); if (now) { c.at.copy(c.to); c.dir.copy(c.tod); c.t = 1; this.setCue(); } }
  home(table = false) { const c = this.cue; if (c.from !== null && !table) { const R = RACK[c.from]; c.to.copy(R.at); c.tod.copy(R.dir); return; } const x0 = -0.66, z0 = HEAD - 0.155, x1 = 0.77, z1 = HEAD - 0.245; c.tod.set(x1 - x0, -0.0045, z1 - z0).normalize(); c.to.set(x0, RAIL + 0.0135, z0); }
  setCue() { const c = this.cue; _q.setFromUnitVectors(UP, c.dir); _m.compose(_p.set(c.at.x + POOL.x, c.at.y, c.at.z + POOL.z), _q, _a.set(1, c.len, 1)); this.stick.setMatrixAt(0, _m); this.stick.instanceMatrix.needsUpdate = true; }      // (len: a bit longer than it is, for a white that's right across the table)
  spare(at, dir, fat = 1) { const S = this.stick; if (!at) { if (S.count > 1) S.count = 1; return; } _q.setFromUnitVectors(UP, dir); _m.compose(_p.set(at.x + POOL.x, at.y, at.z + POOL.z), _q, _a.set(fat, 1, fat)); S.setMatrixAt(1, _m); S.instanceMatrix.needsUpdate = true; S.count = 2; }
  glow(a, b) { const D = this.dye, A = D.array; if (A[0] === a && A[4] === b) return; A[0] = a; A[1] = 1 + (a - 1) * 0.86; A[2] = 1 + (a - 1) * 0.5; A[4] = b; A[5] = 1 + (b - 1) * 0.86; A[6] = 1 + (b - 1) * 0.5; D.needsUpdate = true; }
  draw() { this.dirty = false; const e = this.acc; for (let i = 0; i < N; i++) { const s = i === WHITE ? POOL.white / POOL.ball : 1; if (this.up[i]) _m.compose(_p.set(POOL.x + this.x[i] + this.vx[i] * e, BED + POOL.ball * s + this.y[i], POOL.z + this.z[i] + this.vz[i] * e), this.q[i], _a.setScalar(s)); else _m.makeScale(0, 0, 0).setPosition(POOL.x + 3, 0.3, POOL.z); this.balls.setMatrixAt(i, _m); } this.balls.instanceMatrix.needsUpdate = true; this.white.x = POOL.x + this.x[WHITE]; this.white.z = POOL.z + this.z[WHITE]; }
  say(name, vol, x, z) { this.group.localToWorld(_s.set(POOL.x + x, BED, POOL.z + z)); sfx(name, _s, vol); }

  update(dt, a, b) {
    const d = Math.hypot(Math.max(0, Math.abs(a - POOL.x) - POOL.size[0] / 2), Math.max(0, Math.abs(b - POOL.z) - POOL.size[1] / 2)), on = d < 10; this.d = d; if (this.balls.visible !== on) this.balls.visible = this.stick.visible = on; if (!on) { if (!this.game && (!this.still || this.over)) this.rack(); if (this.me) this.me.away(); return; }
    this.t += dt; if (!this.still) this.roll(Math.min(dt, 0.05)); else if (this.over && (this.over -= dt) <= 0) { this.over = 0; this.rack(); } if (this.dirty) this.draw(); this.cueing(dt);
  }
  // ---- the balls rolling: so many small steps, the same ones however fast the pictures come
  roll(dt) {
    const t = this.sums; this.acc += dt; while (this.acc >= H && t.moving) { this.acc -= H; t.step(); } if (!t.moving) this.acc = 0;
    for (let i = 0; i < N; i++) { const w = Math.hypot(t.wx[i], t.wy[i], t.wz[i]); if (this.up[i] && w > 0.05) this.q[i].premultiply(_q.setFromAxisAngle(_a.set(t.wx[i] / w, t.wy[i] / w, t.wz[i] / w), w * dt)); }
    this.dirty = true; if (!t.moving) this.settle();
  }

  // ---- how the cue lies for a shot along nx, nz: up over the cushion (or a ball) that's behind the white, its tip where the spin wants it. back: how far off the white it is. (Into out.at and out.dir, the table's own metres)
  lie(nx, nz, back, spin, out) {
    const x = this.x[WHITE], z = this.z[WHITE], r = POOL.white, a = spin ? spin.side * 0.5 * r : 0, b = spin ? spin.top * 0.5 * r : 0; let e = 9; if (nx) e = Math.min(e, (HA + (nx > 0 ? x : -x)) / Math.abs(nx)); if (nz) e = Math.min(e, (HB + (nz > 0 ? z : -z)) / Math.abs(nz)); let t = Math.max(0.05, Math.atan2(RAIL + 0.022 - BED - r - b, Math.max(0.03, e)));
    for (let i = 0; i < WHITE; i++) { if (this.up[i] !== 2) continue; const dx = this.x[i] - x, dz = this.z[i] - z, l = -(dx * nx + dz * nz); if (l > 0.02 && l < 1.3 && Math.abs(dx * nz - dz * nx) < POOL.ball + 0.012) t = Math.max(t, Math.atan2(POOL.ball * 2 + 0.014 - r - b, l)); }
    t = Math.min(0.62, t); const c = Math.cos(t), s = Math.sin(t), f = Math.sqrt(Math.max(0, r * r - a * a - b * b)) + back + LONG; out.dir.set(nx * c, -s, nz * c); out.at.set(x - nz * a + nx * s * b, BED + r + c * b, z + nx * a + nz * s * b).addScaledVector(out.dir, -f); return out; }
  // ---- a shot by somebody who's not holding it: the cue comes off the rails, draws back and plays it
  shoot(x, z, v = 2, spin = null, by = undefined) { const c = this.cue; if (!this.still || this.over || this.up[WHITE] !== 2 || c.mode === 'hand' || c.mode === 'shot' && c.t < 0.75 || by !== undefined && !this.mayI(by)) return false; const dx = x - POOL.x - this.x[WHITE], dz = z - POOL.z - this.z[WHITE], l = Math.hypot(dx, dz); if (l < 0.012) return false;
    c.mode = 'shot'; c.t = 0; c.v = Math.min(TOP, v); c.nx = dx / l; c.nz = dz / l; c.spin = spin; c.by = by; c.hit = false; return true; }
  tap(ray, reach) {
    this.group.worldToLocal(_c.copy(ray.origin)); this.turnIn(_d.copy(ray.direction)); if (!this.balls.visible || _d.y > -0.02) return false; const t = (BED + POOL.ball - _c.y) / _d.y; if (t < 0 || t > reach || this.d > 1.3) return false; if (Math.abs(_c.x + _d.x * t - POOL.x) > HA + 0.12 || Math.abs(_c.z + _d.z * t - POOL.z) > HB + 0.12) return false; if (this.me) this.me.start(); return true; }
  view(on) { if (this.me) this.me.view(on); }
  cueing(dt) {
    const c = this.cue;
    if (c.mode === 'shot') { c.t += dt; const T = c.t, back = T < 0.42 ? 0.05 + 0.17 * Math.sin(Math.min(1, T / 0.42) * Math.PI / 2) : T < 0.5 ? 0.22 - 0.22 * ((T - 0.42) / 0.08) ** 2 : -0.05 * Math.min(1, (T - 0.5) / 0.08);
      if (!c.hit) { this.lie(c.nx, c.nz, Math.max(0, back), c.spin, SHOT); c.to.copy(SHOT.at); c.tod.copy(SHOT.dir); } else c.to.copy(SHOT.at).addScaledVector(SHOT.dir, -back); const k = T < 0.42 ? 1 - Math.exp(-dt * 14) : 1; c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); this.setCue();
      if (!c.hit && T >= 0.5) { this.lie(c.nx, c.nz, 0, c.spin, SHOT); c.hit = true; this.strike(c.nx, c.nz, c.v, c.spin, c.by); } if (T > 0.75 && (this.still || T > 1.6)) this.restCue(); return; }
    if (c.mode === 'rest' && c.t < 1) { c.t += dt; const k = c.t >= 1 ? 1 : 1 - Math.exp(-dt * 7); c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); if (c.t < 0.5) c.at.y += dt * 0.5; if (c.t >= 1 && c.from !== null) this.racked(); this.setCue(); }
  }
  // it's back in the rack: the one on the table's the one that's told where to go again
  racked() { const c = this.cue; if (c.from === null) return; const i = c.from; c.from = null; this.home(); c.at.copy(c.to); c.dir.copy(c.tod); c.len = 1; c.t = 1; this.setCue(); this.spare(null); if (this.onRack) this.onRack(i); }
  // ---- you: fetched when you first come near
  play(dt, game, hint) { if (!this.group.visible) { this.d = 99; if (this.me && !this.left) this.me.away(); this.left = true; return; } this.left = false; if (this.me) { this.me.update(dt); return; } if (this.asked || !(this.d < 6) || !this.balls.visible) return; this.asked = true; import('../xmas/poolshot.js').then(m => { if (!this.gone) this.me = new m.PoolShot(this, game, hint); }).catch(e => console.warn('the pool table', e)); }
  // (a direction in the game's metres, as the building has it)
  turnIn(v) { const e = this.group.matrixWorld.elements, x = v.x * e[0] + v.z * e[2], z = v.x * e[8] + v.z * e[10]; v.x = x; v.z = z; return v; }
  dispose() { this.gone = true; if (this.me) this.me.dispose(); this.me = null; for (const o of [this.balls, this.stick]) { o.removeFromParent(); o.geometry.dispose(); o.dispose(); } this.mat.dispose(); }
}
