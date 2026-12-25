// THE LITTLE TUBE IN THE DRAWER. It's lying in with the odds and ends in one drawer of each house (Sandy Bay: the top one of a bedside cabinet; Tewkes Road: the top one of the sideboard under
// the telly), and it's only to be seen, or had, with the drawer open. Pick it up and it goes off all over that hand, and then whatever the hand touches STICKS to it: a mug, a mince pie, a
// cushion, a chair, the mop, six of them in a great clump. Letting go doesn't let go. So do people: shake hands with somebody and they're coming with you (glue_folk.js), and whoever
// they bump into is coming as well.
// Getting it off (always, one way or another): a headset, shake that hand hard; a screen, SHAKE! (or tap whatever's stuck) a few times; warm water at any tap; or it lets go by itself in a minute.
// Then it all goes off in every direction. It's over, too, if you get in a car, another surprise starts, the game changes or it's the next player's go.
// And with the tube still in that hand: squeeze it on a chair (the trigger with your hand over the seat, or a tap on it), and see who sits down (glue_seat.js).
// What it looks like is glue_look.js, what they say glue_say.js. Free Roam only.
import * as THREE from 'three';
import { noise } from './noises.js';
import { yours, onHand } from '../favhands.js';
import { tube, glossy, coat, Strings, ICON, TIP } from './glue_look.js';
import { Folk } from './glue_folk.js';
import { Prank } from './glue_seat.js';

const LASTS = 60, MOST = 6, SQUIRT = 1.0, HARD = 6, TAPS = 5;      // (HARD: how many times back and forth a hand in the headset's to be shaken; TAPS: how many presses on a screen)
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp, ease = (t) => t * t * (3 - 2 * t);
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _w = V(), _s = V(), _p = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), Y = V(0, 1, 0);
// where the next thing you pick up goes on the clump: out from the middle of the hand (x the thumb's side, y out of its back, -z the fingertips)
const PLACES = [[0.05, -0.75, -0.65], [0.1, 0.95, -0.2], [0.9, 0.1, -0.45], [-0.95, -0.15, -0.25], [0.15, 0.25, -1], [-0.2, -0.9, 0.35], [0.5, 0.7, 0.4]];
const TIPS = ['thumb-tip', 'index-finger-tip', 'middle-finger-tip', 'ring-finger-tip', 'pinky-finger-tip'], WET = ['#ffffff', '#e4f4ff', '#cfe9f7'], FLAT = { flat: true };
const SOUND = {
  squirt: (t, p) => { p(0, 0.10, 700, 1.4, 0.35); for (let i = 0; i < 9; i++) { p(0.05 + i * 0.055, 0.06, rnd(420, 1500), 3, 0.42); t(rnd(150, 260), 0.05 + i * 0.055, 0.05, 0.10, 'sine', rnd(70, 110)); } p(0.56, 0.22, 340, 1.6, 0.5); t(210, 0.56, 0.2, 0.16, 'sine', 62); },
  stick: (t, p) => { p(0, 0.05, 900, 2.2, 0.5); t(rnd(300, 380), 0, 0.075, 0.18, 'sine', 120); p(0.05, 0.09, 2300, 3, 0.16); },
  stretch: (t, p) => { t(rnd(170, 210), 0, 0.30, 0.09, 'sawtooth', rnd(360, 430)); p(0.02, 0.28, 1300, 5, 0.12); },
  thwuck: (t, p) => { p(0, 0.05, 520, 1.2, 0.7); t(130, 0, 0.07, 0.26, 'sine', 620); t(620, 0.07, 0.10, 0.18, 'sine', 170); p(0.05, 0.08, 1700, 2, 0.3); },
  ping: (t, p, i) => { const f = 620 + i * 130; t(130, 0.05 * i, 0.05, 0.15, 'sine', 520); t(f, 0.05 * i + 0.05, 0.22, 0.07, 'triangle', f * 1.7); }, melt: (t, p) => { p(0, 0.5, 1500, 1, 0.2); for (let i = 0; i < 5; i++) t(rnd(300, 700), i * 0.08, 0.06, 0.07, 'sine', rnd(700, 1100)); },
};
// (what a thing's `heldBy` says while it's stuck to you: not a hand, so nobody hands it anything, but it answers like one)
class Stuck { constructor() { this.held = null; this.isFlat = false; this.glue = true; this.sel = this.sq = this.grabbing = this.isHand = this.tracked = false; this.handedness = 'right'; this.vel = V(); this.speed = 0; this.pos = V(); this.ctrl = null; } pulse() {} }

