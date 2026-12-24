// SITTING DOWN PROPERLY: hips on the seat (at that seat's own height), sat back in it, thighs along the seat and the
// lower legs down to the floor in front (or dangling, for a kid), facing the way the seat faces, the forearms on the
// table if there's one in front at the right height (hands in the lap if not). Every level lists its seats in
// room.seats ({ x, z, yaw, h }: h is the seat's top above the floor there); anywhere not listed gets an ordinary chair.
// Sitting down and getting up are eased (the whole body, not just the hips dropping), and so is every change of pose
// while someone's stood or sat about (smoothPose), so nothing ever snaps from one pose to the next.
import * as THREE from 'three';
import { nearBlockers } from './perf.js';
import { FLOOR } from './ragdoll.js';      // (how far over the floor their feet are put)

export const SEAT_H = 0.475;          // an ordinary chair (the pub's are 0.48, the restaurant's 0.475-0.515, a sofa cushion 0.465)
const _v = new THREE.Vector3(), _q = new THREE.Quaternion();

// WHERE THE SOFAS, ARMCHAIRS AND BEDS REALLY STOP, measured off what's there (a ray down onto each and one along at its front): [x, z, how high its top is, how far in front
// of the seat its front edge is]. Everybody's knees go that far forward, so their shins come down in front of it and not through it. (The garden swing says its own: edge)
const LIPS = [[9.71, 4.71, 0.505, 0.24], [10.15, 4.71, 0.505, 0.24], [10.6, 4.71, 0.505, 0.24], [11.06, 4.1, 0.505, 0.24], [4.83, -2.5, 0.545, 0.245], [4.83, -1.86, 0.545, 0.245], [4.83, -1.22, 0.545, 0.245], [6.27, 1.93, 0.545, 0.245], [6.88, 1.93, 0.545, 0.245], [7.48, 1.93, 0.545, 0.245],
  [-1.28, -4.62, 0.52, 0.24], [-1.28, -3.96, 0.52, 0.24], [-1.28, -3.3, 0.52, 0.24], [-2.51, -1.47, 0.52, 0.24], [-3.14, -1.47, 0.52, 0.24], [-3.76, -1.47, 0.52, 0.24], [-4.6, -2.3, 0.54, 0.262], [2.81, -9.46, 0.585, 0.26], [2.81, -8.69, 0.585, 0.26], [2.69, -4.69, 0.615, 0.297], [3.47, -4.69, 0.615, 0.297]];
export function fitSeats(room) { for (const s of room.seats || []) { if (s.edge || s.lip) continue; const l = LIPS.find(l => Math.abs(l[0] - s.x) < 0.06 && Math.abs(l[1] - s.z) < 0.06 && Math.abs(l[2] - s.h) < 0.06); if (l) { s.h = l[2]; s.lip = l[3]; } } }

// the seat at (x, z): its height and what's in front of it (a table's top, if there is one within reach)
export function seatInfo(room, x, z, yaw) {
  let best = null, bd = 0.42;
  for (const s of room.seats || []) { const d = Math.abs(s.x - x) + Math.abs(s.z - z); if (d < bd) { bd = d; best = s; } }
  const h = best ? best.h : SEAT_H;
  // a table in front: a blocker between ~0.6 and 0.9 high, 0.3-0.75m ahead of the hips
  let table = 0;
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  for (const d of [0.35, 0.5, 0.65]) { const px = x + fx * d, pz = z + fz * d;
    for (const b of nearBlockers(room, px, pz)) if (b.y1 > 0.6 && b.y1 < 0.92 && px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1 && Math.abs(b.x1 - b.x0) < 4 && Math.abs(b.z1 - b.z0) < 4) { table = Math.max(table, b.y1); }
    if (table) break; }
  // how far in front of the hips the seat's front edge is (the seat's own furniture, from the level's blockers): the knees
  // go past it, so the lower legs hang down in front of the seat instead of inside it
  let front = 0;
  if (best) for (let d = 0.02; d < 0.8; d += 0.02) { const px = x + fx * d, pz = z + fz * d; let inside = false;
    for (const b of nearBlockers(room, px, pz)) if (px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1 && (b.y1 == null || (b.y1 > h - 0.2 && b.y1 < h + 0.9))) { inside = true; break; }
    if (!inside) { front = d; break; } }
  return { h, table, seat: best, front: best && (best.edge || best.lip) || front, edge: best && best.edge || 0, lip: best && best.lip || 0 };
}

