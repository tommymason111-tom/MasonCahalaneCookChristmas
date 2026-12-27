// Tewkes Road: THINGS THAT OPEN. Cupboard doors on their hinges, drawers that slide out, a lid that lifts; each its own
// little mesh (like the doors in sandybay_garden.js: tap / click to open or shut, grab the handle in VR and pull), and
// what's inside them merged in with the room (plates, tins, towels, clothes on a rail...): nothing opens on to a blank box.
// A cupboard left open swings itself shut after a while (so nobody's left walking into an open door all evening).
//   cabDoor(scene, o)   a side-hinged leaf (o: name, hinge [x, y, z], along [ax, az] (hinge -> the far edge), out [ox, oz]
//                       (the way it opens), w, h, t, col, panel, knob)
//                       (drop: how far it drops down, in radians, hinged along its bottom edge instead: an oven's door)
//   SlideDrawer         a drawer: its front at `at` (the middle of the front's face), sliding out along `out` (look: 'bare': no front, only the box: a remade front goes on)
//   LidHinge            a lid hinged along its back edge (the toolbox)
import * as THREE from 'three';
import { onLeave } from '../pace.js';
import { SwingDoor } from './sandybay_garden.js';
import { part, merge, vcLambert } from '../geo.js';
import { has as hasThing, size as sizeOf, parts as thingParts } from '../things.js';
import { has, stand } from './stand.js';
import { cabFront } from './tewkes_looks.js';
import { of } from '../finish.js';
import { cottageFront, drawerFront, shadeIn, roomDoor, hangKnobs } from './fittings.js';

const _r = new THREE.Ray(), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _b = new THREE.Box3(), _q = new THREE.Quaternion();
const AUTO = 25;      // (seconds an untouched cupboard stays open)
// while a door or drawer is open or moving it's never culled (its bounds were worked out shut, inside the scaled level)
const cull = (g, moving) => { if (g.userData.cullOff === moving) return; g.userData.cullOff = moving; g.traverse(o => { if (o.isMesh) o.frustumCulled = !moving; }); };

// a cupboard door: a SwingDoor that eases and closes itself after a while
export class CabDoor extends SwingDoor {
  constructor(scene, o) { super(scene, o); this.speed = o.speed ?? 6; this.openT = 0; }
  update(dt) {
    if (!this.drag) { const d = this.target - this.angle; if (Math.abs(d) > 1e-4) { this.angle += d * Math.min(1, dt * this.speed); this.group.rotation.y = this.angle; } }
    if (this.isOpen && !this.drag) { if ((this.openT += dt) > AUTO) { this.close(); this.openT = 0; } } else this.openT = 0;
    cull(this.group, !!this.drag || Math.abs(this.angle - this.closed) > 0.01 || Math.abs(this.target - this.closed) > 0.01);
  }
}

// an oven's door: hinged along its bottom edge, it drops down toward you till it's flat (`t`: 0 shut, 1 right down)
export class DropDoor extends SwingDoor {
  constructor(scene, o) { super(scene, o); this.drops = true; this.t = 0; this.target = 0; this.openT = 0; this.fall = o.fall ?? 1.54; this.fz = o.fz ?? 1;
    this.th = o.t ?? 0.03; this.q0 = this.group.quaternion.clone(); this.q1 = this.q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), this.fz * this.fall)); }
  toggle() { this.target = this.target > 0.5 ? 0 : 1; this.openT = 0; return this; }
  open() { this.target = 1; } close() { this.target = 0; }
  get isOpen() { return this.t > 0.1; }
  turn() { this.group.quaternion.slerpQuaternions(this.q0, this.q1, this.t); }
  rayHit(ray) {
    this.group.updateMatrixWorld(true); _r.copy(ray).applyMatrix4(_m.copy(this.group.matrixWorld).invert());
    _b.min.set(0, 0, -this.th / 2 - 0.02); _b.max.set(this.w, this.h, this.th / 2 + 0.02);
    const p = _r.intersectBox(_b, _v); return p ? p.applyMatrix4(this.group.matrixWorld).distanceTo(ray.origin) : Infinity;
  }
  update(dt) {
    if (!this.drag) { const d = this.target - this.t; if (Math.abs(d) > 1e-4) { this.t += d * Math.min(1, dt * 5); this.turn(); } }
    if (this.isOpen && !this.drag) { if ((this.openT += dt) > AUTO) { this.close(); this.openT = 0; } } else this.openT = 0;
    cull(this.group, !!this.drag || this.t > 0.005 || this.target > 0.005);
  }
  // (pulled down by hand: as far as the hand's gone out from the hinge)
  follow(p) { _v.set(p.x, p.y, p.z).sub(this.group.position).applyQuaternion(_q.copy(this.q0).invert()); this.t = this.target = Math.max(0, Math.min(1, Math.atan2(_v.z * this.fz, _v.y) / this.fall)); this.turn(); }
}

