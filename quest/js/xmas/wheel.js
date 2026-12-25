// HOW YOU DRIVE IN A HEADSET, and the switch in the car that changes it (phones and computers never see any of this: they drive as they always have).
//
//   AUTOMATIC   the left stick: forward to go, back to stop and reverse, sideways to steer. A trigger's the horn. (what it is until you change it)
//   MANUAL      squeeze with a hand by the rim and you've got hold of the wheel: turn it with one hand or two, let go and take hold again further round. Let go
//               altogether and it comes back to the middle by itself, quicker the faster you're going. Right trigger: go, the further you pull the faster.
//               Left trigger: brake, and once you've stopped, back. The middle of the wheel's the horn
//   THE SWITCH  clipped on the air vent to the right of the wheel, two big buttons with the one that's on lit up: touch it with a finger, or point and pull the
//               trigger (that only when you're all but stopped, so honking at someone never changes it). It's remembered on that headset
//   THE CARD    what does what, up as you get in and whenever you change it. Off to your left, over the empty seat, so you can see out of the windscreen. It goes once you set off
//
// Driving (drive.js) owns it: into(car) and out(); each picture read() (what the hands and triggers say), rim() (how far round the wheel's drawn), then update()
// once the car and you have moved (the hands put on the rim, the switch, the card). takes(hand): this trigger pull isn't the horn's.
import * as THREE from 'three';
import * as V from './vrcards.js';
import { sheet, quiet, pad, arrows } from './vrparts.js';
import { fingerTip } from '../player.js';

const KEY = 'xm_wheel', LOCK = 2.0, RATIO = 2.6, NEAR = 0.095, FAR = 0.25, clamp = THREE.MathUtils.clamp, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a));      // (LOCK: as far as it goes round, either way: about what two hands can do without letting go)
// each wheel's rim, about its hub (carsin.py): how big, and how far down its flat bottom is; and where its switch goes, in the car's own frame
const RIM = { captur: { R: 0.1645, flat: 0.138 }, ecosport: { R: 0.1695 }, juke: { R: 0.1645, flat: 0.128 }, bmw: { R: 0.166 } };
export const SWITCH = { captur: [-0.654, 1.004, 0.390], ecosport: [-0.644, 1.012, 0.385], juke: [-0.654, 1.006, 0.390], bmw: [-0.665, 0.985, 0.450] };
// where the card is from your eyes: how far round towards the other seat, how far down, how far off, and how big it's drawn. (Left of the sat nav, above the turbo lever, in front of the far pillar)
const SIDE = { round: 0.855, down: 0.157, far: 0.8, k: 0.81 };
const SW = { w: 0.132, h: 0.094, bw: 0.122, bh: 0.041, y: 0.0225 };
// a fist round the rim, in the hand model's own frame (worked out from its bones: the line the fingers close round, the middle of it, which way the knuckles point). The left one: the right's its mirror
const FIST = { left: {}, right: {} }; { const a = new THREE.Vector3(0.105, -0.848, 0.52).normalize(), f = new THREE.Vector3(0, -0.522, -0.851); f.addScaledVector(a, -f.dot(a)).normalize(); for (const [k, m] of [['left', 1], ['right', -1]]) { const F = FIST[k], x = new THREE.Vector3(m, 1, 1); F.at = new THREE.Vector3(0.0096, -0.046, 0.0197).multiply(x); F.a = a.clone().multiply(x); F.f = f.clone().multiply(x); F.n = m > 0 ? new THREE.Vector3().crossVectors(F.a, F.f) : new THREE.Vector3().crossVectors(F.f, F.a); F.inv = new THREE.Matrix4().makeBasis(F.a, F.n, F.f).transpose(); } }
export const HOLD = { thumb: 0.45, index: 0.79, middle: 0.78, ring: 0.73, pinky: 0.64 }, WRIST = 0.557 /* (how far off the knuckles' line its forearm comes out) */, FINGER = { thumb: 0.8, index: 0, middle: 0.92, ring: 0.96, pinky: 0.96 };
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _a = new THREE.Vector3(), _f = new THREE.Vector3(), _n = new THREE.Vector3(), _t = new THREE.Vector3(), _ac = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), ONE = new THREE.Quaternion();

