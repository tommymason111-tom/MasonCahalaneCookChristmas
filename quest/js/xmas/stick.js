// MICHAEL'S WALKING STICK: a dark wooden cane with a crook handle and a rubber tip, in his right hand.
//
// Walking, the tip goes with his LEFT leg (the opposite leg, the way you're taught to use a stick): planted on the floor
// beside his right foot while the left foot's down, swung forward with the left leg, planted again as it lands. Stood
// still (or talking), it's planted by his right foot with his hand on the crook. Sat down, it's leant against his seat.
// Knocked over, it falls out of his hand (flies, if he does) and lies on the floor; when he's up he bends down and picks
// it up, or, if it's gone a long way, Teddy fetches it for him (teddy.js), or he walks over for it.
//
// The arm is posed with two-bone IK onto the crook before the body is drawn (arm(), from SquadMember.afterPose), and the
// stick placed from where the hand really is after (place(), from afterUpdate). Nothing is allocated per frame.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FLOOR } from '../ragdoll.js';
import { nearBlockers } from '../perf.js';
import { shoulderAt } from './handto.js';

const R = 0.04;          // the crook's radius
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4();
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
const _e2 = new THREE.Vector3(), ss = (k, a, b) => { const t = Math.min(1, Math.max(0, (k - a) / (b - a))); return t * t * (3 - 2 * t); };
const floorAt = (x, z) => (FLOOR.at ? FLOOR.at(x, z) : 0);

// the cane: origin at the top of the crook (where the palm goes), the shaft down local -Y (behind the crook, at z = -R),
// the hook curling forward (+Z). The shaft is a unit cylinder scaled to the length each frame
function makeStickMesh() {
  const g = new THREE.Group(), mat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: 0x3a3028 }), W = [0x3b2414, 0x4a2e1a, 0x2f1c0f, 0x553620], B = [0xc9a05a, 0x8a6830, 0xe6c585], K = [0x17181a, 0x232527];
  // (turned and polished: the grain runs along it in streaks a shade apart, never the same way twice round)
  const grain = (geo, along, k = 1) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(), Z = new THREE.Color(); for (let i = 0; i < p.count; i++) { const [a, l] = along(p.getX(i), p.getY(i), p.getZ(i)), t = 0.5 + 0.5 * Math.sin(a * 5 + Math.sin(l * 9 * k + a) * 1.7 + Math.sin(l * 31 * k) * 0.5); A.set(W[2]).lerp(Z.set(W[3]), t * t); c.set([A.r, A.g, A.b], i * 3); } geo.deleteAttribute('uv'); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo.index ? geo.toNonIndexed() : geo; };
  const lathe = (P, n) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n), at = (geo, x, y, z) => { geo.translate(x, y, z); return geo; };
  // the crook: a half ring in the YZ plane, from the shaft at z = -R, up over the top, down to z = +R, its end rounded off
  const crook = at(new THREE.TorusGeometry(R, 0.0115, 12, 26, Math.PI).rotateY(Math.PI / 2), 0, -R, 0), lip = at(lathe([[0, -0.021], [0.0045, -0.0205], [0.0082, -0.018], [0.0098, -0.0135], [0.0108, 0], [0.0115, 0.02]], 14), 0, -R - 0.02, R);
  // the brass collar: two beads and a plain band between, engraved lines round it
  const collar = (geo) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(); for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); A.set(r > 0.0139 ? B[2] : r < 0.0127 ? B[1] : B[0]); c.set([A.r, A.g, A.b], i * 3); } geo.deleteAttribute('uv'); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo.index ? geo.toNonIndexed() : geo; };
  const col = at(collar(lathe([[0.0112, -0.013], [0.0138, -0.0125], [0.0144, -0.0105], [0.0138, -0.0085], [0.0126, -0.008], [0.013, -0.0074], [0.013, -0.0025], [0.0125, -0.002], [0.013, -0.0015], [0.013, 0.0015], [0.0125, 0.002], [0.013, 0.0025], [0.013, 0.0074], [0.0126, 0.008], [0.0138, 0.0085], [0.0144, 0.0105], [0.0138, 0.0125], [0.0112, 0.013]], 18)), 0, -R - 0.012, -R);
  const top = new THREE.Mesh(mergeGeometries([grain(crook, (x, y, z) => [Math.atan2(x, Math.hypot(y + R, z) - R), Math.atan2(y + R, z) * R * 2.5]), grain(lip, (x, y, z) => [Math.atan2(x, z - R), y]), col], false), mat);
  const shaft = new THREE.Mesh(grain(new THREE.CylinderGeometry(0.0115, 0.0098, 1, 14, 24), (x, y, z) => [Math.atan2(x, z), y * 0.8]), mat);
  // the rubber foot: a steel washer inside its rim, ridges round it, a wider ribbed sole
  const foot = lathe([[0, -0.0205], [0.0125, -0.0205], [0.0152, -0.019], [0.0158, -0.015], [0.0148, -0.012], [0.0152, -0.010], [0.0143, -0.007], [0.0147, -0.005], [0.0139, -0.002], [0.0143, 0], [0.0135, 0.003], [0.0136, 0.017], [0.0125, 0.02], [0.0095, 0.02]], 18), fp = foot.attributes.position, fc = new Float32Array(fp.count * 3), C = new THREE.Color(); for (let i = 0; i < fp.count; i++) { C.set(K[Math.round(fp.getY(i) * 1000) % 2 ? 1 : 0]); fc.set([C.r, C.g, C.b], i * 3); } foot.deleteAttribute('uv'); foot.setAttribute('color', new THREE.BufferAttribute(fc, 3)); const tip = new THREE.Mesh(foot, mat);
  g.add(top, shaft, tip);
  g.userData = { shaft, tip };
  for (const o of g.children) { o.castShadow = true; }
  return g;
}

