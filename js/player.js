// The player IS Ronnie: XR rig, hands (never controllers — you see hands whose
// fingers curl as you press the trigger/grip, or your real tracked fingers),
// grab/throw, hand velocity (for swats and slaps), physics hand bodies that can
// shove Tommy's ragdoll, grabbing Tommy himself, smooth locomotion + snap turn,
// the wrist Chonk Meter, Ronnie's ever-growing belly, and a first-person hand
// for playing on a phone / tablet.
import * as THREE from 'three';
import { feelFor } from './foods.js';
import { nearBlockers, NEAR_SAFE } from './perf.js';
import { Leap } from './jump.js';
import { Lean } from './xmas/lean.js';
import { Belly } from './belly.js';
import * as CANNON from 'cannon-es';
import { XRHandModelFactory } from 'three/addons/webxr/XRHandModelFactory.js';
import { TUNING, ROOM } from './config.js';
import { FONT, roundRect } from './textures.js';
import { skinTrackedHand } from './hands.js'; import { OwnHand as ControllerHand } from './ownhand.js';
import { GROUP } from './physics.js';
import { holdTransform } from './hold.js';
import { POSES } from './xmas/grips.js'; import { foodPose } from './xmas/mygrips.js';
import { CADENCE, DUTY, ev as gaitEv } from './gait.js';
import { haptics } from './haptics.js';

