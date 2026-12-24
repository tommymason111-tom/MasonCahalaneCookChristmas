// THE CLUBHOUSE'S CHAIRS AND STOOLS: every one that nobody's sat on can be picked up, carried about, put down anywhere (and sat on there), or thrown, just like Nan's own chairs: it's the same
// code (loose.js), so it's the same squeeze, the same tap and the same GRAB. They're drawn as part of the room till then: the first one you touch is taken out of it (club_lift.js), and it's
// part of the room again as soon as it's still, so forty-odd chairs cost what they did. What you bump into and where you can sit go with it.
//   the neighbours' own (npc_people.js: whoever's always sat in the same place) stay where they are, and so does one with anybody on it
//   one that's been carried outside and left there is back in its place a moment later; all of them are for a new game, or once you've gone
import * as THREE from 'three';
import { CLUB, PEOPLE as PLACES } from '../levels/clubspec.js';
import { PEOPLE } from './npc_people.js';

// each kind, by how high its seat is: its box (half its width, back, front, height), and what it's called
const FLOOR = 0.016, KIND = [[0.43, [0.226, -0.292, 0.194, 0.825], 'chair'], [0.46, [0.212, -0.212, 0.212, 0.468], 'stool'], [0.6, [0.254, -0.327, 0.217, 0.927], 'chair'], [9, [0.239, -0.259, 0.224, 1.087], 'bar stool']];
const PIECE = (i) => i < 18 ? 'north' : i < 30 ? 'south' : i < 39 ? 'bar' : i < 45 ? 'pool' : 'end', V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), M = () => new THREE.Matrix4(), _a = V(), _b = V(), _m = M(), _e = new THREE.Euler();