// EACH PERSON'S OWN SHAPE, SAT: how far their bottom, and the underside of their thigh 6, 10, 14, 18, 22 and 26 cm along it, are below the hip joint (metres), measured once off
// each model's own skin sat down (tools/seatshape.mjs writes this line). A dress counts as what's in it: the cloth itself lies on the seat (seatCloth). Anyone not here: by their height
/*<shapes>*/const SHAPE = { tommy: [0.137, 0.135, 0.121, 0.093, 0.089, 0.085, 0.082], charli: [0.126, 0.124, 0.115, 0.1, 0.092, 0.085, 0.08], karen: [0.126, 0.124, 0.112, 0.098, 0.088, 0.08, 0.075], paul: [0.137, 0.13, 0.127, 0.121, 0.1, 0.095, 0.09], lisa: [0.135, 0.132, 0.122, 0.11, 0.1, 0.095, 0.09], michael: [0.16, 0.158, 0.15, 0.141, 0.118, 0.113, 0.105], sophie: [0.13, 0.128, 0.115, 0.106, 0.1, 0.088, 0.08], jimmy: [0.143, 0.137, 0.116, 0.109, 0.09, 0.09, 0.085], joan: [0.13, 0.128, 0.115, 0.105, 0.095, 0.088, 0.08] };/*</shapes>*/
const PLAIN = [0.135, 0.132, 0.12, 0.105, 0.095, 0.09, 0.085];
const shapeOf = (c) => SHAPE[c.id] || (c._shape || (c._shape = PLAIN.map(v => v * (0.5 * c.rag.height / 1.68 + 0.5 * (c.rag.parts.uLegL.def.t || 0.078) / 0.078))));

// HOW SOMEBODY SITS ON THIS SEAT, worked out once when they sit down (and kept till they sit on another): their bottom and the backs of their thighs resting on it (a little way into it, further
// into a sofa or a bed), their knees out past its front and their feet on the floor. On a high seat that means the thighs sloping down, sitting further forward, or their heels coming up; whichever
// of those bends them out of an ordinary seat least. It tries them all and keeps the best. (Feet used to hang well clear of the floor off anything over an ordinary chair's height)
function howToSit(c, info, W) {
  const r = c.rag, P = r.parts, ul = P.uLegL.def, ll = P.lLegL.def, k = r.height / 1.68, L = ul.a.distanceTo(ul.b), shin = ll.a.distanceTo(ll.b), S = shapeOf(c), H = info.h, F = info.front || 0.22;
  const soft = info.lip ? 0.045 : info.edge ? 0.03 : 0.02, lipSoft = info.lip ? 0.035 : 0.015, K = shin + ll.b.y, past = (info.edge ? 0.07 : info.lip ? 0.055 : 0.045) * k, base = (info.table ? -0.045 : -0.1) * k;
  const thick = (d) => { const i = Math.min(4.999, Math.max(0, d / 0.04 - 1.5)), j = Math.floor(i); return S[1 + j] + (S[2 + j] - S[1 + j]) * (i - j); };
  let best = Infinity;
  for (let a = 0.05; a < 0.66; a += 0.03) { const co = Math.cos(a), si = Math.sin(a), ta = si / co, want = Math.max(base, F + past - L * co);
    for (let z = want; z <= Math.max(want, F - 0.09) + 1e-6; z += 0.015) {
      let hip = H + S[0] - soft; for (let d = 0.06; d < F - z && d < L * co; d += 0.03) hip = Math.max(hip, H + thick(d / co) / co + d * ta - soft - lipSoft);
      const gap = hip - L * si - K, up = Math.min(0.045 * k, Math.max(0, gap)), over = Math.max(0, gap - 0.045 * k), dan = over * over / (over * over + 0.0016);
      const slid = (z - Math.max(base, F + past - L * 0.98)) / 0.09, cost = 0.6 * (a / 0.35) ** 2 + (Math.max(0, a - 0.45) / 0.1) ** 2 + slid * slid + 0.7 * (up / 0.03) ** 2 + 5 * dan + (hip - H - S[0] + soft) * 12;
      if (cost < best) { best = cost; W.a = a; W.z = z; W.hip = hip; W.gap = gap; } } }
  W.r = r; W.h = H; W.front = info.front; W.table = info.table; W.lip = info.lip; W.edge = info.edge; W.soft = soft; W.F = F; W.L = L; W.shin = shin; W.K = K; W.k = k; W.base = base; W.on = true; return W;
}

