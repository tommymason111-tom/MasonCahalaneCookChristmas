// MAKING DRINKS (bar.js): EVERYTHING THAT STANDS BEHIND THE CLUBHOUSE BAR FOR IT, and how each of them is picked up, held and put back. The bottles, jars, fruit and spoons that nobody's
// touching are one draw between them (a batch); one that's in a hand is a mesh of its own. Everything's in the building's own frame (`root`). The tall fridge's two glass doors work.
//   const K = new Kit(game); await K.build(step)     K.part(id)     K.offer(P) K.take back: K.free(P)     K.fly(P, to, secs)     K.update(dt)     K.dispose()
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FOODS } from '../config.js';
import { EXTRA_MESH } from '../foods.js';
import { addHoldSpecs } from '../hold.js';
import { Opener } from '../levels/sandybay_garden.js';
import { CLUB } from '../levels/clubspec.js';
import { thing, Vessel, KIND, mats, matsSlow, letGo, button, isThing, inR } from './bar_things.js';
import { SPOT, FRIDGE, NAMES } from './bar_spots.js';

const V3 = THREE.Vector3, H = Math.PI / 2, nY = [0, -1, 0], Y = [0, 1, 0], X = [1, 0, 0], Z = [0, 0, 1], nZ = [0, 0, -1];
// ---------------------------------------------------------------- how they're held: one kind of thing for each way of holding (the thing's own shape goes inside it). It's gripped at nought
const W = { w28: 0.028, w36: 0.036, w41: 0.041, stem: 0.0055, rod: 0.0115 }, never = () => {};
{ const T = {}, D = {}, box = (w, h) => () => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshBasicMaterial({ visible: false })); m.visible = false; m.raycast = never; return m; };
  const add = (id, spec, w, h, drink) => { T[id] = spec; D[id] = { name: 'Drink', radius: Math.max(0.035, Math.min(w, h) * 0.6), mass: 0.35, bites: 99, hidden: true, ...(drink ? { drink: true } : { prop: true }) }; const make = box(w, h); let got = null; EXTRA_MESH[id] = () => (got = make()); };
  for (const k in W) { const s = { axis: nY, up: Z, at: [0, 0, 0], r: W[k] }, w = Math.max(0.05, W[k] * 2), h = k === 'rod' ? 0.2 : 0.16; add('bar_' + k, s, w, h); if (k !== 'rod') add('barDrink_' + k, s, w, h, true); }
  // (a mug by its handle, the little coffee cup's between finger and thumb, a cup by its saucer, a glass with a handle with that clear of your fingers, a bowl on the flat of your hand, a lid by its edge)
  const BY = { mug: { axis: nY, up: X, at: [0, 0, 0], r: 0.0055, on: 0.002 }, cup: { tips: 0.004, in: X, up: Y }, dish: { under: 1, at: [0, 0, 0], t: 0.014 }, ear: { axis: nY, out: X, at: [0, 0, 0], r: 0.036 } }; for (const k in BY) { add('bar_' + k, BY[k], 0.09, 0.09); add('barDrink_' + k, BY[k], 0.09, 0.09, true); }
  add('bar_pin', { tips: 0.004, pinch: X, up: Y }, 0.05, 0.16); add('bar_thin', { axis: nY, up: Z, at: [0, 0, 0], r: 0.0045 }, 0.05, 0.2); add('bar_bowl', { palm: 1, at: [0, 0.004, 0] }, 0.09, 0.06); add('bar_lid', { axis: nY, up: Z, at: [0, 0, 0], r: 0.036 }, 0.08, 0.08); add('bar_flat', { under: 1, at: [0, 0, 0], t: 0.026 }, 0.12, 0.04);
  add('bar_side', { axis: nY, up: X, at: [0, 0, 0], r: 0.0115 }, 0.16, 0.2); add('bar_tool', { tool: 1, axis: Z, up: Y, at: [0, 0, 0], r: 0.0075 }, 0.06, 0.05); /* its handle down through your fist, the bowl of it out ahead past your thumb */ add('bar_bit', { rest: [0, -0.012, 0], fwd: X }, 0.05, 0.05); Object.assign(FOODS, D); addHoldSpecs(T); }