export default class Glue {
  constructor(E) { this.E = E; this.g = E.g; this.live = false; this.on = false; this.home = true; this.t = 0; this.clump = []; this.box = new Stuck(); this.shut = new Stuck(); this.shake = 0; this.lag = V(); this.was = V(); this.dir = V(); this.fr = 0; this.k = 0; this.not = new WeakMap(); this.boxes = new WeakMap(); this.after = 0; this.warm = 0; }
  get roam() { return this.g.modeId === 'roam'; }
  get L() { return this.E.o.loose; }
  // (the same house can go from one game to another without loading: begun in Nan's Hangry, it's made when you get to Free Roam)
  async late() { if (this.made || !this.roam) return; this.made = true; try { await this.load(); } catch (e) { console.warn('extras ' + this.id, e); } if (this.E.dead) this.dispose(); }
  // which drawer, and where in it (from the drawer's own middle, in its own frame)
  find() {
    const D = (this.g.room.doors || []).filter(d => d && d.group); if (this.g.room.placeId === 'tewkes') { const L = D.filter(d => d.name === 'a sideboard drawer'); if (!L.length) return null; const d = L.reduce((a, b) => (b.y0 > a.y0 ? b : a)); return { d, at: V(d.w * 0.31, -d.h / 2 + 0.0415, -0.085), ry: 0.5 }; }
    const L = D.filter(d => d.name === 'a bedside drawer' && d.slide && d.slide.z > 0.1); if (!L.length) return null; const top = Math.max(...L.map(d => d.p0.y)), d = L.filter(o => o.p0.y > top - 0.05).reduce((a, b) => (b.p0.x < a.p0.x ? b : a)); return { d, at: V(0.095, 0.0265, -0.225), ry: -0.25 }; }
  async load() {
    if (!this.roam || !this.L) return; this.made = true; const S = this.S = this.find(); if (!S) return; const m = this.mesh = tube(); this.q0 = new THREE.Quaternion().setFromAxisAngle(Y, S.ry); m.visible = false; this.g.scene.add(m);
    this.mat = glossy(); this.skin = glossy(true); this.str = new Strings(this.mat, 16); this.g.scene.add(this.str.mesh); this.mat.userData.U.uK.value = 1; this.coats = new Map();
    m.userData.cap(true); await this.E.ready(m); if (this.E.dead) return; await this.E.ready(this.str.mesh); if (this.E.dead) return; this.wear(); for (const c of this.coats.values()) if (c) { await this.E.ready(c); break; } if (this.E.dead) return;
    this.sit0(); const e = this.e = { mesh: m, kind: 'object', name: 'Little tube', mass: 0.05, heldBy: this.shut }; e.keep = () => this.on && !this.done0; this.g.room.loose.push(e); this.L.refresh(); this.folk = new Folk(this); this.prank = new Prank(this); this.live = true;
    // (the drawer it's in never counts as being in the way of it: a drawer's one box to whoever's asking, with the tube inside it)
    const d = S.d, P = Object.getPrototypeOf(d).rayHit; d.rayHit = (ray) => (this.home && !e.heldBy && _s.subVectors(m.position, ray.origin).dot(ray.direction) > 0 && ray.distanceSqToPoint(m.position) < 0.002 ? Infinity : P.call(d, ray));
    if (!document.getElementById('xg-css')) { const st = document.createElement('style'); st.id = 'xg-css'; st.textContent = '#btn-sit[data-l="SHAKE!"]::before { content: "👋"; } #btn-sit[data-l="SHAKE!"] { --bc: rgba(18,128,138,0.94); --glow: #7fe6ee; }'; document.head.appendChild(st); } }
  // (the wet look, on whichever hands you've got here)
  wear() { const p = this.g.player, L = p.flatMode || !this.g.renderer.xr.isPresenting ? [p.flatHandModel] : Object.values(p.ctrlHands || {}); for (const h of L) if (h && h.ready && !this.coats.get(h)) this.coats.set(h, coat(h.root, this.skin)); }
  // and put away again if you go on to another game
  put(on) { this.gone = !on; if (on) return; this.unown(); if (this.on) this.E.stop(this); this.reset(); }

  // ---------------------------------------------------------------- in its drawer
  sit0() { const { d, at } = this.S, m = this.mesh, G = d.group; this.dt = d.t; G.updateWorldMatrix(true, false); m.position.copy(at).applyMatrix4(G.matrixWorld); G.getWorldQuaternion(m.quaternion).multiply(this.q0); m.scale.setScalar(1); m.updateMatrixWorld(true); }
  unown() { for (const h of this.g.player.hands || []) if (h.own && h.own.glue) h.own = null; }
  // (the headset: pointing into the drawer isn't pointing at the drawer. reach.js has each door as one box, with whatever's in it out of a beam's reach, so while the tube's in there it's only the front of it)
  front(on) { const R = this.g.player.reach, D = R && R.doors.find(q => q.d === this.S.d); if (!D) return; if (on && !this.D) { this.D = D; this.z0 = D.box.min.z; D.box.min.z = D.box.max.z - 0.07; } else if (!on && this.D) { this.D.box.min.z = this.z0; this.D = null; } }
  drawer() { const d = this.S.d, e = this.e; if (!this.D) this.front(true); if (d.t !== this.dt || this.slid) { this.slid = d.t !== this.dt; this.sit0(); } const show = d.t > 0.04 && !this.gone; if (this.mesh.visible !== show) this.mesh.visible = show; e.heldBy = d.t > 0.35 && show ? null : this.shut;
    // (a hand right on it: it's the tube that's lit up, and not the drawer's handle next to it)
    if (!this.g.player.flatMode) for (const h of this.g.player.hands) { const on = !e.heldBy && this.onTube(h); if (on && !h.own) { const O = this.own || (this.own = { w: V(), len: 0.05, glue: true }); O.w.copy(this.mesh.position); h.own = O; } else if (!on && h.own && h.own.glue) h.own = null; } }
  onTube(h) { return h.tracked !== false && !h.held && !h.extra && !h.door && !!h.pos && h.pos.distanceTo(this.mesh.position) < 0.085; }

