// THE POLICE'S PEOPLE (the dream): made-up people, nobody real. Made by tools/dream/people (its notes say how, and whose shapes they started
// from), they're the same kind of thing as the family's models: one skin over the same eleven parts, so they walk, run, reach, fall and lie there just as the
// family do (js/ragdoll.js, js/gait.js). Who's sent where, and why, is cops.js's.
//
//   await folk.ready(g)              fetches them and gets everybody that'll be wanted built, a slice at a time
//   folk.make(i, { police: true })   hands one over, straight away (i: which of them, wraps round)
//   c.aimAt(point, hands)            each picture they're aiming, after the walk or the stand: the arms are worked out late, from where the shoulders have ended up
//   c.tick(dt)                       once a picture, after rag.sync()
import * as THREE from 'three';
import { Character } from '../../character.js';
import { Gait, WALK } from '../../gait.js';
import { Ragdoll, FLOOR, fetchModel, forgetModel } from '../../ragdoll.js';
import { quality } from '../../quality.js';
import * as famtex from '../../famtex.js';
import { babble } from '../../audio.js';
import { onLeave } from '../../pace.js'; import { join, said } from '../npcvoice.js'; import { cop } from '../rude.js';

const V = () => new THREE.Vector3(), Qt = () => new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0), X1 = new THREE.Vector3(1, 0, 0);
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _p = V(), _s = V(), _s2 = V(), _q = Qt(), _q2 = Qt(), _q3 = Qt(), _qy = Qt(), _m = new THREE.Matrix4(), _h = V();
const AT = './assets/dream/', HOW_MANY = 8, pace = () => (Ragdoll.pace ? Ragdoll.pace() : null);      // (pace: a breath till the next picture, main.js's)
const PEOPLE = [
  { id: 'potts', name: 'Sergeant Potts', pitch: 0.72, color: '#3b5b8c', walk: { cad: 0.94, sway: 1.35, chest: 1.15, roll: 1.8, out: 11, elbow: 16, drag: 0.07, lean: 0.5, chin: -0.03, toe: 0.13, wide: 0.012 } },      // unhurried, leaning back behind his belt
  { id: 'mensah', name: 'PC Mensah', pitch: 0.80, color: '#8a7a2c', walk: { cad: 0.97, chest: 1.2, roll: 1.2, arm: 1.05, armL: 0.92, out: 13, elbow: 18, drag: 0.075, wrist: 10, lean: 2.5, bounce: 1.15, toe: 0.08, wide: 0.01 } },      // big and easy, arms out round his shoulders
  { id: 'rao', name: 'PC Rao', pitch: 1.18, color: '#6b4c86', walk: { cad: 1.08, hip: 1.2, chest: 1.1, arm: 1.1, armR: 0.92, elbow: 27, drag: 0.045, wrist: 7, curl: 0.3, lean: 4, wide: 0.002 } },      // brisk, always about to catch somebody
  { id: 'small', name: 'PC Small', pitch: 1.34, color: '#a8562a', walk: { cad: 1.12, hip: 1.25, twist: 1.2, arm: 1.12, armL: 0.9, elbow: 24, wrist: 12, bounce: 1.35, lean: 3, wide: 0 } },      // quick and springy, keeping up
  { id: 'tan', name: 'PC Tan', pitch: 0.92, color: '#2f6b62', walk: { cad: 1.0, sway: 1.3, roll: 1.4, armR: 0.88, out: 11, elbow: 20, drag: 0.06, lean: 1.5, toe: 0.12, wide: 0.012 } },      // round and cheerful, rolling along
];
const LINES = {
  spot: ['Oi! That\'s not your car!', 'There they are! Blue one! No, the OTHER one!', 'Control, I\'ve got eyes on them. Both eyes.', 'Stop! In the name of the, er, police!', 'That\'s them! That\'s the one with the driving!'],
  chase: ['Come back here!', 'I skipped breakfast for this!', 'Slow DOWN! It\'s ten miles an hour in here!', 'I\'m too old for running!', 'Mind the flower beds!', 'You\'ll wake the whole park!', 'My knees! My poor knees!'],
  shoot: ['Stop right there!', 'Hands where I can see them!', 'Hold still a second, would you?', 'Last warning! Well, second to last!'],
  hit: ['Ooh!', 'Oi! I only ironed this today!', 'That stings, that does!', 'Ow! Steady on!'],
  down: ['Oof! Officer down! It\'s me! I\'m the officer!', 'I\'m alright. I\'ll just lie here a minute.', 'Tell my sandwich I love it.', 'Going for a little lie down, Control.'],
  lost: ['Where\'d they go?', 'They were RIGHT here.', 'Lost them, Control. Shall we get chips?', 'Have you looked behind that hedge?', 'Not a peep. Kettle on?'],
};
let quietTill = 0, clock = 0;      // (only one of them at a time has something to say)

