// THE NEIGHBOURS' CARS, FOR REAL (the dream): what a parked one turns into the moment you lay a hand on it. The same Car as the family's (drive.js), with front doors that
// open, windows that break and a glove box. Made by tools/things/stolen.py, one small file for each of the four shapes, fetched when it's wanted; it wears pictures the
// park and the family's cars have here already, so it matches the parked one exactly and there's no new picture to send to the graphics chip.
import * as THREE from 'three';
import * as things from '../../things.js';
import { Car, CARS } from '../drive.js';
import { SCREENS } from '../satnav.js';
import { AT } from '../turbo.js';
import { SWITCH } from '../wheel.js';
import { shapeOf } from '../../levels/carshape.js';

const FILES = 'a3cd84d7e1';      // (stolen.py writes this: the files' own fingerprint)
const WIDE = 1.2, _m = new THREE.Matrix4(), _c = new THREE.Color(), _v = new THREE.Vector3(), SHAPES = new Map(), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a);      // (WIDE: how far its door opens, radians)

// ---- a shape, fetched and got ready: what's in the file, and its measurements written down where the family's are
export function shapeFor(n) { let p = SHAPES.get(n); if (!p) { SHAPES.set(n, p = get(n)); p.catch(() => SHAPES.delete(n)); } return p; }
async function get(n) {
  const { car: I, all } = await things.dress(`./assets/dream/car${n}.tex?v=${FILES}`), id = 'st-' + n, B = CARS[I.base], on = (p, k) => p && I.d[k] ? p.map((v, i) => v + I.d[k][i]) : p, w = all.wheel[0].boundingBox;
  CARS[id] = { who: 'Somebody', own: "SOMEBODY'S CAR", like: I.base, L: I.L, W: I.W, H: I.H, front: I.front, rear: I.rear, track: I.track - (w.min.x + w.max.x) / 2, r: I.r, eye: I.eye, steer: I.steer, tilt: I.tilt, bonnet: I.bonnet, dash: B.dash && { ...B.dash, at: on(B.dash.at, 'dash') }, hands: B.hands && { ...B.hands, mph: on(B.hands.mph, 'mph'), rpm: on(B.hands.rpm, 'rpm') },
    screen: { ...SCREENS[I.base], at: on(SCREENS[I.base].at, 'screen') }, turbo: on(AT[I.base], 'turbo'), switch: on(SWITCH[I.base], 'switch') };
  shapeOf(id, I.top); all.body[1] = all.door[1] = all.wheel[1] = things.painted(all.body[1]); for (const k of ['in', 'card', 'lid', 'steer']) all[k][1] = things.inside(all[k][1]); for (const k of ['in', 'steer', 'wheel']) things.put(id + '-' + k, ...all[k]);
  return { n, id, I, all };
}
export async function letGo() { const L = [...SHAPES.values()]; SHAPES.clear(); for (const p of L) try { const M = await p; delete CARS[M.id]; for (const k of ['in', 'steer', 'wheel']) things.take(M.id + '-' + k); for (const [g] of Object.values(M.all)) g.dispose(); } catch (e) {} }

