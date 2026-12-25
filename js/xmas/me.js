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

const v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion();
const _a = v3(), _b = v3(), _c = v3(), _d = v3(), _n = v3(), _q = q4(), _q2 = q4(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), ABOUT = new THREE.Quaternion().setFromAxisAngle(Y, Math.PI);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (dt, t) => 1 - Math.exp(-dt / t);
// (its bones never bump into anything: there's no world for them to be in)
const NOWHERE = { STEP: 1 / 60, world: { addBody() {}, removeBody() {}, addConstraint() {}, removeConstraint() {}, addEventListener() {}, removeEventListener() {} } };
const TIPS = { mid: 'middle-finger-phalanx-proximal', index: 'index-finger-phalanx-proximal', pinky: 'pinky-finger-phalanx-proximal' };

const at = (b, o) => { b.updateWorldMatrix(true, false); return o.setFromMatrixPosition(b.matrixWorld); };
const bent = (B, n) => { at(B[n + '-finger-phalanx-proximal'], _a); at(B[n + '-finger-phalanx-intermediate'], _b); at(B[n + '-finger-tip'], _c); _c.sub(_b); _b.sub(_a); return clamp(_b.angleTo(_c) / 2.2 + 0.05, 0, 1); };      // (how far a finger of your own is closed)