// ---------------------------------------------------------------- one of them
// (a bend of two bones: from s to t, l1 then l2, the joint out towards `pole`. a, b: which way each one points)
function twoBone(s, t, l1, l2, pole, a, b) { _d.subVectors(t, s); const d = clamp(_d.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.985); _d.normalize(); const k = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); _e.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  a.copy(_d).multiplyScalar(k).addScaledVector(_e, h); b.copy(_d).multiplyScalar(d).sub(a).normalize(); a.normalize(); }
// how a police officer stands: upright, the feet planted a bit wider than the hips with the toes turned out. When they're aiming it's a proper stance: wider still, the left foot
// half a pace in front, the knees soft (soft: how much, 0 to 1). Stood to attention with their feet together they looked like toy soldiers next to the family
class Stood extends Gait {
  geom() { super.geom(); const l = this.leg[0], kH = this.kH, L = l.LM * 0.997, dx = 0.055 * kH, dz = Math.max(l.ank.z, -0.05 * kH) + 0.025 * kH; this.rise = clamp(Math.sqrt(L * L - dx * dx - dz * dz) - this.V, -0.01 * kH, 0.045 * kH); }
  neutral(foot, x, z, yaw, out) { super.neutral(foot, x, z, yaw, out); const m = (1 - this.moveW) * this._s[0] * this.kH, a = this.c.ak || 0, s = foot.side, f = (0.025 + a * (s > 0 ? 0.10 : -0.10)) * m, w = s * (0.006 + 0.022 * a) * m, sn = Math.sin(yaw), cs = Math.cos(yaw);
    out.x += sn * f + cs * w; out.z += cs * f - sn * w; out.yaw += s * 0.07 * (1 - this.moveW); return out; }
}
const SLOPE = { R: 0.30, L: 0.38 }, TH = { R: 0.45, L: 0.30, r: 0.35, l: 0.35 };      // (how far down from the barrel each hand's fingers point, and how its thumb lies)
class Folk extends Character {
  constructor(g, P, n) {
    super(g.scene, g.room, g.physics, { id: 'pc-' + P.id + n, name: P.name, color: P.color, voicePitch: P.pitch, body: P.body, spawn: [0, 0, 0], motion: false }); Character.ALL.delete(this);      // (the family don't steer round them, or chat to them)
    this.P = P; this.walk = Object.assign({}, WALK, P.walk); this.bank = LINES; this.g = g; this.onAim = 0; this.aimK = 0; this.hands = 1; this.gripK = 0; this.look = null; this.hy = this.hp = 0; this.faded = 1; this.blinkT = 1 + Math.random() * 4; this.shown = true; this._at = V(); this._looked = V(); this.jolt = 0; this.cs = V(); this.lod = 0;
    this.gait = new Stood(this); this.rag.ownLevels = true; const r = this.rag, D = (n) => r.parts[n].def; this.len = { u: D('uArmR').a.distanceTo(D('uArmR').b), l: D('lArmR').a.distanceTo(D('lArmR').b) };
    // (what they're doing with their arms and head goes in between the walk and the body being put where it says)
    r.animate = (dt) => { if (r.mode !== 'ragdoll') this.upper(dt); Ragdoll.prototype.animate.call(r, dt); }; r.armLate = (dt) => this.arms(dt);
  }
  // the chest and the head: turned to what they're aiming at, or looking at; a jolt from a hit
  upper(dt) {
    const r = this.rag, on = this.onAim > 0; if (this.onAim > 0) this.onAim--; this.aimK = clamp(this.aimK + (on ? dt * 5 : -dt * 3.5), 0, 1); const k = this.ak = this.aimK * this.aimK * (3 - 2 * this.aimK), at = on || this.aimK > 0 ? this._at : this.look ? this._looked.copy(this.look) : null;
    let ty = 0, tp = 0; if (at) { const hy = r.root.y + FLOOR.up + r.parts.head.def.center.y, dx = at.x - r.root.x, dz = at.z - r.root.z; ty = Math.atan2(dx, dz) - r.yaw; ty = clamp(Math.atan2(Math.sin(ty), Math.cos(ty)), -1.3, 1.3); tp = clamp(-Math.atan2(at.y - hy, Math.hypot(dx, dz) || 1), -0.5, 0.55); }
    const e = Math.min(1, dt * 9); this.hy += (ty - this.hy) * e; this.hp += (tp - this.hp) * e; const w = clamp(Math.abs(this.hy) * 2 + Math.abs(this.hp) * 3 + k, 0, 1);
    // (side on to it, as you'd stand: the right shoulder forward for one hand, square for two)
    if (k > 0) { const lean = this.hands > 1 ? 0.05 : 0.30; _q.setFromAxisAngle(UP, k * (clamp(this.hy, -0.7, 0.7) * 0.85 + lean)); r.pose.chest.premultiply(_q); }
    if (w > 0.01) { _q.setFromAxisAngle(UP, this.hy).multiply(_q2.setFromAxisAngle(X1, this.hp)); r.pose.head.slerp(_q, w); }
    this.applyFlinch(dt); this.jolt = Math.max(0, this.jolt - dt * 7); this.gripK += ((on ? 1 : 0) - this.gripK) * Math.min(1, dt * 10);
  }
  // THE ARMS, worked out last: the gun hand out to the point and held up where they can see along it, the wrist turned so the barrel's right on it; the other hand round the first, or left to swing
  arms(dt) {
    const r = this.rag, k = this.ak || 0, HP = r.handPose; if (HP) this.fingers(HP); if (!(k > 0.001)) { if (this.wr) { this.wr = false; if (HP) { HP.lArmR.q.identity(); HP.lArmL.q.identity(); } } return; }
    const D = (n) => r.parts[n].def, ch = D('chest'), pe = D('pelvis'), yq = _qy.setFromAxisAngle(UP, -r.yaw);
    const sh = (s, out) => out.copy(D('uArm' + s).a).sub(ch.a).applyQuaternion(r.pose.chest).add(_c.copy(ch.a).sub(pe.a).applyQuaternion(r.pose.pelvis)).add(pe.a);
    const base = _b.set(r.root.x, FLOOR.up + r.bob + r.rootFloor(), r.root.z), to = _a.copy(this._at).sub(base).applyQuaternion(yq);      // (the point, from their feet, the way they're facing)
    const S0 = sh('R', _s), two = this.hands > 1, eye = this.eyeY || (this.eyeY = D('head').center.y - 0.02), L = this.len;
    // the fist: out along the line from between the eyes and the shoulder to the point
    // (two hands: in the middle of the chest and below the chin, both arms nearly straight and the elbows down, a V from the shoulders to the gun. Held up at the face with the
    //  elbows out, the two forearms made one flat bar across it)
    const mid = two ? S0.x + (sh('L', _s2).x - S0.x) * 0.44 : 0, from = _f.set(two ? mid : S0.x * 0.72, S0.y + (eye - S0.y) * (two ? 0.22 : 0.36), two ? (S0.z + _s2.z) / 2 : S0.z), dir = _h.subVectors(to, from).normalize(), reach = (L.u + this.wristL()) * (two ? 0.86 : 0.93) + this.palmL() - this.jolt * 0.07, fist = _p.copy(from).addScaledVector(dir, reach); fist.y += this.jolt * 0.035;
    const A = this.va || (this.va = V()), B = this.vb || (this.vb = V()), F = this.vf || (this.vf = V()), W = this.vw || (this.vw = V()); F.copy(dir);
    // (each hand's middle beside the grip and its fingers a bit downhill, as a grip slopes; the forearm rolled some of the way round, so it isn't all wrung out of the wrist)
    const hk = r.height / 1.75, pl = this.palmL(), aR = SLOPE.R, aL = SLOPE.L; W.copy(fist).addScaledVector(F, -pl * Math.cos(aR)); W.x -= F.z * 0.030 * hk; W.z += F.x * 0.030 * hk; W.y += pl * Math.sin(aR);
    twoBone(S0, W, L.u, this.wristL(), _c.set(two ? -0.30 : -0.35, -1, -0.10), A, B); this.aimTo('uArmR', A, k); this.aimTo('lArmR', B, k, 0.6);
    if (HP) { this.wr = true; this.wristTo('R', F, k); }
    if (two) { const S1 = sh('L', _s); W.copy(fist).addScaledVector(F, -pl * Math.cos(aL)); W.x += F.z * 0.048 * hk; W.z -= F.x * 0.048 * hk; W.y += pl * Math.sin(aL) - 0.014 * hk; twoBone(S1, W, L.u, this.wristL(), _c.set(0.38, -1, -0.1), A, B); this.aimTo('uArmL', A, k); this.aimTo('lArmL', B, k, -0.6); if (HP) this.wristTo('L', F, k); }      // (round the first, palm to palm, thumb up. Left as it came, it was flat under the gun with its thumb hanging down)
  }
  // a hand hanging loose is never flat: each finger curled a little more than the last; closed round the gun, the first finger on the trigger
  fingers(HP) { const g = this.gripK; for (const s of ['R', 'L']) { const h = HP['lArm' + s]; if (!h) continue; const c = clamp(h.curl || 0, 0, 1), k = s === 'R' || this.hands > 1 ? g : 0, m = (a, b) => { const l = a + (1 - a) * c * 0.8; return l + (b - l) * k; };
    h.index = m(0.20, s === 'R' ? 0.48 : 0.80); h.mid = m(0.27, 0.92); h.ring = m(0.32, 0.95); h.pinky = m(0.38, 0.98); h.thumb = m(0.24, s === 'R' ? TH.R : TH.L); h.swing = (s === 'R' ? TH.r : TH.l) * k; } }
  aimTo(n, v, k, roll = 0) { const d = this.rag.parts[n].def; _q.setFromUnitVectors(d.dir, v); if (roll) _q.premultiply(_q2.setFromAxisAngle(v, roll)); this.rag.pose[n].slerp(_q, k); }
  wristL() { const r = this.rag, x = r.handAxes && r.handAxes.lArmR; return this._wl || (this._wl = x ? r.parts.lArmR.def.a.distanceTo(x.wrist) : this.len.l * 0.62); }
  palmL() { return 0.085 * this.rag.height / 1.75; }
  // which way the gun points in the hand, as it was scanned: the barrel along the fingers' line and a bit up from it, the top of it on the thumb's side; its grip level with the
  // middle of the four fingers (not of the whole hand: with the thumb in it too that's higher, and the gun stood up out of the fist)
  fist(s) { const c = this.cs['f' + s]; if (c) return c; const r = this.rag, x = r.handAxes['lArm' + s], f = x.along.clone().normalize(), p = x.palm.clone().normalize(), u = V().crossVectors(p, f).normalize(); if (u.z < 0) u.negate();
    const at = x.wrist.clone().addScaledVector(f, this.palmL()).addScaledVector(p, 0.030 * r.height / 1.75); if (x.f) { let y = 0, n = 0; for (const j in x.f) { y += x.f[j].k.clone().sub(at).dot(u); n++; } at.addScaledVector(u, y / n); } const t = SLOPE[s], f0 = f.clone(); f.multiplyScalar(Math.cos(t)).addScaledVector(u, Math.sin(t)); u.multiplyScalar(Math.cos(t)).addScaledVector(f0, -Math.sin(t)); const right = V().crossVectors(f, u), q = Qt().setFromRotationMatrix(_m.makeBasis(right, u, f.clone().negate()));
    return (this.cs['f' + s] = { q, inv: q.clone().invert(), pos: at.sub(r.parts['lArm' + s].def.center) }); }
  wristTo(s, dir, k) { const n = 'lArm' + s, G = this.fist(s), h = this.rag.handPose[n]; _m.lookAt(_e.set(0, 0, 0), dir, UP); _q.setFromRotationMatrix(_m);      // (barrel, -Z, along dir; +Y up)
    _q2.copy(this.rag.pose[n]).invert().multiply(_q).multiply(G.inv); const a = 2 * Math.acos(Math.min(1, Math.abs(_q2.w))); if (a > 1.35) _q2.slerp(_q3.identity(), 1 - 1.35 / a); h.q.identity().slerp(_q2, k); }

