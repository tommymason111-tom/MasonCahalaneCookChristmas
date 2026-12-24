// NAN'S HANGRY: A HAND PUT EXACTLY SOMEWHERE, for the jobs where hands meet (Michael's handshake: favshake.js) or hold something up between them
// (Jimmy's game: favours2.js). Theirs is worked out backwards from where it's to be: the shoulder's wherever the body's put it this frame, the elbow bends
// whichever way's left. Yours is only how it's DRAWN: held in his, your real one can be a few centimetres out and it still looks like a handshake.
//   T: { at, along, thumb, pole, w }   at: where (the web of the thumb, or the flat of the palm: `on`) · along: which way the fingers point · thumb: which way
//   the thumb side faces · pole: which way the elbow goes (all world) · w: 0 whatever the arm was doing .. 1 all there
import * as THREE from 'three';
import { FLOOR } from '../ragdoll.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const _S = new V3(), _s = new V3(), _u = new V3(), _w = new V3(), _b1 = new V3(), _b2 = new V3(), _pl = new V3(), _A = new V3(), _T = new V3(), _P = new V3(), _o = new V3(), _wr = new V3();
const _q0 = new Q4(), _q1 = new Q4(), _H = new Q4(), _qa = new Q4(), _qi = new Q4(), _tw = new Q4(), _I = new Q4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _one = new V3(1, 1, 1), Y = new V3(0, 1, 0);
export const target = (on = 'web') => ({ at: new V3(), along: new V3(0, 0, 1), thumb: new V3(0, 1, 0), pole: new V3(0, -1, 0), w: 0, on });
// (fingers along A, thumb side up T: as a turn, given the hand's own two)
const turnTo = (T, a, t, out) => { _A.copy(T.along).normalize(); _T.copy(T.thumb).addScaledVector(_A, -_A.dot(T.thumb)).normalize(); _P.crossVectors(_A, _T); out.setFromRotationMatrix(_m.makeBasis(_A, _T, _P)); _P.crossVectors(a, t); return out.multiply(_q1.setFromRotationMatrix(_m.makeBasis(a, t, _P)).invert()); };

// ---------------------------------------------------------------- theirs
// (which bit of the hand goes there, on the model as it was made)
function spot(r, n, on) { const K = r.favSpots || (r.favSpots = {}), k = n + on; if (K[k]) return K[k]; const ax = r.handAxes[n], kH = r.height / 1.68, o = new V3();
  if (on === 'web') { if (ax.thumb && ax.f && ax.f.index) o.copy(ax.thumb.c).lerp(ax.f.index.k, 0.55).addScaledVector(ax.width, 0.012 * kH); else o.copy(ax.wrist).lerp(ax.knuckle, 0.7).addScaledVector(ax.width, 0.035 * kH); }
  else o.copy(ax.wrist).lerp(ax.knuckle, 0.8).addScaledVector(ax.palm, 0.016 * kH); return (K[k] = o); }
