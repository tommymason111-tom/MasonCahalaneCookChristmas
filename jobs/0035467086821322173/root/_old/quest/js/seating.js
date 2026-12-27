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
const LIPS = [[9.71, 4.71, 0.505, 0.24], [10.15, 4.71, 0.505, 0.24], [10.6, 4.71, 0.505, 0.24], [11.06, 4.1, 0.505, 0.24], [4.83, -2.5, 0.55, 0.245], [4.83, -1.86, 0.55, 0.245], [4.83, -1.22, 0.55, 0.245], [6.27, 1.93, 0.55, 0.245], [6.88, 1.93, 0.55, 0.245], [7.48, 1.93, 0.55, 0.245],
  [-1.28, -4.62, 0.52, 0.24], [-1.28, -3.96, 0.52, 0.24], [-1.28, -3.3, 0.52, 0.24], [-2.51, -1.47, 0.52, 0.24], [-3.14, -1.47, 0.52, 0.24], [-3.76, -1.47, 0.52, 0.24], [-4.6, -2.3, 0.55, 0.262], [2.81, -9.46, 0.585, 0.26], [2.81, -8.69, 0.585, 0.26], [2.45, -5.35, 0.6, 0.25], [3.71, -5.35, 0.6, 0.25]];
// ... and the hard ones: the bistro chairs, the dining chairs, the folding one, the ottoman, the office chair (their tops, and where those stop: a chair at a table is pushed under it, so what's in front of it is no guide; and how far in front of the seat its table starts)
const CHAIRS = [[1.83, -6.31, 0.483, 0.175, 0.2], [2.83, -6.31, 0.484, 0.175, 0.2], [5.2, 1.77, 0.505, 0.215], [7.38, -3.21, 0.475, 0.195], [3.35, 1.9, 0.505, 0.215, 0.33], [1.74, 1.9, 0.505, 0.225, 0.33], [3.35, 1.3, 0.505, 0.215, 0.33], [1.74, 1.3, 0.505, 0.225, 0.33], [3.35, 0.7, 0.505, 0.215, 0.33], [1.74, 0.7, 0.505, 0.225, 0.33], [3.08, -4.17, 0.475, 0.225],
  [-7.18, -5.81, 0.496, 0.165, 0.34], [-7.27, -12.94, 0.515, 0.225, 0.34], [-5.51, -12.94, 0.515, 0.225, 0.34], [-7.27, -12.36, 0.515, 0.225, 0.34], [-5.51, -12.36, 0.515, 0.225, 0.34], [-7.27, -11.79, 0.515, 0.225, 0.34], [-5.51, -11.79, 0.515, 0.225, 0.34], [-7.27, -11.22, 0.515, 0.225, 0.34], [-5.51, -11.22, 0.515, 0.225, 0.34], [-6.39, -10.52, 0.515, 0.225, 0.36]];
const STOOL = [0.31, 0.17], RAIL = [0.28, 0.187];      // (the kitchen stools' rail, and the clubhouse's: how high its top is, how far in front of the middle)
export function fitSeats(room) { const at = (s, A) => A.find(l => Math.abs(l[0] - s.x) < 0.06 && Math.abs(l[1] - s.z) < 0.06 && Math.abs(l[2] - s.h) < 0.06);
  for (const s of room.seats || []) { if (s.edge || s.lip || s.front) continue; const l = at(s, LIPS), c = l ? null : at(s, CHAIRS); if (l) { s.h = l[2]; s.lip = l[3]; } else if (c) { s.h = c[2]; s.front = c[3]; s.desk = c[4]; } else if (s.h === 0.765) { s.front = 0.2; s.rung = STOOL; } } }

