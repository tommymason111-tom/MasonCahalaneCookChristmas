// SOMEBODY DONE UP IN TINSEL (tinsel.js). Round and round them it goes, from their ankles to their shoulders, and there's a big bow on the front. They wriggle, they've something to say about it, and in a quarter
// of a minute they're out of it in a shower of glitter. They're only ever stood still in it: nobody's hurt.
import * as THREE from 'three';
import { tinselGeo, coilMat, bowGeo } from './tinsel_look.js';
import { Folk } from './folk.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), clamp = THREE.MathUtils.clamp, back = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const LASTS = 15, FAR = 16, MANY = 4;      // (how long they're in it; how far off you can do it from; how many at once: the first's let out for a fifth)

export class Parcels extends Folk {
  constructor(H, T) { super(H, FAR); this.T = T; this.on = []; this.spare = []; }
  async load() { const S = this.H.g.scene; this.geo = tinselGeo(2300, 250, 1, true); this.bow = bowGeo(); this.bm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25 });
    for (let i = 0; i < MANY; i++) { const mat = coilMat(), coil = new THREE.Mesh(this.geo, mat), bow = new THREE.Mesh(this.bow, this.bm); for (const m of [coil, bow]) { m.visible = false; m.frustumCulled = m === bow; m.userData.live = true; m.name = 'tinsel parcel'; m.raycast = () => {}; S.add(m); } this.spare.push({ mat, coil, bow }); }
    const g = new THREE.Group(), a = new THREE.Mesh(this.geo, this.spare[0].mat); a.frustumCulled = false; g.add(a, new THREE.Mesh(this.bow, this.bm)); await this.H.ready(g); g.clear(); }
  wrap(c, h) {
    const H = this.H; if (!this.ok(c)) return false; if (!this.spare.length) this.out(this.on[0], true); const m = this.spare.pop(); if (!m) return false; this.take(c);
    const p = { c, m, t: LASTS, k: 0, bow: 0, spin: 0, h, wait: c.glide ? 1.4 : 0.12, seed: Math.random() * 9, yaw: c.rag.yaw }; this.on.push(p); p.line = this.T.shoot(h, _a.set(c.rag.root.x, this.ground(c.rag.root.x, c.rag.root.z) + 0.9, c.rag.root.z)); H.buzz(h, 0.5, 40); this.T.sound.bells(true); H.say('wrap', { who: c }); H.did('parcel'); return true; }
  update(dt) { for (let i = this.on.length - 1; i >= 0; i--) this.one(this.on[i], dt); }
  one(p, dt) {
    const { c, m } = p, r = c.rag; if (!r || !r.group.parent || !r.group.visible || c.down || r.mode !== 'anim' || c.state === 'grabbed' || c.state === 'ko' || c.hidden) return this.out(p, !r || !r.group.parent || !r.group.visible); c.active = false; c.slapCool = 0.2; if (c.glide) return; if ((p.wait -= dt) > 0) return;
    const R = r.root, f = this.ground(R.x, R.z), H = (r.height || 1.7), U = m.mat.uniforms, was = p.k; p.t -= dt; p.k = Math.min(1, p.k + dt / 0.75); if (p.t <= 0) return this.out(p);
    // (round they go as it goes on, and stop facing you)
    if (p.k < 1) { p.yaw += dt * 9 * (1 - p.k); r.yaw = c.faceYaw = p.yaw; } else { const e = this.H.eye, w = Math.atan2(e.x - R.x, e.z - R.z), d = Math.atan2(Math.sin(w - p.yaw), Math.cos(w - p.yaw)); if (p.t > LASTS - 3) p.yaw += d * Math.min(1, dt * 3); r.yaw = c.faceYaw = p.yaw + Math.sin(p.t * 5.3 + p.seed) * 0.05; }
    const wr = Math.max(0, Math.sin(p.t * 1.7 + p.seed)) ** 6 * 0.02 * Math.sin(p.t * 31), k = H / 1.7; U.uT.value = this.T.t; U.uC.value.set(R.x, f, R.z); U.uR.value.set(0.315 * k, 0.25 * k); U.uY.value.set(0.2 * k, 1.27 * k); U.uOut.value = p.k; U.uYaw.value = r.yaw; U.uLean.value.set(Math.cos(r.yaw) * wr, -Math.sin(r.yaw) * wr); m.coil.visible = true;
    if (p.line && p.line.on && p.line.hand === p.h && !this.T.by) { if (p.k >= 1) { p.line.drop(); p.line = null; } else { const a = r.yaw + p.k * 69; p.line.end.set(R.x + Math.sin(a) * 0.3 * k, f + (0.2 + 1.07 * p.k) * k, R.z + Math.cos(a) * 0.3 * k); } }
    if (p.k >= 1) { if (was < 1) { this.H.noise('pop', _a.set(R.x, f + 1.2, R.z)); this.H.fx && this.H.fx.sparks(_a, _b.set(0, 1, 0), 18, '#dfe6ea'); } p.bow = Math.min(1, p.bow + dt * 3.4); const s = Math.max(0.01, back(p.bow)) * k; m.bow.visible = true; m.bow.scale.setScalar(s * 1.05); m.bow.rotation.set(-0.05, r.yaw, 0.06 * Math.sin(p.t * 5.3)); m.bow.position.set(R.x + Math.sin(r.yaw) * 0.33 * k, f + 1.08 * k, R.z + Math.cos(r.yaw) * 0.33 * k); } }
  out(p, quiet = false) { const i = this.on.indexOf(p); if (i < 0) return; this.on.splice(i, 1); const { c, m } = p; m.coil.visible = m.bow.visible = false; this.spare.push(m); if (p.line && p.line.on && p.line.hand === p.h && !this.T.by) p.line.drop(); this.free(c); if (quiet || !c.rag) return; const R = c.rag.root; _a.set(R.x, this.ground(R.x, R.z) + 1, R.z); this.H.noise('pop', _a); this.H.fx && this.H.fx.sparks(_a, _b.set(0, 1, 0), 30, '#dfe6ea'); const F = this.H.g.crumbs; if (F && F.burst) F.burst(_a, ['#dfe6ea', '#1f6a42', '#c77b3a', '#ffffff'], 46, 2.6); if (!c.down) this.H.say('unwrap', { who: c }); }
  off() { for (const p of [...this.on]) this.out(p, true); for (const m of this.spare) { m.coil.removeFromParent(); m.bow.removeFromParent(); m.mat.dispose(); } this.spare = []; for (const o of [this.geo, this.bow, this.bm]) o && o.dispose(); }
}