export const padOf = (h) => (h.source && !h.isHand && h.source.gamepad && h.source.gamepad.buttons) || null;
export const val = (b, i) => (b && b[i] ? Math.max(b[i].value || 0, b[i].pressed && !b[i].value ? 1 : 0) : 0);
// the middle of a hand's fist, in the world (and which way round it's made: turbo.js takes hold the same way)
export function fist(h, out) { const F = FIST[h.handedness]; return out ? out.copy(F.at).applyMatrix4(h.grip.matrixWorld) : F; }
// a spot on the rim, so far round it (the wheel's own frame, 0 on the driver's left), and which way the rim's going there
function rimAt(R, a, out, along) { const at = (q, o) => { let x = Math.cos(q) * R.R, y = Math.sin(q) * R.R; if (R.flat) { const d = y + R.flat; y = -R.flat + 0.5 * (d + Math.sqrt(d * d + 0.000324)); } return o.set(x, y, 0); }; if (along) { at(a + 0.02, along); at(a - 0.02, out); along.sub(out).normalize(); } return at(a, out); }

export class Wheel {
  constructor(D) {
    this.D = D; this.car = null; this.turn = 0; this.off = 0; this.idle = 9; this.t = 0; this.said = {}; this.cardT = 0; this.poses = {}; this.hot = -1; this.down = -1; this.downT = -9;
    this.arms = { left: { side: 'left' }, right: { side: 'right' } }; for (const A of Object.values(this.arms)) { A.pos = new THREE.Vector3(); A.quat = new THREE.Quaternion(); A.pose = { ...HOLD }; A.k = 0; A.own = ''; }
    try { this.manual = localStorage.getItem(KEY) === 'manual'; } catch (e) { this.manual = false; }
  }
  arm(h) { return this.arms[h.handedness] || null; }
  holds(h) { const A = this.arm(h); return !!(A && A.hold) || this.D.turbo.holds(h); }      // (busy: with the wheel or the turbo lever)
  // what's on your wrist, while you're driving (vrhouse.js)
  get keys() { const c = this.D.now; return c && c.keys ? c.keys : this.manual ? [['Squeeze the wheel', 'steer'], ['Right trigger', 'go'], ['Left trigger', 'brake, back'], ['Middle of wheel', 'horn'], ['Turbo lever', 'pull: 2x, 3x'], ['A or X', 'get out'], ['Y', 'menu']] : [['Left stick forward', 'go'], ['Left stick back', 'stop, reverse'], ['Left stick sideways', 'steer'], ['Trigger', 'horn'], ['Turbo lever', 'pull: 2x, 3x'], ['A or X', 'get out'], ['Y', 'menu']]; }
  // (nose up against something: how to get off it)
  stuck(ahead, man) { return man ? (ahead ? 'Pull the left trigger to go back' : 'Pull the right trigger to go forward') : ahead ? 'Pull the stick back to reverse' : 'Push the stick forward'; }

