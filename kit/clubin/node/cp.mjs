// THE BALLS AND THE CUE on the clubhouse's pool table (clubin.js draws the table). A pub's set: seven reds, seven yellows, the black and the white.
//
//   new ClubPool(group, uniforms, room)   group: the clubhouse's (everything here's in the building's own metres); room: the piece of shader that shows the room in what shines
//   update(dt, a, b)      every picture you're in the clubhouse for, with where you are (its metres): rolls them, and shows them if you're near enough to see
//   play(dt, p, hint)     p: the player. In a headset your hands knock the balls about, and the cue comes off the table in one hand (the other steadies it)
//   tap(ray, reach)       phone and mouse: a shot. The white goes where you tapped, harder the further off it is. True if it was the table you tapped
//   shoot(x, z, v)        a shot from the white towards x, z (the building's metres), v metres a second: for anybody else who's playing
//   still, white          nothing's rolling; where the white is ({ x, z })
//   dispose()
//
// The sums are the simplest that look right: balls that slow as they roll, knock each other square on, come off the cushions a bit slower, and drop when they're over a hole.
// Nothing's worked out while they're still, and none of it's in the physics.
import * as THREE from '/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs/three-0.170.0/package/build/three.module.js';
import { POOL } from './spec.mjs';
const sfx = (n, p, v) => { (globalThis.LOG ||= []).push(n + ':' + v.toFixed(2)); };

const N = 16, WHITE = 15, BLACK = 7, HA = POOL.play[0] / 2, HB = POOL.play[1] / 2, BED = POOL.bed, RAIL = POOL.rail, LONG = 1.45, FOOT = HB / 2, HEAD = -(HB - 0.366), DEEP = 0.085;
const HOLES = [-1, 1].flatMap(z => [-1, 1].map(x => [x * (HA + 0.012), z * (HB + 0.012), 0.052])).concat([-1, 1].map(x => [x * (HA + 0.043), 0, 0.049]));      // (as clubin_left.py cuts them)
const JAW = 0.048, JAWS = [-1, 1].flatMap(x => [-1, 1].flatMap(z => [[x * (HA + JAW), z * (0.049 + JAW)], [x * (HA + JAW), z * (HB - 0.06 - JAW)], [x * (HA - 0.06 - JAW), z * (HB + JAW)]]));      // the rounded ends of the cushions
const LAMPS = [-0.52, 0, 0.52], LAMPY = 1.86;      // (the three shades over it, along the table; where the light in them is)
const LIT = { top: [2.7, 2.42, 1.86], low: [0.05, 0.42, 0.14], day: [0.3, 0.29, 0.27] };      // (how bright it is on the cloth, as the light worked out for the room has it: under the lamps, off the cloth, from everywhere else)
const TINT = { red: [0.62, 0.02, 0.018], yellow: [0.86, 0.5, 0.02], black: [0.012, 0.012, 0.014], white: [0.86, 0.82, 0.7] }, TAG = { teddy: true, cue: true };      // (TAG: what a hand with the cue in is holding, as far as the rest of the game's concerned)
const FIST = 0.9, V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _n = V(), _p = V(), _s = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _one = V().setScalar(1), UP = new THREE.Vector3(0, 1, 0), num = (v) => (+v).toFixed(4);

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

