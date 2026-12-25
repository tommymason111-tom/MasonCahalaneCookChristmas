// A STAND-IN for the bad robots, in plain boxes, till the real ones (ROBOTS' foe.js) go in over it. Same shape: see raid.js.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), T = { walker: 1.75, big: 2.4, flyer: 1.1 }, PT = ['head', 'torso', 'armL', 'armR', 'legL', 'legR'], o = { f: null, part: '', point: V(), dist: 0 }, _b = new THREE.Box3(), _r = new THREE.Ray(), _p = V();
export class Foes {
  constructor(H) { this.H = H; this.L = []; this.all = new THREE.Group(); this.geo = new THREE.BoxGeometry(1, 1, 1); this.mat = new THREE.MeshStandardMaterial({ color: 0x8899aa, metalness: 0.6, roughness: 0.4 }); this.log = {}; }
  async load() { this.pool = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(this.geo, this.mat); m.userData.live = true; m.raycast = () => {}; this.all.add(m); this.pool.push(m); } await this.H.ready(this.all); for (const m of this.pool) m.visible = false; this.H.g.scene.add(this.all); }
  spawn(kind, x, z, yaw) { if (this.L.length >= 5) return null; const f = { kind, pos: V().set(x, this.H.body.floor(x, z), z), yaw, vel: V(), pose: 'stand', alive: true, has: { head: true, armL: true, armR: true, legL: true, legR: true }, m: {}, h: {}, k: V() }; for (const p of PT) f.m[p] = this.pool.pop(); this.L.push(f); return f; }
  box(f, p) { const t = T[f.kind], a = { head: [0, 0.92, 0.12, 0.15], torso: [0, 0.65, 0.2, 0.36], armL: [0.17, 0.62, 0.07, 0.4], armR: [-0.17, 0.62, 0.07, 0.4], legL: [0.08, 0.24, 0.08, 0.48], legR: [-0.08, 0.24, 0.08, 0.48] }[p], y0 = f.kind === 'flyer' ? -t / 2 : 0; const s = Math.sin(f.yaw), c = Math.cos(f.yaw), m = f.m[p]; m.position.set(f.pos.x + c * a[0] * t, f.pos.y + y0 + a[1] * t, f.pos.z - s * a[0] * t); m.scale.set(a[2] * t, a[3] * t, a[2] * t); m.rotation.y = f.yaw; m.visible = p === 'torso' || f.has[p]; return m; }
  ray(from, dir, far) { _r.set(from, dir); let b = far; o.f = null; for (const f of this.L) if (f.alive) for (const p of PT) { if (p !== 'torso' && !f.has[p]) continue; const m = this.box(f, p); _b.setFromCenterAndSize(m.position, m.scale); if (_r.intersectBox(_b, _p)) { const d = _p.distanceTo(from); if (d < b) { b = d; o.f = f; o.part = p; o.point.copy(_p); o.dist = d; } } } return o.f ? o : null; }
  near(pt, r) { let b = r; o.f = null; for (const f of this.L) if (f.alive) for (const p of PT) { if (p !== 'torso' && !f.has[p]) continue; const m = this.box(f, p); _b.setFromCenterAndSize(m.position, m.scale); _b.clampPoint(pt, _p); const d = _p.distanceTo(pt); if (d < b) { b = d; o.f = f; o.part = p; o.point.copy(_p); o.dist = d; } } return o.f ? o : null; }
  n(k) { this.log[k] = (this.log[k] || 0) + 1; }
  burn(f, part, point, dir, dt) { this.n('burn'); f.h[part] = (f.h[part] || 0) + dt; if (f.h[part] > 0.35) { f.h[part] = 0; this.cut(f, part, point); } }
  cut(f, part) { this.n('cut:' + part); if (part === 'torso') return this.end(f, 'cut'); f.has[part] = false; if (!f.has.head && !f.has.armL && !f.has.armR) this.end(f, 'cut'); }
  smash(f) { this.n('smash'); this.end(f, 'smash'); }
  push(f, d, s) { this.n('push'); f.k.copy(d).setY(0).multiplyScalar(s); }
  hold(f, on) { this.n('hold:' + on); }
  tug(f, p, k) { this.n('tug'); this.k = k; }
  rip(f, part) { this.n('rip:' + part); this.cut(f, part); return { pos: V(), q: new THREE.Quaternion(), held: false, throw: () => this.n('piece thrown') }; }
  end(f, how) { if (!f.alive) return; f.alive = false; if (this.onDone) this.onDone(f, how); }
  leave(f) { this.n('leave'); this.end(f, 'left'); }
  update(dt) { for (let i = this.L.length - 1; i >= 0; i--) { const f = this.L[i]; if (!f.alive) { for (const p of PT) { f.m[p].visible = false; this.pool.push(f.m[p]); } this.L.splice(i, 1); continue; } f.pos.addScaledVector(f.k, dt); f.k.multiplyScalar(Math.exp(-dt * 5)); for (const p of PT) this.box(f, p); } }
  clear() { for (const f of this.L) { f.alive = false; for (const p of PT) { f.m[p].visible = false; this.pool.push(f.m[p]); } } this.L.length = 0; }
  dispose() { this.clear(); this.all.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
