// THE TUBS OF CHOCOLATES OPEN: the Heroes, the Celebrations and Nan's own tin. (Their shapes: chocshapes.js)
//   in the headset   hold the tub in one hand (or steady it where it stands), take the lid with the other and pull, or twist: it sticks a moment, then POP.
//                    The lid's a thing of its own from then on: drop it, throw it, put it back on. Reach in and press to take a sweet; tip the tub up and
//                    they fall out
//   on a screen      hold a tub (or look at one close by) and the EAT button's OPEN, then TAKE ONE (E, or a click on the tub): the tub goes under your
//                    arm and the sweet's in your hand to eat, throw or hand to somebody; then the tub comes back. THROW an open one and they go everywhere
// The tub itself is the same bit of food it always was (foods.js), so it's held, thrown, stood on tables and given to Nan just the same: open, its shape's
// swapped for one with nothing on top and a heap inside, one drawing, a sweet fewer each time (setDrawRange).
import * as THREE from 'three';
import { FOODS } from '../config.js';
import { EXTRA_MESH, outline } from '../foods.js';
import { fxBus } from '../audio.js';
import { addHoldSpecs } from '../hold.js';
import * as things from '../things.js';
import { step, onLeave } from '../pace.js';
import { shapes, ready, miniBar, wrapper, forgetShapes } from './chocshapes.js';
import { KEYS } from './hud.js';
import { stand } from './feednan.js';
import { Radar } from './chocradar.js';      // (Nan, Michael and Paul: they know)
import { PriceCheck } from './pricecheck.js';

const BIG = 1.6, HALF = 0.0277;
// which food's which tub, and what comes out of it
const TUB = { selectbox: { shape: 'selectbox', lid: 0, gives: 'minihero', size: 1 }, nantub: { shape: 'nantub', lid: 1, gives: 'qstreet', size: 0.74 }, celebtub: { shape: 'celebtub', lid: 2, gives: 'celebration', size: 0.8 } };
const LIDS = ['selectbox', 'nantub', 'celebtub'];
export const isTub = (it) => !!(it && TUB[it.type]);
export const CHOC = new Set(['selectbox', 'nantub', 'celebtub', 'minihero', 'qstreet', 'celebration', 'choc']);
Object.assign(FOODS, {
  minihero: { label: 'Mini Heroes', chonk: 5, bites: 1, radius: 0.022, mass: 0.02, xmas: true, sweet: true, kinds: 6 },
  nantub: { label: "Nan's tin", chonk: 20, bites: 4, radius: 0.076, mass: 0.35, xmas: true, sweet: true },
  celebtub: { label: 'Tub of Celebrations', chonk: 20, bites: 4, radius: 0.069, mass: 0.35, xmas: true, sweet: true },
  chlid: { label: 'The lid', chonk: 0, bites: 1, radius: 0.045, mass: 0.05, prop: true, hidden: true, kinds: 3 },
  sweetwrap: { label: 'Empty wrapper', chonk: 0, bites: 1, radius: 0.014, mass: 0.006, prop: true, hidden: true },
});
EXTRA_MESH.minihero = (v = 0) => miniBar(v % 6);
EXTRA_MESH.sweetwrap = () => { const m = wrapper(); m.scale.setScalar(BIG); return m; };
// (its lid: its own middle at nought, and as big as it is on the tub, for it isn't food)
const LIDG = [];
EXTRA_MESH.chlid = (v = 0) => { const S = shapes(LIDS[v % 3]) || shapes('selectbox'); let g = LIDG[v]; if (!g || g.from !== S) { g = S.lid.clone(); g.translate(0, -S.lidY, 0); g.scale(BIG, BIG, BIG); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keep = true; g.from = S; LIDG[v] = g; } return new THREE.Mesh(g, S.mat); };
EXTRA_MESH.nantub = () => { const S = shapes('nantub'), m = EXTRA_MESH.selectbox(0); m.add(nameOn(S)); return m; };
EXTRA_MESH.celebtub = () => things.one('celebtub', { mid: true, k: 1 / BIG }) || EXTRA_MESH.selectbox(0);
// (NAN'S on the shut one's lid: the same bit of picture the lid by itself has, its last few triangles)
let NAME = null; function nameOn(S) { if (!NAME) { NAME = new THREE.BufferGeometry(); for (const k in S.lid.attributes) NAME.setAttribute(k, S.lid.attributes[k]); const I = S.lid.index.array; NAME.setIndex(new THREE.BufferAttribute(I.slice(I.length - 24), 1)); NAME.userData.keep = true; NAME.computeBoundingSphere(); } const m = new THREE.Mesh(NAME, S.mat); return m; }
const X = [1, 0, 0], nZ = [0, 0, -1];
addHoldSpecs({ minihero: { rest: [0, -0.007, 0], fwd: X }, sweetwrap: { rest: [0, -0.006, 0], fwd: X }, nantub: { rest: [0, -0.0444, 0.05], fwd: nZ }, celebtub: { rest: [0, -0.0475, 0.05], fwd: nZ }, chlid: { rest: [0, -0.008, 0.1], fwd: nZ } });

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), _v = V(), _w = V(), _l = V(), _u = V(), _q = Q(), _r = Q(), _s = Q(), _t = Q(), _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)];
onLeave(() => { forgetShapes(); LIDG.length = 0; NAME = null; });      // (made from this house's own things: made again next time)
let TOLD = 0;      // (how it's done: said the first time you've a tub in your hands, and once more the next visit)

