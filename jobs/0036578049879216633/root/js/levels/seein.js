// SEEING INTO THE NEIGHBOURS' CARS. A parked car (tools/things/parked.py) has its windows painted on: fine from down the road, a grey picture of a window from beside it. So anywhere
// near you they're drawn with real glass and a real inside: the seats, the wheel, the dashboard, and the road through the far windows. In every game, walking or driving, at both houses.
//
// It's the car you can steal (dream/steal_car.js), which has been made to fit over the parked one exactly, put together as one still thing (tools/things/seein.py: assets/parked/see<n>.tex):
// nothing new to look at, so nothing can be seen changing. Its glass starts as black as the painted windows and clears as you come (FROM .. CLEAR metres), so the one becomes the other
// without a jump, and its inside is a lighter one till you're CLOSE.
// HOWEVER MANY THERE ARE IT'S THREE DRAWINGS: the outsides, the insides (that's the family's cars' picture, not the house's) and the glass. Nothing's fetched till you're in and playing and
// there's one of that sort about, and it's unpacked and sent to the graphics chip a bit a picture. Till a car's ready it stays as it was.
//
//   take(t, d)      (park.js, look()) is this one, d away, one of mine to draw? A car that's been taken out of the park's picture never gets as far as being asked about, so the one you
//   show()          break into, or knock out of its place, is swapped over in the same instant                                             (show: that's all of them)
//   street(list)    Tewkes Road's: each is a drawing of its own there (tewkes_props.js), so they're looked after here
//   pieces(id)      the whole car as shapes of its own, for one that's been knocked (crash.js), or null
import * as THREE from 'three';
import * as things from '../things.js';
import { early } from '../early.js'; import { ownFor } from '../perf.js';
import { picture } from '../pace.js'; import { handsFull } from '../handsfull.js';

const FILES = 'b93784bd5e';      // (seein.py writes this: the files' own fingerprint)
const ROOM = {1: {out: [11535, 10236], inn: [19648, 16935], glass: [1244, 1352]}, 2: {out: [10923, 9925], inn: [18437, 15631], glass: [994, 1020]}, 3: {out: [11402, 10260], inn: [20199, 16925], glass: [1302, 1432]}, 4: {out: [10907, 9721], inn: [20156, 16809], glass: [1288, 1444]}};      // (and this: how many corners and triangles each has)
const FROM = 30, LAG = 3, CLEAR = 19, CLOSE = 7, ASK = 50, MOST = 12, BIG = 2.5;      // (metres: drawn like this from here in; all clear from here in; the whole inside from here in; fetched. MOST: how many at once: there are never above nine that near. BIG: half the size of the box its corners are written down in)
const _m = new THREE.Matrix4(), _c = new THREE.Color(), _p = new THREE.Vector3(), _d = new THREE.Vector3(), NONE = [], num = (id) => +(/pc-car-(\d)/.exec(id) || NONE)[1] || 0, step01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let GHOST = null;      // (Tewkes Road's: what the painted one's drawn with meanwhile. Nothing at all, but its shadow stays on the road)

// a shape or two, written smaller, one after another. (Where each corner is, in two bytes each way: a tenth of a millimetre)
// glass: it's there twice. Through a car you look through two windows or three, and the furthest has to be drawn first; so first come all the ones that are facing away from you, then all the ones that
// are facing you, and whatever isn't which it's meant to be isn't drawn (things.js, panes())
function* together(L, glass = false) {
  const two = glass ? [1, 0] : [0]; let n = 0, t = 0; for (const g of L) { n += g.attributes.position.count * two.length; t += g.index.count * two.length; } const P = new Int16Array(n * 4), N = new Int8Array(n * 4), X = glass ? new Uint8Array(n * 4) : new Uint16Array(n * 2), I = new Uint32Array(t), Q = glass ? new Float32Array(n) : null, D = L[0].attributes.day ? new Uint8Array(n * 4) : null; let v = 0, i = 0;
  for (const away of two) for (const g of L) { const A = g.attributes, p = A.position.array, k = A.normal.array, x = (glass ? A.color : A.uv).array, c = A.position.count, ix = g.index.array, w = glass ? 4 : 2, m = glass ? 255 : 65535;
    for (let j = 0; j < c; j++) for (let h = 0; h < 3; h++) { P[(v + j) * 4 + h] = Math.round(p[j * 3 + h] / BIG * 32767); N[(v + j) * 4 + h] = Math.round(k[j * 3 + h] * 127); } yield;
    for (let j = 0; j < c * w; j++) X[v * w + j] = Math.round(x[j] * m); for (let j = 0; j < ix.length; j++) I[i++] = v + ix[j]; if (Q) Q.fill(away, v, v + c); if (D) D.set(A.day.array, v * 4); v += c; yield; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 4, true)); o.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); if (glass) { o.setAttribute('color', new THREE.BufferAttribute(X, 4, true)); o.setAttribute('away', new THREE.BufferAttribute(Q, 1)); } else o.setAttribute('uv', new THREE.BufferAttribute(X, 2, true)); if (D) o.setAttribute('day', new THREE.BufferAttribute(D, 4, true)); o.setIndex(new THREE.BufferAttribute(I, 1)); return o; }

