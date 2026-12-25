// A HAND SWUNG AT SOMEBODY (the headset). What counts as a hit, and what's only you getting on with things.
//   where your hand's been   the whole way from the last picture to this one, not only where it's ended up: a fast hand goes a long way between two pictures and used to go straight past people
//   how near                 to the outside of them (each of their eleven bits, the shape and the way round it really is), the same for the family, the neighbours and anybody out for a walk,
//                            stood up, sat down, walking or lying there. Your fist, and your forearm behind it
//   how fast                 your own swing, not your walking (swing.js), nor you stepping forward or turning round: what your hand's doing that the rest of you isn't. Right on them it can be
//                            quite a gentle one; going by a hand's width off, a proper one
//   and never by accident    where's it going to stop? Reach for somebody's arm, shake their hand or pat them, and your hand's already slowing down to stop when it gets there; swing at them
//                            and it'd carry on well inside them. That's the whole difference, and it's the same for a slow slap as a quick one. (A really quick one that's pulled at the last
//                            moment counts too.) A hand that's been resting on them has to come away before it can hit them, letting go or drawing back isn't a smack, an open hand held out low is for shaking, and both hands
//                            going to the same person together is a hug. Not just after that hand's let go of something, nor in the middle of a handshake
// One swing's one hit: that hand's got to come away again first.
import * as THREE from 'three';
import { swing } from './swing.js';
const V = () => new THREE.Vector3(), _p = V(), _l = V(), _s = V(), _d = V(), _a = V(), _sh = V(), _hv = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix3(), _i = new THREE.Matrix4();
// (how fast it has to be, metres a second, for how far off the outside of them the middle of your hand is as it goes by)
const AT = [[0.05, 0.95], [0.07, 1.6], [0.12, 2], [0.2, 2.4], [0.27, 3]], FAR = AT[4][0], IN = 0.13, LATE = 0.08, TOP = 1.9, NEAR = 2.3, HUG = 2.6, HELD = 2.6;      // (IN: how far inside them it'd stop, to be a hit. TOP: this quick a moment ago, and it's a hit though it's pulled; NEAR: and though it stopped just short. HUG: quicker than anybody hugs. HELD: or than anybody holds a hand out)
const need = (g) => { if (g <= AT[0][0]) return AT[0][1]; for (let i = 1; i < AT.length; i++) if (g <= AT[i][0]) { const a = AT[i - 1], b = AT[i]; return a[1] + (b[1] - a[1]) * (g - a[0]) / (b[0] - a[0]); } return 1e9; };
// how far a point is off the outside of one of their bits: a ball (the head), a box (the chest, the hips), or a stick with round ends (arms and legs)
function off(p, at) {
  const d = p.def, B = p.body, b = B.position, r = B.quaternion; _l.set(at.x - b.x, at.y - b.y, at.z - b.z); if (d.sphere) return _l.length() - d.sphere; _l.applyQuaternion(_q.set(-r.x, -r.y, -r.z, r.w));
  if (d.t) { const E = p.ends || (p.ends = { a: d.a.clone().sub(d.center), u: d.b.clone().sub(d.a), l: d.b.distanceToSquared(d.a) || 1 }), k = Math.max(0, Math.min(1, _s.copy(_l).sub(E.a).dot(E.u) / E.l)); return _l.sub(E.a).addScaledVector(E.u, -k).length() - d.t; }
  return Math.hypot(Math.max(0, Math.abs(_l.x) - d.half[0]), Math.max(0, Math.abs(_l.y) - d.half[1]), Math.max(0, Math.abs(_l.z) - d.half[2]));
}
// the nearest bit of somebody to a point, and how far off it is (near.g)
const near = { p: null, g: 9 };
export function nearest(c, at, k = 1) { near.p = null; near.g = 9; for (const p of c.rag.list) { const g = off(p, at) / k; if (g < near.g) { near.g = g; near.p = p; } } return near; }

