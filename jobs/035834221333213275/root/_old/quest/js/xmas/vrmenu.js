// THE MENUS, IN THE HEADSET: Christmas cards pegged on ribbons across Nan's hallway (vrhall.js). Point at one, squeeze the
// trigger. Start (how to play, play, comfort), who are you, which house, what shall we play; then a string of light bulbs that
// comes on, and the living-room door opening, while the house is got ready. Nobody has to take the headset off for any of it.
//   menus.open('start' | 'who' | 'house' | 'what', { pick, done(pick), back(), next })     next: only who's playing is asked
// THE TEST ROOM's card (testroom.js) is a small one under the others, on the first screen and on what-to-play: only on the test page, or where
// the developer code's been typed in (window.xmasTest: menu.js). It asks which house, and you're in: pick.test
// Each picture painted once and kept. The next screens are painted a card at a time while you're looking at this one
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as V from './vrcards.js';
import { put, box, merged, fairy } from './vrhall.js';
import { FAMILY } from './family.js';
import { art, IMG, Pointer, HOWTO, howCard, comfortPanel, nameOf, glow, fitGlow } from './vrparts.js';
import { bookPanel, CARD as BOOK } from './vrbook.js';
import { controllerOf } from '../player.js';

// a few words under each name on their card
const SUB = { tommy: 'Marketing whizz', charli: 'Films it all', karen: 'Not involved. Involved.', paul: 'Always right', lisa: 'Asda legend', michael: 'Retired postie', sophie: 'London girl', jimmy: 'Tall. Gamer.', joan: 'Loves chocolate' };
const ORDER = ['tommy', 'charli', 'joan', 'karen', 'paul', 'lisa', 'michael', 'sophie', 'jimmy'];
const SCREENS = {
  start: { t: ["Christmas Day at Nan's", 'Point at a card and squeeze the trigger'], items: () => [{ id: 'help', kind: 'big', icon: 'help', name: 'How to play', sub: 'A 20 second look', color: V.GREEN }, { id: 'play', kind: 'big', icon: 'play', name: 'Play', sub: 'Come on in', hero: 1 }, { id: 'comfort', kind: 'big', icon: 'chair', name: 'Comfort', sub: 'Sit, turn, walk', color: '#2a3f7a' }] },
  who: { t: ['Who are you?'], items: () => ORDER.map(id => ({ id, kind: 'person', name: nameOf(id), sub: SUB[id], color: FAMILY[id].color, img: IMG[id] })) },
  house: { t: ['Which house?'], items: () => [{ id: 'sandybay', kind: 'photo', name: 'Sandy Bay', sub: '', img: IMG.sandybay }, { id: 'tewkes', kind: 'photo', name: 'Tewkes Road', sub: '', img: IMG.tewkes }] },
  what: { t: ['What shall we play?'], items: () => [{ id: 'hangry', kind: 'photo', name: "Nan's Hangry", sub: 'Find her food, fill her up', img: IMG.hangry, notNan: "Nan can't feed herself" }, { id: 'fling', kind: 'photo', name: 'Fling the Family', sub: 'Furthest fling wins', img: IMG.fling }, { id: 'roam', kind: 'photo', name: 'Free Roam', sub: 'No timer, go wild', img: IMG.roam }] },
};
const R = 1.42, EYE = 1.6;      // (how far away the cards hang, and the height they're turned to face)
const place = (o, a, y, r = R) => { o.position.set(Math.sin(a) * r, y, -Math.cos(a) * r); o.lookAt(0, y + (EYE - y) * 0.55, 0); };
const pegGeo = () => { const l = []; for (const s of [-1, 1]) box(l, 0.0075, 0.062, 0.006, 0, 0, s * 0.0042, 0xd9b27c, [s * 0.05, 0, 0]); put(l, new THREE.TorusGeometry(0.0052, 0.0013, 6, 12), 0xb8bcc0, [0, 0.006, 0], [0, Math.PI / 2, 0]); return mergeGeometries(l); };
let PEG = null; const pegs = (list) => { PEG = PEG || { g: pegGeo(), m: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 }), r: new THREE.MeshStandardMaterial({ color: 0xb3142a, roughness: 0.42, side: THREE.DoubleSide }) };
  const im = new THREE.InstancedMesh(PEG.g, PEG.m, list.length), m = new THREE.Matrix4(); list.forEach(([c, x, y], i) => im.setMatrixAt(i, m.makeTranslation(x, y, 0.010).premultiply(c.matrixWorld))); im.frustumCulled = false; return im; };
