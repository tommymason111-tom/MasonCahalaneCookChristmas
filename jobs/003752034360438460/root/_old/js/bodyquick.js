// PEOPLE'S BODIES AND YOUR HANDS, EVERY PICTURE, AGAIN (ragdoll.js, hands.js: what each does is told there): the very same sums, leaving next to nothing behind for the browser to clear away, put in place of theirs.
// (On its own, and those two as they were: everybody's ready-made shape and picture (assets/ready) goes by them, and one letter different has the lot made again on the headset)
import * as THREE from 'three'; import { Ragdoll, FLOOR, THUMB_ROLL } from './ragdoll.js'; import { ControllerHand, FINGERS, BENDS } from './hands.js'; import { stand, shift, about, bend, shrink, apart, TURN } from './bonesums.js';
const Y_AXIS = new THREE.Vector3(0, 1, 0), _hw = new THREE.Matrix4(), _hm = new THREE.Matrix4(), _hm2 = new THREE.Matrix4(), _hm3 = new THREE.Matrix4(), _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _hs = new THREE.Vector3(), _pmR = new THREE.Matrix4(), _pmT = new THREE.Matrix4(), _v = new THREE.Vector3();
function onto(b, bone) { const p = b.position, q = b.quaternion, P = bone.position, R = bone.quaternion, S = bone.scale; P.x = p.x; P.y = p.y; P.z = p.z; R._x = q.x; R._y = q.y; R._z = q.z; R._w = q.w; R._onChangeCallback(); S.x = S.y = S.z = 1; }
function finger(eb, ax, hp) {
    // (each finger on a re-cut hand bends about its own line at its own joints (handAxes.f), and takes hp.index / .ring / .pinky
    //  when they're set, else the curl; the thumb takes hp.thumb, else most of the curl, up to a little over half closed)
    const F = ax.f && (eb.kind === 'middle' ? ax.f.middle : eb.kind === 'fingers' ? ax.f[eb.finger || 'index'] : null), sg0 = eb.seg || 0;
    if (eb.kind === 'thumb' && ax.thumb) { const T = ax.thumb, c = hp.thumb != null ? hp.thumb : Math.min(0.6, 0.75 * (hp.curl || 0));
      if (hp.opp && T.opp) { TURN[0] = hp.opp; bend(_hm, T.c, T.opp); }      // (OPPOSITION: the whole thumb swung across in front of the palm, towards the fingers, about the base of the thumb)
      if (hp.swing && T.sw) { TURN[0] = hp.swing; bend(_hm, T.c, T.sw); TURN[0] = hp.swing * THUMB_ROLL; bend(_hm, T.c, T.roll); }      // (and across the palm towards the fingertips, rolling its pad round to face them)
      if (c) { TURN[0] = c * 0.5; bend(_hm, T.c, T.bend); if (sg0 >= 1) { TURN[0] = c * 0.6; bend(_hm, T.k, T.bend); } if (sg0 >= 2) { TURN[0] = c * 0.8; bend(_hm, T.j, T.bend); } } }
    const curl = eb.kind === 'fingers' ? (F && hp[eb.finger] != null ? hp[eb.finger] : hp.curl) : eb.kind === 'middle' ? hp.mid : 0;
    if (curl && F) { const a = curl * 1.55;
      TURN[0] = a * 0.55; bend(_hm, F.k, F.bend);
      if (sg0 >= 1) { TURN[0] = a * 0.7; bend(_hm, F.j2, F.bend); }
      if (sg0 >= 2) { TURN[0] = a * 0.5; bend(_hm, F.j3, F.bend); } }
    // (the knuckle takes about half the curl, each further joint a bit more, so a closing hand wraps round, not folds flat)
    else if (curl) { const sg = eb.seg || 0, a = curl * 1.55 * ax.curlSign;
      TURN[0] = sg ? a * 0.55 : a * (ax.joint2 ? 0.55 : 1); bend(_hm, ax.knuckle, ax.width);
      if (sg >= 1) { TURN[0] = a * 0.7; bend(_hm, ax.joint2, ax.width); }
      if (sg >= 2) { TURN[0] = a * 0.5; bend(_hm, ax.joint3, ax.width); } }
}
class Body {
  // Forward kinematics: world transform of every part for the current pose,
  // root (feet) position and yaw.
  computeFK(out) {
    this.yawQ.setFromAxisAngle(Y_AXIS, this.yaw);
    // (three.js's own sums, in the same order, on plain numbers: nothing's made. up: which one each hangs from)
    const Y = this.yawQ, yx = Y._x, yy = Y._y, yz = Y._z, yw = Y._w, D = this.defs, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); let bx = this.root.x, by = FLOOR.up + this.bob + this.rootFloor(), bz = this.root.z;
    if (this.shiftZ) { bx += sy * this.shiftZ; bz += cy * this.shiftZ; }
    if (this.swayX) { bx += cy * this.swayX; bz -= sy * this.swayX; }      // (the hips over the foot that's down: gait.js)
    let up = this._up; if (!up || this._upOf !== D) { this._upOf = D; up = this._up = D.map(d => d.parent ? D.indexOf(this.parts[d.parent].def) : -1); }
    for (let i = 0; i < D.length; i++) {     // parents always come first in defs
      const d = D[i], o = out[i], p = this.pose[d.name], px = p._x, py = p._y, pz = p._z, pw = p._w, A = d.a, C = d.center, q = o.q, k = up[i];
      const x = yx * pw + yw * px + yy * pz - yz * py, y = yy * pw + yw * py + yz * px - yx * pz, z = yz * pw + yw * pz + yx * py - yy * px, w = yw * pw - yx * px - yy * py - yz * pz; q._x = x; q._y = y; q._z = z; q._w = w; q._onChangeCallback();
      let vx = A.x, vy = A.y, vz = A.z, ex, ey, ez, hx = yx, hy = yy, hz = yz, hw = yw; if (k < 0) { ex = bx; ey = by; ez = bz; } else { const pc = D[k].center, H = out[k].q, e = out[k].p; vx -= pc.x; vy -= pc.y; vz -= pc.z; hx = H._x; hy = H._y; hz = H._z; hw = H._w; ex = e.x; ey = e.y; ez = e.z; }
      let tx = 2 * (hy * vz - hz * vy), ty = 2 * (hz * vx - hx * vz), tz = 2 * (hx * vy - hy * vx); ex = vx + hw * tx + hy * tz - hz * ty + ex; ey = vy + hw * ty + hz * tx - hx * tz + ey; ez = vz + hw * tz + hx * ty - hy * tx + ez;
      vx = C.x - A.x; vy = C.y - A.y; vz = C.z - A.z; tx = 2 * (y * vz - z * vy); ty = 2 * (z * vx - x * vz); tz = 2 * (x * vy - y * vx); const O = o.p; O.x = vx + w * tx + y * tz - z * ty + ex; O.y = vy + w * ty + z * tx - x * tz + ey; O.z = vz + w * tz + x * ty - y * tx + ez;
    }
    return out;
  }
  // Drive the bodies from the animation (anim / blend modes). Call once per frame.
  animate(dt) {
    this._dt = dt;
    if (this.mode === 'ragdoll') { this.frameNo = (this.frameNo || 0) + 1; return; }
    if (this.constrain) this.constrain(this.root);
    this.easeFloor(dt);
    // the legs again from where the body really is now it's moved this frame (gait.js: planted feet stay planted)
    if (this.legIK) this.legIK.late();
    this.frameNo = (this.frameNo || 0) + 1;
    if (this.armLate) this.armLate(dt);      // (a hand that has to meet something: the arm worked out from exactly where the shoulder's ended up. js/xmas/handto.js)
    const fk = this.computeFK(this._fk);
    let k = 1;
    if (this.mode === 'blend') {
      this.blendT += dt;
      const t = Math.min(1, this.blendT / this.blendDur);
      k = t * t * (3 - 2 * t);
    }
    const last = this._lastP || (this._lastP = this.list.map(() => null)); this.fkReady = true;
    for (let i = 0; i < this.list.length; i++) {
      const b = this.list[i].body;
      let P = fk[i].p, Q = fk[i].q;
      if (k < 1) { P = _v.copy(this._from[i].p).lerp(fk[i].p, k); Q = _q.copy(this._from[i].q).slerp(fk[i].q, k); }
      // (blending out of a heap on the floor: a limb turning about its middle swings its end through the floor, so each part is
      // kept on top of it)
      if (k < 1) { const up = -this.overFloor(i, P, Q); if (up > 0) P.y += up; }      // (its shape, its skin, its foot)
      // its speed is how far the ANIMATION moved it since last frame, never measured from where the body is now: the physics
      // step carries a moving body on past its spot, and measuring from there fed back on itself (an arm overshooting further
      // each frame, then swinging metres either side of the body; worst at a headset's 72/90 frames a second)
      const had = last[i], L = had || (last[i] = P.clone()), v = b.velocity, u = b.angularVelocity, x = P.x, y = P.y, z = P.z, dx = L.x - x, dy = L.y - y, dz = L.z - z;
      if (dt > 0 && had && dx * dx + dy * dy + dz * dz < 1) { v.x = (x - L.x) / dt; v.y = (y - L.y) / dt; v.z = (z - L.z) / dt; } else v.x = v.y = v.z = 0;
      L.x = x; L.y = y; L.z = z; const p = b.position, q = b.quaternion; p.x = x; p.y = y; p.z = z; q.x = Q._x; q.y = Q._y; q.z = Q._z; q.w = Q._w;
      u.x = u.y = u.z = 0;
    }
    if (this.mode === 'blend' && k >= 1) this.setMode('anim');
  }
  sync() {
    if (!this.bones) return;
    // (all of this straight from one to the other: each number handed over to be set was wrapped up first, thousands a picture with everybody in)
    for (let i = 0; i < this.list.length; i++) onto(this.list[i].body, this.bones[i]);
    // getting fatter (players in multiplayer, as they go up the stages): the belly and waist swell, mostly forwards,
    // the hips and thighs thicken; 0 = as they are, 1 = the biggest
    // (plus a wobble when a heavy body lands on each step: gait.js)
    const fatNow = Math.max(0, (this.fat || 0) * (1 + (this.jiggle || 0)));
    if (this.mesh && this.mesh.morphTargetInfluences) this.mesh.morphTargetInfluences[0] = fatNow;
    if (this.uniform && this.uniform.morphTargetInfluences) this.uniform.morphTargetInfluences[0] = fatNow;     // (the belly: see addBellyMorph)
    if (this.fat > 0.001) for (const name of ['uLegL', 'uLegR']) { const part = this.parts[name]; if (!part) continue; const k = 1 + 0.22 * this.fat; this.bones[this.list.indexOf(part)].scale.set(k, 1, k); }   // thicker thighs
    if (this.hideHead) { const hb = this.bones[this.list.indexOf(this.parts.head)]; hb && hb.scale.setScalar(0.001); }   // (your own body, seen from inside your head)
    // a limb that's come off (an emote): it shrinks away into the joint it hung from, leaving a stump
    if (this.partHide) for (const name in this.partHide) { if (!this.partHide[name]) continue; const part = this.parts[name], bone = part && this.bones[this.list.indexOf(part)]; if (!bone) continue;
      const b = part.body, c = part.def.center, a = part.def.a;
      _hm.compose(_hp.set(b.position.x, b.position.y, b.position.z), _hq.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w), _hs.set(1, 1, 1)).multiply(_hm2.makeTranslation(-c.x, -c.y, -c.z))
        .multiply(_hm3.makeTranslation(a.x, a.y, a.z).multiply(_pmR.makeScale(0.001, 0.001, 0.001)).multiply(_pmT.makeTranslation(-a.x, -a.y, -a.z))).multiply(_hm2.makeTranslation(c.x, c.y, c.z));
      _hm.decompose(bone.position, bone.quaternion, bone.scale); }
    // the hands (and their fingers) ride on the forearms, turned at the wrist and curled at the knuckles as posed
    // (the sums are bonesums.js's. A hand's own place is worked out once and all its fingers start from that)
    const EB = this.extraBones; let was = null; if (EB) for (let j = 0; j < EB.length; j++) {
      const eb = EB[j], bone = this.bones[this.defs.length + j]; if (!bone) continue; const name = eb.name, part = this.parts[name], b = part.body, c = part.def.center, ax = this.handAxes && this.handAxes[name], hp = this.handPose && this.handPose[name];
      // a foot: turned at the ankle (gait.js keeps it flat on the floor, rolls it heel to toe); gone with its leg if that's gone
      if (eb.kind === 'dress') { stand(_hm, b.position, b.quaternion, c); this.swingDress(_hm); shift(_hm, c); apart(_hm, bone); continue; }
      if (eb.kind === 'foot') { stand(_hm, b.position, b.quaternion, c); const fa = this.footAxes[name], fp = this.footPose[name];
        if (fp && fp.q.w < 0.99999) about(_hm, fa.ankle, fp.q);
        if (this.partHide && this.partHide[name]) shrink(_hm, part.def.a);
        shift(_hm, c); apart(_hm, bone); continue; }
      if (was !== name) { was = name; stand(_hw, b.position, b.quaternion, c); if (ax && hp && hp.q.w < 0.99999) about(_hw, ax.wrist, hp.q); } _hm.copy(_hw);
      if (ax && hp) {
        finger(eb, ax, hp);
      }
      // a hand that's hidden (a gesture hand stands in for it) shrinks away into the wrist, not the middle of the arm
      if (this.handHide[name]) shrink(_hm, ax ? ax.wrist : part.def.b);
      shift(_hm, c); apart(_hm, bone);
    }
    if (this.rig && this.bones[this.bones.length - 1] === this.rig.bones[this.rig.bones.length - 1]) this.rig.update(Math.min(0.1, this._dt || 1 / 60));
    this.applyScale(); this.floorDrawn();
    this.cullBounds();
  }
  // the floor they're drawn on: the lowest there is under any of them (half over the edge of a step, a leg hanging down it isn't
  // flattened on the top one), just over it. None for the pictures (no house round them) or somebody drawn bigger
  floorDrawn() {
    if (!this.paint) return; const F = FLOOR.at; let f = Infinity; if (F && this.group.scale.y === 1) for (let i = 0; i < this.list.length; i++) { const p = this.list[i].body.position, y = F(p.x, p.z); if (y < f) f = y; }
    this.paint.uFloor.value = f < 1e3 ? f + 0.002 : -1e4;
  }
  // only drawn while it's in view: each frame, a ball round where the body really is (from its parts, with room for the
  // flesh, the belly and the hands), so the graphics chip can skip a character behind you or out of the way. Characters
  // used to be drawn wherever they were (an animated body's own bounds don't move with it): with twelve players, every
  // phone drew all eleven others every frame, looking at them or not. Nothing in view looks any different
  cullBounds() {
    if (!this.mesh || !this.list.length) return;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < this.list.length; i++) { const q = this.list[i].body.position, x = q.x, y = q.y, z = q.z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const S = this._cs || (this._cs = new THREE.Sphere()), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, C = S.center; C.x = cx; C.y = cy; C.z = cz;
    let r = 0; for (let i = 0; i < this.list.length; i++) { const q = this.list[i].body.position, dx = cx - q.x, dy = cy - q.y, dz = cz - q.z; r = Math.max(r, Math.sqrt(dx * dx + dy * dy + dz * dz)); }
    S.radius = r + 0.5 * (this.height / 1.68) * (1 + Math.max(0, this.fat || 0));
    if (!Number.isFinite(S.radius) || !Number.isFinite(S.center.x)) { S.center.set(0, 0, 0); S.radius = 1e6; }      // (never hidden by a bad number)
    // (and the box they fit in, hands, hair, clothes and all, stood on the floor: what's wholly behind a wall isn't drawn in a headset: occlude.js)
    { const B = S.box || (S.box = new THREE.Box3()), m = 0.42 * (this.height / 1.68) * (1 + Math.max(0, this.fat || 0)), fl = FLOOR.at ? FLOOR.at(S.center.x, S.center.z) || 0 : 0; const a = B.min, b = B.max; a.x = x0 - m; a.y = y0 - m; a.z = z0 - m; b.x = x1 + m; b.y = y1 + m; b.z = z1 + m; if (B.min.y < fl && y0 > fl - 0.1) B.min.y = fl + 0.001; if (S.radius > 1e5) B.makeEmpty(); }
    if (!this._skin || this._skinN !== this.group.children.length) { this._skinN = this.group.children.length; this._skin = []; this.group.traverse(o => { if (o.isSkinnedMesh) this._skin.push(o); }); }
    for (const m of this._skin) { m.boundingSphere = S; m.frustumCulled = true; }
  }
}
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _ax = new THREE.Vector3(), P = Array.from({ length: 5 }, () => new THREE.Vector3()), Q = Array.from({ length: 5 }, () => new THREE.Quaternion());
class Hand {
  // Simple forward kinematics: bend each finger at its knuckles.
  update() {
    if (!this.bones) return;
    // (the same few places and turns every time, P and Q: twenty joints copied afresh for each hand, twice a picture, was a lot for a browser to clear away)
    let L = this._lines; if (!L || this._linesOf !== this.bones) { this._linesOf = this.bones; L = this._lines = Object.keys(FINGERS).map(f => ({ f, bones: FINGERS[f].map(n => this.bones[n]), rest: FINGERS[f].map(n => this.rest[n]), bends: BENDS[f] })); }
    for (let a = 0; a < L.length; a++) { const F = L[a], n = F.bones.length, B = F.bends;
      const c = THREE.MathUtils.clamp(this.curl[F.f], 0, 1);
      for (let k = 0; k < n; k++) { P[k].copy(F.rest[k].p); Q[k].copy(F.rest[k].q); }
      for (let b = 0; b < B.length; b++) { const j = B[b][0];
        _ax.set(1, 0, 0).applyQuaternion(Q[j]);
        _q.setFromAxisAngle(_ax, -B[b][1] * c);
        for (let k = j + 1; k < n; k++) P[k].sub(P[j]).applyQuaternion(_q).add(P[j]);
        for (let k = j; k < n; k++) Q[k].premultiply(_q);
      }
      for (let k = 0; k < n; k++) { const o = F.bones[k]; o.position.copy(P[k]); o.quaternion.copy(Q[k]); }
    }
  }
}
for (const [from, to] of [[Body, Ragdoll], [Hand, ControllerHand]]) for (const k of Object.getOwnPropertyNames(from.prototype)) if (k !== 'constructor') to.prototype[k] = from.prototype[k];
