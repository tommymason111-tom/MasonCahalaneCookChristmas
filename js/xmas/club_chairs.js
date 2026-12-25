// THE CLUBHOUSE'S CHAIRS AND STOOLS: every one that nobody's sat on can be picked up, carried about, put down anywhere (and sat on there), or thrown, just like Nan's own chairs: it's the same
// code (loose.js), so it's the same squeeze, the same tap and the same GRAB. They're drawn as part of the room till then: the first one you touch is taken out of it (club_lift.js), and it's
// part of the room again as soon as it's still, so forty-odd chairs cost what they did. What you bump into and where you can sit go with it.
//   the neighbours' own (npc_people.js: whoever's always sat in the same place) stay where they are, and so does one with anybody on it
//   one that's been carried outside and left there is back in its place a moment later; all of them are for a new game, or once you've gone
import * as THREE from 'three';
import { CLUB, PEOPLE as PLACES } from '../levels/clubspec.js';
import { PEOPLE } from './npc_people.js';
import { lie } from './club_lie.js';

// each kind, by how high its seat is: its box (half its width, back, front, height), and what it's called
const FLOOR = 0.016, KIND = [[0.43, [0.226, -0.292, 0.194, 0.825], 'chair'], [0.46, [0.212, -0.212, 0.212, 0.468], 'stool'], [0.6, [0.254, -0.327, 0.217, 0.927], 'chair'], [9, [0.239, -0.259, 0.224, 1.087], 'bar stool']];
const PIECE = (i) => i < 18 ? 'north' : i < 30 ? 'south' : i < 39 ? 'bar' : i < 45 ? 'pool' : 'end', V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), M = () => new THREE.Matrix4(), _a = V(), _b = V(), _at = V(), _q = Q(), _m = M(), _e = new THREE.Euler();

