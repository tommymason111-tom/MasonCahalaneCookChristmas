// YOUR SHOT at the clubhouse's pool table (js/levels/clubpool.js has the balls and whose go it is).
//
//   m = new PoolShot(table, game, hint); m.update(dt) every picture you're in the building; m.start() you want to play; m.view(on); m.turned() it's somebody else's go; m.away(); m.dispose()
//
// THE LINE: where the white'll go, the ghost of it where it meets the first ball, which way that ball goes, and where the white goes after. It's worked out by the same sums that roll the balls, so it's true.
//
// IN A HEADSET: poolhands.js (the cue in your two hands, and how you get hold of it).
// ON A SCREEN: poolview.js (the view over the white, the power, the spin).
import * as THREE from 'three';
import { POOL } from '../levels/clubspec.js';
import { WHITE, HA, HB, HOLES, kindOf } from '../levels/clubballs.js';

const V = () => new THREE.Vector3(), _n = V(), BED = POOL.bed, clamp = THREE.MathUtils.clamp, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const COL = { white: [1, 1, 1], red: [1, 0.36, 0.3], yellow: [1, 0.86, 0.25], black: [0.62, 0.66, 0.75], bad: [1, 0.16, 0.12], gold: [1, 0.95, 0.75] };
export const GOLD = COL.gold;
export const speed = (k) => 0.45 + 6.75 * Math.pow(clamp(k, 0, 1), 1.55);      // (how far back it's drawn, nought to one, to metres a second)