const cardArt = (it, w, h, hot, off) => V.paint(w, h, (g, W, H) => { V.paper(g, W, H, { base: hot ? '#fffaf0' : V.CREAM }); const m = 13; V.BOX[it.kind](g, m, m, W - m * 2, H - m * 2 + (it.kind === 'big' ? 0 : 4), off ? { ...it, sub: off } : it, hot);
  if (off) { g.fillStyle = 'rgba(243,232,210,0.62)'; V.rr(g, m, m, W - m * 2, (H - m * 2) * 0.67, 4); g.fill(); } });
const bannerArt = ([big, small], w, h) => V.paint(w, h, (g, W, H) => { V.paper(g, W, H, { r: 9 }); V.holly(g, H * 0.30, H * 0.62, H / 62, -0.5); V.holly(g, W - H * 0.30, H * 0.62, H / 62, 0.5); g.fillStyle = V.RED; V.fit(g, big, W / 2, H * (small ? 0.42 : 0.53), W - H * 1.25, H * (small ? 0.42 : 0.56), V.TITLE, 700); if (small) { g.fillStyle = '#6d4d3e'; V.fit(g, small, W / 2, H * 0.76, W - H * 1.05, H * 0.21, V.TEXT, 600); } });

// ---------------- one screen of cards ----------------
// built a card at a time (a generator), so it never holds a picture up
class Screen {
  constructor(id, host) { this.id = id; this.root = new THREE.Group(); this.root.visible = false; host.add(this.root); this.cards = []; this.things = []; this.t = 9; this.hot = -1; this.job = this.make(); this.done = false; }
  work() { if (!this.done && this.job.next().done) this.done = true; return this.done; }
  finish() { while (!this.work()); }
  *make() {
    const D = SCREENS[this.id], items = D.items(), root = this.root, peg = [], rows = [];
    const hang = (tex, w, h, a, y, r, glowK) => { const o = new THREE.Group(), c = V.cardMesh(tex, w, h, { glow: glowK }); root.add(o); o.add(c); place(o, a, y, r); return [o, c]; };
    const bn = (w, h, y, pegged) => { const [o, c] = hang(bannerArt(D.t, w, h), w, h, 0, y, R, 0.46); if (pegged) { for (const k of [-0.4, 0.4]) peg.push([o, k * w, h / 2 - 0.004]); rows.push([y + h / 2, [[o, w, h]]]); } return c; };
    const row = function* (list, y, w, h, gap) { const n = list.length, st = (w + gap) / R, mine = []; for (let i = 0; i < n; i++) { const it = list[i], a = (i - (n - 1) / 2) * st, s = it.hero ? 1.16 : 1, W = w * s, H = h * s, sw = Math.sin(i * 2.3 + y * 5) * 0.022;
        const [o, c] = hang(cardArt(it, W, H, false), W, H, a, y - 0.012 * Math.cos(a * 3) - H / 2 + 0.018, R, 0.42); o.rotateZ(sw);
        c.position.y = -H / 2; o.translateY(H / 2); const K = { o, c, w: W, h: H, it, pop: 0, face: c.card.material[0], cool: c.card.material[0].map, warm: null, seed: i * 1.7 + y }; const T = { o: c, w: W, h: H, it, card: K }; this.cards.push(K); this.things.push(T); mine.push([o, W, 0]);
        for (const k of W > 0.4 ? [-0.36, 0.36] : [0]) peg.push([o, k * W, -0.004]); yield;
        if (it.kind === 'person') { K.warm = cardArt(it, W, H, true); yield; } if (it.notNan) { K.no = cardArt(it, W, H, false, it.notNan); yield; } } rows.push([y, mine]); }.bind(this);
    if (items.length > 5) { bn(1.02, 0.20, 2.07); yield; yield* row(items.slice(0, 5), 1.90, 0.262, 0.355, 0.04); yield* row(items.slice(5), 1.46, 0.262, 0.355, 0.04); }
    else if (items[0].kind === 'big') { bn(1.12, 0.30, 1.95, true); yield; yield* row(items, 1.70, 0.36, 0.45, 0.10); }
    else { bn(1.06, 0.205, 2.05); yield; if (items.length === 2) yield* row(items, 1.87, 0.72, 0.66, 0.10); else yield* row(items, 1.86, 0.56, 0.55, 0.05); }
    // the ribbons, wall to wall, through the top of every card, and the pegs
    const up = root.parent; up.updateWorldMatrix(true, true); const inv = root.matrixWorld.clone().invert(), at = (o, x, y, z) => o.localToWorld(new THREE.Vector3(x, y, z)).applyMatrix4(inv);
    for (const [y, list] of rows) { const P = [new THREE.Vector3(-1.72, y + 0.13, -0.62)]; for (const [o, w, h] of list) for (const k of [-0.5, -0.36, 0.36, 0.5]) P.push(at(o, k * w * 0.99, (h ? h / 2 : 0) - 0.016 - (Math.abs(k) > 0.4 ? 0.003 : 0), 0.0075)); P.push(new THREE.Vector3(1.72, y + 0.13, -0.62)); const pg = PEG || (pegs([]), PEG); root.add(new THREE.Mesh(V.ribbonGeo(P, 0.024, new THREE.Vector3(0, 1, 0), 220), pg.r)); }
    { const im = pegs(peg), m = new THREE.Matrix4(); for (let i = 0; i < peg.length; i++) { im.getMatrixAt(i, m); im.setMatrixAt(i, m.premultiply(inv)); } root.add(im); }
    // back, underneath
    const by = items.length > 5 ? 0.98 : items[0].kind === 'big' ? 0 : 1.07; if (this.id === 'start') this.book = this.small(BOOK, 0.46, 0.132, 0, 1.06, { it: { id: 'book' } }); if (by) this.small({ name: 'Back', icon: 'back', color: '#8a5a1a' }, 0.34, 0.108, 0, by, { back: true });
  }
  // a small one, off the ribbons
  small(art, w, h, a, y, t) { const o = new THREE.Group(), c = V.cardMesh(V.paint(w, h, (g, W, H) => V.BOX.button(g, 0, 0, W, H, art, false)), w, h, { glow: 0.2 }); this.root.add(o); o.add(c); place(o, a, y, R - 0.06); const T = { o: c, w, h, card: { o, c, w, h, pop: 0, seed: 0, still: true }, ...t }; this.things.push(T); return T; }
  // (the test room's: looked at each time the screen comes up, as the code may only just have been typed in)
  tests(me) { const s = this.id === 'start', on = (s || (this.id === 'what' && me !== 'joan')) && !!window.xmasTest && window.xmasTest(); if (on && !this.test) this.test = s ? this.small({ name: 'Test room', sub: 'Try things out', icon: 'board', color: V.PLUM }, 0.46, 0.132, 0.19, 1.06, { it: { id: 'test' } }) : this.small({ name: 'Test room', icon: 'board', color: V.PLUM }, 0.40, 0.108, 0.34, 1.07, { it: { id: 'test' } }); if (this.test) { this.test.card.off = !on; this.test.card.o.visible = on; } if (this.book) place(this.book.card.o, on ? -0.19 : 0, 1.06, R - 0.06); }
  show(me) { this.finish(); this.tests(me); this.root.visible = true; this.t = 0; this.hot = -1; for (const K of this.cards) { const no = K.no && me === 'joan'; K.off = !!no; K.face.map = K.face.emissiveMap = no ? K.no : K.cool; } for (const t of this.things) t.off = !!(t.card && t.card.off); }
  hide() { this.root.visible = false; }
  // (they swing on their pegs for a moment when they come out, and the one you're pointing at comes forward)
  update(dt, hot) {
    this.t += dt; const s = this.t < 2.2 ? Math.exp(-this.t * 2.6) : 0;
    this.things.forEach((t, i) => { const K = t.card, h = i === hot ? 1 : 0; K.pop += (h - K.pop) * Math.min(1, dt * 14); K.c.position.z = K.pop * 0.03; K.c.scale.setScalar(1 + K.pop * 0.04); if (!K.still) K.c.rotation.x = s ? Math.sin(this.t * 8.5 - K.seed * 0.5) * 0.16 * s : 0;
      if (K.warm && !K.off) { const m = h ? K.warm : K.cool; if (K.face.map !== m) K.face.map = K.face.emissiveMap = m; } });
  }
}