// It has the last word on the arms: when the body's bones are about to be worked out (Ragdoll.computeFK), after the springs and the breathing, or they'd pull
// the hand off again. before(dt): called just ahead of it, to put L and R where they're to be. off(): the arms go back to their own over a third of a second
export class TheirHands {
  constructor(c, before) {
    const r = this.r = c.rag; if (r.favHands) r.favHands.gone(); r.favHands = this; this.c = c; this.before = before; this.on = true; this.L = target(); this.R = target(); this.f = -1; const was = Object.getPrototypeOf(r).computeFK;
    r.computeFK = (out) => { if (this.f !== r.frameNo && r.favHands === this) { this.f = r.frameNo; const dt = Math.min(0.1, r._dt || 0); if (this.on) this.before(dt); else if ((this.L.w = Math.max(0, this.L.w - dt * 3.4)) + (this.R.w = Math.max(0, this.R.w - dt * 3.4)) <= 0) this.gone(); this.arm('L', this.L); this.arm('R', this.R); } return was.call(r, out); }; }
  off() { this.on = false; this.before = null; if (this.r.mode !== 'anim' || this.L.w + this.R.w <= 0) this.gone(); }
  gone() { const r = this.r; if (r.favHands !== this) return; r.favHands = null; delete r.computeFK; this.L.w = this.R.w = 0; for (const n of ['lArmL', 'lArmR']) { const hp = r.handPose && r.handPose[n]; if (hp && hp.favQ) { hp.q.identity(); hp.favQ = false; } } }
  shoulder(sd, out) { const r = this.r, P = r.parts, pe = P.pelvis.def, ch = P.chest.def; r.yawQ.setFromAxisAngle(Y, r.yaw); const s = Math.sin(r.yaw), c = Math.cos(r.yaw); _s.set(r.root.x + s * (r.shiftZ || 0) + c * (r.swayX || 0), FLOOR.up + r.bob + r.rootFloor(), r.root.z + c * (r.shiftZ || 0) - s * (r.swayX || 0));
    _q0.copy(r.yawQ).multiply(r.pose.pelvis); _q1.copy(r.yawQ).multiply(r.pose.chest); _s.add(_u.copy(pe.a).applyQuaternion(r.yawQ)).add(_u.copy(ch.a).sub(pe.a).applyQuaternion(_q0)); return out.copy(P['uArm' + sd].def.a).sub(ch.a).applyQuaternion(_q1).add(_s); }
  // (too far for their arm: T.at comes in to where it can get to, so whatever's to meet it there does)
  arm(sd, T) {
    const r = this.r, n = 'lArm' + sd, un = 'uArm' + sd, ax = r.handAxes && r.handAxes[n], hp = r.handPose && r.handPose[n]; if (!ax || !hp || T.w <= 0.0005) return; const ua = r.parts[un].def, la = r.parts[n].def; this.shoulder(sd, _S);
    turnTo(T, ax.along, ax.width, _H); _wr.copy(T.at).sub(_o.copy(spot(r, n, T.on)).sub(ax.wrist).applyQuaternion(_H)); _u.subVectors(_wr, _S); let d = _u.length() || 1e-4; _u.divideScalar(d);
    _b1.subVectors(la.a, ua.a); _b2.subVectors(ax.wrist, la.a); const L1 = _b1.length(), L2 = _b2.length(), far = (L1 + L2) * 0.992, near = Math.abs(L1 - L2) + 0.03; if (d > far || d < near) { const D = clamp(d, near, far); T.at.addScaledVector(_u, D - d); d = D; } _b1.divideScalar(L1); _b2.divideScalar(L2);
    _pl.copy(T.pole).addScaledVector(_u, -T.pole.dot(_u)); if (_pl.lengthSq() < 1e-6) _pl.set(0, -1, 0.01).addScaledVector(_u, _u.y); _pl.normalize(); const ca = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca); _w.copy(_u).multiplyScalar(d); _u.multiplyScalar(ca).addScaledVector(_pl, sa); _w.addScaledVector(_u, -L1).normalize();
    // into their own turned frame; the turn of the hand mostly from the forearm, the way it really does it, the rest at the wrist
    _qi.copy(r.yawQ).invert(); _H.premultiply(_qi); r.pose[un].slerp(_qa.setFromUnitVectors(_b1, _u.applyQuaternion(_qi)), T.w); _qa.setFromUnitVectors(_b2, _w.applyQuaternion(_qi)); _tw.copy(_qa).invert().multiply(_H); let a = 2 * Math.atan2(_tw.x * _b2.x + _tw.y * _b2.y + _tw.z * _b2.z, _tw.w); if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2;
    _qa.multiply(_tw.setFromAxisAngle(_b2, clamp(a * 0.8, -1.7, 1.7))); r.pose[n].slerp(_qa, T.w); hp.q.copy(_I).slerp(_tw.copy(_qa).invert().multiply(_H), T.w); hp.favQ = true; }
  // their fingers, eased (0 straight .. 1 a fist). heldF: nobody else is to touch them (gait.js, motion.js)
  fingers(sd, dt, index, mid, ring, pinky, thumb, swing = 0) { const hp = this.r.handPose && this.r.handPose['lArm' + sd]; if (!hp) return; const k = 1 - Math.exp(-dt * 15), to = (n, v) => { const x = hp[n] == null ? hp.curl || 0 : hp[n]; hp[n] = x + (v - x) * k; }; hp.heldF = this.r.frameNo; to('index', index); to('mid', mid); to('ring', ring); to('pinky', pinky); to('curl', mid); to('thumb', thumb); hp.swing = (hp.swing || 0) + (swing - (hp.swing || 0)) * k; }
}

