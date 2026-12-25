// A HAND PUT EXACTLY SOMEWHERE: on another person's hand, on their arm, on a wall. The poses (habits.js) point limbs in directions, which is right for
// waving and scratching your head, but a hand that has to MEET something has to be worked out backwards from where it's going: the shoulder's where the
// body puts it this frame, the hand goes where it's told, turned how it's told, and the elbow bends whichever way's left. It's the very last thing done
// to the pose before the body moves (Rag.animate, after the legs: `r.armLate`), after the springs and the breathing, or they'd pull it off again.
//   handTo(c, 'R', T)   T: { at, on, along, thumb, pole, w }   at: where (world). on: which bit of the hand goes there ('web': between the thumb and the
//                       finger, 'palm': the flat of it, 'tips': the fingertips, 'knuckles': the front of a fist). along: which way the fingers point; thumb: which way the thumb side
//                       faces (world directions; roughly square to each other). pole: which way the elbow points (world). w: 0 their own pose .. 1 all there }
//                       returns how far short it fell, in metres (0: it's there)
import * as THREE from 'three';
import { FLOOR } from '../ragdoll.js';
const v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion();
const _S = v3(), _p = v3(), _u = v3(), _w = v3(), _b1 = v3(), _b2 = v3(), _pl = v3(), _A = v3(), _T = v3(), _P = v3(), _on = v3(), _wr = v3(), _q0 = q4(), _q1 = q4(), _H = q4(), _Hb = q4(), _qa = q4(), _qi = q4(), _m = new THREE.Matrix4(), _Y = new THREE.Vector3(0, 1, 0);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
// where on the hand (bind space, worked out once each): the web of the thumb, the flat of the palm (out at the skin of it), the fingertips
function spotOf(r, n, on) {
  const K = r._handSpots || (r._handSpots = {}), k = n + on; if (K[k]) return K[k]; const ax = r.handAxes[n], kH = r.height / 1.68, o = v3();
  if (on === 'web') { if (ax.thumb && ax.f && ax.f.index) o.copy(ax.thumb.c).lerp(ax.f.index.k, 0.55).addScaledVector(ax.width, 0.012 * kH); else o.copy(ax.wrist).lerp(ax.knuckle, 0.7).addScaledVector(ax.width, 0.035 * kH); }
  else if (on === 'knuckles') o.copy(ax.knuckle).addScaledVector(ax.along, 0.034 * kH).addScaledVector(ax.palm, -0.004 * kH);      // (a fist's flat front)
  else if (on === 'tips') o.copy(ax.knuckle).addScaledVector(ax.along, 0.08 * kH);
  else o.copy(ax.wrist).lerp(ax.knuckle, 0.75).addScaledVector(ax.palm, 0.018 * kH);
  return (K[k] = o); }
// where the shoulder is this frame (world), from the pose as it stands: the same sums as Rag.computeFK, only down to the arm
export function shoulderAt(r, sd, out) {
  const P = r.parts, pe = P.pelvis.def, ch = P.chest.def, ua = P['uArm' + sd].def, s = Math.sin(r.yaw), c = Math.cos(r.yaw); r.yawQ.setFromAxisAngle(_Y, r.yaw);
  _p.set(r.root.x + s * (r.shiftZ || 0) + c * (r.swayX || 0), FLOOR.up + r.bob + r.rootFloor(), r.root.z + c * (r.shiftZ || 0) - s * (r.swayX || 0));
  _q0.copy(r.yawQ).multiply(r.pose.pelvis); _q1.copy(r.yawQ).multiply(r.pose.chest);
  _p.add(_u.copy(pe.a).applyQuaternion(r.yawQ)).add(_u.copy(ch.a).sub(pe.a).applyQuaternion(_q0));
  return out.copy(ua.a).sub(ch.a).applyQuaternion(_q1).add(_p); }
// (from one place to another round the shoulder, by way of in front: in a straight line, from down by your side to up in the air goes through the armpit)
const _a = v3(), _m1 = v3();
function arc(a, b, w, yaw) {
  const la = a.length() || 1, lb = b.length() || 1; _a.copy(a).divideScalar(la); b.divideScalar(lb); const k = 0.5 - 0.5 * _a.dot(b), v = 1 - w; _m1.addVectors(_a, b); _m1.x += Math.sin(yaw) * 1.6 * k; _m1.z += Math.cos(yaw) * 1.6 * k; _m1.normalize();
  return b.multiplyScalar(w * w).addScaledVector(_a, v * v).addScaledVector(_m1, 2 * v * w).normalize().multiplyScalar(la + (lb - la) * w); }