// a shape with the same lists of numbers in it as g, but only one corner's worth of each: enough to have a shader made for it
const bare = (g) => { const o = new THREE.BufferGeometry(); for (const n in g.attributes) { const a = g.attributes[n]; o.setAttribute(n, new THREE.BufferAttribute(new a.array.constructor(a.itemSize), a.itemSize, a.normalized)); } o.setIndex(new THREE.BufferAttribute(new Uint32Array(3), 1)); return o; };

export class SeeIn {
  constructor({ scene, renderer, camera, room }) {
    this.scene = scene; this.renderer = renderer; this.camera = camera; this.room = room; this.kinds = new Map(); this.list = []; this.slots = []; this.t = 0; this.job = null; this.dead = false; this.G = null; this.wake = 0; this.cars = null; this.count = { shown: 0, whole: 0 };
    const P = room.park; if (P) P.seein = this; else if (room.parked) this.street(room.parked);
  }
  // which shapes there are here, and somewhere to put them: made once they're wanted
  start() {
    const L = [1, 2, 3, 4].filter(n => things.has('pc-car-' + n) && ROOM[n]); if (!L.length) { this.dead = true; return; } const of = (k) => L.reduce((a, n) => [a[0] + ROOM[n][k][0], a[1] + ROOM[n][k][1] * 3], [0, 0]), mat = things.parts('pc-car-' + L[0])[0][1], ins = things.parts('juke-in') || things.parts('captur-in'); if (!ins) { this.dead = true; return; }
    const G = this.G = {}; for (const [k, m, o] of [['out', things.painted(mat), 0], ['inn', things.inside(ins[0][1]), 1], ['glass', things.panes(), 3]]) { const [v, i] = of(k), b = G[k] = new THREE.BatchedMesh(MOST, v, i, m); b.name = 'parked cars: ' + (k === 'inn' ? 'insides' : k === 'out' ? 'outsides' : 'glass'); b.sortObjects = b.perObjectFrustumCulled = b.frustumCulled = false; b.receiveShadow = k !== 'glass'; b.castShadow = false; b.renderOrder = o; b.raycast = () => {}; b.userData.live = b.userData.park = true; b.visible = false; b.ids = 0; ownFor(b); }      // (only what's in front of you is ever put in, nearest first, so there's nothing for them to sort out for themselves)
    for (const n of L) this.kinds.set(n, { n, ids: null, back: 0 });
  }

