// YOUR SHOT at the clubhouse's pool table (js/levels/clubpool.js has the balls and whose go it is).
//
//   m = new PoolShot(table, game, hint); m.update(dt) every picture you're in the building; m.start() you want to play; m.view(on); m.turned() it's somebody else's go; m.away(); m.dispose()
//
// THE LINE: where the white'll go, the ghost of it where it meets the first ball, which way that ball goes, and where the white goes after. It's worked out by the same sums that roll the balls, so it's true.
//
// IN A HEADSET. Squeeze by the table (or on the cue itself) and the cue's in your hand. Two ways to play, and it works out which you're doing:
//   point        wherever you're stood, the line goes from the white at whatever you point at on the table. Hold the trigger: the cue goes down behind the white and draws back; let go: it hits. The longer, the harder
//   properly     the other hand down on the cloth or the rail with the cue over it: the shot goes from your back hand through the white. Draw back and push it through: as hard as you pushed. The front hand a bit
//                higher or lower, or to one side, is spin (there's a little white ball to show where the tip'll meet it)
// The line holds still while your hand's drawing back or pushing, so a shaky hand can still pot, and it leans a hair towards a pot that's nearly on. The trigger holds it too. Walking about with the stick is never a shot.
// ON A SCREEN: poolview.js (the view over the white, the power, the spin).
import * as THREE from 'three';
import { POOL } from '../levels/clubspec.js';
import { WHITE, N, HA, HB, HEAD, HOLES, kindOf } from '../levels/clubballs.js';

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), _t = V(), _t2 = V(), _e = V(), _q = new THREE.Quaternion(), BED = POOL.bed, LONG = 1.45, REST = 0.035, GRIP = 0.3, clamp = THREE.MathUtils.clamp, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const COL = { white: [1, 1, 1], red: [1, 0.36, 0.3], yellow: [1, 0.86, 0.25], black: [0.62, 0.66, 0.75], bad: [1, 0.16, 0.12], hole: [0.45, 1, 0.55] };
export const speed = (k) => 0.45 + 6.75 * Math.pow(clamp(k, 0, 1), 1.55);      // (how far back it's drawn, nought to one, to metres a second)

