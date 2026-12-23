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
import { Ragdoll, FLOOR } from '../../ragdoll.js';
import { babble } from '../../audio.js';
import { onLeave } from '../../pace.js';

const V = () => new THREE.Vector3(), Qt = () => new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0), X1 = new THREE.Vector3(1, 0, 0);
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _p = V(), _s = V(), _q = Qt(), _q2 = Qt(), _q3 = Qt(), _qy = Qt(), _m = new THREE.Matrix4(), _h = V();
const AT = './assets/dream/', HOW_MANY = 8;
const PEOPLE = [
  { id: 'potts', name: 'Sergeant Potts', pitch: 0.72, color: '#3b5b8c' },
];
const LINES = {
  spot: ['Oi! That\'s not your car!', 'There they are! Blue one! No, the OTHER one!', 'Control, I\'ve got eyes on them. Both eyes.', 'Stop! In the name of the, er, police!', 'That\'s them! That\'s the one with the driving!'],
  chase: ['Come back here!', 'I skipped breakfast for this!', 'Slow DOWN! It\'s ten miles an hour in here!', 'I\'m too old for running!', 'Mind the flower beds!', 'You\'ll wake the whole park!', 'My knees! My poor knees!'],
  shoot: ['Stop right there!', 'Hands where I can see them!', 'Hold still a second, would you?', 'Last warning! Well, second to last!'],
  hit: ['Ooh!', 'Oi! I only ironed this today!', 'That stings, that does!', 'Ow! Steady on!'],
  down: ['Oof! Man down! It\'s me! I\'m the man!', 'I\'m alright. I\'ll just lie here a minute.', 'Tell my sandwich I love it.', 'Going for a little lie down, Control.'],
  lost: ['Where\'d they go?', 'They were RIGHT here.', 'Lost them, Control. Shall we get chips?', 'Have you looked behind that hedge?', 'Not a peep. Kettle on?'],
};
let quietTill = 0, clock = 0;      // (only one of them at a time has something to say)