  // ---- what cops.js asks of them
  setIdlePose(t) { if (!this.gait) this.gait = new Stood(this); super.setIdlePose(t); }
  walkPose(dt, v, k) { if (!this.gait) this.gait = new Stood(this); super.walkPose(dt, v, k); }
  aimAt(point, hands = 1) { this._at.copy(point); this.hands = hands; this.onAim = 2; }
  recoil(k = 1) { this.jolt = Math.min(1.5, this.jolt + k); }
  lookAt(p) { this.look = p; }
  hand(s = 'R') { const r = this.rag, i = (r.extraBones || []).findIndex(e => e.kind === 'hand' && e.name === 'lArm' + s); return i < 0 ? r.bones[r.list.indexOf(r.parts['lArm' + s])] : r.bones[r.defs.length + i]; }
  gripAt(s = 'R') { const f = this.fist(s); return { pos: f.pos, quat: f.q }; }
  say(k, force = false) { const L = cop(this, k) || this.bank[k]; if (!L) return super.say(k, force === false ? null : force); if (!force && clock < quietTill) return false; const t = this.pickFrom(L); quietTill = clock + 2.4 + t.length * 0.03; if (said(this, t, (d) => { quietTill = Math.max(quietTill, clock + d + 0.6); this.showLine(t, 3, d); })) return true; this.showLine(t, 3); if (this.g.camera && this.headPos(_h).distanceTo(this.g.camera.getWorldPosition(_a)) < 30) babble(_h, Math.min(14, 4 + Math.floor(t.length / 8)), this.P.pitch); return true; }
  show(on) { this.shown = on; const r = this.rag; r.group.visible = on; this.fx.visible = on; if (!on) { this.bubble.visible = false; this.speakT = 0; for (const s of this.stars) s.visible = false; } else this.fade(1); }
  fade(k) { if (k === this.faded) return; this.faded = k; const m = this.rag.mesh, f = this.see; if (m) { m.material = k < 1 ? f : this.solid; m.visible = k > 0.01; } if (f) f.opacity = k; this.fx.children[0].material.opacity = k; }
  // how much of them is drawn (folk.levels): the same points, fewer triangles
  level(i) { if (i === this.lod || !this.far) return; this.lod = i; this.rag.mesh.geometry = this.far[i]; }
  tick(dt) {
    this.t += dt; if (!this.shown) return; if ((folk.due -= dt) <= 0) folk.levels(); const r = this.rag, p = this.pos, F = FLOOR.at, h = this.headPos(_h);
    this.fx.position.set(p.x, F ? F(p.x, p.z) : 0, p.z); this.bubble.position.set(h.x, h.y + 0.55, h.z); this.bubble.userData.head.copy(h);
    if (this.speakT > 0 && (this.speakT -= dt) <= 0) this.bubble.visible = false;
    if (r.rig && r.rig.lids && (this.blinkT -= dt) < 0.16) { const u = 1 - Math.max(0, this.blinkT) / 0.16; r.rig.lids.set(this.shut ? 1 : this.blinkT <= 0 ? 0 : u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6); if (this.blinkT <= 0) this.blinkT = 2 + Math.random() * 4; }
  }
  dispose() { if (this.gone) return; this.gone = true; Character.ALL.delete(this); const r = this.rag; r.qlod = null; r.dispose(); for (const o of [this.fx, this.bubble, ...this.stars]) o.removeFromParent(); this.bubbleTex.dispose(); this.bubble.material.dispose(); for (const s of this.stars) s.material.dispose(); this.fx.children[0].geometry.dispose(); this.fx.children[0].material.dispose();
    if (r.mesh) { r.mesh.skeleton.dispose(); for (const m of [this.solid, this.see]) if (m) m.dispose(); } const i = folk.all.indexOf(this); if (i >= 0) folk.all.splice(i, 1); }
}