// ---------------------------------------------------------------- yours, as it's drawn (hands.js: a hand in a headset hangs on its controller, one on a screen on the camera)
// (where things are on that hand, from whatever it hangs on: the web of the thumb, the palm, the fingertips, and which way it's turned)
export function onHand(ch) { if (!ch || !ch.ready) return null; if (ch.favH) return ch.favH; const R = ch.rest, w = R.wrist, s = ch.side === 'left' ? 1 : -1, M = ch.model.matrix, wq = new Q4(), x = new V3(s, 0, 0).applyQuaternion(w.q), y = new V3(0, 1, 0).applyQuaternion(w.q), knuckle = R['middle-finger-phalanx-proximal'].p;
  _m2.copy(M).multiply(_m.compose(w.p, w.q, _one)).decompose(_o, wq, _s); return (ch.favH = { q: wq, web: R['thumb-metacarpal'].p.clone().lerp(R['index-finger-phalanx-proximal'].p, 0.55).addScaledVector(x, 0.006).applyMatrix4(M), palm: w.p.clone().lerp(knuckle, 0.8).addScaledVector(y, -0.016).applyMatrix4(M), tip: R['middle-finger-phalanx-distal'].p.clone().applyMatrix4(M), point: R['index-finger-tip'].p.clone().applyMatrix4(M), along: new V3(0, 0, -1), thumb: new V3(s, 0, 0) }); }
// where that bit of your real hand is; and which way its thumb side's facing
export function yours(h, on, out) { const H = h.isHand ? null : onHand(h.ctrlHand); if (!H) return out.copy(h.pos); h.grip.updateWorldMatrix(true, false); return out.copy(H[on]).applyMatrix4(h.grip.matrixWorld); }
export function thumbOf(h, out) { const H = h.isHand ? null : onHand(h.ctrlHand); if (!H) { const J = h.isHand && h.hand && h.hand.joints, a = J && J['index-finger-phalanx-proximal'], b = J && J['pinky-finger-phalanx-proximal']; return a && b ? out.setFromMatrixPosition(a.matrixWorld).sub(_o.setFromMatrixPosition(b.matrixWorld)).normalize() : out.set(0, 1, 0); } return out.copy(H.thumb).applyQuaternion(H.q).applyQuaternion(h.grip.getWorldQuaternion(_q0)); }
// the hand drawn there instead: k 0 where it really is .. 1 there. (hang: what it's hung on, already where it is this frame)
export function drawAt(ch, hang, T, k) { const H = onHand(ch); if (!H || !hang) return; hang.updateWorldMatrix(true, false); hang.matrixWorld.decompose(_s, _q0, _w); turnTo(T, H.along, H.thumb, _H).multiply(_qa.copy(H.q).invert()); _o.copy(H[T.on]).multiplyScalar(_w.x).applyQuaternion(_H); _wr.copy(T.at).sub(_o).sub(_s).applyQuaternion(_q0.invert()).divideScalar(_w.x); ch.root.position.set(0, 0, 0).lerp(_wr, k); ch.root.quaternion.copy(_I).slerp(_qa.copy(_q0).multiply(_H), k); }
export function drawOwn(ch) { if (ch) { ch.root.position.set(0, 0, 0); ch.root.quaternion.identity(); } }
