// THE FAMILY ON THE SAND (the secret mode): once they're out of the car at the beach party they're really there, the same people as anywhere else: slap them, shove past them, get hold of
// them and drag, carry or throw them, chuck something at them; down they go, up they get, they've something to say about it, and it's back to the dancing. For as long as you stay.
// (They used to be stood in Nan's front room with only a picture of them on the beach, so your hands went straight through.)
//
//   folk.add(c, p)       c: one of the cast; p { x, z, yaw }: where they've got out        folk.update(dt)   each picture
//   folk.drop(c)         they're not on the sand any more (riders.js puts them back at Nan's)        folk.stop()   none of them are
//   folk.idle(c)         on their feet with nothing on: they could dance
//
// WHAT'S DIFFERENT OUT HERE. Everything about a person in the game belongs to Nan's: her walls, her way about the rooms, a flat floor at nothing. So while they're on the sand each of them has
//   their own edges      no map of rooms to find a way by; kept on the sand, out of the stage and the presents by the same things that keep you out (the park, and leap_shore.js)
//   their own ground     the sand's up to 60 cm BELOW that flat floor, and slopes. The floor's not there for them; a bit of the slope they're over is
// and it's all put back as it was when they go. None of it touches anybody else.
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { FLOOR, Ragdoll } from '../../ragdoll.js';
import { GROUP } from '../../physics.js';

const LIFT = 2, FAR = 2.4, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a)), Z = new THREE.Vector3(0, 0, 1), _n = new THREE.Vector3(), _q = new THREE.Quaternion(), _at = { x: 0, z: 0 };
let under = null; const lifted = (x, z) => (under ? under(x, z) || 0 : 0) + LIFT;      // (the floor as it is, two metres up: see net())
const own = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return () => { if (d) Object.defineProperty(o, k, d); else delete o[k]; }; };

export class SandFolk {
  constructor(g, o) { this.g = g; this.o = o; this.L = []; this.t = 0; }      // (o: { held(c), letGo(c), driving() })
  get on() { return this.L.length > 0; }
  get park() { return this.g.room.park; }
  of(c) { for (const s of this.L) if (s.c === c) return s; return null; }
  idle(c) { return c.state === 'idle' && !c.down && c.rag.mode === 'anim' && !c.glide && !c.seated; }
  ground(x, z) { return this.park ? this.park.ground(x, z) : 0; }

