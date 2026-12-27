// WHAT GOES ON IN ONE OF THE SQUAD'S HEADS (army.js; the plain going-about of it is raid_mind.js's, the same as a robot's): out of the truck or down a rope, into a line, shields in front, a hand signal, and then after him: rifles from a good way off, down on one
// knee as often as not; shields up close, with a truncheon. And they've nerves, which a robot hasn't: every one of them that's beaten, the rest like it less, and some put their hands up, or wave a white hankie, or leg it.  M.st, on top of raid_mind.js's:
//   seat   sat in something        rope    sliding down one         out     jumping down, and running to where he's meant to be      form   there, waiting for the word
//   shot   rifle up, and off it goes (aim first: a red spot where he's pointing, and you can see him do it)      hands   gun down, hands up      flee    off he goes, and doesn't stop       leave   the same: they've been stood down
import * as THREE from 'three';
import { Mind } from './raid_mind.js'; import { sound } from './army_sound.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), HIT = {}, clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const KIND = {
  swat: { hp: 1, walk: 1.5, run: 3.9, ring: 6.6, reach: 0, wind: 1.05, hurt: 0.06, tall: 1.84, r: 0.42, leave: 11 },
  soldier: { hp: 1, walk: 1.6, run: 4.1, ring: 8.2, reach: 0, wind: 1.15, hurt: 0.07, tall: 1.84, r: 0.42, leave: 11 },
  shield: { hp: 1.7, walk: 1.35, run: 3.4, ring: 3.3, reach: 1.25, wind: 0.95, hurt: 0.11, tall: 1.84, r: 0.45, leave: 11 },
};
const SAY = { 'clank': 'oof', 'wreck': 'thud', 'cut': 'cut', 'creak': 'creak', 'tang': 'shield', 'die': null, 'swipe': 'swipe', 'wind': 'charge', 'growl': 'radio', 'jeer': 'cheer', 'spot': 'radio', 'charge': 'charge' }, OUT = new Set(['seat', 'rope', 'out', 'form', 'hands', 'flee', 'leave']);
const POSE = { fly: 'stand', leave: 'flee' };

export class Trooper extends Mind {
  constructor(R, f, kind, A, easy = false) { super(R, f, kind, easy, A.S, KIND[kind]); this.A = A; this.kind = kind === 'swat' ? 'squad' : kind; this.gun = kind !== 'shield'; this.nerve = rnd(0.55, 1.1) + (kind === 'shield' ? 0.25 : 0); this.st = 'form'; this.seen = true; this.cool = rnd(1.5, 4); this.kneels = Math.random() < 0.5; this.shots = 0; this.spot = V(); this.mark = V(); this.where = null; this.wave = 0; this.quit = false; this.jeers = JEERS; }
  get out() { return OUT.has(this.st) || super.out; }
  sound(id, p, k) { const s = SAY[id]; if (s === undefined) { if (id) sound(id, p, k); } else if (s) sound(s, p, k); }
  says(k, o) { this.A.says(k, o, this); }
  pose(p) { super.pose(POSE[p] || p); }
  over() { this.A.lost(this); }
  // hit, and still stood there: he's not as keen as he was
  reel(secs) { super.reel(secs); if (this.nerve > 0) this.nerve -= 0.18; }
  hold(st, secs) { super.hold(st, st === 'held' ? secs : Math.min(secs, 7)); }