  // ---------------------------------------------------------------- in and out of a car (a headset only)
  into(car) {
    if (!car.steerG) return; this.out(); this.car = car; this.R = RIM[car.C.like || car.id] || RIM.captur; this.turn = car.rim.rotation.z; this.off = 0; this.idle = 9; for (const A of Object.values(this.arms)) A.own = 'let';      // (a trigger that's down already has to be let go of first)
    for (const A of Object.values(this.arms)) (A.elbow = A.elbow || new THREE.Vector3()).set(car.C.eye[0] - car.C.steer[0] + (A.side === 'left' ? 0.22 : -0.22), car.C.eye[1] - car.C.steer[1] - 0.5, car.C.eye[2] - car.C.steer[2]).applyQuaternion(_q.copy(car.steerG.quaternion).invert());
    if (!this.sw) this.make(); const e = car.C.eye, s = car.C.switch || SWITCH[car.id] || SWITCH.captur; this.sw.position.set(...s); this.sw.quaternion.setFromRotationMatrix(_m.lookAt(_v.set(...e), _p.set(...s), THREE.Object3D.DEFAULT_UP)); car.body.add(this.sw); this.paint();
    { const g = e[0] > 0 ? -1 : 1, q = SIDE.far * Math.cos(SIDE.down); this.card.position.set(e[0] + g * Math.sin(SIDE.round) * q, e[1] - Math.sin(SIDE.down) * SIDE.far, e[2] + Math.cos(SIDE.round) * q); this.card.quaternion.setFromRotationMatrix(_m.lookAt(_v.set(...e), this.card.position, THREE.Object3D.DEFAULT_UP)); this.card.scale.setScalar(SIDE.k); } car.body.add(this.card); this.tell(this.told ? 9 : 14); this.told = true;
  }
  out() { if (!this.car) return; this.letGo(true); this.car.rim.rotation.z = this.car.st * RATIO; this.car = null; this.sw.removeFromParent(); this.card.removeFromParent(); const p = this.D.g.player; if (p.handPose === this.poses) p.handPose = null; }
  dispose() { this.out(); if (!this.sw) return; for (const o of [this.sw, this.card]) o.traverse(q => { if (q.isMesh) { q.geometry.dispose(); if (q.material.map) q.material.map.dispose(); q.material.dispose(); } }); this.sw = this.card = null; }
  // the hands off the wheel and the feet off the pedals: a menu's up, the headset's come off, you're getting out. now: this instant (nothing's going to move for a bit)
  letGo(now = false) { this.D.turbo.letGo(now); for (const h of this.D.g.player.hands) { const A = this.arm(h); if (A) A.root = h.ctrlHand && h.ctrlHand.root; } for (const A of Object.values(this.arms)) { this.drop(A); A.own = 'let'; A.pull = 0; if (now && A.k) { A.k = 0; this.home(A); } } this.stop = 0; }
  drop(A) { if (!A.hold) return; A.hold = false; const P = this.D.g.player.handPose; if (P && P[A.side] === A.pose) P[A.side] = null; this.again(); }
  home(A) { if (A.root) { A.root.position.set(0, 0, 0); A.root.quaternion.identity(); } }
  // (one's taken hold or let go: whoever's still holding carries on from how it is now)
  again() { for (const A of Object.values(this.arms)) if (A.hold) A.at = this.turn; }