// ---------------------------------------------------------------- what's drawn on the cloth: one mesh, a few flat strips and some little round pictures that face you
const VERT = `
attribute vec4 dye; attribute vec3 bit; varying vec4 vDye; varying vec3 vBit;
void main() { vDye = dye; vBit = bit; vec4 p = modelViewMatrix * vec4( position, 1.0 ); if ( bit.z > 1.5 ) { float s = bit.z < 2.5 ? ${POOL.white.toFixed(4)} : bit.z < 3.5 ? 0.035 : 0.075; p.xy += bit.xy * ( bit.z > 3.5 ? vec2( s, s * 0.16 ) : vec2( s ) ); } gl_Position = projectionMatrix * p; }`;
const FRAG = `
uniform float uPow, uT; uniform vec2 uSpin; varying vec4 vDye; varying vec3 vBit;
void main() {
  vec4 c = vDye; float k = vBit.z;
  if ( k < 0.5 ) { float e = fwidth( vBit.y ) + 0.05; c.a *= smoothstep( 1.0, 1.0 - e, abs( vBit.y ) ) * mix( 1.0, 0.45, step( 0.62, fract( vBit.x * 22.0 - uT * 0.6 ) ) ); }      // (a strip: dashes that run the way it goes)
  else if ( k < 1.5 ) { float d = length( vBit.xy ), e = fwidth( d ) + 0.02; c.a *= smoothstep( 1.0, 1.0 - e, d ) * smoothstep( 0.72 - e, 0.72, d ); }      // (a ring on the cloth)
  else if ( k < 2.5 ) { float d = length( vBit.xy ), e = fwidth( d ) + 0.03; c.a *= smoothstep( 1.0, 1.0 - e, d ) * ( 0.16 + 0.84 * smoothstep( 0.78 - e, 0.86, d ) ); }      // (the ghost of the white)
  else if ( k < 3.5 ) { float d = length( vBit.xy ), e = fwidth( d ) + 0.02; float q = length( vBit.xy - uSpin * 0.5 ); c.rgb = mix( vec3( 0.93, 0.91, 0.84 ) * ( 1.0 - 0.25 * d * d ), vec3( 0.85, 0.05, 0.08 ), smoothstep( 0.19, 0.19 - e, q ) ); c.rgb = mix( c.rgb, vec3( 0.1 ), smoothstep( 0.88, 0.88 + e, d ) ); c.a *= smoothstep( 1.0, 1.0 - e, d ); }      // (where the tip'll meet it)
  else { float x = vBit.x * 0.5 + 0.5, e = fwidth( vBit.x ) + 0.004, f = fwidth( vBit.y ) + 0.02; vec3 g = mix( vec3( 0.25, 0.9, 0.35 ), mix( vec3( 1.0, 0.85, 0.15 ), vec3( 1.0, 0.2, 0.12 ), smoothstep( 0.45, 0.95, x ) ), smoothstep( 0.0, 0.5, x ) ); float in_ = smoothstep( 0.985, 0.985 - e, abs( vBit.x ) ) * smoothstep( 0.8, 0.8 - f, abs( vBit.y ) ); c.rgb = mix( vec3( 0.98, 0.95, 0.86 ), mix( vec3( 0.07, 0.08, 0.1 ), g, step( x, uPow ) ), in_ ); }      // (how hard)
  if ( c.a < 0.01 ) discard; gl_FragColor = vec4( c.rgb, c.a );
  #include <colorspace_fragment>
}`;
const QUADS = 8;
class Marks {
  constructor(group) {
    const g = this.geo = new THREE.BufferGeometry(), A = (k, n) => { const a = new THREE.BufferAttribute(new Float32Array(QUADS * 4 * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.P = A('position', 3); this.D = A('dye', 4); this.B = A('bit', 3); const I = []; for (let q = 0; q < QUADS; q++) I.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(POOL.x, BED, POOL.z), 1.5); g.userData.keep = true;
    this.mat = new THREE.ShaderMaterial({ uniforms: { uPow: { value: 0 }, uT: { value: 0 }, uSpin: { value: new THREE.Vector2() } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }); this.mat.name = 'clubhouse: the aiming line'; this.mat.userData.eyeOwn = this.mat.userData.keep = true;
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = 'clubhouse: the aiming line'; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.renderOrder = 4; m.visible = false; m.matrixAutoUpdate = false; group.add(m); m.updateMatrixWorld(true); this.n = 0;
  }
  begin() { this.n = 0; }
  put(k, x, y, z, u, v, kind, c, a) { this.P.setXYZ(k, POOL.x + x, y, POOL.z + z); this.B.setXYZ(k, u, v, kind); this.D.setXYZW(k, c[0], c[1], c[2], a); }
  strip(x0, z0, x1, z1, w, c, a0, a1) { const l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.004 || this.n >= QUADS) return; const k = this.n++ * 4, sx = -(z1 - z0) / l * w, sz = (x1 - x0) / l * w, y = BED + 0.0021; this.put(k, x0 - sx, y, z0 - sz, 0, -1, 0, c, a0); this.put(k + 1, x0 + sx, y, z0 + sz, 0, 1, 0, c, a0); this.put(k + 2, x1 + sx, y, z1 + sz, l, 1, 0, c, a1); this.put(k + 3, x1 - sx, y, z1 - sz, l, -1, 0, c, a1); }
  ring(x, z, r, c, a, y = BED + 0.0023) { if (this.n >= QUADS) return; const k = this.n++ * 4; [[-1, -1], [-1, 1], [1, 1], [1, -1]].forEach(([u, v], i) => this.put(k + i, x + u * r, y, z + v * r, u, v, 1, c, a)); }
  face(x, y, z, kind, c, a) { if (this.n >= QUADS) return; const k = this.n++ * 4; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], i) => this.put(k + i, x, y, z, u, v, kind, c, a)); }
  end() { this.geo.setDrawRange(0, this.n * 6); this.P.needsUpdate = this.D.needsUpdate = this.B.needsUpdate = true; this.mesh.visible = this.n > 0; }
  off() { this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}

