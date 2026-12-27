// LOCKED ON (tinsel.js): who, or what, each hand's pointing at that the line can have, and which bit of them. Anywhere near will do, about six degrees or 0.45 m, and it's them before any wall, floor or building behind them.
// It doesn't let go for a quarter of a second, and there's a faint soft mark on the very part it's on, before he fires and for as long as they're on the line. Both hands have their own; on a screen it's wherever you look.
//
//   K = new Lock(H, T)      T.lock.at[0], at[1]: { kind, c, M, o, part, p, d }      kind: '' nothing   'folk' anybody (c)   'soft' Nan (c)   'teddy'   'foe' a robot or a soldier (M)   'thing' food, or something lying about (o)   'car' (o)   'prop' a lamp post, a bin, a bench (o)
//   K.now(h, from, way, wide)      this very moment, for a button that's just gone down: the same thing, or null
//   K.where(k, out)                where that bit of them is, just now            part: 'body' 'head' 'armL' 'armR' 'legL' 'legR'
import * as THREE from 'three';
import { Folk, where as lies } from './folk.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _p = V(), HIT = {}, clamp = THREE.MathUtils.clamp;
const NEAR = 0.45, CONE = 0.105, KEEP = 0.25, FAR = 26, CARS = 24;      // (how near will do: metres, or a share of how far off; how long it's kept; how far off)
export const SOFT = 'joan';
// (which bit each of the eleven parts of somebody belongs to; and which of them the line's really on)
const OF = { chest: 'body', pelvis: 'body', head: 'head', uArmL: 'armL', lArmL: 'armL', uArmR: 'armR', lArmR: 'armR', uLegL: 'legL', lLegL: 'legL', uLegR: 'legR', lLegR: 'legR' }, FAT = { body: 0.17, head: 0.12, armL: 0.06, armR: 0.06, legL: 0.08, legR: 0.08 };
export const ON = { body: 'chest', head: 'head', armL: 'lArmL', armR: 'lArmR', legL: 'lLegL', legR: 'lLegR' };
// (the same for one of the bad guys: the ends of its bones)
const BONES = [['head', 'head'], ['torso', 'body'], ['farmL', 'armL'], ['handL', 'armL'], ['farmR', 'armR'], ['handR', 'armR'], ['shinL', 'legL'], ['footL', 'legL'], ['shinR', 'legR'], ['footR', 'legR'], ['jetL', 'legL'], ['jetR', 'legR']], END = { body: ['torso'], head: ['head'], armL: ['handL', 'farmL', 'uarmL'], armR: ['handR', 'farmR', 'uarmR'], legL: ['footL', 'shinL', 'thighL', 'jetL'], legR: ['footR', 'shinR', 'thighR', 'jetR'] };
export function bone(f, part) { const A = f.K && f.K.at; if (!A || !f.P) return -1; for (const n of END[part] || END.body) { const i = A[n]; if (i != null && f.slot[i] >= 0) return i; } return A.torso != null ? A.torso : -1; }
const none = () => ({ kind: '', c: null, M: null, o: null, part: 'body', p: V(), d: 0, t: 9, s: 9 });