  // ---------------------------------------------------------------- the hands and the triggers: { x: -1 (left) to 1, y: -1 (back) to 1 }, or null when it's automatic
  read(dt, lock) {
    this.t += dt; const c = this.car, p = this.D.g.player, T = this.arms; if (!c) return null; if (lock) { this.letGo(); if (!this.manual) return null; }
    if (!this.manual) { this.grope(p); return null; }
    if (!lock) { this.hands(p, c); for (const h of p.hands) this.trigger(h, dt); }
    let n = 0, want = 0; for (const A of [T.left, T.right]) if (A.hold) { n++; want += A.at; }
    if (n) { want /= n; if (Math.abs(want) > LOCK && !this.full) for (const h of p.hands) if (T[h.handedness] && T[h.handedness].hold) h.pulse(0.5, 25); this.full = Math.abs(want) > LOCK - (this.full ? 0.06 : 0); this.turn = clamp(want, -LOCK, LOCK); this.idle = 0; }      // (you feel it come up against the end)
    else { this.idle += dt; const k = clamp((this.idle - 0.22) / 0.4, 0, 1), r = (0.7 + 0.5 * Math.abs(c.v)) * k * dt; this.turn -= clamp(this.turn, -r, r); }      // (a moment first: long enough to take hold again further round)
    // the pedals. Left to stop: a moment stood still before it goes back, so stopping doesn't end up as reversing
    const go = T.right.pull || 0; let back = T.left.pull || 0; if (!back) this.stop = 0; else if (c.v > 0.25) this.stop = 0.4; else if (this.stop > 0 && c.v <= 0.02) { this.stop -= dt; back = 0; if (this.stop > 0) return { x: this.turn / LOCK, y: 0 }; }
    // (going along with nobody holding the wheel, or pushing the stick as if it were still automatic: said, not too often)
    this.loose = go > 0.15 && !n ? (this.loose || 0) + dt : 0; if (this.loose > 0.7) this.tip('hold', 'Hold the wheel to steer: squeeze the side button by it', 14); const y = Math.abs(this.D.inp.y); this.push = y > 0.6 && !go && !back && !lock ? (this.push || 0) + dt : 0; if (this.push > 0.6 && this.t - (this.said.card || -99) > 10) { this.said.card = this.t; this.tell(8); }
    return { x: this.turn / LOCK, y: back ? -back : go };
  }
  tip(k, text, every) { if (this.t - (this.said[k] || -99) < every) return; this.said[k] = this.t; this.D.say(text); }
  // (automatic, and somebody's taken hold of the wheel: told once that there's a way to)
  grope(p) { if (this.said.grope || this.cardT > 0) return; for (const h of p.hands) if (h.tracked && val(padOf(h), 1) > 0.6 && this.reach(h) < 0.07) { this.tip('grope', 'Want to steer with the wheel? Press MANUAL, on your right', 0); return; } }
  // how far a hand (the middle of its fist) is off the rim. _v: where it is, in the wheel's own frame, stood still
  reach(h) { const c = this.car; _v.copy(FIST[h.handedness].at).applyMatrix4(h.grip.matrixWorld).applyMatrix4(_inv.copy(c.steerG.matrixWorld).invert()); const a = Math.atan2(_v.y, _v.x) - this.turn; rimAt(this.R, a, _p).applyAxisAngle(_z, this.turn); return _p.distanceTo(_v); }
  hands(p, c) {
    c.steerG.updateWorldMatrix(true, false); for (const h of p.hands) {
      const A = this.arm(h), b = padOf(h); if (!A) continue; A.root = h.ctrlHand && h.ctrlHand.root; const sq = val(b, 1); if (this.D.g.dream && this.D.g.dream.busy(h)) { this.drop(A); continue; }      // (the dream: that hand's got a gun in it)
      if (!b || !h.tracked || sq < (A.hold ? 0.3 : 0.55) || this.D.turbo.holds(h)) { this.drop(A); continue; }
      const d = this.reach(h), a = Math.atan2(_v.y, _v.x);
      if (!A.hold) { if (d > NEAR) continue;      // (squeezed first and then brought to the rim does as well: that's how you'd work round it, hand over hand)
        A.hold = true; A.a = a; A.on = turnTo(a - this.turn); A.w = null; rimAt(this.R, A.on, _p, _t); _t.applyAxisAngle(_z, this.turn); _a.copy(FIST[A.side].a).transformDirection(h.grip.matrixWorld).transformDirection(_inv); A.flip = _a.dot(_t) * (A.side === 'left' ? -1 : 1) < -0.3 ? -1 : 1; h.pulse(0.45, 30); this.again(); continue; }      // (flip: hold of it from the inside, upside down from the usual)
      if (Math.hypot(_v.x, _v.y) > 0.05) { A.at += turnTo(a - A.a); A.a = a; }
      rimAt(this.R, A.on, _p).applyAxisAngle(_z, this.turn); if (_p.distanceTo(_v) > FAR) this.drop(A);      // (gone right off it)
    }
  }
  // a trigger. Whose a pull is gets settled as it begins, and it's theirs till it's let go of: the sat nav's or the switch's if that's what it was pointed at (or a finger's up at it) and the hand's not on the wheel, else the car's
  trigger(h, dt) {
    const A = this.arm(h), b = padOf(h), N = this.D.nav; if (!A) return; const v = h.tracked && !(this.D.g.dream && this.D.g.dream.busy(h)) ? val(b, 0) : 0; A.pull = 0; if (v < 0.05) { A.own = ''; return; } if (this.D.turbo.by(h) === 'trigger') A.own = 'let'; if (A.own === 'let') return;
    const near = !!(N.car && N.arm[A.side] && N.arm[A.side].near); if (!A.own) { A.own = A.hold || this.D.turbo.holds(h) ? 'car' : near || (N.car && N.aim(h)) ? 'nav' : this.point(h) >= 0 ? 'switch' : this.D.turbo.point(h) ? 'turbo' : 'car'; A.did = false; A.t = 0; } A.t += dt;
    if (A.own === 'switch') { if (!A.did && b[0].pressed) { A.did = true; const i = this.point(h); if (i >= 0) this.set(i === 1, h, i); A.own = 'let'; } return; }
    if (A.own === 'turbo') { if (b[0].pressed) { this.D.turbo.next(h); A.own = 'let'; } return; }
    if (A.own === 'nav') { if (!A.did && b[0].pressed) { A.did = true; const was = N.pressT; N.trigger(h); A.hit = N.pressT !== was; } if (A.did && !A.hit && !near && A.t > 0.5) { A.own = 'car'; A.t = 0; } return; }      // (pointed at the map, not at a button, and kept pulled: they're after going, not after the sat nav. It comes on gently)
    A.pull = Math.pow(clamp((v - 0.06) / 0.88, 0, 1), 1.2) * clamp(0.25 + A.t * 3, 0, 1);
  }
  // (drive.js, a trigger going down when it's the horn's as a rule: true if it isn't this time)
  takes(h) { if (!this.car) return false; if (this.manual) return true; if (this.holds(h)) return true; const i = this.point(h); if (i < 0) return this.D.turbo.takes(h); this.set(i === 1, h, i); return true; }

