// TAKING A POLICE CAR (the dream): one that's stopped, with nobody left sat in it, is yours for the having: get in from either side, no window to break. It's their own car, not a
// stand-in: the same shapes and paint (cops_car.js's Kit), wrapped up as one of the family's (drive.js's Car) so everything a car does here it does as well: the wheel turns, the sat nav's
// on its screen, the turbo's by your hand, you can get out and leave it. Its blue lights keep flashing, and the horn's the siren: on, and off again.
//
// How: stood by one you could have, a Patrol that can't be seen stands exactly where it is, so Driving finds it like any other car (its sign, its button, a tap on it). The moment you're in,
// theirs goes back in the box and this is the one that's drawn: the same doors open, the same dent of a lean on it.
import * as THREE from 'three';
import * as things from '../../things.js';
import { Car, CARS } from '../drive.js';
import { shapeOf } from '../../levels/carshape.js';
import { PC } from './cops_car.js';
import { CarSound } from './cops_sound.js';

const ID = 'police', STEER = [-0.39, 1.02, 0.42], LEANS = 22 * Math.PI / 180, MOST = 3, NEAR = 5, V = () => new THREE.Vector3(), _v = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _p = V(), _s = new THREE.Vector3(1, 1, 1), _X = new THREE.Vector3(1, 0, 0);

// its measurements, where the family's are; its steering wheel cut out of the rest of it, so it turns; and a little panel for the speed
let made = null;
// (it's a lot of going through a lot of triangles, and it's done just as you'd be reaching for what's in the glove box: so it stops for breath, at every yield. make(): all of it now, if it's wanted before that's finished)
export function make(kit) { for (const _ of making(kit)); return made; }
export function* making(kit) {
  if (made) return; const [g, mat] = kit.open[0], P = g.attributes.position, I = g.index ? g.index.array : Uint32Array.from({ length: P.count }, (_, i) => i), rim = [], rest = [], c = Math.cos(LEANS), s = Math.sin(LEANS);
  const on = (i) => { const x = P.getX(i) - STEER[0], y = P.getY(i) - STEER[1], z = P.getZ(i) - STEER[2], u = y * c - z * s, w = y * s + z * c; return Math.abs(w) < 0.036 && x * x + u * u < 0.21 * 0.21; };
  for (let i = 0; i < I.length; i += 3) (on(I[i]) && on(I[i + 1]) && on(I[i + 2]) ? rim : rest).push(I[i], I[i + 1], I[i + 2]);
  yield; const part = (L) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(L); return q; }, body = part(rest), wheel = few(g, rim); yield; const shell = yield* split(body), doors = []; for (const d of kit.doors) doors.push(yield* split(d[0][0])); const high = yield* heights(kit.shut); if (made) return; const cab = cabin(mat), trim = new THREE.MeshBasicMaterial({ vertexColors: true });
  wheel.applyMatrix4(_m.makeTranslation(-STEER[0], -STEER[1], -STEER[2])).applyMatrix4(_m.makeRotationX(LEANS)); wheel.computeBoundingBox(); wheel.computeBoundingSphere(); things.put(ID + '-steer', wheel, mat);
  const dial = new THREE.PlaneGeometry(0.15, 0.062).rotateX(-0.12).rotateY(Math.PI).translate(-0.39, 1.092, 0.515); dial.computeBoundingBox(); const black = new THREE.MeshBasicMaterial({ color: 0x07090d }); things.put(ID + '-in', dial, black);
  CARS[ID] = { who: 'The police', own: 'THE POLICE CAR', like: 'captur', L: PC.L, W: PC.W, H: PC.H, front: PC.front, rear: PC.rear, track: PC.track, r: PC.r, eye: [-0.39, 1.30, -0.13], steer: STEER, tilt: 24, bonnet: 1.05, dash: { at: [-0.39, 1.094, 0.510], w: 0.09, tip: -0.12 },
    screen: { at: [0.02, 1.13, 0.5490], tilt: 14, yaw: 0, w: 0.244, h: 0.152, off: 0.006, px: [640, 400] }, turbo: [0, 0.80, 0.16], switch: [-0.672, 1.075, 0.590] };
  shapeOf(ID, high); made = { shell, doors, cab, trim, wheel, dial, black };
}
// what you see from the seat: everything inside is lit as if by the day coming in at the windows (it's all black plastic: with only what gets past the roof there'd be nothing to see), and
// the pillars, the roof and the tops of the doors are lined, where the back of the white paint would show
function cabin(mat) { const m = mat.clone(), was = mat.onBeforeCompile; m.onBeforeCompile = function (s, r) { was.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ float up = dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); reflectedLight.indirectDiffuse += (diffuseColor.rgb * 0.85 + 0.034) * (0.62 + 0.38 * up); }'); }; const key = mat.customProgramCacheKey; m.customProgramCacheKey = function () { return key.call(mat) + '|cabin'; }; return m; }
const IN = new THREE.Vector3(0, 1.05, -0.1), SOME = 900;      // (SOME: triangles to a go)
// (just these corners of it, each by itself)
function few(g, L) { const q = new THREE.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k], n = a.itemSize, raw = a.isInterleavedBufferAttribute ? a.data.array : a.array, st = a.isInterleavedBufferAttribute ? a.data.stride : n, of = a.offset || 0, out = new raw.constructor(L.length * n); for (let i = 0; i < L.length; i++) for (let e = 0; e < n; e++) out[i * n + e] = raw[L[i] * st + of + e]; q.setAttribute(k, new THREE.BufferAttribute(out, n, a.normalized)); } return q; }
function* split(g) { const P = g.attributes.position, I = g.index ? g.index.array : Uint32Array.from({ length: P.count }, (_, i) => i), inn = [], out = [], L = [], C = [], a = V(), b = V(), c = V(), n = V(), m = V(), e = V(), near = (v) => v.y > 0.92 && v.y < 1.8 && Math.abs(v.x) < 1.0 && v.z > -2.35 && v.z < 1.35 && !(Math.abs(v.x) > 0.86 && v.z > 0.35 && v.y < 1.28);
  for (let i = 0; i < I.length; i += 3) { if (i && i % (SOME * 3) === 0) yield; a.fromBufferAttribute(P, I[i]); b.fromBufferAttribute(P, I[i + 1]); c.fromBufferAttribute(P, I[i + 2]); m.copy(a).add(b).add(c).divideScalar(3); n.copy(b).sub(a).cross(e.copy(c).sub(a)); if (n.lengthSq() < 1e-14) continue; n.normalize(); const to = n.x * (IN.x - m.x) + n.y * (IN.y - m.y) + n.z * (IN.z - m.z), box = Math.abs(m.x) < 0.89 && m.y > 0.34 && m.y < 1.62 && m.z > -1.95 && m.z < 0.98, well = Math.abs(m.x) < 0.74 && m.y > 0.4 && m.y < 1.5 && m.z > -1.6 && m.z < 0.66;
    const frame = !well && box && to > 0 && m.y > 0.93; if (well || (box && to > 0 && !frame)) { inn.push(I[i], I[i + 1], I[i + 2]); continue; } if (!frame) out.push(I[i], I[i + 1], I[i + 2]);
    // (the back of the paint, wherever any of it's round the cabin: with nothing there you'd see out through it)
    if (frame || (to < 0 && (near(a) || near(b) || near(c)))) { const k = 0.075 + 0.05 * Math.max(0, frame ? n.y : -n.y); for (const v of frame ? [a, b, c] : [a, c, b]) { if (!frame) v.addScaledVector(n.copy(IN).sub(v).normalize(), 0.004); L.push(v.x, v.y, v.z); C.push(k, k * 1.03, k * 1.08); } } }
  const part = (X) => { if (!X.length) return null; const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(X); q.computeBoundingSphere(); return q; }, l = new THREE.BufferGeometry(); if (L.length) { l.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); l.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); l.computeBoundingSphere(); }
  return { out: part(out), in: part(inn), line: L.length ? l : null }; }