// a turned knob, stood off the face at `at`: its little back plate, a waisted neck, a rounded mushroom top (one shape, as many triangles as a ball on a stick)
const soft = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), 0.5);      // (a panel's own colour, half way to its frame's: the bevel round it does the rest)
const KNOB = [[0.0155, 0], [0.0155, 0.0022], [0.0140, 0.0036], [0.0088, 0.0062], [0.0080, 0.0130], [0.0092, 0.0200], [0.0160, 0.0265], [0.0188, 0.0320], [0.0184, 0.0385], [0.0130, 0.0445], [0.0001, 0.0470]].map(p => new THREE.Vector2(...p));
function turnedKnob(add, col, at, fz) { add(new THREE.LatheGeometry(KNOB, 12), col, at, [fz * Math.PI / 2, 0, 0]); }

export function cabDoor(scene, { name = 'a cupboard', hinge, along, out, w, h, t = 0.02, col = 0xeee6cc, panel = 0xe2d9bc, knob = 0x1a1a1a, glass = null, look = 'shaker', open = 1.7, build = null, handleAt = null, drop = 0 }) {
  const closed = Math.atan2(-along[1], along[0]);
  // which way round it swings: the far edge heads toward `out`
  const s = (-Math.sin(closed) * out[0] - Math.cos(closed) * out[1]) > 0 ? 1 : -1;
  // the leaf's own +z must face out when shut (its knob side): with a hinge on the right the leaf is flipped, so the knob goes on -z
  const fz = (Math.sin(closed) * out[0] + Math.cos(closed) * out[1]) >= 0 ? 1 : -1; let SHADE = null, KNOBS = null;
  const door = new (drop ? DropDoor : CabDoor)(scene, { name, hinge, w, h, t, closed, fz, fall: drop, open: closed + s * open, handle: handleAt ? [handleAt[0], handleAt[1], fz * handleAt[2]] : [w - 0.05, h / 2, fz * 0.04], glass,
    build: (add) => { if (build) return build(add, fz);
      // (the kitchen's: an arched panel of boards, a birdcage knob on the frame, low on a cupboard up on the wall; its hinges on the inside, seen when it's open)
      if (look === 'cottage') { const f = cottageFront(w - 0.004, h, t, { n: h < 0.35 ? 0 : Math.max(2, Math.round((w - 0.11) / 0.062)), insY: Math.min(0.055, h * 0.2) }), q = [0, fz > 0 ? 0 : Math.PI, 0]; SHADE = f.shade; of('paint', () => add(f.geo, col, [w / 2, h / 2, 0], q));
        KNOBS = [[[w - 0.0295, h > 0.5 ? (hinge[1] > 1.2 ? 0.085 : h - 0.085) : h / 2, fz * t / 2], fz > 0 ? 0 : Math.PI]]; of('metal', () => { for (const y of [0.09, h - 0.09]) { if (h < 0.35 && y > h / 2) continue; add(new THREE.CylinderGeometry(0.0175, 0.0175, 0.003, 12), 0x9a9ea2, [0.024, y, -fz * (t / 2 + 0.001)], [Math.PI / 2, 0, 0]); add(new THREE.BoxGeometry(0.046, 0.013, 0.011), 0x9a9ea2, [0.024, y, -fz * (t / 2 + 0.0055)]); } }); return; }
      if (look === 'shaker' && w > 0.16 && h > 0.16) cabFront(add, w - 0.004, h, t, [w / 2, h / 2, 0], fz, col, soft(panel, col), { n: Math.max(1, Math.round((w - 0.14) / 0.06)) });
      else add(new THREE.BoxGeometry(w - 0.004, h, t), col, [w / 2, h / 2, 0]);
      if (look === 'panel') { for (const yy of [0.25, 0.75]) add(new THREE.BoxGeometry(w - 0.1, h * 0.4, 0.006), panel, [w / 2, h * yy, fz * (t / 2 + 0.002)]); }
      const ky = h > 1.2 ? h * 0.48 : (h > 0.5 ? h - 0.1 : h / 2);
      turnedKnob(add, knob, [w - 0.05, ky, fz * t / 2], fz);
      add(new THREE.BoxGeometry(0.01, 0.06, 0.012), 0x9a9ea2, [0.004, h * 0.15, 0]); add(new THREE.BoxGeometry(0.01, 0.06, 0.012), 0x9a9ea2, [0.004, h * 0.85, 0]);      // the hinges
    } });
  if (SHADE) shadeIn(door.group.children[0], SHADE); if (KNOBS) hangKnobs(door.group, knob, KNOBS); door.fz = fz; return door;
}