const BY = { mug: ['mug', [0.07, 0.045, 0]], pot: ['mug', [0.066, 0.056, 0]], mulled: ['mug', [0.058, 0.058, 0]], espresso: ['cup', [0.0465, 0.03, 0]], cup: ['dish', [0, 0, 0.072]], latte: ['ear', [0, 0.055, 0]], bowl: ['bowl', [0, 0, 0]], mallowjar: ['bowl', [0, 0, 0]], sugarbowl: ['bowl', [0, 0, 0]], straw: ['pin'], teabag: ['pin'], barspoon: ['thin'], shakerlid: ['lid', [0, 0.03, 0]], blendlid: ['flat', [0, -0.006, 0.074]] }, byOf = (P) => BY[P.v ? P.v.id : P.id];
const typeOf = (P) => { const a = P.at, b = byOf(P); if (b) return 'bar_' + b[0]; if (P.v && P.v.d.jug) return 'bar_side'; if (a.lies) return 'bar_tool'; if (P.v || a.h > 0.09) { const r = a.r; return r < 0.008 && P.v ? 'bar_stem' : r < 0.013 ? 'bar_rod' : r < 0.031 ? 'bar_w28' : r < 0.0385 ? 'bar_w36' : 'bar_w41'; } return a.r < 0.013 && a.h > 0.075 ? 'bar_rod' : 'bar_bit'; };
const gripOf = (P) => { const a = P.at, b = byOf(P); if (b && b[1]) return b[1]; if (P.v && P.v.d.jug) return [0.108, 0.115, 0]; return a.hold || [0, a.grip || 0, 0]; };

// what's always out, and which way up. (turned to face you, over the counter: +z of it towards the aisle)
const OUT = ['coffeeliq', 'advocaat', 'grenadine', 'syrup', 'limejuice', 'coconut', 'redwine', 'orange', 'pineapple', 'lemonade', 'tonic', 'soda', 'ginger', 'milk', 'cream', 'cocoatin', 'teatin', 'mallowjar', 'spicejar', 'beanjar', 'sugarbowl', 'bowl', 'base', 'blendlid', 'shakerlid', 'muddler', 'barspoon', 'scoop', 'spoon',
  'mint', 'limewedge', 'lemonslice', 'limeslice', 'orangeslice', 'pinewedge', 'cherry', 'beans', 'teabag', 'cocoaspoon', 'sugarspoon', 'mallows', 'cinnamon', 'umbrella', 'straw', 'strawberry', 'berries', 'orangehot'];
const POSE = { muddler: [H, H, 0], barspoon: [H, H, 0], jug: [0, H / 2, 0], scoop: [0, Math.PI - 0.15, 0], mint: [0.1, 0.4, 0.1], pinewedge: [-1.2, H, 0], limewedge: [-0.7, 0.9, 0], cinnamon: [H, H + 0.3, 0], teabag: [-1.35, H, 0], umbrella: [0.2, 0.6, 0.25], straw: [0.15, 1, 0.1], bowl: [0, 0.4, 0], lemonslice: [0.1, H, 0.1], limeslice: [0.12, 0.7, 0.1], orangeslice: [0.1, 1.1, 0.1], coconut: [0, H - 0.1, 0], orangehot: [0, 0, 0], pineapple: [0, H + 0.08, 0], tonic: [0, H - 0.12, 0] };
const HOMES = { shakerlid: 'tinlid', pinewedge: 'pinewedge' };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new V3(), _s = new V3(), ONE = new V3(1, 1, 1);