  // how far round the wheel's drawn: just as far as the hands have it, or (automatic) as far as the road wheels say
  rim(car, dt) { if (car !== this.car) return car.st * RATIO; if (this.manual) return this.turn; this.off *= Math.exp(-6 * dt); if (Math.abs(this.off) < 0.002) this.off = 0; return this.turn = car.st * RATIO + this.off; }

  // ---------------------------------------------------------------- the switch
  set(manual, hand, i) {
    this.down = i; this.downT = this.t; this.D.nav.click(); if (hand) hand.pulse(0.7, 45); const was = this.manual; if (was !== manual) { this.letGo(); this.manual = manual; try { localStorage.setItem(KEY, manual ? 'manual' : 'auto'); } catch (e) {} if (!manual) this.off = this.turn - this.car.st * RATIO; this.said.hold = this.said.card = undefined; }
    this.paint(); this.tell(10);
  }
  // which of its buttons a hand's pointing at, if pulling the trigger would change it (-1: not). Only when you're all but stopped
  point(h) { const c = this.car; if (!c || !h.ctrl || h.isHand || Math.abs(c.v) > 1.5) return -1; h.ctrl.updateWorldMatrix(true, false); const e = h.ctrl.matrixWorld.elements; _ray.origin.set(e[12], e[13], e[14]); _ray.direction.set(-e[8], -e[9], -e[10]).normalize(); _ray.applyMatrix4(_m.copy(this.sw.matrixWorld).invert()); if (_ray.direction.z >= 0 || _ray.origin.z <= 0) return -1; _ray.at(-_ray.origin.z / _ray.direction.z, _v); const i = this.button(_v.x, _v.y, 0.004); return i === (this.manual ? 0 : 1) ? i : -1; }
  button(x, y, slack) { if (Math.abs(x) > SW.bw / 2 + slack) return -1; for (const i of [0, 1]) if (Math.abs(y - (i ? -SW.y : SW.y)) < SW.bh / 2 + (slack > 0.002 ? 0.002 : slack)) return i; return -1; }
  make() {
    const S = this.sw = new THREE.Group(); S.name = 'manual or automatic'; const box = (w, h, r, d, z0) => { const g = new THREE.ExtrudeGeometry(V.roundRectShape(w, h, r), { depth: d, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, z0); return g; };
    // its case, and the arm that clips it on the vent
    const parts = [box(SW.w, SW.h, 0.011, 0.012, -0.0165), new THREE.CylinderGeometry(0.0085, 0.0105, 0.1, 14).rotateX(Math.PI / 2 - 0.35).translate(0, -0.012, -0.062).toNonIndexed()], n = parts.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of parts) { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; g.dispose(); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); S.add(new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.55 })));
    this.faces = [0, 1].map(i => { const g = box(SW.bw - 0.0024, SW.bh - 0.0024, 0.007, 0.006, -0.0072), p = g.attributes.position, u = g.attributes.uv, q = g.attributes.normal; for (let k = 0; k < p.count; k++) { const e = q.getZ(k) > 0.5 ? 1 : 0.985; u.setXY(k, p.getX(k) / SW.bw * e + 0.5, p.getY(k) / SW.bh * e + 0.5); } const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: V.paint(SW.bw, SW.bh, () => {}, 4200), toneMapped: false, fog: false })); m.position.y = i ? -SW.y : SW.y; S.add(m); return m; }); S.traverse(quiet);
    this.card = sheet(V.paint(CW, CH, () => {}, 2300), CW, CH, { r: 0.014, order: 8800 }); this.card.name = 'how to drive'; this.card.visible = false;
  }
  paint() { const k = `${this.manual} ${this.hot}`; if (k === this.key) return; this.key = k; this.faces.forEach((m, i) => redo(m.material.map, SW.bw, SW.bh, 4200, (g, W, H) => { const on = (i === 1) === this.manual, hot = this.hot === i; g.fillStyle = on ? '#16964a' : '#3a4150'; g.fillRect(0, 0, W, H); const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, on ? 'rgba(190,255,160,0.55)' : 'rgba(255,255,255,0.12)'); f.addColorStop(0.55, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H); g.lineWidth = hot ? 4 : 1.6; g.strokeStyle = hot ? '#ffd84a' : on ? '#b9ffcf' : '#5b6577'; V.rr(g, g.lineWidth / 2 + 0.4, g.lineWidth / 2 + 0.4, W - g.lineWidth - 0.8, H - g.lineWidth - 0.8, 6); g.stroke();
      const c = on ? '#fff' : '#aeb8c8'; (i ? ring : stick)(g, 20, H / 2, 12.5, c); g.fillStyle = c; V.fit(g, i ? 'MANUAL' : 'AUTOMATIC', 38, H / 2 + 0.6, W - 45, 17, V.TEXT, 600, 'left'); })); }

  // ---------------------------------------------------------------- the card
  tell(secs) { this.cardT = secs; this.gone = 0; this.card.visible = true; const k = this.manual ? 'm' : 'a'; if (this.shown !== k) { this.shown = k; redo(this.card.material.map, CW, CH, 2300, this.manual ? manualCard : autoCard); } }

  // ---------------------------------------------------------------- each picture, once the car's moved and you with it
  update(dt, lock) {
    const c = this.car, p = this.D.g.player, N = this.D.nav; if (!c) return; c.steerG.updateWorldMatrix(true, false); this.sw.updateWorldMatrix(true, false); const P = N.car ? N.poses : this.poses; if (!lock && !N.car) p.handPose = this.poses; let hot = -1;
    for (const h of p.hands) { const A = this.arm(h); if (!A) continue; A.root = h.ctrlHand && h.ctrlHand.root; this.seat(h, A, dt); if (lock) continue; if (!N.car) P[A.side] = null;
      if (this.D.turbo.holds(h)) { A.ready = A.in = false; continue; } if (A.hold) { A.pose.index = HOLD.index - 0.16 * (1 - val(padOf(h), 0)); P[A.side] = A.pose; A.ready = A.in = false; continue; }
      // a finger up at the switch: out it comes, and in through the front of a button presses it
      if (!fingerTip(A.side, _v)) { A.ready = false; continue; } _p.copy(_v); _v.applyMatrix4(_m.copy(this.sw.matrixWorld).invert()); const { x, y, z } = _v; if (Math.abs(x) < SW.w / 2 + 0.035 && Math.abs(y) < SW.h / 2 + 0.035 && z > -0.04 && z < 0.12) { P[A.side] = FINGER; const i = this.button(x, y, 0.004); if (i >= 0 && z < 0.06) hot = i; if (z > 0.012) A.ready = true; else if (A.ready && z < 0.004) { A.ready = false; if (i >= 0 && this.t - this.downT > 0.3) { this.set(i === 1, h, i); continue; } } } else { A.ready = false; const i = this.point(h); if (i >= 0) hot = i; }
      // the middle of the wheel: the horn (manual, where the triggers are busy)
      if (this.manual) { _inv.copy(c.steerG.matrixWorld).invert(); _p.applyMatrix4(_inv); const tip = Math.hypot(_p.x, _p.y) < 0.062 && _p.z > -0.03 && _p.z < 0.06; _p.copy(FIST[A.side].at).applyMatrix4(h.grip.matrixWorld).applyMatrix4(_inv); const on = tip || (Math.hypot(_p.x, _p.y) < 0.062 && _p.z > -0.055 && _p.z < 0.06); if (on && !A.in) this.D.horn(); A.in = on; } }
    if (hot !== this.hot && this.sw.visible) { this.hot = hot; this.paint(); } this.faces.forEach((m, i) => { m.position.z = i === this.down && this.t - this.downT < 0.2 ? -0.0035 : (i === 1) === this.manual ? -0.0012 : 0; });
    // the card: there till it's had its time, or you've set off (or a menu's up)
    if (this.card.visible) { this.cardT -= dt; if (Math.abs(c.v) > 1.2) this.cardT = Math.min(this.cardT, 0.35); if (lock && p.menuLock) this.cardT = 0; this.gone = Math.min(1, this.gone + dt * 5); const o = this.card.material.opacity = Math.min(this.gone, clamp(this.cardT / 0.35, 0, 1)); if (o <= 0) this.card.visible = false; if (N.sat > 4) N.sat = 4; }      // (what it says about the sat nav waits for this to be read first)
  }
  // a hand that's got hold: drawn on the rim where it took hold, fingers round it, going round with it (the wrist still tips as yours does). It eases on and off
  seat(h, A, dt) {
    if (!A.root) return; if (!A.hold) { if (A.k > 0) { A.k = Math.max(0, A.k - dt * 9); if (!A.k) this.home(A); else { A.root.position.copy(A.pos).multiplyScalar(A.k); A.root.quaternion.copy(ONE).slerp(A.quat, A.k); } } return; }
    const F = FIST[A.side], sg = A.side === 'left' ? -1 : 1, G = this.car.steerG.matrixWorld; h.grip.updateWorldMatrix(true, false); _inv.copy(G).invert(); rimAt(this.R, A.on, _p, _ac); _p.applyAxisAngle(_z, this.turn); _ac.applyAxisAngle(_z, this.turn).multiplyScalar(sg * A.flip);      // (_ac: the way the fingers run along the rim, first to little)
    _a.copy(F.a).transformDirection(h.grip.matrixWorld).transformDirection(_inv); _f.copy(F.f).transformDirection(h.grip.matrixWorld).transformDirection(_inv).applyQuaternion(_q.setFromUnitVectors(_a, _ac)); _n.crossVectors(_ac, _z);
    // how it's tipped round the rim: your forearm comes from about where your elbow'd be (over the top of the wheel too), give or take how your own hand's turned
    _v.copy(A.elbow).sub(_p); const n = sg * clamp(sg * turnTo(Math.atan2(_v.dot(_n), _v.dot(_z)) - Math.PI + sg * WRIST), -0.6, 1), w = n + clamp(turnTo(Math.atan2(_f.dot(_n), _f.dot(_z)) - n), -0.45, 0.45); A.w = A.w == null ? w : A.w + (w - A.w) * Math.min(1, dt * 12);
    _f.copy(_z).multiplyScalar(Math.cos(A.w)).addScaledVector(_n, Math.sin(A.w)); if (sg < 0) _n.crossVectors(_ac, _f); else _n.crossVectors(_f, _ac); _m.makeBasis(_ac, _n, _f).multiply(F.inv); _v.copy(F.at).applyMatrix4(_m); _m.setPosition(_p.sub(_v)); _w.copy(h.grip.matrixWorld).invert().multiply(G).multiply(_m).decompose(A.pos, A.quat, _s);
    A.k = Math.min(1, A.k + dt * 11); A.root.position.copy(A.pos).multiplyScalar(A.k); A.root.quaternion.copy(ONE).slerp(A.quat, A.k);
  }
}

