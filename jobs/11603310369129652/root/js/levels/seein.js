// SEEING INTO THE NEIGHBOURS' CARS. A parked car (tools/things/parked.py) has its windows painted on: fine from down the road, a grey picture of a window from beside it. So anywhere
// near you they're drawn with real glass and a real inside: the seats, the wheel, the dashboard, and the road through the far windows. In every game, walking or driving, at both houses.
//
// It's the car you can steal (dream/steal_car.js), which has been made to fit over the parked one exactly, put together as one still thing: nothing new to look at, so nothing can be seen
// changing. Its glass starts as black as the painted windows and clears as you come (FROM .. CLEAR metres), so the one becomes the other without a jump.
//   whole  right by it: every bit of the real one (assets/dream/car<n>.tex, the same file, so it's there already if you go on and steal it)
//   light  from a few metres off: about a third of that (tools/things/seein.py: assets/parked/see<n>.tex)
// HOWEVER MANY THERE ARE IT'S THREE DRAWINGS: the outsides, the insides (that's the family's cars' picture, not the house's) and the glass. Nothing's fetched till you're in and playing, and
// it's unpacked and sent to the graphics chip a bit a picture. Till a car's ready it stays as it was.
//
//   take(t, d)      (park.js, look()) is this one, d away, one of mine to draw? A car that's been taken out of the park's picture never gets as far as being asked about, so the one you
//   show()          break into, or knock out of its place, is swapped over in the same instant                                             (show: that's all of them)
//   street(list)    Tewkes Road's: each is a drawing of its own there (tewkes_props.js), so they're looked after here
//   pieces(id)      the whole car as shapes of its own, for one that's been knocked (crash.js), or null
import * as THREE from 'three';
import * as things from '../things.js';

const FILES = '5d1877fcfa', WHOLE = 'e736b81872';      // (seein.py writes these: the files' own fingerprints)
const ROOM = {1: {out: [[4598, 3891], [13946, 11564]], inn: [[5801, 4019], [15827, 15140]], glass: [[622, 676]]}, 2: {out: [[4429, 3900], [13604, 11347]], inn: [[5814, 4019], [14653, 13736]], glass: [[497, 510]]}, 3: {out: [[4350, 3894], [13787, 11471]], inn: [[6085, 4019], [16450, 15398]], glass: [[651, 716]]}, 4: {out: [[4278, 3898], [13555, 11184]], inn: [[6141, 4020], [16400, 15290]], glass: [[644, 722]]}};      // (and this: how many corners and triangles each has, light and whole)
const FROM = 30, LAG = 3, CLEAR = 19, CLOSE = 7, ASK = 26, MOST = 12, BIG = 2.5;      // (metres: drawn like this from here in; all clear from here in; whole from here in; the whole one fetched. MOST: how many at once: there are never above nine that near. BIG: half the size of the box its corners are written down in)
const _m = new THREE.Matrix4(), _c = new THREE.Color(), _p = new THREE.Vector3(), _d = new THREE.Vector3(), NONE = [], num = (id) => +/pc-car-(\d)/.exec(id)[1], step01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let GHOST = null;      // (Tewkes Road's: what the painted one's drawn with meanwhile. Nothing at all, but its shadow stays on the road)

