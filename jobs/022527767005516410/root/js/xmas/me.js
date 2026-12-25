// YOU, for the mirrors: the whole of whoever you picked, moving exactly as you do. In the headset your head's the headset (turned, tipped, leaning over, ducking down), your hands are the
// controllers (or your own hands), and the rest is worked out from them: the back between the head and the hips, the knees giving as you duck, the elbows, and the feet stepping as you
// walk or turn on the spot (gait.js, the same as everybody's). On a phone or a computer: your view, and the hand that holds things.
// It's never in the house itself, so your own eyes never see it: only a mirror does (levels/glass_live.js). Nothing here's touched till there's a mirror in sight.
//   new Me(game, id); await me.load(pace); me.watch() each picture (how tall you stand); me.update(dt) while it's being looked at; me.hold: what to draw; me.arm.R.moved: how far what's in that hand has gone with it
import * as THREE from 'three';
import { Ragdoll, FLOOR } from '../ragdoll.js';
import { Gait, WALK } from '../gait.js';
import { SQUAD } from '../squad.js';
import { handTo, fingersTo } from './handto.js';
import { fetchReady } from '../piccache.js';
import * as famtex from '../famtex.js';
import { seatInfo, sitLegs, seatArms } from '../seating.js';

const v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion();
const _a = v3(), _b = v3(), _c = v3(), _d = v3(), _n = v3(), _q = q4(), _q2 = q4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), ABOUT = new THREE.Quaternion().setFromAxisAngle(Y, Math.PI);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (dt, t) => 1 - Math.exp(-dt / t);
// (its bones never bump into anything: there's no world for them to be in)
const NOWHERE = { STEP: 1 / 60, world: { addBody() {}, removeBody() {}, addConstraint() {}, removeConstraint() {}, addEventListener() {}, removeEventListener() {} } };
const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const LEGS = ['uLegL', 'lLegL', 'uLegR', 'lLegR'];
const SITS = ['uLegL', 'uLegR', 'lLegL', 'lLegR', 'uArmL', 'uArmR', 'lArmL', 'lArmR', 'pelvis', 'chest'], WAS = SITS.map(q4);
const TIPS = { mid: 'middle-finger-phalanx-proximal', index: 'index-finger-phalanx-proximal', pinky: 'pinky-finger-phalanx-proximal' };

const at = (b, o) => { b.updateWorldMatrix(true, false); return o.setFromMatrixPosition(b.matrixWorld); };
const bent = (B, n) => { at(B[n + '-finger-phalanx-proximal'], _a); at(B[n + '-finger-phalanx-intermediate'], _b); at(B[n + '-finger-tip'], _c); _c.sub(_b); _b.sub(_a); return clamp(_b.angleTo(_c) / 2.2 + 0.05, 0, 1); };      // (how far a finger of your own is closed)