  update(dt) {
    const f = this.f, p = f.pos, R = this.R, S = this.F; if (this.st === 'held' || this.st === 'roped' || this.st === 'thrown') return super.update(dt); this.me();
    // (nothing in his hands, or he's had enough: that's him done)
    // (knocked flying with the gore off: that's him done as well, even if he's not landed yet)
    if (!this.quit && this.st !== 'seat' && this.st !== 'rope' && (f.quits || (!f.own && !this.out && (!f.armed || this.nerve <= 0)))) this.enough(); if (this.quit && f.own) { this.t = Math.min(this.t + dt, 0.2); return; }
    switch (this.st) {
      case 'seat': this.t += dt; return;
      case 'rope': { this.t += dt; const g = this.floor(p.x, p.z) + 0.02, v = Math.min(5.5, this.t * 9); this.high -= v * dt; const s = this.seat; _a.copy(s.pos); _a.y = this.high; if (_a.y - 0.95 <= g) { S.stand(f); p.set(_a.x, g, _a.z); this.set('out'); sound('thud', p, 0.7); if (R.H.fx) R.H.fx.dust(_a.copy(p), 8, 0.7); this.A.off(this); return; } _c.copy(_a); S.sit(f, _c, s.q, 'slide'); return; }
      case 'out': { this.t += dt; this.pose('run'); const q = this.spot, l = Math.hypot(q.x - p.x, q.z - p.z); this.face(l > 0.8 ? Math.atan2(q.x - p.x, q.z - p.z) : this.way, 6, dt); this.walk(q.x, q.z, this.K.run, dt); if (l < 0.5 || this.t > 6 || this.stop > 1.2) { this.stop = 0; this.set('form'); } return; }
      case 'form': { this.t += dt; this.still(dt); this.face(this.way, 5, dt); this.pose(this.A.signal === this ? 'signal' : this.A.drum > 0 && !this.gun ? 'drum' : this.kneels ? 'kneel' : 'stand'); if (this.A.go || this.t > 9) { this.set('come'); this.cool = rnd(0.6, 3.2); } return; }
      case 'hands': { this.t += dt; this.pose('hands'); this.still(dt); this.face(this.way, 4, dt); if (this.t > this.long) { this.set('flee'); } return; }
      case 'leave': case 'flee': return this.flee(dt);
      case 'aim': case 'fire': if (this.gun) return this.shoot(dt); break;
      case 'come': case 'hold': case 'wait': if (this.gun && !R.inside && !R.spent && !f.own) return this.range(dt); break; }
    super.update(dt); if (!this.gun && (this.st === 'hold' || this.st === 'land')) this.pose('stand'); }

  // ---------------------------------------------------------------- a rifle: keeps well back, moves about, gets down on one knee, and has a go
  range(dt) {
    const f = this.f, p = f.pos, R = this.R; this.t += dt; this.cool -= dt; const ring = this.K.ring + (R.up ? 1.5 : 0); if (!this.where || (this.shift = (this.shift || rnd(4, 9)) - dt) < 0) { this.shift = rnd(5, 10); this.where = this.where || V(); this.side = rnd(-0.22, 0.22); this.deep = rnd(-0.8, 1.6); this.kneels = Math.random() < 0.55; }
    this.off += this.side; this.place(_b, ring + this.deep); this.off -= this.side; const l = Math.hypot(_b.x - p.x, _b.z - p.z); if (this.st === 'wait') this.st = 'come';
    if ((this.d > 15 || this.stop > 1.1) && R.under < 5 && this.leap()) return; if (this.stop > 2.5) this.stop = 0;
    if (l > (this.st === 'hold' ? 1.4 : 0.4)) { this.st = 'come'; const run = l > 2.6 || this.d > ring + 3; this.pose(run ? 'run' : 'walk'); this.face(run && this.d > ring - 1 ? Math.atan2(_b.x - p.x, _b.z - p.z) : this.way, 5, dt); this.walk(_b.x, _b.z, (run ? this.K.run : this.K.walk) * Math.max(0.85, R.slow), dt); }
    else { this.st = 'hold'; this.pose(this.kneels ? 'kneel' : 'stand'); this.still(dt); this.face(this.way, 4, dt); }
    if (this.cool > 0 || this.st !== 'hold' && this.d > ring + 4 || !R.mayGo(this)) { return; } if (!this.sees() || !this.clear()) { this.cool = 0.6; this.shift = Math.min(this.shift, 0.5); return; }
    this.set('aim'); this.shots = 0; this.what = this.A.shots.pick(this); R.took(); sound('charge', p, 1); R.warn(this); }
  sees() { const e = this.H.eye; this.F.muzzle(this.f, _a); _b.set(e.x, e.y - 0.35, e.z).sub(_a); const d = _b.length(); return !this.H.body.ray(_a, _b.divideScalar(d || 1), Math.max(0.1, d - 0.6), HIT); }
  shoot(dt) {
    const f = this.f, R = this.R, X = this.H.fx, down = this.kneels && !R.up; this.t += dt; this.still(dt); this.face(this.way, 4, dt); f.target = this.H.eye; if (R.inside || R.spent) { f.target = null; return this.set('come'); }
    if (this.st === 'aim') { this.pose(down ? 'kneelaim' : 'aim'); const T = this.K.wind * R.slack * (this.easy ? 1.4 : 1), k = this.t / T; if (X && (this.fxT = (this.fxT || 0) - dt) < 0) { this.fxT = 0.07; X.glow(this.F.muzzle(f, _a), 0.05 + 0.1 * k, this.what === 'stun' ? '#5fb7ff' : this.what === 'net' ? '#ffffff' : '#ff3a2a', 0.12); } if (this.t > T) { this.set('fire'); this.shots = this.what === 'shot' ? 3 : 1; } return; }
    if (this.shots > 0 && this.t > 0.13) { this.t = 0; this.shots--; this.F.pose(f, down ? 'kneelfire' : 'fire'); this.F.muzzle(f, _a); if (this.clear()) this.A.shots.fire(this.what, _a, this); } else this.pose(down ? 'kneelfire' : 'fire'); if (this.shots <= 0 && this.t > 0.5) { f.target = null; this.set('come'); this.cool = rnd(2.6, 5) * R.slack; this.shift = Math.min(this.shift, 1.2); } }