export class Lock extends Folk {
  constructor(H, T) { super(H, FAR); this.T = T; this.at = [none(), none()]; this.fresh = none(); this.n = 0; this.marks = []; }
  load() {
    // (a soft pale ring, with a softer middle)
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [q, a] of [[0, 0.5], [0.16, 0.3], [0.45, 0.1], [0.62, 0.35], [0.72, 0.8], [0.82, 0.3], [1, 0]]) g.addColorStop(q, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.g = new THREE.PlaneGeometry(1, 1); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(this.g, new THREE.MeshBasicMaterial({ map: t, color: 0xf4f8ff, transparent: true, opacity: 0.4, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.visible = false; m.renderOrder = 12; m.name = 'cord: locked on'; m.userData.live = true; m.raycast = () => {}; this.marks.push(m); } return this.marks; }
  dispose() { for (const m of this.marks) { m.removeFromParent(); m.material.dispose(); } if (this.g) this.g.dispose(); if (this.tex) this.tex.dispose(); }
  off() { for (const k of this.at) this.clear(k); for (const m of this.marks) m.visible = false; }
  clear(k) { k.kind = ''; k.c = k.M = k.o = null; k.t = 9; }
  on(i) { return !!this.at[this.H.xr ? i : 1].kind; }

  // ---------------------------------------------------------------- who can be had
  can(c) { const r = c.rag; if (!r || !r.mesh || !r.group.visible || c.hidden || c.gone || c.slip || c.stayPut || c.inBits || c.faded < 0.5 || c === this.H.g.player.me || (c.life && c.life.k === 'fight')) return false; return c.state !== 'grabbed' && c.state !== 'clinging' || !!this.T.folk.stuck && this.T.folk.stuck.has(c); }
  mine(M) { return this.T.folk.has(M); }
  // how near the line of his hand goes to that spot (fat: how wide it is there). Behind him: nowhere near
  miss(p, from, way, fat) { const x = p.x - from.x, y = p.y - from.y, z = p.z - from.z, t = x * way.x + y * way.y + z * way.z; this.along = t; if (t < 0.25) return 99; return Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)) - fat; }
  take(K, kind, who, part, d, s) { K.kind = kind; K.c = kind === 'folk' || kind === 'soft' ? who : null; K.M = kind === 'foe' ? who : null; K.o = kind === 'thing' || kind === 'car' || kind === 'prop' ? who : null; K.part = part; K.d = d; K.s = s; }
  same(a, b) { return a.kind === b.kind && a.c === b.c && a.M === b.M && (a.kind === 'thing' ? !!a.o && !!b.o && a.o.it === b.o.it : a.kind === 'prop' ? !!a.o && !!b.o && a.o.t === b.o.t : a.o === b.o); }
  // the best of the people and the bad guys. (was: who it was a moment ago, who's a bit easier to keep than anybody else is to get. up: it's a swing he's after, more likely than not: then it has to be right on them)
  who(K, from, way, wide, was) {
    const up = way.y > (this.T.flying ? 0.1 : 0.3), k = up ? 0.3 : 1; let bs = 1; K.kind = '';
    for (const c of this.people) { const r = c.rag; if (!r) continue; const R = r.root, far = Math.hypot(R.x - from.x, R.z - from.z); if (far > FAR || far < 0.3 || !this.can(c)) continue; const lim = Math.max(NEAR, far * (wide || CONE)) * k; if (this.miss(_a.set(R.x, r.mode === 'ragdoll' ? r.parts.pelvis.body.position.y : this.ground(R.x, R.z) + 0.95, R.z), from, way, 0.95) > lim) continue;
      let bm = 99, bp = 'body', bt = far; for (const q of r.list) { const part = OF[q.name], b = q.body.position, m = this.miss(b, from, way, FAT[part]); if (m < bm) { bm = m; bp = part; bt = this.along; } } const s = Math.max(0, bm) / lim + bt * 0.012 - (was.c === c ? 0.35 : 0); if (bm < lim && s < bs) { bs = s; this.take(K, c.id === SOFT ? 'soft' : 'folk', c, c.id === SOFT ? 'body' : bp, bt, s); } }
    const Q = this.H.raid.now; if (Q) for (const M of Q.R.L) { const f = M.f; if (!f.alive || M.st === 'leave' || M.st === 'held' || M.st === 'drop' || this.mine(M)) continue; Q.R.mid(M, _a); const far = _a.distanceTo(from); if (far - M.K.r > FAR || far < 0.3) continue; const lim = Math.max(NEAR, far * (wide || CONE)) * k; let bm = 99, bp = 'body', bt = far; if (M.F.carries || !f.K || !f.K.at || !f.P) { bm = this.miss(_a, from, way, M.K.r * 0.55); bt = this.along; } else { const z = (f.K.tall || 1.75) / 1.75; if (this.miss(_a, from, way, z) > lim) continue; for (const [n, part] of BONES) { const i = f.K.at[n]; if (i == null || !(f.slot[i] >= 0)) continue; _b.copy(f.P[i]); if (n === 'head') _b.y += 0.12 * z; else if (n === 'torso' && !M.fly) _b.lerp(f.P[0], 0.3); const m = this.miss(_b, from, way, (part === 'body' ? 0.24 : part === 'head' ? 0.14 : 0.07) * z); if (m < bm) { bm = m; bp = part; bt = this.along; } } }
      const s = Math.max(0, bm) / lim + bt * 0.012 - (was.M === M ? 0.35 : 0); if (bm < lim && s < bs) { bs = s; this.take(K, 'foe', M, bp, bt, s); } }
    const D = this.H.g.teddy; if (D && D.pos && D.lisa && !up) { const m = this.miss(_a.set(D.pos.x, (D.pos.y || 0) + 0.28, D.pos.z), from, way, 0.2), lim = Math.max(0.2, this.along * 0.06), s = Math.max(0, m) / lim + this.along * 0.012; if (this.along < 14 && m < lim && s < bs) { bs = s; this.take(K, 'teddy', null, 'body', this.along, s); } }
    // (not through a wall: a look at that bit of them, or else at the top of them)
    if (K.kind) { this.where(K, _p); if (this.shut(from, _p)) { _p.y += K.part === 'body' ? 0.5 : 0.9; if (this.shut(from, _p)) K.kind = ''; } } return !!K.kind; }
  shut(from, p) { _a.subVectors(p, from); const d = _a.length(); return d > 0.7 && !!this.H.body.ray(from, _a.divideScalar(d), d - 0.55, HIT) && HIT.what !== 'leaves'; }
  // a thing, or a car, or something that's stood about. (Nobody was nearer)
  what(K, from, way) { K.kind = ''; if (way.y < 0.3 && !this.T.flying) { const q = this.T.more.thing(from, way); if (q) { this.take(K, 'thing', q, 'body', lies(q, _a).distanceTo(from), 0); return true; } } const L = this.T.folk.haul; if (L && !this.T.indoors && way.y < (this.T.flying ? -0.05 : 0.1)) { const q = L.find(from, way, CARS); if (q) { this.take(K, q.kind, q.o, 'body', q.d, 0); K.p.copy(q.p); return true; } } return false; }

