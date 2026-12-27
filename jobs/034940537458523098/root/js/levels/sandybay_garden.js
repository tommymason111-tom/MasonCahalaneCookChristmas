// Sandy Bay outside: DOORS YOU CAN OPEN (the sheds', the drinks fridge's), the DRINKS FRIDGE in the shed (real drinks
// to fetch), and the neighbour-opposite's OBNOXIOUS COLLECTION OF GARDEN STATUES.
//
// A door is its own little mesh on a hinge (everything else in the level is merged): tap / click it to swing it open or
// shut; in VR, grab its handle (grip or trigger) and pull or push it round. The level hands main.js:
//   room.doors           [{ name, group, toggle(), open(), close(), rayHit(ray) -> distance (Infinity if missed), handle() -> Vector3 }]
//   room.doorTap(ray, maxDist)   -> true if a door was hit (nearer than maxDist) and toggled
//   room.doorHands(hands)        each frame in VR: player.hands ({ pos: world Vector3, sq, sel }); grab a handle to swing a door
//   room.fixedSpawns     [{ id, pos }]: particular foods / drinks at particular spots (the fridge's drinks)
import { size as sizeOf, build as buildThing, parts as thingParts } from '../things.js';
import { has, stand, instead } from './stand.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, merge, vcLambert, sph } from '../geo.js';

const rbox = (w, h, d, r = 0.03) => { const __t = performance.now(), __g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); globalThis.__w && __w.add('rbox', __t); return __g; };
const _r = new THREE.Ray(), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _b = new THREE.Box3();