const CUE = { at: V(), dir: V() };
export class PoolShot {
  constructor(table, game, hint) {
    this.T = table; this.g = game; this.p = game.player; this.hint = hint; this.marks = new Marks(table.group); this.yaw = 0; this.nx = 0; this.nz = 1; this.spin = { side: 0, top: 0 }; this.pull = 0; this.aiming = false; this.t = 0; this.told = {}; this.V = null; this.dead = false; this.heat = 0; const R = game.renderer; if (R && R.compileAsync) R.compileAsync(this.marks.mesh, game.camera, game.scene).catch(() => {});      // (its shader made now, not the moment you take the cue)
    const me = this; this.tag = { teddy: true, cue: true, keep: (h) => !h.isHand && !me.sq }; this.h = null; this.sq = false; this.was = [false, false]; this.sel = false; this.draw = -1; this.hit = 0; this.ref = 0; this.back = 0; this.hist = Array.from({ length: 6 }, () => V()); this.hi = 0; this.carry = null; this.slow = 0; this.look = {}; this.front = V(); this.over = new THREE.Vector2(); this.f0 = false; this.spot = V(); this.pose = 0; this.thru = this.was2 = false; this.set = 0; this.top = 0; this.go = null; this.moving = false; this.off = 0;
  }
  get mine() { const T = this.T; return T.mayI('me') && T.still && !T.over && T.up[WHITE] === 2; }
  start() { if (!this.p.flatMode) return; if (this.V && this.V.on) return; if (this.T.onPlay) this.T.onPlay(); else this.view(true); }
  back_() { if (this.T.onBack) this.T.onBack(); this.view(false); }
  async view(on) { if (!this.p.flatMode) return; if (!this.V) { if (!on) return; const m = await import('./poolview.js'); if (this.dead) return; if (!this.V) this.V = new m.PoolView(this); } this.V.show(on); }
  turned() { this.draw = -1; this.carry = null; }
  away() { if (this.h) this.letGo(); if (this.V) this.V.show(false); if (this.V) this.V.button(false); this.marks.off(); this.aiming = false; }
  dispose() { this.dead = true; this.away(); if (this.V) this.V.dispose(); this.V = null; this.marks.dispose(); }
  note(k, text, secs = 5) { if (this.told[k]) return; this.told[k] = true; if (this.p.flatMode && this.hint) this.hint(text); else if (this.g.hud) this.g.hud.toast(text, secs); }