  // ---------------------------------------------------------------- fetched and got ready, one thing at a time, a bit a picture
  pause() { return new Promise(r => { this.next = r; }); }
  async slowly(g) { let r; while (!(r = g.next()).done) { await this.pause(); if (this.dead) return null; } return r.value; }
  add(k, g) { const b = this.G[k], id = b.addGeometry(g); if (!b.ids++) for (let i = 0; i < MOST; i++) { b.addInstance(id); b.setVisibleAt(i, false); if (k !== 'inn') b.setColorAt(i, _c.setRGB(1, 1, 1)); } g.dispose(); b.visible = true; this.wake = 3; return id; }      // (in view, with nothing in it, for a picture or two: that's when it's sent to the chip)
  async load(K) {
    const { all: A } = await things.dress(`./assets/parked/see${K.n}.tex?v=${FILES}`), id = {}; if (this.dead) return;
    for (const [k, to, ...from] of [['out', 'out', 'out'], ['light', 'inn', 'in', 'steer'], ['glass', 'glass', 'glass'], ['whole', 'inn', 'in2', 'steer2']]) { await this.pause(); const g = await this.slowly(together(from.map(q => A[q][0]), to === 'glass')); if (!g) return; id[k] = this.add(to, g); await this.pause(); await this.pause(); }
    if (!this.built) { await this.first(A); if (this.dead) return; }
    for (const [g] of Object.values(A)) g.dispose(); if (this.dead) return; K.ids = id; this.fresh = this.t; this.dirty(); }
  // the first time: every shader there'll be (the three here, the two for one that's been knocked (pieces()), and what's drawn in place of Tewkes Road's painted ones), then the room that's been put by for
  // the shapes, all before any of it's in the house (early.js). That's 4 MB, and three.js would send it in the one picture; so it goes a list of numbers at a time, each in a shape that's got that one list and nothing else in it.
  // (never in the outsides' own paint: that can't be made without a car's colour to go with it)
  async first(A) {
    const G = this.G, g = new THREE.Group(), clear = things.panes(false), S = []; for (const k in G) { const a = G[k].geometry, m = k === 'glass' ? clear : G.inn.material; g.add(G[k]); for (const n in a.attributes) { const o = bare(a); o.setAttribute(n, a.attributes[n]); g.add(new THREE.Mesh(o, m)); S.push(a.attributes[n]); } const o = bare(a); o.setIndex(a.index); g.add(new THREE.Mesh(o, m)); S.push(a.index); }
    g.add(new THREE.Mesh(bare(A.in2[0]), G.inn.material), new THREE.Mesh(bare(A.glass[0]), clear)); if (this.cars && this.cars.length) g.add(new THREE.Mesh(bare(this.cars[0].moves.mesh.geometry), ghost()));
    await early(g, [], () => !this.dead); if (this.dead) return; for (const a of S) a.clearUpdateRanges(); for (const k in G) this.scene.add(G[k]); this.built = true; this.wake = 3; for (let i = 0; i < 3; i++) await this.pause(); }
  dirty() { if (this.room.park) this.room.park.dirty = true; }
  // the nearest of a sort that isn't here yet
  ask(x, z) { let K = null, bd = ASK; for (const t of this.cars || this.room.park.cars || NONE) { const q = this.kinds.get(num(t.id)); if (!q || q.ids || q.back > this.t) continue; const d = Math.hypot(t.x - x, t.z - z); if (d < bd) { bd = d; K = q; } } if (K) this.job = this.load(K).catch(e => { K.back = this.t + 20; console.warn('see in', e); }).finally(() => { this.job = null; }); }

