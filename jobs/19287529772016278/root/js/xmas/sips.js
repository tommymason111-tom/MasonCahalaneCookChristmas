// DRINKING: anybody with a mug, a glass, a can or a bottle in their hand (the family's cuppas and toasts, a drink they're having, the neighbours' teas, a drink you've given somebody).
// It used to be a pose for the arm with the cup tipped afterwards, so it was tipped in mid-air, at their eyes, and sideways on the way up. Now it's worked out from the cup:
//   held level in front of them; up to their own mouth (measured off their own face: the rim's edge on the lower lip); tipped back TOWARDS THEIR FACE about that edge, so the rim never leaves
//   their lips, the head going back a little with it; level again; and down. The hand goes wherever the cup needs it (handto.js), the wrist bending to suit and the elbow coming out.
//   const S = sipOf(c); S.take(cup); then every picture, before the body moves: S.step(dt, wanting a drink?, w); after it's moved: S.place(cup)
import * as THREE from 'three';
import { HABITS, Habits } from './habits.js';
import { kit, front } from './moves.js';
import { handTo } from './handto.js';

const v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion(), N = 'lArmR', clamp = (x, a, b) => (x < a ? a : x > b ? b : x), ease = (t) => t * t * (3 - 2 * t);
const _a = v3(), _b = v3(), _u = v3(), _f = v3(), _L = v3(), _C0 = v3(), _C1 = v3(), _P = v3(), _x = v3(), _y = v3(), _z = v3(), _Q = q4(), _R0 = q4(), _R1 = q4(), _q = q4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _s1 = new THREE.Vector3(1, 1, 1), _s = v3(), _Y = new THREE.Vector3(0, 1, 0);
const TILT = 0.92;      // (how far it goes over at the end of a mouthful, against their face: about fifty degrees)

// where their lips meet, on their own model as it was scanned: from the end of the nose and the bottom of the chin (rig.js), and how far out the face comes there
export function lipsOf(r) {
  if (r._lips) return r._lips; const F = r.faceRig, h = r.parts.head.def, k = r.height / 1.68, o = v3(); if (!r.mesh) return o.set(0, h.center.y - 0.06 * k, h.center.z + 0.1 * k);
  if (F) o.set(F.x, F.chinY + 0.6 * (F.noseY - F.chinY), 0); else o.set(0, h.center.y - 0.06 * k, 0);
  const P = r.mesh.geometry.attributes.position; let z = -9; for (let i = 0, n = P.count; i < n; i++) if (Math.abs(P.getY(i) - o.y) < 0.007 * k && Math.abs(P.getX(i) - o.x) < 0.016 * k && P.getZ(i) > z) z = P.getZ(i);
  o.z = z > -5 ? z : front(r, o.x, o.y); return (r._lips = o); }

// a cup's own shape, once: how high the rim is and how wide (the highest ring of points right round its middle: not the handle, a straw or a teabag's string), and how thick it is where it's held
const RIMS = new WeakMap();
export function rimOf(m) {
  let R = RIMS.get(m); if (R) return R; m.updateMatrixWorld(true); const inv = _m.copy(m.matrixWorld).invert(), bins = new Map(), v = v3(); let y0 = 9, y1 = -9; const pts = [];
  m.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.visible === false) return; const P = o.geometry.attributes.position, M = _m2.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); const d = Math.hypot(v.x, v.z); pts.push(v.y, d); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); const k = Math.round(v.y / 0.003) * 4096 + Math.round(d / 0.003); bins.set(k, (bins.get(k) || 0) | (1 << (((Math.atan2(v.x, v.z) / 6.2832 + 1.02) * 8) & 7))); } });
  let ry = -9, rr = 0.036; for (const [k, a] of bins) { let n = 0; for (let i = 0; i < 8; i++) n += (a >> i) & 1; const d = ((k % 4096) + 4096) % 4096 * 0.003, y = Math.round((k - d / 0.003) / 4096) * 0.003; if (n >= 6 && d > 0.008 && (y > ry + 0.002 || (y > ry - 0.002 && d > rr))) { ry = Math.max(ry, y); rr = d; } }
  if (ry < -5) ry = y1; const at = y0 + (ry - y0) * 0.48; let th = 0; const d = []; for (let i = 0; i < pts.length; i += 2) if (Math.abs(pts[i] - at) < 0.012 && pts[i + 1] < rr * 1.25 + 0.004) d.push(pts[i + 1]); for (const x of d) th = Math.max(th, x);
  const sc = m.scale.x || 1; R = { y: ry * sc, r: rr * sc, at: at * sc, th: (th || rr) * sc }; RIMS.set(m, R); return R; }