// the seat at (x, z): its height and what's in front of it (a table's top, if there is one within reach)
export function seatInfo(room, x, z, yaw) {
  let best = null, bd = 0.42;
  for (const s of room.seats || []) { const d = Math.abs(s.x - x) + Math.abs(s.z - z); if (d < bd) { bd = d; best = s; } }
  const h = best ? best.h : SEAT_H;
  // a table in front: a blocker between ~0.6 and 0.9 high, 0.3-0.75m ahead of the hips
  const lift = best && FLOOR.at ? Math.min(0.05, Math.max(0, FLOOR.at(x, z) - (room.floorAt ? room.floorAt(x, z) || 0 : 0))) : 0;      // (what they stand on is the carpet you see, which is a bit over the floor the seats are measured from: without this everybody sat that much too high)
  let table = 0, desk = best && best.desk || 0;
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const topAt = (d) => { const px = x + fx * d, pz = z + fz * d; let y = 0; for (const b of nearBlockers(room, px, pz)) if (b.y1 > 0.6 && b.y1 < 0.92 && px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1 && Math.abs(b.x1 - b.x0) < 4 && Math.abs(b.z1 - b.z0) < 4) y = Math.max(y, b.y1); return y; };
  for (const d of [0.35, 0.5, 0.65]) { table = topAt(d); if (table) { if (!desk) for (desk = d; desk > 0.12 && topAt(desk - 0.02); desk -= 0.02); break; } }
  // how far in front of the hips the seat's front edge is (the seat's own furniture, from the level's blockers): the knees
  // go past it, so the lower legs hang down in front of the seat instead of inside it
  let front = 0;
  if (best) for (let d = 0.02; d < 0.8; d += 0.02) { const px = x + fx * d, pz = z + fz * d; let inside = false;
    for (const b of nearBlockers(room, px, pz)) if (px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1 && (b.y1 == null || (b.y1 > h - 0.2 && b.y1 < h + 0.9))) { inside = true; break; }
    if (!inside) { front = d; break; } }
  return { h, table, desk, lift, seat: best, front: best && (best.edge || best.lip || best.front) || front, edge: best && best.edge || 0, lip: best && best.lip || 0, rung: best && best.rung || null };
}

// EACH PERSON'S OWN SHAPE, SAT: how far their bottom, and the underside of their thigh 6, 10, 14, 18, 22 and 26 cm along it, are below the hip joint (metres), measured once off
// each model's own skin sat down (not guessed: their joints say nothing about how deep they are). And how far their front comes ahead of the hip joint at a table's height (they're never slid into the table), and how much nearer the floor their toes get for each radian their foot's pitched down (heels hardly at all). A dress counts as what's in it: the cloth itself lies on the seat (seatCloth). Anyone not here: by their height
const SHAPE = { tommy: [0.137, 0.135, 0.121, 0.093, 0.089, 0.085, 0.082, 0.16, 0.127], charli: [0.126, 0.124, 0.115, 0.1, 0.092, 0.085, 0.08, 0.145, 0.11], karen: [0.126, 0.124, 0.112, 0.098, 0.088, 0.08, 0.075, 0.155, 0.095], paul: [0.137, 0.13, 0.127, 0.121, 0.1, 0.095, 0.09, 0.185, 0.123], lisa: [0.135, 0.132, 0.122, 0.11, 0.1, 0.095, 0.09, 0.18, 0.15], michael: [0.16, 0.158, 0.15, 0.141, 0.118, 0.113, 0.105, 0.21, 0.125], sophie: [0.13, 0.128, 0.115, 0.106, 0.1, 0.088, 0.08, 0.125, 0.055], jimmy: [0.143, 0.137, 0.116, 0.109, 0.09, 0.09, 0.085, 0.17, 0.11], joan: [0.13, 0.128, 0.115, 0.105, 0.095, 0.088, 0.08, 0.17, 0.075] };
const PLAIN = [0.103, 0.1, 0.088, 0.073, 0.063, 0.058, 0.053];      // (the neighbours: slighter under the hip than the family's scans, measured the same way sat at the clubhouse)
const shapeOf = (c) => SHAPE[c.id] || (c._shape || (c._shape = PLAIN.map(v => v * (0.5 * c.rag.height / 1.68 + 0.5 * (c.rag.parts.uLegL.def.t || 0.078) / 0.078))));