// a car's pieces, each put where it goes and written smaller, one after another in one shape. (Its places in two bytes each: a tenth of a millimetre)
function* together(L, glass = false) {
  let n = 0, t = 0; for (const [g] of L) { n += g.attributes.position.count; t += g.index.count; } const P = new Int16Array(n * 4), N = new Int8Array(n * 4), X = glass ? new Uint8Array(n * 4) : new Uint16Array(n * 2), I = new Uint32Array(t); let v = 0, i = 0;
  for (const [g, m] of L) { const A = g.attributes, p = A.position.array, k = A.normal.array, x = (glass ? A.color : A.uv).array, c = A.position.count, e = m.elements, ix = g.index.array, flip = m.determinant() < 0;
    for (let j = 0; j < c; j++) { const a = p[j * 3], b = p[j * 3 + 1], d = p[j * 3 + 2], q = (v + j) * 4, r = k[j * 3], s = k[j * 3 + 1], u = k[j * 3 + 2]; for (let h = 0; h < 3; h++) { P[q + h] = Math.round((e[h] * a + e[4 + h] * b + e[8 + h] * d + e[12 + h]) / BIG * 32767); N[q + h] = Math.round((e[h] * r + e[4 + h] * s + e[8 + h] * u) * 127); } }
    if (glass) for (let j = 0; j < c * 4; j++) X[v * 4 + j] = Math.round(x[j] * 255); else for (let j = 0; j < c * 2; j++) X[v * 2 + j] = Math.round(x[j] * 65535);
    for (let j = 0; j < ix.length; j += 3) { I[i++] = v + ix[j]; I[i++] = v + ix[j + (flip ? 2 : 1)]; I[i++] = v + ix[j + (flip ? 1 : 2)]; } v += c; yield; }      // (the passenger's door is the driver's in a mirror, so its corners go the other way round)
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 4, true)); o.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); if (glass) o.setAttribute('color', new THREE.BufferAttribute(X, 4, true)); else o.setAttribute('uv', new THREE.BufferAttribute(X, 2, true)); o.setIndex(new THREE.BufferAttribute(I, 1)); return o; }
const ONE = new THREE.Matrix4(), put = (x, y, z, rx = 0, ry = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z);
// where they all go: as drive.js's Car and steal_car.js's Stolen have them, with its doors shut
function parts({ car: I, all }) { const d = put(...I.hinge), D = [d, new THREE.Matrix4().makeScale(-1, 1, 1).multiply(d)], b = all.wheel[0].boundingBox, c = b.getCenter(new THREE.Vector3()), tr = I.track - c.x, off = put(-c.x, -c.y, -c.z), W = []; for (const z of [I.front, I.rear]) for (const s of [-1, 1]) W.push(put(s * tr, I.r, z, 0, s > 0 ? Math.PI : 0).multiply(off));
  const to = (k, ms) => ms.map(m => [all[k][0], m]); return { out: [...to('body', [ONE]), ...to('door', D), ...to('wheel', W)], inn: [...to('in', [ONE]), ...to('card', D), ...to('lid', [put(...I.lid)]), ...to('steer', [put(...I.steer, THREE.MathUtils.degToRad(I.tilt))])], glass: [...to('glass', [ONE]), ...to('win', D)] }; }

export class SeeIn {
  constructor({ scene, renderer, camera, room }) {
    this.scene = scene; this.renderer = renderer; this.camera = camera; this.room = room; this.kinds = new Map(); this.list = []; this.slots = []; this.t = 0; this.job = null; this.dead = false; this.G = null; this.wake = 0; this.cars = null; this.count = { shown: 0, whole: 0 };
    const P = room.park; if (P) P.seein = this; else if (room.parked) this.street(room.parked);
  }
  // which shapes there are here, and somewhere to put them: made once they're wanted
  start() {
    const L = [1, 2, 3, 4].filter(n => things.has('pc-car-' + n) && ROOM[n]); if (!L.length) { this.dead = true; return; } const of = (k) => L.reduce((a, n) => { for (const [v, t] of ROOM[n][k]) { a[0] += v; a[1] += t * 3; } return a; }, [0, 0]), mat = things.parts('pc-car-' + L[0])[0][1], ins = things.parts('juke-in') || things.parts('captur-in'); if (!ins) { this.dead = true; return; }
    const G = this.G = {}; for (const [k, m, o] of [['out', things.painted(mat), 0], ['inn', ins[0][1], 1], ['glass', things.panes(), 3]]) { const [v, i] = of(k), b = G[k] = new THREE.BatchedMesh(MOST, v, i, m); b.name = 'parked cars: ' + (k === 'inn' ? 'insides' : k === 'out' ? 'outsides' : 'glass'); b.sortObjects = b.perObjectFrustumCulled = b.frustumCulled = false; b.receiveShadow = k !== 'glass'; b.castShadow = false; b.renderOrder = o; b.raycast = () => {}; b.userData.live = b.userData.park = true; b.visible = false; b.ids = 0; }      // (only what's in front of you is ever put in, nearest first, so there's nothing for them to sort out for themselves)
    for (const n of L) this.kinds.set(n, { n, light: null, whole: null, asked: 0, back: 0 });
  }