// ---- one of them. T: the parked one it takes the place of: { x, z, y, ry, col, horns (it's the one with felt antlers on) }
//
// TWO DOORS, ONE LOT OF SUMS. The passenger's is the driver's seen in a mirror: the same shapes, in a group that's turned inside out (x to -x). Everything about a door (how far open it is, its cracks, how near it is to
// giving) is one of its two Leaves, and car.side says which one's being talked about: -1 the driver's, 1 the passenger's. Spots on the car are always given as if it was the driver's (frame(), into(), outOf())
class Leaf { constructor(side) { this.side = side; this.broken = false; this.cracks = 0; this.give = 0; this.a = this.av = 0; this.to = null; this.strain = 0; this.goes = this.opens = 0; this.hitAt = null; this.seen = undefined; this.horn = null; this.door = this.win = this.skin = this.card = this.crack = this.teeth = null; } }
const LEAF = ['broken', 'cracks', 'give', 'a', 'av', 'to', 'strain', 'goes', 'opens', 'hitAt', 'seen', 'horn', 'door', 'win', 'skin', 'card', 'crack', 'teeth'], MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1), _f = new THREE.Matrix4();
export class Stolen extends Car {
  constructor(M, T, g) {
    super(M.id, { x: T.x, z: T.z, ry: T.ry, blocks: [] }, g.scene, true); this.stolen = true; this.M = M; this.T = T; this.g = g; this.locked = true; this.leaves = [new Leaf(-1), new Leaf(1)]; this.side = T.side || -1; this.lidA = 0; this.lidTo = 0; this.dim = T.far && T.far.inn ? T.far.dark || 0 : 1; const { I, all } = M, G = this.body;
    const paint = (k) => { const m = new THREE.InstancedMesh(all[k][0], all[k][1], 1); m.setMatrixAt(0, _m.identity()); m.setColorAt(0, _c.fromArray(T.col)); m.receiveShadow = true; m.name = 'stolen car: ' + k; m.computeBoundingSphere(); return m; }, plain = (k, glass) => { const m = new THREE.Mesh(...all[k]); if (glass) m.renderOrder = 3; else m.receiveShadow = true; m.name = 'stolen car: ' + k; return m; };
    this.out = paint('body'); G.add(this.out); this.glass = plain('glass', true); G.add(this.glass);
    for (let i = 0; i < 4; i++) this.wheels.setColorAt(i, _c.fromArray(T.col)); this.wheels.receiveShadow = true;
    for (const l of this.leaves) { const D = l.door = new THREE.Group(); D.position.set(...I.hinge); l.skin = paint('door'); l.card = plain('card'); l.win = plain('win', true); D.add(l.skin, l.card, l.win); if (l.side < 0) G.add(D); else { const M = new THREE.Group(); M.scale.x = -1; M.add(D); G.add(M); } }
    this.panes = [this.glass, ...this.leaves.map(l => l.win)].map(o => { const s = o.geometry, g = o.geometry = new THREE.BufferGeometry(); for (const k in s.attributes) g.setAttribute(k, k === 'color' ? s.attributes[k].clone() : s.attributes[k]); g.setIndex(s.index); g.boundingBox = s.boundingBox; g.boundingSphere = s.boundingSphere; return [g, s.attributes.color.array]; }); this.fade(this.dim * this.dim);      // (how clear its windows are is its own: to begin with, as clear as the parked one's were (levels/seein.js))
    const L = this.lid = new THREE.Group(); L.position.set(...I.lid); L.add(plain('lid')); G.add(L); this.box = new THREE.Group(); this.box.position.set(...I.box); G.add(this.box); if (T.horns) this.horns();
    this.group.traverse(o => { o.castShadow = false; }); this.stand(); this.near(0);
  }
  // (exactly where the parked one is: that's stood level, however the ground lies, till it's driven)
  stand() { const T = this.T; this.y = T.y || 0; this.group.position.set(T.x, this.y, T.z); this.group.rotation.set(0, T.ry, 0, 'YXZ'); this.group.updateMatrixWorld(true); this.turnWheels(); }
  drive(floor) { this.floor = floor; for (const m of [this.out, ...this.leaves.map(l => l.skin), this.wheels]) m.castShadow = true; this.locked = false; this.shut(); }
  near(d) { super.near(d); const on = !!(this.in && this.in.visible); if (this.box) { for (const l of this.leaves) l.card.visible = on; this.lid.visible = this.box.visible = on; } }
  // the antlers clipped on its front windows, and its red nose: each goes with its door
  horns() { const L = things.parts('pc-reindeer'); if (!L) return; const [g, m] = L[0], P = g.attributes.position, I = g.index.array, sets = [[], [], []]; for (let i = 0; i < I.length; i += 3) { const x = P.getX(I[i]); (x < -0.45 ? sets[1] : x > 0.45 ? sets[2] : sets[0]).push(I[i], I[i + 1], I[i + 2]); }
    const [a, b, c] = sets.map(s => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(s); q.computeBoundingSphere(); const o = new THREE.Mesh(q, m); o.receiveShadow = true; return o; }); this.body.add(a); const [D, E] = this.leaves; D.horn = b; b.position.copy(D.door.position).negate(); D.door.add(b); E.horn = c; c.position.copy(b.position); c.scale.x = -1; E.door.add(c); this.mine = [a, b, c]; }

  // ---------------------------------------------------------------- where a spot in the world is on it, and the other way
  into(p, out) { this.group.worldToLocal(out.copy(p)); if (this.side > 0) out.x = -out.x; return out; }
  outOf(p, out) { out.copy(p); if (this.side > 0) out.x = -out.x; return this.body.localToWorld(out); }
  frame() { return this.side > 0 ? _f.multiplyMatrices(this.group.matrixWorld, MIRROR) : _f.copy(this.group.matrixWorld); }
  // each of its doors in turn
  both(fn) { const s = this.side; for (const l of this.leaves) { this.side = l.side; fn(l); } this.side = s; }
  get leaf() { return this.leaves[this.side > 0 ? 1 : 0]; }
  // how far out the driver's window is there (its own frame), and whether that spot is on the glass
  pane(y, z) { const p = this.M.I.plane; return p[0] + p[1] * y + p[2] * z; }
  onPane(y, z) { return inside(this.M.I.outline, z, y); }
  onDoor(y, z) { return inside(this.M.I.edge, z, y); }

  // ---------------------------------------------------------------- the window: it crazes, then it goes
  craze(y, z, more) {
    const I = this.M.I, g0 = this.M.all.win[0], b = g0.boundingBox, h = I.hinge, W = b.max.z - b.min.z, H = b.max.y - b.min.y; this.cracks++;
    if (!this.crack) { const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * H / W); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.redrawn = true; const g = new THREE.BufferGeometry(), P = g0.attributes.position, uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { uv[i * 2] = (P.getZ(i) - b.min.z) / W; uv[i * 2 + 1] = (P.getY(i) - b.min.y) / H; } g.setAttribute('position', P); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(g0.index);
      this.crack = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); this.crack.renderOrder = 4; this.crack.position.x = -0.003; this.door.add(this.crack); }
    const t = this.crack.material.map, c = t.image; web(c.getContext('2d'), c.width, c.height, (z - h[2] - b.min.z) / W * c.width, (1 - (y - h[1] - b.min.y) / H) * c.height, more); t.needsUpdate = true; }
  // (bits: where they fly off to, steal_bits.js. The rubber round the edge keeps hold of a few jagged ones)
  smash() {
    if (this.broken) return; this.broken = true; this.win.visible = false; if (this.crack) this.crack.visible = false; const O = this.M.I.outline, h = this.M.I.hinge, P = [], N = [], C = [], n = O.length; let cx = 0, cz = 0; for (const [z, y] of O) { cx += y / n; cz += z / n; }
    const put = (z, y) => { P.push(this.pane(y, z) - h[0], y - h[1], z - h[2]); N.push(-1, 0.2, 0); C.push(0.05, 0.09, 0.08, 0.5); };
    for (let i = 0; i < n; i++) { const [z0, y0] = O[i], [z1, y1] = O[(i + 1) % n], l = Math.hypot(z1 - z0, y1 - y0), k = Math.max(1, Math.round(l / 0.028)); for (let j = 0; j < k; j++) { if (Math.random() < 0.22) continue; const a = j / k, b = (j + 1) / k, m = (a + b) / 2 + rnd(-0.6, 0.6) / k, d = Math.random() ** 3 * 0.1 + rnd(0.004, 0.022), zm = z0 + (z1 - z0) * m, ym = y0 + (y1 - y0) * m, q = Math.hypot(cz - zm, cx - ym) || 1; put(z0 + (z1 - z0) * a, y0 + (y1 - y0) * a); put(z0 + (z1 - z0) * b, y0 + (y1 - y0) * b); put(zm + (cz - zm) / q * d, ym + (cx - ym) / q * d); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); this.teeth = new THREE.Mesh(g, this.win.material); this.teeth.renderOrder = 3; this.door.add(this.teeth); }

  // ---------------------------------------------------------------- the door
  pull(a) { this.strain = Math.max(this.strain, a); }      // (it gives a crack's worth, and springs back)
  open(v = 5) { this.locked = false; this.to = WIDE; this.av = Math.max(this.av, v); }
  shut() { for (const l of this.leaves) if (l.a > 0.001 || l.to) l.to = 0; }
  // hold: how far open the hand that's got hold of it has it (null: nobody has)
  swing(dt, hold = null) { const was = this.a; let hit = false;
    if (hold !== null) { const a = clamp(hold, 0, WIDE); this.av = clamp((a - this.a) / Math.max(dt, 0.004), -9, 9); this.a = a; if (a > 0.3) this.to = WIDE; }
    else if (this.to !== null) { this.av += ((this.to - this.a) * (this.to ? 26 : 60) - this.av * 5.2) * dt; this.a += this.av * dt; if (this.a > WIDE + 0.05) { this.a = WIDE + 0.05; hit = this.av > 2; this.av *= -0.25; } if (this.a < 0) { this.a = 0; hit = Math.abs(this.av) > 0.8; this.av = 0; if (this.to === 0) this.to = null; } }
    this.strain *= Math.exp(-9 * dt); if (this.strain < 2e-4) this.strain = 0; const r = this.a + this.strain; if (r !== this.seen) { this.seen = r; this.door.rotation.y = r; } void was; return hit; }
  // the glove box. (jog: 1 to 0, it's been tried and it's stuck: it rattles)
  glove(dt) { const d = this.lidTo - this.lidA, j = this.jog || 0; if (!d && !j) return; if (j) this.jog = Math.max(0, j - dt * 3); this.lidA = Math.abs(d) < 0.004 ? this.lidTo : this.lidA + d * Math.min(1, dt * 9); this.lid.rotation.x = -this.lidA - 0.06 * (this.jog || 0) * Math.abs(Math.sin((this.jog || 0) * 9.4)); }
  // its windows: as black as the parked one's to begin with (1), and in a moment you can see in (0)
  fade(k) { for (const [g, w] of this.panes) { const c = g.attributes.color, a = c.array; for (let i = 3; i < w.length; i += 4) a[i] = w[i] + (0.985 - w[i]) * k; c.needsUpdate = true; } }
  clearing(dt) { if (this.dim <= 0) return; this.dim = Math.max(0, this.dim - dt * 1.1); this.fade(this.dim * this.dim); }

  // ---------------------------------------------------------------- its indicators, all four going
  flash(on) { if (!this.lights) { if (!on) return; const P = [], U = [], X = []; for (const [x, y, z, a, b, c] of this.M.I.lamps) { const f = _v.set(a, b, c).normalize().clone(), r = new THREE.Vector3(0, 1, 0).cross(f).normalize(), u = f.clone().cross(r), k = P.length / 3, s = z > 0 ? 0.24 : 0.21; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + r.x * i * s + u.x * j * s, y + r.y * i * s + u.y * j * s, z + r.z * i * s + u.z * j * s); U.push((i + 1) / 2, (j + 1) / 2); } X.push(k, k + 1, k + 2, k, k + 2, k + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(X); this.lights = new THREE.Mesh(g, amber()); this.lights.renderOrder = 6; this.lights.name = 'indicators'; this.body.add(this.lights); }
    this.lights.visible = on; }

  dispose(nav) {
    if (this.unit) { if (nav) { const i = nav.units.indexOf(this.unit); if (i >= 0) nav.units.splice(i, 1); } this.unit.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.dispose(); } }); } super.dispose(); this.out.dispose(); for (const l of this.leaves) l.skin.dispose(); for (const [g] of this.panes) g.dispose(); if (this.mine) for (const o of this.mine) o.geometry.dispose(); for (const l of this.leaves) { if (l.crack) { l.crack.geometry.dispose(); l.crack.material.map.dispose(); l.crack.material.dispose(); } if (l.teeth) l.teeth.geometry.dispose(); } if (this.lights) this.lights.geometry.dispose(); }
}
for (const k of LEAF) Object.defineProperty(Stolen.prototype, k, { get() { return this.leaf[k]; }, set(v) { this.leaf[k] = v; } });
export { MIRROR };
const inside = (O, x, y) => { let on = false; for (let i = 0, j = O.length - 1; i < O.length; j = i++) { const [a, b] = O[i], [c, d] = O[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; };
// a soft round light, for the indicators and the hints
const glowT = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,0.85)'); r.addColorStop(0.42, 'rgba(255,255,255,0.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.userData.keep = true; return t; };
let AMBER = null; const amber = () => AMBER || (AMBER = new THREE.MeshBasicMaterial({ map: glowT(), color: new THREE.Color(1.6, 0.72, 0.08), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false }));

// ---- cracked glass, drawn: rays out from where it was hit, the rings between them, and a frosted patch at the middle of it
function web(g, W, H, x, y, more) {
  const n = 15 + Math.round(Math.random() * 5), far = Math.hypot(W, H), rays = []; g.lineCap = 'round'; for (let i = 0; i < n; i++) { let a = (i + rnd(-0.3, 0.3)) / n * 6.283; const L = [[x, y]]; let r = 0, px = x, py = y; while (r < far) { const s = rnd(18, 60) * (1 + r / 260); r += s; a += rnd(-0.09, 0.09); px += Math.cos(a) * s; py += Math.sin(a) * s; L.push([px, py]); } rays.push(L); }
  const line = (L, w, o) => { g.strokeStyle = `rgba(235,250,248,${o})`; g.lineWidth = w; g.beginPath(); g.moveTo(...L[0]); for (const p of L) g.lineTo(...p); g.stroke(); }; for (const L of rays) { line(L, 2.6, 0.35); line(L, 1.1, 0.95); }
  const at = (L, r) => { let d = 0; for (let i = 1; i < L.length; i++) { const s = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (d + s >= r) { const k = (r - d) / s; return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k]; } d += s; } return L[L.length - 1]; };
  for (let r = 13; r < (more ? far : far * 0.55); r *= 1.33) for (let i = 0; i < n; i++) if (Math.random() < (more ? 0.9 : 0.72)) line([at(rays[i], r * rnd(0.9, 1.1)), at(rays[(i + 1) % n], r * rnd(0.9, 1.1))], 1.2, 0.8);
  const R = more ? 150 : 74; for (let i = 0; i < (more ? 900 : 420); i++) { const a = Math.random() * 6.283, d = R * Math.random() ** 0.8, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d, b = Math.random() * 6.283, l = rnd(3, 11); line([[u, v], [u + Math.cos(b) * l, v + Math.sin(b) * l]], 0.9, 0.6 * (1 - d / R) + 0.1); }
  const f = g.createRadialGradient(x, y, 0, x, y, R * 0.8); f.addColorStop(0, 'rgba(240,252,250,0.55)'); f.addColorStop(1, 'rgba(240,252,250,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H); if (more) { g.fillStyle = 'rgba(225,240,238,0.12)'; g.fillRect(0, 0, W, H); } }
// (what's drawn with something new, for steal.js to have built off to the side before it's wanted)
export const extras = () => [amber(), new THREE.MeshBasicMaterial({ map: amber().map, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })];