// a drawer: built in its own frame (x across, y up, z out: the front's face at z = 0, the box behind it to z = -d)
export class SlideDrawer {
  constructor(scene, { name = 'a drawer', at, out, w, h, d = 0.45, travel = null, col = 0xeee6cc, panel = 0xe2d9bc, knob = 0x1a1a1a, contents = null, look = 'shaker' }) {
    this.name = name; this.w = w; this.h = h; this.d = d; this.travel = travel ?? d * 0.75; this.drag = null; this.t = 0; this.target = 0; this.openT = 0;
    this.x0 = at[0]; this.y0 = at[1]; this.z0 = at[2]; this.ox = out[0]; this.oz = out[1];
    const parts = [], add = (g, c, p, r = [0, 0, 0]) => parts.push(part(g, c, p, r));
    const cot = look.startsWith('cottage') ? (look === 'cottage-arch' ? cottageFront(w - 0.006, h - 0.006, 0.02, { n: Math.max(2, Math.round((w - 0.11) / 0.062)), insY: Math.min(0.055, h * 0.17) }) : drawerFront(w - 0.006, h - 0.006, 0.02)) : null;      // (the kitchen's: plain fronts with a line down each end, and boards under an arch on the bottom one)
    if (cot) { of('paint', () => add(cot.geo, col, [0, 0, -0.01])); }
    else if (look === 'shaker') cabFront(add, w - 0.006, h - 0.006, 0.02, [0, 0, -0.01], 1, col, soft(panel, col), { ins: 0.045, insY: Math.min(0.035, h * 0.2) });
    else if (look !== 'bare') add(new THREE.BoxGeometry(w - 0.006, h - 0.006, 0.02), col, [0, 0, -0.01]);
    if (look !== 'bare' && !cot) turnedKnob(add, knob, [0, h > 0.3 ? h / 2 - 0.08 : 0, 0], 1);
    // the box: a floor, two sides, a back (the top's open), pale inside
    const bh = Math.max(0.06, h - 0.05), by = -h / 2 + 0.02 + bh / 2, IN = 0xf4ecd8;
    add(new THREE.BoxGeometry(w - 0.05, 0.012, d - 0.03), IN, [0, -h / 2 + 0.026, -0.02 - (d - 0.03) / 2]);
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.012, bh, d - 0.03), IN, [sx * (w / 2 - 0.031), by, -0.02 - (d - 0.03) / 2]);
    add(new THREE.BoxGeometry(w - 0.05, bh, 0.012), IN, [0, by, -d + 0.016]);
    if (contents) contents(add, { w: w - 0.07, d: d - 0.06, y: -h / 2 + 0.032, zc: -0.02 - (d - 0.03) / 2, h: bh });
    this.group = new THREE.Group(); this.group.position.set(...at); this.group.rotation.y = Math.atan2(out[0], out[1]); scene.add(this.group);
    const mesh = new THREE.Mesh(merge(parts), vcLambert); mesh.castShadow = true; this.group.add(mesh); if (cot) { shadeIn(mesh, cot.shade); hangKnobs(this.group, knob, [[[0, look === 'cottage' ? 0 : h / 2 - h * 0.09, 0], 0, true]]); }
    this.handleL = new THREE.Vector3(0, h > 0.3 ? h / 2 - 0.08 : 0, 0.04);
  }
  get isOpen() { return this.t > 0.1; }
  get angle() { return this.t; } get closed() { return 0; }
  toggle() { this.target = this.target > 0.5 ? 0 : 1; return this; }
  open() { this.target = 1; } close() { this.target = 0; }
  handle() { return this.group.localToWorld(_v.copy(this.handleL)).clone(); }
  rayHit(ray) {
    this.group.updateMatrixWorld(true); _r.copy(ray).applyMatrix4(_m.copy(this.group.matrixWorld).invert());
    _b.min.set(-this.w / 2, -this.h / 2, -0.03); _b.max.set(this.w / 2, this.h / 2, 0.05);
    const p = _r.intersectBox(_b, _v); return p ? p.applyMatrix4(this.group.matrixWorld).distanceTo(ray.origin) : Infinity;
  }
  place() { const s = this.t * this.travel; this.group.position.set(this.x0 + this.ox * s, this.y0, this.z0 + this.oz * s); }
  update(dt) {
    if (!this.drag) { const d = this.target - this.t; if (Math.abs(d) > 1e-4) { this.t += d * Math.min(1, dt * 8); this.place(); } }
    if (this.isOpen && !this.drag) { if ((this.openT += dt) > AUTO) { this.close(); this.openT = 0; } } else this.openT = 0;
    cull(this.group, !!this.drag || this.t > 0.005 || this.target > 0.005);
  }
  follow(p) { const s = ((p.x - this.x0) * this.ox + (p.z - this.z0) * this.oz) / this.travel; this.t = this.target = Math.max(0, Math.min(1, s)); this.place(); }
}