export class Me {
  constructor(g, id) {
    const def = this.def = SQUAD[id], r0 = () => this.rag.frameNo || 0; this.g = g; this.id = id; this.hold = new THREE.Group(); this.hold.name = 'you'; this.hold.matrixAutoUpdate = false;
    const rag = this.rag = new Ragdoll(this.hold, NOWHERE, def.modelBody);
    // (just enough of a person for the walk to know how they go: no lurches and no fidgets of its own, or it wouldn't be you)
    this.c = { id, rag, t: 0, cfg: { body: def.modelBody }, walk: def.walk ? Object.assign({}, WALK, def.walk) : null, steady: def.steady || 0, lanky: def.lanky || 0, quick: def.quick || 0, heels: def.heels || 0, dress: def.dress || 0, wobble: 0, motion: null, glide: { x: 0, z: 0, x0: 0, z0: 0 } };      // (glide: a foot that's nearly out of reach is picked up a bit sooner)
    const G = this.gait = new Gait(this.c), aim = G.target, land = G.land; this.ready = false;
    // (where a foot in the air's going to come down is worked out afresh for every picture, and at the edge of a step, or turning back on yourself, that's all of a sudden somewhere else, or 15 cm
    //  higher: the foot went there in the one picture. It goes over to it instead)
    G.target = (f, ...q) => { const n = r0(), on = f.goes === n - 1 || f.goes === n, x = f.tx, y = f.ty, z = f.tz; aim.call(G, f, ...q); f.goes = n; if (on) { const k = ease(G.dtLast || 0.016, 0.04); f.tx = x + (f.tx - x) * k; f.tz = z + (f.tz - z) * k; f.ty = y + (f.ty - y) * k; } };
    G.land = (f) => { f.goes = -9; land.call(G, f); }; this.s = 1; this.stand = 0; this.fresh = true; this.up = 0; this.bob = 0; this.bounce = 0; this.back = { p: 0, q: 0, on: false }; this.sway = 0; this.ground = 0; this.go = 0; this.come = 0; this.sat = 0;
    this.eye = v3(); this.look = q4(); this.neck = v3(); this.eyeB = null; this.air = 0; this.W = null; this.drawnAt = v3(); rag.drawnAt = this.drawnAt;
    this.arm = { L: this.side('L'), R: this.side('R') }; this.real = this.deck = null; this.floor = (x, z) => (this.deck !== null ? this.deck / this.s : this.real ? this.real(x * this.s, z * this.s) / this.s : 0);
    // (what they're stood on: the same as you, whose view goes up a step a bit at a time. On its own way up the front step it was behind you, then ahead of you: a jolt right through it)
    rag.easeFloor = () => {}; rag.rootFloor = () => this.ground / this.s;
    rag.armLate = () => { const G = this.gait; if (this.sat > 0) rag.swayX = this.sway; if (this.air > 0) { rag.bob = this.bob; rag.swayX = this.sway; this.trail(this.air); }
      // (a long stride drops the hips for the legs to reach (gait.js), and your head would've gone with them: it stays where it is, and it's the leg that gives. Not both of them hauled up off the floor and dropped again)
      else if (rag.bob < this.bob - 1e-5) { rag.bob = this.bob; if (!this.sat) { G.solveLegs(false); for (let i = 0; i < 4; i++) G.wq[i].copy(rag.pose[LEGS[i]]); } }
      for (const k of ['L', 'R']) { const A = this.arm[k]; if (A.w > 0.001) handTo(this.c, k, A.T); } };
  }
  side(k) { return { k, name: 'lArm' + k, w: 0, on: false, raw: v3(), T: { at: v3(), on: 'fist', along: v3(), thumb: v3(), pole: v3(), w: 0 }, F: { curl: 0.2, mid: 0.2, index: 0.2, ring: 0.2, pinky: 0.2, thumb: 0.2 }, moved: v3() }; }

  async load(renderer, pace) {
    const { rag, def } = this; await fetchReady([this.id]).catch(() => {}); await rag.loadModel(def.model); if (this.dead) return;
    if (def.shoes) rag.wearShoes(def.shoes);
    const ax = rag.handAxes || {}; rag._handSpots = rag._handSpots || {}; for (const n of ['lArmL', 'lArmR']) if (ax[n]) rag._handSpots[n + 'fist'] = ax[n].knuckle.clone();      // (the middle knuckle: what's lined up with your own hand's)
    await famtex.settle(def.model, renderer, pace).catch(() => {}); if (this.dead) return;
    // (where the eyes are on this model: found with the eyelids, or else reckoned from how tall they are)
    const LD = rag.rig && rag.rig.lids; try { if (LD) LD.set(0); } catch (e) {} const L = LD && LD.eyes, hd = rag.parts.head.def; this.eyeB = L ? L.L.clone().add(L.R).multiplyScalar(0.5) : new THREE.Vector3(0, rag.height - 0.115, hd.center.z + 0.06);
    this.reset(); this.ready = true;
  }