const _lm = new THREE.Matrix4(), _ls = new THREE.Vector3();
export class Kit {
  constructor(g) { this.g = g; this.P = new Map(); this.flying = []; this.made = []; this.doors = []; const R = this.root = new THREE.Group(); R.name = 'behind the bar'; R.position.set(CLUB.x, 0, CLUB.z); R.rotation.y = CLUB.ry; R.userData.live = true; R.updateMatrixWorld(true);
    // (the gold line on a glass: pour up to here)
    const L = this.line = new THREE.Mesh(new THREE.TorusGeometry(1, 0.036, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffc62e, transparent: true, opacity: 0.95, depthTest: false })); L.name = 'the line'; L.geometry.rotateX(Math.PI / 2); L.renderOrder = 6; L.matrixAutoUpdate = false; L.visible = false; L.userData.live = true; L.raycast = () => {}; this.made.push(L.geometry, L.material); R.add(L); }
  // the line round that glass, that full (m: where the glass is, in the bar's own frame)
  mark(G, full, on = true, m = null) { const L = this.line; L.visible = on; if (!on) return; const d = G.v.d, y = d.y0 + (d.y1 - d.y0) * Math.max(0, Math.min(0.97, full)), r = inR(d, y) + (d.steel || d.col ? -0.001 : 0.0022); if (!m) { G.o.updateMatrix(); m = G.o.matrix; } L.matrix.copy(m).multiply(_lm.makeTranslation(0, y, 0)).scale(_ls.set(r, r * 0.7, r)); L.matrixWorldNeedsUpdate = true; }
  // a few at a time (step: a breather, so nothing's held up)
  async build(step) {
    const R = this.root, own = []; await matsSlow(step); for (const id of ['strawberry', 'scoopice']) { thing(id); await step(); }
    for (const id of OUT) { const o = thing(id === 'orangehot' ? 'orangeslice' : id); o.userData.id = id; this.P.set(id, this.put(id, o, null)); own.push(o); await step(); }
    // the ones that never move, and what they stand on: the tray, the brown mat, the front racks in the fridge, the cherries' dish, the straws' beaker
    const flat = (w, h, d, col, at, gl = 0.3) => { const g = new THREE.BoxGeometry(w, h, d), n = g.attributes.position.count, c = new THREE.Color(col), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aGl', new THREE.BufferAttribute(new Float32Array(n).fill(gl), 1)); const u = g.attributes.uv; for (let i = 0; i < n; i++) u.setXY(i, this.white[0], this.white[1]); const m = new THREE.Mesh(g, mats().solid); m.position.set(...at); this.made.push(g); return m; };
    const w0 = this.P.get('milk').o.geometry.attributes.uv; this.white = [w0.getX(0), w0.getY(0)];
    const T = SPOT.tray, still = [flat(0.26, 0.008, 0.66, 0x6b4128, [T[0], T[1] + 0.006, T[2]], 0.6), flat(0.012, 0.02, 0.66, 0x8a5636, [T[0] + 0.125, T[1] + 0.012, T[2]], 0.6), flat(0.012, 0.02, 0.66, 0x8a5636, [T[0] - 0.125, T[1] + 0.012, T[2]], 0.6), flat(0.3, 0.005, 0.46, 0x5a2f1c, [SPOT.hotmat[0], SPOT.hotmat[1] + 0.0035, SPOT.hotmat[2]], 0.1)];
    for (const i of [3, 4]) for (const s of [-1, 1]) still.push(flat(0.085, 0.004, 0.52, 0xd4dae0, [11.65 - 7.728, FRIDGE.shelf[i] + 0.0015, FRIDGE.z + s * 0.29], 0.9));
    for (const [x, z] of [[0.012, 0.012], [-0.014, 0.006], [0.002, -0.014]]) { const c = thing('cherry'); c.position.set(SPOT.cherries[0] + x, SPOT.cherries[1] + 0.018, SPOT.cherries[2] + z); still.push(c); }
    for (let i = 0; i < 4; i++) { const c = thing(i === 3 ? 'umbrella' : 'straw'), a = i * 1.7; c.position.set(SPOT.straws[0] + Math.sin(a) * 0.016, SPOT.straws[1] + (i === 3 ? 0.12 : 0.016), SPOT.straws[2] + Math.cos(a) * 0.016); c.rotation.set(Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12); still.push(c); }
    await step(); for (const o of still) o.updateMatrix(); await this.batch(own, still, step); await step();
    { const v = new Vessel('highball'); v.root.position.set(...SPOT.straws); this.beaker = v; R.add(v.root); const d = new Vessel('espresso'); d.root.position.set(...SPOT.cherries); d.root.scale.set(1.2, 0.5, 1.2); this.dish = d; R.add(d.root); }
    for (const [id, k, at] of [['tin', 'tin', 'tin'], ['jug', 'jug', 'jug'], ['pot', 'pot', 'pot']]) { const v = new Vessel(k); this.P.set(id, this.put(id, v.root, v, SPOT[at])); R.add(v.root); await step(); }
    // the buttons: the coffee machine's two, and the blender's
    for (const [id, c, r] of [['coffeeB', 0xffa53a, 0.018], ['waterB', 0x3fa8ff, 0.018]]) { const b = button(r, c); b.position.set(...SPOT[id]); b.rotation.y = H; b.position.x += 0.004; R.add(b); this[id] = b; this.made.push(b.material); } { const b = button(0.0165, 0x35d06a), B = SPOT.base; b.position.set(B[0] + 0.083, B[1] + 0.0635, B[2]); b.rotation.set(-0.17, H, 0, 'YXZ'); R.add(b); this.blendB = b; this.made.push(b.material); }
    await step(); this.fridge(); await step(); R.traverse(o => { o.raycast = never; o.userData.live = true; });
  }
  put(id, o, v, at = SPOT[HOMES[id] || id]) { const r = POSE[id] || [0, H, 0]; o.rotation.set(r[0], r[1], r[2], 'YXZ'); o.position.set(...at); o.updateMatrix(); return { id, o, v, at: o.userData.at, home: o.position.clone(), hq: o.quaternion.clone(), it: null, ix: -1, ...{ name: NAMES[id] } }; }
  async batch(own, still, step) { const all = [...own, ...still]; let nv = 0, ni = 0; const seen = new Set(); for (const o of all) if (!seen.has(o.geometry)) { seen.add(o.geometry); nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; }
    const B = this.bm = new THREE.BatchedMesh(all.length, nv, ni, mats().solid), G = new Map(); let n = 0; B.name = 'bar things'; B.frustumCulled = false; B.sortObjects = false; for (const o of all) { let g = G.get(o.geometry); if (g === undefined) { G.set(o.geometry, g = B.addGeometry(o.geometry)); if (++n % 2 === 0) await step(); } const i = B.addInstance(g); B.setMatrixAt(i, o.matrix); const P = this.P.get(o.userData.id); if (P && P.o === o) P.ix = i; } this.root.add(B); this.geo = G; }
  part(id) { return this.P.get(id); }
  // a glass (fresh each drink)
  glass(kind, at) { const v = new Vessel(kind), P = this.put('glass', v.root, v, at); P.name = NAMES[kind]; this.root.add(v.root); return P; }
  // on its own two feet: out of the batch, a mesh you can move
  loose(P, on = true) { if (P.ix >= 0) { this.bm.setVisibleAt(P.ix, !on && !P.hid); if (on) { if (!P.o.parent) this.root.add(P.o); } else P.o.removeFromParent(); } }
  // there for the taking: it's a thing in the game now, lit up and picked up like any other
  offer(P) {
    if (P.it) return P.it; const g = this.g, I = g.items; this.flying = this.flying.filter(f => f.P !== P); this.loose(P); const o = P.o; o.updateWorldMatrix(true, false); const G = gripOf(P), q = o.getWorldQuaternion(new THREE.Quaternion()), at = new V3(...G).applyMatrix4(o.matrixWorld);
    I.__nhNoGuard = true; let it; try { it = I.spawn(P.type || typeOf(P), at); } finally { I.__nhNoGuard = false; } it.spawnScale = 1; it.obj.scale.setScalar(1); it.obj.quaternion.copy(q); it.resting = it.shelf = true; it.remoteOwner = 'bar'; it.stick = true; it.temp = false; if (it.halo) it.halo.visible = false; it.vel.set(0, 0, 0); it.obj.add(o); o.position.set(-G[0], -G[1], -G[2]); o.quaternion.identity(); it.bar = P; P.it = it; P.G = G; return it; }
  // out of your hand (or off the counter): it's scenery again, where it is
  free(P) { const it = P.it; if (!it) return; const g = this.g, p = g.player; P.it = null; for (const h of p.hands) if (h.held === it) h.held = null; const f = p.flatHolder; if (f && f.held === it) { f.held = null; p.lowerHand && p.lowerHand(); } this.root.updateMatrixWorld(true); if (it.obj.parent) it.obj.updateMatrixWorld(true); this.root.attach(P.o); it.bar = null; it.stick = false; it.onPlace = null; it.remoteOwner = null; if (it.halo) it.halo.visible = true; if (!it.dead) g.items.remove(it); }
  // through the air to where it goes: up a bit and over
  fly(P, to = P.home, q = P.hq, secs = 0.5, then = null) { this.free(P); this.flying = this.flying.filter(f => f.P !== P); if (secs <= 0) { P.o.position.copy(to); P.o.quaternion.copy(q); if (then) then(); return; } this.flying.push({ P, a: P.o.position.clone(), qa: P.o.quaternion.clone(), b: to.clone(), qb: q.clone(), t: 0, secs: secs + P.o.position.distanceTo(to) * 0.12, then }); }
  goHome(P, secs = 0.5) { P.rest = null; this.fly(P, P.home, P.hq, secs, () => this.loose(P, false)); }
  update(dt) { for (let i = this.flying.length - 1; i >= 0; i--) { const f = this.flying[i], o = f.P.o; f.t += dt; const u = Math.min(1, f.t / f.secs), e = u * u * (3 - 2 * u); o.position.lerpVectors(f.a, f.b, e); o.position.y += Math.sin(Math.PI * e) * Math.min(0.12, 0.04 + f.a.distanceTo(f.b) * 0.1); o.quaternion.slerpQuaternions(f.qa, f.qb, e); if (u >= 1) { this.flying.splice(i, 1); if (f.then) f.then(); } } }

  // THE TALL FRIDGE'S DOORS: glass in thin dark frames, a long steel handle each by the middle, hung at the outside edges
  fridge() {
    const room = this.g.room, D = room.doors; if (!D) return; const { W: w, y0, y1, floor, x, z } = FRIDGE, h = y1 - y0, dark = new THREE.MeshLambertMaterial({ color: 0x17181b }), steel = mats().solid; this.made.push(dark);
    const box = (a, b, c, px, py, pz) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(px, py, pz); return g; };
    for (const s of [-1, 1]) { const G = new THREE.Group(), L = w - 0.014, k = -s; G.position.set(x + 0.004, floor + y0, z + s * (w - 0.006)); G.name = 'the clubhouse fridge door';      // (hinged at nought; it runs along z towards the middle: k)
      const F = [box(0.024, h, 0.034, 0.012, h / 2, k * 0.017), box(0.024, h, 0.034, 0.012, h / 2, k * (L - 0.017)), box(0.024, 0.04, L, 0.012, 0.02, k * L / 2), box(0.024, 0.04, L, 0.012, h - 0.02, k * L / 2)]; { const g = mergeGeometries(F); for (const f of F) f.dispose(); this.made.push(g); G.add(new THREE.Mesh(g, dark)); }
      const gg = box(0.006, h - 0.07, L - 0.06, 0.012, h / 2, k * L / 2), pane = new THREE.Mesh(gg, this.pane || (this.pane = new THREE.MeshLambertMaterial({ color: 0xdfeef4, transparent: true, opacity: 0.16, depthWrite: false }))); pane.renderOrder = 4; this.made.push(gg); G.add(pane);
      const hg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.024, 0.62, 0], [0.052, 0.64, 0], [0.052, 0.92, 0], [0.052, 1.18, 0], [0.024, 1.2, 0]].map(p => new V3(p[0], p[1], k * (L - 0.028))), false, 'centripetal'), 28, 0.008, 10), hm = new THREE.Mesh(hg, this.steel || (this.steel = new THREE.MeshLambertMaterial({ color: 0xc9ccd1, emissive: 0x2a2c30 }))); this.made.push(hg); G.add(hm); G.userData.live = true; G.traverse(o => { o.userData.live = true; });
      this.root.add(G); G.updateMatrixWorld(true); const bx = new THREE.Box3(new V3(0, 0, Math.min(0, k * L)), new V3(0.06, h, Math.max(0, k * L))), d = new Opener(G, { name: 'clubhouse fridge', axis: 'y', angle: k * 1.42, box: bx, handle: new V3(0.052, 0.91, k * (L - 0.028)), auto: 14, noSweep: true }); d.side = s; D.push(d); this.doors.push(d); } this.made.push(this.pane, this.steel); const rc = this.g.player.reach; if (rc) rc.todo = null; }
  // the door a thing's behind (or null)
  doorOf(P) { const h = P.home; if (h.x > FRIDGE.x || Math.abs(h.z - FRIDGE.z) > FRIDGE.W || h.y > 1.8) return null; return this.doors.find(d => (h.z - FRIDGE.z) * d.side > 0) || null; }
  dispose() {
    for (const P of this.P.values()) { this.free(P); if (P.v) P.v.dispose(); } const D = this.g.room.doors, rc = this.g.player.reach; for (const d of this.doors) { const i = D ? D.indexOf(d) : -1; if (i >= 0) D.splice(i, 1); if (rc) { for (const h of this.g.player.hands) if (h.door && h.door.d === d) h.door = null; const j = rc.doors.findIndex(q => q.d === d); if (j >= 0) { for (const Q of rc.doors[j].handles) if (Q.mesh) { Q.mesh.removeFromParent(); Q.mesh.geometry.dispose(); } rc.doors.splice(j, 1); } if (rc.todo) rc.todo = rc.todo.filter(q => q.d !== d); } }
    if (this.beaker) this.beaker.dispose(); if (this.dish) this.dish.dispose(); this.root.removeFromParent(); if (this.bm) this.bm.dispose(); for (const o of this.made) o.dispose(); for (const h of this.g.player.hands) if (h.aim) h.aim.k = h.aim.x = h.aim.H = null; this.P.clear(); this.flying.length = 0; letGo(); }
}
export { KIND, isThing, typeOf, gripOf };