// ---------------------------------------------------------------- the pictures
const CW = 0.42, CH = 0.324, SOFT = '#6d4d3e';
const redo = (t, w, h, px, draw) => { const c = t.image, g = c.getContext('2d'), k = px / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(k, k); draw(g, w * 1000, h * 1000); t.needsUpdate = true; };
// a steering wheel, and a stick
function ring(g, x, y, r, c, lw = 0.24) { g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = c; g.lineWidth = r * lw; g.beginPath(); g.arc(0, 0, r * (1 - lw / 2), 0, 7); g.stroke(); g.lineWidth = r * 0.22; g.beginPath(); g.moveTo(-r * 0.85, 0); g.lineTo(r * 0.85, 0); g.moveTo(0, 0); g.lineTo(0, r * 0.85); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.32, 0, 7); g.fill(); g.restore(); }
function stick(g, x, y, r, c) { g.save(); g.translate(x, y); g.fillStyle = g.strokeStyle = c; g.beginPath(); g.roundRect(-r * 0.8, r * 0.5, r * 1.6, r * 0.42, r * 0.16); g.fill(); g.lineWidth = r * 0.26; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, r * 0.5); g.lineTo(r * 0.24, -r * 0.35); g.stroke(); g.beginPath(); g.arc(r * 0.3, -r * 0.5, r * 0.4, 0, 7); g.fill(); g.restore(); }
// a mitten, holding on (side: -1 the left hand's)
function mitten(g, x, y, s, side) { g.save(); g.translate(x, y); g.scale(s * -side, s); const f = g.createLinearGradient(-16, -18, 16, 22); f.addColorStop(0, '#d8344a'); f.addColorStop(1, '#8f1424'); g.fillStyle = f; g.strokeStyle = 'rgba(70,10,20,0.55)'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(-17, -19, 31, 36, 13); g.fill(); g.stroke(); g.beginPath(); g.ellipse(9, -15, 7, 12, 0.7, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff6e8'; g.strokeStyle = 'rgba(120,80,60,0.5)'; g.beginPath(); g.roundRect(-16, 14, 27, 11, 5); g.fill(); g.stroke(); g.restore(); }
function page(g, W, H, big, small) { V.paper(g, W, H, { r: 14, inset: 7 }); g.fillStyle = V.RED; V.fit(g, big, W / 2, 37, W - 60, 40, V.TITLE, 700); g.fillStyle = SOFT; V.fit(g, small, W / 2, 66, W - 60, 17, V.TEXT, 600); g.strokeStyle = 'rgba(120,80,40,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(22, 240); g.lineTo(W - 22, 240); g.stroke(); g.fillStyle = V.INK; V.fit(g, 'Change it: the switch on your right', 24, 262, W * 0.6, 17, V.TEXT, 600, 'left'); g.fillStyle = V.RED; V.fit(g, 'A or X: get out', W - 24, 262, W * 0.32, 17, V.TEXT, 600, 'right'); g.fillStyle = V.INK; V.fit(g, 'Want to go faster?', 24, 291, W * 0.36, 17, V.TEXT, 600, 'left'); g.fillStyle = V.RED; V.fit(g, 'Pull back TURBO, on your left', W - 24, 291, W * 0.54, 17, V.TEXT, 700, 'right'); }
function manualCard(g, W, H) {
  page(g, W, H, 'Manual', 'You steer with the wheel'); pad(g, 76, 117, 0.47, 'left', 'trigger'); pad(g, W - 76, 117, 0.47, 'right', 'trigger'); ring(g, W / 2, 134, 46, '#2c2f36', 0.2); mitten(g, W / 2 - 43, 131, 0.92, -1); mitten(g, W / 2 + 43, 131, 0.92, 1);
  for (const [x, a, b] of [[76, 'BRAKE, BACK', 'Left trigger'], [W / 2, 'STEER', 'Squeeze to hold it'], [W - 76, 'GO', 'Right trigger']]) { g.fillStyle = V.RED; V.fit(g, a, x, 205, 122, 23, V.TEXT, 600); g.fillStyle = V.INK; V.fit(g, b, x, 225, 134, 16, V.TEXT, 600); }
}
function autoCard(g, W, H) {
  page(g, W, H, 'Automatic', 'You drive with the left stick'); pad(g, 100, 137, 0.5, 'left', 'stick'); arrows(g, 91, 138, 40, [0, Math.PI, -Math.PI / 2, Math.PI / 2], V.RED, 0.62);
  [['GO', 'stick forward'], ['STOP, BACK', 'stick back'], ['STEER', 'stick sideways'], ['HORN', 'a trigger']].forEach(([a, b], i) => { const y = 105 + i * 36; g.fillStyle = V.RED; V.fit(g, a, 178, y, 112, 21, V.TEXT, 600, 'left'); g.fillStyle = V.INK; V.fit(g, b, W - 24, y, 118, 18, V.TEXT, 600, 'right'); });
}