// how high it is all over, from above (levels/carshape.js: every 5 cm along, every 10 cm out), so what's dropped on one you've left lies on its bonnet
function* heights(g) { const P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length : P.count, nz = Math.round(PC.L / 0.05), H = new Uint8Array(nz * 9), at = (k) => I ? I[k] : k;
  for (let k = 0; k < n; k += 3) { if (k && k % (SOME * 3) === 0) yield; const [a, b, c] = [at(k), at(k + 1), at(k + 2)], X = [a, b, c].map(i => Math.abs(P.getX(i)) / 0.1 - 0.5), Z = [a, b, c].map(i => P.getZ(i) / 0.05 + nz / 2 - 0.5), Y = [a, b, c].map(i => P.getY(i)), d = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]); if (Math.max(...Y) < 0.3) continue;
    for (let i = Math.max(0, Math.ceil(Math.min(...X))); i <= Math.min(8, Math.floor(Math.max(...X))); i++) for (let j = Math.max(0, Math.ceil(Math.min(...Z))); j <= Math.min(nz - 1, Math.floor(Math.max(...Z))); j++) { if (Math.abs(d) < 1e-9) continue; const u = ((Z[1] - Z[2]) * (i - X[2]) + (X[2] - X[1]) * (j - Z[2])) / d, v = ((Z[2] - Z[0]) * (i - X[2]) + (X[0] - X[2]) * (j - Z[2])) / d, w = 1 - u - v; if (u < -0.01 || v < -0.01 || w < -0.01) continue; const h = Math.round((u * Y[0] + v * Y[1] + w * Y[2]) * 100), q = j * 9 + i; if (h > H[q]) H[q] = h; } }
  let s = ''; for (const h of H) s += String.fromCharCode(h); return btoa(s); }