// a lid hinged along its back edge: built in its own frame (x across, z from the hinge forward, y up); opens upward
export class LidHinge {
  constructor(scene, { name = 'a lid', hinge, yaw = 0, w, d, build, open = 1.9 }) {
    this.name = name; this.w = w; this.d = d; this.drag = null; this.angle = 0; this.target = 0; this.openA = -open; this.closedA = 0;
    const parts = [], add = (g, c, p, r = [0, 0, 0]) => parts.push(part(g, c, p, r)); build(add);
    this.group = new THREE.Group(); this.group.position.set(...hinge); this.group.rotation.order = 'YXZ'; this.group.rotation.y = yaw; scene.add(this.group);
    this.pivot = new THREE.Group(); this.group.add(this.pivot);
    const mesh = new THREE.Mesh(merge(parts), vcLambert); mesh.castShadow = true; this.pivot.add(mesh);
    this.handleL = new THREE.Vector3(0, 0.03, d);
  }
  get closed() { return 0; }
  get isOpen() { return this.angle < -0.15; }
  toggle() { this.target = this.target < -0.5 ? 0 : this.openA; return this; }
  open() { this.target = this.openA; } close() { this.target = 0; }
  handle() { return this.pivot.localToWorld(_v.copy(this.handleL)).clone(); }
  rayHit(ray) {
    this.pivot.updateMatrixWorld(true); _r.copy(ray).applyMatrix4(_m.copy(this.pivot.matrixWorld).invert());
    _b.min.set(-this.w / 2 - 0.02, -0.02, -0.02); _b.max.set(this.w / 2 + 0.02, 0.08, this.d + 0.03);
    const p = _r.intersectBox(_b, _v); return p ? p.applyMatrix4(this.pivot.matrixWorld).distanceTo(ray.origin) : Infinity;
  }
  update(dt) { cull(this.group, !!this.drag || this.angle < -0.01 || this.target < -0.01); if (this.drag) return; const d = this.target - this.angle; if (Math.abs(d) > 1e-4) { this.angle += d * Math.min(1, dt * 6); this.pivot.rotation.x = this.angle; } }
  follow(p) { this.group.updateMatrixWorld(true); _v.set(p.x, p.y, p.z); if (this.group.parent) this.group.parent.localToWorld(_v); const l = this.group.worldToLocal(_v); const a = -Math.atan2(l.y, Math.max(0.01, l.z)); this.angle = this.target = Math.max(this.openA, Math.min(0, a)); this.pivot.rotation.x = this.angle; }
}