// HOW SOMEBODY SITS ON THIS SEAT, worked out once when they sit down (and kept till they sit on another): their bottom and the backs of their thighs resting on it (a little way into it, further
// into a sofa or a bed), their knees out past its front and their feet on the floor. On a high seat that means the thighs sloping down, sitting further forward, or their heels coming up; whichever
// of those bends them out of an ordinary seat least. It tries them all and keeps the best. (Feet used to hang well clear of the floor off anything over an ordinary chair's height)
const TIP = 0.04;      // (radians toes down that nobody'd notice)
function howToSit(c, info, W) {
  const r = c.rag, P = r.parts, ul = P.uLegL.def, ll = P.lLegL.def, k = r.height / 1.68, L = ul.a.distanceTo(ul.b), shin = ll.a.distanceTo(ll.b), S = shapeOf(c), H = info.h, F = info.front || 0.22, G = info.rung || (H > 0.7 ? RAIL : null), sole = ll.b.y;      // (G: a bar stool's rail. The neighbours' seats don't say, and it's always about there)
  const bed = info.lip && H > 0.57, ball = S[8] || 0.105 * k, heel = bed ? 0.38 : 0.28, soft = info.lip ? 0.042 : info.edge ? 0.027 : G ? 0.017 : 0.022, lipSoft = info.lip ? (bed ? 0.068 : 0.053) : 0.035, K = shin + sole + (info.lift || 0) + FLOOR.up, past = (info.edge || info.lip ? 0.07 : 0.06) * k, base = (info.table ? -0.045 : -0.1) * k;
  // (as far forward as they'll go: still properly on it, not perched on its edge, and not into the table)
  const most = Math.min(F - 0.09, info.desk ? info.desk - (S[7] || 0.17 * k) - 0.01 : 1);
  Object.assign(W, { r, k, L, S, h: H, front: info.front, table: info.table, desk: info.desk, lift: info.lift || 0, lip: info.lip, edge: info.edge, rung: info.rung, F, soft, sy: -1, sz: 0.06, tip: 0, dangle: false, fy: null });
  // (a car's seat: down near the floor, their feet out in front of them: dream/riders.js says where all that goes)
  if (!info.front && !info.seat && H < 0.43) { W.a = 0.05; W.z = -0.1 * k; W.hip = H + (ul.t || 0.078 * k) * 1.02 + 0.015 * L - 0.017; const y = (W.hip - 0.05 * L - 0.055 * k) / shin; W.F = 0; if (y < 1) { W.sy = -y; W.sz = Math.sqrt(1 - y * y); } return W; }
  const thick = (d) => { const i = Math.min(4.999, Math.max(0, d / 0.04 - 1.5)), j = Math.floor(i); return S[1 + j] + (S[2 + j] - S[1 + j]) * (i - j); }; let best = Infinity;
  for (let a = 0.05; a < 0.72; a += 0.03) { const co = Math.cos(a), si = Math.sin(a), ta = si / co, want = Math.max(base, F + past - L * co);
    for (let z = want; z <= Math.max(want, most) + 1e-6; z += 0.015) {
      let hip = H + S[0] - soft; for (let e = Math.min(F - z, L * co), d = G ? 0.06 : Math.min(e, 0.06); G ? d < e : d <= e + 0.029; d += 0.03) hip = Math.max(hip, H + thick(d / co) / co + d * ta - soft - lipSoft);
      const slid = (z - Math.max(base, F + past - L * 0.98)) / 0.09; let hook = 0, gap = hip - L * si - K, cost = 0.6 * (a / 0.35) ** 2 + (Math.max(0, a - 0.5) / 0.1) ** 2 + slid * slid + ((hip - H - S[0] + soft) / 0.02) ** 2;
      // (a bar stool: their feet on its rail, the middle of the foot, or nearer the heel if that's what they can reach)
      if (G) { const dy = hip - L * si - G[0] - sole, dz = z + L * co - G[1]; let b = Infinity; for (let o = -0.06; o < 0.035; o += 0.03) { const g = Math.hypot(dy, dz - o * k) - shin, q = (g / 0.015) ** 2 + (o + 0.06) * 9; if (q < b) { b = q; gap = g; hook = o; } } cost += b; }
      else { const need = Math.max(0, gap) / ball; cost += (need / 0.13) ** 2 + (Math.max(0, need - heel) / 0.03) ** 2; }
      if (cost < best) { best = cost; W.a = a; W.z = z; W.hip = hip; W.gap = gap; W.hook = hook; } } }
  // where the shins and feet go: straight down, or the shins sloping forward by as much as the knees are higher than that needs, their feet flat on the floor
  const g = W.gap; if (G) { const dy = W.hip - L * Math.sin(W.a) - G[0] - sole, dz = W.z + L * Math.cos(W.a) - G[1] - W.hook * k, n = Math.hypot(dy, dz); W.sy = -dy / n; W.sz = -dz / n; W.tip = Math.max(0, Math.min(TIP, g / 0.14)); }
  else if (g < 0) { W.sy = -(shin + g) / shin; W.sz = Math.sqrt(Math.max(0, 1 - W.sy * W.sy)); } else if (g > ball * TIP) {
    // (they still can't quite: their feet drawn back under their knees on the balls of them, heels up, as anybody does on a chair that's a bit too high. Never back into the front of the seat)
    const t = Math.min(0.2, g * 7, Math.max(0, W.z + L * Math.cos(W.a) - F - past * 0.8) / shin); W.sy = -Math.cos(t); W.sz = -Math.sin(t); W.tip = Math.min(heel + 0.08, (g + shin * (1 - W.sy * W.sy) / 2) / ball); if (g > 0.08 * k) { W.sy = -1; W.sz = 0.12; W.tip = TIP; W.dangle = true; } }
  else W.tip = g / ball;
  return W;
}

