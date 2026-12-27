// EVERYTHING THAT'S AFTER HIM, ASKED AS ONE (raid_powers.js asks; H.raid.sets is the list: the robots, foe.js; and whoever's joined them since, raid.js's R.join). Whichever's nearest answers.
//   A.near(p, r)   A.ray(o, d, far)   A.beam(key, o, d, far, dt, wide)   what foe.js says, from whichever set it was: { f, part, limb, point, dist }, or null
//   A.grip(P, F, palm, out)   where on a bit that's come off a hand would have hold of it: along the middle of an arm or a leg, the outside of anything rounder. How far that is from the palm
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _q = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp;
export class Sets {
  constructor(R) { this.L = R.sets; }
  near(p, r) { const L = this.L; let b = null, bd = 1e9; for (let i = 0; i < L.length; i++) { const h = L[i].near(p, r); if (h && h.f && h.dist < bd) { bd = h.dist; b = h; } } return b; }
  ray(o, d, far) { const L = this.L; let b = null, bd = far; for (let i = 0; i < L.length; i++) { const h = L[i].ray(o, d, bd); if (h && h.f && h.dist <= bd) { bd = h.dist; b = h; } } return b; }
  // (it stops at the nearest: whatever's stood behind that isn't touched)
  beam(key, o, d, far, dt, wide) { const L = this.L; if (L.length < 2) return L.length ? L[0].beam(key, o, d, far, dt, wide) : null; let at = -1, bd = far; for (let i = 0; i < L.length; i++) { const h = L[i].ray(o, d, bd, true); if (h && h.f && h.dist <= bd) { bd = h.dist; at = i; } }
    let r = null; for (let i = 0; i < L.length; i++) { const h = L[i].beam(key, o, d, i === at || at < 0 ? far : Math.max(0.05, bd - 0.02), dt, wide); if (i === at) r = h; } return r; }
  grip(P, F, palm, out) {
    if (F && F.grip) return F.grip(P, palm, out); const S = F && F.B && F.B.shape; let bd = 1e9; out.copy(P.pos); if (!S || !P.K || !P.slot) return out.distanceTo(palm);
    for (let i = 0; i < P.K.n; i++) { if (P.slot[i] < 0) continue; const b = S.hit(P.kind, i).box, w = [b[3] - b[0], b[4] - b[1], b[5] - b[2]], m = w[0] > w[1] ? (w[0] > w[2] ? 0 : 2) : w[1] > w[2] ? 1 : 2, long = w[m] > 1.45 * Math.max(w[(m + 1) % 3], w[(m + 2) % 3]); _a.subVectors(palm, P.P[i]).applyQuaternion(_q.copy(P.Q[i]).invert());
      for (let k = 0; k < 3; k++) { const lo = b[k], hi = b[k + 3], c = (lo + hi) / 2, h = (hi - lo) / 2; _b.setComponent(k, long && k !== m ? c : clamp(_a.getComponent(k), c - h * 0.82, c + h * 0.82)); } const d = _b.distanceTo(_a); if (d < bd) { bd = d; out.copy(_b).applyQuaternion(P.Q[i]).add(P.P[i]); } }
    return bd; }
}