  // ---------------------------------------------------------------- which are drawn
  take(t, d) { const K = this.kinds.get(num(t.id)); if (t.g === 0) return true; if (!K || !K.ids || d > FROM + (t.inn ? LAG : 0)) { t.inn = false; return false; } t.inn = true; t.far0 = d; this.list.push(t); return true; }
  show() {
    const L = this.list, G = this.G; if (!G) return; L.sort((a, b) => a.far0 - b.far0); if (L.length > MOST) L.length = MOST; const n = L.length, was = this.shown || NONE; let whole = 0;
    for (let i = 0; i < MOST; i++) { const on = i < n, S = this.slots[i] || (this.slots[i] = { sig: '' }); if (!on) { if (S.sig) { S.sig = ''; for (const k in G) G[k].setVisibleAt(k === 'glass' ? MOST - 1 - i : i, false); } continue; }
      const t = L[i], K = this.kinds.get(num(t.id)); t.close = t.far0 < CLOSE + (t.close ? 1.5 : 0); if (t.close) whole++; const id = K.ids, sig = K.n + (t.close ? 'w' : 'l') + t.x + ',' + t.z + ',' + t.c + ',' + (t.y || 0); if (!was.includes(t)) t.dark = this.t - this.fresh < 1.5 ? 1 : step01(CLEAR, FROM - 1, t.far0); if (S.sig === sig) { this.shade(t, i); continue; } S.sig = sig;
      const k = t.k || 1, g = BIG * k; _m.set(t.c * g, 0, t.s * g, t.x, 0, g, 0, t.y || 0, -t.s * g, 0, t.c * g, t.z, 0, 0, 0, 1); for (const q in G) { const j = q === 'glass' ? MOST - 1 - i : i, b = G[q]; b.setMatrixAt(j, _m); b.setGeometryIdAt(j, id[q !== 'inn' ? q : t.close ? 'whole' : 'light']); b.setVisibleAt(j, true); b._visibilityChanged = true; } G.out.setColorAt(i, _c.fromArray(t.col)); this.shade(t, i, true); }      // (the glass the other way about: the furthest first)
    const old = this.shown; this.shown = L; this.list = old || []; this.list.length = 0; this.count.shown = n; this.count.whole = whole; for (const k in G) G[k].visible = n > 0 || this.wake > 0; }
  // how black its windows are: that's kept in the glass's colour
  shade(t, i, now = false) { const S = this.slots[i], k = 1 - t.dark * t.dark; if (now || Math.abs(k - S.k) > 0.003 || (k !== S.k && (k === 0 || k === 1))) { S.k = k; this.G.glass.setColorAt(MOST - 1 - i, _c.setRGB(k, k, k)); } }

  update(dt, on = true) {
    if (this.dead) return; if (this.wake && !--this.wake) for (const k in this.G) if (!this.count.shown) this.G[k].visible = false; if (!on) return; this.t += dt; const full = !!(this.next || !this.job) && handsFull(), go = full ? null : this.next; if (go) { this.next = null; go(); }      // (full: he's got hold of somebody. It can wait: handsfull.js)
    const e = this.camera.getWorldPosition(_p); if (this.t > 4 && !full && !this.job && !(this.askT > this.t)) { this.askT = this.t + 0.3; if (!this.G) this.start(); if (!this.dead) this.ask(e.x, e.z); }
    if (!this.G) return; if (this.cars) this.look(e);
    const L = this.shown; if (L) for (let i = 0; i < L.length; i++) { const t = L[i], to = step01(CLEAR, FROM - 1, Math.hypot(t.x - e.x, t.z - e.z)); if (t.dark === to) continue; t.dark = t.dark > to ? Math.max(to, t.dark - dt * 1.3) : to; this.shade(t, i); } }