// ---------------- the lot ----------------
export class Menus {
  // A: { comfort, music(on?), put(): the person's stood in the hallway again (their height, where they are) }
  constructor(wait, A) {
    this.wait = wait; this.A = A; this.on = false; this.poses = {}; const root = this.root = new THREE.Group(); wait.group.add(root); this.pt = new Pointer(); wait.scene.add(this.pt.root);
    this.scr = {}; this.cur = null; this.o = {}; this.pick = {}; this.made = false; this.want = null;
    art().then(() => { this.made = true; for (const id of ['start', 'who', 'house', 'what']) this.scr[id] = new Screen(id, root); this.gold = glow(0, false); root.add(this.gold); this.how = null; if (this.want) { const w = this.want; this.want = null; this.go(w); } });
  }
  open(id, o = {}) { this.o = o; this.pick = { ...o.pick }; this.on = true; this.trail = []; this.testing = false; this.wait.ready = false; this.go(id); }
  close() { this.on = false; this.want = null; this.leave(); this.pt.hide(); this.poses = {}; }
  leave() { if (this.cur && this.scr[this.cur]) this.scr[this.cur].hide(); if (this.how) this.how.root.visible = false; if (this.comf) this.comf.root.visible = false; if (this.book) this.book.root.visible = false; if (this.gold) this.gold.visible = false; this.cur = null; }
  go(id, back = false) {
    if (!this.made) { this.want = id; return; }      // (the lettering's still on its way: a moment)
    if (this.cur && !back) this.trail.push(this.cur); this.leave(); this.cur = id; if (id === 'start') this.testing = false; this.pt.was = null; this.t = 0;
    if (id === 'how') { this.how = this.how || new HowTo(this.root); this.how.start(); } else if (id === 'comfort') { if (!this.comf) { this.comf = comfortPanel({ comfort: this.A.comfort, music: this.A.music, height: () => this.A.put(true), done: () => this.back() }); this.comf.root.position.set(0, 1.5, -1.3); this.root.add(this.comf.root); } this.comf.root.visible = true; this.comf.marks(); }
    else if (id === 'book') { if (!this.book) { this.book = bookPanel({ done: () => this.back() }, 9000); this.book.root.position.set(0, 1.5, -1.3); this.root.add(this.book.root); } this.book.root.visible = true; this.book.marks(); }
    else this.scr[id].show(this.pick.me);
  }
  back() { const was = this.trail.pop(); if (was) this.go(was, true); else if (this.o.back) { const f = this.o.back; this.close(); f(); } }
  // one's been picked
  took(it) {
    const id = this.cur, P = this.pick; if (this.A.tell) this.A.tell(it.id);
    if (it.id === 'test') { if (id !== 'start') return this.toTest(); this.testing = true; this.said({ mode: 'hangry', test: true }); this.go('house'); return; }      // (as whoever was last picked: only which house is asked)
    if (id === 'start') { this.go({ help: 'how', comfort: 'comfort', book: 'book', play: 'who' }[it.id]); return; }
    if (id === 'who') { P.me = it.id; this.A.put(false); if (this.o.next && !(P.me === 'joan' && P.mode === 'hangry')) { this.finish(); return; } this.said({ test: false }); this.go(this.o.next ? 'what' : 'house'); return; }
    if (id === 'house') { P.place = it.id; if (this.testing) return this.toTest(); this.said({ test: false }); this.go('what'); return; }
    P.mode = it.id; P.test = false; this.finish();
  }
  toTest() { this.pick.mode = 'hangry'; this.pick.test = true; this.finish(); }
  said(o) { const P = this.pick; if (this.o.sofar) this.o.sofar({ ...P, ...o }); }
  finish() { const f = this.o.done, P = { ...this.pick }; this.close(); f && f(P); }
  get painted() { return this.made && ['start', 'who', 'house', 'what'].every(id => this.scr[id].done); }
  // the next screens, painted while there's nothing else to do: a card's worth each picture
  ahead() { if (!this.made) return; for (const id of ['start', 'who', 'house', 'what']) { const s = this.scr[id]; if (!s.done) { s.work(); return; } } }
  update(dt) {
    if (!this.on || !this.cur) { this.ahead(); this.pt.hide(); this.poses = {}; return; } this.t += dt;
    const S = this.scr[this.cur], P = this.cur === 'comfort' ? this.comf : this.cur === 'book' ? this.book : null, H = this.cur === 'how' ? this.how : null, things = S ? S.things : P ? P.things : H.things, r = this.pt.update(things); this.poses = this.pt.poses;
    if (S) { S.update(dt, r.hot); const t = things[r.hot]; this.gold.visible = !!t; if (t) { const K = t.card; if (this.gold.parent !== K.c) K.c.add(this.gold); fitGlow(this.gold, K.w, K.h, -0.012, 0.045); } if (this.t > 1.2) this.ahead(); }
    if (P) P.point(r.hot, dt); if (H && H.update(dt, r.hot)) { this.back(); return; }
    const t = r.pressed; if (!t || this.t < 0.25) return; if (S) { if (t.back) this.back(); else this.took(t.it); } else if (P) t.fn(); else if (H) { if (t.skip) this.back(); else H.next(); }
  }
}