export class SwingDoor {
  // hinge (world), the leaf w wide (along its local +x from the hinge), h tall, t thick; closed / open = the leaf's
  // rotation.y (radians) shut and fully open. build(add) adds the leaf's parts in its local frame: add(geo, colour, pos, rot)
  constructor(scene, { name, hinge, w, h, t = 0.04, closed, open, build, glass = null, handle }) {
    this.name = name; this.w = w; this.h = h; this.t = t; this.closed = closed; this.openA = open; this.angle = closed; this.target = closed; this.drag = null;
    const parts = [], add = (g, col, pos = [0, 0, 0], rot = [0, 0, 0]) => parts.push(part(g, col, pos, rot));
    build(add);
    this.group = new THREE.Group(); this.group.position.set(...hinge); this.group.rotation.y = closed; scene.add(this.group);
    const mesh = new THREE.Mesh(merge(parts), vcLambert); mesh.castShadow = true; mesh.receiveShadow = true; this.group.add(mesh);
    if (glass) { const g = new THREE.Mesh(new THREE.PlaneGeometry(glass.w, glass.h), new THREE.MeshLambertMaterial({ color: 0xd8ecf4, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); g.position.set(glass.x, glass.y, 0); g.renderOrder = 2; this.group.add(g); }
    this.handleL = new THREE.Vector3(...handle);
  }
  toggle() { this.target = Math.abs(this.target - this.closed) < 0.05 ? this.openA : this.closed; return this; }
  open() { this.target = this.openA; } close() { this.target = this.closed; }
  get isOpen() { return Math.abs(this.angle - this.closed) > 0.15; }
  handle() { return this.group.localToWorld(_v.copy(this.handleL)).clone(); }
  rayHit(ray) {
    this.group.updateMatrixWorld(true); _r.copy(ray).applyMatrix4(_m.copy(this.group.matrixWorld).invert());
    _b.min.set(0, 0, -this.t / 2 - 0.02); _b.max.set(this.w, this.h, this.t / 2 + 0.02);
    const p = _r.intersectBox(_b, _v); return p ? p.applyMatrix4(this.group.matrixWorld).distanceTo(ray.origin) : Infinity;
  }
  update(dt) { if (this.drag) return; const d = this.target - this.angle; if (Math.abs(d) > 1e-4) { this.angle += d * Math.min(1, dt * 7); this.group.rotation.y = this.angle; } }
  // swing to follow a hand round the hinge (kept between shut and open)
  follow(p) { const hx = this.group.position.x, hz = this.group.position.z, a = Math.atan2(-(p.z - hz), p.x - hx);
    let best = a; for (const k of [-2, -1, 0, 1, 2]) { const c = a + k * Math.PI * 2; if (Math.abs(c - this.angle) < Math.abs(best - this.angle)) best = c; }
    const lo = Math.min(this.closed, this.openA), hi = Math.max(this.closed, this.openA); this.angle = Math.max(lo, Math.min(hi, best)); this.target = this.angle; this.group.rotation.y = this.angle; }
}
// AN OPENER: anything else that opens (a cupboard door, an oven's drop-down door, a drawer, a sliding wardrobe door). Its
// parts are captured into a group at a pivot; it either turns about an axis through the pivot ('x' | 'y' | 'z', by
// angle) or slides by a vector. Only animated while moving; house ones shut themselves after a while (auto, seconds)
const _bx = new THREE.Box3(), _by = new THREE.Box3(), _one = new THREE.Vector3(1, 1, 1), _q = new THREE.Quaternion();
const _ax = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
export class Opener {
  constructor(group, { name, axis = 'y', angle = 0, slide = null, box, handle, auto = 0, noSweep = false }) {
    this.name = name; this.group = group; this.p0 = group.position.clone(); this.slide = slide ? new THREE.Vector3(...slide) : null;
    this.q1 = new THREE.Quaternion().setFromAxisAngle(_ax[axis], angle); this.q0 = new THREE.Quaternion();
    this.t = 0; this.target = 0; this.box = box; this.handleL = handle; this.auto = auto; this.openFor = 0; if (noSweep) this.lowY = false;      // (a room's door: no swept blocker, it'd shut the doorway)
  }
  toggle() { this.target = this.target > 0.5 ? 0 : 1; this.openFor = 0; return this; }
  open() { this.target = 1; this.openFor = 0; } close() { this.target = 0; }
  get isOpen() { return this.t > 0.1; }
  handle() { return this.group.localToWorld(_v.copy(this.handleL)).clone(); }
  rayHit(ray) {
    this.group.updateMatrixWorld(true); _r.copy(ray).applyMatrix4(_m.copy(this.group.matrixWorld).invert());
    const p = _r.intersectBox(this.box, _v); return p ? p.applyMatrix4(this.group.matrixWorld).distanceTo(ray.origin) : Infinity;
  }
  update(dt) {
    if (this.auto && this.target === 1 && (this.openFor += dt) > this.auto) this.target = 0;
    const d = this.target - this.t; if (Math.abs(d) < 1e-4) return;
    const t0 = this.t; this.t = Math.abs(d) < 0.002 ? this.target : this.t + d * Math.min(1, dt * 7);
    // (a slide moves on from wherever it really is: the level lifts the home's contents on to its floor after they're
    // made, so the position it was made at is not where it sits; going back to that dropped drawers into the carcass)
    if (this.slide) this.group.position.addScaledVector(this.slide, this.t - t0); else this.group.quaternion.slerpQuaternions(this.q0, this.q1, this.t);
    this.sync(); this.sweep();
  }
  // a low one (a drawer, a base unit's door, the oven's, the dishwasher's) can't come through you: while it's open, the
  // space it's swung or slid into is a blocker (growing with it), so it eases you back instead of sliding through your head
  sweep() {
    const B = this.room && this.room.blockers; if (!B || this.lowY === false) return;
    if (this.lowY === undefined) { this.group.updateMatrixWorld(true); _bx.copy(this.box).applyMatrix4(this.group.matrixWorld); this.lowY = _bx.min.y < (this.room.floorY ?? 0.65) + 1.0 ? _bx.max.y : false; if (this.lowY === false) return; }
    if (this.t <= 0.001) { if (this.blk) { const i = B.indexOf(this.blk); if (i >= 0) B.splice(i, 1); this.blk = null; } return; }
    const at = (t, out) => { if (this.slide) _m.compose(_v.copy(this.group.position).addScaledVector(this.slide, t - this.t), this.group.quaternion, _one); else _m.compose(this.group.position, _q.slerpQuaternions(this.q0, this.q1, t), _one);
      if (this.group.parent) _m.premultiply(this.group.parent.matrixWorld); return out.copy(this.box).applyMatrix4(_m); };
    if (!this.blk) { at(1, _bx); for (const t of [0.25, 0.5, 0.75]) _bx.union(at(t, _by)); this.blk = { x0: _bx.min.x, x1: _bx.max.x, z0: _bx.min.z, z1: _bx.max.z, y1: this.lowY, door: true }; B.push(this.blk); }   // (its full reach first, so the blocker grid covers it)
    at(this.t, _bx); _bx.union(at(this.t * 0.5, _by)); if (!this.slide) _bx.union(at(this.t * 0.25, _by)).union(at(this.t * 0.75, _by));
    const b = this.blk; b.x0 = _bx.min.x; b.x1 = _bx.max.x; b.z0 = _bx.min.z; b.z1 = _bx.max.z;
  }
  // (its pieces are drawn in the level's shared door batches: move their copies with it)
  sync() { if (!this.parts) return; this.group.updateMatrixWorld(true); for (const p of this.parts) p.bm.setMatrixAt(p.id, p.o.matrixWorld); }
}
// ALL THE OPENERS DRAWN TOGETHER: every door, drawer front and handle goes into one BatchedMesh per material (and vertex
// layout), so thirty-odd cupboard doors cost a few draw calls, not three or four each (twice over in VR). Each opener's
// own meshes are hidden; while it moves, it moves its copies. (Labels, see-through glass and anything else odd stay as
// they are.) Call once the level's materials are set.
export function batchOpeners(scene, doors) {
  const groups = new Map();
  for (const d of doors) { if (!(d instanceof Opener)) continue; d.parts = []; d.group.updateMatrixWorld(true);
    d.group.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || Array.isArray(o.material) || !o.visible || !o.geometry || !o.geometry.attributes.position || !o.geometry.attributes.position.count || o.material.transparent || o.userData.sign) return;
      const g = o.geometry, sig = o.material.uuid + '|' + (g.index ? 'i' : 'n') + '|' + Object.keys(g.attributes).sort().map(k => k + g.attributes[k].itemSize + (g.attributes[k].normalized ? 'n' : '')).join(',') + '|' + o.castShadow + o.receiveShadow;
      let gr = groups.get(sig); if (!gr) groups.set(sig, gr = { mat: o.material, list: [] }); gr.list.push({ d, o }); }); }
  let n = 0;
  for (const { mat, list } of groups.values()) {
    if (list.length < 2) continue;
    let nv = 0, ni = 0; for (const { o } of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : 0; }
    const bm = new THREE.BatchedMesh(list.length, nv, Math.max(1, ni), mat);
    for (const { d, o } of list) { const id = bm.addInstance(bm.addGeometry(o.geometry)); bm.setMatrixAt(id, o.matrixWorld); d.parts.push({ bm, id, o }); if (o.children.length) o.geometry.setDrawRange(0, 0); else o.visible = false; }      // (hiding a mesh would hide what's on it, like the fridge's notes: it just draws nothing itself)
    bm.castShadow = list[0].o.castShadow; bm.receiveShadow = list[0].o.receiveShadow; bm.frustumCulled = false; bm.userData.live = true; bm.name = 'door-batch';
    scene.add(bm); n++;
  }
  return n;
}
// hook a level's doors on to its room (see the top of this file)
export function wireDoors(room, doors) {
  room.doors = doors; for (const d of doors) if (d instanceof Opener) d.room = room;
  room.doorTap = (ray, maxDist = 3) => { let best = null, bd = maxDist; for (const d of doors) { const t = d.rayHit(ray); if (t < bd) { bd = t; best = d; } } if (best) { best.toggle(); return true; } return false; };
  room.doorHands = (hands) => {
    for (const h of hands || []) { const p = h.pos, pressed = !!(h.sq || h.sel); if (!p) continue;
      if (h._door) { if (pressed) h._door.follow(p); else { h._door.drag = null; h._door = null; } }
      else if (pressed && !h._doorWas) for (const d of doors) if (!d.drag && d.handle().distanceTo(p) < 0.16) { if (d.follow) { d.drag = h; h._door = d; } else d.toggle(); break; }
      h._doorWas = pressed; }
  };
  const up = room.update ? room.update.bind(room) : null;
  room.update = (dt) => { if (up) up(dt); for (const d of doors) d.update(dt); };
}