export class Sip {
  constructor(c) { this.c = c; this.m = null; this.lift = this.tip = this.w = this.raise = 0; this.f = -9; this.M = new THREE.Matrix4(); this.MR = q4(); this.T = { at: v3(), along: v3(), thumb: v3(), pole: v3(), on: 'cup', w: 0, near: false }; this.he = { yaw: 0, pitch: 0, roll: 0 }; this.late = (dt) => this.reach(dt); this.up = v3(); this.fw = v3(); }
  // this cup, and how it sits in their hand: the way it's been fitted to it (habits.js), or, for somebody who hasn't been, round the middle, its side against the palm
  take(m, F) {
    const r = this.c.rag, ax = r.handAxes && r.handAxes[N]; if (!ax || !m) { this.m = null; return false; } if (m === this.m && F === this.F) return true; this.m = m; this.F = F || null; this.R = rimOf(m); const s = r.height / 1.68;
    if (F) { this.M.copy(F.M); this.M.decompose(_a, this.MR, _s); this.cB = (this.cB || v3()).copy(_a); }
    else { _x.copy(ax.palm).normalize(); _y.crossVectors(ax.along, ax.palm).normalize(); _z.crossVectors(_x, _y).normalize(); _x.crossVectors(_y, _z); this.MR.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); this.cB = (this.cB || v3()).copy(ax.knuckle).addScaledVector(ax.palm, this.R.th + 0.01 * s).addScaledVector(ax.along, 0.016 * s).addScaledVector(_y, -this.R.at); }
    this.up.copy(_Y).applyQuaternion(this.MR); this.fw.copy(ax.along).addScaledVector(this.up, -ax.along.dot(this.up)).normalize(); (r._handSpots || (r._handSpots = {}))[N + 'cup'] = this.cB; return true; }
  // want: they're after a mouthful. w: 0 their own arm .. 1 all of this. q: how quick they are about it
  step(dt, want, w = 1, q = 1) {
    const c = this.c, r = c.rag; if (!this.m) return; this.w = clamp(w, 0, 1); this.f = r.frameNo;
    if (want) { this.lift = Math.min(1, this.lift + dt * q / 0.85); if (this.lift >= 1) this.tip = Math.min(1, this.tip + dt * q / 0.75); } else { this.tip = Math.max(0, this.tip - dt * q / 0.45); if (this.tip < 0.3) this.lift = Math.max(0, this.lift - dt * q / 0.85); }
    if (this.lift > 0.02) { c.lookOverride = 0; this.looked = true; this.he.pitch = 0.05 * ease(this.lift) - 0.2 * ease(this.tip); c.headExtra = this.he; } else if (this.looked) { this.looked = false; c.lookOverride = null; if (c.headExtra === this.he) c.headExtra = null; }
    if (this.w > 0) r.armLate = this.late; }
  let() { this.lift = this.tip = this.raise = 0; if (this.looked) { this.looked = false; this.c.lookOverride = null; } if (this.c.headExtra === this.he) this.c.headExtra = null; }
  // the way the hand has to be turned for the cup's up to be `u` and the fingers to point along `f` (square to it)
  turn(u, f, out) { _x.crossVectors(this.up, this.fw); _m.makeBasis(this.fw, this.up, _x.negate()); _q.setFromRotationMatrix(_m).invert(); _y.copy(u).normalize(); _z.copy(f).addScaledVector(_y, -f.dot(_y)).normalize(); _x.crossVectors(_z, _y); _m.makeBasis(_z, _y, _x); return out.setFromRotationMatrix(_m).multiply(_q); }
  // (Ragdoll.animate, last of all: where the shoulder, the chest and the head have ended up this picture)
  reach(dt) {
    const c = this.c, r = c.rag, T = this.T, s = r.height / 1.68, ax = r.handAxes[N]; if (r.mode !== 'anim' || c.down || !this.m) { if (r.armLate === this.late) r.armLate = null; this.w = 0; T.near = false; return; }
    if (r.frameNo - this.f > 1) { this.w = Math.max(0, this.w - dt * 3.2); if (this.w <= 0) { r.armLate = null; T.near = false; return; } }      // (called away: let go of over a third of a second)
    const k = ease(this.lift), th = TILT * ease(this.tip), R = this.R, sh = r.parts.uArmR.def.a;
    // held in front of them, level
    { const o = kit.partAt(r, 'chest', _P, _Q), y = sh.y - 0.235 * s, x = -0.1 * s; _C0.set(x, y, Math.max(front(r, x, y), 0.05) + 0.14 * s).sub(o).applyQuaternion(_Q).add(_P); _q.copy(r.yawQ); if (this.raise > 0) { const h = r.parts.head.def; _a.set(-0.13 * s, h.center.y - 0.06 * s, 0.44 * s).sub(o).applyQuaternion(_Q).add(_P); _C0.lerp(_a, this.raise); }
      _C0.y -= R.at; _u.set(0, 1, 0); _f.set(0.66, 0, 0.75).applyQuaternion(_q); this.turn(_u, _f, _R0); }
    // at their lips: tipped about the edge that's on them
    if (k > 0) { const o = kit.partAt(r, 'head', _P, _Q), co = Math.cos(th), si = Math.sin(th); _L.copy(lipsOf(r)); _u.set(0, co, -si); _b.set(0, -si, -co); _C1.copy(_L); _C1.y -= 0.004 * s; _C1.z += 0.002; _C1.addScaledVector(_u, -R.y).addScaledVector(_b, -R.r); _C1.sub(o).applyQuaternion(_Q).add(_P); _f.set(0.88, 0.47 * si, 0.47 * co).applyQuaternion(_Q); _u.applyQuaternion(_Q); this.turn(_u, _f, _R1);
      _C0.lerp(_C1, k); const out = 0.055 * s * Math.sin(Math.PI * k), sy = Math.sin(r.yaw), cy = Math.cos(r.yaw); _C0.x += sy * out; _C0.z += cy * out; _R0.slerp(_R1, k); }
    T.at.copy(_C0); T.along.copy(ax.along).applyQuaternion(_R0); T.thumb.copy(ax.width).applyQuaternion(_R0); T.pole.set(-0.4 - 0.45 * k, -0.9 + 0.3 * k, -0.15 + 0.2 * k).applyQuaternion(r.yawQ); T.w = this.w; this.short = handTo(c, 'R', T); }
  // the cup in the hand, wherever that's got to: carried by the hand's own turn at the wrist
  place(m = this.m) {
    const r = this.c.rag, P = r.parts[N], b = P.body, c = P.def.center, ax = r.handAxes[N], hp = r.handPose[N]; _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); _a.copy(ax.wrist).sub(c).applyQuaternion(_q); _a.x += b.position.x; _a.y += b.position.y; _a.z += b.position.z; _q.multiply(hp.q);
    m.position.copy(this.cB).sub(ax.wrist).applyQuaternion(_q).add(_a); m.quaternion.copy(_q).multiply(this.MR); const p = m.parent; if (p && p.parent) { p.updateWorldMatrix(true, false); _m.copy(p.matrixWorld).invert(); m.position.applyMatrix4(_m); _m.decompose(_a, _q, _s); m.quaternion.premultiply(_q); } }
}
export const sipOf = (c) => (c._sip && c._sip.c === c ? c._sip : (c._sip = new Sip(c)));