// ---------------- how to play: five pictures, four seconds each, or as soon as you've had a go ----------------
class HowTo {
  constructor(root) {
    const G = this.root = new THREE.Group(); root.add(G); const w = 1.0, h = 0.74; this.w = w; this.h = h; this.map = V.paint(w, h, (g, W, H) => howCard(g, W, H, 0), 1100);      // (one sheet, printed again for each: five of them, and their ticks, would be 40 MB on the graphics chip)
    this.c = V.cardMesh(this.map, w, h, { glow: 0.5 }); this.c.position.set(0, 1.62, -1.40); this.c.lookAt(0, 1.62, 0); G.add(this.c); this.things = [];
    const btn = (name, icon, color, x, o) => { const bw = 0.40, bh = 0.115, c = V.cardMesh(V.paint(bw, bh, (g, W, H) => V.BOX.button(g, 0, 0, W, H, { name, icon, color }, false)), bw, bh, { glow: 0.2 }); c.position.set(x, 1.10, -1.36); c.lookAt(x * 0.4, EYE, 0); G.add(c); const gl = glow(0, false); fitGlow(gl, bw, bh, -0.012, 0.03); c.add(gl); this.things.push({ o: c, w: bw, h: bh, gl, ...o }); };
    btn('Back', 'back', '#8a5a1a', -0.23, { skip: true }); btn('Next', 'play', V.RED, 0.23, {});
  }
  start() { this.root.visible = true; this.i = -1; this.next(); }
  next() { if (++this.i >= HOWTO.length) return; this.t = 0; this.did = 0; this.set(0); }
  set(d) { const g = this.map.image.getContext('2d'); g.clearRect(0, 0, this.w * 1000, this.h * 1000); howCard(g, this.w * 1000, this.h * 1000, this.i, { done: !!d }); this.map.needsUpdate = true; }
  update(dt, hot) { this.things.forEach((t, k) => { t.gl.visible = k === hot; }); if (this.i >= HOWTO.length) return true; this.t += dt; const S = HOWTO[this.i], L = controllerOf('left'), Rr = controllerOf('right'), none = { axes: [], buttons: [] };
    if (!this.did && this.t > 0.6 && S.did && S.did(L && L.data.gamepad || none, Rr && Rr.data.gamepad || none)) { this.did = this.t; this.set(1); for (const X of [L, Rr]) if (X) try { X.data.gamepad.hapticActuators[0].pulse(0.6, 60); } catch (e) {} }
    if (this.did ? this.t - this.did > 1.1 : this.t > 4.4) this.next(); return this.i >= HOWTO.length; }
}