export default class {
  constructor(C) { this.C = C; this.L = C.g.loose; this.all = []; this.out = new Set(); this.due = 0; this.geo = new Map(); this.mat = null; }
  load() {
    const C = this.C, L = this.L, club = C.club; if (!L) return; const used = PEOPLE.filter(p => p.does === 'sit' && p.at.club !== undefined).map(p => PLACES[p.at.club]), G = club.group.matrixWorld, mat = this.mat = new THREE.MeshBasicMaterial(), fresh = [];
    club.seats().forEach((s, i) => { if (s.h === 0.445 || s.fixed) return; const [x, , z] = C.local(_a.set(s.x, 0, s.z), _a).toArray(), yaw = s.yaw - CLUB.ry; if (used.some(p => Math.hypot(p.x - x, p.z - z) < 0.45)) return;
      const [, B, name] = KIND.find(k => s.h < k[0]), [w, a, b, h] = B; let g = this.geo.get(B); if (!g) { g = new THREE.BoxGeometry(w * 2, h - FLOOR, b - a).translate(0, (h + FLOOR) / 2, (a + b) / 2); this.geo.set(B, g); }
      const mesh = new THREE.Group(), box = new THREE.Mesh(g, mat); box.visible = false; mesh.add(box); mesh.position.copy(C.world(x, 0, z, _a)); mesh.rotation.y = s.yaw; mesh.updateMatrixWorld(true); mesh.name = 'clubhouse: a ' + name;
      const e = { mesh, kind: 'furniture', name, mass: h > 1 ? 5 : 4, i, s, B, yaw, x, z, club: true }; e.pos0 = mesh.position.clone(); e.quat0 = mesh.quaternion.clone(); e.K = mesh.matrixWorld.clone().invert().multiply(G); e.W0 = mesh.matrixWorld.clone().invert(); e.seat0 = { x: s.x, z: s.z, yaw: s.yaw }; e.at0 = [x, z];
      // (what you'd bump into: its seat, and its back)
      const n = club.things.findIndex(q => q.y0 < 0.1 && Math.hypot(q.x - x, q.z - z) < 0.02), b0 = club.things[n + 1]; e.solid = (n < 0 ? [] : b0 && s.h !== 0.44 && Math.hypot(b0.x - x, b0.z - z) < 0.27 && Math.min(b0.hw, b0.hd) < 0.05 ? [club.things[n], b0] : [club.things[n]]).map(q => ({ q, x: q.x, z: q.z, ry: q.ry, y0: q.y0, y1: q.y1, hw: q.hw, hd: q.hd, r: q.r }));
      e.hook = { bm: { setVisibleAt: () => this.lift(e), setMatrixAt() {} }, id: 0, o: { visible: false } }; fresh.push(e); });
    // (the loose things' own way of taking something in, without putting these on the house's list: nobody in the family's going to come and tidy them)
    const R = C.g.room.loose || (C.g.room.loose = []), n = R.length; R.push(...fresh); L.refresh(); R.length = n; L.n = n; for (const e of fresh) { e.parts = [e.hook]; e.seatRefs = [{ s: e.s, dx: e.seat0.x - e.home.x, dz: e.seat0.z - e.home.z, yaw: e.seat0.yaw }]; e.s.home = { ...e.seat0 }; this.all.push(e); }
  }
  shape(e) { const [w, a, b, h] = e.B; return this.C.lift.find(PIECE(e.i), { x: e.at0[0], z: e.at0[1], yaw: e.yaw, w: w + 0.004, a: a - 0.004, b: b + 0.004, y0: 0, y1: h + 0.01 }); }
  // out of the room, and into your hands
  lift(e) { if (!e.part) e.part = this.shape(e); e.lie = null; this.out.add(e); for (const o of e.solid) o.q.y1 = -9; const P = e.part; if (!P) return; P.up(); e.mesh.add(P.mesh); P.mesh.matrix.copy(e.K); e.mesh.updateMatrixWorld(true); }
  // put down: part of the room again, wherever that is
  settle(e) {
    this.out.delete(e); const C = this.C, m = e.mesh; m.updateMatrixWorld(true); if (!C.club.inside(m.position.x, m.position.z)) { this.home(e); if (!C.calm) C.hint(`Queenie's had the ${e.name} back in`, 2.5); return; }
    const tip = e.lie ? this.tipped(e) : null; if (!tip && m.position.y - e.pos0.y < 0.05 && C.club.push(m.position, 0.24)) m.updateMatrixWorld(true);      // (never left half in a wall or a table)
    _m.multiplyMatrices(C.inv, m.matrixWorld).multiply(e.W0).multiply(C.group.matrixWorld); if (e.part) { C.group.add(e.part.mesh); e.part.set(_m); e.part.down(); } m.removeFromParent(); m.updateMatrixWorld(true); e.parts = [e.hook]; if (tip) { tip(); return; }
    const p = C.local(m.position, _a), t = _e.setFromQuaternion(m.quaternion, 'YXZ').y - e.seat0.yaw, c = Math.cos(t), s = Math.sin(t), up = m.position.y - e.pos0.y; for (const o of e.solid) { const q = o.q, dx = o.x - e.at0[0], dz = o.z - e.at0[1]; q.x = p.x + dx * c + dz * s; q.z = p.z - dx * s + dz * c; q.ry = o.ry + t; q.c = Math.cos(q.ry); q.s = Math.sin(q.ry); q.y0 = o.y0 + up; q.y1 = o.y1 + up; q.hw = o.hw; q.hd = o.hd; q.r = o.r; }
    e.s.x = m.position.x; e.s.z = m.position.z; e.s.yaw = e.seat0.yaw + t; e.s.gone = up > 0.05; e.moved = true;      // (one stood on a table isn't for sitting on)
  }
  home(e) {
    const L = this.L, m = e.mesh; if (L.held === e) L.drop(); if (e.heldBy) L.releaseVR(e.heldBy); L.flying.delete(e); e.vel = e.spin = e.snap = e.hit = e.top = null; this.out.delete(e); m.removeFromParent(); m.position.copy(e.pos0); m.quaternion.copy(e.quat0); m.updateMatrixWorld(true); if (e.part) { if (e.part.mesh) this.C.group.add(e.part.mesh); e.part.home(); }
    this.stood(e); Object.assign(e.s, e.seat0, { gone: false, moved: false }); e.parts = [e.hook]; e.moved = false; e.lie = null; }
  stood(e) { for (const o of e.solid) { const q = o.q; q.x = o.x; q.z = o.z; q.ry = o.ry; q.c = Math.cos(o.ry); q.s = Math.sin(o.ry); q.y0 = o.y0; q.y1 = o.y1; q.hw = o.hw; q.hd = o.hd; q.r = o.r; } }
  // ---- knocked flying (dream/guns_club.js: the secret bit). It lands whichever way up it was nearest to, and lies there till somebody picks it up. x, y, z: how fast, in the game's metres
  fling(e, x, y, z, spin = 7) { const L = this.L; if (!e.part && !(e.part = this.shape(e))) return; L.take(e); e.lie = (q) => { if (_a.set(0, 1, 0).applyQuaternion(q).y < -0.6) q.multiply(_q.setFromAxisAngle(_b.set(0, 0, 1), Math.PI / 2)); return lie(q); }; e.hit = null; e.vel = V().set(x, y, z); const l = Math.hypot(x, z) || 1, r = () => (Math.random() - 0.5) * spin; e.spin = V().set(z / l * spin * 0.7 + r(), r() * 0.7, -x / l * spin * 0.7 + r()); L.flying.add(e); }
  // P: where it went off (the game's metres). each: how many go in the one picture, and later(fn) is for the rest of them. Everybody's but the ones that are sat on, carried, or always somebody's: the nearest first, most of them at once
  blast(P, r, v, most, each = 99, later = null) { const L = this.L, g = this.C.g; if (!L) return 0; const near = []; for (const e of this.all) { if (L.held === e || e.heldBy || (g.player.seated && g.player.seat === e.s) || (!this.out.has(e) && !e.s.gone && g.seats.taken(e.s, 'me'))) continue; const c = L.centreOf(e, _a), d = c.distanceTo(P); if (d < r) near.push([d, e, c.x - P.x, c.z - P.z]); } near.sort((a, b) => a[0] - b[0]); let n = 0; for (const e of L.flying) if (e.club) n++;
    const go = []; for (const [d, e, x, z] of near) { const again = L.flying.has(e); if (!again && n >= most) break; if (!again) n++; const f = v * (1 - 0.7 * d / r) * (0.85 + Math.random() * 0.3), l = Math.hypot(x, z), a = Math.random() * 6.28; go.push([e, (l > 0.1 ? x / l : Math.sin(a)) * f, 1.6 + f * 0.62, (l > 0.1 ? z / l : Math.cos(a)) * f, 5 + f]); }
    const some = () => { for (const a of go.splice(0, each)) if (L.held !== a[0] && !a[0].heldBy) this.fling(...a); if (go.length) later(some); }; const k = go.length; if (k) some(); return k; }
  // (one that's landed on its side or its back: clear of the walls, not a seat till it's stood up again, and what you walk round is the shape of it lying there. It's written into the room before that's worked out: settle)
  tipped(e) { const C = this.C, m = e.mesh, up = _b.set(0, 1, 0).applyQuaternion(m.quaternion); if (up.y > 0.9) return null; const [w, a, b, h] = e.B, back = Math.abs(_a.set(1, 0, 0).applyQuaternion(m.quaternion).y) < 0.5, D = back ? b - a : w * 2, H = h - FLOOR, c = this.L.centreOf(e, V()), y0 = c.y - D / 2, ry = Math.atan2(up.x, up.z) - CLUB.ry, at = c.clone(); if (y0 < 0.2 && C.club.push(at, 0.3)) { m.position.x += at.x - c.x; m.position.z += at.z - c.z; m.updateMatrixWorld(true); } const p = C.local(at, V());
    return () => { const [s, t] = e.solid; if (s) { const q = s.q; q.x = p.x; q.z = p.z; q.ry = ry; q.c = Math.cos(ry); q.s = Math.sin(ry); q.hw = (back ? w * 2 : b - a) / 2 - 0.03; q.hd = H / 2 - 0.03; q.r = Math.hypot(q.hw, q.hd); q.y0 = y0; q.y1 = y0 + D; } if (t) t.q.y1 = -9; e.s.x = at.x; e.s.z = at.z; e.s.gone = true; e.moved = true; }; }
  // (walked through from now on: nobody's ever shut in by what's landed round them)
  ghost(e) { if (e.moved) for (const o of e.solid) o.q.y1 = -9; }
  // (each one's shape got out ready, one at a time, before it's wanted all at once. False when there's none left to do)
  early() { const e = this.all.find(e => !e.part && !(e.none > 3)); if (!e) return false; e.part = this.shape(e); if (!e.part) e.none = (e.none || 0) + 1; return true; }
  // (all of them like that, on the side, in small steps: step() waits its turn. It stops if one's been picked up or knocked over meanwhile, and carries on from there the next time it's asked)
  async soon(step) { for (const e of this.all) { if (e.part || e.none > 3) continue; if (this.out.size || !this.C.lift.ok) return; const [w, a, b, h] = e.B, L = this.C.lift, p = await L.finds(PIECE(e.i), { x: e.at0[0], z: e.at0[1], yaw: e.yaw, w: w + 0.004, a: a - 0.004, b: b + 0.004, y0: 0, y1: h + 0.01 }); if (!L.ok) return;
    if (!p) { e.none = (e.none || 0) + 1; continue; } if (e.part || this.out.size) { const i = L.parts.indexOf(p); if (i >= 0) L.parts.splice(i, 1); p.dispose(); continue; } e.part = p; await step(); if (L.ok && !p.mesh) p.make(); await step(); } }
  // nobody's got a chair through them: the one you're carrying's kept off them, and one that's thrown comes off them (an "oi", never a neighbour on the floor)
  clear(e, dt) {
    const L = this.L, c = L.centreOf(e, _a), half = (e.B[3] - FLOOR) / 2; if (e.vel && this.C.club.within(c)) { _b.copy(c); if (this.C.club.bounce(c, e.vel, 0.25)) { e.mesh.position.x += c.x - _b.x; e.mesh.position.z += c.z - _b.z; e.mesh.updateMatrixWorld(true); } if (e.lie) { const top = this.C.club.roof(c.x, c.z) - half * 0.8; if (c.y > top) { e.mesh.position.y -= c.y - top; e.mesh.updateMatrixWorld(true); if (e.vel.y > 0) e.vel.y *= -0.35; } } }      // (off the walls and the tables: it's wider than most of what's thrown. And off the ceiling; not if it's up on the roof)
    _at.copy(c);
    if (e.lie) { const h = this.C.g.player.head, x = c.x - h.x, z = c.z - h.z, l = Math.hypot(x, z), R = 0.62; if (l < R && l > 1e-4 && c.y - half < h.y + 0.1) { const k = R - l; e.mesh.position.x += x / l * k; e.mesh.position.z += z / l * k; e.mesh.updateMatrixWorld(true); c.x += x / l * k; c.z += z / l * k; if (e.vel) { const vn = (e.vel.x * x + e.vel.z * z) / l; if (vn < 0) { e.vel.x -= x / l * vn * 1.3; e.vel.z -= z / l * vn * 1.3; } } } }      // (blown over: never on top of you)
    for (const w of this.C.people()) { if (!w.rag || !w.rag.root || Math.abs(w.pos.x - c.x) > 1.6 || Math.abs(w.pos.z - c.z) > 1.6) continue; let deep = 0, nx = 0, nz = 0, part = null;
      for (const q of w.rag.list) { const b = q.body.position; if (Math.abs(b.y - c.y) > half + 0.05) continue; const dx = c.x - b.x, dz = c.z - b.z, d = Math.hypot(dx, dz), g = (q.radius || 0.1) + 0.22 - d; if (g > deep) { deep = g; const k = d > 0.01 ? 1 / d : 0; nx = k ? dx * k : 1; nz = dz * k; part = q; } }
      if (!part) continue; const local = !this.C.g.cast.includes(w); if (e.vel) { const vn = e.vel.x * nx + e.vel.z * nz; if (local && vn < -1.2 && !(e.hit && e.hit.has(w))) { (e.hit || (e.hit = new Set())).add(w); this.C.g.sfx('thud', c, 0.5); w.hitBy(part, c.clone(), e.vel.clone().multiplyScalar(0.8), false); } if (!local && vn < -1.2) continue; if (vn < 0) { e.vel.x -= nx * vn * 1.25; e.vel.z -= nz * vn * 1.25; } }
      e.mesh.position.x += nx * deep; e.mesh.position.z += nz * deep; e.mesh.updateMatrixWorld(true); c.x += nx * deep; c.z += nz * deep; }
    // (and shoved out of somebody's way, it's still on its own side of the wall: the walls were asked about before the shove, not after)
    if (e.vel && (c.x !== _at.x || c.z !== _at.z)) { _b.copy(c); this.C.club.keep(c, e.vel, 0.15, _at); if (!c.equals(_b)) { e.mesh.position.add(c).sub(_b); e.mesh.updateMatrixWorld(true); } } }
  update(dt) {
    const L = this.L; if (!L) return; let one = false; for (const e of this.out) { if (e.vel || e.heldBy || L.held === e || L.flying.has(e)) { this.clear(e, dt); continue; } if (!one) { one = true; this.settle(e); } }      // (one of them put back into the room a picture: after a bang half a dozen land at once. The rest are drawn where they lie till it's their turn)
    if ((this.due -= dt) > 0) return; this.due = 0.4; const g = this.C.g, me = g.player.head; for (const e of this.all) { if (this.out.has(e)) continue; const near = Math.abs(e.mesh.position.x - me.x) < 9 && Math.abs(e.mesh.position.z - me.z) < 9, on = near && !(g.player.seated && g.player.seat === e.s) && (e.s.gone || !g.seats.taken(e.s, 'me')), i = L.list.indexOf(e); if (on === i >= 0) continue; if (on) L.list.push(e); else L.list.splice(i, 1); } }
  reset() { for (const e of this.all) if (e.moved || this.out.has(e)) this.home(e); }
  dispose() { const L = this.L; for (const e of this.all) { if (this.C.lift.ok && (e.moved || this.out.has(e))) this.home(e); else { if (L.held === e) L.drop(); if (e.heldBy) L.releaseVR(e.heldBy); L.flying.delete(e); e.mesh.removeFromParent(); this.stood(e); Object.assign(e.s, e.seat0, { gone: false, moved: false }); } delete e.s.home; const i = L.list.indexOf(e); if (i >= 0) L.list.splice(i, 1); } this.all.length = 0; this.out.clear(); for (const g of this.geo.values()) g.dispose(); if (this.mat) this.mat.dispose(); }
}