// ---------------------------------------------------------------- what's inside (a few deterministic "random" picks)
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
onLeave(() => { seed = 7; });      // (the same house comes out just the same every time)
// stock a shelf: x across (a0..a1) along the run, at height y, from the back (zb) to the front (zf) of the shelf, in world
// coordinates. axis: 'x' (a run along x: the shelf's depth is along z) or 'z'. kind: 'pans' | 'crockery' | 'food' | 'glass' | 'towels' | 'tins'
export function stock(k, axis, a0, a1, y, zb, zf, kind) {
  const P = (a, dz) => axis === 'x' ? [a, zb + (zf - zb) * dz] : [zb + (zf - zb) * dz, a];
  const box = (w, h, d, a, yy, dz, c) => { const [x, z] = P(a, dz); axis === 'x' ? k.box(w, h, d, x, yy, z, c) : k.box(d, h, w, x, yy, z, c); };
  const cyl = (r0, r1, h, a, yy, dz, c, s = 12) => { const [x, z] = P(a, dz); k.cyl(r0, r1, h, x, yy, z, c, s); };
  const len = a1 - a0; let a = a0 + 0.06;
  const next = (w) => { const p = a + w / 2; a += w + 0.025; return p <= a1 - w / 2 ? p : null; };
  for (let i = 0; i < 12; i++) {
    const r = rnd();
    if (kind === 'crockery') {
      if (r < 0.4) { const p = next(0.24); if (p == null) break; for (let j = 0; j < 6; j++) cyl(0.11, 0.1, 0.012, p, y + 0.008 + j * 0.016, 0.45, j % 2 ? 0xf4f4f0 : 0xeeeee8, 16); }        // a stack of plates
      else if (r < 0.65) { const p = next(0.16); if (p == null) break; for (let j = 0; j < 3; j++) cyl(0.075, 0.045, 0.05, p, y + 0.026 + j * 0.03, 0.4, 0xf4f0e6, 14); }                          // bowls
      else if (r < 0.85) { const p = next(0.2); if (p == null) break; for (let j = 0; j < 2; j++) for (const dz of [0.3, 0.65]) cyl(0.04, 0.035, 0.09, p - 0.05 + j * 0.1, y + 0.045, dz, [0xf4f4f4, 0xc62828, 0x1e5aa8, 0xffd84a][(i + j) % 4], 10); }     // mugs
      else { const p = next(0.18); if (p == null) break; for (let j = 0; j < 3; j++) cyl(0.035, 0.03, 0.12, p - 0.06 + j * 0.06, y + 0.06, 0.55, 0xd8e8ee, 10); }                                 // glasses
    } else if (kind === 'food') {
      if (r < 0.35) { const p = next(0.08); if (p == null) break; const c = [0xd8a020, 0xc62828, 0x2e7d32, 0x1e5aa8][i % 4]; box(0.07, 0.28, 0.2, p, y + 0.14, 0.5, c); box(0.05, 0.1, 0.002, p, y + 0.17, 0.5, 0xfff8e8); }   // cereal boxes
      else if (r < 0.7) { const p = next(0.18); if (p == null) break; for (let j = 0; j < 4; j++) cyl(0.037, 0.037, 0.11, p - 0.045 + (j % 2) * 0.09, y + 0.055, 0.35 + Math.floor(j / 2) * 0.3, [0xc62828, 0x2e7d32, 0xd8a020, 0x1e5aa8][(i + j) % 4], 12); }   // tins
      else if (r < 0.85) { const p = next(0.12); if (p == null) break; cyl(0.04, 0.045, 0.22, p, y + 0.11, 0.5, [0x6a3a1a, 0xd8c060, 0x2a5a2a][i % 3], 10); cyl(0.02, 0.02, 0.03, p, y + 0.235, 0.5, 0xc62828, 8); }   // bottles: vinegar, oil
      else { const p = next(0.16); if (p == null) break; box(0.14, 0.1, 0.1, p, y + 0.05, 0.5, 0xf4f0e6); box(0.145, 0.03, 0.105, p, y + 0.11, 0.5, 0xc62828); }                                      // a tea caddy
    } else if (kind === 'pans') {
      if (r < 0.5) { const p = next(0.3); if (p == null) break; cyl(0.13, 0.12, 0.09, p, y + 0.045, 0.45, 0x8a8e92, 18); cyl(0.115, 0.115, 0.004, p, y + 0.092, 0.45, 0x5a5e62, 18); cyl(0.11, 0.1, 0.07, p, y + 0.13, 0.45, 0x9a9ea2, 16); }   // nested saucepans
      else if (r < 0.75) { const p = next(0.32); if (p == null) break; cyl(0.15, 0.14, 0.05, p, y + 0.025, 0.5, 0x2a2a2a, 18); }                      // a frying pan
      else { const p = next(0.36); if (p == null) break; box(0.34, 0.06, 0.26, p, y + 0.03, 0.5, 0x6a6e72); box(0.3, 0.004, 0.22, p, y + 0.062, 0.5, 0x3a3a3c); }     // the roasting tin
    } else if (kind === 'towels') {
      const p = next(0.3); if (p == null) break; for (let j = 0; j < 4; j++) box(0.28, 0.05, 0.22, p, y + 0.026 + j * 0.052, 0.5, [0xf4f0e8, 0xe8b8c8, 0xa8c8e0, 0xf4f0e8][(i + j) % 4]);
    } else if (kind === 'toiletries') {
      const p = next(0.06); if (p == null) break; const h = 0.1 + r * 0.08; cyl(0.025, 0.028, h, p, y + h / 2, 0.5, [0xf4f4f0, 0x2a6ab8, 0xf0c8d8, 0xff8a1a, 0x2e7d32][i % 5], 10); cyl(0.012, 0.016, 0.025, p, y + h + 0.012, 0.5, 0x2a2a2a, 8);
    } else if (kind === 'tins') {
      const p = next(0.1); if (p == null) break; cyl(0.045, 0.045, 0.14 + (i % 2) * 0.06, p, y + 0.07 + (i % 2) * 0.03, 0.5, [0x6a3a1a, 0xf4f4f0, 0x2a6ab8, 0xc62828][i % 4], 12);
    } else if (kind === 'linen') {
      const p = next(0.34); if (p == null) break; for (let j = 0; j < 5; j++) box(0.32, 0.04, 0.26, p, y + 0.021 + j * 0.042, 0.5, [0xf8f4f0, 0xe8d8e8, 0xd8e4f0, 0xf4e8d8][(i + j) % 4]);
    } else if (kind === 'shoes') {
      const p = next(0.22); if (p == null) break; for (const dx of [-0.05, 0.05]) { box(0.08, 0.03, 0.24, p + dx, y + 0.015, 0.55, [0x2a1a10, 0x1a1a1a, 0x6a3a1a, 0xc8a080][i % 4]); box(0.075, 0.05, 0.11, p + dx, y + 0.05, 0.62, [0x3a2414, 0x2a2a2a, 0x7a4a2a, 0xd8b090][i % 4]); }
    }
  }
}
// clothes on a rail: a chrome rail from a0 to a1 at height y, the hangers and clothes hanging toward the floor
// (made: [ids, which way its front faces]: the remade clothes, 0.6 m of rail to a model, one after another)
export function rail(k, axis, a0, a1, y, c, cols = [0x2a3a5a, 0xc62828, 0xf4f0e6, 0x3a3a3a, 0x8a6a9a, 0x2e7d32, 0xe8b8c8, 0x6a8ab8], made = null) {
  const len = a1 - a0, g = new THREE.CylinderGeometry(0.012, 0.012, len, 8); g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateY(Math.PI / 2);
  k.parts.push(part(g, 0xc8ccd0, axis === 'x' ? [(a0 + a1) / 2, y, c] : [c, y, (a0 + a1) / 2]));
  if (made && has(made[0])) { const m = Math.max(1, Math.round((len - 0.03) * 1.1 / 0.6)), s = (len - 0.03) / m, fz = made[1]; for (let i = 0; i < m; i++) { const a = a0 + 0.015 + s * (i + 0.5), id = made[0][i % made[0].length]; stand(k, id, axis === 'x' ? a : c, y, axis === 'x' ? c : a, fz, { k: [s * 1.1 / 0.6, 1, 1] }); } return; }
  const n = Math.floor(len / 0.075);
  for (let i = 0; i < n; i++) { const a = a0 + 0.04 + i * (len - 0.08) / Math.max(1, n - 1), col = cols[(i * 5) % cols.length], L = 0.6 + ((i * 7) % 5) * 0.12, W = 0.42;
    const gg = new THREE.BoxGeometry(axis === 'x' ? 0.03 : W, L, axis === 'x' ? W : 0.03); k.parts.push(part(gg, col, axis === 'x' ? [a, y - 0.06 - L / 2, c] : [c, y - 0.06 - L / 2, a]));
    const hg = new THREE.BoxGeometry(axis === 'x' ? 0.01 : 0.4, 0.012, axis === 'x' ? 0.4 : 0.01); k.parts.push(part(hg, 0x8a6a42, axis === 'x' ? [a, y - 0.04, c] : [c, y - 0.04, a])); }
}