  // ---------------------------------------------------------------- he's had enough
  enough() { const f = this.f; this.quit = true; f.target = null; if (this.cord || this.hands) this.free(); if (f.armed) this.F.disarm(f, _a.set(Math.sin(f.yaw) * 1.6 + rnd(-1, 1), 1.6, Math.cos(f.yaw) * 1.6 + rnd(-1, 1))); const d = this.d < 14 && Math.random() < 0.72; this.long = rnd(1.6, 3.2); this.set(d ? 'hands' : 'flee'); this.A.gave(this, d); }
  flee(dt) { const f = this.f, p = f.pos, R = this.R; this.t += dt; if (f.own) return; f.target = null; this.quit = true; if (f.armed && this.t < 0.1 && this.A.off2) this.F.disarm(f); this.pose('flee'); if (!this.goal.ok || this.stop > 0.5) { const a0 = Math.atan2(-this.dx, -this.dz); this.goal.ok = true; let ok = false; for (let i = 0; i < 10 && !ok; i++) { const a = a0 + (i & 1 ? 1 : -1) * i * 0.3 + (this.stop > 0.5 ? rnd(-1.2, 1.2) : 0); this.goal.set(p.x + Math.sin(a) * 14, 0, p.z + Math.cos(a) * 14); ok = R.open(this.goal.x, this.goal.z); } if (!ok) this.goal.set(p.x + Math.sin(a0) * 30, 0, p.z + Math.cos(a0) * 30); this.stop = 0; } if (Math.hypot(this.goal.x - p.x, this.goal.z - p.z) < 1.5) this.goal.ok = false;
    this.face(Math.atan2(this.goal.x - p.x, this.goal.z - p.z), 7, dt); this.walk(this.goal.x, this.goal.z, this.K.run * 1.35, dt); const seen = (-this.dx * this.H.look.x - this.dz * this.H.look.z) / (this.d || 1) > 0.5; if (this.d > 30 || (this.t > 5 && !seen) || this.t > 9.5) { if (seen && this.H.fx) this.H.fx.dust(_a.copy(p).setY(p.y + 0.6), 14, 1); this.A.gone(this); } }
  // (over a fence: a hand on the top of it. Nobody jumps like a robot)
  leap(to = null) { const y = super.leap(to); if (y) { if (this.high < 8) this.high = clamp(this.high * 0.42, 1.1, 2.3); this.T = clamp(this.T, 0.7, 1.6); } return y; }
}
const JEERS = ['TARGET IS HAVING A SIT DOWN.', 'NICE TIGHTS, SIR.', 'IS THAT IT?', 'DO YOU NEED A MINUTE?', 'SUIT\'S FLAT. SAME AS MY VAN.', 'PUT THE KETTLE ON, LADS.'];