export class Stick {
  constructor(c) {
    this.c = c; this.mesh = makeStickMesh(); c.scene.add(this.mesh);
    this.mode = 'hand';            // hand | fall | lying | pickup | lean | teddy | parked
    this.tip = new THREE.Vector3(); this.tipSet = false;
    this.grip = new THREE.Vector3();                     // where the hand's aiming the crook (world)
    this.len = 0.82;                                     // crook top to tip: worked out from his arm once his model's in
    this.vel = new THREE.Vector3(); this.spin = new THREE.Vector3(); this.t = 0;
    this.from = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
    this.lie = new THREE.Quaternion();
    this.waitT = 0; this.sw = this.swTo = 0;      // (which hand: 0 his right .. 1 his left, and which he's after: `swap`)
    this.setLen(this.len);
  }
  dispose() { this.c.scene.remove(this.mesh); }
  get pos() { return this.mesh.position; }
  setLen(L) { const u = this.mesh.userData, s = Math.max(0.3, L - R - 0.03); u.shaft.scale.y = s; u.shaft.position.set(0, -R - 0.02 - s / 2, -R); u.tip.position.set(0, -R - 0.02 - s - 0.005, -R); this.shaftL = L; }
  holding() { const c = this.c, s = c.state; return this.mode === 'hand' && !c.down && !c.seated && c.rag.mode !== 'ragdoll' && (s === 'idle' || s === 'enter' || s === 'walk'); }