  // where your head really is, this very picture (the headset's own say: the game's camera is a picture behind it)
  head() {
    const p = this.g.player, R = this.g.renderer, E = this.eye, Q = this.look, cams = R.xr.isPresenting ? R.xr.getCamera().cameras : null, rig = p.rig.matrixWorld; this.xr = !!cams; p.rig.updateWorldMatrix(true, false);      // (with this picture's step in it)
   
    if (cams && cams.length) { _m.multiplyMatrices(rig, cams[0].matrix); _m.decompose(E, Q, _a); if (cams[1]) { _m.multiplyMatrices(rig, cams[1].matrix); E.lerp(_a.setFromMatrixPosition(_m), 0.5); } }
    else { p.camera.updateWorldMatrix(true, false); p.camera.matrixWorld.decompose(E, Q, _a); }
    // (what you're stood on, and how far off it you are: jumping, or flying with a suit on)
    const f = this.g.room.floorAt ? this.g.room.floorAt(E.x, E.z) || 0 : 0, k = p.scale || 1, own = p.rig.position.y - (cams && p.comfort ? p.comfort.lift * k : 0) + (cams ? 0 : (p.jumpY || 0) * k), y = p.floorY || 0, on = own - y < 0.3 && own - y > -1.2 ? y : f, a = own - on; this.deck = Math.abs(on - f) > 0.3 ? on : null;
    this.ground = on + clamp(a, 0, 0.06); this.up = Math.max(0, a - 0.06); this.high = (E.y - this.ground - this.up) / k;
  }
  // how tall you stand, so the eyes in the mirror are level with yours: the highest your head's been (easing off over a couple of minutes, for the next person to put it on)
  watch(dt) { this.head(); if (!this.xr) { this.stand = this.g.player.eyeH || 1.57; return; } const h = clamp(this.high, 0.9, 2.15); if (!this.stand || h > this.stand) this.stand = this.stand ? this.stand + (h - this.stand) * Math.min(1, dt * 6) : h; else this.stand += (h - this.stand) * dt / 150; }

  reset() { this.fresh = true; }

  drawn(o) { for (const top = this.g.player.rig; o; o = o.parent) { if (!o.visible) return false; if (o === top) return true; } return false; }

  // which hand's doing what: where its knuckles are, which way it points and how far each finger's closed; or nothing, and the arm hangs and swings
  hand(k, dt) {
    const p = this.g.player, A = this.arm[k], T = A.T, side = k === 'L' ? 'left' : 'right', F = A.F; let bones = null, curl = null;
    if (this.xr) { const h = p.handByHandedness(side); if (h && h.tracked) { if (h.isHand) { const j = h.hand.joints; if (j && j.wrist && j[TIPS.mid]) bones = j; } else { const c = p.ctrlHands[side]; if (c && c.ready && c.root.parent) { bones = c.bones; curl = c.curl; } } } A.h = h; }
    else { const c = k === 'L' ? p.flatHandL : p.flatHandModel; if (c && c.ready && this.drawn(c.root)) { bones = c.bones; curl = c.curl; } A.h = k === 'L' ? null : p.flatHolder; }      // (on a screen: whichever hand you can see, just where you see it. One that's not drawn hangs by their side)
    const on = !!bones; A.w += ((on ? 1 : 0) - A.w) * (this.fresh ? 1 : ease(dt, this.xr ? 0.05 : 0.11)); if (A.w < 0.002) A.w = 0; T.w = A.w > 0.995 ? 1 : A.w; A.on = on;
    if (!on) return;
    at(bones[TIPS.mid], A.raw); at(bones.wrist, _a); at(bones[TIPS.index], _b); at(bones[TIPS.pinky], _c); T.along.subVectors(A.raw, _a).normalize(); T.thumb.subVectors(_b, _c).normalize();
    T.at.copy(A.raw);
    T.at.y -= this.up; T.at.divideScalar(this.s);
    if (curl) { F.index = curl.index; F.mid = curl.middle; F.ring = curl.ring; F.pinky = curl.pinky; F.thumb = curl.thumb; F.curl = curl.ring; }
    else { F.index = bent(bones, 'index'); F.mid = bent(bones, 'middle'); F.ring = bent(bones, 'ring'); F.pinky = bent(bones, 'pinky'); F.curl = F.ring; F.thumb = 0.3 * F.index + 0.2; }
  }