// ---------------------------------------------------------------- the shed door and the drinks fridge
// a shed's tall door (grey composite, black T-hinges, a handle and lock) hinged at its edge (x = the shed's front, z =
// the hinge side), closed along +z, opening out toward +x (the garden)
export function shedDoor(scene, name, x, z, w, y0) {
  const DOORC = 0x575c62, TRIM = 0x1a1b1d;
  const door = new SwingDoor(scene, { name, hinge: [x + 0.03, y0, z], w, h: 1.78, t: 0.045, closed: -Math.PI / 2, open: -Math.PI / 2 + 1.85, handle: [w - 0.1, 1.0, 0.06],
    build: (add) => { add(new THREE.BoxGeometry(w, 1.78, 0.045), DOORC, [w / 2, 0.89, 0]);
      for (let i = 1; i < 6; i++) add(new THREE.BoxGeometry(0.006, 1.7, 0.048), 0x4c5156, [i * w / 6, 0.89, 0]);
      for (const y of [0.4, 1.4]) add(new THREE.BoxGeometry(0.34, 0.04, 0.052), TRIM, [0.17, y, 0]);
      for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.14, 0.05, 0.03), 0x9a9ea2, [w - 0.1, 1.0, s * 0.04]); add(new THREE.BoxGeometry(0.04, 0.04, 0.04), 0x2a2c2e, [w - 0.1, 0.92, s * 0.03]); } } });
  const m = buildThing('shed-door'); if (m) { const o = door.group.children[0]; door.group.remove(o); o.geometry.dispose(); m.scale.x = w / 0.8; m.rotation.y = Math.PI; m.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; } }); door.group.add(m); }      // (the remade one: boarded, tee hinges, a bolt and padlock)
  return door;
}
// THE DRINKS FRIDGE: an under-counter fridge (black, a glass door, lit inside), three wire shelves full of cans and
// bottles: Coke Zero, J2O, lemonade, lager. Faces +x (out of the shed's door), its back at xb, centred on z. Returns the
// door and the drinks' spots (for room.fixedSpawns)
export function drinksFridge(k, scene, xb, z, y0) {
  const D = 0.55, W = 0.52, H = 0.84, xf = xb + D, BL = 0x151617;
  const REAL = has('sb-shedfridge'); instead(k, 'sb-shedfridge', [xf, y0, z, Math.PI / 2], () => {
  k.box(D, 0.03, W, xb + D / 2, y0 + 0.015, z, BL); k.box(D, 0.03, W, xb + D / 2, y0 + H - 0.015, z, BL); for (const s of [-1, 1]) k.box(D, H, 0.03, xb + D / 2, y0 + H / 2, z + s * (W / 2 - 0.015), BL); k.box(0.03, H, W, xb + 0.015, y0 + H / 2, z, BL);
  k.box(0.008, H - 0.08, W - 0.08, xb + 0.035, y0 + H / 2, z, 0xe8eef2);                                    // the white inside back
  k.box(D - 0.06, 0.08, W - 0.04, xb + D / 2 - 0.03, y0 + 0.07, z, 0x2a2c2e);                                // the compressor's step
  });
  const shelves = [y0 + 0.13, y0 + 0.3, y0 + 0.5], spots = [];      // (room over each for what's on it: cans, J2O, the tall lemonades)
  for (const y of shelves) { if (!REAL) for (let i = 0; i < 9; i++) k.box(D - 0.1, 0.004, 0.004, xb + D / 2, y, z - W / 2 + 0.05 + i * (W - 0.1) / 8, 0xc8ccd0); if (!REAL) k.box(0.006, 0.006, W - 0.06, xf - 0.06, y, z, 0xc8ccd0);
    k.colliders.push({ min: new THREE.Vector3(xb + 0.03, 0, z - W / 2 + 0.03), max: new THREE.Vector3(xf - 0.04, y, z + W / 2 - 0.03) }); }
  k.lamp(xb + 0.12, y0 + H - 0.06, z, 0xe8f4ff, 0.03, true); if (!REAL) k.box(0.2, 0.01, 0.06, xb + 0.15, y0 + H - 0.035, z, 0xf4faff);
  const rows = [['cokezero', 0.06], ['j20', 0.07], ['lemonade', 0.11], ['beercan', 0.06]];
  shelves.forEach((y, si) => { const [id, hh] = rows[si === 2 ? 2 : si], n = id === 'lemonade' ? 3 : 4; for (let i = 0; i < n; i++) spots.push({ id: si === 0 && i > 1 ? 'beercan' : id, pos: new THREE.Vector3(xf - 0.15, y + hh + 0.004, z - W / 2 + 0.09 + i * (W - 0.18) / (n - 1)) }); });
  for (let i = 0; i < 3; i++) spots.push({ id: ['beercan', 'cokezero', 'j20'][i], pos: new THREE.Vector3(xb + 0.2, y0 + 0.13 + 0.05, z - 0.12 + i * 0.12) });
  k.label('DRINKS: COKE ZERO · J2O · LEMONADE · LAGER. FETCH YOUR OWN.', 0.3, 0.1, [xb + D / 2, y0 + H + 0.004, z], [-Math.PI / 2, 0, -Math.PI / 2], { bg: '#ffffff', fg: '#c8102e', border: null, size: 28 });
  const door = new SwingDoor(scene, { name: 'drinks fridge', hinge: [xf + 0.02, y0 + 0.02, z - W / 2], w: W, h: H - 0.04, t: 0.03, closed: -Math.PI / 2, open: -Math.PI / 2 + 1.7, handle: [W - 0.04, (H - 0.04) / 2, 0.05],
    glass: { x: W / 2, y: (H - 0.04) / 2, w: W - 0.09, h: H - 0.14 },
    build: (add) => { const F = 0x1a1b1d; add(new THREE.BoxGeometry(W, 0.05, 0.03), F, [W / 2, 0.025, 0]); add(new THREE.BoxGeometry(W, 0.05, 0.03), F, [W / 2, H - 0.065, 0]);
      for (const u of [0.022, W - 0.022]) add(new THREE.BoxGeometry(0.045, H - 0.04, 0.03), F, [u, (H - 0.04) / 2, 0]);
      add(new THREE.BoxGeometry(0.02, 0.5, 0.03), 0xb8bcc0, [W - 0.04, (H - 0.04) / 2, 0.035]); } });
  if (REAL && has('sb-shedfridge-door')) { for (const c of [...door.group.children]) { door.group.remove(c); c.geometry.dispose(); } for (const [g, m] of thingParts('sb-shedfridge-door')) { const o = new THREE.Mesh(g, m); o.position.x = W / 2; o.rotation.y = Math.PI; o.receiveShadow = !m.transparent; if (m.transparent) o.renderOrder = 3; door.group.add(o); } door.handleL.z = -0.05; }      // (its bar on the outside)
  k.blockers.push({ x0: xb, x1: xf, z0: z - W / 2, z1: z + W / 2, y1: y0 + H });
  return { door, spots };
}