  // ---------------------------------------------------------------- Tewkes Road's
  street(L) { const k = this.room.scale || 1; this.cars = L.filter(t => t.moves.mesh); for (const t of this.cars) { if (!t.set) { t.set = true; t.x *= k; t.z *= k; } t.paint = t.moves.mesh.material; } }
  look(e) { this.camera.getWorldDirection(_d); const l = Math.hypot(_d.x, _d.z) || 1, up = Math.abs(_d.y) > 0.62;
    for (const t of this.cars) { const m = t.moves.mesh, on = t.g !== 0; if (m.visible !== on) m.visible = on; const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz), got = !t.left && this.take(t, d); if (got && on && !up && (dx * _d.x + dz * _d.z) / l < 0.3 * d - 5.9) this.list.pop(); const w = got ? ghost() : t.paint; if (m.material !== w) m.material = w; } this.show(); }
  leave(t, on) { t.left = on; if (on) { t.moves.mesh.material = t.paint; t.inn = false; } }      // (it's being looked after somewhere else: painted, as it was)
  at(x, z) { return this.cars ? this.cars.find(t => Math.hypot(t.x - x, t.z - z) < 0.6) : null; }

  // the whole of one, in shapes of its own. (Its outside as everything else's is written down: crash_fx.js pushes dents into it)
  // (made the once for each kind, a few lists of numbers at a time: ahead(), below. Hit before that's finished, the rest of it's made there and then)
  pieces(id) { const K = this.kinds.get(num(id)); if (this.dead || !K || !K.ids) return null; if (!K.own) { const c = this.cutting(K); while (!c.next().done); }
    return { ...K.own, paint: this.G.out.material, plain: this.G.inn.material, pane: things.panes(false) }; }
  cutting(K) { return K.cut || (K.cut = this.cuts(K)); }
  *cuts(K) { const cut = function* (k, i, half = 1) { const b = this.G[k], r = b.getGeometryRangeAt(i), A = b.geometry.attributes, o = new THREE.BufferGeometry(), v0 = r.vertexStart, n = r.vertexCount * half, P = A.position.array, N = A.normal.array, p = new Float32Array(n * 3), q = new Float32Array(n * 3); for (let j = 0; j < n; j++) { for (let h = 0; h < 3; h++) { p[j * 3 + h] = P[(v0 + j) * 4 + h] / 32767 * BIG; q[j * 3 + h] = N[(v0 + j) * 4 + h] / 127; } if (j % 5000 === 4999) yield; } yield; o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(q, 3)); if (k === 'glass') { const s = A.color.array.subarray(v0 * 4, (v0 + n) * 4), c = new Float32Array(n * 4); for (let j = 0; j < c.length; j++) c[j] = s[j] / 255; o.setAttribute('color', new THREE.BufferAttribute(c, 4)); } else { const s = A.uv.array.subarray(v0 * 2, (v0 + n) * 2), c = new Float32Array(n * 2); for (let j = 0; j < c.length; j++) c[j] = s[j] / 65535; o.setAttribute('uv', new THREE.BufferAttribute(c, 2)); if (A.day) o.setAttribute('day', new THREE.BufferAttribute(A.day.array.slice(v0 * 4, (v0 + n) * 4), 4, true)); } yield;
      o.setIndex(new THREE.BufferAttribute(Uint16Array.from(b.geometry.index.array.subarray(r.indexStart, r.indexStart + r.indexCount * half), a => a - v0), 1)); yield; o.computeBoundingBox(); o.computeBoundingSphere(); o.userData.keep = true; yield; return o; }.bind(this); const out = yield* cut('out', K.ids.out), inn = yield* cut('inn', K.ids.whole), glass = yield* cut('glass', K.ids.glass, 0.5); K.own = { out, inn, glass }; }
  // you're driving at one (crash.js): a picture's worth of getting that kind ready to be knocked. Its shapes, then the shader for one on its own, then the shapes sent to the chip (early.js), then a picture with none of one in it: that's what makes the shader for its shadow. -> is there more to do?
  ahead(id) { const K = this.kinds.get(num(id)); if (this.dead || !K || !K.ids || K.sent) return false; if (!K.own) { this.cutting(K).next(); return true; } K.sent = true; const w = this.pieces(id), g = new THREE.Group(), m = new THREE.InstancedMesh(w.out, w.paint, 1), one = (q, p) => { const o = new THREE.Mesh(q, p); o.receiveShadow = q !== w.glass; g.add(o); };
    m.setMatrixAt(0, _m.identity()); m.setColorAt(0, _c.setRGB(1, 1, 1)); m.receiveShadow = m.castShadow = true; g.add(m); one(w.out, w.plain); one(w.glass, w.pane); one(w.inn, w.plain); 
    early(g, [], () => !this.dead).then(async () => { if (this.dead) return; m.count = 0; m.name = 'getting ready'; m.userData.live = true; m.frustumCulled = false; m.raycast = () => {}; this.scene.add(m); await picture(); }).catch(() => {}).then(() => { m.removeFromParent(); m.dispose(); }); return true; }
  dispose() { if (this.gone) return; this.gone = this.dead = true; const go = this.next; this.next = null; if (go) go(); for (const t of this.cars || NONE) if (t.moves.mesh) t.moves.mesh.material = t.paint; for (const b of Object.values(this.G || {})) { b.removeFromParent(); b.dispose(); } for (const K of this.kinds.values()) if (K.own) for (const g of Object.values(K.own)) g.dispose(); if (this.room.park && this.room.park.seein === this) this.room.park.seein = null; }
}
const ghost = () => { if (!GHOST) { GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); GHOST.name = 'parked car: its shadow'; GHOST.shadowSide = THREE.BackSide; } return GHOST; };