  update(dt) {
    const r = this.rag, c = this.c, p = this.g.player, G = this.gait, k = p.scale || 1, P = r.parts, eyeWas = Gait.eye, floorWas = FLOOR.at; if (!r.bones) return;
    this.suit(); this.head(); if (!this.stand) this.watch(dt);
    const eB = this.eyeB, s = k * clamp(this.stand / (eB.y + 0.005), 0.55, 1.32); if (Math.abs(s - this.s) > 0.12 * this.s) this.fresh = true; this.s = s;
    const HR = this.g.hero, W = this.W = HR && HR.on && HR.flow || null, E = _d.copy(this.eye); E.y -= this.up; if (W) E.y -= W.dip * (this.xr ? 0.6 : 1); E.divideScalar(s); this.look.multiply(ABOUT);      // (a suit on: flow.js says how his body's going. His knees give as he lands)
    const K = this.seat(s), at = this.at;
    this.real = this.g.room.floorAt || null; FLOOR.at = this.floor; Gait.eye = null;
    try {
      // WHICH WAY YOU FACE: your body comes round after your head (in the headset you can look over your shoulder; on a screen it's all one)
      _a.copy(X).applyQuaternion(this.look); const face = Math.atan2(-_a.z, _a.x), off = wrap(face + (K ? wrap(at.yaw - face) * K : 0) - r.yaw);
      const hd = P.head.def, pl = P.pelvis.def, ch = P.chest.def, N = this.neck.copy(hd.a).sub(eB).applyQuaternion(this.look).add(E);      // (the bottom of your neck: from your eyes, down through your head as it's tipped)
      if (this.fresh) r.yaw += off;
      else if (!this.xr) r.yaw += off * ease(dt, 0.1);
      else { const v = Math.hypot(G.vx, G.vz) * s; this.turn = K > 0 || Math.abs(off) > 0.6 || (this.turn && Math.abs(off) > 0.12) || v > 0.35; this.come += ((this.turn ? 1 : 0) - this.come) * ease(dt, 0.12); r.yaw += off * ease(dt, 1 / (0.6 + 4.4 * this.come)); }
      r.yawQ.setFromAxisAngle(Y, r.yaw);
      // WHERE YOU'RE STOOD: under your neck, but a lean isn't a step
      _a.set(hd.a.x, 0, hd.a.z).applyQuaternion(r.yawQ); let tx = N.x - _a.x, tz = N.z - _a.z; if (K) { tx += (at.x / s - tx) * K; tz += (at.z / s - tz) * K; }
      if (this.fresh) { r.placeAt(tx, tz, r.yaw); G.reset = G.hard = true; G.lastT = null; for (const h of [this.arm.L, this.arm.R]) h.T.near = false; r._dt = 0; }
      // (a little lean and they stay put; more of one, or a step, and they come with you: quicker the further you've gone and the faster you're going, never all of a sudden)
      else { const dx = tx - r.root.x, dz = tz - r.root.z, d = Math.hypot(dx, dz), most = 0.2, go = this.xr && !K ? Math.max(step(0.12, 0.5, Math.hypot(G.vx, G.vz)), step(0.05, 0.15, d)) : 1; this.go += (go - this.go) * ease(dt, 0.06); const kk = Math.max(d > most ? 1 - most / d : 0, ease(dt, 1 / (1.1 + 14 * this.go))); r.root.x += dx * kk; r.root.z += dz * kk; }
      this.hand('L', dt); this.hand('R', dt);
      // THE WALK (gait.js), then THE BACK: the hips go wherever they've to be for the neck to be where it is, dropping and going back as you duck, with the back leaning over them
      c.t += dt; for (const f of G.feet) if (f.stance && G.leg) { const y = this.floor(f.px, f.pz) + FLOOR.up + G.leg[0].ank.y - f.py; f.py += Math.abs(y) < 1e-3 ? y : y * ease(dt, 0.05); }      // (a foot that's down is down on the floor)
      G.update(dt, true, 1); const bob = this.bounce += (r.bob - this.bounce) * (this.fresh ? 1 : ease(dt, 0.1));      // (each foot coming down is a little jolt: your own head says whether there was one)
      _q.copy(r.yawQ).invert(); _n.set(N.x - r.root.x, N.y - FLOOR.up - r.rootFloor(), N.z - r.root.z).applyQuaternion(_q);
      const Tl = hd.a.y - pl.a.y, drop = Math.max(0, hd.a.y + bob - _n.y), fz = _n.z - hd.a.z, fx = _n.x - hd.a.x, low = 0.24 * (pl.a.y / 0.9);
      let lean = clamp(drop * 0.85, 0, 0.62) + clamp(fz / Tl, -0.12, 0.5) * 0.75; const most = _n.y - low; if (most < Tl * Math.cos(lean)) lean = Math.max(lean, Math.acos(clamp(most / Tl, 0.2, 1))); const over = clamp(-fx / Tl, -0.4, 0.4) * 0.75;
      const twist = (this.xr || K ? clamp(wrap(face - r.yaw), -1, 1) * (0.35 + 0.1 * K) : 0) + (W && !K ? W.twist : 0), air = this.air = W && !K ? W.k : 0; if (W && !K) lean += W.lean * (1 - air);
      r.pose.pelvis.premultiply(_q.setFromAxisAngle(X, lean * 0.5)); r.pose.chest.premultiply(_q.setFromAxisAngle(Y, twist)).premultiply(_q.setFromAxisAngle(Z, over)).premultiply(_q.setFromAxisAngle(X, lean));
      const hips = K ? this.sit(K, twist, over, dt) : 0; if (!K || this.fresh) this.back.on = false;
      // (off the ground with a suit on: his back lies along the way he's going, leaning into a turn, from his neck, which stays where yours is. His legs are after the walk's had its say: trail)
      if (air > 0) { _q2.setFromAxisAngle(Z, W.roll).multiply(_q.setFromAxisAngle(X, W.lean * 1.04 + 0.05)); r.pose.pelvis.slerp(_q2, air); _q2.setFromAxisAngle(Z, W.roll * 0.9).multiply(_q.setFromAxisAngle(Y, twist)).multiply(_q.setFromAxisAngle(X, W.lean * 0.84)); r.pose.chest.slerp(_q2, air); }
      _a.subVectors(ch.a, pl.a).applyQuaternion(r.pose.pelvis); _b.subVectors(hd.a, ch.a).applyQuaternion(r.pose.chest); _c.copy(_n).sub(_a).sub(_b).sub(pl.a);
      const lo = low - pl.a.y; r.bob = this.bob = clamp(_c.y, lo + (hips - 0.06 - lo) * K, Math.max(bob, 0) + 0.1); if (air > 0) r.bob = this.bob += (_c.y - this.bob) * air; if (K) this.knees(K, hips - r.bob); r.swayX = this.sway = _c.x; r.shiftZ = _c.z;
      // your head, turned and tipped as it is
      r.pose.head.copy(_q.copy(r.yawQ).invert()).multiply(this.look);
      for (const h of [this.arm.L, this.arm.R]) { const g = h.k === 'L' ? 1 : -1, T = h.T; if (h.w <= 0) continue;
        // (elbows: down, and out a bit. More out the higher the hand)
        const hi = clamp((T.at.y - (N.y - 0.25)) / 0.5, 0, 1); T.pole.set(g * (0.42 + 0.5 * hi), -1, -0.35 + 0.1 * hi).applyQuaternion(r.yawQ); if (h.on) fingersTo(r, h.k, h.F, dt, 45); }
      { const B = r.rig && r.rig.lids; this.bk = (this.bk ?? 3) - dt; if (this.bk < 0) this.bk = 2.5 + Math.random() * 3.5; if (B) B.set(this.bk < 0.16 ? Math.sin(Math.PI * this.bk / 0.16) : 0); }      // (a blink now and then)
      r.animate(dt); r.sync(); if (r.paint) r.paint.uFloor.value = -1e4;
    } finally { FLOOR.at = floorWas; Gait.eye = eyeWas; }
    this.fresh = false;
    this.hold.matrix.compose(_a.set(0, this.up, 0), _q.identity(), _b.setScalar(s)); this.hold.matrixWorldNeedsUpdate = true; this.hold.updateMatrixWorld(true);
    // what's in your hand goes with the hand: an arm that can't quite reach where yours has, or one that's held lower than you see it
    for (const h of [this.arm.L, this.arm.R]) { if (!h.on || !r.handAxes || !r.handAxes[h.name]) { h.moved.set(0, 0, 0); continue; } const ax = r.handAxes[h.name], i = r.list.indexOf(P[h.name]), fk = r._fk[i], hp = r.handPose[h.name];
      _a.subVectors(ax.knuckle, ax.wrist).applyQuaternion(hp.q).add(ax.wrist).sub(P[h.name].def.center).applyQuaternion(fk.q).add(fk.p).multiplyScalar(s); _a.y += this.up; h.moved.subVectors(_a, h.raw); }
  }