// ---------------------------------------------------------------- fitted furniture that opens
// a hollow carcass in a run's own terms: `fb` the back's plane, `dir` the way the front faces, a along the run (a0..a1),
// from y0 to y1, `depth` deep. Shelves at the heights given. Returns nothing (all merged)
export function hollow(k, axis, fb, dir, a0, a1, y0, y1, depth, { col = 0xf8f8f4, inside = 0xf2efe6, shelves = [], block = true } = {}) {
  const S = (b0, b1, d0, d1, yy0, yy1, c) => { const za = fb + dir * d0, zb = fb + dir * d1, w = Math.abs(b1 - b0), d = Math.abs(zb - za), h = yy1 - yy0;
    axis === 'x' ? k.box(w, h, d, (b0 + b1) / 2, (yy0 + yy1) / 2, (za + zb) / 2, c) : k.box(d, h, w, (za + zb) / 2, (yy0 + yy1) / 2, (b0 + b1) / 2, c); };
  S(a0, a1, 0, 0.016, y0, y1, inside); S(a0, a0 + 0.018, 0, depth, y0, y1, col); S(a1 - 0.018, a1, 0, depth, y0, y1, col);
  S(a0, a1, 0, depth, y0, y0 + 0.018, inside); S(a0, a1, 0, depth, y1 - 0.018, y1, col);
  for (const y of shelves) S(a0 + 0.018, a1 - 0.018, 0.016, depth - 0.03, y - 0.009, y + 0.009, inside);
  if (block) { const za = fb, zb = fb + dir * depth; k.blockers.push(axis === 'x' ? { x0: a0, x1: a1, z0: Math.min(za, zb), z1: Math.max(za, zb), y1: y1, hard: y1 > 1.6 } : { x0: Math.min(za, zb), x1: Math.max(za, zb), z0: a0, z1: a1, y1: y1, hard: y1 > 1.6 }); }
}
// a remade door (js/things.js) on a cabDoor: the old leaf comes out of the group that swings and the model goes in, stretched to its size. The model's hinged
// on its left; a leaf hinged on its right wears it turned over (one shape for each hand, so they're still all drawn together: loose.js batchMovers)
const TURNED = new WeakMap();
const turned = (g0) => { let g = TURNED.get(g0); if (!g) { g = g0.clone(); g.scale(1, 1, -1); const i = g.index.array; for (let j = 0; j < i.length; j += 3) { const t = i[j]; i[j] = i[j + 1]; i[j + 1] = t; } TURNED.set(g0, g); } return g; };
function wear(d, id) {
  if (!hasThing(id)) return; const s = sizeOf(id); for (const c of [...d.group.children]) { d.group.remove(c); c.geometry.dispose(); }
  for (const [g0, m] of thingParts(id)) { const o = new THREE.Mesh(d.fz < 0 ? turned(g0) : g0, m); o.position.x = d.w / 2 + 0.0015; o.scale.set((d.w + 0.003) / s[0], d.h / s[1], 1); o.castShadow = o.receiveShadow = true; d.group.add(o); }
}
// a row of hinged doors across a front (the plane f, facing dir), n leaves in pairs (left one hinged left, right one right)
export function doorRow(scene, list, axis, f, dir, a0, a1, y0, y1, { n = null, col = 0xf8f8f4, panel = 0xeeeeea, knob = 0xe8f4ff, look = 'panel', name = 'a cupboard', t = 0.02, model = null, frame = null, frameCol = 0xdcdcd4 } = {}) {
  const w = a1 - a0; n = n || Math.max(1, Math.round(w / 0.5));
  // (frame: the kit. An upright behind every join and at each end, so what's inside doesn't show down the gaps)
  if (frame) for (let i = 0; i <= n; i++) { const a = Math.min(a1 - 0.012, Math.max(a0 + 0.012, a0 + w / n * i)), z = f - dir * 0.007; axis === 'x' ? frame.box(0.03, y1 - y0, 0.01, a, (y0 + y1) / 2, z, frameCol) : frame.box(0.01, y1 - y0, 0.03, z, (y0 + y1) / 2, a, frameCol); }
  const dw = w / n, o = axis === 'x' ? [0, dir] : [dir, 0], made = [];
  for (let i = 0; i < n; i++) { const a = a0 + dw * (i + 0.5), left = i % 2 === 0, edge = left ? a - dw / 2 + 0.002 : a + dw / 2 - 0.002, along = axis === 'x' ? [left ? 1 : -1, 0] : [0, left ? 1 : -1];
    const d = cabDoor(scene, { name, hinge: axis === 'x' ? [edge, y0 + 0.004, f + dir * (t / 2 + 0.002)] : [f + dir * (t / 2 + 0.002), y0 + 0.004, edge], along, out: o, w: dw - 0.006, h: y1 - y0 - 0.008, t, col, panel, knob, look });
    if (model) wear(d, model); list.push(d); made.push(d); }
  return made;
}