// the legs (and hips) for sitting on a seat: returns the bob (hip height) and how far back the hips sit
export function sitLegs(c, info, t) {
  const r = c.rag, P = r.parts, ul = P.uLegL.def, kid = c.rp && c.rp.kind === 'kid', W0 = c._sit || (c._sit = {});
  const W = W0.r === r && W0.h === info.h && W0.front === info.front && W0.table === info.table && W0.lip === info.lip && W0.edge === info.edge ? W0 : howToSit(c, info, W0), si = Math.sin(W.a), co = Math.cos(W.a), out = 0.07;
  r.aim('uLegL', out, -si, co); r.aim('uLegR', -out, -si, co);
  // the shins: straight down, or sloping forward by as much as knees higher than that need for the feet to be flat on the floor. Off a high stool the feet hang (a kid's swinging)
  let sy = -1, sz = 0.06; if (W.gap < 0) { sy = -(W.shin + W.gap) / W.shin; sz = Math.sqrt(Math.max(0, 1 - sy * sy)); } else if (W.gap > 0.045 * W.k) sz = 0.12 + (kid ? Math.sin(t * 3.1 + (c.idPhase || 0)) * 0.22 : 0);
  r.aim('lLegL', 0.02, sy, sz); r.aim('lLegR', -0.02, sy, sz * (kid ? 0.9 : 1));
  r.pose.pelvis.identity(); W.on = true;
  // (what their clothes lie on, and hang down in front of: seatCloth)
  const T = r.seatOn || (r.seatOn = { top: 0, front: 0, on: 0 }); T.top = W.h - Math.min(0.012, W.soft); T.front = W.F + 0.012; T.on = 2;
  return { bob: W.hip - ul.a.y - FLOOR.up, back: W.z - (P.pelvis.def.center.z || 0) - 0 * (ul.a.z || 0) };
}
// THE FEET OF SOMEBODY SAT DOWN: flat on the floor whichever way the shin leans; heels up if they only just reach; hanging a little toes-down if they don't. Turned at the ankle, eased (gait.js relax)
const _f1 = new THREE.Quaternion(), _f2 = new THREE.Quaternion(), _fx = new THREE.Vector3(1, 0, 0);
export function seatFeet(c) {
  const r = c.rag, W = c._sit; if (!r.footPose || !W || !W.r) return; const tip = W.gap <= 0.001 ? 0 : W.gap <= 0.05 * W.k ? Math.asin(Math.min(0.5, W.gap / (0.15 * W.k))) : 0.32;
  for (let i = 0; i < 2; i++) { const n = i ? 'lLegR' : 'lLegL', fp = r.footPose[n]; if (!fp) continue; _f1.copy(r.pose[n]).invert().multiply(_f2.setFromAxisAngle(_fx, tip)); const a = 2 * Math.acos(Math.min(1, Math.abs(_f1.w))); if (a > 0.85) _f1.slerp(_f2.identity(), 1 - 0.85 / a); fp.q.slerp(_f1, 0.2); }
}
// A SKIRT OR A DRESS LIES ON THE SEAT and hangs down over the front of it, never down through it: whichever of these n points (x, y, z, ...) are inside what they're sat on go up onto it or out in front of
// it, whichever's nearer. (Where the skirt should be: it swings and settles from there as it always does: rig.js hemStep)
export function seatCloth(r, A, n) {
  const T = r.seatOn, top = r.rootFloor() + T.top, s = Math.sin(r.yaw), co = Math.cos(r.yaw), x0 = r.root.x, z0 = r.root.z;
  for (let o = 0; o < n * 3; o += 3) { const up = top - A[o + 1]; if (up <= 0) continue; const dx = A[o] - x0, dz = A[o + 2] - z0, f = T.front - (dx * s + dz * co); if (f <= 0 || f > 0.75 || Math.abs(dx * co - dz * s) > 0.34) continue;
    if (up <= f) A[o + 1] = top; else { A[o] += s * f; A[o + 2] += co * f; } }
}

// the arms at rest: forearms on the table (when it's at a height they can reach), else hands in the lap
export function seatArms(c, info, hipY) {
  const r = c.rag, P = r.parts, ua = P.uArmL.def, la = P.lArmL.def, ul = P.uLegL.def;
  const upLen = ua.a.distanceTo(ua.b), shoulderY = hipY + (ua.a.y - ul.a.y);
  const drop = shoulderY - (info.table + 0.05);
  if (info.table && drop > 0.08 && drop < upLen * 0.95) {
    const y = -drop / upLen, zz = Math.sqrt(Math.max(0.01, 1 - y * y - 0.04));
    r.aim('uArmL', 0.2, y, zz); r.aim('lArmL', -0.28, 0.02, 1);
    r.aim('uArmR', -0.2, y, zz); r.aim('lArmR', 0.28, 0.02, 1);
    return 'table';
  }
  r.aim('uArmL', 0.16, -1, 0.28); r.aim('lArmL', -0.12, -0.42, 1);
  r.aim('uArmR', -0.16, -1, 0.28); r.aim('lArmR', 0.12, -0.42, 1);
  return 'lap';
}

// every change of pose eased (stood or sat about; and the first moments of a walk out of a seat): each part turns
// toward where the animation wants it, quickly normally, slowly while sitting down or getting up
const PARTS = ['pelvis', 'chest', 'uArmL', 'lArmL', 'uArmR', 'lArmR', 'uLegL', 'lLegL', 'uLegR', 'lLegR'];
export function smoothPose(c, dt, rate) {
  const r = c.rag, S = c._smooth || (c._smooth = { q: {}, bob: r.bob, shift: r.shiftZ || 0 });
  const k = 1 - Math.exp(-dt * rate);
  for (const n of PARTS) { const p = r.pose[n]; if (!p) continue; const q = S.q[n]; if (!q) { S.q[n] = p.clone(); continue; }
    // (legs on planted feet (gait.js) aren't eased once they've caught up: eased, a stepping foot slid over the floor)
    if (c.gait && c.gait.owns(n) && q.angleTo(p) < 0.15) { q.copy(p); continue; }
    q.slerp(p, k); p.copy(q); }
  S.bob += (r.bob - S.bob) * k; r.bob = S.bob;
  S.shift += ((r.shiftZ || 0) - S.shift) * k; r.shiftZ = S.shift;
}
export function resetSmooth(c) { c._smooth = null; }