// ---------------------------------------------------------------- what's drawn on the cloth: one mesh, a few flat strips and some little round pictures that face you
const VERT = `
attribute vec4 dye; attribute vec3 bit; varying vec4 vDye; varying vec3 vBit;
void main() { vDye = dye; vBit = bit; vec4 p = modelViewMatrix * vec4( position, 1.0 ); if ( bit.z > 1.5 && bit.z < 4.5 ) { float s = bit.z < 2.5 ? ${POOL.white.toFixed(4)} : bit.z < 3.5 ? 0.035 : 0.075; p.xy += bit.xy * ( bit.z > 3.5 ? vec2( s, s * 0.16 ) : vec2( s ) ); } gl_Position = projectionMatrix * p; }`;
const FRAG = `
uniform float uPow, uT; uniform vec2 uSpin; varying vec4 vDye; varying vec3 vBit;
void main() {
  vec4 c = vDye; float k = vBit.z;
  if ( k < 0.5 ) { float e = fwidth( vBit.y ) + 0.05; c.a *= smoothstep( 1.0, 1.0 - e, abs( vBit.y ) ) * mix( 1.0, 0.45, step( 0.62, fract( vBit.x * 22.0 - uT * 0.6 ) ) ); }      // (a strip: dashes that run the way it goes)
  else if ( k < 1.5 ) { float d = length( vBit.xy ), e = fwidth( d ) + 0.02; c.a *= smoothstep( 1.0, 1.0 - e, d ) * smoothstep( 0.72 - e, 0.72, d ); }      // (a ring on the cloth)
  else if ( k < 2.5 ) { float d = length( vBit.xy ), e = fwidth( d ) + 0.03; c.a *= smoothstep( 1.0, 1.0 - e, d ) * ( 0.16 + 0.84 * smoothstep( 0.78 - e, 0.86, d ) ); }      // (the ghost of the white)
  else if ( k < 3.5 ) { float d = length( vBit.xy ), e = fwidth( d ) + 0.02; float q = length( vBit.xy - uSpin * 0.5 ); c.rgb = mix( vec3( 0.93, 0.91, 0.84 ) * ( 1.0 - 0.25 * d * d ), vec3( 0.85, 0.05, 0.08 ), smoothstep( 0.19, 0.19 - e, q ) ); c.rgb = mix( c.rgb, vec3( 0.1 ), smoothstep( 0.88, 0.88 + e, d ) ); c.a *= smoothstep( 1.0, 1.0 - e, d ); }      // (where the tip'll meet it)
  else if ( k < 4.5 ) { float x = vBit.x * 0.5 + 0.5, e = fwidth( vBit.x ) + 0.004, f = fwidth( vBit.y ) + 0.02; vec3 g = mix( vec3( 0.25, 0.9, 0.35 ), mix( vec3( 1.0, 0.85, 0.15 ), vec3( 1.0, 0.2, 0.12 ), smoothstep( 0.45, 0.95, x ) ), smoothstep( 0.0, 0.5, x ) ); float in_ = smoothstep( 0.985, 0.985 - e, abs( vBit.x ) ) * smoothstep( 0.8, 0.8 - f, abs( vBit.y ) ); c.rgb = mix( vec3( 0.98, 0.95, 0.86 ), mix( vec3( 0.07, 0.08, 0.1 ), g, step( x, uPow ) ), in_ ); }      // (how hard)
  else { float y = 1.0 - abs( vBit.y ), x = smoothstep( 0.0, 0.05, vBit.x ) * smoothstep( 1.0, 0.95, vBit.x ); c.a *= x * ( y * y * 0.75 + 0.25 * smoothstep( 0.6, 1.0, y ) ); }      // (the light round a cue you're pointing at)
  if ( c.a < 0.01 ) discard; gl_FragColor = vec4( c.rgb, c.a );
  #include <colorspace_fragment>
}`;
const QUADS = 8;
class Marks {
  constructor(group) {
    const g = this.geo = new THREE.BufferGeometry(), A = (k, n) => { const a = new THREE.BufferAttribute(new Float32Array(QUADS * 4 * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.P = A('position', 3); this.D = A('dye', 4); this.B = A('bit', 3); const I = []; for (let q = 0; q < QUADS; q++) I.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(POOL.x, BED, POOL.z), 3.2); g.userData.keep = true;
    this.mat = new THREE.ShaderMaterial({ uniforms: { uPow: { value: 0 }, uT: { value: 0 }, uSpin: { value: new THREE.Vector2() } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }); this.mat.name = 'clubhouse: the aiming line'; this.mat.userData.eyeOwn = this.mat.userData.keep = true;
    const m = this.mesh = new THREE.Mesh(g, this.mat); m.name = 'clubhouse: the aiming line'; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.renderOrder = 4; m.visible = false; m.matrixAutoUpdate = false; group.add(m); m.updateMatrixWorld(true); this.n = 0;
  }
  begin() { this.n = 0; }
  put(k, x, y, z, u, v, kind, c, a) { this.P.setXYZ(k, POOL.x + x, y, POOL.z + z); this.B.setXYZ(k, u, v, kind); this.D.setXYZW(k, c[0], c[1], c[2], a); }
  strip(x0, z0, x1, z1, w, c, a0, a1) { const l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.004 || this.n >= QUADS) return; const k = this.n++ * 4, sx = -(z1 - z0) / l * w, sz = (x1 - x0) / l * w, y = BED + 0.0021; this.put(k, x0 - sx, y, z0 - sz, 0, -1, 0, c, a0); this.put(k + 1, x0 + sx, y, z0 + sz, 0, 1, 0, c, a0); this.put(k + 2, x1 + sx, y, z1 + sz, l, 1, 0, c, a1); this.put(k + 3, x1 - sx, y, z1 - sz, l, -1, 0, c, a1); }
  // (a flat ring on the cloth, and a little picture that faces you)
  ring(x, z, r, c, a, y = BED + 0.0023) { if (this.n >= QUADS) return; const k = this.n++ * 4; for (let i = 0; i < 4; i++) { const u = i > 1 ? 1 : -1, v = i === 1 || i === 2 ? 1 : -1; this.put(k + i, x + u * r, y, z + v * r, u, v, 1, c, a); } }
  face(x, y, z, kind, c, a) { if (this.n >= QUADS) return; const k = this.n++ * 4; for (let i = 0; i < 4; i++) this.put(k + i, x, y, z, i === 1 || i === 2 ? 1 : -1, i > 1 ? 1 : -1, kind, c, a); }
  // a soft light down both sides of a cue lying from at along dir, turned to face an eye
  halo(at, dir, long, eye, w, c, a) { if (this.n >= QUADS) return; const k = this.n++ * 4; _n.copy(at).addScaledVector(dir, long / 2).sub(eye).cross(dir).normalize().multiplyScalar(w); for (let i = 0; i < 4; i++) { const e = i > 1 ? 1 : 0, v = i === 1 || i === 2 ? 1 : -1, s = e * (long + 0.05) - 0.025; this.put(k + i, at.x + dir.x * s + _n.x * v, at.y + dir.y * s + _n.y * v, at.z + dir.z * s + _n.z * v, e, v, 5, c, a); } }
  end() { this.geo.setDrawRange(0, this.n * 6); this.P.needsUpdate = this.D.needsUpdate = this.B.needsUpdate = true; this.mesh.visible = this.n > 0; }
  off() { this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}

const CUE = { at: V(), dir: V() };
export class PoolShot {
  constructor(table, game, hint) {
    this.T = table; this.g = game; this.p = game.player; this.hint = hint; this.marks = new Marks(table.group); this.yaw = 0; this.nx = 0; this.nz = 1; this.spin = { side: 0, top: 0 }; this.pull = 0; this.aiming = false; this.t = 0; this.told = {}; this.V = null; this.dead = false; this.heat = 0; const R = game.renderer; if (R && R.compileAsync) R.compileAsync(this.marks.mesh, game.camera, game.scene).catch(() => {});      // (its shader made now, not the moment you take the cue)
    this.H = null; this.look = {};
  }
  // (the hand that's got the cue)
  get h() { return this.H ? this.H.h : null; }
  get mine() { const T = this.T; return T.mayI('me') && T.still && !T.over && T.up[WHITE] === 2; }
  start() { if (!this.p.flatMode) return; if (this.V && this.V.on) return; if (this.T.onPlay) this.T.onPlay(); else this.view(true); }
  back_() { if (this.T.onBack) this.T.onBack(); this.view(false); }
  async view(on) { if (!this.p.flatMode) return; if (!this.V) { if (!on) return; const m = await import('./poolview.js'); if (this.dead) return; if (!this.V) this.V = new m.PoolView(this); } this.V.show(on); }
  turned() { if (this.H) this.H.carry = null; }
  away() { if (this.H) { this.H.drop(); this.H.quiet(); } if (this.V) this.V.show(false); if (this.V) this.V.button(false); this.marks.off(); this.aiming = false; }
  dispose() { this.dead = true; this.away(); if (this.V) this.V.dispose(); this.V = null; if (this.H) this.H.dispose(); this.H = null; this.marks.dispose(); }
  note(k, text, secs = 5) { if (this.told[k]) return; this.told[k] = true; if (this.p.flatMode && this.hint) this.hint(text); else if (this.g.hud) this.g.hud.tip('pool-how', { title: 'Pool', line: text, flat: text }, secs); }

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
    if (L.far > r) M.strip(x + this.nx * r * 1.1, z + this.nz * r * 1.1, x + this.nx * Math.max(r * 1.2, L.far - r), z + this.nz * Math.max(r * 1.2, L.far - r), 0.0032 * W, c, 0.95 * a, 0.95 * a); if (L.hole < 0) M.face(L.gx, BED + r, L.gz, 2, c, 0.95 * a);
    // (the way that ball sets off, and no more than that: the same short line whatever it's heading for, and no ring round a pocket, so whether it's going in is for you to see)
    if (L.hit >= 0) { const bx = T.x[L.hit], bz = T.z[L.hit]; let l = 0.5; if (L.ox) l = Math.min(l, (HA - POOL.ball - Math.sign(L.ox) * bx) / Math.abs(L.ox)); if (L.oz) l = Math.min(l, (HB - POOL.ball - Math.sign(L.oz) * bz) / Math.abs(L.oz)); M.strip(bx, bz, bx + L.ox * Math.max(0.03, l), bz + L.oz * Math.max(0.03, l), 0.0036 * W, bad ? COL.bad : COL[kindOf(L.hit)], 0.95 * a, 0.15 * a); }
    if (L.wv > 0.05 && L.hole < 0) { let l = Math.min(0.24, 0.06 + L.wv * 0.12); if (L.wx) l = Math.min(l, Math.max(0, (HA - r - Math.sign(L.wx) * L.gx) / Math.abs(L.wx))); if (L.wz) l = Math.min(l, Math.max(0, (HB - r - Math.sign(L.wz) * L.gz) / Math.abs(L.wz))); M.strip(L.gx, L.gz, L.gx + L.wx * l, L.gz + L.wz * l, 0.0024 * W, COL.white, 0.7 * a, 0.05 * a); }
    if (o.pow >= 0) { const b = o.bar; M.mat.uniforms.uPow.value = o.pow; if (b) M.face(b.x, b.y, b.z, 4, COL.white, 0.9); else M.face(x, BED + 0.15, z, 4, COL.white, 1); } if (o.ring) M.ring(x, z, 0.045, COL.gold, 0.6);
    if (o.spin) M.face(x - this.nz * 0.1, BED + 0.09, z + this.nx * 0.1, 3, COL.white, 1); M.end(); return L; }
  // the cue behind the white (back: how far off it)
  lay(back, k = 1) { const c = this.T.cue; this.T.lie(this.nx, this.nz, back, this.spin, CUE);
    c.at.lerp(CUE.at, k); c.dir.lerp(CUE.dir, k).normalize(); this.T.setCue(); }
  play(v) { const T = this.T; if (!T.strike(this.nx, this.nz, v, { side: this.spin.side, top: this.spin.top }, 'me')) return false; this.pull = 0; return true; }

  update(dt) {
    this.t += dt; const T = this.T; if (!(dt > 0)) return;
    if (this.p.flatMode) { if (this.h) this.H.drop(); if (T.d < 1.2 && !this.V && !this.asked) { this.asked = true; import('./poolview.js').then(m => { if (!this.dead && !this.V) this.V = new m.PoolView(this); }).catch(e => console.warn('the pool view', e)); } if (this.V) this.V.update(dt); return; }
    if (this.V && this.V.on) this.V.show(false); if (!T.balls.visible) return; if (!this.H) { if (!this.sent) { this.sent = true; import('./poolhands.js').then(m => { if (!this.dead) this.H = new m.PoolHands(this); }).catch(e => console.warn('the cue in your hands', e)); } return; }
    if (!this.h && this.heat < 60 && T.still) { this.aim(++this.heat * 0.21); T.sums.look(this.nx, this.nz, 2, null, this.look); } this.H.update(dt); }      // (heat: the sums gone over a few times before you're waiting on them)
  // somewhere in the game, in the table's own metres
  local(v, out) { this.T.group.worldToLocal(out.copy(v)); out.x -= POOL.x; out.z -= POOL.z; return out; }
}