  // ---- the way it's aimed
  aim(yaw) { this.yaw = wrap(yaw); this.nx = Math.sin(this.yaw); this.nz = Math.cos(this.yaw); }
  // a sensible way to be pointing to start with: at a ball that's nearly on a pocket, or else the nearest
  suggest() {
    const T = this.T, wx = T.x[WHITE], wz = T.z[WHITE]; let best = -9, yaw = 0; for (let i = 0; i < WHITE; i++) { if (T.up[i] !== 2 || (T.wrong && T.wrong(i))) continue; const dx = T.x[i] - wx, dz = T.z[i] - wz, l = Math.hypot(dx, dz), y = Math.atan2(dx, dz); let s = -l * 0.3; for (const H of HOLES) { const hx = H[0] - T.x[i], hz = H[1] - T.z[i], hl = Math.hypot(hx, hz) || 1; s = Math.max(s, (hx * dx + hz * dz) / hl / l * 2 - hl * 0.4 - l * 0.3 - 1.6); } if (s > best && T.sums.look(dx / l, dz / l, 2, null, this.look).hit !== i) s -= 3; if (s > best) { best = s; yaw = y; } } this.aim(yaw); }      // (something in the way: only if there's nothing better)
  // a hair's help: if the line's nearly on for a pot, how far round it'd have to go
  help(yaw, v, most) {
    const T = this.T, L = T.sums.look(Math.sin(yaw), Math.cos(yaw), v, this.spin, this.look), i = L.hit; if (i < 0 || (T.wrong && T.wrong(i))) return 0; const bx = T.x[i], bz = T.z[i]; let best = 0.12, hx = 0, hz = 0; for (const H of HOLES) { const dx = H[0] - bx, dz = H[1] - bz, l = Math.hypot(dx, dz) || 1, a = Math.abs(Math.asin(clamp((L.ox * dz - L.oz * dx) / l, -1, 1))); if (L.ox * dx + L.oz * dz > 0 && a < best && l < 1.6) { let ok = true; for (let j = 0; j < WHITE; j++) if (j !== i && T.up[j] === 2) { const ex = T.x[j] - bx, ez = T.z[j] - bz, u = (ex * dx + ez * dz) / l; if (u > 0 && u < l && Math.abs(ex * dz - ez * dx) / l < POOL.ball * 1.9) { ok = false; break; } } if (ok) { best = a; hx = dx / l; hz = dz / l; } } } if (!hx && !hz) return 0;
    // (the way it'd have to go for that ball to go straight at the middle of the pocket: a couple of goes at it, as the balls' grip throws it a touch)
    let y = yaw, a0 = Math.atan2(hx, hz), a = a0; for (let k = 0; k < 2; k++) { const gx = bx - Math.sin(a) * (POOL.ball + POOL.white) - T.x[WHITE], gz = bz - Math.cos(a) * (POOL.ball + POOL.white) - T.z[WHITE]; y = Math.atan2(gx, gz); const Q = T.sums.look(Math.sin(y), Math.cos(y), v, this.spin, this.look); if (Q.hit !== i) return 0; a += wrap(a0 - Math.atan2(Q.ox, Q.oz)); }
    const d = wrap(y - yaw), k = Math.abs(d) / most; return k >= 1 ? 0 : d * Math.min(1, (1 - k) * 2.2); }
  // the line and all that. o: { pow: 0-1 or -1, spin: show it, a: how strong }
  lines(o = {}) {
    const T = this.T, M = this.marks, v = o.v || 2.2, L = T.sums.look(this.nx, this.nz, v, this.spin, this.look), x = T.x[WHITE], z = T.z[WHITE], a = o.a ?? 1, W = o.w || 1, bad = L.hit >= 0 && T.wrong && T.wrong(L.hit), c = bad ? COL.bad : COL.white, r = POOL.white; M.begin(); M.mat.uniforms.uT.value = this.t % 100; M.mat.uniforms.uSpin.value.set(this.spin.side, this.spin.top);
    if (L.far > r) M.strip(x + this.nx * r * 1.1, z + this.nz * r * 1.1, x + this.nx * Math.max(r * 1.2, L.far - r), z + this.nz * Math.max(r * 1.2, L.far - r), 0.0032 * W, c, 0.95 * a, 0.95 * a); if (L.hole < 0) M.face(L.gx, BED + r, L.gz, 2, c, 0.95 * a); else M.ring(HOLES[L.hole][0], HOLES[L.hole][1], HOLES[L.hole][2] * 1.05, COL.bad, 0.9 * a);
    if (L.hit >= 0) { const bx = T.x[L.hit], bz = T.z[L.hit]; let l = 0.5, hole = -1; for (let k = 0; k < HOLES.length; k++) { const dx = HOLES[k][0] - bx, dz = HOLES[k][1] - bz, u = dx * L.ox + dz * L.oz; if (u > 0 && Math.abs(dx * L.oz - dz * L.ox) < HOLES[k][2] * 0.62) { let ok = true; for (let j = 0; j < WHITE; j++) if (j !== L.hit && T.up[j] === 2) { const ex = T.x[j] - bx, ez = T.z[j] - bz, w = ex * L.ox + ez * L.oz; if (w > 0 && w < u && Math.abs(ex * L.oz - ez * L.ox) < POOL.ball * 1.95) { ok = false; break; } } if (ok) { hole = k; l = Math.max(0.05, u - 0.03); } } }
      if (hole < 0) { if (L.ox) l = Math.min(l, (HA - POOL.ball - Math.sign(L.ox) * bx) / Math.abs(L.ox)); if (L.oz) l = Math.min(l, (HB - POOL.ball - Math.sign(L.oz) * bz) / Math.abs(L.oz)); } const k = bad ? COL.bad : COL[kindOf(L.hit)]; M.strip(bx, bz, bx + L.ox * Math.max(0.03, l), bz + L.oz * Math.max(0.03, l), 0.0036 * W, k, 0.95 * a, hole < 0 ? 0.15 * a : 0.9 * a); if (hole >= 0 && !bad) M.ring(HOLES[hole][0], HOLES[hole][1], HOLES[hole][2] * 1.05, COL.hole, 0.95 * a, POOL.rail + 0.001); }
    if (L.wv > 0.05 && L.hole < 0) { let l = Math.min(0.24, 0.06 + L.wv * 0.12); if (L.wx) l = Math.min(l, Math.max(0, (HA - r - Math.sign(L.wx) * L.gx) / Math.abs(L.wx))); if (L.wz) l = Math.min(l, Math.max(0, (HB - r - Math.sign(L.wz) * L.gz) / Math.abs(L.wz))); M.strip(L.gx, L.gz, L.gx + L.wx * l, L.gz + L.wz * l, 0.0024 * W, COL.white, 0.7 * a, 0.05 * a); }
    if (o.pow >= 0) { M.mat.uniforms.uPow.value = o.pow; M.face(x, BED + 0.15, z, 4, COL.white, 1); } if (o.at && Math.abs(o.at.x) < HA && Math.abs(o.at.z) < HB) M.ring(o.at.x, o.at.z, 0.014, COL.hole, 0.8);      // (where you're pointing)
    if (o.spin) M.face(x - this.nz * 0.1, BED + 0.09, z + this.nx * 0.1, 3, COL.white, 1); M.end(); return L; }
  // the cue behind the white (back: how far off it); hand: whose it is, if they're holding it, and it goes through that
  lay(back, k = 1, hand = null) { const c = this.T.cue; this.T.lie(this.nx, this.nz, back, this.spin, CUE);
    if (hand) { _t.copy(CUE.at).addScaledVector(CUE.dir, LONG); _e.subVectors(_t, hand); const f = Math.hypot(_e.x, _e.z); if (f > 0.2 && _e.x * this.nx + _e.z * this.nz > 0.7 * f) { const a = clamp(Math.atan2(-_e.y, f), Math.asin(-CUE.dir.y), 1.0), q = Math.cos(a) / f; CUE.dir.set(_e.x * q, -Math.sin(a), _e.z * q); CUE.at.copy(_t).addScaledVector(CUE.dir, -LONG); } }
    c.at.lerp(CUE.at, k); c.dir.lerp(CUE.dir, k).normalize(); this.T.setCue(); }
  play(v) { const T = this.T; if (!T.strike(this.nx, this.nz, v, { side: this.spin.side, top: this.spin.top }, 'me')) return false; this.hit = 0.5; this.over.set(0, 0); this.pull = 0; this.draw = -1; this.back = 0; return true; }

