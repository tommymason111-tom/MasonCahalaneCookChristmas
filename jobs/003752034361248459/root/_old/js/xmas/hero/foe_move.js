// HOW THE CLATTERJACKS MOVE (foe.js). Worked out every picture from what the brain's asked for (pos, vel, yaw, pose): nothing's played back.
//   Feet stay where they're put till it's their turn, and the hips go only as high as both legs reach. Everything above the hips is a set of joints on springs, so a swing's wound up, goes past and comes back, and a knock carries on through it.
//   The head turns first, to look; the body comes round after it.
//   move(f, dt, F)      fills in f.P[part], f.Q[part] (where every part is, out in the world)
import * as THREE from 'three';
import { hang as held } from './foe_hang.js';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
const X = V().set(1, 0, 0), Y = V().set(0, 1, 0), Z = V().set(0, 0, 1), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _h = V(), _k = V(), _q = Q(), _r = Q(), _s = Q(), _m = new THREE.Matrix4();
export const wrap = (a) => a - Math.round(a / (2 * PI)) * 2 * PI;
// the joints: what each number is
export const J = { crouch: 0, lean: 1, bend: 2, twist: 3, side: 4, nod: 5, shake: 6, L: 7, R: 12, n: 17 }, UP = 0, OUT = 1, TURN = 2, ELB = 3, WRI = 4;      // (L and R: that arm's: up in front, out to the side, turned, elbow, wrist)
const arm = (g, a, up, out, turn, elb, wri = 0) => { g[a] = up; g[a + 1] = out; g[a + 2] = turn; g[a + 3] = elb; g[a + 4] = wri; };
// what each pose asks of them. t: how long it's been in it, s: how fast it's going, w: the swing of the walk (-1 to 1), T: the time
export const POSES = {
  stand(g, t, s, w, T) { const b = sin(T * 1.9) * 0.5; g[0] = 0.13 + b * 0.02; g[2] = 0.1 + b * 0.03; g[3] = sin(T * 0.7) * 0.06; arm(g, 7, 0.1 + b * 0.03, 0.2, 0, 0.42); arm(g, 12, 0.06 - b * 0.03, 0.22, 0, 0.5); return 9; },
  walk(g, t, s, w) { g[0] = 0.12; g[1] = 0.05 + 0.03 * s; g[2] = 0.12; g[3] = 0.17 * w; g[4] = -0.05 * w; arm(g, 7, 0.1 - 0.5 * w, 0.16, 0, 0.5 - 0.22 * w); arm(g, 12, 0.1 + 0.5 * w, 0.16, 0, 0.5 + 0.22 * w); return 12; },
  run(g, t, s, w) { g[0] = 0.2; g[1] = 0.2 + 0.02 * s; g[2] = 0.2; g[3] = 0.3 * w; g[4] = -0.07 * w; arm(g, 7, 0.15 - 0.95 * w, 0.2, 0, 1.35 - 0.3 * w); arm(g, 12, 0.15 + 0.95 * w, 0.2, 0, 1.35 + 0.3 * w); return 15; },
  fly(g, t, s, w, T) { g[2] = 0.12; g[3] = sin(T * 1.3) * 0.08; arm(g, 7, 0.35 + sin(T * 2.1) * 0.08, 0.42, 0, 0.95); arm(g, 12, 0.35 + sin(T * 2.1 + 1) * 0.08, 0.42, 0, 0.95); return 9; },
  // (back, and up, and a moment held there: you can see it coming)
  wind(g, t) { const h = Math.min(1, t / 0.4), q = sin(t * 34) * 0.012 * h; g[0] = 0.36; g[1] = -0.06; g[2] = -0.16 + q; g[3] = -0.82 + q; g[4] = -0.12; g[5] = 0.12; arm(g, 7, 1.15, 0.3, 0.2, 1.3); arm(g, 12, 2.55 + q * 2, 0.55, -0.3, 1.55, -0.2); return 8.5; },
  swing(g, t) { const o = t < 0.34; g[0] = o ? 0.42 : 0.3; g[1] = o ? 0.24 : 0.12; g[2] = o ? 0.55 : 0.3; g[3] = o ? 0.95 : 0.5; g[4] = o ? 0.14 : 0.05; g[5] = -0.2; arm(g, 7, -0.5, 0.45, 0, 0.7); arm(g, 12, o ? 0.75 : 0.35, 0.05, 0.35, o ? 0.1 : 0.5, 0.25); return o ? 27 : 10; },
  aim(g, t, s, w, T) { g[0] = 0.24; g[1] = 0.03; g[2] = 0.08; g[3] = 0.42; arm(g, 7, 0.75, 0.25, -0.3, 1.5); arm(g, 12, 1.45, 0.05, 0, 0.12); return 11; },
  fire(g, t, s, w, T) { this.aim(g, t, s, w, T); const k = Math.exp(-t * 9); g[2] -= 0.2 * k; g[3] -= 0.3 * k; g[15] = 0.12 + 0.8 * k; return 20; },
  stagger(g, t, s, w, T) { g[0] = 0.34; g[2] = -0.22 + 0.1 * sin(t * 9); g[4] = 0.12 * sin(t * 7); g[5] = -0.35; arm(g, 7, 0.7 + 0.5 * sin(t * 11), 1.0, 0, 0.6); arm(g, 12, 0.6 + 0.5 * sin(t * 10 + 1.6), 1.1, 0, 0.5); return 13; },
  // (both fists going, rocking back: very pleased with itself)
  jeer(g, t, s, w, T) { const b = sin(T * 9.5), c = sin(T * 4.75); g[0] = 0.16 + 0.06 * abs(b); g[2] = -0.16 + 0.05 * b; g[3] = 0.24 * c; g[5] = 0.18 * b; arm(g, 7, 2.5 + 0.35 * b, 0.45, 0, 1.0 + 0.5 * b); arm(g, 12, 2.5 - 0.35 * b, 0.45, 0, 1.0 - 0.5 * b); return 16; },
  held(g, t, s, w, T) { g[0] = 0.12 + 0.06 * sin(T * 17); g[2] = 0.18 * sin(T * 11.3); g[3] = 0.42 * sin(T * 13.1); g[4] = 0.26 * sin(T * 9.2 + 1); g[6] = 0.6 * sin(T * 12); arm(g, 7, 0.1, -0.05, 0, 0.25 + 0.2 * sin(T * 19)); arm(g, 12, 0.1, -0.05, 0, 0.25 + 0.2 * sin(T * 21)); return 22; },
  leave(g, t, s, w, T) { s > 1.8 ? this.run(g, t, s, w, T) : this.walk(g, t, s, w, T); g[2] += 0.16; g[5] = 0.3; return 10; },
  // (no head: hands out in front, feeling for the way)
  blunder(g, t, s, w, T) { g[0] = 0.22; g[2] = 0.14 + 0.16 * sin(T * 3.1); g[3] = 0.4 * sin(T * 2.3); g[4] = 0.2 * sin(T * 4.1); arm(g, 7, 1.35 + 0.35 * sin(T * 6.1), 0.2 + 0.2 * sin(T * 3.7), 0, 0.4); arm(g, 12, 1.35 + 0.35 * sin(T * 5.3 + 2), 0.2 + 0.2 * sin(T * 4.4), 0, 0.4); return 9; },
  hop(g, t, s, w, T) { g[0] = 0.2; g[1] = 0.05; g[2] = 0.16; g[4] = 0.1 * sin(T * 5); arm(g, 7, 0.5 + 0.3 * sin(T * 8), 0.95, 0, 0.5); arm(g, 12, 0.5 + 0.3 * sin(T * 8 + 2), 0.95, 0, 0.5); return 12; },
  // (on its front, pulling itself along)
  crawl(g, t, s, w) { g[2] = -0.35; g[3] = 0.25 * w; g[5] = -0.75; arm(g, 7, 2.45 + 0.6 * w, 0.35, 0, 0.75 - 0.6 * w); arm(g, 12, 2.45 - 0.6 * w, 0.35, 0, 0.75 + 0.6 * w); return 12; },
  // (flung: everything trailing)
  flung(g, t, s, w, T) { g[2] = -0.35 + 0.1 * sin(T * 5); g[4] = 0.15 * sin(T * 4); g[5] = -0.3; arm(g, 7, 2.1 + 0.4 * sin(T * 6), 0.8, 0, 0.35); arm(g, 12, 2.0 + 0.4 * sin(T * 7 + 1), 0.8, 0, 0.35); return 8; },
  down(g, t, s, w, T) { g[2] = 0.1 * sin(T * 6); arm(g, 7, 0.9 + 0.3 * sin(T * 7), 1.1, 0, 0.6); arm(g, 12, 0.9 + 0.3 * sin(T * 8), 1.1, 0, 0.6); return 9; },
  // (sits up on its hands with its feet under it, rocks forward, and stands)
  up(g, t) { if (t < 0.62) { g[0] = 2.25; g[1] = 0.15; g[2] = 0.75; g[5] = -0.3; arm(g, 7, -0.75, 0.35, 0, 0.35); arm(g, 12, -0.75, 0.35, 0, 0.35); return 11; } g[0] = 0.5; g[1] = 0.12; g[2] = 0.42; arm(g, 7, 0.7, 0.25, 0, 0.6); arm(g, 12, 0.5, 0.25, 0, 0.8); return 8.5; },
};