// the legs (and hips) for sitting on a seat: returns the bob (hip height) and how far back the hips sit
export function sitLegs(c, info, t) {
  const r = c.rag, P = r.parts, kid = c.rp && c.rp.kind === 'kid', W0 = c._sit || (c._sit = {});
  const W = W0.r === r && W0.h === info.h && W0.front === info.front && W0.table === info.table && W0.desk === info.desk && W0.lift === (info.lift || 0) && W0.lip === info.lip && W0.edge === info.edge && W0.rung === info.rung ? W0 : howToSit(c, info, W0), si = Math.sin(W.a), co = Math.cos(W.a), out = 0.07;      // (lift || 0: the neighbours' seats and the cars' don't say one, and without that it was all worked out again for every picture)
  r.aim('uLegL', out, -si, co); r.aim('uLegR', -out, -si, co); const sz = W.sz + (kid && W.dangle ? Math.sin(t * 3.1 + (c.idPhase || 0)) * 0.22 : 0);      // (a kid's legs swing)
  r.aim('lLegL', 0.02, W.sy, sz); r.aim('lLegR', -0.02, W.sy, sz * (kid ? 0.9 : 1)); r.pose.pelvis.identity();
  // (what their clothes lie on, and hang down in front of: seatCloth. It stays where it is for a moment when they get up)
  const T = r.seatOn || (r.seatOn = { x: 0, z: 0, s: 0, c: 1, top: 0, front: 0, bob: 0, on: 0 }), bob = W.hip - P.uLegL.def.a.y - FLOOR.up - W.lift; T.x = r.root.x; T.z = r.root.z; T.s = Math.sin(r.yaw); T.c = Math.cos(r.yaw); T.top = W.h; T.front = W.F + 0.035; T.bob = bob; T.on = W.F ? 120 : 0;
  return { bob, back: W.z - (P.pelvis.def.center.z || 0) };
}
// THE FEET OF SOMEBODY SAT DOWN, flat on the floor (or a stool's rail) whichever way the shin leans, turned at the ankle, eased from however they were when they sat (gait.js relax: once a frame; the
// walk's still working out feet of its own underneath, so these are kept here)
const _f1 = new THREE.Quaternion(), _f2 = new THREE.Quaternion(), _fx = new THREE.Vector3(1, 0, 0);
export function seatFeet(c) {
  const r = c.rag, W = c._sit; if (!r.footPose || !W || !W.r) return; const Q = W.feet || (W.feet = [new THREE.Quaternion(), new THREE.Quaternion()]), on = r.frameNo - W.last < 4, k = 1 - Math.exp(-11 * (r._dt || 0.016)); W.last = r.frameNo;
  for (let i = 0; i < 2; i++) { const n = i ? 'lLegR' : 'lLegL', fp = r.footPose[n]; if (!fp) continue; if (!on) Q[i].copy(fp.q); _f1.copy(r.pose[n]).invert().multiply(_f2.setFromAxisAngle(_fx, W.tip)); const a = 2 * Math.acos(Math.min(1, Math.abs(_f1.w))); if (a > 0.85) _f1.slerp(_f2.identity(), 1 - 0.85 / a); fp.q.copy(Q[i].slerp(_f1, k)); }
}
// A SKIRT OR A DRESS LIES ON THE SEAT and hangs down over the front of it, never down through it. A: its points (x, y, z, ...), J of them down each line of it from the top one, which stays with the body.
// Any that are inside what they're sat on are laid along the top of it from the one before, as far as the cloth between them is long (len), and what's left over the front edge hangs down there; and a line
// that would cut the corner goes up over it
function onSeat(r, A, n, J, len) {
  const T = r.seatOn, top = r.rootFloor() + T.top, s = T.s, co = T.c, x0 = T.x, z0 = T.z; let was = 0;
  for (let m = 0; m < n; m++) { const o = m * 3, dx = A[o] - x0, dz = A[o + 2] - z0; let f = T.front - (dx * s + dz * co); if (m % J === 0) { was = f; continue; } if (Math.abs(dx * co - dz * s) > 0.34 || f > 0.75) { was = -1; continue; }
    const up = top - A[o + 1]; if (up > 0 && f > 0) { let to = f, y = top;
      if (was <= 0) { to = 0; y = Math.min(top, A[o - 2] - len[m]); } else { const d = Math.max(0, A[o - 2] - top), L = Math.sqrt(Math.max(0, len[m] * len[m] - d * d)); to = Math.max(0, was - L); y = top - Math.max(0, L - was); }
      A[o] += s * (f - to); A[o + 2] += co * (f - to); A[o + 1] = y; f = to; }
    if (was > 0 && f <= 0) { const q = was / (was - f), e = top - (A[o - 2] + (A[o + 1] - A[o - 2]) * q); if (e > 0) { const g = e / (q * q + (1 - q) * (1 - q)); A[o + 1] += g * q; if (m % J > 1) A[o - 2] += g * (1 - q); } }
    was = f; }
}
// (how far a dress goes with the legs instead of hanging from the waist is worked out from how far the thighs are lifted (C.sit, rig.js hemStep), and on a high bed they slope down: it hung as if they were
// half stood up, and Sophie's stuck out in front of her. Sat down, it's at least as far as they're sat on it)
const withLegs = (C) => { const v = [0, 0]; return { get 0() { return Math.max(v[0], C.sitK || 0); }, set 0(x) { v[0] = x; }, get 1() { return Math.max(v[1], C.sitK || 0); }, set 1(x) { v[1] = x; }, sat: true }; };
// ... eased in as they come down on it, and out again as they get up: how far each point's moved (C.sitD, by way of C.sitE) follows where the seat puts it, so the skirt settles on the seat and slides off
// it, and is never thrown there
export function seatCloth(r, C, A, n, J, dt) {
  const T = r.seatOn, t0 = T && T.on > 0 && r.mode !== 'ragdoll' ? Math.min(1, Math.max(0, 1 - (r.bob - T.bob - 0.02) / 0.23)) * Math.min(1, Math.max(0, 1 - (Math.hypot(r.root.x - T.x, r.root.z - T.z) - 0.1) / 0.3)) : 0; if (!t0 && !C.sitK) return; if (!C.sit.sat) C.sit = withLegs(C);
  const E = C.sitE || (C.sitE = new Float32Array(n * 3)), D = C.sitD || (C.sitD = new Float32Array(n * 3)), W = C.sitR || (C.sitR = new Float32Array(n * 3)), k = 1 - Math.exp(-15 * dt); let far = 0; W.set(A); if (t0) onSeat(r, A, n, J, C.rest); if (T.on > 0) T.on--;
  for (let o = 0; o < n * 3; o++) { E[o] += ((A[o] - W[o]) * t0 - E[o]) * k; D[o] += (E[o] - D[o]) * k; A[o] = W[o] + D[o]; far = Math.max(far, Math.abs(E[o]), Math.abs(D[o])); }
  C.sitK = t0 || far > 0.001 ? Math.max(1e-6, (C.sitK || 0) + (t0 - (C.sitK || 0)) * (1 - Math.exp(-4 * dt))) : 0;
}
// ... and where the cloth's swung to (X): never further into the seat than where it should be is (A), and out the same way as that: up on to the top of it, or forward off the front
export function seatSwing(r, C, X, A, n, J) {
  const T = r.seatOn, top = r.rootFloor() + T.top, w = C.sitK * C.sitK;
  for (let m = 0; m < n; m++) { if (m % J === 0) continue; const o = m * 3, f = T.front - ((X[o] - T.x) * T.s + (X[o + 2] - T.z) * T.c), up = top - X[o + 1]; if (up <= 0 || f <= 0 || f > 0.75 || Math.abs((X[o] - T.x) * T.c - (X[o + 2] - T.z) * T.s) > 0.34) continue;
    const g = T.front - ((A[o] - T.x) * T.s + (A[o + 2] - T.z) * T.c); if (g > 0.002) X[o + 1] += w * Math.max(0, up - Math.max(0, top - A[o + 1])); else { X[o] += T.s * f * w; X[o + 2] += T.c * f * w; } }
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
  // (in their lap: resting on their thighs, however those slope, not held out over them)
  const W = c._sit; let fy = -0.42; if (W && W.S) { if (W.fy == null) { const u = upLen / Math.hypot(0.16, 1, 0.2), fore = la.a.distanceTo(la.b) * 0.74, ey = shoulderY - u, ez = W.z - 0.035 + (ua.a.z - ul.a.z) + 0.2 * u; fy = -0.4;
    for (let i = 0; i < 6; i++) { const q = Math.sqrt(1 - Math.min(0.8, fy * fy)), d = ez + fore * q - W.z, y = hipY - d * Math.tan(W.a) + 0.8 * W.S[4] + 0.036; fy = Math.max(-0.85, Math.min(-0.15, (y - ey) / fore)); } W.fy = fy; } fy = W.fy; }
  const fz = Math.sqrt(1 - fy * fy); r.aim('uArmL', 0.16, -1, 0.2); r.aim('lArmL', -0.12, fy, fz); r.aim('uArmR', -0.16, -1, 0.2); r.aim('lArmR', 0.12, fy, fz);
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