  // OFF THE GROUND, in a suit: his legs behind him, one a bit more bent than the other, swinging out as he turns, toes pointed; and an arm that isn't doing anything trailing with them. (hero/flow.js: sprung, so never held)
  trail(k) {
    const r = this.rag, W = this.W, P = r.pose, F = r.footPose, put = (n, x, y, z, w) => { _q.copy(P[n]); r.aim(n, x, y, z); _q2.copy(P[n]); P[n].copy(_q).slerp(_q2, w); };
    for (const g of [1, -1]) {
      const s = g > 0 ? 'L' : 'R', b = Math.max(0, W.knee + g * W.gap * 0.5), t = W.legs - b * 0.5 + g * W.gap * 0.3, u = t + b * 1.15, x = Math.sin(W.side) + g * 0.055, y = Math.cos(W.side); put('uLeg' + s, x, -Math.cos(t) * y, -Math.sin(t) * y, k); put('lLeg' + s, x * 1.15 - g * 0.03, -Math.cos(u) * y, -Math.sin(u) * y, k);
      if (F && F['lLeg' + s]) F['lLeg' + s].q.slerp(_q.setFromAxisAngle(X, 0.62), k);
      const w = k * (1 - this.arm[s].w); if (w > 0.01) { const a = W.legs * 0.9 - 0.12 + 0.1 * g * W.gap, e = a - 0.4; put('uArm' + s, g * 0.36 + W.side * 0.6, -Math.cos(a), -Math.sin(a), w); put('lArm' + s, g * 0.22 + W.side * 0.7, -Math.cos(e), -Math.sin(e), w); } } }