// (on a screen, eating one of these little ones: it goes all the way to your mouth. The hand alone stops a couple of centimetres short of it)
function toMouth(h, p) { const t = p && p.flatMode ? p.flatEatT : -1; if (t > 0.12 && this.heldBy === p.flatHolder) this.obj.position.lerp(p.mouth, Math.min(1, (t - 0.12) / 0.16) * 0.85); }
export class Tubs {
  // the shapes made first, a tub at a time (they take a moment: never while you're playing)
  static async make(g) { for (const k of ['selectbox', 'nantub', ...(things.has('celebtub') ? ['celebtub'] : [])]) { await ready(k); await step(); outline(k); await step(); } for (let i = 0; i < 6; i++) { miniBar(i); outline('minihero', i); } wrapper(); outline('sweetwrap'); await step(); for (let i = 0; i < 3; i++) { EXTRA_MESH.chlid(i); outline('chlid', i); await step(); } await step(); FOODS.celebtub.hidden = !things.has('celebtub'); return new Tubs(g); }
  constructor(g) {
    this.g = g; this.p = g.player; this.open = []; this.lids = []; this.bits = []; this.pool = { selectbox: [], nantub: [], celebtub: [] }; this.arm = { isArm: true, held: null, pulse() {} }; this.heard = null; this.wait = 0; this.near = [false, false]; this.homeT = 1; this.homes = [];
    const I = g.items, rm = I.remove.bind(I); I.remove = (it) => { if (it.tub) this.forget(it); if (it.onPlace && (it.type === 'chlid' || it.fromTub)) it.onPlace = null; it.fromTub = false; rm(it); };
    this.radar = new Radar(this); this.heard = (what, it) => this.radar.heard(what, it); this.price = new PriceCheck(this);
    this.setOut();
  }
  // ---- where they live: Nan's tin on her little table, and (Sandy Bay) the two on the coffee table, which were ornaments till now
  setOut() {
    const g = this.g, R = g.room, L = g.loose, s = R.stash, t = s && s.tin; if (t && things.has('heroes')) { const h = 2 * HALF * BIG * t.k; this.homes.push({ type: 'nantub', x: s.x + (t.dx || 0), z: s.z, top: t.top, ry: t.ry, k: t.k }); this.home(this.homes[0]);
      for (const it of g.items.items) if (it.type === 'qstreet' && it.resting && Math.hypot(it.pos.x - s.x, it.pos.z - s.z) < 0.13) { it.pos.y = t.top + h + it.radius; it.prev.copy(it.pos); it.upY = null; it.up = true; } }
    if (L) for (const [re, type] of [[/Heroes tub/, 'selectbox'], [/tub of Celebrations/, 'celebtub']]) { const e = L.list.find(q => re.test(q.name || '')); if (!e || (type === 'celebtub' && FOODS.celebtub.hidden)) continue;
      const c = L.centreOf(e, V()), ry = _e.setFromQuaternion(e.mesh.getWorldQuaternion(_q), 'YXZ').y; L.unbatch(e); e.mesh.removeFromParent(); L.list.splice(L.list.indexOf(e), 1); const i = R.loose.indexOf(e); if (i >= 0) { R.loose.splice(i, 1); L.n = R.loose.length; }
      const o = { type, x: c.x, z: c.z, top: c.y - e.halfY, ry, k: 1 }; this.homes.push(o); this.home(o); }
  }
  // (stood like any other food: stand() has its middle a ball's radius up, and foods.js lowers what's drawn till its own bottom's on the table. Put at its real height as well, it went down twice)
  home(o) { const it = this.spawn(o.type, _v.set(o.x, o.top, o.z)); if (o.k !== 1) it.setSize(o.k); stand(it, { x: o.x, z: o.z, top: o.top }); it.obj.rotation.set(0, o.ry, 0); it.spawnScale = 1; it.obj.scale.setScalar(1); it.shelf = true; o.it = it; return it; }
  spawn(type, at, vel = null, v = null) { const I = this.g.items, was = I.__nhNoGuard; I.__nhNoGuard = true; try { return I.spawn(type, at, vel, v); } finally { I.__nhNoGuard = was; } }