// ---------------- while a house is got ready: the bulbs come on one by one, and the door opens ----------------
const COLS = ['#ff4a3a', '#ffc23a', '#3ad06a', '#3a9aff', '#ff6ad0'], N = 16;
export function bulbs(hall, group) {
  const G = new THREE.Group(); group.add(G); const v3 = (x, y, z) => new THREE.Vector3(x, y, z), wire = []; for (let i = 0; i <= 60; i++) { const u = i / 60 * 2 - 1; wire.push(v3(u * 1.72, 2.02 - 0.34 * (1 - u * u), -0.75 - 0.72 * Math.pow(1 - Math.abs(u) ** 2.2, 0.8))); }
  const cv = new THREE.CatmullRomCurve3(wire), at = Array.from({ length: N }, (_, i) => cv.getPointAt((i + 0.5) / N)), green = new THREE.MeshStandardMaterial({ color: 0x1c4a30, roughness: 0.7 }); G.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 90, 0.004, 6), green));
  const glass = new THREE.LatheGeometry([[0, -0.052], [0.012, -0.046], [0.021, -0.030], [0.022, -0.016], [0.014, 0], [0.010, 0.006]].map(([x, y]) => new THREE.Vector2(x, y)), 18), caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.02, 12), green, N);
  const lit = new THREE.InstancedMesh(glass, new THREE.MeshBasicMaterial({ toneMapped: false }), N), dull = new THREE.InstancedMesh(glass, new THREE.MeshStandardMaterial({ roughness: 0.3 }), N), m = new THREE.Matrix4(), c = new THREE.Color(), white = new THREE.Color(1, 1, 1), grey = new THREE.Color(0x77736c);
  at.forEach((p, i) => { caps.setMatrixAt(i, m.makeTranslation(p.x, p.y - 0.006, p.z)); lit.setColorAt(i, c.set(COLS[i % 5]).lerp(white, 0.06)); dull.setColorAt(i, c.set(COLS[i % 5]).lerp(grey, 0.86)); });
  const f = fairy(at.map((p, i) => [p.x, p.y - 0.045, p.z - 0.03, COLS[i % 5]]), 0.006), hp = f.halo.geometry.attributes.position; f.halo.material.size = 0.34; f.halo.material.opacity = 0.85; f.halo.material.blending = THREE.NormalBlending; f.children[0].visible = false; for (const o of [caps, lit, dull]) o.frustumCulled = false; G.add(caps, lit, dull, f);
  // the light from the living room, more of it as the door opens
  const t = V.paint(0.2, 0.2, (g, W) => { g.clearRect(0, 0, W, W); const r = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,226,150,0.95)'); r.addColorStop(0.45, 'rgba(255,200,100,0.35)'); r.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); }, 640), warm = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const dz = hall.door.position.z - group.position.z, back = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), warm); back.position.set(0, 1.05, dz + 0.004); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.6), warm); fl.rotation.x = -Math.PI / 2; fl.position.set(0.05, 0.02, dz + 0.8); G.add(back, fl);
  const lamp = new THREE.PointLight(0xffc870, 0, 4, 1.8); lamp.position.set(-0.25, 1.2, dz + 0.35); group.add(lamp);      // (always there, dark or not: a light coming and going would mean every shader in the hall built again)
  // what's happening, and beside it how to play, a picture at a time
  const bw = 0.96, bh = 0.30, words = V.paint(bw, bh, () => {}), board = V.cardMesh(words, bw, bh, { glow: 0.5 }); G.add(board); place(board, 0, 1.93); let said = null, inked = false;
  const print = (big) => { const cv = words.image, g = cv.getContext('2d'), k = V.PX / 1000; g.setTransform(k, 0, 0, k, 0, 0); const W = bw * 1000, H = bh * 1000; g.clearRect(0, 0, W, H); V.paper(g, W, H, { r: 12 }); g.fillStyle = V.RED; V.fit(g, big, W / 2, H * 0.36, W - 100, H * 0.34, V.TITLE, 700); g.fillStyle = '#6d4d3e'; V.fit(g, 'The door opens when the lights are all on', W / 2, H * 0.72, W - 120, H * 0.19, V.TEXT, 600); words.needsUpdate = true; };
  let tips = null, tip = 0, tipT = 0, n = -1, door = 0, on = true; const tw = 0.62, th = 0.46;
  art().then(() => { inked = true; said = null; });
  const makeTips = () => { tips = HOWTO.map((_, i) => null); };
  return {
    show(y) { if (on === y) return; on = y; G.visible = y; if (!y) { lamp.intensity = 0; hall.setDoor(0); door = 0; n = -1; } else { tipT = 0; tip = Math.floor(Math.random() * HOWTO.length); if (this.tip) this.pic(); } },
    pic() { const T = tips[tip] || (tips[tip] = V.paint(tw, th, (g, W, H) => howCard(g, W, H, tip, { dots: false }), 1200)); const M = this.tip.card.material[0]; M.map = M.emissiveMap = T; },
    update(dt, k, big) {
      if (big !== said) { said = big; print(big || ''); }
      if (inked && !this.tip) { makeTips(); this.tip = V.cardMesh(tips[tip] = V.paint(tw, th, (g, W, H) => howCard(g, W, H, tip, { dots: false }), 1200), tw, th, { glow: 0.5 }); G.add(this.tip); place(this.tip, 0.66, 1.42, 1.36); }
      if (this.tip && (tipT += dt) > 4.5) { tipT = 0; tip = (tip + 1) % HOWTO.length; this.pic(); }
      const q = Math.round(N * k); if (q !== n) { n = q; at.forEach((p, i) => { const y = i < q; m.makeScale(1.25, 1.25, 1.25).setPosition(p.x, p.y - 0.018, p.z); lit.setMatrixAt(i, y ? m : m.clone().makeScale(0, 0, 0)); dull.setMatrixAt(i, y ? m.clone().makeScale(0, 0, 0) : m); hp.setY(i, y ? p.y - 0.045 : -50); }); lit.instanceMatrix.needsUpdate = dull.instanceMatrix.needsUpdate = hp.needsUpdate = true; }
      door += (k - door) * Math.min(1, dt * 3); hall.setDoor(0.06 + 0.62 * door); warm.opacity = 0.18 + 0.72 * door; lamp.intensity = 0.4 + 2.6 * door;
    },
    dispose() { G.removeFromParent(); lamp.removeFromParent(); G.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const x of [o.material].flat()) if (x) x.dispose(); }); for (const x of [t, words, ...(tips || [])]) if (x) x.dispose(); },
  };
}