// ---------------------------------------------------------------- one of them
// (a bend of two bones: from s to t, l1 then l2, the joint out towards `pole`. a, b: which way each one points)
function twoBone(s, t, l1, l2, pole, a, b) { _d.subVectors(t, s); const d = clamp(_d.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.985); _d.normalize(); const k = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); _e.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  a.copy(_d).multiplyScalar(k).addScaledVector(_e, h); b.copy(_d).multiplyScalar(d).sub(a).normalize(); a.normalize(); }
class Folk extends Character {
  constructor(g, P, n) {
    super(g.scene, g.room, g.physics, { id: 'pc-' + P.id + n, name: P.name, color: P.color, voicePitch: P.pitch, body: P.body, spawn: [0, 0, 0], motion: false }); Character.ALL.delete(this);      // (the family don't steer round them, or chat to them)
    this.P = P; this.bank = LINES; this.g = g; this.onAim = 0; this.aimK = 0; this.hands = 1; this.gripK = 0; this.look = null; this.hy = this.hp = 0; this.faded = 1; this.blinkT = 1 + Math.random() * 4; this.shown = true; this._at = V(); this._looked = V(); this.jolt = 0; this.cs = V();
    const r = this.rag, D = (n) => r.parts[n].def; this.len = { u: D('uArmR').a.distanceTo(D('uArmR').b), l: D('lArmR').a.distanceTo(D('lArmR').b) };
    // (what they're doing with their arms and head goes in between the walk and the body being put where it says)
    r.animate = (dt) => { if (r.mode !== 'ragdoll') this.upper(dt); Ragdoll.prototype.animate.call(r, dt); }; r.armLate = (dt) => this.arms(dt);
  }
  // the chest and the head: turned to what they're aiming at, or looking at; a jolt from a hit
  upper(dt) {
    const r = this.rag, on = this.onAim > 0; if (this.onAim > 0) this.onAim--; this.aimK = clamp(this.aimK + (on ? dt * 5 : -dt * 3.5), 0, 1); const k = this.ak = this.aimK * this.aimK * (3 - 2 * this.aimK), at = on || this.aimK > 0 ? this._at : this.look ? this._looked.copy(this.look) : null;
    let ty = 0, tp = 0; if (at) { const hy = r.root.y + FLOOR.up + r.parts.head.def.center.y, dx = at.x - r.root.x, dz = at.z - r.root.z; ty = Math.atan2(dx, dz) - r.yaw; ty = clamp(Math.atan2(Math.sin(ty), Math.cos(ty)), -1.3, 1.3); tp = clamp(-Math.atan2(at.y - hy, Math.hypot(dx, dz) || 1), -0.5, 0.55); }
    const e = Math.min(1, dt * 9); this.hy += (ty - this.hy) * e; this.hp += (tp - this.hp) * e; const w = clamp(Math.abs(this.hy) * 2 + Math.abs(this.hp) * 3 + k, 0, 1);
    // (side on to it, as you'd stand: the right shoulder forward for one hand, square for two)
    if (k > 0) { const lean = this.hands > 1 ? 0.12 : 0.30; _q.setFromAxisAngle(UP, k * (clamp(this.hy, -0.7, 0.7) * 0.85 + lean)); r.pose.chest.premultiply(_q); }
    if (w > 0.01) { _q.setFromAxisAngle(UP, this.hy).multiply(_q2.setFromAxisAngle(X1, this.hp)); r.pose.head.slerp(_q, w); }
    this.applyFlinch(dt); this.jolt = Math.max(0, this.jolt - dt * 7); this.gripK += ((on ? 1 : 0) - this.gripK) * Math.min(1, dt * 10);
  }
  // THE ARMS, worked out last: the gun hand out to the point and held up where they can see along it, the wrist turned so the barrel's right on it; the other hand round the first, or left to swing
  arms(dt) {
    const r = this.rag, k = this.ak || 0, HP = r.handPose; if (!(k > 0.001)) { if (this.wr) { this.wr = false; if (HP) { HP.lArmR.q.identity(); HP.lArmL.q.identity(); } } return; }
    const D = (n) => r.parts[n].def, ch = D('chest'), pe = D('pelvis'), yq = _qy.setFromAxisAngle(UP, -r.yaw);
    const sh = (s, out) => out.copy(D('uArm' + s).a).sub(ch.a).applyQuaternion(r.pose.chest).add(_c.copy(ch.a).sub(pe.a).applyQuaternion(r.pose.pelvis)).add(pe.a);
    const base = _b.set(r.root.x, FLOOR.up + r.bob + r.rootFloor(), r.root.z), to = _a.copy(this._at).sub(base).applyQuaternion(yq);      // (the point, from their feet, the way they're facing)
    const S0 = sh('R', _s), two = this.hands > 1, eye = this.eyeY || (this.eyeY = D('head').center.y - 0.02), L = this.len;
    // the fist: out along the line from between the eyes and the shoulder to the point
    const from = _f.set(S0.x * (two ? 0.35 : 0.72), S0.y + (eye - S0.y) * 0.42, S0.z), dir = _h.subVectors(to, from).normalize(), reach = (L.u + this.wristL()) * (two ? 0.84 : 0.96) + this.palmL() - this.jolt * 0.07, fist = _p.copy(from).addScaledVector(dir, reach); fist.y += this.jolt * 0.035;
    const A = this.va || (this.va = V()), B = this.vb || (this.vb = V()), F = this.vf || (this.vf = V()), W = this.vw || (this.vw = V()); F.copy(dir); const wrist = W.copy(fist).addScaledVector(F, -this.palmL());
    twoBone(S0, wrist, L.u, this.wristL(), _c.set(-0.55, -1, -0.15), A, B); this.aimTo('uArmR', A, k); this.aimTo('lArmR', B, k);
    if (HP) { this.wr = true; this.wristTo('R', F, k); }
    if (two) { const S1 = sh('L', _s); twoBone(S1, _p.copy(fist).addScaledVector(F, -this.palmL() * 0.7).add(_c.set(0.035, -0.045, 0)), L.u, this.wristL(), _c.set(0.6, -1, -0.1), A, B); this.aimTo('uArmL', A, k); this.aimTo('lArmL', B, k); }
    if (HP) { const g = this.gripK; for (const s of two ? ['R', 'L'] : ['R']) { const h = HP['lArm' + s]; h.curl = Math.max(h.curl || 0, (s === 'R' ? 0.86 : 0.7) * g); h.mid = Math.max(h.mid || 0, 0.9 * g); if (s === 'R') h.index = 0.5 * g; } }
  }
  aimTo(n, v, k) { const d = this.rag.parts[n].def; _q.setFromUnitVectors(d.dir, v); this.rag.pose[n].slerp(_q, k); }
  wristL() { const r = this.rag, x = r.handAxes && r.handAxes.lArmR; return this._wl || (this._wl = x ? r.parts.lArmR.def.a.distanceTo(x.wrist) : this.len.l * 0.62); }
  palmL() { return 0.085 * this.rag.height / 1.75; }
  // which way the gun points in the hand, as it was scanned: the barrel along the fingers' line, the top of it on the thumb's side
  fist(s) { const c = this.cs['f' + s]; if (c) return c; const r = this.rag, x = r.handAxes['lArm' + s], f = x.along.clone().normalize(), p = x.palm.clone().normalize(), u = V().crossVectors(p, f).normalize(); if (u.z < 0) u.negate(); const right = V().crossVectors(f, u), q = Qt().setFromRotationMatrix(_m.makeBasis(right, u, f.clone().negate()));
    return (this.cs['f' + s] = { q, inv: q.clone().invert(), pos: x.wrist.clone().addScaledVector(f, this.palmL()).addScaledVector(p, 0.030 * r.height / 1.75).sub(r.parts['lArm' + s].def.center) }); }
  wristTo(s, dir, k) { const n = 'lArm' + s, G = this.fist(s), h = this.rag.handPose[n]; _m.lookAt(_e.set(0, 0, 0), dir, UP); _q.setFromRotationMatrix(_m);      // (barrel, -Z, along dir; +Y up)
    _q2.copy(this.rag.pose[n]).invert().multiply(_q).multiply(G.inv); const a = 2 * Math.acos(Math.min(1, Math.abs(_q2.w))); if (a > 1.35) _q2.slerp(_q3.identity(), 1 - 1.35 / a); h.q.identity().slerp(_q2, k); }