  // ---- opening and shutting
  on(it) { return it && it.tub && it.tub.on ? it.tub : null; }
  size(it) { return BIG * (it.sizeK || 1) * it.obj.scale.y; }
  openUp(it) {
    const D = TUB[it.type], S = shapes(D.shape), m = it.obj.children[0], T = it.tub || (it.tub = { it, S, D, n: Math.round(S.n * rnd(0.86, 1)), wr: 0, shut: m.geometry, on: false }); if (T.on) return T;
    const G = this.pool[D.shape].pop() || this.shell(S); T.G = G; T.on = true; T.stuck = null; T.lid = null; T.spill = 0; T.t = 0; m.geometry = G.body; if (m.children.length) for (const c of m.children) c.visible = false; if (G.heap) { m.add(G.heap); G.heap.visible = true; }
    this.fill(T); this.open.push(T); return T;
  }
  shell(S) { const same = (g) => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; o.userData.keep = true; return o; }; return { body: S.heap ? S.body : same(S.body), heap: S.heap ? new THREE.Mesh(same(S.heap), S.heapMat) : null }; }
  fill(T) { const S = T.S, n = Math.max(0, Math.min(S.n, T.n)); if (T.G.heap) { T.G.heap.geometry.setDrawRange(0, S.upto[n]); T.G.heap.visible = n > 0; } else T.G.body.setDrawRange(0, S.base + S.upto[n]); }
  shutUp(T, dead = false) {
    const it = T.it, m = it.obj.children[0]; T.on = false; const i = this.open.indexOf(T); if (i >= 0) this.open.splice(i, 1); m.geometry = T.shut; if (T.G.heap) m.remove(T.G.heap); for (const c of m.children) c.visible = true; this.pool[T.D.shape].push(T.G); T.G = null; T.stuck = null; if (it.onPlace === this.follow) it.onPlace = null;
    if (T.lid && !dead) { const L = T.lid; T.lid = null; if (L.heldBy) { L.heldBy.held = null; L.heldBy = null; } if (!L.dead) this.g.items.remove(L); }
  }
  forget(it) { const T = it.tub; if (T.on) this.shutUp(T, true); if (T.lid && T.stuck === null) T.lid = null; it.tub = null; }
  lidAt(T, p, q) { const it = T.it; q.copy(it.obj.quaternion); return p.set(0, T.S.lidY * this.size(it), 0).applyQuaternion(q).add(it.pos); }
  makeLid(T) { const L = this.spawn('chlid', this.lidAt(T, _v, _q), null, T.D.lid); if ((T.it.sizeK || 1) !== 1) L.setSize(T.it.sizeK); L.spawnScale = 1; L.obj.scale.setScalar(1); L.obj.quaternion.copy(_q); L.k0 = T.D.lid; T.lid = L; this.lids.push(L); return L; }
  // it's off
  popped(T, h = null) { const g = this.g, at = this.lidAt(T, V(), _q); popSound(); g.sfx('popout', at, 0.5); g.words && g.words.show(pick(['POP!', 'POP!', 'THWOP!']), at.clone().add({ x: 0, y: 0.14, z: 0 }), '#ffd400', 0.1, 0.8, 'tub'); if (h) { h.pulse(1, 90); if (T.it.heldBy && T.it.heldBy.pulse) T.it.heldBy.pulse(0.8, 70); }
    this.wake(T); this.tell('open', T.it); }
  // (whatever was stood on the lid goes in, or off the side)
  wake(T) { const I = this.g.items; for (const o of I.items) if (o !== T.it && o !== T.lid && !o.heldBy && o.resting && Math.hypot(o.pos.x - T.it.pos.x, o.pos.z - T.it.pos.z) < T.S.R * this.size(T.it) && o.pos.y > T.it.pos.y && o.pos.y < T.it.pos.y + 0.2) { o.resting = false; o.up = false; o.vel.set(rnd(-0.6, 0.6), rnd(1, 1.6), rnd(-0.6, 0.6)); } }
  tell(what, it, by = 'me') { try { this.heard && this.heard(what, it, by); } catch (e) { console.warn('radar', e); } }
  putLid(T, h = null) { this.shutUp(T); this.g.sfx('hit_plastic', T.it.pos, 0.8); if (h && h.pulse) h.pulse(0.7, 50); if (T.n < 8 || T.wr) T.fresh = 60; }

  // ---- one out of it: the top one. -> the sweet, stood in the world where it was, or null
  take(T, vel = null) {
    if (T.n < 1 && !T.wr) return null; const it = T.it, k = this.size(it), S = T.S; if (T.wr > 0 && (T.n < 1 || Math.random() < 0.3)) { T.wr--; const w = this.spawn('sweetwrap', it.pos, vel); w.temp = true; w.empties = true; return w; }
    T.n--; const c = S.kinds[T.n], at = _v.set(rnd(-0.3, 0.3) * S.R * k, (S.high * (T.n / S.n) - HALF * (1 - T.n / S.n) + 0.012) * k, rnd(-0.3, 0.3) * S.R * k).applyQuaternion(it.obj.quaternion).add(it.pos); this.fill(T);
    const s = this.spawn(T.D.gives, at, vel, T.D.gives === 'qstreet' ? null : c); if (T.D.size !== 1) s.setSize(T.D.size); s.spawnScale = 1; s.obj.scale.setScalar(1); s.fromTub = true; s.onPlace = toMouth; if (vel) { s.spin.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); this.bits.push({ it: s, t: 0 }); } return s;
  }

  // ---------------------------------------------------------------- the headset
  // the trigger or the grip goes down with nothing in that hand (reach.js asks first): the lid, or a sweet out of an open one
  press(h) {
    if (!h.tracked || h.held || h.heldPart || h.extra || h.door) return false; const f = this.at(h); if (!f) return false;
    if (f.what === 'sweet') { const T = f.T, s = this.take(T); if (!s) return false; this.p.takeItem(h, s); this.rustle(0.5); h.pulse(0.5, 35); if (s.empties) this.emptied(s); else this.tell('take', T.it); return true; }
    const T = this.openUp(f.it), L = this.makeLid(T); L.heldBy = null; this.p.takeItem(h, L); _r.copy(f.it.obj.quaternion).invert(); T.stuck = { h, p: h.pos.clone().sub(f.it.pos).applyQuaternion(_r), q: _r.clone().multiply(h.quat), far: 0 };
    const go = () => this.ride(T); L.onPlace = go; f.it.onPlace = this.follow = this.follow || function () { if (this.tub && this.tub.on && this.tub.lid && this.tub.lid.onPlace) this.tub.lid.onPlace(); }; h.pulse(0.5, 40); this.g.sfx('pickup', f.it.pos, 0.4); return true;
  }
  // what that hand's at: the lid of a shut tub (held in your other hand, or steadied by it), or the inside of an open one
  at(h) {
    let best = null, bd = 1e9; const o = this.p.hands.find(q => q !== h && q.tracked);
    for (const it of this.g.items.items) { if (!TUB[it.type] || it.dead || it.heldBy === h || (it.heldBy && it.heldBy !== o)) continue; const dx = h.pos.x - it.pos.x, dy = h.pos.y - it.pos.y, dz = h.pos.z - it.pos.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 0.09 || d2 > bd) continue;
      const k = this.size(it), T = this.on(it), D = T ? T.S : shapes(TUB[it.type].shape); _l.set(dx, dy, dz).applyQuaternion(_r.copy(it.obj.quaternion).invert()).divideScalar(k); const r = Math.hypot(_l.x, _l.z);
      if (T) { if (!T.stuck && (T.n > 0 || T.wr) && r < D.R * 1.02 && _l.y > -D.rim * 1.4 && _l.y < D.rim + 0.045) { best = { what: 'sweet', T, it }; bd = d2; } }
      else if ((it.heldBy || (o && !o.held && o.pos.distanceToSquared(it.pos) < 0.05)) && r < D.R + 0.04 && _l.y > D.rim - 0.022 && _l.y < D.lidY + 0.07) { best = { what: 'lid', it }; bd = d2; } }
    return best;
  }
  // the lid in your hand and still on the tub: it gives a little as you pull, then it's off. (Put where it belongs last of all, with your hands)
  ride(T) {
    const st = T.stuck, it = T.it, L = T.lid; if (!L) return; const o = L.obj;
    if (!st) { const E = L.ease; if (!E) { L.onPlace = null; return; } const u = Math.min(1, (this.g.G.time - E.t) / 0.14), s = u * u * (3 - 2 * u); o.position.lerpVectors(E.p, o.position, s); o.quaternion.slerpQuaternions(E.q, _q.copy(o.quaternion), s); if (u >= 1) { L.ease = null; L.onPlace = null; } return; }
    const h = st.h; _r.copy(it.obj.quaternion).invert(); _l.copy(h.pos).sub(it.pos).applyQuaternion(_r).sub(st.p); const d = _l.length(); _s.copy(_r).multiply(h.quat).multiply(_t.copy(st.q).invert()); const tw = Math.abs(2 * Math.atan2(_s.y, _s.w)), twist = tw > Math.PI ? 2 * Math.PI - tw : tw;
    const pull = Math.max(d / 0.052, twist / 0.55); if (pull > st.far + 0.3) { st.far = pull; h.pulse(0.25 + 0.3 * pull, 22); }
    this.lidAt(T, o.position, o.quaternion); const g = Math.min(1, pull); o.position.addScaledVector(_u.set(0, 1, 0).applyQuaternion(it.obj.quaternion), 0.007 * g); o.position.addScaledVector(_l.applyQuaternion(it.obj.quaternion), 0.06); o.quaternion.multiply(_s.setFromEuler(_e.set(Math.min(0.08, g * 0.08) * Math.sign(st.p.z || 1) * -1, Math.min(twist, 0.4) * Math.sign(_s.y || 1), 0)));
    if (pull >= 1) { T.stuck = null; L.ease = { p: o.position.clone(), q: o.quaternion.clone(), t: this.g.G.time }; this.popped(T, h); }
  }

  // ---------------------------------------------------------------- a phone or a computer
  get hand() { return this.p.flatMode ? this.p.flatHolder : null; }
  // the tub you're looking at, close by, with nothing in your hand
  aimed(lidOnly = false) { const c = this.p.camera; c.getWorldPosition(_u); c.getWorldDirection(_w); let best = null, bs = 0.93; for (const it of this.g.items.items) { if (!TUB[it.type] || it.heldBy || it.dead || (lidOnly && !(this.on(it) && this.on(it).D.lid === lidOnly.variant))) continue; _v.subVectors(it.pos, _u); const d = _v.length(); if (d > 1.7) continue; const s = _v.dot(_w) / d; if (s > bs) { bs = s; best = it; } } return best && this.clear(best) ? best : null; }
  // (nothing in the way of it: its middle, or the lid)
  clear(it) { return this.p.canGrabNow(this.p.head, it.pos) || this.p.canGrabNow(this.p.head, _v.copy(it.pos).add({ x: 0, y: 0.09, z: 0 })); }
  busy() { const g = this.g; return !!(this.p.scale < 0.5 || (g.loose && g.loose.held) || (g.carrier && g.carrier.who) || (g.teddy && g.teddy.play.holding) || this.p.drive); }
  // what the button says (main.js asks ten times a second): '' if it's nothing to do with a tub
  word(held) {
    if (!this.hand || this.g.modeId === 'fling' || this.busy()) return ''; const rw = this.radar.word(held); if (rw) return rw; if (held && held.type === 'chlid') return this.aimed(held) || (this.arm.held && this.on(this.arm.held)) ? 'LID ON' : ''; if (held && held.type === 'sweetwrap' && this.arm.held && this.on(this.arm.held)) return 'TAKE ONE'; const it = isTub(held) ? held : held ? null : this.aimed(); this.look = it; if (!it) return '';
    const T = this.on(it); return !T ? 'OPEN' : T.n > 0 || T.wr ? 'TAKE ONE' : 'EMPTY';
  }
  // the button: true if it was ours
  act() {
    const f = this.hand; if (!f || this.g.modeId === 'fling' || this.busy()) return false; const held = f.held; if (this.radar.act(held)) return true;
    if (held && held.type === 'chlid') { const it = this.aimed(held) || (this.arm.held && this.on(this.arm.held) ? this.arm.held : null); if (!it) return false; const T = this.on(it); f.held = null; held.heldBy = null; this.g.items.remove(held); this.putLid(T); return true; }
    if (held && held.type === 'sweetwrap' && this.arm.held && this.on(this.arm.held)) { f.held = null; held.heldBy = null; held.temp = true; held.vel.copy(this.p.fwd).multiplyScalar(0.8); this.bits.push({ it: held, t: 0, wr: true }); this.one(this.on(this.arm.held), true, true); return true; }      // (an empty one: over your shoulder, and have another go)
    const it = isTub(held) ? held : held ? null : this.aimed(); if (!it) return false; const T = this.on(it);
    if (!T) { const N = this.openUp(it), L = this.makeLid(N), F = this.p.fwd; L.vel.set(F.z * -1.1 + F.x * 0.5, 2.5, F.x * 1.1 + F.z * 0.5); L.spin.set(rnd(-5, 5), 3, rnd(4, 9)); L.resting = false; this.popped(N); return true; }
    if (T.n < 1 && !T.wr) { this.g.touch && this.g.touch.hint(pick(['Empty! Who had the last one?', 'All gone!', 'Not one left. Not even a Bounty.'])); return true; }
    this.one(T, it === held); return true;
  }
  one(T, mine, again = false) { const f = this.hand, s = this.take(T); if (!s) return; if (mine && !again) { f.held = null; this.arm.held = T.it; T.it.heldBy = this.arm; T.back = 0; } s.heldBy = f; f.held = s; s.resting = false; this.p.reachFrom && this.p.reachFrom(s.pos); this.g.sfx('pickup', null, 0.4); this.rustle(0.6); if (s.empties) this.emptied(s); else this.tell('take', T.it); }
  // a click on the one in your hand, or on an open one stood by you
  tap(ray) { const f = this.hand; if (!f || this.g.modeId === 'fling' || this.busy()) return false; const hit = (it, r) => { const al = _v.subVectors(it.pos, ray.origin).dot(ray.direction); return al > 0 && ray.distanceSqToPoint(it.pos) < r * r ? al : 0; };
    if (isTub(f.held)) return hit(f.held, 0.13) ? this.act() : false; if (f.held) return this.radar.tap(ray, f.held); for (const T of this.open) if (!T.it.heldBy && hit(T.it, 0.1) && T.it.pos.distanceTo(this.p.head) < 2.2 && this.clear(T.it) && T.n > 0) { this.one(T, false); return true; } return false; }
  // under your arm: low on the left of the picture, tipped so you can see in
  carry(dt) {
    const it = this.arm.held; if (!it) return; if (it.dead || it.heldBy !== this.arm) { this.arm.held = this.arm.at = null; return; } const p = this.p, f = this.hand, c = p.camera;
    if (!f || p.drive) { this.arm.held = this.arm.at = null; it.heldBy = null; it.vel.set(0, 0, 0); return; }
    const T = this.on(it), A = this.arm, a = Math.min(0.3, 0.52 * Math.tan(c.fov * Math.PI / 360) * c.aspect * 0.78), k = 1 - Math.exp(-dt * 13); c.updateMatrixWorld(true); c.getWorldQuaternion(_q);
    if (A.at !== it) { A.at = it; A.p = c.worldToLocal((A.p || V()).copy(it.pos)); A.q = (A.q || Q()).copy(_q).invert().multiply(it.obj.quaternion); } A.p.lerp(_v.set(-a, -0.3, -0.5), k); A.q.slerp(_r.setFromEuler(_e.set(0.5, 0.35, 0.12)), k); c.localToWorld(it.pos.copy(A.p)); it.prev.copy(it.pos); it.obj.quaternion.copy(_q).multiply(A.q);
    // (nothing left in your hand: back it comes)
    const free = !f.held && !this.busy() && p.flatEatT < 0; T && (T.back = free ? (T.back || 0) + dt : 0); if (free && (!T || T.back > 0.3)) { this.arm.held = this.arm.at = null; it.heldBy = f; f.held = it; p.reachFrom && p.reachFrom(it.pos); }
  }

  // ---------------------------------------------------------------- eating
  // main.js, every bite: true if it's dealt with here. (A tub isn't eaten whole: your face goes in, and one's gone)
  bite(it, hand) {
    if (TUB[it.type]) { const T = this.on(it); if (!T || T.n < 1) return true; const s = this.take(T); if (s && !s.dead) this.g.items.remove(s); this.g.sfx('chomp', it.pos, 1); this.g.words.show(pick(['FACE IN THE TUB!', 'NOM!', 'NO HANDS!']), it.pos.clone().add({ x: 0, y: 0.2, z: 0 }), '#ffd400', 0.1, 1, 'eat'); if (s && !s.empties && this.g.extras) this.g.extras.ate(FOODS[TUB[it.type].gives], s); hand && hand.pulse && hand.pulse(0.7, 60); this.tell('eat', it); return true; }
    if (!CHOC.has(it.type)) return false; const last = it.bitesLeft <= 1; if (it.bitesLeft === it.def.bites) { this.rustle(1); this.tell('eat', it); }
    // the wrapper: dropped, or (we've all seen it done) straight back in the tub
    if (last && it.type !== 'choc') { const a = this.arm.held, T = a && this.on(a); if (T && Math.random() < 0.4) { T.wr++; this.said || (this.said = 1, this.g.hud.toast('You put the empty wrapper back in the tub. Monster.', 3.5)); } else { const w = this.spawn('sweetwrap', _v.copy(it.pos).addScaledVector(this.p.fwd, 0.06), _w.set(rnd(-0.5, 0.5), 0.6, rnd(-0.5, 0.5))); w.temp = true; w.spin.set(rnd(-6, 6), rnd(-6, 6), 0); this.bits.push({ it: w, t: 0, wr: true }); } }
    return false;
  }
  emptied(w) { const g = this.g; g.sfx('sadviolin', null, 0.35); g.hud.toast(pick(['An EMPTY WRAPPER. Somebody put it back!', 'Just the wrapper! Who DOES that?', 'Empty. Someone in this house is a monster.']), 3); }
  // foil: a handful of tiny crackles
  rustle(v = 1) { const B = fxBus(); if (!B) return; const t = B.ctx.currentTime; for (let i = 0; i < 7; i++) { const s = B.ctx.createBufferSource(), f = B.ctx.createBiquadFilter(), g = B.ctx.createGain(), a = t + i * 0.035 + Math.random() * 0.03; s.buffer = B.noise; f.type = 'highpass'; f.frequency.value = 3000 + Math.random() * 3500; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(0.1 * v * (0.4 + Math.random()), a + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, a + 0.03 + Math.random() * 0.03); s.connect(f); f.connect(g); g.connect(B.out); s.start(a, Math.random() * 0.8, 0.09); } }

  // ---------------------------------------------------------------- every picture
  update(dt) {
    const g = this.g, p = this.p, I = g.items; this.carry(dt); this.radar.update(dt); this.price.update(dt);
    // first time you've one in your hands
    if (TOLD < 1) { const xr = !p.flatMode, has = xr ? p.hands.some(h => h.tracked && isTub(h.held)) : isTub(p.flatHolder && p.flatHolder.held); if (has && g.modeId !== 'fling') { TOLD = 1; g.hud.tip('tub', { title: 'The chocolates', line: 'Pull the lid off with your other hand', small: 'Squeeze the side button to hold it', flat: KEYS ? 'E (or click the tub) to open it' : 'OPEN takes the lid off' }, 4.5); } }
    if (!p.flatMode && (this.wait = (this.wait || 0) - dt) < 0) { this.wait = 0.05; for (let i = 0; i < p.hands.length; i++) { const h = p.hands[i]; const n = !!(h.tracked && !h.held && !h.extra && !h.heldPart && this.at(h)); if (n && !this.near[i]) h.pulse(0.18, 14); this.near[i] = n; } }      // (a tick when your hand's at a lid, or in a tub)
    for (let i = this.open.length - 1; i >= 0; i--) { const T = this.open[i], it = T.it; T.t += dt;
      if (T.stuck) { if (!T.lid || T.lid.heldBy !== T.stuck.h) { const n = T.n; T.stuck = null; this.shutUp(T); T.n = n; } continue; }      // (let go before it was off: it's still on)
      // tipped up, or flung: out they come
      const q = it.obj.quaternion, uy = 1 - 2 * (q.x * q.x + q.z * q.z), fast = !it.heldBy && !it.resting && it.vel.lengthSq() > 9; if (T.n > 0 && it.heldBy !== this.arm && (uy < 0.12 || fast)) { T.spill += dt * (uy < -0.4 ? 16 : fast ? 22 : 7); while (T.spill >= 1 && T.n > 0) { T.spill--; if (this.bits.length < 26) { _u.set(0, 1, 0).applyQuaternion(q).multiplyScalar(0.7).addScaledVector(it.vel, 0.7); _u.x += rnd(-0.5, 0.5); _u.z += rnd(-0.5, 0.5); this.take(T, _u.clone()); } else { T.n--; this.fill(T); } } if (!T.out) { T.out = 1; this.rustle(1); this.tell('spill', it); } }
      else if (T.out && uy > 0.5) T.out = 0;
      // (left open and everybody gone: somebody tidy's been. The lid's back on)
      if (!it.heldBy && T.t > 100 && Math.hypot(it.pos.x - p.head.x, it.pos.z - p.head.z) > 4) { this.shutUp(T); T.n = Math.max(T.n, Math.round(T.S.n * 0.8)); T.wr = 0; } }
    // lids: held over the tub they came off, a tick; let go of there, on it goes
    for (let i = this.lids.length - 1; i >= 0; i--) { const L = this.lids[i]; if (L.dead || L.type !== 'chlid') { this.lids.splice(i, 1); for (const T of this.open) if (T.lid === L) T.lid = null; continue; } const h = L.heldBy; if (!h && !L.was) continue; let on = null; const loose = !this.open.some(T => T.lid === L && T.stuck);
      if (loose) for (const T of this.open) { if (T.D.lid !== L.variant || T.it === h) continue; if (this.lidAt(T, _v, _q).distanceTo(L.pos) < 0.085) on = T; } if (on && h && L.over !== on && h.pulse && !p.flatMode && !L.ease) h.pulse(0.35, 25); if (!h && L.was && L.over && L.over.on && !p.flatMode) { this.lids.splice(i, 1); const T = L.over, w = L.was; I.remove(L); if (T.lid === L) T.lid = null; this.putLid(T, w); continue; } L.over = on; L.was = h; }
    // what's been tipped out, and wrappers: tidied up after a while, unless you've got it. A wrapper dropped in a tub stays in the tub
    for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i], it = b.it; b.t += dt; if (it.dead || it.heldBy) { this.bits.splice(i, 1); continue; } if (b.wr) { for (const T of this.open) if (it.pos.distanceTo(T.it.pos) < T.S.R * 1.4 && it.pos.y > T.it.pos.y - 0.02) { T.wr++; I.remove(it); this.bits.splice(i, 1); break; } } else if (b.t > 55 && it.resting) { this.bits.splice(i, 1); I.remove(it); } }
    // the ones with a place of their own: back there if they've gone altogether (you've started again, or Nan's had the lot)
    if ((this.homeT -= dt) < 0) { this.homeT = 2; for (const o of this.homes) if ((!o.it || o.it.dead || o.it.type !== o.type || !I.items.includes(o.it)) && !I.items.some(q => q.type === o.type && o.type !== 'selectbox') && Math.hypot(o.x - p.head.x, o.z - p.head.z) > 1.2) this.home(o);
      for (const L of this.lids) if (!L.heldBy && L.resting && L.restTime > 150) { I.remove(L); break; } }
  }
}
// THE POP: a tight lid letting go. A quick deep note going up, a hollow knock, and a breath of air after it
function popSound() { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime + 0.003; for (const [f0, f1, d, v, type] of [[150, 460, 0.07, 0.75, 'sine'], [720, 520, 0.11, 0.2, 'triangle'], [1180, 900, 0.06, 0.09, 'sine']]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.05); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.08); }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.12); f.Q.value = 0.8; g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.7, 0.2); }