// THE ARMPITS MENDED: under a broad chest a few points of the shirt, a finger's breadth from the arm's own, were left all the chest's; the arm came down and pulled the triangles between
// them out into spikes. Where two neighbours go such different ways, they and those round about them are evened out. A few thousand points, once for each person, while they load
// (a few thousandths of a second at a time, resting in between (Ragdoll.pace), so nothing stops for it)
async function mend(r, g) {
  let t0 = performance.now(); const rest = async () => { if (performance.now() - t0 > 4) { await pace(); t0 = performance.now(); } };
  const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, I = g.index.array, n = P.count, R = 0.15 * r.height / 1.68, J = ['L', 'R'].map(s => r.parts['uArm' + s].def.a), at = new Int32Array(n).fill(-1), key = new Map(), one = []; let m = 0;
  for (let i = 0; i < n; i++) { if (!(i & 1023)) await rest(); const x = P.getX(i), a = J[x > 0 ? 0 : 1]; if (Math.abs(x) < Math.abs(a.x) - 0.6 * R) continue; const y = P.getY(i), z = P.getZ(i), dy = y - a.y + 0.6 * R; if ((x - a.x) ** 2 + dy * dy + (z - a.z) ** 2 > R * R) continue;
    const k = ((Math.round(x * 4e3) + 16384) * 32768 + Math.round(y * 4e3) + 16384) * 32768 + Math.round(z * 4e3) + 16384; let q = key.get(k); if (q === undefined) { key.set(k, q = m++); one.push(i); } at[i] = q; }
  if (!m) return 0; await rest();
  // (who's next to whom, each pair once)
  const E = [], had = new Set(); for (let t = 0; t < I.length; t += 3) { if (!(t % 1536)) await rest(); for (let c = 0; c < 3; c++) { const a = at[I[t + c]], b = at[I[t + (c + 1) % 3]]; if (a < 0 || b < 0 || a === b) continue; const k = a < b ? a * m + b : b * m + a; if (!had.has(k)) { had.add(k); E.push(a, b); } } } await rest();
  // (how much of each bone each has, in a row: there are only a handful of bones round a shoulder)
  const bone = [], col = new Map(); for (const i of one) for (let j = 0; j < 4; j++) if (SW.getComponent(i, j) > 0) { const b = SI.getComponent(i, j); if (!col.has(b)) { col.set(b, bone.length); bone.push(b); } } const B = bone.length;
  let W = new Float32Array(m * B); await rest(); for (let q = 0; q < m; q++) { if (!(q & 1023)) await rest(); for (let j = 0; j < 4; j++) { const v = SW.getComponent(one[q], j); if (v > 0) W[q * B + col.get(SI.getComponent(one[q], j))] = v; } } await rest();
  const k = new Float32Array(m), o = new Float32Array(m); let bad = 0;
  for (let e = 0; e < E.length; e += 2) { let d = 0; const a = E[e] * B, b = E[e + 1] * B; for (let j = 0; j < B; j++) d += Math.abs(W[a + j] - W[b + j]); if (d > 0.84) { k[E[e]] = k[E[e + 1]] = 1; bad++; } } if (!bad) return 0;
  for (let q = 0; q < 6; q++) { o.set(k); for (let e = 0; e < E.length; e += 2) { const a = E[e], b = E[e + 1]; if (o[b] * 0.85 > k[a]) k[a] = o[b] * 0.85; if (o[a] * 0.85 > k[b]) k[b] = o[a] * 0.85; } await rest(); }
  const L = []; for (let i = 0; i < m; i++) if (k[i] > 0.05) L.push(i); const from = new Int32Array(m + 1), N = new Int32Array(E.length); for (const a of E) from[a + 1]++; for (let i = 0; i < m; i++) from[i + 1] += from[i]; const fill = from.slice(0, m); for (let e = 0; e < E.length; e += 2) { N[fill[E[e]]++] = E[e + 1]; N[fill[E[e + 1]]++] = E[e]; }
  let X = W.slice(); for (let q = 0; q < 16; q++) { await rest(); for (const i of L) { const h = 0.7 * k[i], c = h / (from[i + 1] - from[i]), w = i * B; for (let j = 0; j < B; j++) { let v = 0; for (let e = from[i]; e < from[i + 1]; e++) v += W[N[e] * B + j]; X[w + j] = W[w + j] * (1 - h) + v * c; } } const s = W; W = X; X = s; }
  // (the four that count most: as many as a point can have)
  const T = new Map(); let c = 0; for (const i of L) { if (!(c++ & 255)) await rest(); let t = []; for (let j = 0; j < B; j++) { const v = W[i * B + j]; if (v > 0) t.push([bone[j], v]); } t.sort((a, b) => b[1] - a[1]); t = t.slice(0, 4); const s = t.reduce((x, y) => x + y[1], 0); T.set(i, t.map(([b, v]) => [b, v / s])); }
  for (let i = 0; i < n; i++) { if (!(i & 4095)) await rest(); const t = at[i] < 0 ? null : T.get(at[i]); if (t) for (let j = 0; j < 4; j++) { SI.setComponent(i, j, t[j] ? t[j][0] : 0); SW.setComponent(i, j, t[j] ? t[j][1] : 0); } }
  SI.needsUpdate = SW.needsUpdate = true; return bad;
}