export class Clout {
  // o: { everyone(), leave(c, h): not them (Nan, in Nan's Hangry; whoever's hand you're shaking), hit(c, part, at, vel, speed, h) -> did it land? }
  constructor(player, o) { this.p = player; this.o = o; this.t = 0; this.me = { at: V(), was: V(), yaw: 0, vx: 0, vz: 0, w: 0, on: false }; this.all = player.hands.map(() => ({ was: V(), at: V(), on: false, busy: 0, lost: 0, v: 0, who: null, g0: 0, over: 0, top: 0, topT: 0, stop: 9, inG: null, inL: 0, shut: 0, by: null, byT: 0, rest: null, inn: V(), inW: null, inT: 0 })); }
  // how fast you're moving yourself, in your own room: stepping, and turning round
  self(dt) { const M = this.me, c = this.p.camera; _p.set(0, 0, -1).applyQuaternion(c.quaternion); const y = Math.atan2(_p.x, _p.z), k = Math.min(1, dt * 22); if (M.on && dt > 0 && dt < 0.2) { let w = y - M.yaw; if (w > Math.PI) w -= Math.PI * 2; else if (w < -Math.PI) w += Math.PI * 2; M.w += (w / dt - M.w) * k; M.vx += ((c.position.x - M.was.x) / dt - M.vx) * k; M.vz += ((c.position.z - M.was.z) / dt - M.vz) * k; } else M.w = M.vx = M.vz = 0; M.on = true; M.yaw = y; M.was.copy(c.position); }
  // the grip's gone down: is this a punch on its way to somebody? (then nobody's picked up, and it lands)
  swinging(h) { const S = this.all[this.p.hands.indexOf(h)]; if (!S || !S.on || !(S.v > 1.9)) return false; for (const c of this.o.everyone()) { if (!c.rag || (this.o.leave && this.o.leave(c))) continue; const r = c.rag.parts.pelvis.body.position; if (Math.abs(r.x - h.pos.x) < 1.6 && Math.abs(r.z - h.pos.z) < 1.6 && nearest(c, h.pos).g < 0.34) return true; } return false; }
  update(dt, t) {
    this.t = t; this.self(dt); const M = this.me, p = this.p, rig = p.rig.matrixWorld, H = p.hands;
    for (let i = 0; i < H.length; i++) {
      const h = H[i], S = this.all[i], sw = swing(h, p.rig, t), full = h.held || h.heldPart || h.extra || h.remoteGrab || h.door || h.own;
      if (full) S.busy = t + 0.3;      // (letting go of something: that hand's still busy for a moment)
      if (!h.tracked || full || (h.aim && h.aim.k === 'door' && h.aim.near)) { S.on = false; S.by = S.rest = S.inW = null; S.v = S.top = 0; continue; }
      const L = h.isHand && h.hand ? h.hand.joints['middle-finger-metacarpal'] || h.hand.joints.wrist : h.grip; S.at.copy(L.position); if (!S.on) { S.on = true; S.v = 0; S.was.copy(S.at); S.who = null; continue; }
      // what your hand's doing that you're not: your steps and your turning round taken off (only so far off, for somebody who throws all of themselves into it)
      // (over the last three pictures, as well as swing.js's five: a jab's over in a tenth of a second. Never only the last one: they don't come evenly)
      const rx = S.at.x - p.camera.position.x, rz = S.at.z - p.camera.position.z, l = sw.p.length, a = sw.p[(sw.i + l - 1) % l], b = sw.p[(sw.i + l - 4) % l], d3 = sw.t[(sw.i + l - 1) % l] - sw.t[(sw.i + l - 4) % l], ok = d3 > 0.005 && d3 < 0.3;
      if (S.at.distanceToSquared(S.was) > 0.09) S.lost = S.busy = t + 0.14;      // (gone and come back somewhere else in one picture: the headset lost sight of it for a moment. Not a swing)
      if (ok) _hv.subVectors(a, b).multiplyScalar(1 / d3); else _hv.set(0, 0, 0); const all = Math.max(sw.speed, Math.min(_hv.length(), sw.speed * 1.5)); _hv.x -= M.vx + M.w * rz; _hv.z -= M.vz - M.w * rx; const own = _hv.length(), v = Math.max(Math.min(all, own * 1.15), all - 1.1); S.v = v;
      if (S.lost > t) S.top = 0; else if (v > S.top || t - S.topT > 0.25) { S.top = v; S.topT = t; } S.shut = h.sq || h.sel ? S.shut + dt : 0;      // (top: the quickest it's been in the last quarter of a second)
      // (slowing down like that, how much further before it's stopped? From the last two pictures' worth against the two before)
      const i0 = (sw.i + l - 1) % l, i1 = (sw.i + l - 3) % l, i2 = (sw.i + l - 5) % l, d1 = sw.t[i0] - sw.t[i1], d2 = sw.t[i1] - sw.t[i2]; S.stop = 9; if (d1 > 0.005 && d2 > 0.005 && d1 + d2 < 0.3) { const v1 = sw.p[i0].distanceTo(sw.p[i1]) / d1, off = (sw.p[i1].distanceTo(sw.p[i2]) / d2 - v1) * 2 / (d1 + d2); if (off > 0.5) { const w = Math.max(0, v1 - off * d1 / 2); S.stop = w * w / (2 * off); } }
      if (v > 0.6 || S.who || t - S.byT < 0.5) this.path(h, S, v, sw, rig, t); S.was.copy(S.at);
    }
  }
  path(h, S, v, sw, rig, t) {
    const p = this.p, k = Math.max(0.3, p.scale || 1), n = Math.min(8, Math.max(1, Math.ceil(S.at.distanceTo(S.was) / 0.035))); _a.copy(S.was).applyMatrix4(rig); _d.copy(S.at).applyMatrix4(rig).sub(_a); const len = _d.length() || 1e-6; _d.divideScalar(len);
    if (S.who) { const g = S.who.rag ? nearest(S.who, _p.copy(_a).addScaledVector(_d, len), k).g : 9; if (g > FAR + 0.03 || t > S.over || (g > S.g0 + 0.09 && t > S.over - 0.35)) { if (g < 0.15) S.rest = S.who; S.who = null; } }      // (come away again: it's a new swing)
    // (your elbow: back towards your shoulder from your hand, whichever way you're holding the controller)
    p.rig.localToWorld(_sh.copy(p.camera.position).setY(p.camera.position.y - 0.42));
    // (coming back towards you, and not flung: that's your hand on its way home, whoever's arm it brushes)
    let who = null, part = null, bg = 9, thru = false; if (v < 3 && _p.subVectors(_sh, _a).normalize().dot(_d) > 0.55) { S.inW = S.inG = null; return; }
    for (const c of this.o.everyone()) { if (c === S.who || !c.rag) continue; const r = c.rag.parts.pelvis.body.position; if (Math.abs(r.x - _a.x) > 1.6 || Math.abs(r.z - _a.z) > 1.6 || Math.abs(r.y - _a.y) > 1.7) continue; if (this.o.leave && this.o.leave(c, h, v)) continue;
      const g0 = nearest(c, _a, k).g; let g = 9, q = null; for (let j = 1; j <= n; j++) { nearest(c, _p.copy(_a).addScaledVector(_d, len * j / n), k); if (near.g < g) { g = near.g; q = near.p; } }
      const to = (g0 - g) / len; if (Math.min(g, g0) < 0.34) { S.by = c; S.byT = t; }      // (to: how straight it's coming at them: 1 right at them, 0 along beside them)
      if (S.rest === c ? g < 0.12 && v < 3.4 : g < 0.05 && v < 0.3) { S.rest = c; S.inW = null; continue; } else if (S.rest === c) S.rest = null;
      // (however slowly: it's gone in one side of them and it's a good hand's width further on, so it went right through)
      if (g > 0.05) { if (S.inW === c) S.inW = null; if (S.inG === c && g > 0.08) S.inG = null; } else if (g0 > 0.05) { if (S.inW !== c) { S.inW = c; S.inT = t; S.inn.copy(S.at); } } else if (t - S.inT > 0.45) { if (S.inW === c) S.inW = null; } else if (S.inW === c && v > 0.6 && !thru && S.inn.distanceTo(S.at) > 0.15) { thru = true; bg = -1; who = c; part = q; }
      if (thru || to < 0.12) continue; if (S.shut < 0.03 && S.top < HELD && _d.y < 0.5 && _a.y < c.rag.parts.chest.body.position.y - 0.1 * k) continue;      // (an open hand, lower than their chest and not that quick: it's being held out to shake, or to give them something. Only right through them's a hit)
      if (g > 0.09 && to > 0.3) { _p.lerp(_sh, Math.min(0.45, 0.17 * k / (_p.distanceTo(_sh) || 1))); nearest(c, _p, k); if (near.g + 0.05 < g) { g = near.g + 0.05; q = near.p; } }      // (your forearm)
      const quick = g <= 0.05 ? S.top >= TOP : g <= 0.16 && S.top >= NEAR; if (v < need(g) * (quick ? 0.55 : 1)) continue;
      if (g <= 0.05) { if (S.inG !== c) { S.inG = c; S.inL = 0; } S.inL += len; if (!(quick || v > 2.4) && (S.inL < LATE || S.stop < IN * (S.shut > 0.12 ? 0.6 : 1) + g)) continue; }      // (it's there: and, if it's a slow one, it has been for a couple of pictures)
      else if (to > 0.5 && v < 3.2 && S.stop > g + 0.02) continue;      // (not yet, but it's on its way in: see where it's stopping when it gets there)
      else if ((g > 0.14 && to < 0.45) || v < 1.7 || (v < S.top * 0.76 && !quick) || (v < 2.4 && !quick && S.stop < 0.3)) continue;      // (going by, or pulled just short of them)
      if (g < bg) { bg = g; who = c; part = q; this.w1 = [thru ? 'thru' : quick ? 'quick' : g <= 0.05 ? 'in' : 'by', +g0.toFixed(3), +to.toFixed(2), +S.inL.toFixed(3)]; } }
    if (!who || (S.busy > t && (v < 2.6 || S.lost > t)) || (v < HUG && this.all.some(q => q !== S && q.on && q.by === who && t - q.byT < 0.25 && q.v > 0.35))) return;
    this.why = [thru ? 'thru' : this.w1[0], ...(thru ? [] : this.w1.slice(1)), 'g' + bg.toFixed(3), 'v' + v.toFixed(2), 'top' + S.top.toFixed(2), 'stop' + S.stop.toFixed(2), 'shut' + S.shut.toFixed(2), 'thru' + S.inn.distanceTo(S.at).toFixed(2), 't' + (t - (globalThis.__T0 || 0)).toFixed(2)]; S.inW = S.inG = null; p.rig.localToWorld(_p.copy(S.at)); const u = Math.max(1.55, sw.speed); _hv.copy(sw.speed > 0.5 ? sw.vel : _d).setLength(u);
    if (this.o.hit(who, part, h.pos, _hv, u, h)) { S.who = who; S.g0 = bg; S.over = t + 0.55; }
  }
}