  // where that bit of them is
  where(K, out) {
    if (K.c) return this.spot(K.c, K.part, out); if (K.M) return this.joint(K.M, K.part, out); if (K.kind === 'thing') return lies(K.o, out); if (K.kind === 'teddy') { const D = this.H.g.teddy; return out.set(D.pos.x, (D.pos.y || 0) + 0.3, D.pos.z); } return out.copy(K.p); }
  spot(c, part, out) { const r = c.rag, n = ON[part]; return part === 'body' || part === 'head' ? r.pos(n, out) : r.tip(n, out).lerp(r.pos(n, _c), 0.35); }
  joint(M, part, out) { const f = M.f, i = M.F.carries ? -1 : bone(f, part); if (i < 0) return this.H.raid.P.R.mid(M, out); out.copy(f.P[i]); if (part === 'body' && !M.fly) out.lerp(f.P[0], 0.25); return out; }

  // ---------------------------------------------------------------- this very moment
  now(h, from = h.palm, way = h.aim, wide = 0) { const K = this.at[h.i], F = this.fresh; if (this.who(F, from, way, wide, K)) this.copy(K, F); else { const keep = K.kind && K.t < KEEP && this.good(K); if (!(keep && (K.c || K.M || K.kind === 'teddy'))) { if (this.what(F, from, way)) this.copy(K, F); else if (!keep) this.clear(K); } } if (K.kind) K.t = 0; return K.kind ? K : null; }
  copy(K, F) { K.kind = F.kind; K.c = F.c; K.M = F.M; K.o = F.o; K.part = F.part; K.d = F.d; K.p.copy(F.p); }
  good(K) { return K.c ? this.can(K.c) : K.M ? K.M.f.alive && K.M.st !== 'leave' && K.M.st !== 'held' : K.kind === 'thing' ? !!K.o.it && !K.o.it.dead && !(K.o.it.heldBy && K.o.it.heldBy.pos) : !!K.kind; }
  // each picture: one hand's people one picture, the other's the next, and things and cars a good deal less often
  update(dt) {
    const H = this.H, xr = H.xr, T = this.T, busy = T.folk.q, no = !!T.zipping || (T.climb.on && !T.climb.hang); this.n++;
    for (let i = 0; i < 2; i++) { const h = H.hands[i], K = this.at[i], m = this.marks[i]; if (!m) return; K.t += dt; if (!xr && i === 0) { m.visible = false; continue; } const q = busy[i];
      if (q) { this.clear(K); this.show(m, T.folk.end(q, _p), 0.2); continue; } const out = !no && h.here && !h.full && T.by !== h && !(T.grip && T.grip.on[i]) && !(T.bar && T.bar.on[i]) && (!xr || h.out > 0.3 && !h.grip); if (!out) { if (K.t > KEEP) this.clear(K); if (!K.kind || no) { this.clear(K); m.visible = false; continue; } }
      else if (!xr || (this.n & 1) === i) { const F = this.fresh, from = xr ? h.palm : H.eye, way = xr ? h.aim : H.look, slow = ((this.n >> 1) & 3) === 0, thing = K.kind === 'thing' || K.kind === 'car' || K.kind === 'prop'; if (this.who(F, from, way, xr ? 0 : 0.16, K) || slow && this.what(F, from, way)) { if (!this.same(F, K) || F.part !== K.part || F.kind === 'car') this.copy(K, F); K.t = 0; } else if (thing && !slow) K.t = Math.min(K.t, KEEP * 0.5); }
      if (!K.kind || K.t > KEEP || !this.good(K)) { this.clear(K); m.visible = false; continue; } this.show(m, this.where(K, _p), 0.4); } }
  show(m, p, a) { const d = p.distanceTo(this.H.eye), s = clamp(d * 0.045, 0.16, 0.85); m.visible = true; m.position.copy(p); m.scale.setScalar(s); m.quaternion.copy(this.H.o.camera.quaternion); if (this.H.xr) m.lookAt(this.H.eye); m.material.opacity += (a - m.material.opacity) * 0.2; }
}