export function begin(f, F) {
  const K = f.K; f.g = new Float32Array(J.n); f.c = new Float32Array(J.n); f.cv = new Float32Array(J.n); f.was = f.pos.clone(); f.mv = V(); f.acc = V(); f.yawD = f.yaw; f.yawV = 0; f.headY = f.headP = 0; f.phase = Math.random() * 6; f.poseT = 0; f.poseWas = f.pose; f.hipY = null; f.aimW = 0; f.last = 1; f.fall = 0; f.aloft = false; f.yWas = f.pos.y; f.hopY = 0; f.tipA = 0; f.tipV = 0; f.tipAxis = V().set(1, 0, 0); f.tip = null; f.kick = V(); f.seed = Math.random() * 100; f.jetP = [0, 0]; f.rollD = f.pitchD = 0; f.spin = 0;
  f.legs = K.flies ? [] : [1, -1].map((k, i) => ({ k, p: V().set(f.pos.x + cos(f.yaw) * K.wide * k, 0, f.pos.z - sin(f.yaw) * K.wide * k), yaw: f.yaw, from: V(), to: V(), t: -1, T: 0.4, y0: 0, pitch: 0, i })); for (const l of f.legs) l.p.y = F.floor(l.p.x, l.p.z); }

const legOn = (f, i) => (i ? f.has.legR : f.has.legL);
// two bones from a to b, the knee (or elbow) out towards `pole`: which way each of them lies
function bones(a, b, l1, l2, pole, q1, q2) {
  _d.subVectors(b, a); let d = _d.length(); const most = (l1 + l2) * 0.999; if (d > most) { _d.multiplyScalar(most / d); d = most; } if (d < abs(l1 - l2) + 0.01) d = abs(l1 - l2) + 0.01; _d.normalize(); const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), h = Math.sqrt(1 - c * c) * l1; _e.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize(); _k.copy(a).addScaledVector(_d, c * l1).addScaledVector(_e, h);
  limb(a, _k, _e, q1); _h.copy(a).addScaledVector(_d, d); limb(_k, _h, _e, q2); return _k; }