const HIST = 6;
const _m = new THREE.Matrix4(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const FLAT_REST = 1.45, FLAT_HELD = 0.785;      // (how far the hand on a screen's tipped: empty, and with something in it, stood up straight: hold.js LEAN)
export const SELF_LAYER = 5;      // your own body: never drawn by your own camera (see buildBelly)
const SIT_EYE = 0.68;             // seated eye height above the seat top (phone / computer)

class Hand {
  constructor(i) {
    this.index = i;
    this.source = null;
    this.handedness = i === 0 ? 'left' : 'right';
    this.isHand = false;
    this.sel = false; this.sq = false;
    this.held = null;
    this.heldPart = null;                    // a Tommy body part we're holding
    this.joint = null;                       // physics constraint for that
    this.ctrlHand = null;                    // hand model shown around the controller
    this.body = null;                        // kinematic physics sphere
    this.pos = new THREE.Vector3();          // grab point (world)
    this.quat = new THREE.Quaternion();
    this.palm = new THREE.Vector3();         // swat point (world)
    this.vel = new THREE.Vector3();
    this.speed = 0;
    this.fast = new THREE.Vector3(); this.fastT = -10;      // (the quickest it's just been: what a throw goes by)
    this.tracked = false;
    this.offPos = new THREE.Vector3();
    this.offQuat = new THREE.Quaternion();
    this.hist = Array.from({ length: HIST }, () => ({ p: new THREE.Vector3(), t: 0 }));
    this.hi = 0;
  }
  get grabbing() { return this.sel || this.sq; }
  pulse(intensity = 0.5, ms = 40) {
    const a = this.source?.gamepad?.hapticActuators?.[0];
    if (a && a.pulse) { try { a.pulse(intensity, ms); } catch (e) { /* ignore */ } }
  }
}

// THE CONTROLLERS (and their hand models) belong to the headset, not to one house: they're listened to once, and whoever's
// playing at the moment (`to`) is told. A new house's player is told straight away about controllers already switched on
const XRIN = [], HANDS = {}; let lent = false;      // (lent: the hallway has them)
function xrInput(renderer, i) {
  if (XRIN[i]) return XRIN[i];
  const X = XRIN[i] = { ctrl: renderer.xr.getController(i), grip: renderer.xr.getControllerGrip(i), hand: renderer.xr.getHand(i), data: null, to: null };
  const hmf = new XRHandModelFactory(); hmf.setPath('./assets/hands/');
  const tracked = X.tracked = hmf.createHandModel(X.hand, 'mesh'); X.hand.add(tracked); skinTrackedHand(tracked);
  X.ctrl.addEventListener('connected', (e) => { X.data = e.data; X.to && X.to.on(e.data); });
  X.ctrl.addEventListener('disconnected', () => { X.data = null; X.to && X.to.off(); });
  for (const [ev, k, d] of [['selectstart', 'sel', 1], ['selectend', 'sel', 0], ['squeezestart', 'sq', 1], ['squeezeend', 'sq', 0]]) X.ctrl.addEventListener(ev, () => X.to && (d ? X.to.down(k) : X.to.up(k)));
  return X;
}
function handModel(side) { let ch = HANDS[side]; if (!ch) { ch = HANDS[side] = new ControllerHand(side); ch.load().catch(e => { console.warn('hand model', e); delete HANDS[side]; }); } return ch; }
// (while there's no house round you, main.js's hallway shows them: the same hands, following the controllers)
// (made before the headset's session starts: a controller says it's there once, at the start of it, and somebody has to be listening)
export function makeHands(r) { for (const i of [0, 1]) { xrInput(r, i); handModel(i ? 'right' : 'left'); } }
// (both hand models, once they're there: the hallway's drawn with them in it before anybody's in the headset)
export async function handsHere() { for (let i = 0; i < 200; i++) { const L = ['left', 'right'].map(handModel); if (L.every(h => h.ready)) return L; await new Promise(r => setTimeout(r, 20)); } return []; }
export const handsReady = () => Object.values(HANDS).filter(h => h && h.ready);
export function handsIn(rig, r) { lent = true; makeHands(r); for (const X of XRIN) { rig.add(X.ctrl, X.grip, X.hand); X.to = null; } }
export function handsIdle(poses = {}) { for (const X of XRIN) { const d = X.data; if (!d || d.hand) continue; const ch = handModel(d.handedness === 'left' ? 'left' : 'right'); if (ch.root.parent !== X.grip) X.grip.add(ch.root); ch.root.visible = X.grip.visible; if (ch.ready) ch.fromGamepad(d.gamepad, poses[d.handedness] || 0); } }
// (where a hand's pointing finger ends, in the world: false if the hand's not there yet)
export function fingerTip(side, out) { const h = HANDS[side], b = h && h.ready && h.root.visible && h.root.parent && h.bones['index-finger-tip']; return b ? b.getWorldPosition(out) : false; }
// (and which way that finger points: knuckle to tip)
const _kn = new THREE.Vector3();
export function fingerWay(side, out) { const h = HANDS[side], a = h && h.ready && h.bones['index-finger-phalanx-proximal']; if (!a || !fingerTip(side, out)) return false; return out.sub(a.getWorldPosition(_kn)).normalize(); }
// (which controller's in which hand: { ctrl, grip, data } or null)
export const controllerOf = (side) => XRIN.find(X => X.data && X.data.handedness === side) || null;
export const xrThings = () => [...XRIN.flatMap(X => [X.ctrl, X.grip, X.hand]), ...Object.values(HANDS).map(h => h.root)];

export class Player {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.leap = new Leap(this);      // (jumping, and what you can jump over: jump.js)
    this.lean = new Lean(this);      // (in the headset: leaning over things never moves the room: xmas/lean.js)
    this.rig = new THREE.Group();
    this.rig.position.set(0.05, 0, 0.45);
    this.rig.add(camera);
    scene.add(this.rig);
    this.scale = 1;
    this.clearEffects();
    this.head = new THREE.Vector3();
    this.fwd = new THREE.Vector3(0, 0, -1);
    this.mouth = new THREE.Vector3();
    this.hands = [new Hand(0), new Hand(1)];
    this.onGrab = null; this.onRelease = null;
    this.snapReady = true;
    this.items = null;     // ItemManager, set by game
    this.tommy = null;     // set by game (for grabbing his ragdoll)
    this.physics = null;

    // both controller hand models load now, before the headset goes on, so they're there the moment you arrive (once: every house uses the same two)
    this.ctrlHands = { left: handModel('left'), right: handModel('right') };
    this.hands.forEach((h, i) => {
      const X = xrInput(renderer, i);
      h.ctrl = X.ctrl; h.grip = X.grip; h.hand = X.hand;
      h.wire = {
        on: (d) => { h.source = d; h.isHand = !!d.hand; h.handedness = d.handedness || h.handedness;
          h.sel = h.sq = false;
          if (!h.isHand) this.attachControllerHand(h); },
        off: () => { this.release(h, true); h.source = null; h.tracked = false; },
        down: (k) => { if ((this.claim && this.claim(h, k)) || (this.mine && this.mine(h, k))) { h[k] = true; return; } if (this.handsOff) return; const was = h.grabbing; h[k] = true; if (!was) this.grab(h); },      // (handsOff: they're pointing at a card, not picking things up)
        up: (k) => { h[k] = false; if (!h.grabbing) this.release(h); },
      };
    });

    this.buildWrist();
    this.buildBelly();
    if (!lent) this.takeHands();
  }

  // the controllers and hands are in this house now (after the hallway had them)
  takeHands() { lent = false; this.hands.forEach((h, i) => { const X = XRIN[i]; this.rig.add(X.ctrl, X.grip, X.hand); X.to = h.wire; h.sel = h.sq = false; if (X.data) { if (h.source !== X.data) h.wire.on(X.data); } else h.source = null; }); }
  // (the headset's back on: buttons let go of while it was off never said so)
  syncHands() { for (const h of this.hands) { const b = h.source && h.source.gamepad && h.source.gamepad.buttons; if (!b) continue; const was = h.grabbing; h.sel = !!(b[0] && b[0].pressed); h.sq = !!(b[1] && b[1].pressed); if (was && !h.grabbing) this.release(h); } }
  // leaving this house: the controllers and hand models are the headset's (they stay); everything else goes with the scene
  dispose() {
    for (const X of XRIN) if (this.hands.some(h => h.wire === X.to)) X.to = null;
    for (const h of this.hands) { h.held = h.heldPart = h.extra = null; h.source = null; }
    this.wrist && this.wrist.removeFromParent(); this.rig.remove(...xrThings()); this.rig.removeFromParent(); this.camera.removeFromParent();
  }

  handByHandedness(side) { return this.hands.find(h => h.source && h.handedness === side) || null; }

  // A hand model wrapped around the (invisible) controller.
  attachControllerHand(h) {
    const side = h.handedness === 'left' ? 'left' : 'right';
    const ch = this.ctrlHands[side] = handModel(side);
    if (h.ctrlHand && h.ctrlHand !== ch) h.ctrlHand.root.visible = false;
    h.grip.add(ch.root);
    h.ctrlHand = ch;
  }

  // Noah's tackle: everything in your hands goes flying
  dropAll() {
    for (const h of this.hands) { if (h.heldPart) this.releaseTommy(h); if (h.held) { const it = h.held; this.release(h, true); it.vel.set((Math.random() - 0.5) * 2, 1.5, (Math.random() - 0.5) * 2); } }
    if (this.flatHolder?.held) { const it = this.flatHolder.held; this.flatDrop(); it.vel.set((Math.random() - 0.5) * 2, 1.5, 1); }
  }

  // Knocked flat on your back (Noah's tackle, Tommy's trip): the whole rig tips
  // over around your feet, you lie on the floor for a moment, then get back up.
  // dir: horizontal direction you get pushed in. lie: seconds on the floor.
  knockDown(dir, lie = 2.0) {
    if (this.knock || this.throwAnim) return;
    // (in the headset your view's never tipped over: it goes dark a moment, and you're stuck where you are till you're "up")
    if (this.comfort && this.renderer.xr.isPresenting) { this.comfort.blink(null, { out: 0.1, hold: 0.45, back: 0.5 }); this.fx.frozen = Math.max(this.fx.frozen || 0, 0.8 + lie * 0.5); return; }
    this.rig.updateMatrixWorld(true);
    this.camera.getWorldPosition(_v);
    const d = new THREE.Vector3(dir.x, 0, dir.z);
    if (d.lengthSq() < 1e-6) d.set(-this.fwd.x, 0, -this.fwd.z);
    d.normalize();
    // remember the yaw as a plain number: copying the quaternion back can come out
    // as an equivalent Euler with x = z = 180°, which turned the walking controls round
    this.knock = { t: 0, lie, pos: this.rig.position.clone(), yaw: this.rig.rotation.y, q: this.rig.quaternion.clone(), pivot: new THREE.Vector3(_v.x, 0, _v.z), axis: new THREE.Vector3().crossVectors(UP, d).normalize() };
  }
  updateKnock(dt) {
    const k = this.knock;
    k.t += dt;
    const FALL = 0.35, LIE = 0.6 + k.lie, UPT = 0.9, MAX = 1.3;
    let a;
    if (k.t < FALL) { const u = k.t / FALL; a = MAX * u * u; }                       // topple, speeding up
    else if (k.t < FALL + 0.25) a = MAX - 0.12 * Math.sin((k.t - FALL) / 0.25 * Math.PI);   // thud + little bounce
    else if (k.t < LIE) a = MAX;
    else if (k.t < LIE + UPT) { const u = (k.t - LIE) / UPT; a = MAX * (1 - u * u * (3 - 2 * u)); }
    else a = 0;
    _q.setFromAxisAngle(k.axis, a);
    this.rig.position.copy(k.pos).sub(k.pivot).applyQuaternion(_q).add(k.pivot);
    this.rig.quaternion.copy(_q).multiply(k.q);
    if (k.t >= LIE + UPT) { this.rig.position.copy(k.pos); this.rig.rotation.set(0, k.yaw, 0); this.knock = null; this.resetHandHistory(); }
  }

  // ---------------- status effects from the squad's interventions ----------------
  // dizzy (wobbly view, drifting), frozen (can't walk), jig (forced to dance),
  // tether (on Ian's line: can't get far), spin (nutmegged), slow, noEat.
  effect(kind, dur, opts = {}) {
    const fx = this.fx;
    if (kind === 'tether') { this.rig.updateMatrixWorld(true); this.camera.getWorldPosition(_v); fx.tether = { t: dur, x: _v.x, z: _v.z, r: opts.r || 0.6 }; return; }
    if (kind === 'spin') { fx.spin = Math.max(fx.spin, dur); fx.spinLeft = Math.PI * 2 * (opts.turns || 1); fx.spinSpeed = opts.speed || 7; return; }
    if (kind === 'dizzy') fx.dizzyAmp = Math.max(opts.amp || 1, fx.dizzy > 0 ? fx.dizzyAmp || 1 : 0);
    if (kind === 'siu') { this.siuAnim = { t: 0 }; fx.frozen = Math.max(fx.frozen, dur); return; }
    fx[kind] = Math.max(fx[kind] || 0, dur);
  }
  clearEffects() { if (this.jigY) this.rig.position.y -= this.jigY; if (this.siuY) { this.rig.position.y -= this.siuY; this.siuY = 0; } this.siuAnim = null; this.fx = { dizzy: 0, frozen: 0, jig: 0, tether: null, spin: 0, spinLeft: 0, slow: 0, noEat: 0 }; this.jigY = 0; }
  get stunned() { return !!(this.knock || this.throwAnim || this.fx.frozen > 0 || this.fx.jig > 0); }
  get canEat() { return !(this.fx.noEat > 0) && !this.knock && !this.throwAnim; }
  // Lewis picks you up and throws you across the room: fly in an arc to `to`, land in a heap
  throwTo(to, height = 1.2) {
    if (this.knock || this.throwAnim) return;
    this.rig.updateMatrixWorld(true); this.camera.getWorldPosition(_v);
    this.throwAnim = { t: 0, dur: 0.9, from: this.rig.position.clone(), dx: to.x - _v.x, dz: to.z - _v.z, h: height };
  }
  updateEffects(dt, t) {
    const fx = this.fx;
    for (const k of ['dizzy', 'frozen', 'jig', 'spin', 'slow', 'noEat']) if (fx[k] > 0) fx[k] = Math.max(0, fx[k] - dt);
    // thrown across the room
    if (this.throwAnim) {
      const a = this.throwAnim; a.t += dt;
      const u = Math.min(1, a.t / a.dur);
      this.rig.position.set(a.from.x + a.dx * u, a.from.y + Math.sin(u * Math.PI) * a.h, a.from.z + a.dz * u);
      if (u >= 1) { this.rig.position.y = a.from.y; this.throwAnim = null; this.resetHandHistory(); this.onLanded && this.onLanded(); this.knockDown({ x: a.dx, z: a.dz }, 1.2); }
      return;
    }
    // dizzy: the view sways and you drift sideways
    if (fx.dizzy > 0 && !this.knock) {
      const k = Math.min(1, fx.dizzy) * (fx.dizzyAmp || 1), f = 1 + (k - 1) * 0.6;     // amp > 1: faster and wilder
      this.rotateAroundHead(Math.sin(t * 1.7 * f) * 0.35 * dt * k);
      _v.set(this.fwd.z, 0, -this.fwd.x).normalize().multiplyScalar(Math.sin(t * 1.1 * f) * 0.35 * dt * k);
      this.rig.position.add(_v);
      if (this.flatMode) { this.camera.rotation.z = Math.sin(t * 1.3 * f) * 0.12 * k; this.camera.rotation.x += Math.sin(t * 2.3 * f) * 0.05 * k; }
    }
    // nutmegged: spin round once
    if (fx.spinLeft > 0) { const step = Math.min(fx.spinLeft, dt * (fx.spinSpeed || 7)); fx.spinLeft -= step; this.rotateAroundHead(step); }
    // SIUUU: crouch, jump, turn round in the air, land
    if (this.siuAnim) {
      const a = this.siuAnim; a.t += dt;
      const y = a.t < 0.25 ? -0.12 * a.t / 0.25 : a.t < 0.85 ? -0.12 + Math.sin((a.t - 0.25) / 0.6 * Math.PI) * 0.75 + 0.12 * (a.t - 0.25) / 0.6 : 0;
      this.rig.position.y += y - (this.siuY || 0); this.siuY = y;
      if (a.t > 0.3 && a.t < 0.8) this.rotateAroundHead(Math.PI * dt / 0.5);
      if (a.t >= 0.9) { this.rig.position.y -= this.siuY || 0; this.siuY = 0; this.siuAnim = null; this.resetHandHistory(); }
    }
    // Irish jig: bounce up and down
    const jy = fx.jig > 0 ? Math.abs(Math.sin(t * 9)) * 0.09 : 0;
    this.rig.position.y += jy - (this.jigY || 0); this.jigY = jy;
    // on Ian's line: can't get further than r from where you were hooked
    if (fx.tether) {
      fx.tether.t -= dt;
      this.rig.updateMatrixWorld(true); this.camera.getWorldPosition(_v);
      const dx = _v.x - fx.tether.x, dz = _v.z - fx.tether.z, d = Math.hypot(dx, dz);
      if (d > fx.tether.r) { const f = (d - fx.tether.r) / d; this.rig.position.x -= dx * f; this.rig.position.z -= dz * f; }
      if (fx.tether.t <= 0) fx.tether = null;
    }
  }
  get downed() { return !!this.knock; }

  // where the on-screen hand is (phone mode) — Dylan clings to it
  flatAnchorPos() {
    if (!this.flatGrip) return this.head.clone();
    return this.flatGrip.getWorldPosition(new THREE.Vector3());
  }

  // Kinematic spheres that follow your palms, so you can physically shove Tommy.
  setPhysics(physics) {
    this.physics = physics;
    this.flatBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 });
    this.flatBody.addShape(new CANNON.Sphere(0.03));
    physics.world.addBody(this.flatBody);
    for (const h of this.hands) {
      h.body = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionFilterGroup: GROUP.HAND, collisionFilterMask: GROUP.RAGDOLL | GROUP.CHARS });
      h.body.addShape(new CANNON.Sphere(0.05));
      h.body.position.set(0, -10, 0);
      physics.world.addBody(h.body);
    }
  }

  // ---------------- per-frame ----------------
  update(dt, t) {
    const xr = this.renderer.xr.isPresenting;
    // food that's been finished (or taken away) leaves your hand: you go and get another one
    for (const h of this.hands) if (h.held && h.held.dead) h.held = null;
    if (this.flatHolder && this.flatHolder.held && this.flatHolder.held.dead) { this.flatHolder.held = null; this.flatEatT = -1; }
    this.rig.updateMatrixWorld(true);

    // head, forward, mouth
    this.camera.getWorldPosition(this.head);
    this.camera.getWorldDirection(this.fwd);
    _v.set(0, -1, 0).applyQuaternion(this.camera.getWorldQuaternion(_q));
    this.mouth.copy(this.head).addScaledVector(_v, 0.075 * this.scale).addScaledVector(this.fwd, 0.06 * this.scale);

    this.leap.step(dt);
    if (xr) {
      for (const h of this.hands) this.updateHand(h, dt, t);
      if (this.reach) this.reach.update(dt);      // (what each hand's pointing at or touching: lit up, and what a press takes)
      this.hop(dt); if (!this.stunned && !this.menuLock && !this.emoteLock) this.locomotion(dt, this.fx.slow > 0 ? 0.45 : 1); else this.lean.see(false, false);     // (not while a menu's open)
    } else {
      for (const h of this.hands) { if (h.body) h.body.position.set(0, -10, 0); if (h.ctrlHand) h.ctrlHand.root.visible = false; }
      if (this.reach && this.reach.on) this.reach.update(dt);
      const mv = this.flatMove;
      if ((this.stunned || this.menuLock || this.emoteLock) && mv) this.flatMove = { x: 0, z: 0 };
      else if (this.fx.slow > 0 && mv) this.flatMove = { x: mv.x * 0.45, z: mv.z * 0.45 };
      this.updateFlat(dt, t);
      if (mv) this.flatMove = mv;
    }
    if (this.knock) this.updateKnock(dt);
    this.updateEffects(dt, t);
    this.placeHeld();
    this.updateWristParent(xr); this.wristFx(dt);
    this.updateBelly(dt, t);
    this.updateSeat(dt, xr);
  }

  // ---------------- sitting down (any seat: sofas, chairs, stools) ----------------
  // seat: { x, z, yaw (the way a sitter faces), h (the seat top) }. The view glides into the seat, lowers to a seated eye
  // height and turns to face the seat's way. Moving (or SIT again) stands you back up in front of it.
  sitAt(seat) {
    if (!seat) return;
    this.rig.updateMatrixWorld(true); this.camera.getWorldPosition(_v);
    const xr = this.renderer.xr.isPresenting;
    // how far down: on a screen your eye is at 1.6 m, so down to the seat plus a sitting eye height. In a headset your
    // real head height counts (if you've really sat down, it barely moves; stood up, you go down to the seat)
    const eyeLocal = xr ? this.camera.position.y * this.scale + (this.comfort ? this.comfort.lift : 0) : (this.eyeH ?? 1.6);
    const drop = Math.max(0, eyeLocal - (seat.h + (xr ? 0.74 : SIT_EYE)));
    this.seat = seat;
    this.seatAnim = { t: 0, dur: 0.5, x0: _v.x, z0: _v.z, x1: seat.x, z1: seat.z, y0: this.sitY || 0, y1: drop };
    if (xr) { const have = Math.atan2(-this.fwd.x, -this.fwd.z), want = seat.yaw + Math.PI; this.rotateAroundHead(Math.atan2(Math.sin(want - have), Math.cos(want - have))); }
    else { this.flatYaw = seat.yaw + Math.PI - this.rig.rotation.y; this.flatPitch = -0.12; }
  }
  standUp() {
    const s = this.seat; if (!s) return;
    this.seat = null;
    this.rig.updateMatrixWorld(true); this.camera.getWorldPosition(_v);
    this.seatAnim = { t: 0, dur: 0.4, x0: _v.x, z0: _v.z, x1: s.x + Math.sin(s.yaw) * 0.6, z1: s.z + Math.cos(s.yaw) * 0.6, y0: this.sitY || 0, y1: 0, up: true };
    this.onStand && this.onStand(s);
  }
  get seated() { return !!this.seat; }
  updateSeat(dt) {
    const a = this.seatAnim; if (!a) return;
    a.t += dt; const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
    this.rig.updateMatrixWorld(true); this.camera.getWorldPosition(_v);
    this.rig.position.x += a.x0 + (a.x1 - a.x0) * e - _v.x; this.rig.position.z += a.z0 + (a.z1 - a.z0) * e - _v.z;
    const y = a.y0 + (a.y1 - a.y0) * e; this.rig.position.y -= y - (this.sitY || 0); this.sitY = y;
    if (k >= 1) { this.seatAnim = null; if (a.up) this.clampHead(); }
  }

  // (moon { g, up(player) }: on the moon, for a minute. Down slower, and how hard you push off. xmas/extras/cheats.js)
  // JUMP: up, and over whatever's low enough (jump.js). On a screen it's the view that goes up; in a headset it's you and your room (hop(), and not as high, with your feet on the carpet)
  jump() { if (!this.leap.canJump || this.seat || this.seatAnim || this.drive || this.menuLock || this.stunned) return false; const v = this.leap.up(); this.jumpV = this.moon ? this.moon.up(this) : v; this.jumpY = Math.max(this.jumpY || 0, 0.0001); return true; }
  hop(dt) {
    if (!(this.jumpY > 0) && !this.hopY) return; if (this.jumpY > 0) { const was = this.jumpY; this.jumpV -= (this.moon ? this.moon.g : 9.8) * dt; this.jumpY = this.seat || this.seatAnim || this.drive ? 0 : Math.max(0, this.jumpY + this.jumpV * dt); this.leap.roof(was); if (!this.jumpY) { this.jumpV = 0; for (const h of this.hands) h.pulse && h.pulse(0.35, 40); this.onLand && this.onLand(); } }
    const y = (this.jumpY || 0) * this.scale; this.rig.position.y += y - (this.hopY || 0); this.hopY = y; }

  updateHand(h, dt, t) {
    h.tracked = false;
    if (h.ctrlHand) h.ctrlHand.root.visible = !!h.source && !h.isHand && h.grip.visible;
    if (!h.source) { if (h.body) h.body.position.set(0, -10, 0); return; }
    if (h.isHand) {
      const j = h.hand.joints;
      const it = j['index-finger-tip'], th = j['thumb-tip'], wr = j['wrist'], mc = j['middle-finger-metacarpal'];
      if (it && th && wr && it.visible && th.visible && wr.visible) {
        it.getWorldPosition(h.pos); th.getWorldPosition(_v); h.pos.add(_v).multiplyScalar(0.5);
        wr.getWorldQuaternion(h.quat);
        (mc && mc.visible ? mc : wr).getWorldPosition(h.palm);
        h.tracked = true;
      }
    } else if (h.grip.visible) {
      h.grip.matrixWorld.decompose(h.pos, h.quat, _s);
      h.palm.copy(h.pos);
      h.tracked = true;
    }
    if (!h.tracked) { if (h.body) h.body.position.set(0, -10, 0); return; }

    // velocity from a short position history (works for hands and controllers)
    const slot = h.hist[h.hi]; slot.p.copy(h.palm); slot.t = t; h.hi = (h.hi + 1) % HIST;
    const oldest = h.hist[h.hi];
    const span = t - oldest.t;
    if (span > 0.005 && span < 0.5) { h.vel.subVectors(h.palm, oldest.p).multiplyScalar(1 / span); h.speed = h.vel.length(); }
    // (and the quickest it's been going this last tenth of a second: what a throw goes by. You let go a touch after your hand's at its fastest)
    const e2 = h.hist[(h.hi + HIST - 3) % HIST], s2 = t - e2.t; if (s2 > 0.004 && s2 < 0.2) { _v.subVectors(h.palm, e2.p).multiplyScalar(1 / s2); if (t - h.fastT > 0.1 || _v.lengthSq() > h.fast.lengthSq()) { h.fast.copy(_v); h.fastT = t; } }

    // fingers follow the trigger / grip
    if (h.ctrlHand && !h.isHand) h.ctrlHand.fromGamepad(h.source.gamepad, this.handPose && this.handPose[h.handedness] ? this.handPose[h.handedness] : h.held && !h.isHand ? foodPose(h.held.type) : h.heldPart || h.door ? POSES.fist : h.extra ? (h.extraPose || h.extraCurl || 0.7) : 0);

    // physics hand follows the palm (with its velocity, so it imparts momentum)
    if (h.body) {
      h.body.position.set(h.palm.x, h.palm.y, h.palm.z);
      h.body.velocity.set(h.vel.x, h.vel.y, h.vel.z);
      h.body.collisionResponse = !h.heldPart && !(this.gentle && this.gentle(h));      // (gentle: a hero's open hand never knocks anybody. hero/folkhit.js)
      h.body.shapes[0].radius = 0.05 * this.scale; h.body.updateBoundingRadius();
    }

    // held item follows the hand
    if (h.held && h.held.dead) h.held = null;
    // (the held item itself is placed in placeHeld(), after everything has moved)
  }

  // Put held food exactly in the hand. Runs LAST each frame, after walking, dizzy
  // sway, spins, jigs, falls and jumps have moved the view, so it can't lag behind
  // the hand and float next to it.
  placeHeld() {
    this.rig.updateMatrixWorld(true);
    for (const h of this.hands) {
      const it = h.held; if (!it || it.dead || !h.tracked) continue;
      const o = it.obj;
      if (h.isHand) {     // real tracked fingers do the holding: keep it where it was pinched
        const j = h.hand.joints, a = j['index-finger-tip'], b = j['thumb-tip'], w = j['wrist'];
        if (a && b && w) { a.getWorldPosition(h.pos); b.getWorldPosition(_v); h.pos.add(_v).multiplyScalar(0.5); w.getWorldQuaternion(h.quat); }
        o.position.copy(h.offPos).applyQuaternion(h.quat).add(h.pos);
        o.quaternion.copy(h.quat).multiply(h.offQuat);
      } else {            // controller: it sits in the fist, fingers closed round it
        h.grip.matrixWorld.decompose(h.pos, h.quat, _s);
        const ht = holdTransform(it.type, h.handedness === 'left' ? 'left' : 'right');
        o.position.copy(ht.p).multiplyScalar(_s.x).applyQuaternion(h.quat).add(h.pos);
        o.quaternion.copy(h.quat).multiply(ht.q);
      }
      if (it.onPlace) it.onPlace(h, this);      // (a mop on the floor, a phone held up: it sits its own way. favours.js)
    }
    const f = this.flatHolder;
    if (this.flatMode && f && f.held && !f.held.dead && !f.held.filling) {      // (not while it's standing under the tap being filled)
      this.camera.updateMatrixWorld(true);
      this.flatGrip.updateMatrixWorld(true);
      this.flatGrip.matrixWorld.decompose(_v, _q, _s);
      const ht = holdTransform(f.held.type, 'right'), o = f.held.obj;
      o.position.copy(ht.p).multiplyScalar(_s.x).applyQuaternion(_q).add(_v);
      o.quaternion.copy(_q).multiply(ht.q);
      if (f.held.onPlace) { f.pos = (f.pos || new THREE.Vector3()).copy(_v); f.held.onPlace(f, this); }
    }
  }

  // The trigger or the grip goes down with an empty hand: it takes whatever's lit up for that hand, near or far (food, a loose
  // thing, a handle), or whoever's in it (xmas/reach.js works out which, every picture, before you press)
  grab(h) {
    if (this.noGrab || this.wheelOpen || this.menuLock) return;      // (Imposter: no picking anything up; the trigger's picking an emote)
    if (!h.tracked || h.held || h.heldPart || h.remoteGrab || !this.items || (this.swinging && this.swinging(h))) return;      // (swinging: xmas/clout.js)
    if (this.reach) this.reach.press(h); else this.grabTommy(h);
  }
  // something to eat or drink into that hand (far: it comes to you, so nobody has to bend down for it)
  takeItem(h, it, far = false) {
    if (far) { it.pos.copy(h.pos); it.prev.copy(h.pos); it.resting = false; it.shelf = false; this.items.onPointGrab && this.items.onPointGrab(it); }
    if (it.heldBy && it.heldBy !== h) { it.heldBy.held = null; }
    it.heldBy = h; h.held = it; it.resting = false;
    it.vel.set(0, 0, 0);
    _qi.copy(h.quat).invert();
    h.offPos.subVectors(it.pos, h.pos).applyQuaternion(_qi);
    if (h.offPos.length() > 0.03) h.offPos.setLength(0.03);  // pull it snugly into the hand
    h.offQuat.copy(_qi).multiply(it.obj.quaternion);
    h.pulse(0.4, 30);
    this.onGrab && this.onGrab(it, h);
  }

  // Grab whichever bit of Tommy is in your hand and hang on with a springy joint.
  // (who, part, at: that one, by that bit, at that very spot: hero/folkhit.js take)
  grabTommy(h, who = null, part = null, at = null) {
    if (!this.cast || !this.physics || !h.body) return;
    if (!part) for (const c of this.cast) { part = c.partAt(h.pos, 0.07 * this.scale); if (part) { who = c; break; } }
    if (!part) return;
    // one of the host's people (a joining player's game): the host's game does the holding, following this hand
    if (who.netDriven && this.remoteGrab) { h.remoteGrab = { who, part }; h.pulse(0.8, 60); this.remoteGrab(h, who, part, 'start'); return; }
    h.heldWho = who;
    const b = part.body;
    _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w).invert();
    const g = at || h.pos; _v.set(g.x - b.position.x, g.y - b.position.y, g.z - b.position.z).applyQuaternion(_q);
    if (at) h.body.position.set(h.palm.x, h.palm.y, h.palm.z); else h.body.position.set(h.pos.x, h.pos.y, h.pos.z);
    h.joint = new CANNON.PointToPointConstraint(h.body, new CANNON.Vec3(g.x - h.palm.x, g.y - h.palm.y, g.z - h.palm.z), b, new CANNON.Vec3(_v.x, _v.y, _v.z), 4000);
    this.physics.world.addConstraint(h.joint);
    part.grabbed = true;
    h.heldPart = part;
    h.pulse(0.8, 60);
    who.grabbed(part);
  }

  // how fast something leaves your hand in the headset. Put down gently, it goes just as your hand was going; thrown, it goes further than
  // that, and the lighter it is the further (a sweet or a mince pie flies across the room; a bottle or a chair doesn't)
  throwVel(h, mass, out) {
    const s = h.fast.length(); if (s < 1 || h.fast.dot(h.vel) < 0) return out.copy(h.vel); const u = Math.min(1, (s - 1) / 1.4), k = THREE.MathUtils.clamp(2.25 - (mass || 0.2) * 1.5, TUNING.throwBoost, 2.2);
    out.copy(h.vel).lerp(h.fast, u).multiplyScalar(1 + (k - 1) * u); const l = out.length(); return l > 15 ? out.multiplyScalar(15 / l) : out;
  }

  releaseTommy(h) {
    if (h.remoteGrab) { const g = h.remoteGrab; h.remoteGrab = null; this.remoteGrab && this.remoteGrab(h, g.who, g.part, 'end'); return; }
    if (!h.heldPart) return;
    this.physics.world.removeConstraint(h.joint);
    h.joint = null;
    const b = h.heldPart.body;
    b.velocity.x += h.vel.x * 0.5; b.velocity.y += h.vel.y * 0.5; b.velocity.z += h.vel.z * 0.5;
    if (!this.hands.some(o => o !== h && o.heldPart === h.heldPart)) h.heldPart.grabbed = false;
    h.heldPart = null;
    h.heldWho && h.heldWho.released();
    h.heldWho = null;
  }

  release(h, silent = false) {
    if (h.extra && (h.extra.gun || (h.extra.keep && h.extra.keep(h)))) return;      // (the dream: a gun's not dropped when a button comes up. dream/guns.js. Nor's a thing you've to press the trigger to use: xmas/extras/held.js)
    if (h.extra) { this.releaseExtra && this.releaseExtra(h); h.extra = null; return; }
    if (h.heldPart || h.remoteGrab) { this.releaseTommy(h); return; }
    const it = h.held;
    if (!it) return;
    if (it.stick && !silent && !it.dead) return;      // (something you've been handed to help with: it stays in your hand till you're done. favours.js)
    h.held = null;
    if (it.heldBy !== h) return;
    it.heldBy = null;
    if (it.dead) return;
    this.throwVel(h, it.def.mass, it.vel);
    const sp = it.vel.length();
    it.spin.set((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).multiplyScalar(sp * 6);
    it.thrownByPlayer = sp > 1.2;
    if (!silent) this.onRelease && this.onRelease(it, h, sp);
  }

  // Left stick: smooth move (head-relative). Right stick: 30° snap turn.
  locomotion(dt, mul = 1) {
    let mx = 0, mz = 0, turn = 0;
    for (const h of this.hands) {
      const gp = h.source?.gamepad;
      if (!gp || h.isHand) continue;
      const ax = gp.axes.length >= 4 ? gp.axes[2] : gp.axes[0] || 0;
      const ay = gp.axes.length >= 4 ? gp.axes[3] : gp.axes[1] || 0;
      if (h.handedness === 'left') { mx = ax; mz = ay; const click = !!(gp.buttons[3] && gp.buttons[3].pressed); if (click && !this.sprintHeld) { this.sprint = !this.sprint; h.pulse && h.pulse(0.5, 60); } this.sprintHeld = click; }   // click the left stick: sprint on / off
      else turn = (this.noTurn || this.emoteLock) ? 0 : ax;      // (not while the emote wheel is using the stick)
      const ab = !!(gp.buttons[4] && gp.buttons[4].pressed), k = 'abHeld' + h.handedness;      // X (left): sit down in the seat you're by, or get in the car. A (right): jump. Sat down or driving, either one's up and out
      if (ab && !this[k]) { if (h.handedness === 'right' && !this.seat && !this.seatAnim && !this.drive) this.onJumpButton && this.onJumpButton(); else if (!(this.jumpY > 0)) this.onSitButton && this.onSitButton(); h.pulse && h.pulse(0.4, 50); } this[k] = ab;
    }
    if (this.drive) { this.drive.stick(mx, mz); this.snapReady = false; this.lean.forget(); return; }      // (driving: xmas/drive.js)
    if (this.seat && (Math.abs(mx) > 0.5 || Math.abs(mz) > 0.5)) this.standUp(); if (this.noWalk) mx = mz = 0;      // (noWalk: hopping from spot to spot instead: xmas/vrhouse.js)
    if (this.seat || this.seatAnim) { mx = 0; mz = 0; }
    const F = this.comfort && this.comfort.F;      // (how you like to walk in the headset: xmas/vrcomfort.js)
    if (Math.abs(mx) > 0.15 || Math.abs(mz) > 0.15) {
      _v.set(this.fwd.x, 0, this.fwd.z).normalize();
      _v2.crossVectors(_v, UP);       // right
      const sp = TUNING.moveSpeed * dt * mul * (this.speedMul || 1) * (this.puSpeed || 1) * (this.pace || 1) * (this.stride || 1) * (this.sprint ? (F ? F.run : 2.1) : 1) * (this.ghost ? 1.25 : 1) * (F ? F.speed : 1);
      this.rig.position.addScaledVector(_v, -mz * sp).addScaledVector(_v2, mx * sp); this.lean.stick = true;
    }
    if (this.snapReady && Math.abs(turn) > 0.7) {
      this.snapReady = false;
      this.rotateAroundHead(-Math.sign(turn) * THREE.MathUtils.degToRad((this.comfort && this.comfort.turn) || TUNING.snapTurnDeg));
    } else if (Math.abs(turn) < 0.3) this.snapReady = true;
    this.clampHead();
  }

  // Keep Ronnie's head inside the room and out of the furniture.
  clampHead() {
    if (this.seat || this.seatAnim) { this.lean.forget(); return; }      // (sat in a seat, or getting in or out of it: the seat is inside the sofa)
    if (!this.flatMode) { this.lean.step(); if (!this.ghost) this.footing(this.lean.x, this.lean.z, this.leap.on ? this.leap : null); return; }      // (in the headset the stick's stopped by things and your real head never is: xmas/lean.js)
    this.lean.lost = true;
    this.rig.updateMatrixWorld(true);
    this.camera.getWorldPosition(_v);
    if (this.zoomLean > 0.001) { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.getWorldQuaternion(new THREE.Quaternion())); _v.addScaledVector(f, -this.zoomLean); }   // (ignore the darts lean-in)
    const m = 0.2, B = this.room ? this.room.outer || this.room.bounds : { x0: -ROOM.w / 2, x1: ROOM.w / 2, z0: -ROOM.d / 2, z1: ROOM.d / 2 };
    let cx = THREE.MathUtils.clamp(_v.x, B.x0 + m, B.x1 - m), cz = THREE.MathUtils.clamp(_v.z, B.z0 + m, B.z1 - m);
    const r0 = 0.22, sx = cx, sz = cz, over = this.leap.on ? this.leap : null;      // (over: in the air, and what's lower than your feet's not in the way: jump.js)
    // (a ghost (Imposter, once you're dead) floats straight through walls and furniture, anywhere in the map)
    if (this.ghost) { this.rig.position.x += cx - _v.x; this.rig.position.z += cz - _v.z; return; }
    const push = (list) => { for (let pass = 0; pass < 2; pass++) for (const b of list) {     // (twice: pushed out of one thing into the next, in a corner, settles)
      if (b.park) continue;                                     // (out in the park, further down: these are only near enough for the family's own way about)
      if (b.soft) continue;                                     // small things (chairs, lamps, plants, decorations) never stop you: you slide past
      if (b.door) { const dd = this.room && this.room.doors && this.room.doors.find(x => x.blk === b); if (dd && /fridge|freezer|oven|dishwasher|washer|microwave|cupboard|drawer|wardrobe|larder|cabinet|unit/i.test(dd.name || '')) continue; }      // (an open appliance or cupboard door's clear space: you stand in front of it to get things out)
      const nx = THREE.MathUtils.clamp(cx, b.x0, b.x1), nz = THREE.MathUtils.clamp(cz, b.z0, b.z1);
      const dx = cx - nx, dz = cz - nz, d = Math.hypot(dx, dz), r = d < r0 && over ? over.near(b, r0, cx, cz, 'house') : r0;
      if (d < r) { if (d < 1e-4) { cz = b.z1 + r; } else { cx = nx + dx / d * r; cz = nz + dz / d * r; } if (Math.abs(cx - sx) > NEAR_SAFE || Math.abs(cz - sz) > NEAR_SAFE) far = true; }
    } };
    let far = false;
    if (this.room) { push(nearBlockers(this.room, sx, sz));      // (only the furniture near you: perf.js; the whole lot if you were ever pushed further than that covers)
      if (far) { cx = sx; cz = sz; push(this.room.blockers || []); } }
    if (this.room && this.room.park) { const P = this.parkAt || (this.parkAt = { x: 0, z: 0 }); P.x = cx; P.z = cz; if (this.room.park.push(P, r0, Math.max(this.floorY || 0, this.under || 0), 0.2, over)) { cx = P.x; cz = P.z; } }      // (out in the park: the homes, the wall, the water: levels/park.js)
    this.rig.position.x += cx - _v.x; this.rig.position.z += cz - _v.z;
    this.footing(cx, cz, over);
  }
  footing(cx, cz, over) {
    // raised floors (the Oysterfleet's top-left seating area): step up and down smoothly
    const fy = this.under = this.room?.floorAt ? this.room.floorAt(cx, cz) : 0; if (over) { if (this.room?.park?.pool?.near(cx, cz, 1.4)) over.perch = over.held = null; else if (over.settle(cx, cz, fy)) return; }      // (in the air, or stood on a table. By the pool, its own way in and out)
    const f0 = this.floorY || 0, pool = this.room?.park?.pool?.foot(f0, fy) ?? null, f1 = pool !== null ? pool : Math.abs(fy - f0) < 0.005 ? fy : f0 + (fy - f0) * 0.25;      // (pool: in and out of the water, gently: levels/park_pool.js)
    if (f1 !== f0) { this.rig.position.y += f1 - f0; this.floorY = f1; }
  }

  // ---------------- phone / tablet / desktop (no headset) ----------------
  // the hand you see: made ahead (main.js, behind the ready screen), so its pictures and shaders aren't in your first picture of the house
  flatHand() { if (!this.flatHandModel) { const h = this.flatHandModel = new ControllerHand('right'); this.flatHere = h.load().then(() => { h.root.visible = true; }).catch(() => {}); } return this.flatHere; }
  // (and the other one, likewise: its forearm's a while to work out, and it was done a quarter of a second after you were in. In before there was time for it? It's fetched a second or two on, or the moment it's wanted. make: only its place, for now)
  flatHandLeft(load = true) { const h = this.flatHandL || (this.flatHandL = new ControllerHand('left')); if (load && !this.flatHereL) this.flatHereL = h.load().then(() => { h.root.visible = true; }).catch(() => {}); return this.flatHereL; }
  enterFlat() {
    this.flatMode = true;
    if (this.flatHolder) return;
    this.flatYaw = 0; this.flatPitch = -0.22;
    this.flatMove = { x: 0, z: 0 };
    // an invisible "controller" held in front-right of the camera, with a hand around it
    this.flatGrip = new THREE.Group();
    this.flatGrip.position.set(0.18, -0.21, -0.4);
    this.flatGrip.rotation.set(FLAT_REST, 0.3, 0);
    this.itemTwist = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);  // item "up" = through the fist
    this.camera.add(this.flatGrip);
    this.flatHand(); this.flatGrip.add(this.flatHandModel.root);
    // the other hand: only there when something big is held in both arms (gripping its left side)
    this.flatGripL = new THREE.Group(); this.camera.add(this.flatGripL); this.flatGripL.visible = false;
    this.flatHandLeft(false); this.flatGripL.add(this.flatHandL.root); setTimeout(() => this.flatHandLeft(), 1800);
    this.flatHolder = { isFlat: true, held: null, pulse() {}, vel: new THREE.Vector3(), speed: 0 };
    this.flatEatT = -1;
  }

  flatGrab(it) {
    if (this.noGrab) return;
    const f = this.flatHolder;
    if (f.held && f.held.stick && !f.held.dead && it !== f.held) return;      // (busy helping someone: favours.js)
    if (f.held) this.flatDrop();
    if (it.heldBy && it.heldBy !== f) it.heldBy.held = null;
    it.heldBy = f; f.held = it; it.resting = false; it.vel.set(0, 0, 0);
    this.reachFrom(it.pos);
    this.onGrab && this.onGrab(it, f);
  }
  // ---------------- the on-screen hand's moves (phone / computer; never VR) ----------------
  // a pick-up: the hand starts out at the thing (it reached for it) and comes back with it, the fingers closing as it does
  reachFrom(world) {
    if (!this.flatMode || !this.flatGrip) return;
    this.camera.updateMatrixWorld(true); const rp = this.reachP || (this.reachP = new THREE.Vector3());
    this.camera.worldToLocal(rp.copy(world)); rp.z = Math.min(-0.22, Math.max(-1.1, rp.z)); rp.x = Math.max(-0.5, Math.min(0.5, rp.x)); rp.y = Math.max(-0.7, Math.min(0.3, rp.y));
    this.reachT = 0;
  }
  // a put-down: the hand lowers and opens; a throw: a short wind-up, then a follow-through as strong as the throw
  lowerHand() { if (this.flatMode) this.dropT = 0; }
  swingHand(power = 7) { if (this.flatMode) { this.swingT = 0; this.swingP = Math.max(0.3, Math.min(1.6, power / 7)); } }

  flatThrow(power = 7) {
    const f = this.flatHolder, it = f?.held;
    if (!it) return;
    if (it.def.bat && this.room && this.room.pingpong) { this.room.pingpong.smash(); return; }     // THROW with the bat = smash / serve
    // a wind-up first (a tenth of a second: the arm goes back), then it's let go as the arm comes through (not darts: they go now)
    if (!it.def.dart && !this.windup) { this.windup = { t: 0, power, it }; this.swingHand(power); return; }
    this.releaseThrow(power);
  }
  releaseThrow(power) {
    const f = this.flatHolder, it = f?.held; this.windup = null;
    if (!it) return;
    f.held = null; it.heldBy = null;
    const fe = it.feel || feelFor(it.type, it.def); it.vel.copy(this.fwd).multiplyScalar(power * fe.throw); it.vel.y += 1.6 * Math.min(1, fe.throw + 0.1);      // (heavy things don't go as far)
    // darts on a phone/PC: they go where the middle of the screen is pointing (give or take a wobble)
    const db = this.room && this.room.dartboard;
    if (it.def.dart && db) {
      const o = this.camera.getWorldPosition(new THREE.Vector3()), dir = this.camera.getWorldDirection(new THREE.Vector3());
      if (this.zoomLean > 0.001) { it.pos.addScaledVector(dir, -this.zoomLean); it.prev.copy(it.pos); }      // zoomed in: the dart still leaves from where you're actually standing
      const den = dir.dot(db.n);
      if (den < -0.2) {
        const t = new THREE.Vector3().subVectors(db.c, o).dot(db.n) / den;
        if (t > 0 && t < 4.5) {
          const target = o.addScaledVector(dir, t).addScaledVector(db.right, (Math.random() - 0.5) * 0.035).addScaledVector(db.up, (Math.random() - 0.5) * 0.035);
          const T = Math.max(0.12, it.pos.distanceTo(target) / 10), g = -9.81;
          it.vel.subVectors(target, it.pos).multiplyScalar(1 / T); it.vel.y -= 0.5 * g * T - 0.08;     // (+ a touch for the frame-step drop)
        }
      }
    }
    // it tumbles end over end, the way a thrown thing does (a bit of wobble; a magazine flaps, a pint barely turns)
    const side = new THREE.Vector3(-this.fwd.z, 0, this.fwd.x).normalize(), tum = it.def.mag || it.def.mat ? 6 : it.def.drink || it.def.vessel ? 4 : it.def.chair ? 2 : 11;
    it.spin.copy(side).multiplyScalar(tum * (0.8 + Math.random() * 0.4)).add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(tum * 0.5));
    it.thrownByPlayer = true;
    this.onRelease && this.onRelease(it, f, power);
  }

  shake(k) { if (!(this.renderer && this.renderer.xr.isPresenting)) { this.shakeA = Math.min(1.2, Math.max(this.shakeA || 0, k)); this.shakeT = 0; } }

  flatDrop() { const f = this.flatHolder; this.windup = null; if (f?.held) { f.held.heldBy = null; f.held = null; this.lowerHand(); } }

  // EAT button: swing the held food up to the mouth (the normal bite / chug code does the rest)
  flatEat() { if (this.flatHolder?.held && this.flatEatT < 0) this.flatEatT = 0; }

  updateFlat(dt, t) {
    if (!this.flatMode) return;
    this.camera.rotation.set(this.flatPitch, this.flatYaw, 0, 'YXZ');
    // darts zoom: lean your view in towards where you're looking (your hand and the dart come with it)
    this.zoomLean = (this.zoomLean || 0) + ((this.zoom ? (this.zoomDist || 1.4) : 0) - (this.zoomLean || 0)) * Math.min(1, dt * 7);
    this.camera.position.set(0, (this.eyeH ?? 1.6) + (this.camLift || 0), 0);      // (eyeH: your character's own eye height)      // (camLift: a camera off your own head: Imposter's WATCH, orbiting the player you're watching)
    // a hit lands: the view jolts and settles (a few quick decaying wobbles; never in VR)
    if (this.shakeA > 0.002) { this.shakeT = (this.shakeT || 0) + dt; const a = this.shakeA, t = this.shakeT * 38;
      this.camera.position.x += a * 0.035 * Math.sin(t); this.camera.position.y += a * 0.025 * Math.sin(t * 1.37 + 1); this.camera.rotation.z += a * 0.02 * Math.sin(t * 0.9 + 2);
      this.shakeA *= Math.exp(-dt * 9); } else this.shakeA = 0;
    if (this.zoomLean > 0.001) { const f = new THREE.Vector3(0, 0, -1).applyEuler(this.camera.rotation); this.camera.position.addScaledVector(f, this.zoomLean); }
    const mx = this.flatMove.x, mz = this.flatMove.z, moving = Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05;
    if (this.seat && !this.drive && Math.hypot(mx, mz) > 0.35) this.standUp();      // (walk off: up out of the seat)
    if (this.jumpY > 0) { const was = this.jumpY; this.jumpV -= (this.moon ? this.moon.g : 9.8) * dt; this.jumpY += this.jumpV * dt; this.leap.roof(was); if (this.jumpY <= 0) { this.jumpY = 0; this.jumpV = 0; this.landK = 1; this.onLand && this.onLand(); } this.camera.position.y += this.jumpY; }
    if (this.landK > 0.002) { this.landK *= Math.exp(-dt * 7); if (this.headBob !== false) this.camera.position.y -= 0.045 * this.landK * Math.min(1, (1 - this.landK) * 6 + 0.3); } else this.landK = 0;      // (landing: the knees give, the view dips and settles)
    if (this.windup) { this.windup.t += dt; if (this.windup.t >= 0.1) this.releaseThrow(this.windup.power); }
    if (this.seat || this.seatAnim) { this.viewBob(dt, 0); this.placeFlatHand(dt, t); return; }
    this.viewBob(dt, moving ? TUNING.moveSpeed * 0.9 * Math.min(1, Math.hypot(mx, mz)) * (this.speedMul || 1) * (this.puSpeed || 1) * (this.stride || 1) * (this.sprint ? 2.1 : 1) / (this.scale || 1) : 0);
    if (moving) {
      const sp = TUNING.moveSpeed * dt * 0.9 * (this.speedMul || 1) * (this.puSpeed || 1) * (this.stride || 1) * (this.sprint ? 2.1 : 1) * (this.ghost ? 1.25 : 1);
      const yw = this.flatYaw + this.rig.rotation.y, sy = Math.sin(yw), cy = Math.cos(yw);
      this.rig.position.x += (-sy * -mz + cy * mx) * sp;
      this.rig.position.z += (-cy * -mz - sy * mx) * sp;
    }
    this.clampHead();
    this.placeFlatHand(dt, t);
  }
  placeFlatHand(dt, t) {
    if (this.flatBody) { const p = this.flatAnchorPos(); this.flatBody.position.set(p.x, p.y, p.z); }
    const g = this.flatGrip, f = this.flatHolder;
    // the hand's shape: a pose per kind of grip (hold.js and grips.js: closed round a mug, a flute by the stem, a plate on the flat of the hand, a sweet between
    // finger and thumb, a fist on a collar), eased over ~0.15 s. (Reaching for it: open, then closing round it.) With something in it the hand's turned to hold it upright
    const want = f.held ? foodPose(f.held.type) : this.flatShape || this.extraPose || POSES.open, pose = this.reachT != null && this.reachT < 0.12 ? POSES.open : want, kk = 1 - Math.exp(-dt / 0.05), was = this.flatLean ?? FLAT_REST, REST = this.flatLean = was + ((want.held ? FLAT_HELD : FLAT_REST) - was) * kk;
    // the eat swing: grip moves from its rest spot to just under the nose and back
    // where the hand rests: low on the right, but kept inside the picture on a narrow screen (a phone held upright
    // only sees ~13 cm either side at arm's length, so the old fixed spot put the hand, and half of whatever was in
    // it, off the edge). A big thing (a pudding, a turkey) sits a little further in so all of it shows.
    const cam = this.camera, halfH = 0.4 * Math.tan(cam.fov * Math.PI / 360), halfW = halfH * cam.aspect;
    const big = f.held ? Math.min(0.1, Math.max(0, (f.held.radius || 0.04) - 0.04)) : 0;
    const RX = Math.max(0.05, Math.min(0.18, halfW * 0.6 - big)), RY = -Math.min(0.21, halfH * (cam.aspect < 1 ? 0.5 : 0.66) - big * 0.5);      // (upright phone: a bit higher, clear of the buttons)
    let k = 0;
    if (this.flatEatT >= 0) {
      this.flatEatT += dt;
      const drink = f.held && f.held.def.drink;
      const dur = drink ? 1.9 : 0.6;
      k = this.flatEatT < 0.25 ? this.flatEatT / 0.25 : this.flatEatT > dur - 0.25 ? Math.max(0, (dur - this.flatEatT) / 0.25) : 1;
      if (this.flatEatT >= dur || !f.held) { this.flatEatT = -1; k = 0; }
      g.position.set(RX - RX * k, RY + 0.13 * k, -0.4 + 0.26 * k);
      g.rotation.set(REST + (drink ? 1.7 : 0.2) * k, 0.3 * (1 - k), 0); if (drink && want.sip) { g.position.x += want.sip[0] * k; g.position.y += want.sip[1] * k; g.position.z += want.sip[2] * k; }
    } else { const P = this.pump || 0;      // (running: the hand pumps with the arm, forward and up, back and down, in time with the steps)
      g.position.set(RX - 0.012 * P * this.pumpRun, RY + Math.sin(t * 2) * 0.004 + 0.035 * P * this.pumpRun, -0.4 - 0.06 * P * this.pumpRun); g.rotation.set(REST + 0.25 * P * this.pumpRun, 0.3, 0); }
    // zoomed in (the magnifier): the hand drops down out of the picture, so it isn't a giant hand filling the view
    if (this.zoomK > 1.02) g.position.y -= 0.3 * Math.min(1, (this.zoomK - 1) / 0.8);
    const hs = f.held ? (((f.held.def && f.held.def.radius) || f.held.radius || 0) >= 0.055 && f.held.type !== 'turkeyleg' ? (f.held.radius || 0.06) * 3.2 : 0) : (this.holdSize || 0);      // (a big bit of food too: further out and lower, so the hand under it shows)
    if (hs > 0.12) { const o = Math.min(0.35, hs - 0.12) * (1 - k); g.position.z -= o * 1.6; g.position.y -= o * 0.6; g.position.x += o * 0.5; }      // (a bigger thing held further out, lower and to the side: in view, not in your face. But all the way in to be eaten: a chocolate bar or a tub never reached your mouth)
    // (and whatever it is, it does get there: where the hand stops, a mince pie sat on the palm was still a few centimetres short on a wide screen, and nothing happened)
    if (k > 0 && f.held && !f.held.def.drink) { _v2.set(0, -0.075, -0.06).sub(_v.copy(holdTransform(f.held.type, 'right').p).applyEuler(g.rotation).add(g.position)); const d = _v2.length(), short = d - (f.held.radius || 0.04) * 0.8 - 0.07; if (short > 0) g.position.addScaledVector(_v2, short / d * k); }
    if (this.handAway && !this.twoHands) g.position.y -= 0.3;      // (something big held in both arms: the hand's out of the way under it)
    this.handFeel(dt, g);
    // holding someone (or something heavy by a point on it): the hand's AT that point, closed round it, not down by your side
    if (this.gripWorld) { this.camera.updateMatrixWorld(true); const lp = this.camera.worldToLocal(_v.copy(this.gripWorld)); g.position.lerp(lp, this.gripLerp = Math.min(1, (this.gripLerp || 0) + dt * 8)); g.rotation.set(FLAT_REST - 0.6, 0.6, -0.4); }
    else this.gripLerp = 0;
    if (this.flatHandModel.ready) { for (const n in this.flatHandModel.curl) this.flatHandModel.curl[n] += ((pose[n] ?? 0.3) - this.flatHandModel.curl[n]) * kk; this.flatHandModel.ask(pose); this.flatHandModel.update(); }
    // both hands round something big: each on its side of it
    const L = this.flatGripL, two = this.twoHands;
    if (L) { L.visible = !!two;
      if (two) { this.flatHandLeft(); this.camera.updateMatrixWorld(true); L.position.copy(this.camera.worldToLocal(_v.copy(two.left))); L.rotation.set(FLAT_REST - 0.2, -0.5, 0); g.position.copy(this.camera.worldToLocal(_v.copy(two.right))); g.rotation.set(FLAT_REST - 0.2, 0.5, 0);
        if (this.flatHandL.ready) { for (const n in this.flatHandL.curl) this.flatHandL.curl[n] += ((POSES.carry[n] ?? 0.5) - this.flatHandL.curl[n]) * kk; this.flatHandL.update(); } } }
    if (this.flatArms) this.flatArms(g, dt);      // (a suit on: a fist out in front, both arms up... xmas/hero/arms.js)
    if (f.held && f.held.dead) f.held = null;
  }

  // THE HAND'S FEEL: it sways with your steps (side to side over each foot, a little up and down), lags a touch behind when
  // you turn and look up or down (its weight), lifts in a jump and dips when you land, reaches out for things you pick up,
  // lowers to put them down, winds up and follows through on a throw, and settles when you stop. All springs: no allocations.
  handFeel(dt, g) {
    // turning: the hand trails behind the view a little
    const dy = this.flatYaw - (this.lastYaw ?? this.flatYaw), dp = this.flatPitch - (this.lastPitch ?? this.flatPitch); this.lastYaw = this.flatYaw; this.lastPitch = this.flatPitch;
    const idt = 1 / Math.max(dt, 1e-3), k = Math.min(1, dt * 9);
    this.lagY = (this.lagY || 0) + (Math.max(-6, Math.min(6, Math.atan2(Math.sin(dy), Math.cos(dy)) * idt)) - (this.lagY || 0)) * k;
    this.lagP = (this.lagP || 0) + (Math.max(-6, Math.min(6, dp * idt)) - (this.lagP || 0)) * k;
    g.position.x += Math.max(-0.045, Math.min(0.045, this.lagY * 0.012)); g.rotation.y += Math.max(-0.2, Math.min(0.2, this.lagY * 0.05));
    g.position.y -= Math.max(-0.035, Math.min(0.035, this.lagP * 0.01));
    // walking: side to side over each foot and a little lift each step (the run's pump is already in the rest pose)
    if (this.bobW > 0.01) { g.position.x += 0.007 * this.bobSide; g.position.y += 0.005 * Math.abs(this.bobDbl) * this.bobW; g.rotation.z += 0.03 * this.bobSide; }
    // a jump: the arms rise a little in the air, and the hand dips when you land
    if (this.jumpY > 0) g.position.y += Math.min(0.03, this.jumpY * 0.08);
    if (this.landK > 0) g.position.y -= 0.04 * this.landK;
    // a pick-up: out at the thing, eased back in with it
    // (ARCS, docs/animation-principles.md: the hand comes back on a curve, lifting ~3 cm through the middle, not a straight
    // line; and FOLLOW-THROUGH: it eases past its rest spot by a few millimetres and settles, the weight of what's in it)
    if (this.reachT != null) { this.reachT += dt; const u = Math.min(1, this.reachT / 0.32), e = 1 - (1 - u) * (1 - u) * (1 - u), rp = this.reachP;
      g.position.set(rp.x + (g.position.x - rp.x) * e, rp.y + (g.position.y - rp.y) * e, rp.z + (g.position.z - rp.z) * e); g.rotation.x -= 0.5 * (1 - e);
      g.position.y += 0.03 * Math.sin(Math.PI * u);
      if (u >= 1) { this.reachT = null; this.settleT = 0; } }
    if (this.settleT != null) { this.settleT += dt; const t = this.settleT; g.position.y -= 0.006 * Math.exp(-6 * t) * Math.sin(14 * t); if (t > 0.6) this.settleT = null; }
    // a put-down: down and a little forward, then back up empty
    if (this.dropT != null) { this.dropT += dt; const u = Math.min(1, this.dropT / 0.35), s = Math.sin(u * Math.PI); g.position.y -= 0.08 * s; g.position.z -= 0.05 * s; g.rotation.x -= 0.35 * s; if (u >= 1) this.dropT = null; }
    // a throw: back and up (the wind-up), then through, forward and down (as hard as the throw), and back
    if (this.swingT != null) { this.swingT += dt; const t = this.swingT, P = this.swingP || 1;
      // (ANTICIPATION eased in and out (it used to start at full speed); then the hand goes over the top on an ARC (up
      // first, then forward and down, an overhand path, not a straight diagonal) and FOLLOWS THROUGH low before coming back)
      if (t < 0.1) { const u0 = t / 0.1, u = u0 * u0 * (3 - 2 * u0); g.position.z += 0.07 * u; g.position.y += 0.05 * u; g.rotation.x -= 0.6 * u; }
      else { const u = Math.min(1, (t - 0.1) / 0.32), s = Math.sin(u * Math.PI), back = 1 - Math.min(1, u * 3), over = Math.sin(Math.PI * Math.min(1, u * 2.2)) * (1 - u);
        g.position.z += 0.07 * back - 0.16 * P * s; g.position.y += 0.05 * back - 0.07 * P * s + 0.035 * P * over; g.rotation.x += -0.6 * back + 0.7 * P * s; if (u >= 1) this.swingT = null; } }
  }

  // Walking and running on a phone or a computer: the view bobs in time with your steps, on the same stride and cadence
  // as everyone's legs (gait.js): highest mid-step walking, lowest mid-step running, a little side to side over each foot,
  // stronger and rhythmic at a sprint, and your hand pumps with your arm. Never in a headset (this is the flat view only:
  // a moving view you didn't make makes people sick in VR), and off with the screen shake setting (SOUND & FEEL).
  viewBob(dt, v) {
    const on = this.headBob !== false && !this.ghost && !(this.renderer && this.renderer.xr.isPresenting);      // (HEAD BOB in the pause menu: on unless you turn it off)
    const vn = on ? v : 0, k = 1 - Math.exp(-dt / 0.12);
    this.bobV = (this.bobV || 0) + (vn - (this.bobV || 0)) * k;
    const sp = this.bobV, w = THREE.MathUtils.smoothstep(sp, 0.05, 0.6); this.bobW = w; if (w < 0.001) { this.pump = 0; this.pumpRun = 0; this.bobSide = 0; this.bobDbl = 0; return; }
    const run = THREE.MathUtils.smoothstep(sp, 1.95, 2.35), spr = THREE.MathUtils.smoothstep(sp, 3.4, 4.8);
    this.bobPh = ((this.bobPh || 0) + gaitEv(CADENCE, sp) / 120 * dt) % 1;
    const ph = this.bobPh, m = gaitEv(DUTY, sp) * 0.5, dbl = Math.cos(4 * Math.PI * (ph - m)), side = Math.cos(2 * Math.PI * (ph - m));
    // (centimetres: a softened copy of the body's own bob, ~1 cm walking, ~2 cm jogging, ~2.5 cm sprinting)
    const up = (0.009 * dbl * (1 - run) - (0.02 + 0.006 * spr) * dbl * run) * w;
    const c = this.camera; c.position.y += up; c.position.x += 0.006 * side * w * (1 - 0.5 * run);
    c.rotation.z += (0.004 + 0.006 * spr) * side * w; c.rotation.x += 0.004 * dbl * run * w;
    this.pump = Math.cos(2 * Math.PI * (ph - 0.05)) * w; this.pumpRun = 0.25 + 0.75 * run; this.bobSide = side * w; this.bobDbl = dbl;
  }

  // After the rig jumps (snap turn, growth, teleport) hands would look like they
  // moved at warp speed — forget their recent history so nothing gets flung or slapped.
  resetHandHistory() {
    for (const h of this.hands) { for (const e of h.hist) e.t = -10; h.vel.set(0, 0, 0); h.speed = 0; h.fast.set(0, 0, 0); h.fastT = -10; }
  }

  // Turn Ronnie round to face someone (an attacker): a quick eased turn of the whole view, in VR or on a phone
  faceToward(x, z, dur = 0.45) {
    if (!(this.comfort && this.renderer.xr.isPresenting)) { this.faceGoal = { x, z, t: 0, dur }; return; }
    const off = () => { let d = Math.atan2(-(x - this.head.x), -(z - this.head.z)) - Math.atan2(-this.fwd.x, -this.fwd.z); return Math.atan2(Math.sin(d), Math.cos(d)); };      // (in the headset: turned while it's dark, and only if they're well out of view)
    if (Math.abs(off()) > 0.7) this.comfort.blink(() => this.rotateAroundHead(off()));
  }
  updateFace(dt) {
    const f = this.faceGoal; if (!f) return;
    f.t += dt;
    this.rig.updateMatrixWorld(true); this.camera.getWorldPosition(_v); this.camera.getWorldDirection(_v2);
    const want = Math.atan2(-(f.x - _v.x), -(f.z - _v.z)), have = Math.atan2(-_v2.x, -_v2.z);
    let d = want - have; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    const step = d * Math.min(1, dt * 9 / Math.max(0.2, f.dur));
    if (this.flatMode) { this.flatYaw += step; this.flatPitch += (-0.12 - this.flatPitch) * Math.min(1, dt * 6); } else this.rotateAroundHead(step);
    if (Math.abs(d) < 0.02 || f.t > f.dur + 0.6) this.faceGoal = null;
  }

  rotateAroundHead(angle) {
    this.resetHandHistory();
    this.rig.updateMatrixWorld(true);
    this.camera.getWorldPosition(_v);
    this.rig.rotation.y += angle;
    this.rig.updateMatrixWorld(true);
    this.camera.getWorldPosition(_v2);
    this.rig.position.x += _v.x - _v2.x; this.rig.position.z += _v.z - _v2.z;
  }

  // Scale Ronnie while keeping his head where it is horizontally.
  setScale(s) {
    this.resetHandHistory();
    this.rig.updateMatrixWorld(true);
    this.camera.getWorldPosition(_v);
    this.scale = s;
    this.rig.scale.setScalar(s);
    this.rig.updateMatrixWorld(true);
    this.camera.getWorldPosition(_v2);
    this.rig.position.x += _v.x - _v2.x; this.rig.position.z += _v.z - _v2.z;
  }

  // ---------------- wrist Chonk Meter ----------------
  // a bite punches the meter: a quick springy scale-up with a little wobble, settling back (every frame, no redraw)
  wristKick(k = 0.2) { this.wKick = Math.min(0.6, (this.wKick || 0) + k); this.wKickV = (this.wKickV || 0) + k * 6; this.wWob = (this.wWob || 0) + k * (Math.random() < 0.5 ? -1 : 1) * 0.6; }
  wristFx(dt) {
    if (!this.wrist) return; const base = this.wristBase || 1;
    // (a spring: stiff, a bit bouncy)
    this.wKickV = (this.wKickV || 0) + (-(this.wKick || 0) * 260 - (this.wKickV || 0) * 16) * Math.min(dt, 0.05); this.wKick = (this.wKick || 0) + this.wKickV * Math.min(dt, 0.05);
    this.wWob = (this.wWob || 0) * Math.exp(-dt * 7);
    if (Math.abs(this.wKick) < 1e-4 && Math.abs(this.wKickV) < 1e-3 && Math.abs(this.wWob) < 1e-4) { this.wKick = this.wKickV = this.wWob = 0; }
    this.wrist.scale.setScalar(base * (1 + Math.max(-0.2, this.wKick)));
    this.wrist.rotation.z = (this.wristRotZ || 0) + this.wWob * Math.sin(performance.now() / 45);
  }
  buildWrist() {
    this.wristCanvas = document.createElement('canvas');
    this.wristCanvas.width = 512; this.wristCanvas.height = 384;
    this.wristTex = new THREE.CanvasTexture(this.wristCanvas);
    this.wristTex.colorSpace = THREE.SRGBColorSpace;
    this.wristTex.generateMipmaps = false; this.wristTex.minFilter = THREE.LinearFilter;
    const mat = new THREE.MeshBasicMaterial({ map: this.wristTex, transparent: true, depthWrite: false, toneMapped: false });      // (it's blank in this game: writing its depth cut a square out of any smoke behind it)
    this.wrist = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.075), mat);
    this.wrist.renderOrder = 5;
    this.wristParent = null;
  }

  drawWrist(state) {
    const g = this.wristCanvas.getContext('2d'), w = 512, H = 384, h = 320;
    g.clearRect(0, 0, w, H);
    // which game you're in, above the box (always on show)
    if (state.dev) {      // developer mode: a terminal prompt, green on black, with a blinking cursor
      const t = '>_ DEVELOPER MODE' + (Math.floor(performance.now() / 500) % 2 ? ' █' : ''); g.fillStyle = 'rgba(0,10,2,0.88)'; roundRect(g, 4, 6, 420, 54, 10); g.fill(); g.strokeStyle = '#39ff14'; g.lineWidth = 3; roundRect(g, 4, 6, 420, 54, 10); g.stroke();
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '900 32px "Courier New", monospace'; g.shadowColor = '#39ff14'; g.shadowBlur = 10; g.fillStyle = '#39ff14'; g.fillText(t, 18, 34); g.shadowBlur = 0;
    } else { const t = (state.title || '').toUpperCase(); g.textAlign = 'left'; g.textBaseline = 'middle'; let f = 40; do { g.font = `900 ${f}px ${FONT}`; f -= 2; } while (g.measureText(t).width > w - 40 && f > 16);
      g.lineWidth = 9; g.strokeStyle = '#111'; g.lineJoin = 'round'; g.strokeText(t, 14, 32); g.fillStyle = '#ffd400'; g.fillText(t, 14, 32); }
    g.save(); g.translate(0, 64);
    if (state.pub) { this.drawPubBox(g, w, h, state); g.restore(); this.wristTex.needsUpdate = true; return; }
    if (state.imp) { this.drawImpBox(g, w, h, state.imp); g.restore(); this.wristTex.needsUpdate = true; return; }
    if (state.custom) { state.custom(g, w, h); g.restore(); this.wristTex.needsUpdate = true; return; }      // (a mode that draws its own: PROP HUNT)
    if (state.extras && state.extras.box) { this.drawStatBox(g, w, h, state.extras.box, state.fps); g.restore(); this.wristTex.needsUpdate = true; return; }      // (SWEEP, BOSS FIGHT)
    g.fillStyle = '#111827'; roundRect(g, 4, 4, w - 8, h - 8, 40); g.fill();
    // (nearly the next size: the border glows gold, pulsing)
    g.lineWidth = 8 + (state.glow || 0) * 6; g.strokeStyle = state.loco > 0 ? '#ff9a1f' : state.glow ? `rgb(255,${Math.round(212 + 30 * state.glow)},${Math.round(40 * state.glow)})` : '#39ff14'; roundRect(g, 4, 4, w - 8, h - 8, 40); g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#c3cad6'; g.font = `900 34px ${FONT}`;
    g.fillText(`EAT METER · STAGE ${state.stage + 1}/${state.stages}`, 30, 44);
    g.fillStyle = '#ffffff'; { const room = w - 60 - (state.combo ? 170 : 0); let f = 54; do { g.font = `900 ${f}px ${FONT}`; f -= 2; } while (g.measureText(state.name.toUpperCase()).width > room && f > 18); }      // (room left for a combo badge)
    g.fillText(state.name.toUpperCase(), 30, 98);
    // belly-shaped bar that bulges as it fills
    const bx = 30, by = 140, bw = w - 60, bh = 70, k = Math.max(0, Math.min(1, state.fill));
    g.fillStyle = '#374151'; roundRect(g, bx, by, bw, bh, 35); g.fill();
    if (k > 0.01) {
      const grad = g.createLinearGradient(bx, 0, bx + bw, 0);
      grad.addColorStop(0, '#39ff14'); grad.addColorStop(0.6, '#ffe600'); grad.addColorStop(1, '#ff4d4d');
      g.fillStyle = grad;
      const bulge = 10 * k;
      g.beginPath();
      g.moveTo(bx + 30, by - bulge * 0.3);
      g.quadraticCurveTo(bx + bw * k * 0.5, by - bulge, bx + Math.max(30, bw * k - 25), by - bulge * 0.3);
      g.quadraticCurveTo(bx + bw * k + bulge, by + bh / 2, bx + Math.max(30, bw * k - 25), by + bh + bulge * 0.3);
      g.quadraticCurveTo(bx + bw * k * 0.5, by + bh + bulge, bx + 30, by + bh + bulge * 0.3);
      g.quadraticCurveTo(bx - 4, by + bh / 2, bx + 30, by - bulge * 0.3);
      g.fill();
    }
    // a combo: a badge on the bar's top right, its timer draining round the bottom
    if (state.combo) { const c = state.combo, cw = 150, cx = w - 30 - cw, cy = by - 54;
      g.fillStyle = c.col; roundRect(g, cx, cy, cw, 44, 22); g.fill(); g.fillStyle = '#111'; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.fillText(`x${c.n} COMBO`, cx + cw / 2, cy + 23);
      g.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(g, cx + 10, cy + 38, cw - 20, 5, 3); g.fill(); g.fillStyle = '#fff'; roundRect(g, cx + 10, cy + 38, (cw - 20) * Math.max(0, Math.min(1, c.left)), 5, 3); g.fill(); g.textAlign = 'left'; }
    g.fillStyle = '#ffffff'; g.font = `900 42px ${FONT}`; g.textAlign = 'center';
    g.fillText(state.max ? `${Math.round(state.chonk)} — MAXED OUT` : `${Math.round(state.chonk)} / ${state.next}`, w / 2, by + bh / 2 + 2);
    g.textAlign = 'left';
    if (state.loco > 0) {
      g.fillStyle = '#ff9a1f'; g.font = `900 36px ${FONT}`;
      g.fillText(`MANGO LOCO MODE x3 · ${state.loco.toFixed(1)}s`, 30, 262);
    } else if (state.stout > 0) {
      g.fillStyle = '#f3e6c8'; g.font = `900 36px ${FONT}`;
      g.fillText(`STOUT MODE x2 · ${state.stout.toFixed(1)}s`, 30, 262);
    } else if (state.extras && state.extras.chips) { this.drawChips(g, 30, 256, w - 60, state.extras.chips);
    } else if (state.modeLine) {
      g.fillStyle = '#ffd400'; g.font = `900 32px ${FONT}`;
      let size = 32; while (g.measureText(state.modeLine).width > w - 60 && size > 14) { size -= 2; g.font = `900 ${size}px ${FONT}`; }
      g.fillText(state.modeLine, 30, 262);
    } else {
      g.fillStyle = '#6b7280'; g.font = `900 28px ${FONT}`;
      g.fillText(`Eaten: ${state.eaten}  Swats: ${state.swats}`, 30, 262);
    }
    if (state.flash > 0) { g.fillStyle = `rgba(255,255,255,${0.75 * state.flash})`; roundRect(g, 4, 4, w - 8, h - 8, 40); g.fill(); }      // (a size up: a white flash)
    if (!this.flatMode || window.__devMode) { g.textAlign = 'right'; g.font = `900 24px ${FONT}`;      // (the frame rate: in a headset, or developer mode; on a phone it's just clutter)
      g.fillStyle = state.fps >= 70 ? '#39ff14' : state.fps >= 60 ? '#ffe600' : '#ff4d4d';
      g.fillText(`${state.fps} fps`, w - 30, 296); }
    g.restore();
    this.wristTex.needsUpdate = true;
  }
  // a row of rounded chips (the clock, BUSTED hearts...): shrunk to fit; a pulsing one breathes
  drawChips(g, x, y, maxW, chips) {
    // (big enough to read on an upright phone, where the box is small: if they don't all fit, the last ones (the least
    // important) are left off, rather than everything shrinking to a size nobody can read)
    const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 140); let f = 36, ws;
    const measure = () => { g.font = `900 ${f}px ${FONT}`; ws = chips.map(c => g.measureText(c.t).width + 32); return ws.reduce((a, b) => a + b, 0) + (chips.length - 1) * 10; };
    while (measure() > maxW && f > 28) f -= 2;
    while (chips.length > 1 && measure() > maxW) chips = chips.slice(0, -1);
    while (measure() > maxW && f > 18) f -= 2;
    g.textAlign = 'center'; g.textBaseline = 'middle'; let cx = x;
    chips.forEach((c, i) => { const cw = ws[i], hh = f + 18; g.globalAlpha = c.pulse ? pulse : 1;
      g.fillStyle = 'rgba(255,255,255,0.08)'; roundRect(g, cx, y - hh / 2, cw, hh, hh / 2); g.fill(); g.lineWidth = 3; g.strokeStyle = c.c || '#fff'; roundRect(g, cx, y - hh / 2, cw, hh, hh / 2); g.stroke();
      g.fillStyle = c.c || '#fff'; g.fillText(c.t, cx + cw / 2, y + 1); cx += cw + 10; });
    g.globalAlpha = 1; g.textAlign = 'left';
  }
  // a mode's own box in place of the eat meter: a label, one big number, a bar, chips (SUPERMARKET SWEEP, BOSS FIGHT)
  drawStatBox(g, w, h, b, fps) {
    const col = b.col || '#39ff14';
    g.fillStyle = '#111827'; roundRect(g, 4, 4, w - 8, h - 8, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = col; roundRect(g, 4, 4, w - 8, h - 8, 40); g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#c3cad6'; { let f = 34; do { g.font = `900 ${f}px ${FONT}`; f -= 2; } while (g.measureText(b.label).width > w - 60 && f > 16); } g.fillText(b.label, 30, 44);
    const roomy = !b.chips, bigY = roomy ? 120 : 104;      // (no chips: a bigger number and the bar lower down)
    g.fillStyle = '#ffffff'; g.font = `900 ${roomy ? 84 : 64}px ${FONT}`; g.fillText(b.big, 30, bigY); const bw = g.measureText(b.big).width;
    if (b.unit) { g.fillStyle = col; g.font = `900 34px ${FONT}`; g.fillText(b.unit, 42 + bw, bigY + 14); }
    if (b.sub) { g.textAlign = 'right'; g.fillStyle = '#9aa4b8'; g.font = `900 30px ${FONT}`; g.fillText(b.sub, w - 30, bigY + 8); g.textAlign = 'left'; }
    if (b.bar) { const bx = 30, by = roomy ? 190 : 150, bW = w - 60, bh = roomy ? 56 : 46, k = Math.max(0, Math.min(1, b.bar.k));
      g.fillStyle = '#374151'; roundRect(g, bx, by, bW, bh, 23); g.fill(); if (k > 0.01) { g.fillStyle = b.bar.col || col; roundRect(g, bx, by, Math.max(46, bW * k), bh, 23); g.fill(); }
      if (b.bar.text) { g.fillStyle = '#fff'; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.strokeText(b.bar.text, w / 2, by + bh / 2 + 1); g.fillText(b.bar.text, w / 2, by + bh / 2 + 1); g.textAlign = 'left'; } }
    if (b.chips) this.drawChips(g, 30, 248, w - 60, b.chips);
    if (!this.flatMode || window.__devMode) { g.textAlign = 'right'; g.font = `900 24px ${FONT}`; g.fillStyle = fps >= 70 ? '#39ff14' : fps >= 60 ? '#ffe600' : '#ff4d4d'; g.fillText(`${fps} fps`, w - 30, 296); } g.textAlign = 'left';
  }
  // IMPOSTER: who you are, the task bar, your jobs (ticked off), the kill cooldown, any sabotage
  drawImpBox(g, w, h, st) {
    const col = st.role === 'IMPOSTER' ? '#ff3b3b' : st.role === 'GHOST' ? '#9fb3d9' : '#4fc3ff';
    g.fillStyle = '#0d1020'; roundRect(g, 4, 4, w - 8, h - 8, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = st.sab ? '#ff3b3b' : col; roundRect(g, 4, 4, w - 8, h - 8, 40); g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'left';
    if (!st.role) { g.fillStyle = '#ffd400'; g.font = `900 30px ${FONT}`; g.fillText('🔪 IMPOSTER', 30, 50); g.fillStyle = '#fff'; g.font = `900 22px ${FONT}`;
      const words = (st.msg || 'GETTING READY...').split(' '); let line = '', y = 110; for (const wd of words) { if (g.measureText(line + wd).width > w - 60) { g.fillText(line, 30, y); y += 32; line = ''; } line += wd + ' '; } g.fillText(line, 30, y); return; }
    g.fillStyle = col; g.font = `900 30px ${FONT}`; g.fillText(st.role === 'GHOST' ? '👻 GHOST' : st.role === 'IMPOSTER' ? '🔪 IMPOSTER' : '😇 THE FAITHFUL', 30, 40);
    g.textAlign = 'right'; g.fillStyle = '#c9d3ff'; g.font = `900 22px ${FONT}`; g.fillText(st.meeting !== null ? `🗳 MEETING ${st.meeting}s` : st.kill !== null ? (st.kill > 0 ? `🍳 KILL IN ${st.kill}s` : '🍳 KILL READY') : `${st.alive}/${st.total} ALIVE`, w - 28, 40); g.textAlign = 'left';
    // the task bar (everyone's jobs, all together)
    const k = Math.min(1, st.bar.done / Math.max(1, st.bar.total)); g.fillStyle = '#2b3350'; roundRect(g, 26, 66, w - 52, 30, 15); g.fill(); g.fillStyle = '#39ff14'; if (k > 0.01) { roundRect(g, 26, 66, (w - 52) * k, 30, 15); g.fill(); }
    g.fillStyle = '#fff'; g.font = `900 18px ${FONT}`; g.textAlign = 'center'; g.fillText(`TOTAL JOBS DONE ${st.bar.done}/${st.bar.total}`, w / 2, 82); g.textAlign = 'left';
    let y = 120; if (st.imp) { g.fillStyle = '#ff6b6b'; g.font = `900 19px ${FONT}`; g.fillText('Kill the faithful. Fake jobs to look busy:', 30, y); y += 30; }
    for (const t of st.tasks) { g.fillStyle = t.done ? '#39ff14' : st.imp ? '#ffb4b4' : '#ffffff'; let f = 21; g.font = `900 ${f}px ${FONT}`; const s = `${t.done ? '✓' : '•'} ${t.room}: ${t.name}`; while (g.measureText(s).width > w - 56 && f > 13) { f--; g.font = `900 ${f}px ${FONT}`; } g.fillText(s, 30, y); y += 29; if (y > h - 34) break; }
    if (st.sab) { g.fillStyle = 'rgba(200,0,0,0.85)'; roundRect(g, 20, h - 52, w - 40, 40, 14); g.fill(); g.fillStyle = '#fff'; g.font = `900 22px ${FONT}`; g.textAlign = 'center'; g.fillText('⚠ ' + st.sab + ' ⚠', w / 2, h - 32); }
  }
  // Run the Pub: no eat meter, just the shift: time left, takings, how many you've served, the star rating
  drawPubBox(g, w, h, st) {
    const p = st.pub;
    g.fillStyle = '#1a0f0a'; roundRect(g, 4, 4, w - 8, h - 8, 40); g.fill(); g.lineWidth = 8; g.strokeStyle = p.time < 30 ? '#ff4d4d' : '#d4af37'; roundRect(g, 4, 4, w - 8, h - 8, 40); g.stroke();
    const m = Math.max(0, Math.floor(p.time / 60)), sec = Math.max(0, Math.floor(p.time % 60));
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillStyle = '#9ca3af'; g.font = `900 26px ${FONT}`; g.fillText('TIME LEFT', 34, 46); g.fillText('TAKINGS', 280, 46);
    g.fillStyle = p.time < 30 ? '#ff6b6b' : '#ffffff'; g.font = `900 64px ${FONT}`; g.fillText(`${m}:${String(sec).padStart(2, '0')}`, 30, 104);
    g.fillStyle = '#39ff14'; g.font = `900 60px ${FONT}`; let f = 60; while (g.measureText('£' + p.money.toFixed(2)).width > 210 && f > 30) { f -= 4; g.font = `900 ${f}px ${FONT}`; } g.fillText('£' + p.money.toFixed(2), 276, 104);
    g.fillStyle = 'rgba(255,255,255,0.1)'; roundRect(g, 26, 150, w - 52, 74, 22); g.fill();
    g.fillStyle = '#fff'; g.font = `900 40px ${FONT}`; g.fillText(`🍺 SERVED ${p.served}`, 44, 188);
    g.textAlign = 'right'; g.fillStyle = '#ffd400'; g.font = `900 36px ${FONT}`; g.fillText(p.stars, w - 44, 188);
    g.textAlign = 'left'; g.fillStyle = p.waiting ? '#ffb050' : '#7cff6a'; g.font = `900 28px ${FONT}`; g.fillText(p.waiting ? `${p.waiting} WAITING AT THE BAR` : 'NOBODY WAITING', 34, 262);
  }

  updateWristParent(xr) {
    let parent = null, mode = 'flat';
    if (!xr) parent = this.camera;
    else {
      const left = this.handByHandedness('left');
      if (left && left.isHand) { parent = left.hand.joints['wrist'] || null; mode = 'joint'; }
      else if (left) { parent = left.grip; mode = 'grip'; }
    }
    if (mode === 'flat' && parent) {   // pin to the top-left corner of the screen, whatever its shape
      const d = 0.3, hh = d * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)), hw = hh * this.camera.aspect;
      const sc = Math.min(1.25, hw * (this.camera.aspect < 1 ? 1.12 : 0.9) / 0.1);     // (a phone held upright: a bit bigger, easier to read)
      this.wrist.position.set(-hw + 0.05 * sc + 0.008, hh - 0.0375 * sc - 0.024, -d);
      this.wrist.scale.setScalar(sc); this.wristBase = sc;
    }
    if (parent === this.wristParent) return;
    this.wristParent = parent;
    if (!parent) { this.wrist.removeFromParent(); return; }
    parent.add(this.wrist);
    this.wrist.scale.setScalar(1); this.wristBase = mode === 'flat' ? this.wristBase || 1 : 1;
    if (mode === 'flat') {          // flat-screen preview: bottom-left of the view
      this.wrist.rotation.set(0, 0, 0); this.wristRotZ = 0;
    } else if (mode === 'joint') {  // hand tracking: on the back of the wrist (+Y = back of hand)
      this.wrist.position.set(0, 0.03, 0.03); this.wrist.rotation.set(-Math.PI / 2 + 0.35, 0, 0); this.wristRotZ = 0;
    } else {                        // controller: on top of the wrist, tilted toward your eyes
      this.wrist.position.set(0, 0.035, 0.1); this.wrist.rotation.set(-Math.PI / 2 + 0.55, 0, 0); this.wristRotZ = 0;
    }
  }

  // ---------------- the belly ----------------
  buildBelly() {
    // a real belly under his T-shirt (belly.js): bigger, saggier and more on show every stage
    this.bellyModel = new Belly();
    this.belly = new THREE.Group();
    this.bellyBall = this.bellyModel.group;
    this.belly.add(this.bellyBall);
    this.rig.add(this.belly);
    // (your own body, seen from inside your own eyes, is just the inside of a belly when you look down: it goes on a
    // layer of its own (SELF_LAYER) that your camera, and the headset's eye cameras copied from it, never draw. Anything
    // that should see you (a real mirror, a spectator's camera) turns that layer on: camera.layers.enable(SELF_LAYER))
    this.belly.traverse(o => o.layers.set(SELF_LAYER));
    this.bellyTarget = 1; this.bellyNow = 1; this.bellyVel = 0;
  }

  setBelly(b) { this.bellyTarget = b; this.bellyModel && this.bellyModel.setStage(Belly.stageFor(b)); }

  updateBelly(dt, t) {
    // springy wobble toward the target size
    const k = 120, damp = 9;
    this.bellyVel += ((this.bellyTarget - this.bellyNow) * k - this.bellyVel * damp) * dt;
    this.bellyNow += this.bellyVel * dt;
    const b = Math.max(0.5, this.bellyNow);
    const R = 0.17 * Math.pow(b, 0.75);
    this.bellyBall.scale.setScalar(R);
    // in rig space, under the head, following head yaw only
    const cp = this.camera.position, cq = this.camera.quaternion;
    _v.set(0, 0, -1).applyQuaternion(cq); _v.y = 0;
    if (_v.lengthSq() < 1e-4) _v.set(0, 0, -1); _v.normalize();
    const drop = 0.58 + (R - 0.17) * 0.4;
    this.belly.position.set(cp.x + _v.x * (R * 0.5), Math.max(R, cp.y - drop), cp.z + _v.z * (R * 0.5));
    this.belly.rotation.y = Math.atan2(-_v.x, -_v.z);
    this.belly.visible = !this.hideBelly;     // (playing as someone else in multiplayer: you see their body instead)
  }
}