export default class {
  constructor(C) { this.C = C; this.L = C.g.loose; this.all = []; this.out = new Set(); this.due = 0; this.geo = new Map(); this.mat = null; }
  load() {
    const C = this.C, L = this.L, club = C.club; if (!L) return; const used = PEOPLE.filter(p => p.does === 'sit' && p.at.club !== undefined).map(p => PLACES[p.at.club]), G = club.group.matrixWorld, mat = this.mat = new THREE.MeshBasicMaterial(), fresh = [];
    club.seats().forEach((s, i) => { if (s.h === 0.445) return; const [x, , z] = C.local(_a.set(s.x, 0, s.z), _a).toArray(), yaw = s.yaw - CLUB.ry; if (used.some(p => Math.hypot(p.x - x, p.z - z) < 0.45)) return;
      const [, B, name] = KIND.find(k => s.h < k[0]), [w, a, b, h] = B; let g = this.geo.get(B); if (!g) { g = new THREE.BoxGeometry(w * 2, h - FLOOR, b - a).translate(0, (h + FLOOR) / 2, (a + b) / 2); this.geo.set(B, g); }
      const mesh = new THREE.Group(), box = new THREE.Mesh(g, mat); box.visible = false; mesh.add(box); mesh.position.copy(C.world(x, 0, z, _a)); mesh.rotation.y = s.yaw; mesh.updateMatrixWorld(true); mesh.name = 'clubhouse: a ' + name;
      const e = { mesh, kind: 'furniture', name, mass: h > 1 ? 5 : 4, i, s, B, yaw, x, z, club: true }; e.pos0 = mesh.position.clone(); e.quat0 = mesh.quaternion.clone(); e.K = mesh.matrixWorld.clone().invert().multiply(G); e.W0 = mesh.matrixWorld.clone().invert(); e.seat0 = { x: s.x, z: s.z, yaw: s.yaw }; e.at0 = [x, z];
      // (what you'd bump into: its seat, and its back)
      const n = club.things.findIndex(q => q.y0 < 0.1 && Math.hypot(q.x - x, q.z - z) < 0.02), b0 = club.things[n + 1]; e.solid = (n < 0 ? [] : b0 && s.h !== 0.44 && Math.hypot(b0.x - x, b0.z - z) < 0.27 && Math.min(b0.hw, b0.hd) < 0.05 ? [club.things[n], b0] : [club.things[n]]).map(q => ({ q, x: q.x, z: q.z, ry: q.ry, y0: q.y0, y1: q.y1 }));
      e.hook = { bm: { setVisibleAt: () => this.lift(e), setMatrixAt() {} }, id: 0, o: { visible: false } }; fresh.push(e); });
    // (the loose things' own way of taking something in, without putting these on the house's list: nobody in the family's going to come and tidy them)
    const R = C.g.room.loose || (C.g.room.loose = []), n = R.length; R.push(...fresh); L.refresh(); R.length = n; L.n = n; for (const e of fresh) { e.parts = [e.hook]; e.seatRefs = [{ s: e.s, dx: e.seat0.x - e.home.x, dz: e.seat0.z - e.home.z, yaw: e.seat0.yaw }]; e.s.home = { ...e.seat0 }; this.all.push(e); }
  }
  // out of the room, and into your hands
  lift(e) { const [w, a, b, h] = e.B; if (!e.part) e.part = this.C.lift.find(PIECE(e.i), { x: e.at0[0], z: e.at0[1], yaw: e.yaw, w: w + 0.004, a: a - 0.004, b: b + 0.004, y0: 0, y1: h + 0.01 }); this.out.add(e); for (const o of e.solid) o.q.y1 = -9; const P = e.part; if (!P) return; P.up(); e.mesh.add(P.mesh); P.mesh.matrix.copy(e.K); e.mesh.updateMatrixWorld(true); }
  // put down: part of the room again, wherever that is
  settle(e) {
    this.out.delete(e); const C = this.C, m = e.mesh; m.updateMatrixWorld(true); if (!C.club.inside(m.position.x, m.position.z)) { this.home(e); if (!C.calm) C.hint(`Queenie's had the ${e.name} back in`, 2.5); return; }
    if (m.position.y - e.pos0.y < 0.05 && C.club.push(m.position, 0.24)) m.updateMatrixWorld(true);      // (never left half in a wall or a table)
    _m.multiplyMatrices(C.inv, m.matrixWorld).multiply(e.W0).multiply(C.group.matrixWorld); if (e.part) { C.group.add(e.part.mesh); e.part.set(_m); e.part.down(); } m.removeFromParent(); m.updateMatrixWorld(true); e.parts = [e.hook];
    const p = C.local(m.position, _a), t = _e.setFromQuaternion(m.quaternion, 'YXZ').y - e.seat0.yaw, c = Math.cos(t), s = Math.sin(t), up = m.position.y - e.pos0.y; for (const o of e.solid) { const q = o.q, dx = o.x - e.at0[0], dz = o.z - e.at0[1]; q.x = p.x + dx * c + dz * s; q.z = p.z - dx * s + dz * c; q.ry = o.ry + t; q.c = Math.cos(q.ry); q.s = Math.sin(q.ry); q.y0 = o.y0 + up; q.y1 = o.y1 + up; }
    e.s.x = m.position.x; e.s.z = m.position.z; e.s.yaw = e.seat0.yaw + t; e.s.gone = up > 0.05; e.moved = true;      // (one stood on a table isn't for sitting on)
  }
  home(e) {
    const L = this.L, m = e.mesh; if (L.held === e) L.drop(); if (e.heldBy) L.releaseVR(e.heldBy); L.flying.delete(e); e.vel = e.spin = e.snap = e.hit = e.top = null; this.out.delete(e); m.removeFromParent(); m.position.copy(e.pos0); m.quaternion.copy(e.quat0); m.updateMatrixWorld(true); if (e.part) { if (e.part.mesh) this.C.group.add(e.part.mesh); e.part.home(); }
    for (const o of e.solid) { const q = o.q; q.x = o.x; q.z = o.z; q.ry = o.ry; q.c = Math.cos(o.ry); q.s = Math.sin(o.ry); q.y0 = o.y0; q.y1 = o.y1; } Object.assign(e.s, e.seat0, { gone: false, moved: false }); e.parts = [e.hook]; e.moved = false; }
  // nobody's got a chair through them: the one you're carrying's kept off them, and one that's thrown comes off them (an "oi", never a neighbour on the floor)
  clear(e, dt) {
    const L = this.L, c = L.centreOf(e, _a), half = (e.B[3] - FLOOR) / 2; if (e.vel && this.C.club.inside(c.x, c.z)) { _b.copy(c); if (this.C.club.bounce(c, e.vel, 0.25)) { e.mesh.position.x += c.x - _b.x; e.mesh.position.z += c.z - _b.z; e.mesh.updateMatrixWorld(true); } }      // (off the walls and the tables: it's wider than most of what's thrown)
    for (const w of this.C.people()) { if (!w.rag || !w.rag.root || Math.abs(w.pos.x - c.x) > 1.6 || Math.abs(w.pos.z - c.z) > 1.6) continue; let deep = 0, nx = 0, nz = 0, part = null;
      for (const q of w.rag.list) { const b = q.body.position; if (Math.abs(b.y - c.y) > half + 0.05) continue; const dx = c.x - b.x, dz = c.z - b.z, d = Math.hypot(dx, dz), g = (q.radius || 0.1) + 0.22 - d; if (g > deep) { deep = g; const k = d > 0.01 ? 1 / d : 0; nx = k ? dx * k : 1; nz = dz * k; part = q; } }
      if (!part) continue; const local = !this.C.g.cast.includes(w); if (e.vel) { const vn = e.vel.x * nx + e.vel.z * nz; if (local && vn < -1.2 && !(e.hit && e.hit.has(w))) { (e.hit || (e.hit = new Set())).add(w); this.C.g.sfx('thud', c, 0.5); w.hitBy(part, c.clone(), e.vel.clone().multiplyScalar(0.8), false); } if (!local && vn < -1.2) continue; if (vn < 0) { e.vel.x -= nx * vn * 1.25; e.vel.z -= nz * vn * 1.25; } }
      e.mesh.position.x += nx * deep; e.mesh.position.z += nz * deep; e.mesh.updateMatrixWorld(true); c.x += nx * deep; c.z += nz * deep; } }
  update(dt) {
    const L = this.L; if (!L) return; for (const e of this.out) { if (e.vel || e.heldBy || L.held === e || L.flying.has(e)) { this.clear(e, dt); continue; } this.settle(e); }
    if ((this.due -= dt) > 0) return; this.due = 0.4; const g = this.C.g, me = g.player.head; for (const e of this.all) { if (this.out.has(e)) continue; const near = Math.abs(e.mesh.position.x - me.x) < 9 && Math.abs(e.mesh.position.z - me.z) < 9, on = near && !(g.player.seated && g.player.seat === e.s) && (e.s.gone || !g.seats.taken(e.s, 'me')), i = L.list.indexOf(e); if (on === i >= 0) continue; if (on) L.list.push(e); else L.list.splice(i, 1); } }
  reset() { for (const e of this.all) if (e.moved || this.out.has(e)) this.home(e); }
  dispose() { const L = this.L; for (const e of this.all) { if (this.C.lift.ok && (e.moved || this.out.has(e))) this.home(e); else { if (L.held === e) L.drop(); if (e.heldBy) L.releaseVR(e.heldBy); L.flying.delete(e); e.mesh.removeFromParent(); } delete e.s.home; const i = L.list.indexOf(e); if (i >= 0) L.list.splice(i, 1); } this.all.length = 0; this.out.clear(); for (const g of this.geo.values()) g.dispose(); if (this.mat) this.mat.dispose(); }
}