// (a limb hangs down its own -y, and its front's towards f)
function limb(a, b, f, q) { _a.subVectors(a, b).normalize(); _b.copy(f).addScaledVector(_a, -f.dot(_a)).normalize(); _c.crossVectors(_a, _b); q.setFromRotationMatrix(_m.makeBasis(_c, _a, _b)); }

export function move(f, dt, F) {
  const K = f.K, T = F.t + f.seed, g = f.g, c = f.c, cv = f.cv, at = K.at, P = f.P, Qs = f.Q; dt = Math.min(dt, 0.05); if (!(dt > 0)) dt = 1e-4;
  // how fast it's really going, and which way
  _a.subVectors(f.pos, f.was).divideScalar(dt); if (_a.lengthSq() > 900) _a.set(0, 0, 0); f.was.copy(f.pos); _b.copy(f.mv); f.mv.lerp(_a, Math.min(1, dt * 12)); f.acc.lerp(_b.subVectors(f.mv, _b).divideScalar(dt), Math.min(1, dt * 6)); const s = Math.hypot(f.mv.x, f.mv.z);
  // the body comes round after the head
  { const e = wrap(f.yaw - f.yawD), k = K.spring * 7; f.yawV += (e * k * k - 1.5 * k * f.yawV) * dt; f.yawV = clamp(f.yawV, -7, 7); f.yawD += f.yawV * dt; }
  // (its feet off the ground: dropped in, leaping, held up. If nobody's moving it up or down, it falls)
  let up = false; if (!K.flies && !f.tip) { const fl = F.floor(f.pos.x, f.pos.z), h = f.pos.y - fl; if (h > 0.15 || (f.fall && h > 0)) { up = true; if (!f.air && !f.grab) { if (Math.abs(f.pos.y - f.yWas) < 1e-5) { f.fall = (f.fall || 0) - 9.8 * dt; f.pos.y = Math.max(fl, f.pos.y + f.fall * dt); } else f.fall = Math.min(-0.01, (f.pos.y - f.yWas) / dt); } } if (!up || f.pos.y <= fl + 0.001) { if (f.aloft && !f.air && !f.grab) { const hard = clamp(-(f.fall || 0) / 9, 0.15, 1.3); f.cv[0] += 9 * hard; f.cv[2] += 5 * hard; f.hipY = fl + K.hip * (1 - 0.3 * hard); for (let _i1 = 0, _n1 = f.legs; _i1 < _n1.length; _i1++) { const l = _n1[_i1]; l.t = -1; l.p.y = F.floor(l.p.x, l.p.z); } if (hard > 0.3) F.thud(f, Math.min(1, hard)); } up = false; f.fall = 0; if (!f.air && !f.grab) f.pos.y = fl; } } f.aloft = up; f.yWas = f.pos.y;
  let pose = f.pose; const loose = f.air || f.grab || up; if (f.air) pose = 'flung'; else if (f.grab) pose = 'held'; else if (f.tip) pose = f.tip.up ? 'up' : 'down'; else if (f.crawls) pose = 'crawl'; else if (!f.has.head) pose = 'blunder'; else if (!K.flies && pose !== 'held' && !(f.has.legL && f.has.legR)) pose = pose === 'wind' || pose === 'swing' || pose === 'aim' || pose === 'fire' || pose === 'jeer' ? pose : 'hop'; if (K.flies && (pose === 'walk' || pose === 'run' || pose === 'stand' || pose === 'leave')) pose = 'fly';
  if (pose !== f.poseWas) { f.poseWas = pose; f.poseT = 0; } f.poseT += dt; const w = K.flies ? 0 : f.crawls ? sin(f.phase) : f.gait || 0; g.fill(0); let k = ((K.poses && K.poses[pose]) || POSES[pose] || POSES.stand).call(POSES, g, f.poseT, s, w, T) * K.spring;
  const aims = pose === 'aim' || pose === 'fire' || (K.aims && K.aims.includes(pose)); if (K.grip && aims) g[3] = -0.6;      // (side on behind a gun that takes two hands)
  if (f.kind === 'big') { g[7 + OUT] += 0.12; g[12 + OUT] += 0.12; g[7 + ELB] += 0.1; g[12 + ELB] += 0.1; } if (f.crawls) f.phase += (1.2 + s * 5) * dt;
  { const z = 0.62, n = dt > 0.02 ? 2 : 1, h = dt / n; for (let j = 0; j < n; j++) for (let i = 0; i < J.n; i++) { cv[i] += ((g[i] - c[i]) * k * k - 2 * z * k * cv[i]) * h; c[i] += cv[i] * h; } }
  // knocked: it slides back, and its feet catch it up
  if (f.kick.lengthSq() > 1e-4) { f.pos.addScaledVector(f.kick, dt); f.was.addScaledVector(f.kick, dt * 0.4); f.kick.multiplyScalar(Math.exp(-dt * 5)); }

  // ---- the hips
  const sy = sin(f.yawD), cy = cos(f.yawD), fwd = f.fwd.set(sy, 0, cy), root = P[0], rq = Qs[0], fy = K.flies ? 0 : F.floor(f.pos.x, f.pos.z); const lean = c[J.lean];
  if (K.flies) { // (tips into where it's going, and back as it stops; bobs on its jets)
    const vf = f.mv.x * sy + f.mv.z * cy, vs = f.mv.x * cy - f.mv.z * sy, af = f.acc.x * sy + f.acc.z * cy, as = f.acc.x * cy - f.acc.z * sy; f.pitchD += (clamp(vf * 0.07 + af * 0.022, -0.55, 0.75) - f.pitchD) * Math.min(1, dt * 5); f.rollD += (clamp(-vs * 0.08 - as * 0.02, -0.7, 0.7) - f.rollD) * Math.min(1, dt * 5);
    root.copy(f.pos); root.y += (sin(T * 2.3) * 0.035 + sin(T * 3.7) * 0.015) * (f.pose === 'held' ? 0.3 : 1); root.x += sin(T * 1.7) * 0.02; rq.setFromAxisAngle(Y, f.yawD + f.spin).multiply(_q.setFromAxisAngle(X, f.pitchD + lean + c[J.bend] * 0.6)).multiply(_q.setFromAxisAngle(Z, f.rollD + c[J.side])).multiply(_q.setFromAxisAngle(Y, c[J.twist] * 0.6));
  } else {
    if (f.hipY == null) f.hipY = fy + K.hip; feet(f, dt, F, s, T); let top = fy + K.hip * (1 - 0.3 * c[J.crouch]) + f.hopY; const reach = (K.thigh + K.shin) * 0.992; if (!f.tip && !f.crawls && !loose) for (let _i2 = 0, _n2 = f.legs; _i2 < _n2.length; _i2++) { const l = _n2[_i2]; if (!legOn(f, l.i) || l.t >= 0) continue; const hx = f.pos.x + cy * K.wide * l.k, hz = f.pos.z - sy * K.wide * l.k, d2 = (hx - l.p.x) ** 2 + (hz - l.p.z) ** 2; top = Math.min(top, l.p.y + K.sole + Math.sqrt(Math.max(0.04, reach * reach - d2)) + 0.03); }
    if (f.crawls && !loose) top = fy + 0.17 * (K.hip / 0.9); if (loose) f.hipY = f.pos.y + K.hip; else f.hipY += (top - f.hipY) * Math.min(1, dt * (f.hopY ? 30 : 16)); root.set(f.pos.x, f.hipY, f.pos.z); const sway = (f.gait || 0) * 0.022 * (s > 0.15 ? 1 : 0); root.x += cy * sway; root.z -= sy * sway; rq.setFromAxisAngle(Y, f.yawD - c[J.twist] * 0.25).multiply(_q.setFromAxisAngle(X, f.crawls && !loose ? 1.42 : lean)); }

  // ---- up from there: each on what it hangs off
  if (!K.flies) hang(f, at.torso, _q.setFromAxisAngle(Y, c[J.twist] * 1.25).multiply(_r.setFromAxisAngle(X, c[J.bend])).multiply(_r.setFromAxisAngle(Z, c[J.side])));
  const tq = Qs[at.torso];
  // the head: round to what it's looking at, as far as its neck goes
  if (f.slot[at.head] >= 0) { let ty = 0, tp = 0; const L = f.lookAt || F.H.eye; place(f, at.head, _h); if (L && f.pose !== 'leave' && !f.tip) { _a.subVectors(L, _h); _a.y -= 0.15; _a.applyQuaternion(_s.copy(tq).invert()); ty = clamp(Math.atan2(_a.x, _a.z), -1.25, 1.25); tp = clamp(-Math.atan2(_a.y, Math.hypot(_a.x, _a.z)), -0.75, 0.6); if (abs(Math.atan2(_a.x, _a.z)) > 2.6) ty *= 0.3; } const kk = Math.min(1, dt * 9 * K.spring); f.headY += (ty - f.headY) * kk; f.headP += (tp - f.headP) * kk; hang(f, at.head, _q.setFromAxisAngle(Y, f.headY + c[J.shake] + (f.dizzy || 0) * sin(T * 21) * 0.2).multiply(_r.setFromAxisAngle(X, f.headP + c[J.nod]))); }
  // the arms
  f.aimW += ((aims ? 1 : 0) - f.aimW) * Math.min(1, dt * 9); const gun = f.has.armR ? 'R' : 'L';
  for (const S of ['L', 'R']) { const u = at['uarm' + S]; if (f.slot[u] < 0) continue; const j = S === 'L' ? J.L : J.R, q = S === 'L' ? 1 : -1, src = aims && gun === 'L' ? (S === 'L' ? J.R : J.L) : j;
    hang(f, u, _q.setFromAxisAngle(Y, c[src + TURN] * q).multiply(_r.setFromAxisAngle(Z, c[src + OUT] * q)).multiply(_r.setFromAxisAngle(X, -c[src + UP])));
    if (S === gun && f.aimW > 0.02 && !f.tip) { const L = f.target || F.H.eye, el = c[src + ELB]; _k.subVectors(L, P[u]); _k.y -= 0.25; _k.normalize(); limb(_a.copy(P[u]), _b.copy(P[u]).add(_k), _c.copy(Y).addScaledVector(_k, -Y.dot(_k)), _s); _s.multiply(_r.setFromAxisAngle(X, el * 0.5)); Qs[u].slerp(_s, f.aimW); }
    const e = at['farm' + S]; if (f.slot[e] < 0) continue; hang(f, e, _q.setFromAxisAngle(X, -Math.max(0.02, c[src + ELB]))); const h = at['hand' + S]; if (f.slot[h] < 0) continue; hang(f, h, _q.setFromAxisAngle(X, -c[src + WRI]).multiply(_r.setFromAxisAngle(Y, 0.2 * q))); }
  if (K.grip) grip(f, dt, F, pose, sy, cy);
  // the legs, or the jets
  if (K.flies) for (let i = 0; i < 2; i++) { const S = i ? 'R' : 'L', j = at['jet' + S]; if (f.slot[j] < 0) continue; const vf = f.mv.x * sy + f.mv.z * cy, goal = clamp(vf * 0.1, -0.5, 0.95) + (f.pose === 'held' ? sin(T * 15 + i) * 0.4 : 0) - f.pitchD * 0.4; f.jetP[i] += (goal - f.jetP[i]) * Math.min(1, dt * 7); hang(f, j, _q.setFromAxisAngle(X, f.jetP[i]).multiply(_r.setFromAxisAngle(Z, (i ? -1 : 1) * (0.1 + 0.05 * sin(T * 2.3 + i))))); }
  else for (let _i3 = 0, _n3 = f.legs; _i3 < _n3.length; _i3++) { const l = _n3[_i3]; const S = l.i ? 'R' : 'L', th = at['thigh' + S], sh = at['shin' + S], ft = at['foot' + S]; if (f.slot[th] < 0) continue; place(f, th, P[th]); const dangling = (f.tip && !f.tip.up) || f.crawls || loose || !legOn(f, l.i);
    if (dangling) { const w2 = f.grab ? 0.35 + 0.6 * sin(T * 13 + l.i * 2.6) : up && !f.air ? 0.45 + 0.12 * sin(T * 5 + l.i * 2.4) : f.air ? -0.35 + 0.3 * sin(T * 6 + l.i * 2) : f.crawls ? 0.25 * sin(f.phase + l.i * PI) : 0.25; hang(f, th, _q.setFromAxisAngle(X, -w2 - (f.tip ? 0.3 + 0.35 * sin(T * 8 + l.i * 2) : 0.05)).multiply(_r.setFromAxisAngle(Z, 0.1 * l.k))); if (f.slot[sh] >= 0) hang(f, sh, _q.setFromAxisAngle(X, f.grab ? 0.7 + 0.5 * sin(T * 13 + l.i * 2.6 + 1.2) : f.tip ? 0.7 + 0.35 * sin(T * 7 + l.i) : 0.5)); if (f.slot[ft] >= 0) hang(f, ft, _q.identity()); l.p.set(f.pos.x + cy * K.wide * l.k, fy, f.pos.z - sy * K.wide * l.k); l.t = -1; l.yaw = f.yawD; continue; }
    _h.copy(l.p); _h.y += K.sole; _q.setFromAxisAngle(Y, l.yaw).multiply(_r.setFromAxisAngle(X, l.pitch)); if (l.pitch) { _h.y += abs(sin(l.pitch)) * K.sole * 1.3; } const FQ = _FQ.copy(_q); bones(P[th], _HP.copy(_h), K.thigh, K.shin, _FW.set(sin((l.yaw + f.yawD) / 2) + cy * 0.12 * l.k, 0, cos((l.yaw + f.yawD) / 2) - sy * 0.12 * l.k), Qs[th], Qs[sh]); place(f, sh, P[sh]); place(f, ft, P[ft]); Qs[ft].copy(FQ); }

  // ---- somebody's got hold of it: it hangs from where they have (foe_hang.js)
  if (f.grab && f.hang) held(f, dt, F);
  // ---- flung: the whole of it turning over about its middle
  { const A = f.air || f.tow; if (A) { _HP.copy(f.pos); _HP.y += K.flies ? 0 : K.hip; for (let i = 0; i < K.n; i++) if (f.slot[i] >= 0) { P[i].sub(_HP).applyQuaternion(A.q).add(_HP); Qs[i].premultiply(A.q); } } }
  // ---- over it goes, all of a piece, about its feet
  if (f.tipA) { _q.setFromAxisAngle(f.tipAxis, f.tipA); _HP.set(f.pos.x, fy, f.pos.z); const up = abs(sin(f.tipA)) * 0.17 * (K.hip ? K.hip / 0.9 : 0.6) + (f.tipY || 0); for (let i = 0; i < K.n; i++) if (f.slot[i] >= 0) { P[i].sub(_HP).applyQuaternion(_q).add(_HP); P[i].y += up; Qs[i].premultiply(_q); } }
}
// TWO HANDS ON A GUN (a kind's `grip`: { fore: [x, y, z] where the left hand goes, in the right hand's own space, the barrel being its -y; carry: [x, y, z] where the right hand is, off the chest, when it's only being carried; out: how far from the shoulder when it's
// aimed; off: [poses with no hands on it] }). Aiming (`aims` on the kind: which poses are), it points at f.target; otherwise it's across the chest, muzzle down. Firing, it kicks (the elbow's number does it)
// (ROUND: bones() turns the front of a limb to where its joint sticks out, which is right for a knee. An elbow's at the back of an arm)
const _G = V(), _GD = V(), _GT = V(), _GL = V(), _GK = V(), _g1 = Q(), _g2 = Q(), ROUND = Q().set(0, 1, 0, 0), NONE = ['jeer', 'stagger', 'held', 'flung', 'down', 'up', 'blunder', 'crawl', 'hop'];
function grip(f, dt, F, pose, sy, cy) {
  const K = f.K, at = K.at, P = f.P, Qs = f.Q, G = K.grip, u = at.uarmR, e = at.farmR, h = at.handR; if (!(f.slot[u] >= 0 && f.slot[e] >= 0 && f.slot[h] >= 0)) return; const on = !(G.off || NONE).includes(pose) && !f.tip && !f.air; f.gripW = (f.gripW || 0) + ((on ? 1 : 0) - (f.gripW || 0)) * Math.min(1, dt * 10); const w = f.gripW, a = f.aimW; if (w < 0.02) return;
  _G.fromArray(G.carry || [-0.13, 0.1, 0.24]).applyQuaternion(Qs[at.torso]).add(P[at.torso]); _GD.set(sy * 0.62 + cy * 0.68, -0.62, cy * 0.62 - sy * 0.68).normalize();
  if (a > 0.01) { const L = f.target || F.H.eye; _GT.subVectors(L, P[u]); if (!f.target) _GT.y -= 0.25; _GT.normalize(); const kick = clamp((f.c[J.R + ELB] - 0.12) * 0.09, 0, 0.08); _GK.copy(P[u]).addScaledVector(_GT, (G.out || 0.2) - kick); _GK.y -= 0.045; _GK.x += cy * 0.07; _GK.z -= sy * 0.07; _G.lerp(_GK, a); _GD.lerp(_GT, a).normalize(); }
  _GL.set(-cy * 0.75, -0.7, sy * 0.75); bones(P[u], _G, K.upper, K.fore, _GL, _g1, _g2); _g1.multiply(ROUND); _g2.multiply(ROUND); Qs[u].slerp(_g1, w); place(f, e, P[e]); Qs[e].slerp(_g2, w); place(f, h, P[h]); limb(_G.set(0, 0, 0), _GT.copy(_GD), _GL.set(0, 1, 0), _g1); Qs[h].slerp(_g1, w);
  const u2 = at.uarmL, e2 = at.farmL, h2 = at.handL; if (!(f.slot[u2] >= 0 && f.slot[e2] >= 0 && f.slot[h2] >= 0)) return; _G.fromArray(G.fore).applyQuaternion(Qs[h]).add(P[h]); _GL.set(cy * 0.6, -0.8, -sy * 0.6); bones(P[u2], _G, K.upper, K.fore, _GL, _g1, _g2); _g1.multiply(ROUND); _g2.multiply(ROUND); Qs[u2].slerp(_g1, w); place(f, e2, P[e2]); Qs[e2].slerp(_g2, w); place(f, h2, P[h2]); hang(f, h2, _q.setFromAxisAngle(X, -0.25)); }