export class ClubPool {
  constructor(group, uniforms, room) {
    const m = this.mat = new THREE.ShaderMaterial({ uniforms: { tRound: uniforms.tRound, uShow: uniforms.uShow }, vertexShader: VERT, fragmentShader: FRAG(room), toneMapped: false, transparent: true }); m.name = 'clubhouse: pool balls'; m.userData.eyeOwn = m.userData.keep = true; this.group = group;
    const inst = (g, n, name) => { const o = new THREE.InstancedMesh(g, m, n); o.name = name; o.userData.live = o.userData.park = true; o.frustumCulled = true; o.raycast = () => {}; o.matrixAutoUpdate = false; o.visible = false; o.renderOrder = 1; o.boundingSphere = g.boundingSphere; g.userData.keep = true; group.add(o); o.updateMatrixWorld(true); return o; };
    const bg = ballShape(), dye = new Float32Array(N * 4), cg = cueShape(); for (let i = 0; i < N; i++) dye.set([...(i === WHITE ? TINT.white : i === BLACK ? TINT.black : i < BLACK ? TINT.red : TINT.yellow), i === BLACK ? 1 : 0], i * 4);
    bg.setAttribute('dye', new THREE.InstancedBufferAttribute(dye, 4)); cg.setAttribute('dye', new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, 0]), 4)); this.balls = inst(bg, N, 'clubhouse: the pool balls'); this.stick = inst(cg, 1, 'clubhouse: the cue'); this.stick.frustumCulled = false;
    this.x = new Float32Array(N); this.z = new Float32Array(N); this.vx = new Float32Array(N); this.vz = new Float32Array(N); this.y = new Float32Array(N); this.up = new Uint8Array(N); this.q = Array.from({ length: N }, () => new THREE.Quaternion()); this.white = { x: 0, z: 0 };      // (up: 2 on the table, 1 dropping, 0 gone. x is across the table and z along it, from its middle)
    this.cue = { at: V(), dir: V(), to: V(), tod: V(), mode: 'rest', t: 0, tip: V(), w: V(), hand: null, cool: 0 }; this.was = [false, false]; this.t = 0; this.told = false; this.rack(); this.restCue(true); this.draw();
  }
  get still() { return !this.moving; }
  // set up for a new game: the triangle with its black on the spot, the white just behind the line
  rack() {
    const r = POOL.ball, D = [0, 8, 1, 2, BLACK, 9, 10, 3, 11, 4, 5, 12, 6, 13, 14]; let k = 0;
    for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) { const b = D[k++]; this.x[b] = (i - row / 2) * (r * 2 + 0.0004); this.z[b] = FOOT + (row - 2) * (r * 1.7321 + 0.0004); this.q[b].setFromEuler(new THREE.Euler(k * 2.1 - (b === BLACK ? k * 2.1 + 1.1 : 0), k * 1.3, b === BLACK ? 0.3 : k)); }
    this.x[WHITE] = 0.05; this.z[WHITE] = HEAD - 0.03; this.vx.fill(0); this.vz.fill(0); this.y.fill(0); this.up.fill(2); this.moving = false; this.over = 0; this.dirty = true;
  }
  // lying across the end they break from, on the two long rails
  restCue(now) { const c = this.cue; c.mode = 'rest'; c.hand = null; c.t = 0; const x0 = -0.66, z0 = HEAD - 0.155, x1 = 0.77, z1 = HEAD - 0.245; c.tod.set(x1 - x0, -0.0045, z1 - z0).normalize(); c.to.set(x0, RAIL + 0.0135, z0); if (now) { c.at.copy(c.to); c.dir.copy(c.tod); c.t = 1; this.setCue(); } }
  letGo() { const h = this.cue.hand; if (h && h.extra === TAG) { h.extra = null; h.extraCurl = null; } this.cue.lost = 0; this.restCue(); }
  setCue() { const c = this.cue; _q.setFromUnitVectors(UP, c.dir); _m.compose(_p.set(c.at.x + POOL.x, c.at.y, c.at.z + POOL.z), _q, _one); this.stick.setMatrixAt(0, _m); this.stick.instanceMatrix.needsUpdate = true; }
  draw() { this.dirty = false; for (let i = 0; i < N; i++) { const s = i === WHITE ? POOL.white / POOL.ball : 1; if (this.up[i]) _m.compose(_p.set(POOL.x + this.x[i], BED + POOL.ball * s + this.y[i], POOL.z + this.z[i]), this.q[i], _a.setScalar(s)); else _m.makeScale(0, 0, 0).setPosition(POOL.x, 0.3, POOL.z); this.balls.setMatrixAt(i, _m); } this.balls.instanceMatrix.needsUpdate = true; this.white.x = POOL.x + this.x[WHITE]; this.white.z = POOL.z + this.z[WHITE]; }
  say(name, vol, x, z) { this.group.localToWorld(_s.set(POOL.x + x, BED, POOL.z + z)); sfx(name, _s, vol); }

  update(dt, a, b) {
    const d = Math.hypot(Math.max(0, Math.abs(a - POOL.x) - POOL.size[0] / 2), Math.max(0, Math.abs(b - POOL.z) - POOL.size[1] / 2)), on = d < 10; this.d = d; if (this.balls.visible !== on) this.balls.visible = this.stick.visible = on; if (!on) { if (this.moving || this.over) this.rack(); if (this.cue.hand) this.letGo(); this.told = false; return; }
    this.t += dt; if (this.moving) this.roll(Math.min(dt, 0.05)); else if (this.over && (this.over -= dt) <= 0) this.rack(); if (this.dirty) this.draw(); this.cueing(dt);
  }
  // ---- the balls rolling
  roll(dt) {
    const { x, z, vx, vz, up } = this; let top = 0; for (let i = 0; i < N; i++) if (up[i] === 2) top = Math.max(top, Math.abs(vx[i]) + Math.abs(vz[i])); const n = Math.max(1, Math.min(24, Math.ceil(top * dt / 0.012))), h = dt / n;
    for (let s = 0; s < n; s++) {
      for (let i = 0; i < N; i++) { if (up[i] !== 2) continue; const v = Math.hypot(vx[i], vz[i]); if (!v) continue; const k = Math.max(0, v - (0.2 + v * 0.14) * h) / v; vx[i] *= k; vz[i] *= k; x[i] += vx[i] * h; z[i] += vz[i] * h; this.edges(i); }
      for (let i = 0; i < N; i++) if (up[i] === 2) for (let j = i + 1; j < N; j++) { if (up[j] !== 2 || !(vx[i] || vz[i] || vx[j] || vz[j])) continue; const dx = x[j] - x[i], dz = z[j] - z[i], R = this.r(i) + this.r(j), q = dx * dx + dz * dz; if (q >= R * R || q < 1e-9) continue;
        const l = Math.sqrt(q), nx = dx / l, nz = dz / l, m = (R - l) / 2; x[i] -= nx * m; z[i] -= nz * m; x[j] += nx * m; z[j] += nz * m; const w = (vx[i] - vx[j]) * nx + (vz[i] - vz[j]) * nz; if (w <= 0) continue; const p = w * 0.965; vx[i] -= nx * p; vz[i] -= nz * p; vx[j] += nx * p; vz[j] += nz * p; this.click('poolball', w, x[i], z[i]); }
    }
    let going = false;
    for (let i = 0; i < N; i++) { if (up[i] === 2) { const v = Math.hypot(vx[i], vz[i]); if (v > 0.004) { going = true; _q.setFromAxisAngle(_a.set(vz[i] / v, 0, -vx[i] / v), v * dt / this.r(i)); this.q[i].premultiply(_q); } else vx[i] = vz[i] = 0; }
      else if (up[i] === 1) { this.y[i] -= dt * (0.25 - this.y[i] * 9); const H = this.hole(i, 9); if (H) { x[i] += (H[0] - x[i]) * Math.min(1, dt * 14); z[i] += (H[1] - z[i]) * Math.min(1, dt * 14); } if (this.y[i] < -DEEP - 0.05) { up[i] = 0; this.say('thud', 0.35, x[i], z[i]); } else going = true; } }
    this.dirty = true; if (!going) { this.moving = false; this.settle(); }
  }
  r(i) { return i === WHITE ? POOL.white : POOL.ball; }
  click(name, v, x, z) { if (v < 0.03 || this.t - (this.clicked || 0) < 0.03 && v < (this.hard || 0)) return; this.clicked = this.t; this.hard = v; this.say(name, Math.min(1, 0.12 + v * 0.35), x, z); }
  hole(i, much = 1) { for (let k = 0; k < HOLES.length; k++) if (Math.hypot(this.x[i] - HOLES[k][0], this.z[i] - HOLES[k][1]) < HOLES[k][2] * 0.86 * much) return HOLES[k]; return null; }
  off(i, nx, nz, m) { const { x, z, vx, vz } = this; x[i] += nx * m; z[i] += nz * m; const w = vx[i] * nx + vz[i] * nz; if (w < 0) { vx[i] -= nx * w * 1.74; vz[i] -= nz * w * 1.74; this.click('hit_soft', -w * 0.6, x[i], z[i]); } }      // (back off a cushion)
  edges(i) {
    const { x, z, vx, vz } = this, r = this.r(i); if (Math.abs(x[i]) < HA - 0.06 && Math.abs(z[i]) < HB - 0.06) return; if (this.hole(i)) { this.up[i] = 1; vx[i] = vz[i] = 0; this.say('hit_soft', 0.4, x[i], z[i]); return; }
    const sx = Math.sign(x[i]), sz = Math.sign(z[i]), az = Math.abs(z[i]); if (Math.abs(x[i]) > HA - r && az > 0.049 + JAW && az < HB - 0.06 - JAW) this.off(i, -sx, 0, Math.abs(x[i]) - HA + r); if (az > HB - r && Math.abs(x[i]) < HA - 0.06 - JAW) this.off(i, 0, -sz, az - HB + r);
    for (let k = 0; k < JAWS.length; k++) { const dx = x[i] - JAWS[k][0], dz = z[i] - JAWS[k][1], l = Math.hypot(dx, dz); if (l < JAW + r && l > 1e-6) this.off(i, dx / l, dz / l, JAW + r - l); }
    if (Math.abs(x[i]) > HA + 0.075 || az > HB + 0.05) { x[i] = Math.max(-HA + r, Math.min(HA - r, x[i])); z[i] = Math.max(-HB + r, Math.min(HB - r, z[i])); vx[i] = vz[i] = 0; }      // (never off the table, whatever hit it)
  }
  // they've all stopped: the white comes back if it went down; the table's set up again once the black's gone (or everything else has)
  settle() { let left = 0; for (let i = 0; i < WHITE; i++) if (this.up[i] && i !== BLACK) left++; if (!this.up[BLACK] || (!left && !this.up[WHITE])) { this.over = 2.5; return; }
    if (!this.up[WHITE]) { this.up[WHITE] = 2; this.y[WHITE] = 0; this.vx[WHITE] = this.vz[WHITE] = 0; this.z[WHITE] = HEAD - 0.03; let x = 0; for (let k = 0; k < 16; k++) { x = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.052; let ok = true; for (let i = 0; i < WHITE; i++) if (this.up[i] === 2 && Math.hypot(this.x[i] - x, this.z[i] - this.z[WHITE]) < POOL.ball * 2.05) ok = false; if (ok) break; } this.x[WHITE] = x; this.dirty = true; this.say('clack', 0.3, x, this.z[WHITE]); } }
  knock(i, vx, vz) { this.vx[i] = vx; this.vz[i] = vz; this.moving = true; }

  // ---- a shot without holding the cue: it comes off the rails, draws back and plays it
  shoot(x, z, v = 2) { const c = this.cue; if (!this.still || this.over || !this.up[WHITE] || c.mode === 'shot' && c.t < 0.75 || c.mode === 'hand') return false; const dx = x - POOL.x - this.x[WHITE], dz = z - POOL.z - this.z[WHITE], l = Math.hypot(dx, dz); if (l < 0.012) return false;
    const nx = dx / l, nz = dz / l; let e = 9; if (nx) e = Math.min(e, (HA + (nx > 0 ? this.x[WHITE] : -this.x[WHITE])) / Math.abs(nx)); if (nz) e = Math.min(e, (HB + (nz > 0 ? this.z[WHITE] : -this.z[WHITE])) / Math.abs(nz)); const tilt = Math.min(0.6, Math.max(0.05, Math.atan2(RAIL + 0.02 - BED - POOL.white, Math.max(0.03, e))));      // (up over the cushion behind it)
    c.mode = 'shot'; c.t = 0; c.v = v; c.nx = nx; c.nz = nz; c.hit = false; c.tod.set(nx * Math.cos(tilt), -Math.sin(tilt), nz * Math.cos(tilt)); return true; }
  tap(ray, reach) {
    this.group.worldToLocal(_c.copy(ray.origin)); const e = this.group.matrixWorld.elements; _d.set(ray.direction.x * e[0] + ray.direction.z * e[2], ray.direction.y, ray.direction.x * e[8] + ray.direction.z * e[10]); if (!this.balls.visible || _d.y > -0.02) return false; const t = (BED + POOL.ball - _c.y) / _d.y; if (t < 0 || t > reach) return false;
    let x = _c.x + _d.x * t - POOL.x, z = _c.z + _d.z * t - POOL.z; if (Math.abs(x) > HA + 0.1 || Math.abs(z) > HB + 0.1 || this.d > 1.3) return false; const w = Math.hypot(x - this.x[WHITE], z - this.z[WHITE]); let v = 0.9 + Math.min(1.8, w) * 2.3;
    if (w < POOL.white * 1.5) { const l = Math.hypot(_d.x, _d.z) || 1; x = this.x[WHITE] + _d.x / l; z = this.z[WHITE] + _d.z / l; v = 2.2; }      // (the white itself: away from you)
    this.shoot(x + POOL.x, z + POOL.z, v); return true;
  }
  cueing(dt) {
    const c = this.cue; c.cool -= dt;
    if (c.mode === 'shot') { c.t += dt; const T = c.t, back = T < 0.42 ? 0.05 + 0.17 * Math.sin(Math.min(1, T / 0.42) * Math.PI / 2) : T < 0.5 ? 0.22 - 0.22 * ((T - 0.42) / 0.08) ** 2 : -0.05 * Math.min(1, (T - 0.5) / 0.08);
      if (!c.hit) c.w.set(this.x[WHITE], BED + POOL.white, this.z[WHITE]); c.to.copy(c.w).addScaledVector(c.tod, -LONG - POOL.white - back); const k = T < 0.42 ? 1 - Math.exp(-dt * 14) : 1; c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); this.setCue();
      if (!c.hit && T >= 0.5) { c.hit = true; this.knock(WHITE, c.nx * c.v, c.nz * c.v); this.say('poolball', Math.min(1, 0.25 + c.v * 0.2), c.w.x, c.w.z); } if (T > 0.75 && (!this.moving || T > 1.6)) this.restCue(); return; }
    if (c.mode === 'rest' && c.t < 1) { c.t += dt; const k = c.t >= 1 ? 1 : 1 - Math.exp(-dt * 7); c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); if (c.t < 0.5) c.at.y += dt * 0.5; this.setCue(); }
  }
  // ---- in a headset
  play(dt, p, hint) {
    if (!this.balls.visible || !(dt > 0)) return; if (p.flatMode) { if (!this.told && this.d < 1.1) { this.told = true; if (hint) hint('Tap the pool table to play a shot'); } return; }
    const c = this.cue;
    for (let i = 0; i < 2; i++) { const h = p.hands[i], g = !!h.grabbing, fresh = g && !this.was[i]; this.was[i] = g; if (!h.tracked) continue; this.group.worldToLocal(_a.copy(h.pos)); _a.x -= POOL.x; _a.z -= POOL.z;
      if (fresh && !c.hand && c.mode === 'rest' && !h.held && !h.heldPart && !h.remoteGrab && !h.extra && !h.door && !p.menuLock) { const t = Math.max(0, Math.min(LONG, _b.subVectors(_a, c.at).dot(c.dir))); if (_b.copy(c.at).addScaledVector(c.dir, t).distanceTo(_a) < 0.13) { c.hand = h; c.mode = 'hand'; c.t = 0; h.extra = TAG; h.extraCurl = FIST; if (h.pulse) h.pulse(0.4, 30); } }
      if (c.hand === h || h.held || h.heldPart || h.extra || this.over) continue;
      // a hand among the balls: whatever it touches is shoved out of its way
      const y = _a.y - BED; if (y < -0.03 || y > 0.13 || Math.abs(_a.x) > HA + 0.08 || Math.abs(_a.z) > HB + 0.08) continue; this.turn(_c.copy(h.vel)); for (let k = 0; k < N; k++) { if (this.up[k] !== 2) continue; const dx = this.x[k] - _a.x, dz = this.z[k] - _a.z, l = Math.hypot(dx, dz), R = 0.045 + this.r(k); if (l >= R || l < 1e-5) continue; const nx = dx / l, nz = dz / l, w = _c.x * nx + _c.z * nz; this.x[k] += nx * (R - l); this.z[k] += nz * (R - l); const go = Math.min(3, Math.max(w, 0) * 1.05 + 0.02), had = this.vx[k] * nx + this.vz[k] * nz; if (go > had) this.knock(k, this.vx[k] + nx * (go - had), this.vz[k] + nz * (go - had)); this.edges(k); this.dirty = true; if (w > 0.15 && h.pulse) h.pulse(0.2, 15); }
    }
    const h = c.hand; if (!h) return; if (h.extra !== TAG || !h.tracked && (c.lost = (c.lost || 0) + dt) > 0.6 || this.d > 3.5) { this.letGo(); return; } if (!h.tracked) return; c.lost = 0; c.t += dt;
    // the cue: held near its fat end, along to your other hand if that's steadying it, or else the way you're pointing
    const o = p.hands[h === p.hands[0] ? 1 : 0]; this.group.worldToLocal(_a.copy(h.pos)); _a.x -= POOL.x; _a.z -= POOL.z; h.ctrl.getWorldQuaternion(_q2); this.turn(_d.set(0, 0, -1).applyQuaternion(_q2)); let two = false;
    if (o.tracked && !o.held && !o.heldPart) { this.group.worldToLocal(_b.copy(o.pos)); _b.x -= POOL.x; _b.z -= POOL.z; _b.y += 0.015; const l = _b.sub(_a).length(); if (l > 0.2 && l < 1.15 && _b.dot(_d) > l * 0.55) { _d.copy(_b).normalize(); two = true; } }
    const k = c.t < 0.25 ? 1 - Math.exp(-dt * 16) : two ? 1 : 1 - Math.exp(-dt * 30); c.dir.lerp(_d, k).normalize(); _b.copy(_a).addScaledVector(c.dir, -0.3); c.at.lerp(_b, c.t < 0.25 ? k : 1);
    const over = (q) => Math.abs(q.x) < HA && Math.abs(q.z) < HB; _n.copy(c.at).addScaledVector(c.dir, LONG); if (over(_n) && _n.y < BED + 0.012) { _n.y = BED + 0.012; c.dir.subVectors(_n, c.at).normalize(); } this.setCue();      // (its tip never goes through the cloth)
    // its tip, and what it's gone through since last time
    if (c.t > 0.3 && c.cool <= 0 && !this.over) { const s = _b.subVectors(_n, c.tip).dot(c.dir) / dt, f = Math.hypot(c.dir.x, c.dir.z); if (s > 0.12 && s < 14 && f > 0.4) { let best = -1, bt = 9; const L = _b.length() || 1e-6; for (let i = 0; i < N; i++) { if (this.up[i] !== 2) continue; const r = this.r(i); _p.set(this.x[i], BED + r, this.z[i]).sub(c.tip); const t = Math.max(0, Math.min(L, _p.dot(_b) / L)); _p.addScaledVector(_b, -t / L); if (Math.hypot(_p.x, _p.z) < r + 0.004 && Math.abs(_p.y) < r + 0.03 && t < bt) { bt = t; best = i; } }
      if (best >= 0) { const v = Math.min(5.5, s * 1.55); this.knock(best, c.dir.x / f * v, c.dir.z / f * v); c.cool = 0.35; this.say('poolball', Math.min(1, 0.25 + v * 0.2), this.x[best], this.z[best]); if (h.pulse) h.pulse(Math.min(1, 0.3 + v * 0.15), 30); if (two && o.pulse) o.pulse(0.2, 20); } } }
    c.tip.copy(_n);
  }
  // (a direction in the game's metres, as the building has it)
  turn(v) { const e = this.group.matrixWorld.elements, x = v.x * e[0] + v.z * e[2], z = v.x * e[8] + v.z * e[10]; v.x = x; v.z = z; return v; }
  dispose() { this.letGo(); for (const o of [this.balls, this.stick]) { o.removeFromParent(); o.geometry.dispose(); o.dispose(); } this.mat.dispose(); }
}
