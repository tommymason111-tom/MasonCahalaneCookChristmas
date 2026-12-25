// SOMEBODY TIED UP (tinsel.js). Round and round them the cord goes, from their ankles to their shoulders, and it's knotted at the front. They wriggle, they've something to say about it, and in a quarter
// of a minute they've got out of it and it's round their feet. They're only ever stood still in it: nobody's hurt.
import * as THREE from 'three';
import { cordGeo, coilMat, knotGeo, ROUND, HIGH } from './tinsel_look.js';
import { Folk } from './folk.js';
const V = () => new THREE.Vector3(), _a = V(), clamp = THREE.MathUtils.clamp, back = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2, ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const LASTS = 15, FAR = 16, MANY = 4, Y0 = 0.2, Y1 = 1.27, TURNS = 11, _w = new Float32Array(ROUND);      // (how long they're in it; how far off you can do it from; how many at once: the first's let out for a fifth; from how high to how high on them)

export class Parcels extends Folk {
  constructor(H, T) { super(H, FAR); this.T = T; this.on = []; this.spare = []; this.loose = []; }
  build() { const S = this.H.g.scene; this.geo = cordGeo(300, 1, true); this.kg = knotGeo(); this.km = new THREE.MeshStandardMaterial({ color: '#a9afb5', roughness: 0.5, metalness: 0.2 });
    for (let i = 0; i < MANY; i++) { const mat = coilMat(), coil = new THREE.Mesh(this.geo, mat), knot = new THREE.Mesh(this.kg, this.km); mat.uniforms.uTurns.value = TURNS; for (const m of [coil, knot]) { m.visible = false; m.frustumCulled = m === knot; m.userData.live = true; m.name = 'cord: tied up'; m.raycast = () => {}; S.add(m); } this.spare.push({ mat, coil, knot }); } }
  async ready() { const g = new THREE.Group(), a = new THREE.Mesh(this.geo, (this.spare[0] || this.on[0] || this.loose[0]).mat); a.frustumCulled = false; g.add(a, new THREE.Mesh(this.kg, this.km)); await this.H.ready(g); g.clear(); }
  wrap(c, h) {
    const H = this.H; if (!this.ok(c)) return false; if (!this.spare.length && this.loose.length) this.undone(this.loose[0]); if (!this.spare.length) { this.out(this.on[0], true); } const m = this.spare.pop(); if (!m) return false; this.take(c);
    const p = { c, m, t: LASTS, k: 0, knot: 0, h, wait: c.glide ? 1.4 : 0.12, seed: Math.random() * 9, yaw: c.rag.yaw, fits: false }; this.on.push(p); p.line = this.T.shoot(h, _a.set(c.rag.root.x, this.ground(c.rag.root.x, c.rag.root.z) + 0.9, c.rag.root.z)); H.buzz(h, 0.5, 40); this.T.sound.reel(true, 1, 14); H.say('wrap', { who: c }); H.did('parcel'); return true; }
  // how far out they come, all the way round and all the way up, so that it's snug on them whatever shape they are (a couple of thousand of their points, once)
  fit(p, f, k) {
    const r = p.c.rag, m = r.mesh, P = p.m.mat.uniforms.uP.value, n = m.geometry.attributes.position.count, step = Math.max(1, Math.floor(n / 1900)), R = r.root, c = Math.cos(r.yaw), s = Math.sin(r.yaw), tall = (Y1 - Y0) * k; P.fill(0.09 * k); m.updateWorldMatrix(true, false);
    for (let i = 0; i < n; i += step) { m.getVertexPosition(i, _a); _a.applyMatrix4(m.matrixWorld); const y = (_a.y - f - Y0 * k) / tall * (HIGH - 1); if (!(y > -0.5 && y < HIGH - 0.5)) continue; const dx = _a.x - R.x, dz = _a.z - R.z, x = dx * c - dz * s, z = dx * s + dz * c, d = Math.hypot(x, z); if (d > 0.345 * k) continue;      // (not an arm that's held out: it goes round the rest of them)
       const j = Math.round(y) * ROUND + (Math.round(Math.atan2(x, z) / 6.28318 * ROUND) + ROUND) % ROUND; if (d > P[j]) P[j] = d; }
    // (it's pulled tight: straight across a hollow, not down into it. And one turn holds the next off)
    for (let y = 0; y < HIGH; y++) { const o = y * ROUND; for (let q = 0; q < 4; q++) for (let i = 0; i < ROUND; i++) { const a = P[o + (i + 1) % ROUND], b = P[o + (i + ROUND - 1) % ROUND]; P[o + i] = Math.max(P[o + i], 2 * a * b * 0.866 / (a + b)); } }
    for (let i = 0; i < ROUND; i++) { for (let y = 0; y < HIGH; y++) { const u = P[Math.max(0, y - 1) * ROUND + i], d = P[Math.min(HIGH - 1, y + 1) * ROUND + i]; _w[y] = Math.max(P[y * ROUND + i], (u + d) / 2) + 0.016; } for (let y = 0; y < HIGH; y++) P[y * ROUND + i] = _w[y]; } p.fits = true; }
  update(dt) { for (let i = this.on.length - 1; i >= 0; i--) this.one(this.on[i], dt);
    // (undone: it slackens, and slides down round their feet)
    for (let i = this.loose.length - 1; i >= 0; i--) { const q = this.loose[i], U = q.m.mat.uniforms; q.t += dt; const e = ease(q.t / 0.55); U.uGrow.value = 0.13 * e; U.uY.value.set(q.y0 * (1 - e) + 0.02, q.y1 * (1 - e) + 0.09 * e); U.uOut.value = 1 - ease((q.t - 1.6) / 0.7); if (q.t > 2.3) this.undone(q); } }
  undone(q) { this.loose.splice(this.loose.indexOf(q), 1); q.m.coil.visible = false; this.spare.push(q.m); }
  one(p, dt) {
    const { c, m } = p, r = c.rag; if (!r || !r.group.parent || !r.group.visible || c.down || r.mode !== 'anim' || c.state === 'grabbed' || c.state === 'ko' || c.hidden) return this.out(p, !r || !r.group.parent || !r.group.visible); c.active = false; c.slapCool = 0.2; if (c.glide) return; if ((p.wait -= dt) > 0) return;
    const R = r.root, f = this.ground(R.x, R.z), k = (r.height || 1.7) / 1.7, U = m.mat.uniforms, was = p.k; if (!p.fits) { this.fit(p, f, k); U.uGrow.value = 0; U.uLong.value = TURNS * 1.35 * k; } p.t -= dt; p.k = Math.min(1, p.k + dt / 0.75); if (p.t <= 0) return this.out(p);
    // (round they go as it goes on, and stop facing you)
    if (p.k < 1) { p.yaw += dt * 9 * (1 - p.k); r.yaw = c.faceYaw = p.yaw; } else { const e = this.H.eye, w = Math.atan2(e.x - R.x, e.z - R.z), d = Math.atan2(Math.sin(w - p.yaw), Math.cos(w - p.yaw)); if (p.t > LASTS - 3) p.yaw += d * Math.min(1, dt * 3); r.yaw = c.faceYaw = p.yaw + Math.sin(p.t * 5.3 + p.seed) * 0.05; }
    const wr = Math.max(0, Math.sin(p.t * 1.7 + p.seed)) ** 6 * 0.02 * Math.sin(p.t * 31); U.uC.value.set(R.x, f, R.z); U.uY.value.set(Y0 * k, Y1 * k); U.uOut.value = p.k; U.uYaw.value = r.yaw; U.uLean.value.set(Math.cos(r.yaw) * wr, -Math.sin(r.yaw) * wr); m.coil.visible = true; const at = Math.round((HIGH - 1) * 0.72) * ROUND, out = U.uP.value[at] + 0.012;
    if (p.line && p.line.on && p.line.hand === p.h && !this.T.by) { if (p.k >= 1) { p.line.drop(); p.line = null; } else { const a = r.yaw + p.k * TURNS * 6.283; p.line.end.set(R.x + Math.sin(a) * out, f + (Y0 + (Y1 - Y0) * p.k) * k, R.z + Math.cos(a) * out); } }
    if (p.k >= 1) { if (was < 1) { this.H.noise('twang', _a.set(R.x, f + 1.2, R.z)); this.H.noise('tick', _a); } p.knot = Math.min(1, p.knot + dt * 4.5); m.knot.visible = true; m.knot.scale.setScalar(Math.max(0.01, back(p.knot)) * 1.15 * k); m.knot.rotation.set(0.04, r.yaw, 0.05 * Math.sin(p.t * 5.3)); m.knot.position.set(R.x + Math.sin(r.yaw) * out + U.uLean.value.x, f + (Y0 + (Y1 - Y0) * 0.72) * k, R.z + Math.cos(r.yaw) * out + U.uLean.value.y); } }
  out(p, quiet = false) { const i = this.on.indexOf(p); if (i < 0) return; this.on.splice(i, 1); const { c, m } = p; m.knot.visible = false; if (p.line && p.line.on && p.line.hand === p.h && !this.T.by) p.line.drop(); if (quiet || !m.coil.visible || p.k < 1) { m.coil.visible = false; this.spare.push(m); } else { const U = m.mat.uniforms; this.loose.push({ m, t: 0, y0: U.uY.value.x, y1: U.uY.value.y }); }
    this.free(c); if (quiet || !c.rag) return; const R = c.rag.root; this.H.noise('twang', _a.set(R.x, this.ground(R.x, R.z) + 1, R.z)); if (!c.down) this.H.say('unwrap', { who: c }); }
  off() { for (const p of [...this.on]) this.out(p, true); for (const q of [...this.loose]) this.undone(q); }
  dispose() { this.off(); for (const m of this.spare) { m.coil.removeFromParent(); m.knot.removeFromParent(); m.mat.dispose(); } this.spare = []; for (const o of [this.geo, this.kg, this.km]) o && o.dispose(); }
}
