// LOOSE PROPS: the little things lying about the house that you can pick up (mugs, remotes, photo frames, ornaments,
// books, cushions, tins, clocks, plant pots, toys...). A level lists them in room.loose = [{ mesh, kind, name, mass }]
// (kind: 'picture' | 'object' | 'soft' | 'food'; food is already an item, so it's skipped here). Nothing happens to a prop
// until it's first touched: then it's taken out of its place and carried, thrown or dropped, with a light bit of physics
// of its own (gravity, the floor, the tops of furniture, bouncing off walls) until it settles again.
// A picture can be looked at close up: LOOK brings it up in front of you, drag to turn it, LOOK again to lower it.
import * as THREE from 'three';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _b = new THREE.Box3(), _e = new THREE.Euler();
const ray = new THREE.Raycaster();

export class Loose {
  constructor(game) {
    this.g = game; this.list = []; this.held = null; this.looking = false; this.lookYaw = 0; this.lookPitch = 0; this.flying = new Set(); this.n = -1;
    this.refresh();
    const vg = this.vignette = document.createElement('div'); vg.id = 'look-vignette';
    vg.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 38%, rgba(6,8,20,0.55) 75%, rgba(4,6,16,0.85) 100%)';
    document.body.appendChild(vg);
  }
  // (re)read room.loose: a level can add to it later
  refresh() {
    const src = this.g.room.loose; if (!Array.isArray(src) || src.length === this.n) return; this.n = src.length;
    for (const e of src) {
      if (!e || !e.mesh || e.kind === 'food' || this.list.includes(e)) continue;
      e.mesh.updateMatrixWorld(true); _b.setFromObject(e.mesh); if (_b.isEmpty()) continue;
      const size = _b.getSize(new THREE.Vector3()); e.size = Math.max(size.x, size.y, size.z); e.halfY = size.y / 2;
      e.centre = _b.getCenter(new THREE.Vector3()); e.mass = e.mass || 0.3; e.vel = null; e.spin = null; e.restQ = null;
      e.mesh.traverse(o => { o.userData.live = true; });
      // a picture faces you when you LOOK at it: its thinnest side (in its own frame) turned towards you, upright
      if (this.isPicture(e)) { const inv = new THREE.Matrix4().copy(e.mesh.matrixWorld).invert(), lb = new THREE.Box3(), m = new THREE.Matrix4();
        e.mesh.traverse(o => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); lb.union(o.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld))); });
        const ls = lb.getSize(new THREE.Vector3()); e.faceQ = new THREE.Quaternion();
        if (ls.x < ls.z && ls.x < ls.y) e.faceQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
        else if (ls.y < ls.z && ls.y < ls.x) e.faceQ.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2); }
      this.list.push(e);
    }
  }
  isPicture(e) { return !!e && (e.kind === 'picture' || /photo|frame|picture/i.test(e.name || '')); }
  // world centre of a prop (its mesh origin can be anywhere)
  centreOf(e, out) { _b.setFromObject(e.mesh); return _b.getCenter(out); }
  // phone / computer: the nearest prop under a tap ray (distance along it), or null
  rayHit(r, maxD = 6) {
    let best = null, bd = maxD;
    for (const e of this.list) { if (e === this.held || e.heldBy) continue;
      this.centreOf(e, _v); const along = _w.subVectors(_v, r.origin).dot(r.direction); if (along < 0 || along > bd + e.size) continue;
      if (r.distanceSqToPoint(_v) > (e.size * 0.75 + 0.06) ** 2) continue;
      ray.ray.copy(r); const hit = ray.intersectObject(e.mesh, true)[0]; const d = hit ? hit.distance : along;
      if (d < bd) { bd = d; best = e; } }
    return best ? { e: best, d: bd } : null;
  }
  // the nearest prop in front of you, within reach (the GRAB button)
  inReach(head, fwd, reach = 1.7) {
    let best = null, bs = 0.86;
    for (const e of this.list) { if (e === this.held || e.heldBy) continue; this.centreOf(e, _v).sub(head); const d = _v.length(); if (d > reach) continue; const s = _v.dot(fwd) / Math.max(d, 1e-3); if (s > bs) { bs = s; best = e; } }
    return best;
  }
  // pick it up (phone / computer)
  grab(e) {
    if (this.held) this.drop();
    const g = this.g, p = g.player; p.flatDrop && p.flatDrop();
    this.take(e); this.held = e; this.looking = false; this.lookYaw = this.lookPitch = 0;
    // (how it sits in your hand: as it was, relative to your view, so a frame you picked up facing you still faces you)
    e.holdQ = g.camera.getWorldQuaternion(_q).invert().multiply(e.mesh.getWorldQuaternion(_q2)).clone();
    g.sfx('pickup', null, 0.5);
  }
  take(e) { const sc = this.g.scene; if (e.mesh.parent !== sc) sc.attach(e.mesh); if (!e.restQ) e.restQ = e.mesh.quaternion.clone(); e.vel = null; e.spin = null; this.flying.delete(e); }
  drop(vel = null) {
    const e = this.held; if (!e) return; this.held = null; this.setLook(false);
    e.vel = vel ? vel.clone() : new THREE.Vector3(0, 0, 0); e.spin = vel ? new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(Math.min(14, vel.length() * 2)) : new THREE.Vector3();
    this.flying.add(e);
  }
  throw() {
    if (!this.held) return false;
    const c = this.g.camera, d = c.getWorldDirection(new THREE.Vector3()); const m = THREE.MathUtils.clamp(1.2 / Math.sqrt(this.held.mass || 0.3), 0.6, 1.4);
    this.drop(d.multiplyScalar(7 * m).add({ x: 0, y: 1.6, z: 0 })); this.g.sfx('throw', null, 0.6); return true;
  }
  // LOOK (a picture): up in front of you, filling most of the view; again to lower it
  setLook(on) { this.looking = !!on && this.isPicture(this.held); this.vignette.style.opacity = this.looking ? '1' : '0'; if (!this.looking) this.lookYaw = this.lookPitch = 0; return this.looking; }
  toggleLook() { return this.setLook(!this.looking); }
  turn(dx, dy) { this.lookYaw += dx * 2.2; this.lookPitch = THREE.MathUtils.clamp(this.lookPitch + dy * 2.2, -1.2, 1.2); }
  // VR: the grip picks up a prop in reach of that hand; letting go throws it with the hand's swing
  grabVR(h) {
    let best = null, bd = 0.14;
    for (const e of this.list) { if (e.heldBy || e === this.held) continue; this.centreOf(e, _v); const d = _v.distanceTo(h.pos) - e.size * 0.45; if (d < bd) { bd = d; best = e; } }
    if (!best) return false;
    this.take(best); best.heldBy = h; h.extra = best;
    best.vrOffQ = _q.copy(h.quat).invert().multiply(best.mesh.getWorldQuaternion(_q2)).clone();
    best.vrOffP = this.centreOf(best, new THREE.Vector3()).sub(h.pos).applyQuaternion(_q.copy(h.quat).invert()).multiplyScalar(0.3);
    best.mesh.getWorldPosition(_w); best.originOff = _w.sub(this.centreOf(best, _v)).applyQuaternion(_q.copy(best.mesh.quaternion).invert()).clone();
    h.pulse && h.pulse(0.4, 30); return true;
  }
  releaseVR(h) { const e = h.extra; if (!e) return; h.extra = null; e.heldBy = null; this.held = e; this.drop(h.vel.clone().multiplyScalar(1.3)); }
  // where a prop's mesh goes so its centre is at p with orientation q
  place(e, p, q) {
    e.mesh.quaternion.copy(q); e.mesh.position.copy(p); e.mesh.updateMatrixWorld(true);
    this.centreOf(e, _v); e.mesh.position.add(_w.subVectors(p, _v)); e.mesh.updateMatrixWorld(true);
  }
  // the ground under a falling prop: the floor, or the top of whatever furniture it's over
  groundAt(x, z, y) {
    const r = this.g.room; let gy = r.floorAt ? r.floorAt(x, z) || 0 : 0;
    for (const b of r.blockers || []) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 != null && b.y1 < y + 0.05 && b.y1 > gy && b.y1 < 2.2) gy = b.y1;
    return gy;
  }
  update(dt) {
    if (this.n !== (this.g.room.loose ? this.g.room.loose.length : 0)) this.refresh();
    const g = this.g, p = g.player, cam = g.camera;
    // in your hand (phone / computer)
    const e = this.held;
    if (e) {
      cam.getWorldQuaternion(_q);
      if (this.looking) {
        const fov = cam.fov * Math.PI / 180, d = Math.max(0.25, e.size / (2 * Math.tan(fov / 2) * 0.6));
        _v.set(0, 0, -d).applyQuaternion(_q).add(cam.getWorldPosition(_w));
        _q2.setFromEuler(_e.set(this.lookPitch, this.lookYaw, 0, 'YXZ'));
        this.place(e, _v, _q.clone().multiply(_q2).multiply(e.faceQ || e.holdQ));
      } else {
        const halfH = Math.tan(cam.fov * Math.PI / 360), d = 0.42 + e.size * 0.6;
        _v.set(Math.min(0.2, halfH * cam.aspect * 0.55) * d / 0.42, -halfH * 0.45 * d, -d).applyQuaternion(_q).add(cam.getWorldPosition(_w));
        this.place(e, _v, _q.clone().multiply(e.holdQ));
      }
    }
    // in a hand (VR)
    for (const h of p.hands) { const x = h.extra; if (!x) continue; if (!h.tracked) { this.releaseVR(h); continue; }
      _v.copy(x.vrOffP).applyQuaternion(h.quat).add(h.pos); this.place(x, _v, _q.copy(h.quat).multiply(x.vrOffQ)); }
    // thrown or dropped: falls, bounces off walls, lands and settles
    for (const f of this.flying) {
      const c = this.centreOf(f, new THREE.Vector3());
      f.vel.y -= 9.8 * dt; c.addScaledVector(f.vel, dt);
      for (const b of g.room.blockers || []) { if (b.soft || !((b.y1 ?? 1) > 1.6)) continue; if (c.x > b.x0 && c.x < b.x1 && c.z > b.z0 && c.z < b.z1) { const dx0 = c.x - b.x0, dx1 = b.x1 - c.x, dz0 = c.z - b.z0, dz1 = b.z1 - c.z, m = Math.min(dx0, dx1, dz0, dz1);
        if (m === dx0) { c.x = b.x0 - 0.01; f.vel.x = -Math.abs(f.vel.x) * 0.3; } else if (m === dx1) { c.x = b.x1 + 0.01; f.vel.x = Math.abs(f.vel.x) * 0.3; } else if (m === dz0) { c.z = b.z0 - 0.01; f.vel.z = -Math.abs(f.vel.z) * 0.3; } else { c.z = b.z1 + 0.01; f.vel.z = Math.abs(f.vel.z) * 0.3; } } }
      const gy = this.groundAt(c.x, c.z, c.y - f.halfY), q = f.mesh.quaternion.clone();
      if (f.spin && f.spin.lengthSq() > 1e-4) { _q2.setFromEuler(_e.set(f.spin.x * dt, f.spin.y * dt, f.spin.z * dt)); q.premultiply(_q2); }
      if (c.y - f.halfY <= gy) {
        c.y = gy + f.halfY; const soft = f.kind === 'soft';
        if (Math.abs(f.vel.y) > 1.6 && !soft) { f.vel.y = -f.vel.y * 0.25; f.vel.x *= 0.5; f.vel.z *= 0.5; if (!f.thud) { g.sfx('thud', c, 0.4); f.thud = true; } }
        else { // settled: back the way up it was, turned to where it ended up
          _e.setFromQuaternion(q, 'YXZ'); const yaw = _e.y; _e.setFromQuaternion(f.restQ, 'YXZ');
          q.setFromEuler(_e.set(_e.x, yaw, _e.z, 'YXZ')); f.vel = null; f.spin = null; f.thud = false; this.flying.delete(f);
          f.mesh.quaternion.copy(q); f.mesh.updateMatrixWorld(true); _b.setFromObject(f.mesh); f.halfY = (_b.max.y - _b.min.y) / 2; c.y = gy + f.halfY; }
      }
      this.place(f, c, q);
    }
  }
}
