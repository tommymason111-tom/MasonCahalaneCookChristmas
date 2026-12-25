// THE GUNS, in the dream (dream.js): a pistol, a pump shotgun, an AK, a rocket launcher, a minigun and a ray gun. They lie about the park once you've
// driven off (guns_lie.js), you point at one and it flies to your hand, and they never run out. Cartoon stuff: people go flying, puffs and stars, no more than
// that; and nothing at all happens to the family, to Teddy, or to Nan's: a gun won't even stay out in her house.
//
//   it's in the hand you took it with, and that hand's trigger fires, whichever it is. Bring your other hand to its grip and squeeze, and it's in that one. The hand that hasn't got it helps with the long ones when it's by them;
//   the minigun needs it. (Off the weapon wheel, they come to your RIGHT hand)
//   On a phone FIRE, SWAP and PUT AWAY (show.js draws them) call trigger(), next() and away(); on a computer it's the mouse. In a car, all but the minigun: that needs both hands
//   As soon as you've one you've all six: B (a headset), or SWAP or Q held down, opens the weapon wheel to choose from
//
//   guns_look.js  what they're like, and hands on them       guns_fx.js   flashes, streaks, puffs, bangs, shells     guns_sfx.js  every sound, made here
//   guns_hits.js  what a shot comes up against               guns_lie.js  the ones lying about                      guns_keys.js  the mouse and keys, and the cross in the middle
//   guns_true.js  what's really drawn there, and the holes    guns_aim.js  the line and the ring where it's pointing    guns_wheel.js  the weapon wheel
//   guns_police.js  their cars: through the windows, and the tyres      guns_cars.js  rockets, and everybody else's cars
//   give(id)  model(id)  shot(from, to)  fx.boom / puff / smoke / stars / sparks  pistol (a promise: model('pistol') works)      for steal.js and cops.js
import * as THREE from 'three';
import * as LOOK from './guns_look.js';
import { Fx, sheet } from './guns_fx.js';
import { Sfx } from './guns_sfx.js';
import { Hits } from './guns_hits.js';
import { Lying } from './guns_lie.js';
import { Keys } from './guns_keys.js';
import { Aim, WIDE } from './guns_aim.js';
import { Wheel, ORDER, USED } from './guns_wheel.js';
import { Tip } from './guns_tip.js';
import { Alive } from './guns_alive.js';
import { Police } from './guns_police.js';
import { Folk } from './guns_folk.js';
import { Club } from './guns_club.js';
import { Cars } from './guns_cars.js';
import { fist } from '../wheel.js';
import { haptics } from '../../haptics.js';
import { step, picture } from '../../pace.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3), rnd = (a = 1, b = 0) => b + Math.random() * (a - b), UP = V(0, 1, 0), X = V(1, 0, 0);
const TAG = { teddy: true, gun: true };      // (what a hand with a gun in it is holding, as far as the rest of the game's concerned: teddy: loose.js leaves it be; gun: player.js doesn't let go of it when a button comes up)
// every: the least time between shots; held: how often it goes off with the trigger held; power: how much of a policeman one of them is; up, back: how it kicks; at: where it sits in the picture on a screen (from your eye: right, up, ahead), tall: the same on a phone held upright (a fourth number: how far it's turned in); aim, aimTall: aiming, if not just its sights under the cross (and how far its back end's dropped); zoom: aiming
export const RULES = {
  pistol: { every: 0.15, held: 0.27, power: 0.55, up: 0.17, back: 0.026, shake: 0.10, buzz: [0.55, 45], flash: 0.13, at: [0.135, -0.150, -0.43], zoom: 1.5 },
  shotgun: { every: 0.80, held: 0.80, power: 0.25, up: 0.20, back: 0.060, shake: 0.34, buzz: [1, 95], flash: 0.21, at: [0.140, -0.165, -0.30], zoom: 1.4 },
  ak: { every: 0.105, held: 0.105, power: 0.45, up: 0.045, back: 0.024, shake: 0.10, buzz: [0.6, 40], flash: 0.15, at: [0.135, -0.170, -0.29], aim: [0, -0.185, -0.42, 0.10], aimTall: [0, -0.225, -0.46, 0.17], zoom: 1.7 },
  rpg: { every: 1.45, held: 1.45, power: 2, up: 0.10, back: 0.070, shake: 0.40, buzz: [1, 160], flash: 0.26, at: [0.185, -0.190, -0.36], aim: [0.085, -0.190, -0.42, 0.08], aimTall: [0.075, -0.185, -0.40, 0.09], zoom: 1.4 },
  minigun: { every: 0.055, held: 0.055, power: 0.35, up: 0.016, back: 0.010, shake: 0.09, buzz: [0.55, 30], flash: 0.15, at: [0.220, -0.230, -0.42, 0.20], tall: [0.115, -0.200, -0.44, 0.42], zoom: 1.3 },
  raygun: { every: 0.42, held: 0.42, power: 1, up: 0.13, back: 0.022, shake: 0.12, buzz: [0.7, 90], flash: 0.16, at: [0.135, -0.165, -0.40], zoom: 1.4 },
};
const buzz = (p) => { if (haptics.on) try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };      // (a phone's own: Android's, that is)
const NEAR = 0.17, LET = 0.30, PASS = 0.155, RANGE = 170;      // (how near its place on a long gun your other hand helps from, and how far off it lets go again. PASS: how near its grip that hand has it off you from)
const NONE = new Map(), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _o = V(), _to = V(), _k = V(), _r = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = V(), _eu = new THREE.Euler(), ZERO = V(), NOAXES = [0, 0, 0, 0], HIT = { point: V(), dir: V(), power: 1, kind: 'bullet' }, PEL = Array.from({ length: 5 }, () => ({ who: null, power: 0, point: V(), dir: V() }));      // (PEL: a shotgun's pellets, added up for each one they reach: one knock each, not nine)

export class Guns {
  constructor(d) {
    this.d = d; this.have = []; this.holding = null; this.NAMES = LOOK.NAMES; this.onChange = null; this.G = null; this.isReady = false; this.dead = false; this.want = null; this.last = null; this.t = 0; this.fired = 0;
    this.pistol = new Promise((ok, no) => { this.gotPistol = ok; this.noPistol = no; }); this.pistol.catch(() => {});      // (the police's: once it's here model('pistol') works)
    this.kick = V(); this.kickV = V(); this.away_ = null; this.reset();
  }
  reset() { this.trig = this.aiming = this.tapped = false; this.pull = 0; this.cool = 0; this.shots = 0; this.fresh = false; this.draw = 1; this.fly = 1; this.two = 0; this.left = false; this.ads = 0; this.w = 0; this.act = -1; this.racked = 0; this.kick.set(0, 0, 0); this.kickV.set(0, 0, 0); this.side = { left: null, right: null }; this.spot = null; this.stowed = false; this.hitT = 0; this.b5 = this.sy = true; this.tick = 0; this.lean = 0; this.tipY = 0; this.climb = 0; this.rumble = 0; this.said = this.said || {}; this.main = 'right'; this.passing = false; this.byT = 0; }
  // (main: the hand it's in. helper: the other one)
  get helper() { return this.main === 'right' ? 'left' : 'right'; }
  get p() { return this.d.g.player; }
  get xr() { return !this.p.flatMode; }
  get near() { return this.lying && this.live ? this.lying.near : null; }
  get live() { const f = this.d.phase; return this.isReady && (f === 'on' || f === 'stolen'); }
  get driving() { const D = this.d.o.driving; return D && D.now || null; }