  // ---- what cops.js asks of them
  aimAt(point, hands = 1) { this._at.copy(point); this.hands = hands; this.onAim = 2; }
  recoil(k = 1) { this.jolt = Math.min(1.5, this.jolt + k); }
  lookAt(p) { this.look = p; }
  hand(s = 'R') { const r = this.rag, i = (r.extraBones || []).findIndex(e => e.kind === 'hand' && e.name === 'lArm' + s); return i < 0 ? r.bones[r.list.indexOf(r.parts['lArm' + s])] : r.bones[r.defs.length + i]; }
  gripAt(s = 'R') { const f = this.fist(s); return { pos: f.pos, quat: f.q }; }
  say(k, force = false) { const L = this.bank[k]; if (!L) return super.say(k, force === false ? null : force); if (!force && clock < quietTill) return false; const t = this.pickFrom(L); quietTill = clock + 2.4 + t.length * 0.03; this.showLine(t, 3); if (this.g.camera && this.headPos(_h).distanceTo(this.g.camera.getWorldPosition(_a)) < 30) babble(_h, Math.min(14, 4 + Math.floor(t.length / 8)), this.P.pitch); return true; }
  show(on) { this.shown = on; const r = this.rag; r.group.visible = on; this.fx.visible = on; if (!on) { this.bubble.visible = false; this.speakT = 0; for (const s of this.stars) s.visible = false; } else this.fade(1); }
  fade(k) { if (k === this.faded) return; this.faded = k; const m = this.rag.mesh, f = this.see; if (m) { m.material = k < 1 ? f : this.solid; m.visible = k > 0.01; } if (f) f.opacity = k; this.fx.children[0].material.opacity = k; }
  tick(dt) {
    this.t += dt; if (!this.shown) return; const r = this.rag, p = this.pos, F = FLOOR.at, h = this.headPos(_h);
    this.fx.position.set(p.x, F ? F(p.x, p.z) : 0, p.z); this.bubble.position.set(h.x, h.y + 0.55, h.z); this.bubble.userData.head.copy(h);
    if (this.speakT > 0 && (this.speakT -= dt) <= 0) this.bubble.visible = false;
    if (r.rig && r.rig.lids && (this.blinkT -= dt) < 0.16) { const u = 1 - Math.max(0, this.blinkT) / 0.16; r.rig.lids.set(this.shut ? 1 : this.blinkT <= 0 ? 0 : u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6); if (this.blinkT <= 0) this.blinkT = 2 + Math.random() * 4; }
  }
  dispose() { if (this.gone) return; this.gone = true; Character.ALL.delete(this); const r = this.rag; r.qlod = null; r.dispose(); for (const o of [this.fx, this.bubble, ...this.stars]) o.removeFromParent(); this.bubbleTex.dispose(); this.bubble.material.dispose(); for (const s of this.stars) s.material.dispose(); this.fx.children[0].geometry.dispose(); this.fx.children[0].material.dispose();
    if (r.mesh) { r.mesh.skeleton.dispose(); this.solid.dispose(); this.see.dispose(); } const i = folk.all.indexOf(this); if (i >= 0) folk.all.splice(i, 1); }
}