// ---------------------------------------------------------------- the house's inside doors
// a room door that opens and shuts (tap / click, or grab its lever in VR). It starts as it was (open against the wall);
// shut, it swings itself open for anyone of the family walking up to it (and for you, if you walk into it), so nobody's stuck
export class HouseDoor extends SwingDoor {
  constructor(scene, o) { super(scene, o); this.speed = 5; this.cx = o.centre[0]; this.cz = o.centre[1]; this.angle = this.target = o.start ?? o.open; this.group.rotation.y = this.angle; }
  update(dt) {
    if (!this.drag) { const d = this.target - this.angle; if (Math.abs(d) > 1e-4) { this.angle += d * Math.min(1, dt * this.speed); this.group.rotation.y = this.angle; } }
    if ((this.chk = (this.chk || 0) - dt) > 0) return; this.chk = 0.25;
    if (Math.abs(this.target - this.closed) > 0.05 || this.drag) return;
    const X = (typeof window !== 'undefined' && window.XM) || null; if (!X) return; const S = (X.room && X.room.scale) || 1, cx = this.cx * S, cz = this.cz * S;
    const near = (x, z, r) => (x - cx) * (x - cx) + (z - cz) * (z - cz) < r * r;
    for (const c of X.cast || []) { const r = c.rag && c.rag.root; if (r && c.active !== false && near(r.x, r.z, 1.0)) { this.open(); return; } }
    const p = X.player && X.player.rig && X.player.rig.position; if (p && near(p.x, p.z, 0.55)) this.open();
  }
}
// hinge (hx, hz); the leaf open along (ox, oz) as it stands now, shut along (sx, sz); w wide, h tall; white moulded panels, chrome levers
export function houseDoor(scene, { name = 'a door', hinge, open: [ox, oz], shut: [sx, sz], w, h = 1.98, col = 0xf8f8f6, panel = 0xeeeeea, lever = 0xc8ccd0 }) {
  const oa = Math.atan2(-oz, ox); let ca = Math.atan2(-sz, sx); while (ca - oa > Math.PI) ca -= Math.PI * 2; while (oa - ca > Math.PI) ca += Math.PI * 2;
  const MADE = hasThing('tl-lever'), MADEOF = roomDoor(w, h, 0.038), D = new HouseDoor(scene, { name, hinge, w, h, t: 0.04, closed: ca, open: oa, start: oa, centre: [hinge[0] + sx * w / 2, hinge[2] + sz * w / 2], handle: [w - 0.07, 1.0, 0.05],
    build: (add) => { add(MADEOF.geo.clone(), col, [w / 2, h / 2, 0]);
      of('metal', () => { for (const y of [0.18, h / 2, h - 0.18]) { const g = new THREE.CylinderGeometry(0.0062, 0.0062, 0.1, 10); add(g, lever, [-0.0035, y, 0]); add(new THREE.BoxGeometry(0.0016, 0.1, 0.030), lever, [-0.0004, y, 0]); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.0062, 8, 4), lever, [-0.0035, y + s * 0.0505, 0]); }      // (three hinges down its back edge, the latch in its front one)
        add(new THREE.BoxGeometry(0.0012, 0.058, 0.0225), lever, [w, 1.0, 0]); add(new THREE.BoxGeometry(0.010, 0.0165, 0.0105), lever, [w + 0.0035, 1.0, 0]); });
      if (!MADE) for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.04, 0.16, 0.012), lever, [w - 0.07, 1.0, s * 0.025]); add(new THREE.BoxGeometry(0.12, 0.018, 0.02), lever, [w - 0.12, 1.04, s * 0.045]); } } });
  shadeIn(D.group.children[0], MADEOF.shade);
  if (MADE) for (const [g, m] of thingParts('tl-lever')) { const o = new THREE.Mesh(g, m); o.position.set(w - 0.07, 1.0, 0); o.scale.set(1 / 1.1, 1, 1 / 1.1); D.group.add(o); }      // (its handles, both sides)
  return D;
}