// HOW MUCH OF EACH IS DRAWN. Only one of them is ever near enough to see every stitch; the rest are drawn with fewer triangles the further off they are, the furthest giving
// theirs up first if there'd be too many altogether (a headset: under 100,000 for all of them)
const NEAR = [1.9, 5.5, 13], _L = [], _cam = V();
export const folk = {
  n: PEOPLE.length, all: [], pool: [], g: null, loading: null, due: 0, shapes: new Map(),
  ready(g) { if (this.g !== g) this.dispose(); this.g = g; return this.loading || (this.loading = this.build(g).catch(e => { this.loading = null; throw e; })); },
  async build(g) {
    this.had = true; const run = this.run = {}, gone = () => this.run !== run, B = await (await fetch(AT + 'folk.json')).json(), url = (P) => AT + P.id + '.glb'; if (gone()) return; for (const P of PEOPLE) { P.body = B[P.id]; fetchModel(url(P)).catch(() => {}); }
    for (let i = 0; i < HOW_MANY; i++) { const P = PEOPLE[i % PEOPLE.length]; await pace(); if (gone()) return; const c = new Folk(g, P, i); c.show(false); this.all.push(c); await c.rag.loadModel(url(P)); await pace(); if (gone()) return; const e = c.rag.rig && c.rag.rig.lids; if (e) e.set(0); await this.dress(c, url(P)); this.pool.push(c); }      // (e: their eyes are measured now, not at the first blink)
    if (g.renderer && g.camera) { const c = this.pool[0], m = c.rag.mesh; m.material = c.see; const p = g.renderer.compileAsync(c.rag.group, g.camera, g.scene).catch(() => {}); m.material = c.solid; await p; if (gone()) return; }      // (going: its own shader, made now)
    this.sharpen(g, url, gone);
  },
  // (their pictures at full size: on to the chip one at a time as they come, without anybody waiting for it)
  async sharpen(g, url, gone) { for (const P of PEOPLE) { const S = famtex.setOf(url(P)); if (!S) continue; try { await S.hi; } catch (e) { continue; } await pace(); if (gone()) return; await famtex.settle(url(P), g.renderer, pace); if (S.full) S.hi = null; } },      // (the file it came in: not wanted once it's sent)
  // its shape, shared by everybody who's the same person, with the lighter copies out of its file; and its two looks: solid, and going (thinned out dot by dot: nothing to sort)
  async dress(c, url) {
    const m = c.rag.mesh, id = c.P.id; let far = this.shapes.get(id);
    if (!far) { const G = await fetchModel(url), g0 = m.geometry; await pace(); await mend(c.rag, g0); await pace(); far = [g0]; for (let i = 1; i < 4; i++) { const o = G.scene.getObjectByName('far' + i); if (!o) break; const x = new THREE.BufferGeometry(); for (const k in g0.attributes) x.setAttribute(k, g0.attributes[k]); x.setIndex(o.geometry.index); x.boundingSphere = g0.boundingSphere; x.boundingBox = g0.boundingBox; far.push(x); } for (const x of far) x.userData.keep = true; this.shapes.set(id, far); }
    m.geometry = far[0]; c.far = far; c.level(Math.min(2, far.length - 1));
    const f = m.material.clone(); f.onBeforeCompile = m.material.onBeforeCompile; f.customProgramCacheKey = m.material.customProgramCacheKey; f.alphaHash = true; c.solid = m.material; c.see = f; m.userData.folk = true;
  },
  levels() {
    this.due = 0.2; const g = this.g; if (!g || !g.camera) return; g.camera.getWorldPosition(_cam); _L.length = 0; for (const c of this.all) if (c.shown && c.far) { c.off = _cam.distanceTo(c.pos); let i = 0; while (_L[i] && _L[i].off < c.off) i++; _L.splice(i, 0, c); }
    const big = quality.tier === 'high' || quality.tier === 'ultra', k = big ? 2.2 : 1, most = big ? 400000 : 100000; let sum = 0; const n = (c) => c.far[c.want].index.count / 3;
    _L.forEach((c, i) => { const h = (q) => NEAR[q] * k * (c.lod <= q ? 1.08 : 0.92); c.want = Math.min(c.far.length - 1, c.off < h(0) && (big || !i) ? 0 : c.off < h(1) ? 1 : c.off < h(2) ? 2 : 3); sum += n(c); });
    for (let q = 1; q < 3 && sum > most; q++) for (let i = _L.length - 1; i > 0 && sum > most; i--) { const c = _L[i]; if (c.want <= q && c.want < c.far.length - 1) { sum -= n(c); c.want++; sum += n(c); } }
    for (const c of _L) c.level(c.want); this.tris = sum; _L.length = 0;
  },
  make(i, o = {}) { const id = PEOPLE[((i % PEOPLE.length) + PEOPLE.length) % PEOPLE.length].id, L = this.pool; let k = L.findIndex(c => c.P.id === id); if (k < 0) k = 0; const c = L.splice(k, 1)[0]; if (!c) throw new Error('folk: only ' + HOW_MANY + ' of them'); join(c); c.show(true); return c; },
  dispose() { const w = this.g && this.g.physics && this.g.physics.world; this.g = this.loading = this.run = null; for (const c of [...this.all]) c.dispose();
    if (w) w.addBodyEvent.body = w.removeBodyEvent.body = null;      // (cannon remembers the last body put in and taken out: enough to keep one whole person in memory)
    this.all.length = this.pool.length = 0; for (const L of this.shapes.values()) for (const x of L) { x.userData.keep = false; x.dispose(); } this.shapes.clear(); if (this.had) for (const P of PEOPLE) forgetModel(AT + P.id + '.glb'); this.had = false; },
};
onLeave(() => folk.dispose());