  // ---------------------------------------------------------------- your hand
  get hang() { const h = this.h; return h === FLAT ? this.g.player.flatGrip : h.isHand ? null : h.grip; }
  get ch() { const h = this.h; return h === FLAT ? this.g.player.flatHandModel : h.isHand ? null : h.ctrlHand; }
  spot(on, out) { const h = this.h; if (h !== FLAT) return h.isHand ? out.copy(h.palm) : yours(h, on, out); const H = onHand(this.ch), G = this.hang; G.updateWorldMatrix(true, false); return H ? out.copy(H[on]).applyMatrix4(G.matrixWorld) : out.setFromMatrixPosition(G.matrixWorld); }
  palm(out) { return this.spot('palm', out); }
  web(out) { return this.spot('web', out); }
  turned(out) { const h = this.h; if (h.isHand) return out.copy(h.quat); const H = onHand(this.ch); this.hang.getWorldQuaternion(out); return H ? out.multiply(H.q) : out; }
  tip(i, out) { const h = this.h, B = h.isHand ? h.hand && h.hand.joints : this.ch && this.ch.bones, b = B && B[TIPS[i]]; return b ? out.setFromMatrixPosition(b.matrixWorld) : this.palm(out); }
  buzz(k, ms) { if (this.h && this.h.pulse) this.h.pulse(k, ms); }
  sound(n, at, k) { noise(at || null, (t, p) => SOUND[n](t, p, k || 0)); }

  // ---------------------------------------------------------------- it goes off
  begin(h) {
    this.h = h; this.on = true; this.home = false; this.front(false); this.unown(); this.t = 0; this.done0 = false; this.shake = 0; this.warm = 0; this.lag.set(0, 0, 0); this.haveWas = false; this.others = new Set(this.E.on.keys()); this.box.handedness = h.handedness || 'right'; this.box.ctrl = h === FLAT ? this.g.player.camera : h.ctrl; this.wear(); const c = this.shell = this.coats.get(this.ch) || null; this.skin.userData.U.uK.value = 0; if (c) c.visible = true; this.str.mesh.visible = true;
    this.mesh.userData.cap(false); const C = this.g.carrier; if (C && h === FLAT) { this.C = C; C.grab = (c) => { if (!this.on || !this.done0 || !this.touch(c)) return Object.getPrototypeOf(C).grab.call(C, c); }; }
    this.sound('squirt', this.mesh.position); this.g.player.shake && this.g.player.shake(0.15); const vr = h !== FLAT;
    this.E.run(this, LASTS + SQUIRT, { icon: ICON, title: 'SUPER GLUE!', line: vr ? "It's all over your hand! Whatever you touch sticks. Shake that hand hard to get it off" : "It's all over your hand! Whatever you touch sticks. Keep pressing SHAKE! to get it off", secs: 5, fade: 4 }); }
  squirt(dt) {
    const u = this.t / SQUIRT, m = this.mesh; _c.copy(TIP).applyMatrix4(m.matrixWorld); this.skin.userData.U.uK.value = ease(clamp((u - 0.12) / 0.75, 0, 1)); const w = Math.sin(this.t * 60) * 0.12 * (1 - u); m.scale.set(1 + w * 0.3, 1 - Math.abs(w) * 1.6, 1 + Math.abs(w)); this.buzz(0.25 + 0.4 * Math.random(), 20);
    if ((this.spat = (this.spat || 0) - dt) < 0) { this.spat = 0.09; this.g.crumbs.burst(_c, WET, 5, 0.9); } for (let i = 0; i < 5; i++) { const k = clamp(u * 1.5 - i * 0.12, 0, 1); if (k <= 0) { this.str.hide(i); continue; } this.tip(i, _a); _b.lerpVectors(_c, _a, k); _b.y += Math.sin(this.t * 40 + i * 2) * 0.006 * (1 - k); this.str.set(i, _c, _b, 0.0045, -0.02 * Math.sin(k * 3.1)); } this.str.done();
    if (u >= 1) { m.scale.setScalar(1); this.done0 = true; const p = this.palm(_a); this.g.crumbs.burst(p, WET, 14, 1.3); this.word2('SPLURT!', p, 0.15); this.buzz(0.9, 90); for (let i = 0; i < 5; i++) this.str.hide(i); this.gather(true); } }