// ---------------------------------------------------------------- the statues opposite
const STONE = [0x9c9c98, 0x8e8f8c, 0xa8a8a4, 0x858683, 0x94958f];
// one grey stone-effect statue of kind at (x, z) facing ry; returns its footprint radius
export function statue(k, kind, x, z, ry, n = 0) {
  if (globalThis.__SB_AUDIT) globalThis.__SB_INST = (globalThis.__SB_INST || 0) + 1;      // (the overlap audit: one instance)
  const c = STONE[n % STONE.length], c2 = STONE[(n + 2) % STONE.length], cs = Math.cos(ry), sn = Math.sin(ry), at = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  const P = (g, col, lx, y, lz, rot = [0, 0, 0], scl = [1, 1, 1]) => { const [px, pz] = at(lx, lz); k.parts.push(part(g, col, [px, y, pz], [rot[0], ry + rot[1], rot[2]], scl)); };
  const plinth = (w, h, d) => { P(new THREE.BoxGeometry(w, h, d), c2, 0, h / 2, 0); P(new THREE.BoxGeometry(w + 0.06, 0.04, d + 0.06), c2, 0, h + 0.02, 0); return h + 0.04; };
  if (kind !== 'gnome' && stand(k, 'statue-' + kind, x, 0, z, ry, { k: 0.95 + (n % 4) * 0.025, out: true })) return { lion: 0.45, cherub: 0.2, buddha: 0.4, heron: 0.2, meerkat: 0.26, eagle: 0.35, planter: 0.25, fountain: 0.65 }[kind] || 0.2;      // (tools/things/garden.py)
  switch (kind) {
    case 'lion': { const y = plinth(0.42, 0.5, 0.8);
      P(sph(0.2, 10, 8), c, 0, y + 0.18, -0.05, [0, 0, 0], [0.9, 0.8, 1.8]); P(sph(0.22, 10, 8), c, 0, y + 0.33, 0.24, [0, 0, 0], [1, 1.05, 0.8]); P(sph(0.13, 10, 8), c, 0, y + 0.34, 0.33);
      P(sph(0.06, 8, 6), c2, 0, y + 0.3, 0.44, [0, 0, 0], [1.2, 0.8, 1]); for (const s of [-1, 1]) { P(new THREE.BoxGeometry(0.08, 0.1, 0.24), c, s * 0.1, y + 0.05, 0.3); P(sph(0.03, 6, 4), c2, s * 0.05, y + 0.38, 0.43); }
      P(new THREE.CylinderGeometry(0.025, 0.02, 0.4, 6), c, 0.14, y + 0.08, -0.3, [1.3, 0, 0.3]); return 0.45; }
    case 'gnome': { if (has('gnome')) { stand(k, 'gnome', x, 0, z, ry, { k: 0.55 / sizeOf('gnome')[1] * (0.86 + (n % 4) * 0.09), out: true }); return 0.16; }
      P(new THREE.CylinderGeometry(0.09, 0.12, 0.26, 10), c, 0, 0.13, 0); P(sph(0.07, 10, 8), c, 0, 0.32, 0); P(new THREE.ConeGeometry(0.075, 0.2, 10), c2, 0, 0.47, -0.01, [-0.15, 0, 0]);
      P(new THREE.ConeGeometry(0.06, 0.12, 8), c2, 0, 0.25, 0.05, [Math.PI + 0.3, 0, 0]); P(sph(0.02, 6, 4), c2, 0, 0.33, 0.07);
      if (n % 3 === 0) P(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 4), c2, 0.08, 0.35, 0.12, [0.9, 0, 0]);                       // (one's fishing)
      if (n % 3 === 1) { P(new THREE.BoxGeometry(0.16, 0.08, 0.22), c2, 0, 0.08, 0.2); P(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10), c2, 0, 0.05, 0.33, [0, 0, Math.PI / 2]); }   // (one's got a wheelbarrow)
      return 0.16; }
    case 'cherub': { const y = plinth(0.26, 0.7, 0.26); P(sph(0.1, 10, 8), c, 0, y + 0.12, 0, [0, 0, 0], [1, 1.2, 0.9]); P(sph(0.075, 10, 8), c, 0, y + 0.3, 0.01);
      for (const s of [-1, 1]) P(sph(0.09, 8, 6), c, s * 0.1, y + 0.2, -0.06, [0, 0, s * 0.5], [0.4, 1.0, 0.2]);
      P(new THREE.CylinderGeometry(0.07, 0.04, 0.05, 12), c2, 0, y + 0.42, 0.02); return 0.2; }
    case 'buddha': { const y = plinth(0.6, 0.25, 0.5); P(sph(0.3, 12, 8), c, 0, y + 0.1, 0, [0, 0, 0], [1.1, 0.4, 0.8]); P(sph(0.24, 12, 10), c, 0, y + 0.34, 0.02, [0, 0, 0], [1, 1.1, 0.9]);
      P(sph(0.13, 12, 10), c, 0, y + 0.64, 0.03); for (const s of [-1, 1]) P(sph(0.04, 6, 4), c, s * 0.12, y + 0.62, 0.02, [0, 0, 0], [0.5, 1.4, 0.6]); P(sph(0.05, 8, 6), c2, 0, y + 0.3, 0.21); return 0.4; }
    case 'heron': { for (const s of [-1, 1]) P(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 4), c, s * 0.03, 0.28, 0); P(sph(0.12, 10, 8), c, 0, 0.62, 0, [0, 0, 0], [0.8, 0.8, 1.6]);
      P(new THREE.CylinderGeometry(0.02, 0.025, 0.36, 6), c, 0, 0.82, 0.14, [0.5, 0, 0]); P(sph(0.04, 8, 6), c, 0, 0.98, 0.22); P(new THREE.ConeGeometry(0.012, 0.16, 6), c2, 0, 0.98, 0.32, [Math.PI / 2, 0, 0]); return 0.2; }
    case 'meerkat': { for (let i = 0; i < 3; i++) { const lx = (i - 1) * 0.14, s = 0.85 + (i % 2) * 0.2; P(new THREE.CapsuleGeometry(0.045 * s, 0.18 * s, 4, 8), c, lx, 0.15 * s, 0); P(sph(0.04 * s, 8, 6), c, lx, 0.3 * s, 0.01); P(new THREE.ConeGeometry(0.02 * s, 0.05 * s, 6), c2, lx, 0.3 * s, 0.05, [Math.PI / 2, 0, 0]); } return 0.26; }
    case 'eagle': { const y = plinth(0.36, 0.9, 0.36); P(sph(0.1, 10, 8), c, 0, y + 0.12, 0, [0, 0, 0], [1, 1.5, 0.9]); P(sph(0.06, 8, 6), c, 0, y + 0.3, 0.03); P(new THREE.ConeGeometry(0.02, 0.06, 6), c2, 0, y + 0.29, 0.1, [Math.PI / 2 + 0.4, 0, 0]);
      for (const s of [-1, 1]) P(new THREE.BoxGeometry(0.5, 0.025, 0.22), c, s * 0.3, y + 0.24, -0.02, [0, 0, s * 0.45]); return 0.35; }
    case 'planter': { const y = plinth(0.32, 0.6, 0.32); P(new THREE.LatheGeometry([[0.06, 0], [0.18, 0.06], [0.2, 0.2], [0.23, 0.24], [0, 0.24]].map(([a, b]) => new THREE.Vector2(a, b)), 14), c, 0, y, 0);
      P(new THREE.IcosahedronGeometry(0.2, 1), 0x2f5a26, 0, y + 0.36, 0); return 0.25; }
    case 'fountain': { P(new THREE.CylinderGeometry(0.6, 0.65, 0.3, 20), c2, 0, 0.15, 0); P(new THREE.CylinderGeometry(0.54, 0.54, 0.02, 20), 0x8ab8cc, 0, 0.27, 0); P(new THREE.CylinderGeometry(0.06, 0.08, 0.7, 10), c, 0, 0.6, 0);
      P(new THREE.CylinderGeometry(0.32, 0.18, 0.1, 16), c2, 0, 0.92, 0); P(new THREE.CylinderGeometry(0.28, 0.28, 0.01, 16), 0x8ab8cc, 0, 0.97, 0); P(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 8), c, 0, 1.1, 0);
      P(new THREE.CylinderGeometry(0.16, 0.1, 0.06, 14), c2, 0, 1.27, 0); P(sph(0.07, 10, 8), c, 0, 1.36, 0); return 0.65; }
  }
  return 0.2;
}
const ANIMALS = new Set(['lion', 'meerkat', 'heron', 'eagle']);
// fill a rectangle (world x0..x1, z0..z1) with LOTS of statues facing ry, keeping clear of `keep` boxes; a fountain in the
// middle, lions guarding it, the rest crowded round. Every one sits on its footprint (they never overlap)
export function statueGarden(k, x0, z0, x1, z1, ry, rnd, keep = []) {
  const pen = { x0, x1, z0, z1, keep: keep.slice(), all: [] };      // (what an animal has to go by if it ever shuffled: extras/statues.js)
  const placed = pen.all, free = (x, z, r) => x - r > x0 && x + r < x1 && z - r > z0 && z + r < z1 && !keep.some(b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) && placed.every(p => Math.hypot(p.x - x, p.z - z) > p.r + r + 0.05);
  const put = (kind, x, z, f = ry) => { const R0 = { lion: 0.45, gnome: 0.16, cherub: 0.2, buddha: 0.4, heron: 0.2, meerkat: 0.26, eagle: 0.35, planter: 0.25, fountain: 0.65 }[kind]; if (!free(x, z, R0)) return false; const s0 = (k.stood || []).length; statue(k, kind, x, z, f, placed.length); const me = { x, z, r: R0 }, block = { x0: x - R0 * 0.8, x1: x + R0 * 0.8, z0: z - R0 * 0.8, z1: z + R0 * 0.8, y1: 1.2 }; placed.push(me); k.blockers.push(block);
    if (ANIMALS.has(kind) && k.stood && k.stood.length === s0 + 1) k.stood[s0].moves = { kind, me, block, pen }; return true; };
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; put('fountain', mx, mz);
  for (const s of [-1, 1]) put('lion', mx + s * 1.3, mz, ry);
  const kinds = ['gnome', 'gnome', 'gnome', 'meerkat', 'cherub', 'heron', 'planter', 'eagle', 'buddha', 'gnome', 'meerkat', 'lion', 'cherub', 'gnome'];
  for (let i = 0, tries = 0; tries < 900 && placed.length < 70; tries++) { const kind = kinds[i % kinds.length]; if (put(kind, x0 + 0.3 + rnd() * (x1 - x0 - 0.6), z0 + 0.3 + rnd() * (z1 - z0 - 0.6), ry + (rnd() - 0.5) * 0.7)) i++; }
  for (const p of placed) keep.push({ x0: p.x - p.r, x1: p.x + p.r, z0: p.z - p.r, z1: p.z + p.r });      // (a garden next to it keeps clear of these)
  return placed.length;
}