  // ---------------------------------------------------------------- fetched and got ready, one thing at a time, a bit a picture
  pause() { return new Promise(r => { this.next = r; }); }
  async slowly(g) { let r; while (!(r = g.next()).done) { await this.pause(); if (this.dead) return null; } return r.value; }
  add(k, g) { const b = this.G[k], id = b.addGeometry(g); if (!b.ids++) for (let i = 0; i < MOST; i++) { b.addInstance(id); b.setVisibleAt(i, false); if (k !== 'inn') b.setColorAt(i, _c.setRGB(1, 1, 1)); } g.dispose(); b.visible = true; this.wake = 3; return id; }      // (in view, with nothing in it, for a picture or two: that's when it's sent to the chip)
  async load(K, whole) {
    const F = await things.dress(whole ? `./assets/dream/car${K.n}.tex?v=${WHOLE}` : `./assets/parked/see${K.n}.tex?v=${FILES}`); if (this.dead) return; const A = F.all, L = whole ? parts(F) : { out: [[A.out[0], ONE]], inn: [[A.in[0], ONE], [A.steer[0], ONE]], glass: [[A.glass[0], ONE]] }, id = {};
    for (const k of whole ? ['out', 'inn'] : ['out', 'inn', 'glass']) { await this.pause(); const g = await this.slowly(together(L[k], k === 'glass')); if (!g) return; id[k] = this.add(k, g); await this.pause(); await this.pause(); } for (const [g] of Object.values(A)) g.dispose();
    if (!this.built) { const g = new THREE.Group(); for (const k in this.G) g.add(this.G[k]); await this.renderer.compileAsync(g, this.camera, this.scene).catch(() => {}); if (this.dead) return; for (const k in this.G) this.scene.add(this.G[k]); this.built = true; this.wake = 3; for (let i = 0; i < 3; i++) await this.pause(); }      // (their shaders built off to one side first)
    if (this.dead) return; K[whole ? 'whole' : 'light'] = id; this.fresh = this.t; this.dirty(); }
  dirty() { if (this.room.park) this.room.park.dirty = true; }
  // what's wanted next: a light one of every kind, then the whole of whatever's near
  ask(x, z) { let best = null, bd = ASK; for (const K of this.kinds.values()) if (!K.light && !(K.back > this.t)) return this.get(K, false); for (const t of this.cars || this.room.park.cars || NONE) { const K = this.kinds.get(num(t.id)); if (!K || K.whole || K.back > this.t) continue; const d = Math.hypot(t.x - x, t.z - z); if (d < bd) { bd = d; best = K; } } if (best) this.get(best, true); }
  get(K, whole) { this.job = this.load(K, whole).catch(e => { K.back = this.t + 20; console.warn('see in', e); }).finally(() => { this.job = null; }); }

  // ---------------------------------------------------------------- which are drawn
  take(t, d) { const K = this.kinds.get(num(t.id)); if (t.g === 0) return true; if (!K || !K.light || d > FROM + (t.inn ? LAG : 0)) { t.inn = false; return false; } t.inn = true; t.far0 = d; this.list.push(t); return true; }
  show() {
    const L = this.list, G = this.G; if (!G) return; L.sort((a, b) => a.far0 - b.far0); if (L.length > MOST) L.length = MOST; const n = L.length, was = this.shown || NONE; let whole = 0;
    for (let i = 0; i < MOST; i++) { const on = i < n, S = this.slots[i] || (this.slots[i] = { sig: '' }); if (!on) { if (S.sig) { S.sig = ''; for (const k in G) G[k].setVisibleAt(k === 'glass' ? MOST - 1 - i : i, false); } continue; }
      const t = L[i], K = this.kinds.get(num(t.id)); t.close = !!K.whole && t.far0 < CLOSE + (t.close ? 1.5 : 0); if (t.close) whole++; const id = t.close ? K.whole : K.light, sig = K.n + (t.close ? 'w' : 'l') + t.x + ',' + t.z + ',' + t.c + ',' + (t.y || 0); if (!was.includes(t)) t.dark = this.t - this.fresh < 1.5 ? 1 : step01(CLEAR, FROM - 1, t.far0); if (S.sig === sig) { this.shade(t, i); continue; } S.sig = sig;
      const k = t.k || 1, g = BIG * k; _m.set(t.c * g, 0, t.s * g, t.x, 0, g, 0, t.y || 0, -t.s * g, 0, t.c * g, t.z, 0, 0, 0, 1); for (const q in G) { const j = q === 'glass' ? MOST - 1 - i : i, b = G[q]; b.setMatrixAt(j, _m); b.setGeometryIdAt(j, q === 'glass' ? K.light.glass : id[q]); b.setVisibleAt(j, true); b._visibilityChanged = true; } G.out.setColorAt(i, _c.fromArray(t.col)); this.shade(t, i, true); }      // (the glass the other way about: the furthest first)
    const old = this.shown; this.shown = L; this.list = old || []; this.list.length = 0; this.count.shown = n; this.count.whole = whole; for (const k in G) G[k].visible = n > 0 || this.wake > 0; }
  // how black its windows are: that's kept in the glass's colour
  shade(t, i, now = false) { const S = this.slots[i], k = 1 - t.dark * t.dark; if (now || Math.abs(k - S.k) > 0.003 || (k !== S.k && (k === 0 || k === 1))) { S.k = k; this.G.glass.setColorAt(MOST - 1 - i, _c.setRGB(k, k, k)); } }