export const folk = {
  n: PEOPLE.length, all: [], pool: [], g: null, loading: null,
  ready(g) { if (this.g !== g) this.dispose(); this.g = g; return this.loading || (this.loading = this.build(g).catch(e => { this.loading = null; throw e; })); },
  async build(g) {
    const B = await (await fetch(AT + 'folk.json')).json(); for (const P of PEOPLE) P.body = B[P.id];
    for (let i = 0; i < HOW_MANY; i++) { const P = PEOPLE[i % PEOPLE.length], c = new Folk(g, P, i); c.show(false); await c.rag.loadModel(AT + P.id + '.glb'); if (this.g !== g) { c.dispose(); return; } this.dress(c); this.pool.push(c); this.all.push(c); }
    if (g.renderer && g.camera) { const c = this.pool[0]; c.rag.group.visible = true; const m = c.rag.mesh, was = m.material; m.material = c.see; try { await g.renderer.compileAsync(c.rag.group, g.camera, g.scene); } catch (e) {} m.material = was; c.rag.group.visible = false; }      // (going: its own shader, made now)
  },
  // its two looks: solid, and going (thinned out dot by dot: nothing to sort)
  dress(c) { const m = c.rag.mesh, f = m.material.clone(); f.onBeforeCompile = m.material.onBeforeCompile; f.customProgramCacheKey = m.material.customProgramCacheKey; f.alphaHash = true; c.solid = m.material; c.see = f; m.userData.folk = true; },
  make(i, o = {}) { const id = PEOPLE[((i % PEOPLE.length) + PEOPLE.length) % PEOPLE.length].id, L = this.pool; let k = L.findIndex(c => c.P.id === id); if (k < 0) k = 0; const c = L.splice(k, 1)[0]; if (!c) throw new Error('folk: only ' + HOW_MANY + ' of them'); c.show(true); return c; },
  dispose() { for (const c of [...this.all]) c.dispose(); this.all.length = this.pool.length = 0; this.g = this.loading = null; },
};
onLeave(() => folk.dispose());