  update(dt) { this.t += dt; const T = this.T; if (!(dt > 0)) return; if (this.p.flatMode) { if (this.h) this.letGo(); if (T.d < 1.2 && !this.V && !this.asked) { this.asked = true; import('./poolview.js').then(m => { if (!this.dead && !this.V) this.V = new m.PoolView(this); }).catch(e => console.warn('the pool view', e)); } if (this.V) this.V.update(dt); return; } if (this.V && this.V.on) this.V.show(false); if (!T.balls.visible) return; this.hands(dt); if (this.h) this.cue(dt); else if (this.heat < 60 && T.still) { this.aim(++this.heat * 0.21); T.sums.look(this.nx, this.nz, 2, null, this.look); } else if (this.aiming || this.marks.mesh.visible) { this.aiming = false; this.marks.off(); } }

  // ================================================================ in a headset
  local(v, out) { this.T.group.worldToLocal(out.copy(v)); out.x -= POOL.x; out.z -= POOL.z; return out; }
  free(h) { return h.tracked && !h.held && !h.heldPart && !h.remoteGrab && !h.extra && !h.door; }
  hands(dt) {
    const T = this.T, p = this.p, c = T.cue; if (T.d < 1.6 && this.mine) this.note('cue', 'Point at the pool table and squeeze: the cue comes to your hand', 6);
    for (let i = 0; i < 2; i++) { const h = p.hands[i], g = !!h.grabbing, fresh = g && !this.was[i]; this.was[i] = g; if (!h.tracked) continue; const at = this.local(h.pos, i ? _b : _a);
      if (this.carry === h) { if (!g || !T.inHand || !this.mine) { this.carry = null; T.say('clack', 0.3, T.x[WHITE], T.z[WHITE]); } else T.place(at.x, Math.min(at.z, HEAD)); continue; }
      if (fresh && this.free(h) && !p.menuLock && !p.handsOff) {
        if (T.inHand && this.mine && Math.hypot(at.x - T.x[WHITE], at.z - T.z[WHITE]) < 0.13 && Math.abs(at.y - BED) < 0.16) { this.carry = h; h.pulse(0.4, 30); continue; }      // (the white's yours to put down: pick it up)
        if (!this.h && c.mode === 'rest') { const t = clamp(_t.subVectors(at, c.at).dot(c.dir), 0, LONG), near = _t.copy(c.at).addScaledVector(c.dir, t).distanceTo(at) < 0.15, low = at.y < BED + 0.14 && Math.abs(at.x) < HA && Math.abs(at.z) < HB; if (near || (!low && T.d < 1.5 && this.at(h, _c) && this.pointed)) { this.take(h); continue; } } }
      if (this.h === h || T.game || T.over || !this.free(h)) continue;
      // a bare hand among the balls, when there's no proper game on: whatever it touches is shoved out of its way
      const y = at.y - BED; if (y < -0.03 || y > 0.13 || Math.abs(at.x) > HA + 0.08 || Math.abs(at.z) > HB + 0.08) continue; T.turnIn(_c.copy(h.vel)); const S = T.sums; for (let k = 0; k < N; k++) { if (T.up[k] !== 2) continue; const r = k === WHITE ? POOL.white : POOL.ball, dx = T.x[k] - at.x, dz = T.z[k] - at.z, l = Math.hypot(dx, dz), R = 0.045 + r; if (l >= R || l < 1e-5) continue; const nx = dx / l, nz = dz / l, w = _c.x * nx + _c.z * nz; T.x[k] += nx * (R - l); T.z[k] += nz * (R - l); const go = Math.min(3, Math.max(w, 0) * 1.05 + 0.02), had = T.vx[k] * nx + T.vz[k] * nz; if (go > had) S.push(k, T.vx[k] + nx * (go - had), T.vz[k] + nz * (go - had)); S.apart(); T.dirty = true; if (w > 0.15) h.pulse(0.2, 15); }
    }
  }
  // what a hand's pointing at on the cloth (this.pointed: it's the table, or right by it)
  at(h, out) { h.ctrl.getWorldPosition(_t); this.local(_t, _t); h.ctrl.getWorldQuaternion(_q); this.T.turnIn(_d.set(0, 0, -1).applyQuaternion(_q)); this.pointed = false; if (_d.y > -0.03) return null; const k = (BED + POOL.ball - _t.y) / _d.y; if (k < 0 || k > 5) return null; out.copy(_t).addScaledVector(_d, k); this.pointed = Math.abs(out.x) < HA + 0.3 && Math.abs(out.z) < HB + 0.3; return out; }
  take(h) { const c = this.T.cue; this.h = h; c.hand = h; c.mode = 'hand'; c.t = 0; h.extra = this.tag; h.extraCurl = 0.9; this.sel = true; this.sq = !!h.sq; this.draw = -1; this.hit = 0; this.lost = 0; this.new = true; this.off = 0; this.pose = 0; this.thru = false; this.go = null; this.moving = false; h.pulse(0.4, 30); if (this.mine) this.suggest(); this.T.onCue && this.T.onCue(); if (this.mine) this.note('how', 'Point where you want the white to go. Hold the trigger to draw back, let go to hit', 7); }
  letGo() { const h = this.h; this.h = null; if (h && h.extra === this.tag) { h.extra = null; h.extraCurl = null; } this.draw = -1; this.aiming = false; this.marks.off(); if (this.T.cue.mode === 'hand') this.T.restCue(); }
  cue(dt) {
    const T = this.T, h = this.h, c = T.cue, p = this.p, o = p.hands[h === p.hands[0] ? 1 : 0]; if (h.extra !== this.tag || !h.tracked && (this.lost += dt) > 0.8 || T.d > 3.2) { this.letGo(); return; } if (!h.tracked) return; this.lost = 0; c.t += dt; this.sq = !!h.sq; const soft = (r) => (c.t < 0.35 ? 1 - Math.exp(-dt * r) : 1), pose = (n) => { if (this.pose !== n) { this.pose = n; c.t = 0; } }; if (this.hit > 0) this.hit -= dt;
    this.local(h.pos, _a); h.ctrl.getWorldQuaternion(_q); T.turnIn(_d.set(0, 0, -1).applyQuaternion(_q)); const press = !!h.sel && !this.sel, sel = !!h.sel; this.sel = sel;
    if (!this.mine || this.carry) { this.aiming = this.thru = false; this.marks.off(); this.draw = -1; pose(this.hit > 0 ? this.pose : 0); if (this.pose === 0) this.inHand(_a, _d, dt); this.new = true; return; }
    // where your hand is from your head: how it's going forwards, and never mind you walking about
    this.local(p.head, _c); const k = this.hi = (this.hi + 1) % 6, H = this.hist; H[k].subVectors(_a, _c); if (this.new) for (const q of H) q.copy(H[k]); const old = H[(k + 3) % 6]; let su = ((H[k].x - old.x) * this.nx + (H[k].z - old.z) * this.nz) / (3 * dt), u = H[k].x * this.nx + H[k].z * this.nz; const speedy = Math.abs(su);
    const wx = T.x[WHITE], wz = T.z[WHITE], hx = wx - _a.x, hz = wz - _a.z, hd = Math.hypot(hx, hz);
    // the other hand down, with the cue over it?
    let bridge = false; if (o.tracked && !o.held && !o.heldPart && !o.extra) { this.local(o.pos, _b); const bx = wx - _b.x, bz = wz - _b.z, bd = Math.hypot(bx, bz), low = _b.y > BED - 0.06 && _b.y < BED + (this.two ? 0.24 : 0.19) && Math.abs(_b.x) < HA + 0.32 && Math.abs(_b.z) < HB + 0.32; bridge = low && bd < (this.two ? 0.8 : 0.68) && hd > bd + 0.12 && hd < 1.6 && _a.y < BED + 0.62 && ((_b.x - _a.x) * hx + (_b.z - _a.z) * hz) > 0.86 * hd * Math.hypot(_b.x - _a.x, _b.z - _a.z); }
    if (bridge !== this.two) { this.two = bridge; this.over.set(0, 0); this.f0 = false; this.ref = u; this.back = 0; this.draw = -1; if (bridge) this.note('two', 'Draw it back and push it through. Your front hand a little up, down or to one side puts spin on it', 6); }
    // (only a hand that's been still a moment is drawing back: any quicker and you're still getting yourself into place)
    if (this.back <= 0.03) { if (speedy < 0.12) this.set += dt; else if (this.set < 0.15) { this.ref = u; this.back = this.top = 0; } } if (this.was2 !== this.thru) { this.was2 = this.thru; this.set = 0; this.ref = u; this.back = this.top = 0; }
    // the aim: it follows you when your hand's slow, and holds still while it's drawing back or pushing through, or the trigger's held
    const still = clamp(1 - (speedy - 0.05) / 0.2, 0, 1) * (sel || this.back > 0.03 && this.back < 0.45 ? 0 : 1); let want = this.yaw; if (bridge) want = Math.atan2(hx, hz); else { const t = this.at(h, _t2); this.on = !!t && this.pointed; if (t) { this.spot.copy(t); const dx = t.x - wx, dz = t.z - wz; const l = Math.hypot(dx, dz); if (l > 0.07) want = Math.atan2(dx, dz); if (l < 0.45 && hd < 1.5 && _d.x * hx + _d.z * hz > 0.94 * hd * Math.hypot(_d.x, _d.z)) { const hw = Math.atan2(hx, hz), e = wrap(Math.atan2(dx, dz) - hw); want = Math.abs(e) > 1 ? hw : hw + e * THREE.MathUtils.smoothstep(l, 0.05, 0.35); } } }      // (stood behind the white and pointing at it, or not far past it: from your hand through it)
    const d = wrap(want - (this.raw ?? this.yaw)), rate = this.new ? 999 : (1.9 + Math.min(34, (d / 0.045) ** 2 * 26)) * still; this.raw = this.new ? want : wrap((this.raw ?? this.yaw) + wrap(want - (this.raw ?? this.yaw)) * (1 - Math.exp(-dt * rate))); this.new = false; if (still > 0) { const q = this.help(this.raw, 2.2, bridge ? 0.02 : 0.026); this.off += (q - this.off) * (1 - Math.exp(-dt * 12)); this.aim(this.raw + this.off); }
    // the spin: the front hand moved a bit up, down or to one side while the back one's kept still (both of them moving is only you getting into place). Near enough the middle is the middle
    if (bridge) { const F = this.front; _e.subVectors(_b, _c); if (this.f0) { _t.subVectors(_e, F); const q = _t.length() / dt, w = H[k].distanceTo(H[(k + 5) % 6]) / dt; if (w < Math.max(0.05, q * 0.4) && q < 1.2) { const Z = this.over; Z.x = clamp(Z.x + _t.x * -this.nz + _t.z * this.nx, -0.055, 0.055); Z.y = clamp(Z.y + _t.y, -0.05, 0.05); } } F.copy(_e); this.f0 = true; const z0 = (v) => Math.sign(v) * clamp((Math.abs(v) - 0.012) / 0.034, 0, 1); let a = z0(this.over.x), b = z0(this.over.y); const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; } const e = 1 - Math.exp(-dt * 12); this.spin.side += (a - this.spin.side) * e; this.spin.top += (b - this.spin.top) * e; } else { this.f0 = false; this.spin.side += (0 - this.spin.side) * Math.min(1, dt * 9); this.spin.top += (0.12 - this.spin.top) * Math.min(1, dt * 9); }
    // is the cue in your hand near enough behind the white to be on it? (A bit of give, so it doesn't come and go)
    if (this.draw < 0 && !this.go) this.thru = bridge || (hd > 0.32 && hd < (this.thru ? 1.45 : 1.36) && hx * this.nx + hz * this.nz > hd * (this.thru ? 0.88 : 0.93) && _a.y > BED - 0.08 && _d.x * this.nx + _d.z * this.nz > 0.7 * Math.hypot(_d.x, _d.z)); const hand = this.thru ? _a : null;
    // the white in your hand, so to speak: point at it, hold the trigger, and it goes where you point, behind the line
    if (T.inHand) { this.note('white', 'The white\'s yours to put down behind the line: point at it, hold the trigger and move it', 7); if (!bridge) { const t = this.at(h, _t2); if (press && t && Math.hypot(t.x - wx, t.z - wz) < 0.13) this.moving = true; if (this.moving) { if (!sel) { this.moving = false; T.say('clack', 0.3, wx, wz); this.new = true; } else if (t) T.place(t.x, Math.min(t.z, HEAD)); this.marks.off(); pose(0); this.inHand(_a, _d, dt); return; } } } else this.moving = false;
    // the trigger: it draws back the longer you hold it, and hits when you let go
    if (press && !bridge) { this.draw = 0; this.held = 0; } if (this.draw >= 0) { if (sel) { this.held += dt; const was = this.draw; this.draw = Math.min(1, this.held / 1.7); if (Math.floor(this.draw * 10) > Math.floor(was * 10)) h.pulse(0.08 + this.draw * 0.25, 12); } else { if (this.held > 0.11) { this.go = { v: speed(this.draw), t: 0, from: REST + this.draw * 0.3 }; this.draw = -1; } else this.draw = -1; } }
    if (this.go) { const G = this.go; G.t += dt; const f = Math.min(1, G.t / 0.07); pose(1); this.lay(G.from * (1 - f * f), 1, hand); this.lines({ v: G.v }); if (f >= 1) { this.go = null; if (this.play(G.v)) h.pulse(Math.min(1, 0.3 + G.v * 0.12), 40); this.new = true; } return; }
    // or by hand: draw it back, and push it through
    if (this.back <= 0.02 && (speedy < 0.35 || this.set < 0.15)) this.ref = u; else { this.back = this.ref - u; if (this.back > 0.5) { this.ref = u + 0.5; } if (this.back < 0 && su < 0.35) this.ref = u; } this.back = this.ref - u; if (su < -0.12 && this.back < 0.02 && this.set >= 0.15) this.ref = Math.max(this.ref, u + 0.021);
    if (this.back > 0.03 && speedy < 0.05) { this.slow += dt; if (this.slow > (bridge ? 2 : 0.9)) this.ref += (u - this.ref) * Math.min(1, dt * 4); } else this.slow = 0;
    const near = this.thru, sure = bridge || su > 0.6 && this.top > 0.09 && su * su > 0.75 * _t.subVectors(H[k], old).lengthSq() / (9 * dt * dt); let gap = REST + (this.draw >= 0 ? this.draw * 0.3 : near ? clamp(this.back, -REST, 0.42) : 0);
    if (near && this.hit <= 0 && this.draw < 0 && this.top > 0.05 && u > this.ref - 0.01 && su > 0.35 && sure) { const v = clamp(su * 1.75, 0.35, 7.6); this.lay(0, 1, hand); if (this.play(v)) { h.pulse(Math.min(1, 0.3 + v * 0.12), 40); if (bridge) o.pulse(0.25, 25); } this.top = this.set = 0; this.new = true; return; } this.top = this.back > 0.03 ? Math.max(this.top || 0, this.back) : u > this.ref + 0.02 || speedy < 0.03 ? 0 : this.top || 0;
    this.aiming = true; if (near || this.draw >= 0) { pose(1); this.lay(Math.max(0.004, gap), soft(16), hand); } else { pose(0); this.inHand(_a, _d, dt); }
    this.lines({ v: this.draw >= 0 ? speed(this.draw) : 2.2, pow: this.draw, spin: bridge, w: 1.25, at: !bridge && this.draw < 0 && this.on ? this.spot : null });
  }
  // just holding it: along the way your hand points, its tip never through the cloth
  inHand(a, d, dt) { const c = this.T.cue, k = c.t < 0.35 ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 30); c.dir.lerp(d, k).normalize(); _t.copy(a).addScaledVector(c.dir, -GRIP); c.at.lerp(_t, c.t < 0.35 ? k : 1); _t.copy(c.at).addScaledVector(c.dir, LONG); if (Math.abs(_t.x) < HA + 0.1 && Math.abs(_t.z) < HB + 0.1 && _t.y < POOL.rail + 0.02) { _t.y = POOL.rail + 0.02; c.dir.subVectors(_t, c.at).normalize(); } this.T.setCue(); }
}