  update(dt, on = true) {
    if (this.dead) return; if (this.wake && !--this.wake) for (const k in this.G) if (!this.count.shown) this.G[k].visible = false; if (!on) return; this.t += dt; const go = this.next; if (go) { this.next = null; go(); }
    const e = this.camera.getWorldPosition(_p); if (this.t > 4 && !this.job && !(this.askT > this.t)) { this.askT = this.t + 0.3; if (!this.G) this.start(); if (!this.dead) this.ask(e.x, e.z); }
    if (!this.G) return; if (this.cars) this.look(e);
    const L = this.shown; if (L) for (let i = 0; i < L.length; i++) { const t = L[i], to = step01(CLEAR, FROM - 1, Math.hypot(t.x - e.x, t.z - e.z)); if (t.dark === to) continue; t.dark = t.dark > to ? Math.max(to, t.dark - dt * 1.3) : to; this.shade(t, i); } }

  // ---------------------------------------------------------------- Tewkes Road's
  street(L) { const k = this.room.scale || 1; this.cars = L.filter(t => t.moves.mesh); for (const t of this.cars) { if (!t.set) { t.set = true; t.x *= k; t.z *= k; } t.paint = t.moves.mesh.material; } }
  look(e) { this.camera.getWorldDirection(_d); const l = Math.hypot(_d.x, _d.z) || 1, up = Math.abs(_d.y) > 0.62;
    for (const t of this.cars) { const m = t.moves.mesh, on = t.g !== 0; if (m.visible !== on) m.visible = on; const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz), got = !t.left && this.take(t, d); if (got && on && !up && (dx * _d.x + dz * _d.z) / l < 0.3 * d - 5.9) this.list.pop(); const w = got ? ghost() : t.paint; if (m.material !== w) m.material = w; } this.show(); }
  leave(t, on) { t.left = on; if (on) { t.moves.mesh.material = t.paint; t.inn = false; } }      // (it's being looked after somewhere else: painted, as it was)
  at(x, z) { return this.cars ? this.cars.find(t => Math.hypot(t.x - x, t.z - z) < 0.6) : null; }

  // the whole of one, in shapes of its own. (Its outside as everything else's is written down: crash_fx.js pushes dents into it)
  pieces(id) { const K = this.kinds.get(num(id)); if (this.dead || !K || !K.whole || !this.built) return null; if (!K.own) { const cut = (k, i) => { const b = this.G[k], r = b.getGeometryRangeAt(i), A = b.geometry.attributes, o = new THREE.BufferGeometry(), v0 = r.vertexStart, n = r.vertexCount, P = A.position.array, N = A.normal.array, p = new Float32Array(n * 3), q = new Float32Array(n * 3); for (let j = 0; j < n; j++) for (let h = 0; h < 3; h++) { p[j * 3 + h] = P[(v0 + j) * 4 + h] / 32767 * BIG; q[j * 3 + h] = N[(v0 + j) * 4 + h] / 127; } o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(q, 3)); if (k === 'glass') { const s = A.color.array.subarray(v0 * 4, (v0 + n) * 4), c = new Float32Array(n * 4); for (let j = 0; j < c.length; j++) c[j] = s[j] / 255; o.setAttribute('color', new THREE.BufferAttribute(c, 4)); } else { const s = A.uv.array.subarray(v0 * 2, (v0 + n) * 2), c = new Float32Array(n * 2); for (let j = 0; j < c.length; j++) c[j] = s[j] / 65535; o.setAttribute('uv', new THREE.BufferAttribute(c, 2)); }
      o.setIndex(new THREE.BufferAttribute(Uint16Array.from(b.geometry.index.array.subarray(r.indexStart, r.indexStart + r.indexCount), a => a - v0), 1)); o.computeBoundingBox(); o.computeBoundingSphere(); o.userData.keep = true; return o; }; K.own = { out: cut('out', K.whole.out), inn: cut('inn', K.whole.inn), glass: cut('glass', K.light.glass) }; }
    return { ...K.own, paint: this.G.out.material, plain: this.G.inn.material, pane: things.panes(false) }; }
  dispose() { if (this.gone) return; this.gone = this.dead = true; const go = this.next; this.next = null; if (go) go(); for (const t of this.cars || NONE) if (t.moves.mesh) t.moves.mesh.material = t.paint; for (const b of Object.values(this.G || {})) { b.removeFromParent(); b.dispose(); } for (const K of this.kinds.values()) if (K.own) for (const g of Object.values(K.own)) g.dispose(); if (this.room.park && this.room.park.seein === this) this.room.park.seein = null; }
}
const ghost = () => { if (!GHOST) { GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); GHOST.name = 'parked car: its shadow'; GHOST.shadowSide = THREE.BackSide; } return GHOST; };