// ================= the family's =================
const inn = (u, a, b) => u > a && u < b;
function having(c, h, u, e, t, from, to) {
  const S = sipOf(c), k = h.prop || h.d.prop, m = c.props[k], dt = clamp(t - (h.sT ?? t), 0, 0.1), G = m && m.userData.npcGrip; h.sT = t; h.tilt = 0; if (!m) return S; if (!S.take(m, G && G.fits && G.fits[N])) return S; S.step(dt, inn(u, from, to), clamp(e * 1.15, 0, 1), h.d.dur / h.dur); return S; }
HABITS.sip.dur = 7.6; HABITS.sip.pose = (c, r, u, e, t, h) => { having(c, h, u, e, t, 0.2, 0.53); };
{ const N0 = HABITS.nibble, start = N0.start, pose = N0.pose; N0.start = (c, h) => { start(c, h); if (h.drink) h.dur *= 1.45; }; N0.pose = (c, r, u, e, t, h) => { if (!h.drink) return pose(c, r, u, e, t, h); h.bite = false; h.hide = false; having(c, h, u, e, t, 0.18, 0.6); }; }
{ const C = HABITS.cheers, bump = (u, a, b, f) => ease(clamp((u - a + f) / f, 0, 1)) * (1 - ease(clamp((u - b) / f, 0, 1))); C.dur = 5.4; C.lineAt = 0.24; C.pose = (c, r, u, e, t, h) => { const S = having(c, h, u, e, t, 0.45, 0.72); S.raise = bump(u, 0.24, 0.4, 0.12); }; }
// (a cup isn't seen till the hand's there with it, level)
const hold = Habits.prototype.hold, stop = Habits.prototype.stop;
Habits.prototype.hold = function (c, m, kind, arm, h) { const S = c._sip; if (S && S.m === m && c.rag.frameNo - S.f <= 1) { S.place(m); m.visible = m.visible && S.w > 0.95; return; } return hold.call(this, c, m, kind, arm, h); };
Habits.prototype.stop = function (c) { const had = c.habit; stop.call(this, c); if (had && c._sip) c._sip.let(); };