const _FQ = Q(), _HP = V(), _FW = V();
// (where a part's joint is; and the part itself, turned like that)
// (in plain numbers: they're asked for twenty times over for every one of them, every picture, and each number handed to something else is one made to be thrown away)
function place(f, i, out) { const p = f.K.parts[i], at = p.at, q = f.Q[p.up], P = f.P[p.up]; let a = at[0], b = at[1]; const c = at[2]; if (f.open[i]) { const k = f.open[i] * GAP * (f.kind === 'big' ? 1.6 : 1), id = p.limb; if (id === 'body' || id === 'head') b += k; else if (id[0] === 'a') a += k * (at[0] > 0 ? 1 : -1); else { b -= k; a += k * 0.25 * (at[0] > 0 ? 1 : -1); } }
  const x = q.x, y = q.y, z = q.z, w = q.w, tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); out.x = a + w * tx + y * tz - z * ty + P.x; out.y = b + w * ty + z * tx - x * tz + P.y; out.z = c + w * tz + x * ty - y * tx + P.z; return out; }
function hang(f, i, q) { place(f, i, f.P[i]); const a = f.Q[f.K.parts[i].up], o = f.Q[i], ax = a.x, ay = a.y, az = a.z, aw = a.w, bx = q.x, by = q.y, bz = q.z, bw = q.w; o.x = ax * bw + aw * bx + ay * bz - az * by; o.y = ay * bw + aw * by + az * bx - ax * bz; o.z = az * bw + aw * bz + ax * by - ay * bx; o.w = aw * bw - ax * bx - ay * by - az * bz; }
export { place, hang }; export const GAP = 0.13;      // (how far a joint opens before it goes)