export function handTo(c, sd, T) {
  const r = c.rag, n = 'lArm' + sd, un = 'uArm' + sd, ax = r.handAxes && r.handAxes[n], hp = r.handPose && r.handPose[n], w = T.w == null ? 1 : T.w; if (!ax || !hp || w <= 0.0005) { T.near = false; return 0; }
  const ua = r.parts[un].def, la = r.parts[n].def, on = _on.copy(spotOf(r, n, T.on || 'web')).sub(ax.wrist); shoulderAt(r, sd, _S);
  // how the hand's turned: its own fingers, thumb side and palm onto the ones asked for
  _A.copy(T.along).normalize(); _T.copy(T.thumb).addScaledVector(_A, -_A.dot(T.thumb)).normalize(); _P.crossVectors(_A, _T); _b1.crossVectors(ax.along, ax.width);
  _m.makeBasis(_A, _T, _P); _H.setFromRotationMatrix(_m); _m.makeBasis(ax.along, ax.width, _b1); _Hb.setFromRotationMatrix(_m).invert(); _H.multiply(_Hb); _b1.subVectors(la.a, ua.a); _b2.subVectors(ax.wrist, la.a); _wr.copy(T.at); _pl.copy(T.pole).normalize();
  // ON THE WAY THERE (or back): the hand itself goes from where it would've been to where it's wanted, turning as it goes. (The arm's joints weren't
  // blended: from up in the air to down by your side is half way round, and there the shortest way round flips from one side to the other in a frame)
  if (w < 0.9995) {
    _qa.copy(r.yawQ).multiply(r.pose[un]); _p.copy(_b1).applyQuaternion(_qa); _qa.copy(r.yawQ).multiply(r.pose[n]); _w.copy(_b2).applyQuaternion(_qa).add(_p); _qa.multiply(hp.q);      // (_p their own elbow, _w their own wrist, from the shoulder; _qa their own hand)
    _u.copy(on).applyQuaternion(_qa).add(_w); arc(_u, _wr.sub(_S), w, r.yaw).add(_S); _w.normalize(); _p.addScaledVector(_w, -_p.dot(_w)); if (_p.lengthSq() > 1e-5) _pl.lerp(_p.normalize(), 1 - w);
    const D = T.turn || (T.turn = q4()); _qi.copy(_qa).invert().multiply(_H); if (T.near && _qi.dot(D) < 0) _qi.set(-_qi.x, -_qi.y, -_qi.z, -_qi.w); else if (!T.near && _qi.w < 0) _qi.set(-_qi.x, -_qi.y, -_qi.z, -_qi.w); D.copy(_qi); T.near = true;      // (the same way round as last frame, whichever's shorter now)
    const l = Math.hypot(_qi.x, _qi.y, _qi.z), an = 2 * Math.atan2(l, _qi.w) * w; if (l > 1e-6) _H.copy(_qa).multiply(_qi.setFromAxisAngle(_p.set(_qi.x / l, _qi.y / l, _qi.z / l), an)); }
  // so the wrist's there, and the arm's two bones reach it
  _wr.sub(on.applyQuaternion(_H)); _u.subVectors(_wr, _S); let d = _u.length(); const d0 = d, L1 = _b1.length(), L2 = _b2.length(); _u.divideScalar(d || 1);
  d = clamp(d, Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.997); _b1.divideScalar(L1); _b2.divideScalar(L2);
  _pl.addScaledVector(_u, -_pl.dot(_u)); if (_pl.lengthSq() < 1e-6) _pl.set(0, -1, 0).addScaledVector(_u, _u.y); _pl.normalize();
  const ca = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca); _w.copy(_u).multiplyScalar(d); _u.multiplyScalar(ca).addScaledVector(_pl, sa); _w.addScaledVector(_u, -L1).divideScalar(L2);
  // into their own turned frame
  _qi.copy(r.yawQ).invert(); r.pose[un].setFromUnitVectors(_b1, _u.applyQuaternion(_qi)); r.pose[n].setFromUnitVectors(_b2, _w.applyQuaternion(_qi));
  hp.q.copy(r.yawQ).multiply(r.pose[n]).invert().multiply(_H);
  return Math.max(0, d0 - (L1 + L2) * 0.997); }
// the fingers held how they're wanted, eased, and nobody else to touch them this frame (gait.js, motion.js look at heldF)
export function fingersTo(r, sd, F, dt, rate = 14) {
  const hp = r.handPose && r.handPose['lArm' + sd]; if (!hp) return; const k = 1 - Math.exp(-dt * rate), to = (n, v) => { const x = hp[n] == null ? hp.curl || 0 : hp[n]; hp[n] = x + (v - x) * k; }; hp.heldF = r.frameNo + 1;
  const cu = F.curl ?? 0.2; hp.curl += (cu - hp.curl) * k; hp.mid += ((F.mid ?? cu) - hp.mid) * k; to('index', F.index ?? cu); to('ring', F.ring ?? cu); to('pinky', F.pinky ?? cu); to('thumb', F.thumb ?? cu * 0.7); const z = (n, v) => { hp[n] = (hp[n] || 0) + (v - (hp[n] || 0)) * k; }; z('opp', F.opp || 0); z('swing', F.swing || 0); }