export class Me {
  constructor(g, id) {
    const def = this.def = SQUAD[id]; this.g = g; this.id = id; this.hold = new THREE.Group(); this.hold.name = 'you'; this.hold.matrixAutoUpdate = false;
    const rag = this.rag = new Ragdoll(this.hold, NOWHERE, def.modelBody);
    // (just enough of a person for the walk to know how they go: no lurches and no fidgets of its own, or it wouldn't be you)
    this.c = { rag, t: 0, cfg: { body: def.modelBody }, walk: def.walk ? Object.assign({}, WALK, def.walk) : null, steady: def.steady || 0, lanky: def.lanky || 0, quick: def.quick || 0, heels: def.heels || 0, dress: def.dress || 0, wobble: 0, motion: null };
    this.gait = new Gait(this.c); this.ready = false; this.s = 1; this.stand = 0; this.fresh = true; this.up = 0; this.bob = 0;
    this.eye = v3(); this.look = q4(); this.neck = v3(); this.eyeB = null; this.drawnAt = v3(); rag.drawnAt = this.drawnAt;
    this.arm = { L: this.side('L'), R: this.side('R') }; this.real = null; this.floor = (x, z) => (this.real ? this.real(x * this.s, z * this.s) / this.s : 0);
    rag.armLate = () => { if (rag.bob < this.bob) rag.bob = this.bob;      // (a long stride drops the hips for the legs to reach (gait.js), and your head would've gone with them: it stays where it is, and a foot's a touch off the floor instead)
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
    const f = this.g.room.floorAt ? this.g.room.floorAt(E.x, E.z) || 0 : 0, own = p.rig.position.y - (cams && p.comfort ? p.comfort.lift * p.scale : 0) + (cams ? 0 : p.jumpY || 0); this.f0 = f; this.up = own - f > 0.06 ? own - f : 0;
    this.high = (E.y - f - this.up) / (p.scale || 1);
  }
  // how tall you stand, so the eyes in the mirror are level with yours: the highest your head's been (easing off over a couple of minutes, for the next person to put it on)
  watch(dt) { this.head(); if (!this.xr) { this.stand = this.g.player.eyeH || 1.57; return; } const h = clamp(this.high, 0.9, 2.15); if (!this.stand || h > this.stand) this.stand = this.stand ? this.stand + (h - this.stand) * Math.min(1, dt * 6) : h; else this.stand += (h - this.stand) * dt / 150; }

  reset() { this.fresh = true; }

  // which hand's doing what: where its knuckles are, which way it points and how far each finger's closed; or nothing, and the arm hangs and swings
  hand(k, dt) {
    const p = this.g.player, A = this.arm[k], T = A.T, side = k === 'L' ? 'left' : 'right', F = A.F; let bones = null, curl = null, low = 0;
    if (this.xr) { const h = p.handByHandedness(side); if (h && h.tracked) { if (h.isHand) { const j = h.hand.joints; if (j && j.wrist && j[TIPS.mid]) bones = j; } else { const c = p.ctrlHands[side]; if (c && c.ready && c.root.parent) { bones = c.bones; curl = c.curl; } } } A.h = h; }
    else { const L = k === 'L', c = L ? p.flatHandL : p.flatHandModel, f = p.flatHolder, two = !!p.twoHands, eat = p.flatEatT >= 0, H = this.g.hero, air = H && H.on && this.up > 0.3;
      if (c && c.ready && (two || air || (!L && ((f && f.held) || eat || p.swingT != null || p.reachT != null || p.gripWorld || p.flatShape || p.extraPose)))) { bones = c.bones; curl = c.curl; low = two || air || p.gripWorld || p.reachT != null || p.swingT != null ? 0 : 1; }
      A.low = (A.low || 0) + ((low && !eat ? 1 : 0) - (A.low || 0)) * ease(dt, 0.09); A.h = L ? null : f; }
    const on = !!bones; A.w += ((on ? 1 : 0) - A.w) * (this.fresh ? 1 : ease(dt, this.xr ? 0.05 : 0.11)); if (A.w < 0.002) A.w = 0; T.w = A.w > 0.995 ? 1 : A.w; A.on = on;
    if (!on) return;
    at(bones[TIPS.mid], A.raw); at(bones.wrist, _a); at(bones[TIPS.index], _b); at(bones[TIPS.pinky], _c); T.along.subVectors(A.raw, _a).normalize(); T.thumb.subVectors(_b, _c).normalize();
    T.at.copy(A.raw); if (!this.xr && A.low > 0.001) { const w = A.low * (p.scale || 1); T.at.y -= 0.17 * w; }      // (on a screen it's held up where you can see it: nearer where anyone would hold it)
    T.at.y -= this.up; T.at.divideScalar(this.s);
    if (curl) { F.index = curl.index; F.mid = curl.middle; F.ring = curl.ring; F.pinky = curl.pinky; F.thumb = curl.thumb; F.curl = curl.ring; }
    else { F.index = bent(bones, 'index'); F.mid = bent(bones, 'middle'); F.ring = bent(bones, 'ring'); F.pinky = bent(bones, 'pinky'); F.curl = F.ring; F.thumb = 0.3 * F.index + 0.2; }
  }

  update(dt) {
    const r = this.rag, c = this.c, p = this.g.player, G = this.gait, k = p.scale || 1, P = r.parts, eyeWas = Gait.eye, floorWas = FLOOR.at; if (!r.bones) return;
    this.suit(); this.head(); if (!this.stand) this.watch(dt);
    const eB = this.eyeB, s = k * clamp(this.stand / (eB.y + 0.005), 0.55, 1.32); if (Math.abs(s - this.s) > 0.12 * this.s) this.fresh = true; this.s = s;
    const E = _d.copy(this.eye); E.y -= this.up; E.divideScalar(s); this.look.multiply(ABOUT);
    this.real = this.g.room.floorAt || null; FLOOR.at = this.floor; Gait.eye = null;
    try {
      // WHICH WAY YOU FACE: your body comes round after your head (in the headset you can look over your shoulder; on a screen it's all one)
      _a.copy(X).applyQuaternion(this.look); const face = Math.atan2(-_a.z, _a.x), off = wrap(face - r.yaw);
      const hd = P.head.def, pl = P.pelvis.def, ch = P.chest.def, N = this.neck.copy(hd.a).sub(eB).applyQuaternion(this.look).add(E);      // (the bottom of your neck: from your eyes, down through your head as it's tipped)
      if (this.fresh) r.yaw = face;
      else if (!this.xr) r.yaw += off * ease(dt, 0.1);
      else { const v = Math.hypot(G.vx, G.vz) * s; this.turn = Math.abs(off) > 0.6 || (this.turn && Math.abs(off) > 0.12) || v > 0.35; r.yaw += off * ease(dt, this.turn ? 0.2 : 1.6); }
      r.yawQ.setFromAxisAngle(Y, r.yaw);
      // WHERE YOU'RE STOOD: under your neck, but a lean isn't a step
      _a.set(hd.a.x, 0, hd.a.z).applyQuaternion(r.yawQ); const tx = N.x - _a.x, tz = N.z - _a.z;
      if (this.fresh) { r.placeAt(tx, tz, r.yaw); G.reset = G.hard = true; G.lastT = null; for (const h of [this.arm.L, this.arm.R]) h.T.near = false; r._dt = 0; }
      else { const dx = tx - r.root.x, dz = tz - r.root.z, d = Math.hypot(dx, dz), slack = this.xr ? 0.13 : 0.02, v = Math.hypot(G.vx, G.vz); const m = d > slack ? 1 - slack / d : 0, kk = Math.max(m, ease(dt, v > 0.25 || !this.xr ? 0.08 : 0.9)); r.root.x += dx * kk; r.root.z += dz * kk; }
      this.hand('L', dt); this.hand('R', dt);
      // THE WALK (gait.js), then THE BACK: the hips go wherever they've to be for the neck to be where it is, dropping and going back as you duck, with the back leaning over them
      c.t += dt; r.shiftZ = 0; G.update(dt, true, 1); const bob = r.bob;
      _q.copy(r.yawQ).invert(); _n.set(N.x - r.root.x, N.y - FLOOR.up - r.rootFloor(), N.z - r.root.z).applyQuaternion(_q);
      const Tl = hd.a.y - pl.a.y, drop = Math.max(0, hd.a.y + bob - _n.y), fz = _n.z - hd.a.z, fx = _n.x - hd.a.x, low = 0.24 * (pl.a.y / 0.9);
      let lean = clamp(drop * 0.85, 0, 0.62) + clamp(fz / Tl, -0.12, 0.5) * 0.75; const most = _n.y - low; if (most < Tl * Math.cos(lean)) lean = Math.max(lean, Math.acos(clamp(most / Tl, 0.2, 1))); const over = clamp(-fx / Tl, -0.4, 0.4) * 0.75;
      const twist = this.xr ? clamp(wrap(face - r.yaw), -1, 1) * 0.35 : 0;
      r.pose.pelvis.premultiply(_q.setFromAxisAngle(X, lean * 0.5)); r.pose.chest.premultiply(_q.setFromAxisAngle(Y, twist)).premultiply(_q.setFromAxisAngle(Z, over)).premultiply(_q.setFromAxisAngle(X, lean));
      _a.subVectors(ch.a, pl.a).applyQuaternion(r.pose.pelvis); _b.subVectors(hd.a, ch.a).applyQuaternion(r.pose.chest); _c.copy(_n).sub(_a).sub(_b).sub(pl.a);
      r.bob = this.bob = clamp(_c.y, low - pl.a.y, Math.max(bob, 0) + 0.03); r.swayX = _c.x; r.shiftZ = _c.z;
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

  // a suit on (Jimmy's): the whole of it, over the whole of him, and off again. hero/suit.js
  suit() { const H = this.g.hero, S = H && H.on && H.suit && H.suit.S ? H.suit : null, id = S ? S.id : null; if (this.wearing === id && (!S || this.rag.suited)) return; if (this.by) { try { this.by.undress(this.rag); } catch (e) {} this.by = null; } if (S) { S.dress(this.rag); this.by = S; } this.wearing = id; }

  dispose() { this.dead = true; if (this.by) try { this.by.undress(this.rag); } catch (e) {} const r = this.rag, q = r.qlod; r.dispose(); if (q) for (const g of [q.base, q.sub, ...(q.dec ? q.dec.values() : [])]) if (g) { g.userData.keep = false; g.dispose(); } if (r.mesh) r.mesh.material.dispose(); this.hold.clear(); }
}
