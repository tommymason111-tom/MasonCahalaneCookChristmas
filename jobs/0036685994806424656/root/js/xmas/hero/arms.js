// YOUR ARMS ON A SCREEN (a phone, a computer), while there's a suit on: a clenched fist straight out in front as you fly, both when you're flat out, a punch, palms out for a beam, hands up to the sky. (In a headset they're your own.)
// player.js puts the hand where it rests and then asks here (player.flatArms): this eases it from there to where it's wanted, and back.
//   A = new Arms(H)   A.on()   A.off()   A.want(left, right) every picture: 'fist' | 'palm' | 'sky' | 'rope' | null (nothing special)   A.jab(i) a punch (one after another, left and right), or a throw with hand i   A.palm(i, out) where that hand is
import * as THREE from 'three';
import { POSES } from '../grips.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TILT = 1.3, SHUT = POSES.fist, OPEN = { thumb: 0.05, index: 0.02, middle: 0.02, ring: 0.04, pinky: 0.06 };
// the hand model sits in its grip with the arm coming off this way, the wrist here (hands.js applyMount): so a hand can be put with its arm along any line and its back to anything
const ARM = V(0, Math.cos(TILT), Math.sin(TILT)), WRIST = [-1, 1].map(s => V(0.03 * s, 0.07, 0.035).applyAxisAngle(V(1, 0, 0), TILT)), S = [-1, 1].map(s => { const x = V(s, 0, 0), m = new THREE.Matrix4().makeBasis(x, ARM, V().crossVectors(x, ARM)); return new THREE.Quaternion().setFromRotationMatrix(m).invert(); });
// how a controller's held when your arm runs back along `arm` from your hand and its back faces `back` (i: 0 left, 1 right)
export function held(i, arm, back, out) { _b.copy(back).addScaledVector(arm, -back.dot(arm)).normalize(); _c.crossVectors(_b, arm); return out.setFromRotationMatrix(_m.makeBasis(_b, arm, _c)).multiply(S[i]); }
const _a = V(), _b = V(), _c = V(), _p = V(), _e = new THREE.Quaternion(), Z = V(0, 0, 1), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), sm = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, clamp1 = (x) => Math.min(0.35, Math.max(-0.35, x));
// where the wrist goes, which way the arm runs from it, and which way the back of the hand faces, as you see it (x: out to that side)
const HOW = {
  fist: { at: V(0.085, -0.10, -0.46), arm: V(0.17, -0.40, 0.90), back: V(0.25, 1, 0.1), curl: SHUT },
  both: { at: V(0.105, -0.10, -0.46), arm: V(0.22, -0.38, 0.90), back: V(0.30, 1, 0.1), curl: SHUT },
  palm: { at: V(0.13, -0.15, -0.40), arm: V(0.20, -0.80, 0.56), back: V(0, 0.55, 0.85), curl: OPEN },
  rope: { at: V(0.115, -0.06, -0.44), arm: V(0.16, -0.7, 0.8), back: V(0.96, 0.1, 0.28), curl: POSES.handle },      // (a rope held overhead: swinging)
  clap: { at: V(0.012, -0.10, -0.40), arm: V(0.42, -0.62, 0.66), back: V(1, 0.1, 0.1), curl: OPEN },
  sky: { at: V(0.13, -0.02, -0.42), arm: V(0.12, -0.96, 0.20), back: V(0.1, -0.3, -0.95), curl: OPEN },
};
export class Arms {
  constructor(H) { this.H = H; this.k = [0, 0]; this.w = [null, null]; this.last = ['fist', 'fist']; this.jabT = this.clapT = 9; this.arm = 1; this.jz = [[0, 0], [0, 0]]; this.t = 0; this.hoh = this.step = 0; this.put = [V(-0.2, -0.2, -0.42), V(0.2, -0.2, -0.42)]; this.fn = (g, dt) => this.pose(g, dt); }
  on() { this.H.g.player.flatArms = this.fn; }
  off() { const P = this.H.g.player; if (P.flatArms === this.fn) P.flatArms = null; P.flatShape = null; if (this.own && P.handPose === this.own) P.handPose = null; this.k[0] = this.k[1] = 0; this.w[0] = this.w[1] = null; if (P.flatGripL && !P.twoHands) P.flatGripL.visible = false; }
  want(l, r) { this.w[0] = l; this.w[1] = r; for (const i of [0, 1]) if (this.w[i]) this.last[i] = this.w[i]; }
  // (it's drawn back, thrown from the shoulder, and comes back in its own time: a spring, so another can be thrown from wherever the last one's got to)
  jab(i = this.jabT < 0.75 ? 1 - this.arm : 1) { const f = this.H.flow; this.arm = this.H.g.player.twoHands ? 1 : i; this.jabT = 0; if (f) f.jab = i ? 0.5 : -0.5; }
  clap() { this.clapT = 0; }
  // (in a headset: a fist's a fist, thumb and all, however the controller's held. Otherwise your thumb stuck up over it. Nobody else's hands are touched)
  shut() { const P = this.H.g.player, O = this.own || (this.own = { left: null, right: null }); let any = false; for (const h of this.H.hands) { const on = this.H.xr && h.here && h.grip && !h.full; O[h.side] = on ? SHUT : null; any = any || on; } if (any && !P.handPose) P.handPose = O; else if (!any && P.handPose === O) P.handPose = null; }
  // (this picture's, out in the world)
  palm(i, out) { return this.H.g.player.camera.localToWorld(out.copy(this.put[i])); }
  pose(g, dt) {
    const P = this.H.g.player, L = P.flatGripL, f = P.flatHolder, busy = !!(f && f.held) || !!P.twoHands || !!P.gripWorld || P.flatEatT >= 0; this.t += dt; this.jabT += dt; this.clapT += dt; const jab = this.jabT < 0.4, W = this.H.flow, n = dt > 0.012 ? 3 : 1, clap = this.clapT < 0.42, cam = P.camera;
    for (const i of [0, 1]) {
      const w = busy ? null : clap ? 'clap' : i === this.arm && jab ? 'fist' : this.w[i], hit = jab && i === this.arm, z = this.jz[i]; if (clap && !busy) this.last[i] = 'clap'; else if (hit) this.last[i] = 'fist'; this.k[i] = Math.min(1, Math.max(0, this.k[i] + (w ? dt / (hit ? 0.09 : 0.16) : -dt / 0.24)));
      { const g = !hit ? 0 : this.jabT < 0.045 ? 0.09 : this.jabT < 0.16 ? -0.25 : 0, h = dt / n; for (let q = 0; q < n; q++) { z[1] += ((g - z[0]) * 1150 - 36 * z[1]) * h; z[0] += z[1] * h; } } const k = sm(this.k[i]), s = i ? 1 : -1, G = i ? g : L, M = i ? P.flatHandModel : P.flatHandL; if (!G || (!i && P.twoHands)) continue; if (!i) L.visible = k > 0.01; if (i) P.flatShape = k > 0.2 ? HOW[this.last[1]].curl : null; if (k <= 0.001) { if (i) this.put[1].copy(g.position); continue; }
      const id = this.last[i], q = HOW[id === 'fist' && this.w[0] === 'fist' && this.w[1] === 'fist' ? 'both' : id], half = 0.42 * Math.tan(cam.fov * Math.PI / 360), hx = half * cam.aspect; _p.copy(q.at); _p.x = Math.min(_p.x, hx * 0.46); if (cam.aspect < 1) _p.y = Math.max(_p.y, -half * 0.36); if (id === 'clap') _p.x += 0.2 * (1 - sm(Math.min(1, this.clapT / 0.15))) + 0.03 * sm((this.clapT - 0.2) / 0.2); _p.x *= s;
      _p.y += Math.sin(this.t * 2.1 + i) * 0.003; if (this.hoh) { const a = Math.sin(this.step + i * Math.PI); _p.y += this.hoh * 0.085 * a; _p.z -= this.hoh * 0.03 * a; _p.x *= 1 - 0.45 * this.hoh; }      // (hand over hand up a cord: tinsel.js)
      _p.z += z[0]; if (W) { _p.x += W.hx; _p.y += W.hy; _p.z += W.hz; } _p.x += z[0] * 0.22 * s;      // (left behind by a turn or a start, and it catches up: flow.js)
      _a.copy(q.arm); _a.x *= s; _a.normalize(); _b.copy(q.back); _b.x *= s; _b.addScaledVector(_a, -_b.dot(_a)).normalize(); _c.crossVectors(_b, _a); _q.setFromRotationMatrix(_m.makeBasis(_b, _a, _c)).multiply(S[i]); if (W) _q.premultiply(_e.setFromAxisAngle(Z, clamp1(-W.roll * 0.35) - W.hx * 1.6)); _p.sub(_c.copy(WRIST[i]).applyQuaternion(_q));
      // (the left one isn't there till it's wanted: it comes up from below)
      if (!i) { G.position.copy(_p); G.position.y -= (1 - k) * 0.3; G.quaternion.copy(_q); if (M && M.ready) { for (const n in M.curl) M.curl[n] += ((q.curl[n] ?? 0.3) - M.curl[n]) * (1 - Math.exp(-dt / 0.05)); M.update(); } } else { G.position.lerp(_p, k); G.quaternion.slerp(_q, k); } this.put[i].copy(G.position); } }
}