  // ---------------------------------------------------------------- things
  // (not the photos of Max and Archie, nor anything one of the other surprises works by)
  sticky(e) { return !!e.mesh && !e.keepsake && !e.gun && !e.teddy && !(e.use && e !== this.e) && !(e.keep && e !== this.e) && !e.club && e.kind !== 'food' && !((e.size || 0) > 1.15) && !(e.size > 0.6 && this.clump.filter(c => c.big).length >= 2); }
  // whatever that hand's just picked up, however it did it, stays there
  gather(first) {
    const h = this.h, p = this.g.player, L = this.L; if (this.clump.length >= MOST) return; const n = this.clump.length;
    if (h === FLAT) { if (p.reachT != null && !first) return; const e = L.held, f = p.flatHolder, it = f && f.held; if (e && this.sticky(e)) { L.setLook(false); L.held = null; p.extraCurl = p.extraPose = p.twoHands = null; p.holdSize = 0; p.handAway = false; e.snap = null; this.add('loose', e, true); } else if (it && !it.dead && !it.stick && !it.def.gun) { f.held = null; p.windup = null; this.add('item', it, true); } }
    else { const e = h.extra, it = h.held; if (e && this.sticky(e)) { h.extra = null; h.extraCurl = h.extraPose = null; e.snap = null; this.add('loose', e, true); } else if (it && !it.dead && !it.stick) { h.held = null; this.add('item', it, true); } }
    if (this.clump.length > n && !first) this.stuck(this.palm(_a), 'STUCK!'); }
  obj(c) { return c.kind === 'item' ? c.x.obj : c.x.mesh; }
  // on to the clump: where it is now (it was touched), or out on the next bit of it with room (it was picked up)
  add(kind, x, picked) {
    const o = kind === 'item' ? x.obj : x.mesh, c = { kind, x, p: V(), q: new THREE.Quaternion(), p0: V(), q0: new THREE.Quaternion(), t: 1, r: 0.05, big: false, i: 0, w: rnd(0, 6) }; x.heldBy = this.box;
    if (kind === 'item') { x.resting = false; x.shelf = false; x.vel.set(0, 0, 0); c.r = clamp(x.radius || 0.05, 0.02, 0.2); } else { const s = x.shape && x.shape.size; c.r = s ? clamp((s.x + s.y + s.z - Math.max(s.x, s.y, s.z) * 0.5) / 5, 0.015, 0.34) : clamp(x.size * 0.3, 0.02, 0.3); c.big = x.size > 0.6; }
    if (this.E.by.shiny && this.E.by.shiny.e === x) c.own = true;      // (Karen's mop still mops: shiny.js puts it where it goes)
    const used = new Set(this.clump.map(q => q.i)); while (used.has(c.i)) c.i++; this.palm(_a); this.turned(_q); _q2.copy(_q).invert(); o.updateMatrixWorld(true); c.p0.copy(o.position); c.q0.copy(o.quaternion);
    if (picked) { const P = PLACES[c.i % PLACES.length], s = this.box.handedness === 'left' ? -1 : 1; this.mid(kind, x, _b); _c.set(P[0] * -s, P[1], P[2]).normalize().multiplyScalar(0.022 + c.r * (kind === 'loose' && x === this.e ? 0.4 : 0.85)); if (c.big && this.h === FLAT) _c.y -= 0.12; c.q.copy(_q2).multiply(o.quaternion); _d.subVectors(o.position, _b).applyQuaternion(_q2); c.p.copy(_c).add(_d); c.t = 0; }
    else { c.p.subVectors(o.position, _a).applyQuaternion(_q2); c.q.copy(_q2).multiply(o.quaternion); }
    this.clump.push(c); return c; }
  mid(kind, x, out) { return kind === 'item' ? out.copy(x.pos) : this.L.centreOf(x, out); }
  // where they all are this picture: fast to the hand, with a bit of a wobble when it's waved about
  carry(dt) {
    // (a screen: the more there is on it the further out and lower it's held, so you can see where you're going)
    if (this.h === FLAT && !this.L.held) { let r = this.folk.list.length ? 0.06 : 0; for (const c of this.clump) if (!c.own) r = Math.max(r, c.r); const p = this.g.player, to = r > 0.045 ? Math.min(0.44, 0.12 + r * 1.5) : 0; p.holdSize = (p.holdSize || 0) + (to - (p.holdSize || 0)) * Math.min(1, dt * 7); }
    if (!this.clump.length) return; this.palm(_a); this.turned(_q);
    for (let i = this.clump.length - 1; i >= 0; i--) { const c = this.clump[i], x = c.x; if (x.heldBy !== this.box || x.dead) { this.clump.splice(i, 1); continue; } if (c.own) continue; const o = this.obj(c); _b.copy(c.p); if (c.t < 1) c.t = Math.min(1, c.t + dt / 0.22);
      _b.applyQuaternion(_q).add(_a).addScaledVector(this.lag, 0.5 + c.r * 3); _q2.copy(_q).multiply(c.q); if (c.t < 1) { const k = ease(c.t); _b.lerpVectors(c.p0, _w.copy(_b), k); _q2.slerpQuaternions(c.q0, _e4.copy(_q2), k); } o.position.copy(_b); o.quaternion.copy(_q2); o.updateMatrixWorld(true); if (c.kind === 'item') { if (x.pos !== o.position) x.pos.copy(o.position); if (x.prev) x.prev.copy(x.pos); x.vel.set(0, 0, 0); x.resting = false; } } }
  // a thing's own box, worked out the once: how far is this spot from the outside of it?
  gap(e, p) { let B = this.boxes.get(e); const m = e.mesh; if (!B) { B = new THREE.Box3(); const b = new THREE.Box3(); m.updateMatrixWorld(true); _i.copy(m.matrixWorld).invert(); m.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || (o.material && o.material.blending === THREE.AdditiveBlending)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); B.union(b.copy(o.geometry.boundingBox).applyMatrix4(_m.multiplyMatrices(_i, o.matrixWorld))); }); this.boxes.set(e, B); } if (B.isEmpty()) return 9; const k = m.matrixWorld.getMaxScaleOnAxis(); return B.distanceToPoint(_p.copy(p).applyMatrix4(_i.copy(m.matrixWorld).invert())) * k; }
  // has that hand (or what's on it) touched anything? A third of the house's things a picture: there are a couple of hundred
  reach() {
    const n = this.clump.length; if (n >= MOST) return; const L = this.L, P = this.g.player; this.palm(_a); this.tip(1, _b); const T = this.touches || (this.touches = Array.from({ length: 9 }, () => ({ p: V(), r: 0 }))); let k = 0; const add = (p, r) => { T[k].p.copy(p); T[k++].r = r; }; add(_a, 0.026); add(_b, 0.012); if (n) for (const c of this.clump) if (!c.own && c.t >= 1 && k < 9) add(this.mid(c.kind, c.x, _c), Math.min(0.11, c.r * 0.7));
    const ok = (x, at) => { const t = this.not.get(x); if (t > this.t) return false; if (P.canReach && !P.canReach(at)) { this.not.set(x, this.t + 0.6); return false; } return true; };
    for (let i = this.fr % 3; i < L.list.length; i += 3) { const e = L.list[i]; if (e.heldBy || e === L.held || (this.not.get(e) > this.t)) continue; L.centreOf(e, _d); const far = e.size * 0.6 + 0.12; for (let j = 0; j < k; j++) { if (_d.distanceToSquared(T[j].p) > (far + T[j].r) ** 2) continue; if (this.gap(e, T[j].p) > T[j].r) continue; if (!this.sticky(e) || !ok(e, _d)) break; L.take(e); this.add('loose', e, false); this.stuck(_d, 'STUCK!'); return; } }
    for (const it of this.g.items.items) { if (it.dead || it.heldBy || it.remoteOwner || it.def.gun || !it.obj.visible || (this.not.get(it) > this.t)) continue; for (let j = 0; j < k; j++) { const r = T[j].r + (it.radius || 0.04) + 0.006; if (it.pos.distanceToSquared(T[j].p) > r * r) continue; if (!ok(it, it.pos)) break; this.add('item', it, false); this.g.player.onGrab && this.h !== FLAT && this.g.player.onGrab(it, this.box); this.stuck(it.pos, 'STUCK!'); return; } } }
  // (its words: over the spot, but never nearer than a metre, or on a phone one letter filled the screen; and on a screen in from its edge)
  word2(w, at, size) { const h = this.g.player.head; _w.copy(at); _w.y += 0.16; _s.subVectors(_w, h); const d = _s.length(); if (d > 1e-3 && d < 1.1) _w.copy(h).addScaledVector(_s, 1.1 / d); const p = this.g.player; if (p.flatMode) _w.lerp(_s.copy(h).add(p.camera.getWorldDirection(_e).multiplyScalar(1.3)), 0.55); this.g.words.show(w, _w, '#aef0ff', size, 1, 'glue'); }
  stuck(at, word) { this.sound('stick', at); this.g.crumbs.burst(at, WET, 6, 0.7); this.word2(word, at, 0.13); this.buzz(0.7, 60); }

  // ---------------------------------------------------------------- people
  touch(c) { if (!this.folk.can(c) || !this.folk.stick(c)) return false; this.stuck(this.palm(_a), 'STUCK!'); return true; }
  shakers() {      // (anybody that hand's up against)
    if (this.folk.list.some(r => !r.up)) return; this.palm(_a); for (const c of this.folk.everyone()) { if (!c.rag || !c.rag.mesh) continue; const R = c.rag.root; if (Math.abs(R.x - _a.x) > 0.9 || Math.abs(R.z - _a.z) > 0.9) continue; if (c.partAt(_a, 0.045) && this.folk.can(c) && this.touch(c)) return; } }
  press(h, k) {
    // (your hand's right on the tube in its drawer: that's what you're after, not the drawer's handle)
    if (!this.on && this.live && this.home && !this.e.heldBy && !this.gone && !this.E.calm && this.onTube(h)) { this.unown(); this.L.takeVR(h, this.e); return true; }
    if (!this.on || h !== this.h) return false; if (!this.done0) return true; if (k === 'sel' && this.tubed) { const s = this.prank.over(this.palm(_a)); if (s && this.prank.squeeze(s)) return true; } if (this.folk.list.some(r => !r.up)) return false; this.palm(_a); for (const c of this.folk.everyone()) if (c.rag && c.rag.mesh && c.partAt(_a, 0.12) && this.folk.can(c)) return this.touch(c); return false; }
  tap(ray) {
    if (!this.live || this.gone) return false; const p = this.g.player, max = 2.3;
    if (!this.on) { const e = this.e; if (!this.home || e.heldBy || !p.flatMode || this.E.calm) return false; const m = this.mesh.position, al = _a.subVectors(m, ray.origin).dot(ray.direction); if (al < 0 || al > max || ray.distanceSqToPoint(m) > (0.028 + al * 0.012) ** 2 || !p.canReach(m)) return false; this.L.grab(e); return true; }
    if (this.h !== FLAT || !this.done0) return this.h === FLAT; this.palm(_a);
    const near = (q, r) => _b.subVectors(q, ray.origin).dot(ray.direction) > 0 && ray.distanceSqToPoint(q) < r * r; let mine = near(_a, 0.075); for (const c of this.clump) if (!mine && !c.own && near(this.mid(c.kind, c.x, _c), Math.max(0.035, c.r * 0.8))) mine = true;
    const w = this.folk.tap(ray, max); if (w && !mine) { if (this.folk.has(w.c)) mine = true; else { const l = this.L.rayHit(ray, w.d); if (l && l.d < w.d) return false; if (!p.canReach(w.c.rag.pos('chest', _c))) return false; return this.touch(w.c); } } if (mine) { this.jerk(1); return true; }
    if (this.tubed) { const s = this.prank.under(ray, max + 0.3), l = s && this.L.rayHit(ray, max + 0.3); if (s && (!l || l.e === this.prank.chair(s) || Math.hypot(l.d * ray.direction.x + ray.origin.x - s.x, l.d * ray.direction.z + ray.origin.z - s.z) < 0.2 && l.e.kind === 'soft') && this.prank.squeeze(s)) return true; } return false; }
  get tubed() { return this.clump.some(c => c.x === this.e); }

  // ---------------------------------------------------------------- getting it off
  // on a screen: a go at it
  get word() { return this.on && this.done0 && this.h === FLAT ? 'SHAKE!' : null; }
  sit() { this.jerk(1); return true; }
  jerk(n) { this.shake += n; const p = this.g.player; p.swingHand && p.swingHand(3.2); this.lag.x += rnd(-0.03, 0.03); this.lag.y += 0.03; this.sound('stretch', this.palm(_a)); this.tugged = 0.3; if (this.shake >= TAPS) this.E.stop(this); }
  // a hand in the headset: back and forth, hard. (measured in your own room, so walking and turning don't count)
  shaken(dt) {
    const h = this.h, o = h.isHand && h.hand ? h.hand.joints && h.hand.joints.wrist : h.grip; if (!o || dt <= 0) return; _a.copy(o.position); if (!this.haveWas) { this.was.copy(_a); this.haveWas = true; return; } _b.subVectors(_a, this.was).divideScalar(dt); this.was.copy(_a); const v = _b.length(); if (v > 14) return;
    if (v > 0.85) { _b.divideScalar(v); if (this.dir.lengthSq() < 0.5) this.dir.copy(_b); else if (_b.dot(this.dir) < -0.25) { this.dir.copy(_b); this.shake++; this.buzz(Math.min(1, 0.25 + this.shake * 0.12), 35); if (this.shake > 1.5) this.sound('stretch', this.palm(_c)); this.tugged = 0.25; if (this.shake >= HARD) this.E.stop(this); } else this.dir.lerp(_b, 0.3); } }
  // warm water on it, at any tap
  rinse(dt) {
    const T = this.g.taps; let wet = false; if (T && T.all) for (const U of T.all) { if (!(U.k > 0.05) || !(U.heat > 0.42) || U.away) continue; const p = this.g.player; if (this.h === FLAT) { _b.copy(U.out); _b.y -= Math.min(0.12, U.drop * 0.5); _a.subVectors(_b, p.head); const d = _a.length(); if (d < 1.25 && _a.dot(p.camera.getWorldDirection(_c)) / d > 0.86) wet = true; } else { this.palm(_a); if (Math.hypot(_a.x - U.out.x, _a.z - U.out.z) < 0.09 + (U.T.spread || 0) && _a.y < U.out.y + 0.03 && _a.y > U.out.y - U.drop - 0.02) wet = true; } }
    if (!wet) { this.warm = Math.max(0, this.warm - dt); return; } if (this.warm === 0) this.sound('melt', this.palm(_a)); this.warm += dt; this.buzz(0.15, 20); if (this.warm > 1.3) { this.sound('melt', this.palm(_a)); this.E.stop(this); } }
  thwuck(at, word) { this.sound('thwuck', at); this.g.crumbs.burst(at, WET, 10, 1.4); this.word2(word, at, 0.18); this.buzz(1, 90); }
  fling(c, i, n, now) {
    const x = c.x, L = this.L, p = this.g.player; if (x.heldBy !== this.box) return; x.heldBy = null; this.not.set(x, this.t + 1.5); const o = this.obj(c); this.mid(c.kind, x, _b); if (p.canReach && !p.canReach(_b)) { this.palm(_a); o.position.add(_c.subVectors(_a, _b)); o.updateMatrixWorld(true); }      // (it was half way through a wall: it goes from your hand)
    const a = (i + rnd(0.1, 0.9)) / Math.max(1, n) * Math.PI * 2, k = now ? 0.05 : c.kind === 'loose' ? clamp(1.1 / Math.sqrt((x.mass || 0.3) + 0.15), 0.5, 1.3) : 1; _d.set(Math.cos(a) * 2.7 * k, now ? 0 : rnd(1.6, 2.9) * k, Math.sin(a) * 2.7 * k);
    if (c.kind === 'item') { if (x.dead) return; if (x.pos !== o.position) x.pos.copy(o.position); if (x.prev) x.prev.copy(x.pos); x.vel.copy(_d); x.spin && x.spin.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); x.resting = false; x.thrownByPlayer = false; }
    else { x.vel = _d.clone(); x.spin = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(now ? 0 : 7); x.let = true; if (!x.restQ) x.restQ = x.mesh.quaternion.clone(); x.hit = new Set(this.folk.list.map(r => r.c)); if (x.mesh.scale.y !== 1 && c.own) x.mesh.scale.y = 1; L.flying.add(x); } }
  // that's it: everything goes, in every direction
  off() {
    if (!this.on) return; const now = this.E.calm, C = [...this.clump], at = V(); this.palm(at); this.on = false; this.clump.length = 0; if (this.h === FLAT && !this.L.held) this.g.player.holdSize = 0; if (this.C) { delete this.C.grab; this.C = null; }
    if (!this.done0) { this.mesh.scale.setScalar(1); const L = this.L, e = this.e; if (e.heldBy && e.heldBy !== this.shut && e.heldBy.extra === e) { this.done0 = true; L.releaseVR(e.heldBy); } }
    C.forEach((c, i) => this.fling(c, i, C.length, now)); const some = C.length || this.folk.list.length; if (!now) { this.thwuck(at, some ? 'THWUCK!' : 'POP!'); C.forEach((c, i) => this.sound('ping', at, i + 1)); if (some) this.g.crumbs.burst(at, WET, 24, 2.4); } this.folk.off(now); if (this.shell) this.shell.visible = false; this.str.clear(); this.h = null; this.after = 1.2; }

  // ---------------------------------------------------------------- the strings of it, between your fingers, off to whatever's stuck, and dripping
  strings(dt) {
    const S = this.str, t = this.t, ch = this.ch; if (ch && ch.root) ch.root.updateWorldMatrix(true, true); this.palm(_a); const run = 0.5 + 0.5 * Math.sin(t * 1.3);
    for (let i = 0; i < 4; i++) { this.tip(i, _b); this.tip(i + 1, _c); const d = _b.distanceTo(_c); if (d > 0.012 && d < 0.13) S.set(i, _b, _c, 0.0024, 0.010 + d * 0.22 + this.lag.length() * 0.3); else S.hide(i); }
    for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i * 0.37) % 1; this.tip(i * 2, _b); _c.copy(_b); _c.y -= 0.006 + 0.030 * u * u; S.set(4 + i, _b, _c, 0.0018 + 0.0008 * run, 0, 1.9); }
    for (let i = 0; i < MOST; i++) { const c = this.clump[i]; if (!c || c.own || c.x === this.e) { S.hide(7 + i); continue; } this.mid(c.kind, c.x, _c); this.tip(i % 5, _b); _d.subVectors(_c, _b); const l = _d.length(); if (l > c.r * 0.6) _c.copy(_b).addScaledVector(_d, (l - c.r * 0.6) / l); S.set(7 + i, _b, _c, 0.0032, 0.008 + 0.02 * Math.min(1, l * 3)); }
    // (between your hand and theirs, if they can't quite reach)
    const r = this.folk.list.find(q => !q.up); if (r && r.k > 0.5) { r.c.rag.grip('lArm' + r.sd, _c); for (let i = 0; i < 3; i++) { this.tip(i + 1, _b); const l = _b.distanceTo(_c); if (l < 1.1) S.set(13 + i, _b, _c, 0.0045, 0.012 + l * 0.12); else S.hide(13 + i); } } else for (let i = 0; i < 3; i++) S.hide(13 + i);
    S.done(); }

  update(dt) {
    if (!this.live) { if (!this.made) this.late(); return; } if (this.roam === !!this.gone) this.put(this.roam); if (this.gone) return; const e = this.e, L = this.L; if (this.E.calm) this.prank.off(true); else this.prank.update(dt); if (this.after > 0) this.after -= dt; this.fr++;
    if (!this.on) {
      if (this.folk.list.length || this.folk.going.length) this.folk.update(dt); if (this.home && (!e.heldBy || e.heldBy === this.shut) && L.held !== e) this.drawer(); const h = e.heldBy && e.heldBy !== this.shut ? e.heldBy : L.held === e ? FLAT : null; if (h) { this.home = false; if (h !== FLAT && !this.g.player.hands.includes(h)) return; if (!this.E.calm && !(this.after > 0) && !this.E.small) this.begin(h); } return; }
    if (this.E.calm || (this.h !== FLAT && !this.h.source) || (this.E.away && (this.E.away.on || this.E.away.busy))) { this.E.stop(this); return; } for (const it of this.E.on.keys()) if (it !== this && !this.others.has(it)) { this.E.stop(this); return; }
    this.t += dt; if (!this.done0) { this.squirt(dt); return; } this.shake = Math.max(0, this.shake - dt * (this.h === FLAT ? 1.1 : 1.5));
    if (this.h !== FLAT) { this.shaken(dt); if (!this.on) return; }
    // (how it lags behind the hand: a wobble)
    this.palm(_a); if (this.at0 && dt > 0) { _b.subVectors(_a, this.at0); if (_b.lengthSq() < 0.3) this.lag.addScaledVector(_b, -0.35); } (this.at0 || (this.at0 = V())).copy(_a); this.lag.multiplyScalar(Math.exp(-dt * 9)); if (this.lag.length() > 0.06) this.lag.setLength(0.06); if (this.tugged > 0) { this.tugged -= dt; this.lag.y += Math.sin(this.t * 70) * 0.004; }
    this.gather(); this.carry(dt); if (this.folk.list.length) for (const r of this.folk.list) r.c.slapCool = 0.3; this.reach(); this.shakers(); this.folk.update(dt); this.rinse(dt); if (!this.on) return; this.strings(dt);
    if (!this.prank.told && this.t > 7 && this.t < 45 && !this.folk.list.length && this.tubed && this.prank.close()) { this.prank.told = true; this.E.tell('🪑', 'There\'s some left in the tube...', this.h === FLAT ? 'Tap a chair to squeeze it on the seat, then wait for somebody to sit down' : 'Trigger, with your hand over a chair. Then wait for somebody to sit down', 4.5); } }
  // a new game, the headset off, the secret mode: the tube's back in its drawer with its cap on
  reset() {
    if (!this.live) return; if (this.on) this.off(); this.folk.off(true); this.prank.off(true); this.prank.told = false; const e = this.e, L = this.L; if (e.heldBy && e.heldBy !== this.shut && e.heldBy !== this.box && e.heldBy.extra === e) L.releaseVR(e.heldBy); if (L.held === e) L.drop(); L.flying.delete(e); e.vel = e.spin = e.snap = null; e.hit = null; if (this.mesh.parent !== this.g.scene) this.g.scene.add(this.mesh); this.mesh.userData.cap(true); this.home = true; this.after = 0; this.sit0(); this.mesh.visible = false; e.heldBy = this.shut; }
  dispose() {
    if (this.live) { this.reset(); this.prank.dispose(); const l = this.g.room.loose, i = l.indexOf(this.e), j = this.L.list.indexOf(this.e); if (i >= 0) l.splice(i, 1); if (j >= 0) this.L.list.splice(j, 1); } this.live = false; if (this.S) { this.unown(); this.front(false); delete this.S.d.rayHit; } if (this.C) { delete this.C.grab; this.C = null; }
    if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.map.dispose(); this.mesh.material.dispose(); this.mesh = null; } if (this.str) { this.str.dispose(); this.str = null; } for (const c of this.coats ? this.coats.values() : []) if (c) c.removeFromParent(); if (this.coats) this.coats.clear(); this.shell = null; for (const m of [this.mat, this.skin]) if (m) m.dispose(); this.mat = this.skin = null; this.box.ctrl = null; this.h = null; }
}
const _e4 = new THREE.Quaternion();