// ---------------------------------------------------------------- the feet
function feet(f, dt, F, s, T) {
  const K = f.K, sy = sin(f.yawD), cy = cos(f.yawD), big = K.step / 0.5, L = f.legs, n = legOn(f, 0) + legOn(f, 1); f.hopY = 0; if (f.tip || f.crawls || f.air || f.grab || f.aloft || !n) { f.gait = 0; return; }
  const run = clamp((s - 1.6) / 2.4, 0, 1), Ts = lerp(0.44, 0.27, clamp(s / 4.5, 0, 1)) * Math.pow(big, 0.55), going = s > 0.14;
  if (n === 1) { // (on the one it's got left: up, along, and down hard)
    const l = L[legOn(f, 0) ? 0 : 1], hx = f.pos.x + cy * K.wide * l.k * 0.35, hz = f.pos.z - sy * K.wide * l.k * 0.35, far = Math.hypot(hx - l.p.x, hz - l.p.z); if (l.t < 0 && (far > 0.09 || (f.hopWait = (f.hopWait || 0) + dt) > 1.6)) { l.t = 0; l.T = 0.36 * Math.pow(big, 0.4); l.from.copy(l.p); f.hopWait = 0; }
    if (l.t >= 0) { l.t += dt / l.T; const u = Math.min(1, l.t); l.to.set(hx + f.mv.x * 0.12, 0, hz + f.mv.z * 0.12); l.to.y = F.floor(l.to.x, l.to.z); f.hopY = sin(u * PI) * 0.15; l.p.lerpVectors(l.from, l.to, u); l.p.y += f.hopY; l.yaw = f.yawD; if (l.t >= 1) { l.p.copy(l.to); l.t = -1; F.stepped(f, l, 1.3); f.cv[0] += 3; } } f.gait = sin(T * 6) * 0.4; return; }
  const air = L[0].t >= 0 || L[1].t >= 0; let pick = null;
  for (let _i4 = 0, _n4 = L; _i4 < _n4.length; _i4++) { const l = _n4[_i4]; l.hx = f.pos.x + cy * K.wide * l.k; l.hz = f.pos.z - sy * K.wide * l.k; l.far = Math.hypot(l.hx - l.p.x, l.hz - l.p.z); }
  if (!air || (run > 0.4 && L[f.last].t > 0.82)) { const l = L[1 - f.last], o = L[f.last]; if (going) pick = l.t < 0 ? l : null; else for (const q of [l, o]) if (!pick && q.t < 0 && (q.far > 0.13 * big || abs(wrap(f.yawD - q.yaw)) > 0.4)) pick = q; if (pick && pick.t < 0) { pick.t = 0; pick.T = Ts; pick.from.copy(pick.p); pick.yaw0 = pick.yaw; f.last = pick.i; } else pick = null; }
  let gait = 0;
  for (const l of L) { if (l.t < 0) { l.pitch += (0 - l.pitch) * Math.min(1, dt * 18); if (going) { const b = (l.p.x - l.hx) * sy + (l.p.z - l.hz) * cy; if (b < -0.12 * big) l.pitch = clamp((-b - 0.12 * big) * 1.6, 0, 0.55); } continue; }      // (the heel comes up behind as it's left there)
    l.t += dt / l.T; const u = Math.min(1, l.t), e = u * u * (3 - 2 * u), left = (1 - u) * l.T; l.to.set(l.hx + f.mv.x * (left + l.T * 0.5), 0, l.hz + f.mv.z * (left + l.T * 0.5)); l.to.y = F.floor(l.to.x, l.to.z); l.p.lerpVectors(l.from, l.to, e); l.p.y += sin(Math.PI * Math.pow(u, 0.8)) * (0.07 + 0.035 * Math.min(4, s)) * big; l.yaw = l.yaw0 + wrap(f.yawD - l.yaw0) * e; l.pitch = u < 0.45 ? lerp(l.pitch, 0.5 * Math.min(1, s), 0.3) : lerp(l.pitch, -0.32 * Math.min(1, s), 0.25);
    if (l.t >= 1) { l.p.copy(l.to); l.t = -1; l.pitch *= 0.5; F.stepped(f, l, 0.4 + 0.25 * s); f.cv[0] += (0.35 + 0.2 * s) * K.spring; } }
  // (which way the arms are: opposite the legs)
  { const a = (L[0].p.x - f.pos.x) * sy + (L[0].p.z - f.pos.z) * cy, b = (L[1].p.x - f.pos.x) * sy + (L[1].p.z - f.pos.z) * cy; gait = clamp((a - b) / (0.55 * big), -1, 1) * Math.min(1, s * 1.4); } f.gait = (f.gait || 0) + (gait - (f.gait || 0)) * Math.min(1, dt * 14); }
