// cannon-es physics world for the ragdolls (Tommy) and Ronnie's hands.
// Food keeps its own lightweight physics (foods.js); this world is only
// for things that need real joints and contacts.
import * as CANNON from 'cannon-es';
import { ROOM } from './config.js';
import { quicker } from './physfast.js';      // (the same sums, with none of the ones that can't matter)

// Collision groups. Each character gets its own bit (so different characters
// collide with each other, but a character's own limbs don't jam together).
export const GROUP = { STATIC: 1, RAGDOLL: 2, HAND: 4, CHARS: 0x7ff0, LLEG: 1 << 15, RLEG: 1 << 16 };
let nextChar = 0;
// (somebody who's only here for a moment (xmas/practise.js) doesn't use up a turn: the family's are one after another, so no two of them share one)
export function outOfTurn(n, make) { const was = nextChar; nextChar = n; try { return make(); } finally { nextChar = was; } }
export function characterGroup() { const g = 1 << (4 + (nextChar++ % 11)); return { group: g, mask: GROUP.STATIC | GROUP.HAND | (GROUP.CHARS & ~g) }; }

// A house that's done with: cannon keeps a pile of old "these two are touching" notes to use again, shared by every world there'll ever be, and each
// still names the last two bodies it was about: one was enough to keep a person, and so the whole of the last house, in memory till it was next used.
export function forget(world) {
  const np = world.narrowphase; for (const list of [np.contactPointPool, np.frictionEquationPool, world.contacts, world.frictionEquations]) for (const e of list) { e.bi = e.bj = null; e.si = e.sj = null; }
  world.contacts.length = world.frictionEquations.length = 0; world.addBodyEvent.body = world.removeBodyEvent.body = null;
}
export function createPhysics(room, slow = false) {      // (slow: what's solid in the house isn't in yet: it's put in a bit at a time by whoever asked (.fill, pace.js slowly()), behind the headset's hallway)
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.81, 0) });
  world.broadphase = new CANNON.SAPBroadphase(world);
  // Only test pairs where something can actually be pushed. cannon-es skips static-with-static, but a character being
  // animated (kinematic bodies) was still tested against the floor, the walls, every bit of furniture and every other
  // character, every step: contacts between two things neither of which can move change nothing (their equations have
  // no mass on either side), and they were most of the game's whole per-frame cost on a phone. Ragdolls (dynamic)
  // collide with everything exactly as before.
  { const DYN = CANNON.Body.DYNAMIC, base = CANNON.Broadphase.prototype.needBroadphaseCollision;
    world.broadphase.needBroadphaseCollision = function (a, b) { if ((a.type & DYN) === 0 && (b.type & DYN) === 0) return false; return base.call(this, a, b); }; }
  world.allowSleep = false;
  world.solver.iterations = 16;
  world.defaultContactMaterial.friction = 0.6;
  world.defaultContactMaterial.restitution = 0.05;
  world.defaultContactMaterial.contactEquationStiffness = 1e7;
  world.defaultContactMaterial.contactEquationRelaxation = 4;
  quicker(world);

  const addStatic = (shape, x, y, z, quat = null, lazy = false) => {
    const b = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC, collisionFilterGroup: GROUP.STATIC, collisionFilterMask: GROUP.RAGDOLL | GROUP.CHARS });
    b.addShape(shape);
    b.position.set(x, y, z);
    if (quat) b.quaternion.copy(quat);
    if (lazy) addLazy(b, shape.halfExtents); else world.addBody(b);
    return b;
  };
  // Big levels have thousands of furniture boxes. Only the ones near something that moves are kept in the
  // physics world (checked a few times a second), so hitting people stays smooth however detailed the place is.
  const CELL = 2, grid = new Map(), lazy = [], live = new Set();
  const addLazy = (b, he) => { const e = { b, x0: b.position.x - he.x, x1: b.position.x + he.x, z0: b.position.z - he.z, z1: b.position.z + he.z };
    lazy.push(e); for (let i = Math.floor(e.x0 / CELL); i <= Math.floor(e.x1 / CELL); i++) for (let j = Math.floor(e.z0 / CELL); j <= Math.floor(e.z1 / CELL); j++) { const k = i + ',' + j; (grid.get(k) || grid.set(k, []).get(k)).push(e); } };
  let refreshT = 0;
  const refresh = () => {
    const want = new Set(), R = 1.6;
    for (const body of world.bodies) { if (body.type !== CANNON.Body.DYNAMIC || body.sleepState === CANNON.Body.SLEEPING) continue; const p = body.position;      // (only things the physics is actually moving need the furniture)
      for (let i = Math.floor((p.x - R) / CELL); i <= Math.floor((p.x + R) / CELL); i++) for (let j = Math.floor((p.z - R) / CELL); j <= Math.floor((p.z + R) / CELL); j++) {
        const list = grid.get(i + ',' + j); if (!list) continue;
        for (const e of list) if (p.x > e.x0 - R && p.x < e.x1 + R && p.z > e.z0 - R && p.z < e.z1 + R) want.add(e); } }
    for (const e of live) if (!want.has(e)) { world.removeBody(e.b); live.delete(e); }
    for (const e of want) if (!live.has(e)) { world.addBody(e.b); live.add(e); }
  };

  // floor, ceiling and four walls (planes face into the room)
  const B = room.bounds || { x0: -ROOM.w / 2, x1: ROOM.w / 2, z0: -ROOM.d / 2, z1: ROOM.d / 2, y1: ROOM.h };
  const q = (ax, ay, az, ang) => new CANNON.Quaternion().setFromAxisAngle(new CANNON.Vec3(ax, ay, az), ang);
  addStatic(new CANNON.Plane(), 0, 0, 0, q(1, 0, 0, -Math.PI / 2));
  addStatic(new CANNON.Plane(), 0, B.y1, 0, q(1, 0, 0, Math.PI / 2));
  addStatic(new CANNON.Plane(), 0, 0, B.z0, null);
  addStatic(new CANNON.Plane(), 0, 0, B.z1, q(0, 1, 0, Math.PI));
  addStatic(new CANNON.Plane(), B.x0, 0, 0, q(0, 1, 0, Math.PI / 2));
  addStatic(new CANNON.Plane(), B.x1, 0, 0, q(0, 1, 0, -Math.PI / 2));

  // furniture: solid blocks + the surfaces food can sit on
  const fill = (function* () { let n = 0; for (const b of room.blockers.slice()) {
    if (b.car) continue; if (!(++n & 31)) yield;      // (a car's real shape is in the colliders)
    const h = b.y1 ?? 0.5;
    addStatic(new CANNON.Box(new CANNON.Vec3((b.x1 - b.x0) / 2, h / 2, (b.z1 - b.z0) / 2)), (b.x0 + b.x1) / 2, h / 2, (b.z0 + b.z1) / 2, null, true);
  }
  for (const c of room.colliders.slice()) { if (!(++n & 31)) yield;
    addStatic(new CANNON.Box(new CANNON.Vec3((c.max.x - c.min.x) / 2, (c.max.y - c.min.y) / 2, (c.max.z - c.min.z) / 2)),
      (c.min.x + c.max.x) / 2, (c.min.y + c.max.y) / 2, (c.min.z + c.max.z) / 2, null, true);
  } })(); if (!slow) for (const _ of fill);

  let acc = 0;
  const STEP = 1 / 90;
  // IN A HEADSET a step's as long as the picture (step(), below), and people's joints are stiffened for one length of step (ragdoll.js: 1/90 s), so
  // for another they're set again. Known by how stiff they were made: nothing else in here is set like that. slack: how far out before it's worth it
  let evened = false;      // (it's had a headset's step: from then on an ordinary one looks at the joints too, for any that were out of the world when it changed back)
  const ours = (c) => { const e = c.equations[0]; return !!e && Math.abs(e.a * STEP * 13 / 4 - 1) < 1e-6 && Math.abs(e.eps * STEP * STEP * 5e7 * 13 / 4 - 1) < 1e-6; };      // (what setSpookParams(5e7, 3, STEP) gives)
  const tune = (h) => { for (const c of world.constraints) { if (c.stiff === undefined) c.stiff = ours(c) ? STEP : 0; if (c.stiff && Math.abs(c.stiff - h) > h * 0.04) { c.stiff = h; for (const eq of c.equations) eq.setSpookParams(5e7, 3, h); } } };
  // HELD BY THE ARM, AND WEDGED IN A CROWD. People stood about are moved by their animation, so to the physics they're as solid as a wall, and a
  // hand pulls as hard as it takes: with neither ever giving way, the arm in between was pulled over a metre long and shook. So once somebody
  // held by the arm is up against somebody else and their joints are really coming apart (15 cm; all of it by 30), the hand and that somebody
  // both ease off, down to so many newtons. Otherwise nothing's changed: a swing or a throw is as strong as ever, and so is any other hold.
  // (in here a limit's a push over one step: newtons times its length)
  const PULL = 2000, PUSH = 1500, FULL = 4000, solve = world.solver.solve, _pa = new CANNON.Vec3(), _pb = new CANNON.Vec3(); let evenNow = false; const eased = [];
  const byArm = (b) => { const p = b.ragdoll && b.ragdoll.parts; return !!p && (b === p.lArmL.body || b === p.lArmR.body || b === p.uArmL.body || b === p.uArmR.body); };
  const apart = (who) => { let m = 0; for (const c of world.constraints) if (c.pivotA && c.bodyA.ragdoll === who && c.bodyB.ragdoll === who) { c.bodyA.pointToWorldFrame(c.pivotA, _pa); c.bodyB.pointToWorldFrame(c.pivotB, _pb); m = Math.max(m, _pa.distanceTo(_pb)); } return m; };
  const ease = (h) => {
    while (eased.length) { const [e, f] = eased.pop(); e.maxForce = f; if (e.minForce < 0) e.minForce = -f; }      // (put back first, every time: contacts are used again, for anything)
    if (evenNow) for (const c of world.constraints) { if (c.bodyA.collisionFilterGroup !== GROUP.HAND || !byArm(c.bodyB)) continue; const who = c.bodyB.ragdoll, k = Math.min(1, (apart(who) - 0.15) / 0.15); if (k <= 0) continue; let on = false; const to = (e, n) => { eased.push([e, e.maxForce]); e.maxForce = FULL * Math.pow(n * h / FULL, k); if (e.minForce < 0) e.minForce = -e.maxForce; };
      for (const e of world.contacts) { const a = e.bi.ragdoll, b = e.bj.ragdoll, up = a === who && b ? e.bj : b === who && a ? e.bi : null; if (up && up.type === CANNON.Body.KINEMATIC) { on = true; to(e, PUSH); } }
      if (on) for (const e of c.equations) to(e, PULL); }
  };
  world.solver.solve = function (h, w) { if (evenNow || eased.length) ease(h); return solve.call(this, h, w); };
  // something that was solid has gone (a chair picked up): drop its block from the world
  const removeBox = (x0, x1, z0, z1) => {
    for (let i = lazy.length - 1; i >= 0; i--) { const e = lazy[i]; if (Math.abs(e.x0 - x0) < 1e-3 && Math.abs(e.x1 - x1) < 1e-3 && Math.abs(e.z0 - z0) < 1e-3 && Math.abs(e.z1 - z1) < 1e-3) {
      if (live.has(e)) { world.removeBody(e.b); live.delete(e); } lazy.splice(i, 1);
      for (const list of grid.values()) { const j = list.indexOf(e); if (j >= 0) list.splice(j, 1); } } }
  };
  // ...and back again (the beer garden's patio furniture, put back after the Boss Fight)
  // (y0: how far off the floor it starts, for what's left over a hole in a wall: hero/smash.js)
  const addBox = (x0, x1, z0, z1, h = 0.5, y0 = 0) => addStatic(new CANNON.Box(new CANNON.Vec3((x1 - x0) / 2, (h - y0) / 2, (z1 - z0) / 2)), (x0 + x1) / 2, (h + y0) / 2, (z0 + z1) / 2, null, true);
  return {
    world, removeBox, addBox, fill,
    step(dt, even = false) {
      if ((refreshT -= dt) <= 0) { refreshT = 0.15; refresh(); }
      let n = 0;
      // IN A HEADSET, just as much as this picture needs: one step the length of the picture (two if it came late, three at the very most). At
      // ninety steps a second and 72 pictures, every fourth picture did two steps and the rest one: whoever you were carrying juddered in your
      // hand, and that picture cost twice as much. And a late one did three, which made the next one late too
      // (the joints are tuned to the length of the step, and the solver's given longer over it: 28 goes at one step costs about what 16 at one and a quarter did)
      if (even) { const d = Math.min(dt, 0.05); acc = 0; if (d < 0.002) return 0; n = Math.max(1, Math.min(3, Math.round(d * 72 + 0.1))); evened = evenNow = true; tune(d / n); world.solver.iterations = 28; for (let i = 0; i < n; i++) world.step(d / n); evenNow = false; return n; }
      if (evened) { tune(STEP); world.solver.iterations = 16; }
      // fixed timestep so the ragdoll behaves the same at 72fps, 90fps or on a phone
      acc += Math.min(dt, 0.05);
      while (acc >= STEP && n < 3) { world.step(STEP); acc -= STEP; n++; }
      if (n === 3) acc = 0;                     // (never more than 3 catch-up steps a frame: no spiral when lots of people go flying)
      return n;
    },
    STEP,
    // somebody's arm held the way a hand in the headset holds it, by a hand that isn't there: for practising (main.js, rehearse). Gives back what lets go
    grip(part) { const q = part.body.position, b = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionFilterGroup: GROUP.HAND, collisionFilterMask: 0 }); b.addShape(new CANNON.Sphere(0.03)); b.position.set(q.x, q.y, q.z); const j = new CANNON.PointToPointConstraint(b, new CANNON.Vec3(), part.body, new CANNON.Vec3(), 4000);
      world.addBody(b); world.addConstraint(j); return () => { world.removeConstraint(j); world.removeBody(b); }; },
  };
}