  // SAT DOWN: how far they are into (or out of) the seat, and which one, as it is to somebody their size
  seat(s) {
    const p = this.g.player, A = p.seatAnim, k = A ? clamp(A.t / A.dur, 0, 1) : 1, e = k * k * (3 - 2 * k), q = p.seat; let K = q ? e : A && A.up ? 1 - e : 0; if ((p.scale || 1) !== 1) K = 0;
    if (q && (this.on !== q || this.size !== s)) { this.on = q; this.size = s; const I = seatInfo(this.g.room, q.x, q.z, q.yaw), n = (v) => (v || 0) / s; this.at = { x: q.x, z: q.z, yaw: q.yaw, info: { h: n(I.h), table: n(I.table), desk: n(I.desk), lift: n(I.lift), front: n(I.front), edge: n(I.edge), lip: n(I.lip), rung: I.rung ? I.rung.map(n) : null, seat: I.seat } }; }
    if (!this.at || this.fresh && !q) K = 0; this.c.seated = K > 0; return this.sat = K; }
  // the pose of it (seating.js, the same as the family's): thighs along the seat, shins down to the floor, their other hand in their lap or on the table; and the back between there and wherever your
  // head is: straight up if it's high enough, or else sat back in it, and then slumped. Back: how high the hips are for that seat
  sit(K, twist, over, dt) {
    const r = this.rag, P = r.parts, c = this.c, Q = r.pose, pl = P.pelvis.def, ch = P.chest.def, hd = P.head.def, info = this.at.info; SITS.forEach((n, i) => WAS[i].copy(Q[n])); const L = sitLegs(c, info, 0); seatArms(c, info, L.bob + P.uLegL.def.a.y + 0.02);
    const ay = ch.a.y - pl.a.y, az = ch.a.z - pl.a.z, by = hd.a.y - ch.a.y, bz = hd.a.z - ch.a.z, la = Math.hypot(ay, az), lb = Math.hypot(by, bz), fa = Math.atan2(az, ay), fb = Math.atan2(bz, by), oy = P.uLegL.def.a.y - pl.a.y, oz = P.uLegL.def.a.z - pl.a.z; let p = 0, q = 0, bob = L.bob;
    for (let i = 0; i < 4; i++) { const co = Math.cos(p), si = Math.sin(p); bob = L.bob + oy - (oy * co - oz * si); const y = _n.y - pl.a.y - bob; let z = _n.z - pl.a.z - L.back - oz + (oy * si + oz * co); const short = la + lb - Math.hypot(y, z); if (short > 0) z -= Math.min(0.1, short * 1.5);
      const d = clamp(Math.hypot(y, z), Math.abs(la - lb) + 0.02, la + lb - 1e-4), t = Math.atan2(z, y); p = clamp(t - Math.acos(clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1)) - fa, -0.6, 0.7); q = clamp(t + Math.acos(clamp((lb * lb + d * d - la * la) / (2 * lb * d), -1, 1)) - fb, -0.5, 0.75); if (p <= -0.6) q = clamp(Math.acos(clamp((y - la * Math.cos(fa + p)) / lb, -1, 1)) - fb, -0.5, 0.15); }
    { const B = this.back, k = B.on ? ease(dt, 0.1) : 1; p = B.p += (p - B.p) * k; q = B.q += (q - B.q) * k; B.on = true; bob = L.bob + oy - (oy * Math.cos(p) - oz * Math.sin(p)); }
    Q.pelvis.setFromAxisAngle(X, p); Q.chest.setFromAxisAngle(X, q).premultiply(_q.setFromAxisAngle(Z, over)).premultiply(_q.setFromAxisAngle(Y, twist));
    if (K < 1) SITS.forEach((n, i) => { _q.copy(Q[n]); Q[n].copy(WAS[i]).slerp(_q, K); }); this.slump = [p, q, _n.y - pl.a.y - bob, la + lb]; return bob; }

  // (sunk down into it further than anybody sits: the knees stay where they are, and so do the feet)
  knees(K, by) { const r = this.rag, W = this.c._sit, L = r.parts.uLegL.def, y = clamp(-Math.sin(W.a) + by / L.a.distanceTo(L.b), -0.7, 0.45), z = Math.sqrt(1 - y * y); for (const n of ['uLegL', 'uLegR']) { _q2.copy(r.pose[n]); r.aim(n, n === 'uLegL' ? 0.07 : -0.07, y, z); if (K < 1) { _q.copy(r.pose[n]); r.pose[n].copy(_q2).slerp(_q, K); } } }

  // a suit on (Jimmy's): the whole of it, over the whole of him, and off again. hero/suit.js
  suit() { const H = this.g.hero, S = H && H.on && H.suit && H.suit.S ? H.suit : null, id = S ? S.id : null; if (this.wearing === id && (!S || this.rag.suited)) return; if (this.by) { try { this.by.undress(this.rag); } catch (e) {} this.by = null; } if (S) { S.dress(this.rag); this.by = S; } this.wearing = id; }

  dispose() { this.dead = true; if (this.by) try { this.by.undress(this.rag); } catch (e) {} const r = this.rag, q = r.qlod; r.dispose(); if (q) for (const g of [q.base, q.sub, ...(q.dec ? q.dec.values() : [])]) if (g) { g.userData.keep = false; g.dispose(); } if (r.mesh) r.mesh.material.dispose(); this.hold.clear(); }
}