export function letGo() { if (!made) return; for (const k of ['-steer', '-in']) things.take(ID + k); delete CARS[ID]; for (const s of [made.shell, ...made.doors]) for (const k of ['out', 'in', 'line']) if (s[k]) s[k].dispose(); made.cab.dispose(); made.trim.dispose(); made.wheel.dispose(); made.dial.dispose(); made.black.dispose(); made = null; }

export class Patrol extends Car {
  constructor(kit, scene) {
    const M = make(kit); super(ID, { x: 0, z: 0, ry: 0, blocks: [] }, scene, true); this.police = true; this.kit = kit; const G = this.body;
    // (its own body in place of the whole one: the wheel's cut out of this)
    if (this.out) this.out.removeFromParent(); const add = (g, m, to = G, order = 0) => { const o = new THREE.Mesh(g, m); o.userData.live = true; o.renderOrder = order; to.add(o); return o; };
    const whole = (s, to) => { const o = add(s.out, kit.mat, to), L = [o]; o.castShadow = o.receiveShadow = true; if (s.in) { const q = add(s.in, M.cab, to); q.castShadow = q.receiveShadow = true; L.push(q); } if (s.line) L.push(add(s.line, M.trim, to)); return L; };
    this.out = whole(M.shell, G)[0]; this.pane = add(kit.open[1][0], kit.pane, G, 3); this.doorsAt = [0, 0]; this.doorsTo = [0, 0];
    this.hinges = kit.doors.map((d, k) => { const s = k ? 1 : -1, h = new THREE.Group(); h.position.set(s * PC.hinge[0], 0, PC.hinge[1]); G.add(h); for (const o of [...whole(M.doors[k], h), add(d[1][0], d[1][1], h, 3)]) o.position.set(-s * PC.hinge[0], 0, -PC.hinge[1]); return h; });
    this.lamps = kit.lamps.map(g => { const o = add(g, kit.lit, G, 5); o.visible = false; return o; }); this.glow = new THREE.Sprite(kit.glow); this.glow.renderOrder = 6; this.glow.visible = false; G.add(this.glow); this.snd = new CarSound(); this.pos = V(); this.blink = 0; this.siren = false; this.blues = true; this.of = null; this.show(false);
  }
  show(on) { this.body.visible = on; if (this.wheels) this.wheels.visible = on; this.seen = on; }
  // stood where theirs is, not to be seen
  shadow(c) { this.of = c; this.x = c.x; this.z = c.z; this.ry = c.ry; this.v = 0; this.st = c.st; this.spin = c.spin; this.y = c.y; this.tip = c.tip; this.lean = c.lean; this.group.position.set(c.x, c.y, c.z); this.group.rotation.set(c.tip, c.ry, c.lean, 'YXZ'); this.group.updateMatrixWorld(true); }
  // Driving's put you in it: theirs is gone, and here's this
  near(d) { super.near(d); if (d === 0 && this.of && this.onTaken) this.onTaken(this); }
  horn() { this.siren = !this.siren; if (this.siren) this.blues = true; return true; }
  frame(dt, head, inn) {
    { const a = made && made.cab, b = this.kit.mat; if (a && a.map !== b.map) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) a[k] = b[k]; }      // (its paint's sharpened up as you go: this too)
    for (const i of [0, 1]) { if (inn) this.doorsTo[i] = 0; const to = this.doorsTo[i], was = this.doorsAt[i]; if (was !== to) { const q = dt * 3.4; this.doorsAt[i] = Math.abs(to - was) < q ? to : was + Math.sign(to - was) * q; this.hinges[i].rotation.y = (i ? -1 : 1) * 1.12 * this.doorsAt[i]; } }
    const d = Math.hypot(this.x - head.x, this.z - head.z), by = d < 60; this.blink = (this.blink + dt * 1.55) % 1; const u = this.blink * 2, half = u < 1 ? 0 : 1, f = (u % 1) * 10, lit = by && this.blues && (f < 1.5 || (f > 2.7 && f < 4.2) || (f > 5.4 && f < 6.9)); this.lamps[0].visible = lit && half === 0; this.lamps[1].visible = lit && half === 1;
    this.glow.visible = lit && !inn; if (this.glow.visible) { this.glow.position.set((half ? -1 : 1) * 0.40, 1.74, -0.13); const k = 1.1 + Math.min(1.6, d * 0.018); this.glow.scale.set(k, k, 1); }
    this.pos.set(this.x, (this.y || 0) + 0.9, this.z); if (this.siren || this.snd.on) { if (!this.snd.on) this.snd.start(); this.snd.set(dt, this.siren ? 'wail' : null, this.v, this.pos.x, this.pos.y + 0.6, this.pos.z, head, 0); if (!this.siren) { this.quiet = (this.quiet || 0) + dt; if (this.quiet > 0.6) this.snd.stop(); } else this.quiet = 0; }
  }
  park() { this.siren = false; }
  dispose() { this.snd.stop(); super.dispose(); }
}