  // a point on a body part, from where the physics has it now (bind point p, in metres on the model)
  partPoint(name, p, out) { const part = this.c.rag.parts[name], b = part.body; _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); return out.copy(p).sub(part.def.center).applyQuaternion(_q).add(_e.set(b.position.x, b.position.y, b.position.z)); }

  // over into his other hand (his right one's wanted for something: birdpair.js), and back. Both hands are on it as it crosses in front of him
  swap(left) { this.swTo = left ? 1 : 0; return this.mode !== 'hand' || Math.abs(this.sw - this.swTo) < 1e-3; }

  // where the tip goes this frame (world): beside his right foot, level with his left one, lifted as the left leg swings (sg 1: the same the other way round)
  tipTarget(out, sg = -1) {
    const c = this.c, r = c.rag, kH = r.height / 1.68, yaw = r.yaw, s = Math.sin(yaw), co = Math.cos(yaw), g = c.gait;
    let fx = r.root.x, fz = r.root.z, lift = 0;
    if (g && g.feet) { const ft = g.feet[sg < 0 ? 0 : 1];      // (feet[0] is the left)
      if (ft.stance) { fx = ft.px; fz = ft.pz; } else { fx = ft.ax; fz = ft.az; lift = Math.max(0, Math.min(0.07, (ft.ay - ft.py) * 0.7)); }
      // (from the left foot across to the right of the right foot; the left foot's out at +x)
      const lx = (fx - r.root.x) * co - (fz - r.root.z) * s;       // (how far left of the middle the left foot is)
      const side = sg * 0.295 * kH - lx, fwd = 0.07 * kH;
      out.set(fx + co * side + s * fwd, 0, fz - s * side + co * fwd);
    } else out.set(fx + sg * co * 0.27 * kH + s * 0.07 * kH, 0, fz - sg * s * 0.27 * kH + co * 0.07 * kH);
    out.y = floorAt(out.x, out.z) + lift;
    return out;
  }

  // ---- before the body's drawn: the arm onto the crook (two-bone IK, in the body's own turned frame) ----
  arm(dt) {
    const c = this.c, r = c.rag;
    if (!r.mesh || !this.holding()) { this.tipSet = false; return; }
    const d = this.swTo - this.sw; if (d) this.sw = Math.abs(d) < dt / 0.85 ? this.swTo : this.sw + Math.sign(d) * dt / 0.85;
    const k = this.sw, T = this.tipTarget(_d, k < 1 ? -1 : 1);
    // (on its way across: the tip lifted and swung round in front of him, his left hand on it before his right lets go)
    if (k > 0 && k < 1) { const e = ss(k, 0.12, 0.88), a = Math.sin(Math.PI * e), kH = r.height / 1.68; T.lerp(this.tipTarget(_e2, 1), e); T.x += Math.sin(r.yaw) * 0.2 * kH * a; T.z += Math.cos(r.yaw) * 0.2 * kH * a; T.y += 0.05 * a; }
    if (!this.tipSet) { this.tip.copy(T); this.tipSet = true; } else this.tip.lerp(T, 1 - Math.exp(-dt * 30));
    if (k < 1) this.reach('R', dt, 1 - ss(k, 0.52, 0.8)); if (k > 0) this.reach('L', dt, ss(k, 0.18, 0.46));
  }
  reach(sd, dt, w) {
    if (w < 1e-3) return; const c = this.c, r = c.rag, sg = sd === 'R' ? 1 : -1, un = sd === 'R' ? 'uArmR' : 'uArmL', ln = sd === 'R' ? 'lArmR' : 'lArmL';
    const P = r.parts, ua = P[un], la = P[ln];
    const L1 = ua.def.a.distanceTo(ua.def.b);
    // (the shoulder from the pose, not from where the physics has the arm: its body's carried on past its spot by its own speed each step, so an arm
    //  swinging back read as a shoulder that had moved, the next frame it was put right, and his hand shook to and fro by inches all the time he walked)
    const S = shoulderAt(r, sd, _a); S.x += r.moveVel.x * dt; S.z += r.moveVel.z * dt;
    const E = this.partPoint(ln, la.def.a, _b), H = r.grip(ln, _c), L2 = Math.max(0.15, E.distanceTo(H));
    // (the stick's length: his hand on the crook with the elbow a little bent, the way a stick's meant to be measured)
    if (!this.measured) { this.measured = true; const sy = ua.def.a.y; this.len = THREE.MathUtils.clamp(sy - Math.sqrt(Math.max(0.01, (0.93 * (L1 + L2)) ** 2 - 0.012)) - 0.01, 0.62, 1.0); this.setLen(this.len); }
    const yaw = r.yaw, s = Math.sin(yaw), co = Math.cos(yaw);
    // the crook straight above the tip (a touch forward of the shaft: the hook's in front)
    const G = this.grip.set(this.tip.x + s * R * 0.5, this.tip.y + this.len, this.tip.z + co * R * 0.5);
    if (this.tip.y > floorAt(this.tip.x, this.tip.z) + 0.005) G.y -= (this.tip.y - floorAt(this.tip.x, this.tip.z)) * 0.6;      // (lifting it: mostly the stick swinging, not the hand)
    // (walking, the stick tips over its point as he goes past it: his hand stays near his side, ahead of the tip by the time it's behind him. Kept straight above it, his elbow
    //  was winged right out behind his back)
    { const f = (G.x - r.root.x) * s + (G.z - r.root.z) * co, go = Math.min(1, (c.gait && c.gait.moveW || 0) * 1.5), k = (0.04 * r.height / 1.68 - 0.58 * f) * go, l = this.len; G.x += s * k; G.z += co * k; G.y -= l - Math.sqrt(Math.max(0.2, l * l - k * k)); }
    // into his turned frame
    const vx = G.x - S.x, vy = G.y - S.y, vz = G.z - S.z;
    let lx = vx * co - vz * s, ly = vy, lz = vx * s + vz * co;
    let d = Math.hypot(lx, ly, lz); const dMax = (L1 + L2) * 0.995;
    if (d < 0.05) return;
    lx /= d; ly /= d; lz /= d; d = Math.min(d, dMax);
    // the elbow points back and a little out (his right is -x here)
    let px = -0.25 * sg, py = -0.1, pz = -1; const pd = px * lx + py * ly + pz * lz; px -= pd * lx; py -= pd * ly; pz -= pd * lz; const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
    const cosA = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    const ux = lx * cosA + px * sinA, uy = ly * cosA + py * sinA, uz = lz * cosA + pz * sinA;
    let wx = lx * d - ux * L1, wy = ly * d - uy * L1, wz = lz * d - uz * L1; const wl = Math.hypot(wx, wy, wz) || 1;
    if (w >= 1) { r.aim(un, ux, uy, uz); r.aim(ln, wx / wl, wy / wl, wz / wl); return; }
    _q.copy(r.pose[un]); r.aim(un, ux, uy, uz); r.pose[un].copy(_q.slerp(r.pose[un], w)); _q.copy(r.pose[ln]); r.aim(ln, wx / wl, wy / wl, wz / wl); r.pose[ln].copy(_q.slerp(r.pose[ln], w));
  }

  // the stick placed from its crook (at `g`) pointing at the tip (`t`), the hook facing `yaw`
  orient(g, t, yaw) {
    _y.subVectors(g, t); const L = _y.length(); if (L < 1e-4) return; _y.divideScalar(L);
    _z.set(Math.sin(yaw), 0, Math.cos(yaw)); _z.addScaledVector(_y, -_z.dot(_y)); if (_z.lengthSq() < 1e-6) _z.set(0, 0, 1); _z.normalize();
    _x.crossVectors(_y, _z);
    _m.makeBasis(_x, _y, _z); this.mesh.quaternion.setFromRotationMatrix(_m);
    this.mesh.position.copy(g);
    return L;
  }

  // ---- after the body's drawn: the stick where it is ----
  place(dt) {
    const c = this.c, r = c.rag, m = this.mesh, kH = r.height / 1.68;
    m.visible = !!r.mesh && !c.benched;
    if (!r.mesh) return;
    // knocked over / picked up / flung: out of his hand it goes
    if (c.down && (this.mode === 'hand' || this.mode === 'lean' || this.mode === 'pickup')) this.drop();
    switch (this.mode) {
      case 'hand': {
        if (c.seated && !c.down) { this.mode = 'lean'; break; }
        const k = this.sw, hand = r.grip(k < 1 ? 'lArmR' : 'lArmL', _a); if (k > 0 && k < 1) hand.lerp(r.grip('lArmL', _e2), ss(k, 0.38, 0.62));
        if (!this.tipSet) this.tipTarget(this.tip, k < 1 ? -1 : 1);
        // the crook in his palm; the shaft from there to the tip (on the floor), with its length as made
        _b.copy(this.tip); _b.x += Math.sin(r.yaw) * R; _b.z += Math.cos(r.yaw) * R;
        const L = this.orient(hand, _b, r.yaw) || this.len; this.setLen(THREE.MathUtils.clamp(L, this.len * 0.85, this.len * 1.1));      // (the hand's a touch off the crook's spot: the tip still on the floor)
        const HP = r.handPose; if (HP && !(c.emote && c.emote.active)) {      // (a fist round the crook: grips.js handle)
          const hr = k < 1 && HP.lArmR, hl = k > 0 && HP.lArmL; if (hr) hr.curl = hr.mid = 0.62 * (1 - ss(k, 0.5, 0.75)); if (hl) hl.curl = hl.mid = 0.62 * ss(k, 0.25, 0.5); }
        break; }
      case 'lean': {        // sat down: leant against the front of his seat, by his right knee
        if (!c.seated || c.down) { if (!c.down) { this.startPickup(); } break; }
        const yaw = r.yaw, s = Math.sin(yaw), co = Math.cos(yaw), rt = r.root, rx = -co, rz = s;
        const tx = rt.x + rx * 0.33 * kH + s * 0.5 * kH, tz = rt.z + rz * 0.33 * kH + co * 0.5 * kH;
        _b.set(tx, floorAt(tx, tz), tz);
        _a.set(rt.x + rx * 0.36 * kH + s * 0.3 * kH, 0, rt.z + rz * 0.36 * kH + co * 0.3 * kH);
        const hy = Math.sqrt(Math.max(0.1, this.len * this.len - _a.distanceToSquared(_c.set(tx, _a.y, tz))));
        _a.y = _b.y + hy;
        this.orient(_a, _b, yaw + 0.5); this.setLen(this.len);
        const hp = r.handPose && r.handPose.lArmR; if (hp && !(hp.heldF != null && r.frameNo - hp.heldF < 3)) hp.curl = hp.mid = 0;      // (unless that hand's holding something else now: a cuppa)
        break; }
      case 'fall': this.fall(dt); break;
      case 'lying':
        if (!c.down && c.state === 'idle' && c.rag.mode === 'anim') {
          const d = Math.hypot(m.position.x - r.root.x, m.position.z - r.root.z);
          if (d < 1.25 * kH) this.startPickup();
          else { this.mode = 'waitFetch'; this.waitT = 0; }      // (too far to reach: Teddy might bring it; teddy.js)
        }
        break;
      case 'waitFetch':
        if (c.down) { this.mode = 'lying'; break; }
        this.waitT += dt;
        // nobody's brought it: he goes and gets it himself
        if (this.waitT > 9) { if (c.state === 'idle' && !c.down) { const d = Math.hypot(m.position.x - r.root.x, m.position.z - r.root.z);
          if (d < 1.1 * kH) { this.startPickup(); c.active = this.wasActive ?? true; }
          else if (this.waitT - (this.walkT || 0) > 2) { this.walkT = this.waitT; if (this.wasActive == null) this.wasActive = c.active; c.active = false; c.goTo(m.position.x, m.position.z, 0.8); } } }
        break;
      case 'getup': {      // getting up off the floor: leaning on it, the tip planted out to his right, his hand on the crook
        if (c.state !== 'recover') { this.mode = c.down ? 'lying' : 'hand'; this.tipSet = false; break; }
        const hand = r.grip('lArmR', _a), y = r.yaw, s2 = Math.sin(y), co = Math.cos(y);
        _b.set(hand.x - co * 0.1 + s2 * 0.12, 0, hand.z + s2 * 0.1 + co * 0.12); _b.y = floorAt(_b.x, _b.z);
        const L = this.orient(hand, _b, y) || this.len; this.setLen(THREE.MathUtils.clamp(L, 0.3, this.len * 1.05));
        const hp = r.handPose && r.handPose.lArmR; if (hp) hp.curl = hp.mid = 0.5;
        break; }
      case 'parked': break;         // left stood up somewhere: it stays there till he comes back for it (collect)
      case 'teddy': break;          // in Teddy's mouth: he places it (teddy.js)
      case 'pickup': this.pickup(dt); break;
    }
  }

  // out of his hand: it keeps the hand's speed, tumbles, lands and lies flat
  drop() {
    const r = this.c.rag; this.mode = 'fall'; this.t = 0; this.sw = this.swTo = 0;
    const v = r.vel('pelvis', this.vel).lerp(r.vel('lArmR', _d), 0.3); if (v.lengthSq() > 144) v.setLength(12);      // (it goes the way he goes: flung, it flies with him)
    v.x += (Math.random() - 0.5) * 0.6; v.z += (Math.random() - 0.5) * 0.6; v.y += 0.6;
    this.spin.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 6);
    if (this.wasActive != null) { this.c.active = this.wasActive; this.wasActive = null; }
    const hp = r.handPose && r.handPose.lArmR; if (hp) hp.curl = hp.mid = 0;
  }
  fall(dt) {
    const m = this.mesh, p = m.position, b = this.c.room.outer || this.c.room.bounds; this.t += dt;
    if (this.landed == null) {
      this.vel.y -= 9.8 * dt; const dr = Math.exp(-dt * 0.5); this.vel.x *= dr; this.vel.z *= dr; p.addScaledVector(this.vel, dt);
      const w = this.spin.length(); if (w > 1e-4) { _q.setFromAxisAngle(_a.copy(this.spin).divideScalar(w), w * dt); m.quaternion.premultiply(_q); }
      if (b) { p.x = THREE.MathUtils.clamp(p.x, b.x0 + 0.2, b.x1 - 0.2); p.z = THREE.MathUtils.clamp(p.z, b.z0 + 0.2, b.z1 - 0.2); }
      // the lowest end on the floor: it lands
      _b.set(0, -this.shaftL, -R).applyQuaternion(m.quaternion).add(p);
      const f = floorAt(p.x, p.z);
      if (Math.min(_b.y, p.y) < f + 0.02 || this.t > 4) {
        this.landed = 0; this.from.q.copy(m.quaternion); this.from.p.copy(p);
        // lying flat along whichever way it was pointing, the hook on its side
        _y.set(0, 1, 0).applyQuaternion(m.quaternion); _y.y = 0; if (_y.lengthSq() < 1e-4) _y.set(1, 0, 0); _y.normalize();
        _z.set(_y.z, 0, -_y.x); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); this.lie.setFromRotationMatrix(_m);
        // (the middle of the stick stays where it came down)
        _c.set(0, -this.shaftL / 2, -R).applyQuaternion(m.quaternion).add(p);
        // (not inside the furniture: out to the nearest side of anything it came down in)
        for (const k of nearBlockers(this.c.room, _c.x, _c.z)) { const pd = 0.06; if (_c.x > k.x0 - pd && _c.x < k.x1 + pd && _c.z > k.z0 - pd && _c.z < k.z1 + pd) {
          const dl = _c.x - k.x0 + pd, dr = k.x1 + pd - _c.x, dn = _c.z - k.z0 + pd, df = k.z1 + pd - _c.z, mn = Math.min(dl, dr, dn, df);
          if (mn === dl) _c.x = k.x0 - pd; else if (mn === dr) _c.x = k.x1 + pd; else if (mn === dn) _c.z = k.z0 - pd; else _c.z = k.z1 + pd; this.vel.set(0, 0, 0); } }
        this.restP = new THREE.Vector3(_c.x, f + 0.013, _c.z).addScaledVector(_y, this.shaftL / 2);
        this.vel.y = 0;
      }
    } else {
      this.landed += dt; const k = Math.min(1, this.landed / 0.3), e = k * k * (3 - 2 * k);
      m.quaternion.slerpQuaternions(this.from.q, this.lie, e); p.lerpVectors(this.from.p, this.restP, e);
      this.restP.x += this.vel.x * dt * (1 - e); this.restP.z += this.vel.z * dt * (1 - e); this.vel.multiplyScalar(Math.exp(-dt * 6));
      if (k >= 1 && this.landed > 0.3) { this.landed = null; this.mode = 'lying'; }
    }
  }

  // he bends down (stoopK, SquadMember.stoopPose) and it comes back up into his hand; also from Teddy's mouth
  startPickup() {
    this.mode = 'pickup'; this.sw = this.swTo = 0; this.t = 0; this.from.p.copy(this.mesh.position); this.from.q.copy(this.mesh.quaternion); this.landed = null;
    if (this.c.seated) this.t = 0.5;      // (getting up out of a seat: it's right there)
    this.c.nextMove = Math.max(this.c.nextMove || 0, 2.5);
  }
  pickup(dt) {
    const c = this.c, r = c.rag, m = this.mesh; this.t += dt;
    if (c.down) { this.drop(); return; }
    const near = this.from.p.y < floorAt(this.from.p.x, this.from.p.z) + 0.3;      // (off the floor: he bends right down for it)
    const T = 1.3, k = Math.min(1, this.t / T);
    c.stoopK = near ? Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.85 : 0;
    // where it's going: in his hand, tip on the floor
    const hand = r.grip('lArmR', _a); this.tipTarget(this.tip); _b.copy(this.tip); _b.x += Math.sin(r.yaw) * R; _b.z += Math.cos(r.yaw) * R;
    this.orient(hand, _b, r.yaw); this.setLen(this.len);
    _q2.copy(m.quaternion);
    const w = THREE.MathUtils.smoothstep(k, 0.3, 0.75);
    m.quaternion.slerpQuaternions(this.from.q, _q2, w); m.position.lerpVectors(this.from.p, hand, w);
    if (k >= 1) { c.stoopK = 0; this.mode = 'hand'; this.tipSet = false; if (c.banks && c.banks.stick && Math.random() < 0.6) c.say('stick', 3); }
  }
  // SOMETIMES HE HAS IT, SOMETIMES HE DOESN'T (js/xmas/life.js decides): left stood up, leant a little, where he is (by his
  // right foot), and he goes without it (no stick poses, a touch less steady) until he goes back for it
  park() {
    const c = this.c, r = c.rag; if (this.mode !== 'hand' || !this.holding()) return false;
    const kH = r.height / 1.68, y = r.yaw, s = Math.sin(y), co = Math.cos(y), rx = r.root.x, rz = r.root.z, L = this.len;
    // leant against the nearest wall or piece of furniture within reach (its crook on the edge, its tip on the floor)...
    let best = null, bd = 0.95;
    for (const b of c.room.blockers || []) { if (b.y1 != null && b.y1 < 0.55) continue;
      const px = Math.min(b.x1, Math.max(b.x0, rx)), pz = Math.min(b.z1, Math.max(b.z0, rz)), d = Math.hypot(px - rx, pz - rz);
      if (d > 0.02 && d < bd) { bd = d; best = { px, pz, top: b.y1 == null ? 2 : b.y1 }; } }
    if (best) { const nx = (rx - best.px) / bd, nz = (rz - best.pz) / bd, f = floorAt(best.px + nx * 0.05, best.pz + nz * 0.05), h = Math.min(L * 0.96, best.top - f - 0.03), out = 0.03 + Math.sqrt(Math.max(0.01, L * L - h * h));
      _a.set(best.px + nx * 0.03, f + h, best.pz + nz * 0.03); _b.set(best.px + nx * out, 0, best.pz + nz * out); _b.y = floorAt(_b.x, _b.z);
      this.orient(_a, _b, Math.atan2(-nx, -nz)); this.setLen(_a.distanceTo(_b)); this.parkedAt = new THREE.Vector3(_b.x, 0, _b.z); }
    // ...or, with nothing to lean it on, laid down flat on the floor beside him
    else { const tx = rx - co * 0.32 * kH, tz = rz + s * 0.32 * kH, f = floorAt(tx, tz);
      _a.set(tx, f + 0.014, tz); _b.set(tx + s * L, floorAt(tx + s * L, tz + co * L) + 0.014, tz + co * L);
      this.orient(_a, _b, y + Math.PI / 2); this.setLen(L); this.mesh.rotateY(0); this.parkedAt = new THREE.Vector3(tx + s * L * 0.5, 0, tz + co * L * 0.5); }
    this.mode = 'parked';
    if (c.steady0 == null) c.steady0 = c.steady || 0; c.steady = 0;
    const hp = r.handPose && r.handPose.lArmR; if (hp) hp.curl = hp.mid = 0;
    return true;
  }
  // back for it: he's there (life.js walks him over)
  collect() { if (this.mode !== 'parked') return false; this.startPickup(); if (this.c.steady0 != null) this.c.steady = this.c.steady0; return true; }
  get parked() { return this.mode === 'parked'; }
  // Teddy hands it back (teddy.js)
  fromTeddy() { this.startPickup(); this.waitT = 0; if (this.wasActive != null) { this.c.active = this.wasActive; this.wasActive = null; } }
}
