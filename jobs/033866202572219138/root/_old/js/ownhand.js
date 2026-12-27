// YOUR OWN HANDS, HOLDING THINGS: the hand on the controller (hands.js), that can also bring its thumb round to the far side of what's in it, and turn to suit it (palm up under
// a tray, on its side round a scoop). What's asked for comes with the way of holding (hold.js: pose.opp, pose.seat), afresh each picture: not asked, it all goes back by itself
import * as THREE from 'three';
import { ControllerHand } from './hands.js';

// the fist its fingers make, in the hand's own space as it's drawn (measured from its bones, tilt and all): the line down the middle of it, from the thumb's
// side to the little finger's, and the way the knuckles face. (The right hand's: the left's is its mirror. hold.js puts things along it)
export const FISTLINE = [-0.10497, -0.84778, 0.51986], KNUCKLES = [0.00001, -0.52275, -0.85248];
const THUMB = ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'];
const NOUGHT = new THREE.Vector3(), STILL = new THREE.Quaternion(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();

export class OwnHand extends ControllerHand {
  constructor(side) { super(side); this.opp = [0, 0]; this.oppTo = null; this.oppK = 0.35; this.seat = new THREE.Group(); this.root.add(this.seat); this.seated = false; this.seatTo = null; }      // (the seat: what turns the whole hand)
  async load(...a) { await super.load(...a); this.seat.add(this.model);
    const m = this.side === 'left' ? -1 : 1, w = this.bones.wrist.parent; this.root.updateMatrixWorld(true); _m.copy(w.matrixWorld).invert().multiply(this.root.matrixWorld); this.thumbA = new THREE.Vector3(...FISTLINE).setX(FISTLINE[0] * m).transformDirection(_m); this.thumbF = new THREE.Vector3(...KNUCKLES).transformDirection(_m); }
  ask(pose) { this.oppTo = (pose && pose.opp) || null; this.seatTo = (pose && pose.seat && pose.seat[this.side]) || null; }
  update() { super.update(); if (!this.bones) return;
    const T = this.seatTo; this.seatTo = null; if (T || this.seated) { const P = this.seat.position, R = this.seat.quaternion; if (T) { P.lerp(T.p, this.oppK); R.slerp(T.q, this.oppK); this.seated = true; } else { P.lerp(NOUGHT, this.oppK); R.slerp(STILL, this.oppK); if (P.lengthSq() < 1e-8 && Math.abs(R.w) > 0.99999) { P.set(0, 0, 0); R.identity(); this.seated = false; } } }
    // the thumb, swung across from its root: how far round the fist's line, and how far down towards the fingers, in radians. (Curling alone leaves it lying along the top of the fist)
    const O = this.oppTo, o = this.opp; for (let i = 0; i < 2; i++) o[i] += ((O ? O[i] : 0) - o[i]) * this.oppK; this.oppTo = null; if (!this.thumbA || (Math.abs(o[0]) < 0.001 && Math.abs(o[1]) < 0.001)) return;
    const s = this.side === 'left' ? -1 : 1, C = this.rest[THUMB[0]].p; _q.setFromAxisAngle(this.thumbA, o[0] * s).multiply(_q2.setFromAxisAngle(this.thumbF, o[1] * s)); for (const n of THUMB) { const b = this.bones[n]; b.position.sub(C).applyQuaternion(_q).add(C); b.quaternion.premultiply(_q); }
  }
  fromGamepad(gp, holding) { if (gp && holding && typeof holding === 'object') this.ask(holding); super.fromGamepad(gp, holding); }
}