// ---- which of theirs you could have, and the few of these there are. Dream keeps one
export class Nick {
  constructor(d) { this.d = d; this.D = d.o.driving; this.all = []; this.ghost = null; this.t = 0; }
  // stopped, still going, nobody sat in it or getting in
  open(c) { return c.on && c.mode === 'drive' && Math.abs(c.v) < 0.5 && !(c.up > 0.02) && !this.d.cops.cops.some(o => o.on && o.car === c && ['car', 'in', 'out'].includes(o.mode)); }
  spare() { const D = this.D, h = this.d.g.player.head; let p = this.all.find(q => !q.seen); if (p) return p; if (this.all.length < MOST) { p = new Patrol(this.d.cops.kit, this.d.g.scene); p.onTaken = (q) => this.taken(q); p.group.visible = false; this.all.push(p); const R = this.d.o.renderer; if (!this.warm && R && R.compileAsync) { this.warm = true; R.compileAsync(p.group, this.d.o.camera, this.d.g.scene).catch(() => {}); } return p; }
    let far = null, fd = 30; for (const q of this.all) { const d = Math.hypot(q.x - h.x, q.z - h.z); if (q !== D.now && d > fd) { fd = d; far = q; } } if (far) this.away(far); return far; }      // (the one you left furthest behind)
  // put away: out of Driving's list, and what was solid about it
  away(p) { const D = this.D, i = D.cars.indexOf(p); if (i >= 0) { if (p.blocks && p.blocks.length) D.take(p); D.cars.splice(i, 1); D.walls = null; } p.of = null; p.snd.stop(); p.siren = false; p.show(false); p.sign.visible = false; p.group.visible = false; if (this.ghost === p) this.ghost = null; }
  update(dt) {
    const D = this.D, h = this.d.g.player.head, now = D.now, C = this.d.cops; if (!C || !C.kit) return;
    for (const p of this.all) if (p.seen) { p.frame(dt, h, p === now); if (p !== now) { p.siren = false; p.near(Math.max(0.01, Math.hypot(p.x - h.x, p.z - h.z))); } }
    // stood by one of theirs that's empty: something for Driving to find
    let best = null, bd = NEAR; if (!now && !D.busy && this.d.phase === 'on') for (const c of C.cars) { if (!c.on) continue; const d = Math.hypot(c.x - h.x, c.z - h.z); if (d < bd && this.open(c)) { bd = d; best = c; } }
    const G = this.ghost; if (G && G.of !== best && !D.busy && G !== now) this.away(G); if (best) { let g = this.ghost; if (!g) { g = this.spare(); if (!g) return; this.ghost = g; g.group.visible = true; g.blocks = []; D.cars.push(g); if (!this.told) { this.told = true; this.d.o.hud.toast("🚓 Nobody's in it. Get in!", 3.5); } } g.shadow(best); }
  }
  // you're in: theirs goes, whoever was off after you out of it carries on on foot
  taken(p) { const c = p.of, C = this.d.cops; if (!c) return; p.of = null; this.ghost = null; for (const k of [0, 1]) { p.doorsAt[k] = c.doorsAt[k]; p.hinges[k].rotation.y = (k ? -1 : 1) * 1.12 * p.doorsAt[k]; } p.home = { x: c.x, z: c.z, ry: c.ry }; p.blues = true; p.floor = this.D.cars.find(q => q !== p && q.floor)?.floor || ((x, z) => C.ground(x, z));
    for (const o of C.cops) if (o.car === c) { const i = c.crew.indexOf(o); if (i >= 0) c.crew.splice(i, 1); o.car = null; if (o.mode === 'foot') o.job = 'chase'; } c.off(); p.show(true); p.set(); this.d.spotted(); setTimeout(() => { if (!this.gone && this.D.now === p) this.d.o.hud.toast(this.d.o.xr() ? '🚓 The horn works the siren' : '🚓 HORN works the siren', 4); }, 1800); }
  stop() { this.told = false; for (const p of this.all) { if (this.D.now === p) this.D.quit(); this.away(p); } }
  dispose() { this.gone = true; this.stop(); for (const p of this.all) p.dispose(); this.all.length = 0; letGo(); }
}