  // ---------------------------------------------------------------- one of them's got out
  add(c, p) {
    if (this.of(c)) this.drop(c); const g = this.g, room = g.room, park = this.park, r = c.rag, s = { c, p: { ...p }, good: { x: p.x, z: p.z }, back: [own(c, 'room'), own(c, 'update'), own(c, 'stayPut'), own(r, 'constrain'), own(r, 'floorNet')], tries: 0, was: false, lookT: 0 };
    const B = room.bounds || {}, O = park && park.outer || B, R = c.room = Object.create(room); R.nav = null; R.bounds = { ...B, x0: Math.min(O.x0, p.x - 70), x1: Math.max(O.x1, p.x + 70), z0: Math.min(O.z0, p.z - 70), z1: Math.max(O.z1, p.z + 70) };
    r.constrain = (root) => { if (c.seated || c.glide || !park) return; const q = park.good; park.good = s.good; park.push(root, 0.2); s.good = park.good || s.good; park.good = q; };
    r.floorNet = () => this.net(r); const up = c.update; c.update = (dt, ctx) => { up.call(c, dt, ctx); const at = c.pos; c.fx.position.y = this.ground(at.x, at.z); };      // (their shadow, and the stars round their head)
    // the bit of sand under them, for when they're down on it; and every part of them told it's that they lie on, not Nan's floor nor inside her walls
    const S = s.sand = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC, collisionFilterGroup: GROUP.STATIC, collisionFilterMask: GROUP.RAGDOLL | GROUP.CHARS }); S.addShape(new CANNON.Plane()); S.sandy = S; this.sort(); g.physics.world.addBody(S);
    for (const q of r.list) { const b = q.body, was = b.local; b.local = true; b.sandy = S; s.back.push(() => { b.local = was; delete b.sandy; }); }
    g.onFeet(c, p.x, p.z, p.yaw); this.still(c); c.faceYaw = p.yaw; c.sandy = true; this.L.push(s); this.lie(s); return s;
  }
  still(c) { c.active = false; c.stayPut = true; c.nextMove = 1e9; if (!c.life || c.life.k !== 'none' || c.life.until < 1e11) c.life = { k: 'none', until: 1e12 }; }
  // who can lie on what: somebody on the sand only on their own bit of it, and nobody else on that
  sort() { const w = this.g.physics.world, B = w.broadphase; if (B.sandy) return; B.sandy = true; const was = B.needBroadphaseCollision;
    B.needBroadphaseCollision = function (a, b) { const A = a.sandy, C = b.sandy; if (A || C) { if (A === a) { if (C !== a) return false; } else if (C === b) { if (A !== b) return false; } else if (a.shapes[0] instanceof CANNON.Plane || b.shapes[0] instanceof CANNON.Plane) return false; } return was.call(this, a, b); }; }
  // that bit of it put where they are, tipped as the beach is there
  lie(s) { const b = s.c.rag.parts.pelvis.body.position, x = b.x, z = b.z, e = 0.4, y = this.ground(x, z), S = s.sand; _n.set(this.ground(x - e, z) - this.ground(x + e, z), 2 * e, this.ground(x, z - e) - this.ground(x, z + e)).normalize(); if (_n.y < 0.85) _n.set(0, 1, 0); _q.setFromUnitVectors(Z, _n);
    S.position.set(x, y, z); S.quaternion.set(_q.x, _q.y, _q.z, _q.w); S.aabbNeedsUpdate = true; S._pl = { x: _n.x, y: _n.y, z: _n.z, d: _n.x * x + _n.y * y + _n.z * z }; }      // (_pl: what physfast.js keeps of it)
  // the net under them (ragdoll.js floorNet) takes anything 30 cm below nothing to have gone through the floor, and most of the beach is: so it's worked out two metres up, them and the sand
  net(r) { const L = r.list, F = FLOOR.at; under = F; FLOOR.at = lifted; for (const p of L) p.body.position.y += LIFT; try { Ragdoll.prototype.floorNet.call(r); } finally { for (const p of L) p.body.position.y -= LIFT; FLOOR.at = F; under = null; } }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    if (!this.L.length || !(dt > 0)) return; this.t += dt; const D = this.o.driving(), car = D && D.now, me = this.g.player.head; if (car && Math.abs(D.goes || 0) > 0.5 && Math.abs(car.v) < 2.2) this.aside(car, D.goes);
    for (const s of this.L) { const c = s.c, r = c.rag; this.still(c);
      if (r.mode === 'ragdoll') { if (c.habit && this.g.life) this.g.life.habits.stop(c); s.was = true; s.tries = 0; this.lie(s); this.keep(s); continue; }
      if (c.state === 'walk') continue; if (!this.idle(c) || this.o.held(c)) continue;
      // up again, or shoved along: back to where they were dancing. Can't get there? Here'll do
      const x = s.p.x - r.root.x, z = s.p.z - r.root.z, d = Math.hypot(x, z); if (s.was) { s.was = false; s.wait = 0.8; } if (s.wait > 0) { s.wait -= dt; continue; }
      if (d > (s.tries ? 0.6 : FAR)) { if (s.tries++ < 3) { c.faceYaw = null; c.goTo(s.p.x, s.p.z, 1.1); continue; } s.p.x = r.root.x; s.p.z = r.root.z; } s.tries = 0;
      // which way they're facing: you, if you're on your feet and not far off; or the car
      if ((s.lookT -= dt) > 0) continue; s.lookT = 0.5 + Math.random() * 0.4; if (c.habit && !car) continue; const near = !car && Math.hypot(me.x - r.root.x, me.z - r.root.z) < 9, y = near ? Math.atan2(me.x - r.root.x, me.z - r.root.z) : s.p.yaw; if (c.faceYaw === null || c.faceYaw === undefined || Math.abs(turnTo(y - c.faceYaw)) > 0.4) c.faceYaw = y; } }
  // flying, being dragged about, lying there: kept on the beach, and out of what's stood on it, a part at a time
  keep(s) { const P = this.park, H = P && P.shore; if (!P) return; for (const q of s.c.rag.list) { const p = q.body.position, v = q.body.velocity, r = Math.min(0.14, (q.radius || 0.08) * 0.8); if (!H || !H.mine(p.x, p.z)) { P.bounce(p, v, r); continue; } if (p.y > this.ground(p.x, p.z) + 2.6) continue;
    _at.x = p.x; _at.z = p.z; const g = P.good; P.good = s.good; if (H.push(_at, r) === 2) { const dx = _at.x - p.x, dz = _at.z - p.z, l = Math.hypot(dx, dz); if (l > 1e-5 && l < 1.5) { const n = (v.x * dx + v.z * dz) / l; if (n < 0) { v.x -= dx / l * n * 1.35; v.z -= dz / l * n * 1.35; } p.x = _at.x; p.z = _at.z; } } else { s.good.x = p.x; s.good.z = p.z; } P.good = g; } }
  // you're off in the car and they're stood in front of it: everybody right in front of it hops to one side, all at once. (Coming at them at any speed, they've no chance: car_family.js)
  aside(car, way) { const C = car.C, s = Math.sin(car.ry), k = Math.cos(car.ry), g = Math.sign(way); for (const q of this.L) { const c = q.c; if (!this.idle(c) || (q.asideT || 0) > this.t) continue; const dx = c.rag.root.x - car.x, dz = c.rag.root.z - car.z, lx = dx * k - dz * s, lz = (dx * s + dz * k) * g; if (lz < 0 || lz > C.L / 2 + 3.5 || Math.abs(lx) > C.W / 2 + 0.6) continue;
    q.asideT = this.t + 2.5; const H = this.g.life && this.g.life.habits; if (c.habit && H) H.stop(c); const m = (lx < 0 ? -1 : 1) * (C.W / 2 + 1.2) - lx; q.p.x = c.rag.root.x + k * m; q.p.z = c.rag.root.z - s * m; c.faceYaw = null; c.goTo(q.p.x, q.p.z, 1.6); } }

  // ---------------------------------------------------------------- and that's them done
  drop(c) { const i = this.L.findIndex(s => s.c === c); if (i < 0) return; const s = this.L[i]; this.L.splice(i, 1); this.o.letGo(c); for (const f of s.back) f(); this.g.physics.world.removeBody(s.sand); c.sandy = false; c.fx.position.y = 0; }
  stop() { while (this.L.length) this.drop(this.L[0].c); }
}