  // ---------------------------------------------------------------- fetched and got ready (after a car's been stolen), a few thousandths of a second at a time
  async ready() {
    if (this.isReady || this.dead) return; const breathe = async () => { await step(); if (this.dead) throw new Error('left'); }, scene = this.d.g.scene, R = this.d.o.renderer;
    try {
      this.sfx = new Sfx(() => this.ear()); const noise = this.sfx.ready(breathe); await LOOK.load(R, breathe); await LOOK.thin('pistol', 800); await LOOK.thin('pistol', 0); await sheet(breathe);
      const P = this.d.g.room.park; this.fx = new Fx(scene, { ground: (x, z) => P ? P.ground(x, z) : 0, sound: (n, p, v) => this.sfx.play(n, p, v * (n === 'boom' ? 1 : 0.5), 1, n === 'boom' ? 0.8 : 0.1) }); this.fx.felt = (p, s) => this.felt(p, s); this.gotPistol(); await breathe();
      this.G = {}; for (const id of LOOK.IDS) { const g = this.G[LOOK.outer(id)] = LOOK.make(LOOK.outer(id)); g.root.visible = false; await breathe(); }
      this.hits = new Hits(this.d); this.police = this.hits.police = this.hits.true.police = new Police(this); this.club = this.hits.inn = new Club(this); this.folk = this.hits.folk = new Folk(this); this.cars = new Cars(this); this.fx.then = () => { this.police.follow(); this.hits.true.follow(this.fx); }; this.fx.scorch = (p, n, size) => { _ray.origin.copy(p).addScaledVector(n, 0.35); _ray.direction.copy(n).negate(); const A = this.hits.cast(_ray.origin, _ray.direction, n.y > 0.7 ? 2.8 : 1.3); if (A.on && !A.wheel && A.what !== 'car') this.hits.true.hole(this.fx, _to2.copy(A.point), _n2.copy(A.normal), A.on, size, 12, SOOT, 40); }; this.sight = new Aim(this); this.alive = new Alive(this); this.wheel = new Wheel(this); this.lying = new Lying(this.d, this.fx); this.rockets(); this.keys = new Keys(this); this.tip = new Tip(this); await breathe();
      // (everything drawn once, out of sight, so nothing's made while you're playing)
      // (one kind of thing at a time and a picture or two between, none of it put in the scene: a dozen shaders at once is a stop)
      const all = [this.fx.mesh, this.fx.shells], seen = new Set(), made = R.info.programs; for (const g of [...Object.values(this.G).map(G => G.root), ...(this.xr ? [] : [this.p.flatHandModel, this.p.flatHandL].filter(h => h && h.ready).map(h => h.root))]) g.traverse(o => { if (o.material) all.push(o); });      // (on a screen, your hands as well: the left one's not been seen till there's a big gun for it to hold)
      const draw = async (all) => {
      for (const o of all) { const k = [o.material].flat().map(m => m.uuid).join() + (o.isInstancedMesh ? 'i' : '') + Object.keys(o.geometry.attributes).join(); if (seen.has(k)) continue; seen.add(k); const n = made.length, q = Object.create(o); q.children = []; try { R.compile(q, this.d.o.camera, scene); } catch (e) { console.warn('guns', e); } if (made.length > n) await picture(); if (this.dead) throw new Error('left'); }
      // (each gun's pictures on the graphics chip, and what each shader's called its bits, one at a time: those were left till the first time a gun was out)
      const pause = picture; for (const m of new Set(all.flatMap(o => o.material))) { for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap, m.emissiveMap, ...Object.values(m.uniforms || {}).map(u => u && u.value)]) { if (!t || !t.isTexture || !t.version || !t.image || t.isRenderTargetTexture || R.properties.get(t).__webglTexture) continue; R.initTexture(t); await pause(); if (this.dead) throw new Error('left'); } for (const p of [...((R.properties.get(m).programs || NONE).values())]) for (const t0 = performance.now(); performance.now() - t0 < 3000;) { if (!p.isReady()) { await new Promise(r => setTimeout(r, 12)); if (this.dead) throw new Error('left'); continue; } if (p.program) { p.getUniforms(); p.getAttributes(); } await breathe(); break; } }      // (every shader it's got: the same material's another one on a crowd of things)
      };
      await draw(all);
      this.isReady = true; if (this.want) { const w = this.want; this.want = null; for (const id of w) this.give(id); }
      // (that's all the one in the glove box needs, and it's what's being waited for. Now the rest: how it sounds and what comes out of it, the wheel, the ones lying about the park, the full size pictures, what's left of a car)
      // (and every kind of flash, puff and spark gone through once, a long way under the ground)
      const fx = this.fx, a = _a.set(this.d.at.x, -400, this.d.at.z), b = _b.set(a.x + 9, -399, a.z), felt = fx.felt, sound = fx.sound, mark = fx.scorch; for (const f of [() => fx.flash(a, UP), () => fx.streak(a, b), () => fx.puff(a), () => { fx.smoke(a); fx.sparks(a, UP); }, () => { fx.bits(a, UP); fx.stars(a); }, () => fx.ray(a, b), () => fx.boing(a, UP), () => fx.boom(a, 6, true), () => { for (let i = 0; i < 3; i++) fx.shell(a, UP, UP, null); }]) for (let i = 0; i < 3; i++) { a.set(this.d.at.x, -400, this.d.at.z); b.set(a.x + 9, -399, a.z); fx.felt = fx.sound = fx.scorch = null; try { f(); if (!this.fired) { fx.update(0.016); fx.mesh.visible = fx.shells.visible = false; } } finally { fx.felt = felt; fx.sound = sound; fx.scorch = mark; } await breathe(); }      // (you might be firing it by now: so the noise and the marks are only off for that instant)
      if (!this.fired) { this.fx.clear(); this.fx.boomAt = null; }
      await noise; await breathe(); while (this.sfx.soon()) await breathe(); await this.lying.ready(breathe); if (this.xr) { this.wheel.make(); await breathe(); R.initTexture(this.wheel.tex); await picture(); R.initTexture(this.wheel.tagT); this.tip.make(); await picture(); R.initTexture(this.tip.tex); } else this.wheel.paper(); await breathe();
      const L = []; for (const g of [this.lying.g, this.wheel.g, this.tip.m]) if (g) g.traverse(o => { if (o.material) L.push(o); }); await draw(L); LOOK.sharp(R, breathe); this.cars.warm().catch(e => console.warn('guns: cars', e));
    } catch (e) { this.noPistol(e); if (!this.dead) throw e; return; }
  }
  ear() { const p = this.p, c = p.camera; c.getWorldPosition(_e); _r.set(1, 0, 0).transformDirection(c.matrixWorld); EAR.p.copy(_e); EAR.r.copy(_r); return EAR; }
  start() { if (!this.isReady) return; this.lying.start(this.d.at); this.police.start(); }

  // ---------------------------------------------------------------- having them
  change() { if (this.onChange) try { this.onChange(); } catch (e) { console.warn('guns', e); } }
  can(id) { return !this.driving || id !== 'minigun'; }      // (at the wheel of a car: it needs both hands)
  all() { if (this.have.length < ORDER.length) this.have = ORDER.slice(); }      // (one's as good as six)
  give(id, h = null, from = null) { if (!RULES[id]) return; if (!this.isReady) { (this.want = this.want || []).push(id); return; } this.all(); const s = h && h.handedness || 'right'; if (this.can(id)) this.hold(id, from, s); else { this.away_ = id; this.awayS = s; this.change(); } }      // (h: the hand that's taken it. from: { p, q } where it was, for it to come from)
  // you've got out of a car you took, and whatever was in its glove box is yours, whether you'd looked in there or not (dream.js). They're put by, not in your hand: the wheel's how you get at them, and how to open that is said near the top.
  // (With your own hands instead of controllers there's no B to press: so then the pistol's in your hand, and the other hand changes it)
  yours() { if (!this.isReady) return; if (!this.have.length) { this.all(); this.last = this.last || 'pistol'; const h = this.xr && this.hand('right'); if (h && h.isHand && !this.holding && !this.driving) this.away_ = 'pistol'; this.change(); } this.tip.up(); }
  // (side: which hand it's to go in. The one that's got one already, else your right)
  hold(id, from = null, side = null) {
    const p = this.p; side = this.xr ? side || (this.holding ? this.main : 'right') : 'right'; if (this.holding === id) { if (side !== this.main) this.pass(side); else this.sfx.play('take', null, 0.4); return; } if (this.holding) this.put(this.holding); if (side !== this.main) this.swap(side); this.passing = false; this.empty(); const G = this.G[id]; G.rest(); G.root.visible = true; this.holding = this.last = id; this.trig = false; this.wait = true; this.pull = 0; this.cool = 0.22; this.shots = 0; this.act = -1; this.w = 0; this.draw = from ? 1 : 0; this.fly = from ? 0 : 1; if (!this.driving) this.away_ = null; if (from) { this.from = this.from || { p: V(), q: new THREE.Quaternion() }; this.from.p.copy(from.p); this.from.q.copy(from.q); }
    this.aiming = false; this.kick.set(0, 0, 0); this.kickV.set(0, 0, 0); this.hello = id === 'ak' ? 0.62 : 0.30; this.sight.fresh = true; this.sfx.play('take', null, 0.55); const h = this.hand(this.main); if (h && h.pulse) h.pulse(0.6, 70); this.fresh = true; if (this.hintT === undefined) this.hintT = 6; this.change();
  }
  swap(side) { this.main = side; this.free('left'); this.free('right'); this.left = false; this.two = 0; this.pumpAt = null; }
  // ACROSS TO YOUR OTHER HAND. It's never let go of: it points where that hand points, and that hand's trigger fires it, from the very next picture. What you see of it slides over in a tenth of a second
  pass(side) {
    if (!this.holding || !this.xr || side === this.main) return; const r = this.G[this.holding].root, was = this.hand(this.main), F = this.from = this.from || { p: V(), q: new THREE.Quaternion() }; r.updateWorldMatrix(true, false); r.matrixWorld.decompose(F.p, F.q, _s);
    this.swap(side); this.empty(); this.fly = 0; this.draw = 1; this.passing = true; this.trig = false; this.wait = true; this.pull = 0; this.cool = Math.max(0, this.cool); this.sight.fresh = true; this.sfx.play('take', null, 0.4, 1.15); const h = this.hand(side); if (h && h.pulse) h.pulse(0.6, 60); if (was && was.pulse) was.pulse(0.25, 30); }
  // is that hand (the one that hasn't got it) by its grip, with nothing in it? (A short one, anywhere along it: there's nowhere else on those to have hold of)
  across(h) {
    if (!this.holding || !this.xr || !h || !h.tracked || h.handedness === this.main || h.held || h.heldPart || h.remoteGrab || h.door || (h.extra && !h.extra.gun)) return false; const G = this.G[this.holding], long = !!LOOK.HOLD[G.id].left; if (h.isHand) _f.copy(h.palm); else fist(h, _f);
    G.root.updateWorldMatrix(true, false); _e.copy(_f).applyMatrix4(_m.copy(G.root.matrixWorld).invert()); const z = _e.z - clamp(_e.z, long ? -0.04 : -0.20, 0.03), y = _e.y - clamp(_e.y, -0.03, 0.06); if (Math.hypot(_e.x, y, z) > PASS) return false; return !long || !this.left && _e.length() < this.near2(h); }
  // (whatever was in that hand: put down first)
  empty() { const p = this.p, L = this.d.o.loose; if (this.xr) { const h = this.hand(this.main); if (h && (h.held || h.heldPart || h.remoteGrab || (h.extra && !h.extra.gun))) { p.release(h, true); h.extra = null; } } else { if (p.flatHolder && p.flatHolder.held) p.flatDrop(); if (L && L.held) L.drop(); const T = this.d.g.teddy; if (T && T.play && T.play.holding && T.play.hold.flat && T.play.putDown) T.play.putDown(); } }
  put(id) { const G = this.G[id]; G.root.visible = false; G.root.removeFromParent(); this.sfx.spin(0); }
  none() { if (!this.holding) return; this.put(this.holding); this.holding = null; this.trig = false; this.aim(false); this.free('right'); this.free('left'); this.left = this.passing = false; this.two = 0; this.main = 'right'; this.sight.none(); this.change(); }
  // put away, or out again
  away() { if (!this.live) return; if (this.holding) { this.last = this.holding; this.sfx.play('take', null, 0.3); this.none(); this.away_ = null; } else this.next(0); }
  next(d = 1) { if (!this.live || !this.have.length) return; if (this.stowed) { this.no(); return; } const L = this.have.filter(id => this.can(id)); if (!L.length) { this.say('two', "That one needs both hands: not while you're driving", 6); return; } let i = L.indexOf(this.holding); if (i < 0) { i = L.indexOf(this.last); if (i < 0) i = L.length - 1; } else i = (i + d + L.length) % L.length; if (L[i] !== this.holding) this.hold(L[i]); }
  pick(id) { if (this.live && this.have.includes(id) && id !== this.holding) { if (this.stowed) this.no(); else if (this.can(id)) this.hold(id); } }
  // from the wheel: that one, or none
  choose(id) { if (!this.live) return; if (this.stowed) { this.no(); return; } if (id === 'away') { if (this.holding) this.away(); } else if (id !== this.holding && this.can(id)) this.hold(id, null, 'right'); }
  buzz(ms) { buzz(ms); }
  no() { this.say('nan', "Not in Nan's house!", 5); }
  say(k, text, every) { if (this.said[k] !== undefined && this.t - this.said[k] < every) return; this.said[k] = this.t; const H = this.d.o.hud; if (H && H.toast) H.toast(text, 2.6); }
  aim(on) { on = !!on && !!this.holding && this.live && !this.xr; if (on === this.aiming) return; this.aiming = on; const Z = this.d.o.zoom; if (Z) Z.goal = on ? RULES[this.holding].zoom : 1; }
  trigger(on) { on = !!on && !!this.holding && this.live; if (on && !this.trig) this.fresh = true; this.trig = on; }

  // ---------------------------------------------------------------- what the rest of the game asks
  hand(side) { return this.p.hands.find(h => h.handedness === side && h.source) || null; }
  busy(h) { return !!(h && this.xr && ((this.holding && (h.handedness === this.main || this.left)) || this.wheels(h))); }
  wheels(h) { return h.handedness === 'right' && !!this.wheel && this.wheel.open; }      // (the weapon wheel's always your right hand's: B's on that one)
  // (one of the ones lying about, pointed at)
  pointed(ray) { return this.lying && this.d.on && !this.stowed ? this.lying.at(ray.origin, ray.direction, this.driving ? 7 : 6) : null; }
  grab(q, h = null) { const id = q.id, side = h && h.handedness || null; FROM.p.copy(q.p); FROM.q.setFromEuler(_eu.set(0, this.lying.t * 0.9 + q.ph, 0.16, 'YXZ')); this.lying.take(q); this.fx.ring(FROM.p, UP, 0.9, 0.3, 1, 0.9, 0.6, 0.6, true); this.all(); if (!this.can(id)) { this.sfx.play('take', null, 0.55); this.say('car', `${LOOK.NAMES[id]}: it's yours when you get out`, 4); this.change(); return; } if (this.holding === id && (!side || side === this.main)) { this.sfx.play('take', null, 0.55); return; } this.hold(id, FROM, side); }
  press(h, k) {
    if (!this.live || !this.xr || this.p.menuLock || !h) return false; const mine = this.wheels(h) || (!!this.holding && h.handedness === this.main); if (!mine && (k === 'sq' || h.isHand) && this.across(h)) { this.pass(h.handedness); return true; } if (h.ctrl && !(mine && k === 'sel')) { const q = this.pointed(this.ray(h)); if (q) { this.grab(q, h); return true; } } if (mine) return true;
    if (this.holding) { if (this.left) return true; if (this.near2(h) < NEAR + 0.05) { this.help(h); return true; } if (h.isHand && k === 'sel') { this.next(1); return true; } } return false;
  }
  ray(h) { h.ctrl.updateWorldMatrix(true, false); const e = h.ctrl.matrixWorld.elements; RAY.origin.set(e[12], e[13], e[14]); RAY.direction.set(-e[8], -e[9], -e[10]).normalize(); return RAY; }
  // a tap (or a click) on the picture: a gun lying there, else (a finger, with one in your hand) a shot at whatever that was
  tap(ray) {
    if (!this.live || this.xr || this.p.menuLock) return false; const q = this.pointed(ray); if (q) { this.grab(q); return true; } if (!this.holding) return false; if (this.keys.mouse) return !this.driving; const S = this.d.steal; if (S && S.tap && S.tap(ray)) return true; if (this.driving) return false;
    if (this.cool <= 0 && this.act < 0) { this.tapped = true; TAP.origin.copy(ray.origin); TAP.direction.copy(ray.direction); } return true;
  }
  button(k) { if (!this.live || this.xr || this.p.menuLock || (k !== 'grab' && k !== 'eat')) return false; const q = this.pointed(this.middle()); if (q) { this.grab(q); return true; } return !!this.holding && !this.driving; }
  middle() { const c = this.p.camera; c.updateWorldMatrix(true, false); c.getWorldPosition(RAY.origin); c.getWorldDirection(RAY.direction); return RAY; }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    if (!this.isReady) return; this.t += dt; this.sfx.soon(); const p = this.p, xr = this.xr, at = this.d.at, live = this.live, lock = p.menuLock || !live; this.tick++; if (this.cool > 0) this.cool -= dt; this.hitT = Math.max(0, this.hitT - dt); const car = this.driving; if (!xr && this.main !== 'right') this.swap('right');
    // indoors at Nan's, or at the wheel with a big one: it's put by, and comes out again after
    const inn = !!(this.d.g.room.indoors && !car && this.d.g.room.indoors(at.x, at.z)); if (inn !== this.stowed) { this.stowed = inn; if (inn && this.holding) { const id = this.holding, s = this.main; this.none(); this.away_ = id; this.awayS = s; this.no(); } } const hid = (inn && 'in') || (car ? 'car' : null);
    if (this.hintT > 0 && USED.wheel) this.hintT = 0; if (this.tip.t > 0) this.tip.update(dt, !lock && !car && !this.stowed); else if (this.hintT > 0 && this.holding && !lock && !this.wheel.open && (this.hintT -= dt) <= 0) { const h = xr && this.hand(this.main); this.say('wheel', xr ? (h && h.isHand ? `Pinch with your ${this.helper} hand to change guns` : 'Press B for the weapon wheel: all six guns are in it') : this.keys.mouse ? 'Hold Q for the weapon wheel: all six guns are in it' : 'Hold SWAP for the weapon wheel: all six guns are in it', 1e9); }
    if (this.holding && !this.can(this.holding)) { const id = this.holding, s = this.main; this.none(); const o = this.have.find(q => this.can(q)); if (o && live) this.hold(o, null, s); this.away_ = id; this.awayS = s; } if (this.away_ && !hid && live && !p.menuLock) { const id = this.away_; if (this.have.includes(id) && id !== this.holding) this.hold(id, null, this.holding ? null : this.awayS); this.away_ = this.awayS = null; }
    if (this.isReady) this.wheel.update(dt, live && !p.menuLock && !this.stowed && xr !== this.wheel.flat && !(xr && !(this.hand('right') || {}).tracked)); const G = this.holding ? this.G[this.holding] : null, h = xr ? this.hand(this.main) : null, choosing = this.wheel.open && xr && this.main === 'right', seen = !!G && !(xr && (!h || !h.tracked || p.menuLock));
    if (G) { G.root.visible = seen && !choosing; if (xr) { this.pad(h, dt, lock); if (this.main !== 'right') this.idle(this.hand('right')); this.offer(dt, lock || this.wheel.open); } else if (lock) { this.trig = false; if (this.aiming) this.aim(false); } if (!live) this.trig = false; if (car) this.pedals(); }
    else if (xr) this.idle(h);
    if (seen) { this.place(G, h, dt); this.fire(G, h, dt, lock); this.move(G, dt); this.grip(G, h, dt); } else { this.free('right'); this.free('left'); this.left = false; this.sfx.spin(0); this.w = 0; this.sight.none(); this.sight.fresh = true; }
    // the ones lying about: which is pointed at
    if (this.d.on || this.d.phase === 'over') { if (this.d.on && (this.tick & 1)) { let hot = null; if (!lock) { if (xr) { for (const q of p.hands) if (q.tracked && q.ctrl) { hot = this.pointed(this.ray(q)); if (hot) break; } } else hot = this.pointed(this.middle()); } if (hot !== this.lying.hot) { this.lying.hot = hot; if (hot && xr) for (const q of p.hands) if (q.tracked && q.pulse && this.pointed(this.ray(q)) === hot) q.pulse(0.25, 20); } } this.lying.update(dt, at); }
    this.fx.carry.copy(car ? this.d.vel : ZERO); this.alive.update(dt, G, this.holding, seen && !choosing, G ? G.root.localToWorld(MUZ.copy(G.spec.muzzle)) : null); this.fly3(dt); this.folk.update(dt); this.cars.update(dt); this.club.update(dt); this.rumbles(dt); if (this.fx.shake > 0.01 && !xr) p.shake(this.fx.shake * 0.5 * Math.min(1, 14 / Math.max(1, this.fx.boomAt ? this.fx.boomAt.distanceTo(at) : 8))); this.hits.true.tick(at); this.police.update(dt); this.hits.true.update(dt, this.fx, at); this.fx.update(dt); this.keys.update(seen && !lock);
  }
  // your other hand's by its grip: a tick in it, and (the once) what that's for
  offer(dt, lock) { const h = this.hand(this.helper), on = !lock && this.fly >= 1 && this.across(h); if (!on) { this.byT = 0; return; } if (!this.byT && h.pulse) h.pulse(0.2, 25); this.byT += dt; if (this.byT > 0.5) this.say('pass', h.isHand ? 'Pinch here to have it in this hand' : 'Squeeze the grip here to have it in this hand', 1e9); }
  // the hand it's in: the trigger; and your right hand's B (the weapon wheel), and its stick up and down (the next one, and the one before). (In your left, that stick's what you walk with)
  pad(h, dt, lock) {
    const g = h && h.source && !h.isHand && h.source.gamepad, b = g && g.buttons; if (!h || !h.tracked || lock) { this.trig = false; this.pull = 0; this.wait = this.b5 = this.sy = true; return; } const v = Math.max(b && b[0] ? Math.max(b[0].value || 0, b[0].pressed && !b[0].value ? 1 : 0) : 0, h.isHand && h.sel ? 1 : 0);
    const right = this.main === 'right'; if (right && this.round(h, b, v)) { this.trig = false; this.pull = 0; this.wait = this.sy = true; return; } this.pull = v;
    if (v > 0.42 && !this.trig) { if (!this.wait) this.trigger(true); } else if (v < 0.30) { this.trig = false; this.wait = false; }
    if (!b || !right) return; const ax = g.axes.length >= 4 ? g.axes[2] : g.axes[0] || 0, ay = g.axes.length >= 4 ? g.axes[3] : g.axes[1] || 0, y = Math.abs(ay) > 0.72 && Math.abs(ax) < 0.45 ? Math.sign(ay) : 0; if (y && !this.sy && !this.p.emoteLock) this.next(y < 0 ? 1 : -1); this.sy = !!y || (this.sy && Math.abs(ay) > 0.35);
  }
  // B, and all that hand does while the wheel's open (true: it's the wheel's)
  round(h, b, v) { const W = this.wheel, five = !!(b && b[5] && b[5].pressed), was = this.b5; this.b5 = five; if (W.open && h.isHand) { W.shut(); return false; } if (W.open) { const g = h.source.gamepad, a = (g && g.axes) || NOAXES, i = a.length >= 4 ? 2 : 0; W.pad(h, v, five, a[i] || 0, a[i + 1] || 0, was); return true; } if (five && !was && this.live && !this.p.emoteLock && this.have.length) { if (this.stowed) this.no(); else { W.wait = true; W.show(h); return true; } } return false; }
  // (nothing in it: B opens the wheel all the same. The hand's not ours then, so it's watched for here)
  idle(h) { const g = h && h.source && !h.isHand && h.source.gamepad; if (!g || !h.tracked || this.p.menuLock) { this.b5 = true; if (this.wheel.open && !this.wheel.flat) this.wheel.shut(); return; }      // (the controller put down for your own hands with it up: there's no B on those)
    this.round(h, g.buttons, g.buttons[0] ? g.buttons[0].value || (g.buttons[0].pressed ? 1 : 0) : 0); }
  // MANUAL steering, with a gun out: the right trigger's the gun's, so the left stick's the pedals (drive.js does it). Said, once
  pedals() { const W = this.d.o.driving.wheel; if (this.xr && W && W.manual) this.say('pedals', `${this.main === 'right' ? 'Right' : 'Left'} trigger fires now: the left stick is go and stop`, 600); }

  // ---------------------------------------------------------------- where it is
  near2(h) { const G = this.holding && this.G[this.holding], H = G && LOOK.HOLD[G.id].left; if (!H || !h || !h.tracked) return 9; if (h.isHand) _f.copy(h.palm); else fist(h, _f); return _f.distanceTo(_e.copy(this.main === 'right' ? H.at : H.at2).setZ(H.at.z + (G.id === 'shotgun' ? 0.074 * G.slide : 0)).applyMatrix4(G.root.matrixWorld)); }
  help(h) { if (this.left) return; this.left = true; h.extra = TAG; if (h.pulse) h.pulse(0.5, 40); this.pumpAt = null; }
  place(G, h, dt) {
    const p = this.p, R = RULES[this.holding], root = G.root, scene = this.d.g.scene, K = this.kick, F = this.kickV; this.draw = Math.min(1, this.draw + dt / 0.28); this.fly = Math.min(1, this.fly + dt / (this.passing ? 0.12 : 0.26)); if (this.fly >= 1) this.passing = false;
    // the kick: a spring, quick back and slower to settle
    for (const a of ['x', 'y', 'z']) { F[a] += (-K[a] * 260 - F[a] * 24) * dt; K[a] += F[a] * dt; }
    if (this.xr) {
      if (root.parent !== scene) scene.add(root); if (h.isHand) _a.copy(h.palm); else fist(h, _a); h.ctrl.updateWorldMatrix(true, false); h.ctrl.getWorldQuaternion(_q); h.extra = TAG;
      // the other hand, by where it goes: it helps, and the thing points along the line from one to the other
      const H = LOOK.HOLD[G.id].left, at = H && (this.main === 'right' ? H.at : H.at2), L = H && this.hand(this.helper), ok = L && L.tracked && !L.held && !L.heldPart && !L.door && (!L.extra || L.extra.gun) && !this.driving; if (!ok && this.left) this.left = false, this.free(this.helper);
      if (ok) { root.position.copy(_a); root.quaternion.copy(_q); root.scale.setScalar(1); root.updateMatrixWorld(true); if (L.isHand) _f.copy(L.palm); else fist(L, _f); _e.copy(at).applyMatrix4(root.matrixWorld); const d = _f.distanceTo(_e); _b.copy(at).applyQuaternion(_q).normalize(); _c.subVectors(_f, _a); const far = _c.length(); _c.normalize(); if (!this.left) { if (d < NEAR) this.help(L); } else if (_b.dot(_c) < 0.62 || far > at.length() + LET || far < 0.08) { this.left = false; this.free(this.helper); } if (this.left) L.extra = TAG; }
      this.two += ((this.left ? 1 : 0) - this.two) * Math.min(1, dt * 14); if (this.two > 0.01 && ok) { _q2.setFromUnitVectors(_b, _c); _q3.identity().slerp(_q2, this.two); _q.premultiply(_q3); }
      this.sight.steady(_q, dt, this.holding); (this.aimP = this.aimP || V()).copy(_a); this.aimQ = (this.aimQ || new THREE.Quaternion()).copy(_q); root.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(X, K.y * (this.left ? 0.6 : 1))); root.position.copy(_a).add(_c.set(0, 0, K.z).applyQuaternion(_q)); root.scale.setScalar(1);
      if (this.fly < 1) { const k = ease(this.fly); root.position.lerpVectors(this.from.p, root.position, k); root.quaternion.slerpQuaternions(this.from.q, root.quaternion, k); }
    } else {
      const c = p.camera; if (root.parent !== c) c.add(root); if (this.climb > 0 && !(this.trig && this.since < 0.2)) { const u = Math.min(this.climb, dt * 0.16); this.climb -= u; p.flatPitch -= u; }      // (it climbs as it fires, and comes back down)
      this.left = !!LOOK.HOLD[G.id].left && !this.driving; this.two = this.left ? 1 : 0; this.ads += ((this.aiming ? 1 : 0) - this.ads) * Math.min(1, dt * 11); const tall = c.aspect < 1, up = tall ? R.tall : null, A = up || R.at, S = G.spec, z = A[2] - (tall && !up ? 0.05 : 0), hw = -z * Math.tan(c.fov * Math.PI / 360) * c.aspect;
      // where it's held: down on the right, further in on a narrow screen; aiming, up in the middle with its sights under the cross
      const x = up ? A[0] : Math.min(A[0], Math.max(0.055, hw * 0.62)), y = A[1] * (tall && !up ? 0.80 : 1), M = (tall && R.aimTall) || R.aim, mv = Math.min(1, (this.driving ? 0 : Math.hypot(this.d.vel.x, this.d.vel.z)) / 3); this.step = (this.step || 0) + dt * (5 + 4 * mv) * (mv > 0.05 ? 1 : 0); this.lean += ((p.lagY || 0) - this.lean) * Math.min(1, dt * 12); this.tipY += ((p.lagP || 0) - this.tipY) * Math.min(1, dt * 12); const soft = 1 - this.ads * 0.8;
      _a.set(x + (Math.sin(this.step) * 0.010 * mv + this.lean * 0.006) * soft, y + (Math.sin(this.t * 1.9) * 0.0022 + Math.abs(Math.cos(this.step)) * 0.010 * mv - this.tipY * 0.005) * soft, z); _b.set(0, -(S.sight.y + (G.id === 'shotgun' ? 0.034 : 0.012)), S.sight.z > 0.0 ? -0.30 - S.sight.z : -0.30 - S.sight.z * 0.2); if (M) _b.set(M[0], M[1], M[2]);
      _a.lerp(_b, ease(this.ads));
      const o = 1 - ease(this.draw); _a.y -= 0.24 * o; // (pointed at whatever's in the middle, a way off)
      _c.set(0, 0, -14).sub(_a); _c.y -= S.bore * 0.001; _c.normalize(); _m.lookAt(ZERO, _c, UP); _q.setFromRotationMatrix(_m); root.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(X, K.y * (1 - 0.45 * this.ads) - 0.7 * o + this.tipY * 0.03 * soft + (M ? M[3] * ease(this.ads) : 0))).multiply(_q2.setFromAxisAngle(UP, K.x + this.lean * 0.045 * soft + (A[3] || 0) * (1 - ease(this.ads)))); root.position.copy(_a).add(_c.set(0, 0, K.z).applyQuaternion(_q)); root.scale.setScalar(1);
      if (this.fly < 1) { const k = ease(this.fly); c.updateWorldMatrix(true, false); root.position.lerpVectors(c.worldToLocal(_e.copy(this.from.p)), root.position, k); }
    }
    root.updateWorldMatrix(true, true);
  }

  // ---------------------------------------------------------------- firing
  fire(G, h, dt, lock) {
    const id = this.holding, R = RULES[id], xr = this.xr, up = this.wheel.open && !(xr && this.main !== 'right'), there = this.fly >= 1 || this.passing, on = this.trig && !lock && there && !(xr && up); if (!xr) this.pull += ((on || this.tapped ? 1 : 0) - this.pull) * Math.min(1, dt * 30);
    if (id === 'minigun') { const both = !xr || this.left; if (on && !both && this.fresh) { this.fresh = false; this.say('both', `Both hands! Hold its top handle with your ${this.helper}`, 5); } const turn = on && both; this.w = clamp(this.w + (turn ? dt / 0.55 : -dt / 1.1), 0, 1); this.sfx.spin(this.w); if (xr && this.w > 0.05 && (this.tick & 3) === 0) for (const q of [h, this.left && this.hand(this.helper)]) if (q && q.pulse) q.pulse(0.12 + 0.15 * this.w, 25); if (turn && this.w > 0.86 && this.cool <= 0) this.shoot(G, h); if (this.tapped) { this.tapped = false; } }
    else if ((on || this.tapped) && this.cool <= 0 && this.act < 0) { if (this.fresh || this.tapped || this.since >= R.held) this.shoot(G, h); }
    this.since = (this.since || 0) + dt;
    // the ring where you're pointing, and the line there; and on a screen, whether the cross is on one of them
    if (lock || !there || this.stowed || up) this.sight.none(); else { let o, d; if (xr) { o = this.from_(G, _o); d = _d.set(0, 0, -1).applyQuaternion(this.aimQ); } else { const r = this.middle(); o = _o.copy(r.origin); d = _d.copy(r.direction); } G.root.localToWorld(MUZ.copy(G.spec.muzzle)); this.sight.update(o, d, MUZ, dt, xr, xr ? WIDE : this.keys.wide, RANGE); if (!xr) this.keys.mark(this.sight.who && !this.sight.folk ? 2 : this.sight.who ? 1 : this.sight.car ? 1 : 0); }
  }
  // (the end of the gun, as it is when it's not kicking: a shot starts from there, and goes where the ring is)
  from_(G, out) { return out.copy(G.spec.muzzle).applyQuaternion(this.aimQ).add(this.aimP); }
  shoot(G, h) {
    const id = this.holding, R = RULES[id], xr = this.xr, fx = this.fx, S = G.spec, touch = !xr && !this.keys.mouse, wide = xr ? WIDE : touch ? 0.075 : 0.022; this.cool = R.every; this.since = 0; this.fresh = false; this.shots++; this.fired++; const tap = this.tapped;
    G.root.updateWorldMatrix(true, true); const muz = G.root.localToWorld(MUZ.copy(S.muzzle)); let o, d; if (xr) { o = this.from_(G, _o); d = _d.set(0, 0, -1).applyQuaternion(this.aimQ); } else { const r = this.tapped ? TAP : this.middle(); o = _o.copy(r.origin); d = _d.copy(r.direction); } this.tapped = false; let end = muz; if ((xr || id === 'rpg') && this.hits.poked(xr ? this.p.head : o, xr ? o : muz, _k)) { end = _k; if (xr) o.copy(_k); }      // (its end's through a wall: it goes off on your side of it)
    const spread = id === 'ak' ? Math.min(0.012, 0.003 + this.shots * 0.0004) : id === 'minigun' ? 0.013 : 0; if (!this.trig) this.shots = 0;
    if (id !== 'rpg' && id !== 'raygun') this.sfx.play(id === 'minigun' ? 'mini' : id, null, { pistol: 0.75, shotgun: 1, ak: 0.72, minigun: 0.5 }[id], 1, id === 'minigun' ? 0.25 : 0.55);
    const dir = DIR.copy(d); if (id !== 'raygun') fx.flash(muz, dir, R.flash); else fx.flash(muz, dir, R.flash, 0.15, 1, 0.75);
    if (id === 'ak' || id === 'minigun' || tap) this.sight.shot(null); if (id === 'shotgun') { const A = this.hits.aim(o, dir, RANGE, wide); if (!tap) this.sight.shot(A, dir, RANGE); if (A.helped) dir.copy(A.dir); for (const q of PEL) q.who = null; for (let i = 0; i < 9; i++) { SP.copy(dir); this.scatter(SP, 0.046 * Math.sqrt((i + 0.3) / 9), i * 2.4 + 1); this.land(o, SP, muz, 'pellet', R.power, 0, i < 6); } for (const q of PEL) if (q.who) { HIT.point.copy(q.point); HIT.dir.copy(q.dir); HIT.power = q.power; HIT.kind = 'pellet'; if (q.who.hit) q.who.hit(HIT); q.who = null; } }
    else if (id === 'rpg') { const A = this.hits.aim(o, dir, RANGE, wide); if (!tap) this.sight.shot(A, dir, RANGE); this.launch(end, A.d < 2 ? dir : _to.subVectors(A.point, end).normalize()); this.sfx.play('rpg', null, 0.95, 1, 0.7); if (S.back) { G.root.localToWorld(_a.copy(S.back)); _b.copy(dir).negate(); for (let i = 0; i < 6; i++) { const k = fx.smoke(_a, 0.26, 0.72, 0.8); k.v.copy(_b).multiplyScalar(rnd(6, 2.5)); k.drag = 3.5; } } }
    else if (id === 'raygun') { const A = this.hits.aim(o, dir, RANGE, wide); if (!tap) this.sight.shot(A, dir, RANGE); const P = _to.copy(A.point), n = A.d < RANGE - 1 ? _c.copy(A.normal) : null, quiet = A.what === 'nans'; fx.ray(muz, P); this.sfx.play('ray', null, 0.7, 1, 0.5); if (n && !quiet) { fx.boing(P, n); this.sfx.play('boing', P, 0.9, 1, 0.4); const C = this.d.cops; if (C && C.blast && !this.hits.nans(P)) C.blast(P, 4, 1, 'bounce'); this.folk.blast(P, 4, 1, 'bounce'); this.knock(P, 3, 5); if (A.who && A.who.isCar) this.police.zap(A, o); if (A.who && !A.who.folk) this.got(); } }
    else { if (spread) this.scatter(dir, spread * Math.sqrt(Math.random()), Math.random() * 6.28); this.land(o, dir, muz, 'bullet', R.power, wide, id !== 'minigun' || this.shots % 2 === 0, id === 'pistol' && !tap); }
    this.alive.shot(G, id, G.root.localToWorld(MUZ.copy(S.muzzle)), dir);
    if (S.eject && id !== 'shotgun' && (id !== 'minigun' || this.fired % 2 === 0)) this.eject(G, id === 'pistol' ? 1 : id === 'ak' ? 1.5 : 1.25);
    // how it kicks (less with both hands on it, or aiming)
    const k = (this.left && this.xr ? 0.6 : 1) * (this.aiming ? 0.6 : 1); this.kickV.y += R.up * 32 * k; this.kickV.z += R.back * 34 * k; this.kickV.x += rnd(1, -1) * R.up * 6 * k; if (!xr) { this.p.shake(R.shake); if (id === 'ak' || id === 'minigun') { { const u = Math.min(0.0024 * k, Math.max(0, 0.05 - this.climb)); this.climb += u; this.p.flatPitch = Math.min(1.35, this.p.flatPitch + u); } this.p.flatYaw += rnd(0.0016, -0.0016) * k; } }
    if (xr) { if (h && h.pulse) h.pulse(...R.buzz); if (this.left) { const L = this.hand(this.helper); if (L && L.pulse) L.pulse(R.buzz[0] * 0.7, R.buzz[1]); } } else buzz(Math.round(R.buzz[1] * 0.3));
    // and what it does with itself after
    this.back = 1; if (id === 'shotgun') { this.act = 0; this.racked = 0; this.pumpAt = null; } else if (id === 'rpg') { G.load = 1; this.act = 0; this.racked = 0; } else if (id === 'raygun') G.heat = 1.6; else if (id === 'pistol') G.ham = 1;
  }
  scatter(d, k, a) { _e.crossVectors(d, UP); if (_e.lengthSq() < 1e-4) _e.set(1, 0, 0); _e.normalize(); _f.crossVectors(_e, d); d.addScaledVector(_e, Math.cos(a) * k).addScaledVector(_f, Math.sin(a) * k).normalize(); }
  // one bullet (or one pellet): where it goes, what it does there
  land(o, d, muz, kind, power, wide, see, ring = false) {
    const A = this.hits.aim(o, d, RANGE, wide); if (ring) this.sight.shot(A, d, RANGE); const P = LAND.copy(A.point), fx = this.fx, n = A.normal; if (A.what && A.what !== 'who' && A.d < 3.2 && (kind !== 'pellet' || Math.random() < 0.34)) this.alive.near(P, n, A.d, this.holding); if (see) fx.streak(muz, P, kind === 'pellet' ? { w: 0.010, a: 0.55 } : { w: 0.016 }); const w = A.what; if (w === 'who') { const who = A.who; if (who && who.isCop) { this.police.through(o, A.dir, A.d, kind === 'pellet', see); if (A.pane && this.d.steal && this.d.steal.shot) { _ray.origin.copy(A.pane).addScaledVector(A.dir, -0.25); _ray.direction.copy(A.dir); this.d.steal.shot(_ray, 0.6); } } if (who && who.isCar && this.police.shot(A, o, A.dir, kind, power, see)) return; if (who && who.isCar) { this.dent(A, P, kind === 'pellet' ? 0.62 : 1, kind !== 'pellet' || Math.random() < 0.6, d); } if (kind === 'pellet') { const q = PEL.find(q => q.who === who) || PEL.find(q => !q.who); if (q) { if (!q.who) { q.who = who; q.power = 0; q.point.copy(P); q.dir.copy(A.dir); } q.power += power; } } else { HIT.point.copy(P); HIT.dir.copy(A.dir); HIT.power = power; HIT.kind = kind; if (who && who.hit) who.hit(HIT); } if (!who || !who.isCar) { if (kind !== 'pellet' || Math.random() < 0.5) fx.puff(P, 0.16, 0.95, 0.93, 0.88, 1); if (this.hitT <= 0.11) this.sfx.play('thud', P, 0.8, 1.2, 0); } if (!who || !who.folk) this.got(); return; }
    if (!w || w === 'nans') return;      // (Nan's: it stops there, and that's all)
    const T = this.hits.true, on = A.on, big = kind === 'pellet' ? 0.62 : 1;      // (on: what's really drawn there. Without it there's a puff and no hole)
    const some = kind !== 'pellet' || Math.random() < 0.6; if (w === 'ground') { const g = this.d.g.room.park, soft = g && g.grassy(P.x, P.z); if (some) fx.puff(P, 0.24, soft ? 0.42 : 0.66, soft ? 0.36 : 0.64, soft ? 0.26 : 0.60, 1); if (soft) fx.bits(P, n, 2, 0.20, 0.26, 0.09); else { fx.bits(P, n, 2, 0.3, 0.3, 0.3); if (on) T.hole(fx, P, n, on, 0.10 * big, 6, WHITE); } if (some) this.sfx.play('thud', P, 0.45, 1, 0.1); }
    else if (w === 'car') { this.dent(A, P, big, some, d); if (on && !on.isMesh) this.cars.shot(P, on); } else if (A.window) { fx.bits(P, n, 3, 0.75, 0.85, 0.86); T.hole(fx, P, n, on, 0.30 * big, 10, WHITE); if (some) this.sfx.play('ping', P, 0.5, 1.25, 0.1); } else { if (on) T.hole(fx, P, n, on, 0.115 * big, 9, WHITE); if (some) { fx.puff(P, 0.22, 0.80, 0.77, 0.72, 1); this.sfx.play(Math.random() < 0.18 ? 'ping' : 'thud', P, 0.5, 1, 0.15); } if (w === 'post') fx.bits(P, n, 2, 0.34, 0.25, 0.16); else fx.bits(P, n, 2, 0.62, 0.58, 0.52); }
    this.knock(P, 0.3, 2.4, d); this.club.shot(P, d, power, A.bit);
  }
  // a car: sparks and a hole punched in it, or its window's gone (or starred, if it's one that doesn't break)
  dent(A, P, big, some, d) { const fx = this.fx, n = A.normal, S = this.d.steal; if (A.glass) { if (!(A.who && A.who.isCar) && S && S.shot) { _ray.origin.copy(P).addScaledVector(d, -0.25); _ray.direction.copy(d); if (S.shot(_ray, 0.6)) return; } fx.bits(P, n, 3, 0.75, 0.85, 0.86); if (A.on) this.hits.true.hole(fx, P, n, A.on, 0.30 * big, 10, WHITE); if (some) this.sfx.play('ping', P, 0.5, 1.25, 0.1); return; }
    if (A.wheel) { fx.puff(P, 0.16, 0.25, 0.25, 0.25, 1); if (some) this.sfx.play('thud', P, 0.5, 1, 0.1); return; } fx.sparks(P, n, some ? 5 : 2); if (some) this.sfx.play('clang', P, 0.6, 1, 0.2); if (A.on) this.hits.true.hole(fx, P, n, A.on, 0.105 * big, 8, WHITE); }
  got() { this.hitT = 0.16; this.keys.got(); }
  // little things that somebody's carried out into the park: a knock. (Never at Nan's, and never a keepsake)
  knock(P, r, v, d = null) { const L = this.d.o.loose; if (!L || !L.list || this.hits.nans(P)) return; for (const e of L.list) { if (e.keepsake || e.club || e.heldBy || e === L.held || !e.mesh) continue; const m = e.mesh.position; if (Math.abs(m.x - P.x) > r + 0.4 || Math.abs(m.z - P.z) > r + 0.4 || Math.abs(m.y - P.y) > r + 0.5 || this.hits.nans(m) || (!d && this.hits.safe(P, m))) continue; const k = v / Math.max(0.5, Math.sqrt(e.mass || 0.3)); if (e.parts && e.parts.length) L.take(e); e.vel = e.vel || V(); if (d) e.vel.copy(d).multiplyScalar(k); else e.vel.subVectors(m, P).normalize().multiplyScalar(k); e.vel.y += 1.6; e.spin = V(rnd(6, -6), rnd(6, -6), rnd(6, -6)); L.flying.add(e); } }
  eject(G, big, col) { const r = G.root; r.updateWorldMatrix(true, true); _a.copy(G.spec.eject); r.localToWorld(_a); r.getWorldQuaternion(_q); _b.set(1, 0.15, 0.25).normalize().applyQuaternion(_q); _c.set(0, 1, 0).applyQuaternion(_q); this.fx.shell(_a, _b, _c, this.driving ? this.d.vel : null, big, col); }

  // its moving parts: whatever a shot set going
  move(G, dt) {
    const id = this.holding; G.t += dt; G.trig = clamp(this.pull, 0, 1); const quick = (k) => { this.back = Math.max(0, this.back - dt / k); return this.back > 0.62 ? (1 - this.back) / 0.38 : this.back / 0.62; };
    // (just out: it's worked once, so it's ready)
    if (this.hello > 0 && this.fly >= 1 && this.draw >= 1) { const was = this.hello; this.hello -= dt; if (was > 0.24 && this.hello <= 0.24 && (id === 'ak' || id === 'pistol')) this.sfx.play('bolt', null, 0.4); }
    if (id === 'pistol') G.slide = this.back > 0 ? quick(0.12) : this.hello > 0 && this.hello < 0.24 ? Math.sin(this.hello / 0.24 * Math.PI) : 0;
    else if (id === 'ak') { G.slide = this.back > 0 ? quick(0.095) : this.hello > 0 && this.hello < 0.24 ? Math.sin(this.hello / 0.24 * Math.PI) : 0; G.sel += ((this.hello > 0.1 ? 0 : 1) - G.sel) * Math.min(1, dt * 18); const m = G.mag; G.mag = this.back > 0 ? 0 : clamp((this.hello - 0.34) / 0.2, 0, 1); if (m > 0 && G.mag === 0 && this.back <= 0) { this.sfx.play('rack2', null, 0.3, 1.2); const h = this.xr && this.hand(this.main); if (h && h.pulse) h.pulse(0.35, 25); } }
    else if (id === 'shotgun') { if (this.act >= 0) this.rack(G, dt); else G.slide *= Math.exp(-dt * 20); }
    else if (id === 'rpg') { G.ham = this.pull > 0.2 && G.load === 0 ? this.pull : G.ham * Math.exp(-dt * 12); if (this.act >= 0) { this.act += dt; if (this.act > 0.55) { if (!this.racked) { this.racked = 1; this.sfx.play('rack', null, 0.4, 0.8); } G.load = clamp(1 - (this.act - 0.55) / 0.5, 0, 0.998); G.load = G.load * G.load; if (this.act > 1.06) { G.load = 0; this.act = -1; this.sfx.play('rack2', null, 0.5, 0.75); if (this.xr) { const h = this.hand(this.main); if (h && h.pulse) h.pulse(0.4, 35); } } } } }
    else if (id === 'minigun') { G.spin += dt * this.w * this.w * 4.6; if (this.w > 0.86 && this.trig) G.belt += dt * 9; }
    else if (id === 'raygun') { G.heat += (0.32 - G.heat) * Math.min(1, dt * 2.6); G.spin += dt * (0.22 + 2.6 * Math.max(0, G.heat - 0.32)); }
    G.pose();
  }
  // the shotgun's pump: your own other hand, if pulling it back's what it does next (there's a moment to), or by itself
  rack(G, dt) {
    this.act += dt; const L = this.xr && this.left ? this.hand(this.helper) : null, open = () => { this.out = this.fired; this.eject(G, 2.6, 0xd22c1c); this.sfx.play('rack', null, 0.65); if (L && L.pulse) L.pulse(0.6, 35); }, shut = () => { this.sfx.play('rack2', null, 0.65); if (L && L.pulse) L.pulse(0.6, 35); this.act = -1; G.slide = 0; this.racked = 0; };
    if (L && this.racked < 2) { if (L.isHand) _f.copy(L.palm); else fist(L, _f); G.root.worldToLocal(_f); if (this.pumpAt === null) this.pumpAt = _f.z; const k = clamp((_f.z - this.pumpAt) / 0.055, 0, 1); if (!this.racked && k > 0.3) this.racked = 1; if (this.racked) { G.slide = k; if (this.out !== this.fired) { if (k > 0.8) open(); } else if (k < 0.3) return shut(); } if (this.act < (this.racked ? 1.5 : 0.5)) return; this.racked = 2; this.auto = this.act; }
    if (this.racked < 2) { this.racked = 2; this.auto = 0.20; } const t = this.act - this.auto; if (t < 0) return; if (t < 0.16) G.slide = Math.max(G.slide, Math.sin(t / 0.16 * Math.PI / 2)); else { if (this.out !== this.fired) open(); const j = (t - 0.19) / 0.15; G.slide = 1 - clamp(j, 0, 1); if (j >= 1) shut(); }
  }

  // ---------------------------------------------------------------- hands on it
  grip(G, h, dt) {
    const p = this.p; if (this.xr) { const o = this.helper; if (h.ctrlHand && !h.isHand) this.wrap(h.ctrlHand, this.main, G, dt); const L = this.left && this.hand(o); if (L && L.ctrlHand && !L.isHand) this.wrap(L.ctrlHand, o, G, dt); else if (!this.left) this.free(o); return; }
    const g = p.flatGrip; if (!g) return; g.visible = true; this.wrap(p.flatHandModel, 'right', G, dt); const L = p.flatGripL; if (LOOK.HOLD[G.id].left && !this.driving) { L.visible = true; this.wrap(p.flatHandL, 'left', G, dt); } else this.free('left');
  }
  wrap(m, side, G, dt) { if (!m || !m.ready) return; let S = this.side[side]; if (!S || S.m !== m) { this.free(side); S = this.side[side] = { m, k: this.fly < 1 || this.xr ? 0 : 1, curl: { ...m.curl } }; } S.k = Math.min(1, S.k + dt / 0.12); const as = side === this.main ? 'right' : 'left', P = LOOK.poseOf(G.id, side, G.trig, as), e = 1 - Math.exp(-dt / 0.035); for (const f in P) S.curl[f] = (S.curl[f] ?? 0.3) + (P[f] - (S.curl[f] ?? 0.3)) * e; Object.assign(m.curl, S.curl); m.update();
    if (G.id === 'shotgun' && as === 'left' && G.slide > 0) { const r = G.root; _m.copy(r.matrixWorld); r.matrixWorld.multiply(SHIFT.makeTranslation(0, 0, 0.074 * G.slide)); LOOK.handOn(m.root, side, G, ease(S.k), as); r.matrixWorld.copy(_m); } else LOOK.handOn(m.root, side, G, ease(S.k), as); LOOK.thumb(m, side, as); }
  // (let go: back to wherever the real one is)
  free(side) { const S = this.side[side]; if (S) { S.m.root.position.set(0, 0, 0); S.m.root.quaternion.identity(); S.m.root.scale.setScalar(1); S.m.update(); if (S.m === this.p.flatHandL && this.p.flatGripL && !this.p.twoHands) this.p.flatGripL.visible = false; if (S.m === this.p.flatHandModel && this.driving && this.p.flatGrip) this.p.flatGrip.visible = false; this.side[side] = null; } for (const h of this.p.hands) if (h.handedness === side && h.extra && h.extra.gun && !(side === this.main && this.holding && this.xr && h.tracked && !this.p.menuLock)) h.extra = null; }

  // ---------------------------------------------------------------- rockets
  rockets() { this.R = Array.from({ length: 3 }, () => { const g = new THREE.Group(); g.name = 'rocket'; for (const n of ['gn_rpg_rocket', 'gn_rpg_fins']) { const L = LOOK.part(n), o = new THREE.Mesh(L[0], L[1]); o.position.set(0, -LOOK.SPEC.rpg.bore * 0.001, 0); o.frustumCulled = false; g.add(o); } g.visible = false; g.userData.live = true; return { g, on: false, v: V(), d: V(), t: 0, s: 0, ph: 0 }; }); }
  launch(p, d) { const r = this.R.find(q => !q.on) || this.R[0]; r.on = true; r.t = 0; r.s = 0; r.ph = Math.random() * 6; r.d.copy(d); r.p = (r.p || V()).copy(p); r.g.position.copy(p); this.d.g.scene.add(r.g); r.g.visible = true; r.safe = this.hits.nans(p); }
  fly3(dt) { for (const r of this.R) { if (!r.on) continue; r.t += dt; const v = Math.min(46, 17 + r.t * 70), go = v * dt; _a.copy(r.p); { const A = this.hits.aim(_a, r.d, go + 0.15, 0); if (A.what || r.t > 3.4) { r.on = false; r.g.visible = false; r.g.removeFromParent(); const P = LAND.copy(A.point).addScaledVector(A.normal, 0.12), hers = A.what === 'nans' || this.hits.nans(P), C = this.d.cops, car = this.cars.hit(P, hers); if (hers) { if (car) this.fx.boom(P, 3.2, true); else { this.fx.stars(P, 8, 0.14); this.fx.puff(P, 0.8, 0.9, 0.9, 0.9, 4); this.sfx.play('boing', P, 0.6); } } else { if (car) this.fx.boom(P, 3.6, true, A.normal); else this.fx.boom(P, 6, false, A.normal); if (C && C.blast) { C.struck = A.who && A.who.isCar ? A.who : null; C.blast(P, 6, 2, 'blast'); C.struck = null; } this.folk.blast(P, 6, 2, 'blast'); this.knock(P, 5, 8); } continue; } }
      r.p.addScaledVector(r.d, go); const w = Math.min(1, r.t * 3) * 0.05; r.g.position.copy(r.p); r.g.position.y += Math.sin(r.t * 17 + r.ph) * w; r.g.position.x += Math.cos(r.t * 13 + r.ph) * w; r.g.quaternion.setFromUnitVectors(_b.set(0, 0, -1), r.d); r.g.rotateZ(r.t * 9); r.s += go; while (r.s > 0.55) { r.s -= 0.55; _c.copy(r.p).addScaledVector(r.d, -r.s - 0.35); const k = this.fx.smoke(_c, 0.22, 0.78, 1.1); k.v.multiplyScalar(0.3); k.grow = 0.55; } _c.copy(r.p).addScaledVector(r.d, -0.32); const f = this.fx.one(1, _c, 0.5, 0.04); this.fx.col(f, 1, 0.7, 0.3, 1); f.add = 1; } }

  // a bang's felt: a thump in both hands and a rumble after it, less the further off it was (a phone that can buzz does; screens shake: update)
  felt(p, s) { const k = clamp(1.2 - p.distanceTo(this.d.at) / 50, 0, 1) * Math.min(1, s); if (k < 0.08) return; this.rumble = k; this.rumbleT = 0.13; if (this.xr) { for (const h of this.p.hands) if (h.pulse) h.pulse(0.4 + 0.6 * k, 120); } else buzz([70, 40, Math.round(160 * k)]); }
  rumbles(dt) { if (!this.rumble || (this.rumbleT -= dt) > 0) return; if (this.xr) for (const h of this.p.hands) if (h.pulse) h.pulse(0.55 * this.rumble, 380); this.rumble = 0; }

  // ---------------------------------------------------------------- for the police and the car's glove box
  // one to look at, or for somebody to hold. full: all its triangles (close to), else a light one
  model(id, full = false) {
    const L = LOOK.far(id, full ? 0 : 800); if (!L) return null; const root = new THREE.Group(), grip = new THREE.Object3D(), muzzle = new THREE.Object3D(), me = this; root.name = 'gun ' + id; const m = new THREE.Mesh(L[0], L[1]); m.name = 'gun ' + id; root.add(m, grip, muzzle); muzzle.position.copy(LOOK.SPEC[LOOK.inner(id)].muzzle);
    return { root, grip, muzzle, fire() { if (!me.fx) return; muzzle.updateWorldMatrix(true, false); muzzle.getWorldPosition(_a); _b.set(0, 0, -1).transformDirection(muzzle.matrixWorld); me.fx.flash(_a, _b, 0.17); }, dispose() { root.removeFromParent(); } };
  }
  shot(from, to, kind = 'pistol', loud = 1) { if (!this.isReady) return; const fx = this.fx, me = this.d.at, far = _a.subVectors(to, from).length(); _a.divideScalar(far || 1); { const A = this.hits.cast(from, _a, far, this.hits.S); if (A.what && A.d < far - 0.05) to = _to.copy(A.point); }      // (as far as the first wall)
     fx.flash(from, _a, 0.17); fx.streak(from, to, { w: 0.016, r: 1, g: 0.75, b: 0.45, a: 0.8, speed: 190 }); this.sfx.play(kind === 'ak' ? 'ak' : kind === 'shotgun' ? 'shotgun' : 'pistol', from, 0.55 * loud, 0.92, 0.6); if (to.distanceToSquared(me) > 1.2) { fx.puff(to, 0.2, 0.72, 0.70, 0.66, 1); if (this.hits.nans(to)) return; this.sfx.play('thud', to, 0.3, 1, 0); } }

  // ---------------------------------------------------------------- put away
  // (paused, or a menu: the wheel's not left up)
  hush() { if (this.tip) this.tip.hide(); if (!this.isReady) return; this.keys.let(); this.wheel.shut(true); }
  stop() {
    this.want = null; if (!this.isReady) { this.have.length = 0; this.holding = null; return; } this.aim(false); this.none(); this.have.length = 0; this.last = this.away_ = null; this.free('left'); this.free('right'); this.reset(); this.said = {}; this.hintT = undefined; this.wheel.shut(true); this.tip.shut(); this.lying.stop(); for (const r of this.R) { r.on = false; r.g.visible = false; r.g.removeFromParent(); } this.alive.stop(); this.police.stop(); this.folk.reset(); this.cars.stop(); this.club.reset(); this.hits.true.clear(this.fx); this.fx.clear(); this.fx.boomAt = null; this.sfx.stop(); this.keys.stop(); for (const h of this.p.hands) if (h.extra && h.extra.gun) h.extra = null; this.change();
  }
  dispose() { this.stop(); this.dead = true; this.isReady = false; if (this.keys) this.keys.dispose(); if (this.wheel) this.wheel.dispose(); if (this.tip) this.tip.dispose(); if (this.lying) this.lying.dispose(); if (this.police) this.police.dispose(); if (this.cars) this.cars.dispose(); if (this.hits) this.hits.true.dispose(); if (this.G) for (const k in this.G) this.G[k].gone(); this.G = null; if (this.fx) this.fx.dispose(); if (this.sfx) this.sfx.dispose(); LOOK.unload(); }
}
const WHITE = [1, 1, 1, 1], SOOT = [0.010, 0.008, 0.006, 0.85], _ray = new THREE.Ray(), _to2 = V(), _n2 = V(), EAR = { p: V(), r: V() }, RAY = new THREE.Ray(), TAP = new THREE.Ray(), FROM = { p: V(), q: new THREE.Quaternion() }, MUZ = V(), DIR = V(), SP = V(), LAND = V(), SHIFT = new THREE.Matrix4();
