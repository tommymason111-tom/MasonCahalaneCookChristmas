// THE MENUS, IN THE HEADSET: Christmas cards pegged on ribbons across Nan's hallway (vrhall.js). Point at one, squeeze the
// trigger. Start (how to play, play, comfort), who are you, which house, what shall we play; then a string of light bulbs that
// comes on, and the living-room door opening, while the house is got ready. Nobody has to take the headset off for any of it.
//   menus.open('start' | 'who' | 'house' | 'what', { pick, done(pick), back(), next })     next: only who's playing is asked
// THE TEST ROOM's card (testroom.js) is a small one under the others, on the first screen and on what-to-play: only on the test page, or where
// the developer code's been typed in (window.xmasTest: menu.js). It asks which house, and you're in: pick.test
// Each picture painted once and kept. The next screens are painted a card at a time while you're looking at this one
import * as THREE from 'three';
import * as V from './vrcards.js';
import { fairy } from './vrhall.js';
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
const cardArt = (it, w, h, hot, off) => V.print(w, h, (g, W, H) => { V.paper(g, W, H, { base: hot ? '#fffaf0' : V.CREAM }); const m = 13; V.BOX[it.kind](g, m, m, W - m * 2, H - m * 2 + (it.kind === 'big' ? 0 : 4), off ? { ...it, sub: off } : it, hot);
  if (off) { g.fillStyle = 'rgba(243,232,210,0.62)'; V.rr(g, m, m, W - m * 2, (H - m * 2) * 0.67, 4); g.fill(); } });
const bannerDraw = ([big, small]) => (g, W, H) => { V.paper(g, W, H, { r: 9, inset: 8 }); V.holly(g, H * 0.30 + 20, H * 0.64, H / 84, -0.5); V.holly(g, W - H * 0.30 - 20, H * 0.64, H / 84, 0.5); g.fillStyle = V.RED; V.gilded(g, big, W / 2, H * (small ? 0.42 : 0.53), W - H * 1.25, H * (small ? 0.42 : 0.56)); if (small) { g.fillStyle = '#6d4d3e'; V.fit(g, small, W / 2, H * 0.76, W - H * 1.05, H * 0.21, V.TEXT, 600); } };
// the real thing, if it's come (vrcards.js: fetchReal): what each needs, and how it's put together
const needs = (it) => (it.kind === 'person' ? ['print', 'bokeh'] : [it.id]), realArt = (it, w, h, hot, off) => (it.kind === 'person' ? V.snap(it, w, h, hot) : it.kind === 'photo' ? V.written(it, w, h, off) : V.real(it.id));
// (printed again on the same sheet: the real holly's come since)
const reprint = (t, w, h, draw) => { const g = t.image.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(V.PX / 1000, V.PX / 1000); V.solid(() => draw(g, w * 1000, h * 1000)); t.needsUpdate = true; };

// ---------------- one screen of cards ----------------
const BEHIND = -0.0165;      // (how far back the ribbon runs)
// built a card at a time (a generator), so it never holds a picture up
class Screen {
  constructor(id, host) { this.id = id; this.root = new THREE.Group(); this.root.visible = false; host.add(this.root); this.cards = []; this.things = []; this.t = 9; this.hot = -1; this.later = []; this.fades = []; this.fresh = []; this.job = this.make(); this.done = false; }
  // a picture for something: the real one if it's here, else the painted one, and the real one put down for later. K[slot] is where it's kept, K.face what shows it
  art(K, slot, need, real, painted) { const here = V.got(...need); K[slot] = here ? real() : painted(); if (slot === 'cool') this.fresh.push(K[slot]); if (!here) this.later.push({ K, slot, need, real }); return K[slot]; }
  // one that's come since: over it goes, at once if nobody can see it, or gently if they can. False if it's being pointed at
  next(hot, send) { for (const q of this.later) if (V.got(...q.need) && this.renew(q, hot, send)) return true; if (this.root.visible) this.fresh.length = 0; else if (this.fresh.length) { send(this.fresh.shift()); return true; } return false; }
  renew(q, hot, send) { const { K, slot } = q, seen = this.root.visible, old = K[slot], T = this.things[hot]; if (!K.face || (seen && T && T.card === K)) return false; const t = q.real(); if (slot === 'cool') send(t); K[slot] = t; this.later.splice(this.later.indexOf(q), 1); const i = this.fresh.indexOf(old); if (i >= 0) this.fresh.splice(i, 1); if (K.face.map === old) { if (seen) { K.face.change(t); this.fades.push([K.face, old]); return true; } K.face.map = t; } old.dispose(); return true; }
  work() { if (!this.done && this.job.next().done) this.done = true; return this.done; }
  finish() { while (!this.work()); }
  *make() {
    const D = SCREENS[this.id], items = D.items(), root = this.root, peg = [], rows = [], dark = [];
    const hang = (tex, w, h, a, y, r, torn, photo) => { const o = new THREE.Group(), c = V.cardMesh(tex, w, h, { shadow: 0, torn, photo }); root.add(o); o.add(c); place(o, a, y, r); dark.push([c, w, h]); return [o, c]; }; for (const f of V.FIRST) { f(); yield; }
    const bn = (w, h, y, pegged) => { const draw = bannerDraw(D.t), late = !V.hasBits(), n = 'banner_' + this.id, K = { cool: null }, tex = this.art(K, 'cool', [n], () => V.real(n), () => V.print(w, h, draw)), [o, c] = hang(tex, w, h, 0, y, R, true); K.face = c.card.material[0]; if (late && !tex.lit) V.when(() => { if (K.cool === tex) reprint(tex, w, h, draw); }); this.banner = { c, w, h }; if (pegged) { for (const k of [-0.4, 0.4]) peg.push([o, k * w, h / 2 - 0.004]); rows.push([y + h / 2, [[o, w, h]]]); } return c; };
    const row = function* (list, y, w, h, gap) { const n = list.length, st = (w + gap) / R, mine = []; for (let i = 0; i < n; i++) { const it = list[i], a = (i - (n - 1) / 2) * st, s = it.hero ? 1.16 : 1, W = w * s, H = h * s, sw = Math.sin(i * 2.3 + y * 5) * 0.022;
        const K = { cool: null, warm: null }, [o, c] = hang(this.art(K, 'cool', needs(it), () => realArt(it, W, H, false), () => cardArt(it, W, H, false)), W, H, a, y - 0.012 * Math.cos(a * 3) - H / 2 + 0.018, R, false, it.kind === 'person'); o.rotateZ(sw);
        c.position.y = -H / 2; o.translateY(H / 2); Object.assign(K, { o, c, w: W, h: H, it, pop: 0, face: c.card.material[0], seed: i * 1.7 + y }); const T = { o: c, w: W, h: H, it, card: K }; this.cards.push(K); this.things.push(T); mine.push([o, W, 0]); if (it.hero) V.when(() => { const s = V.sprig(0.30); s.position.set(0, H / 2 - 0.006, 0); c.add(s); });
        for (const k of W > 0.4 ? [-0.36, 0.36] : [0]) peg.push([o, k * W, -0.004]); yield;
        if (it.kind === 'person') { this.art(K, 'warm', needs(it), () => realArt(it, W, H, true), () => cardArt(it, W, H, true)); yield; } if (it.notNan) { this.art(K, 'no', needs(it), () => realArt(it, W, H, false, it.notNan), () => cardArt(it, W, H, false, it.notNan)); yield; } } rows.push([y, mine]); }.bind(this);
    if (items.length > 5) { bn(1.02, 0.20, 2.07); yield; yield* row(items.slice(0, 5), 1.90, 0.262, 0.355, 0.04); yield* row(items.slice(5), 1.46, 0.262, 0.355, 0.04); }
    else if (items[0].kind === 'big') { bn(1.12, 0.30, 1.95, true); yield; yield* row(items, 1.70, 0.36, 0.45, 0.10); }
    else { bn(1.06, 0.205, 2.05); yield; if (items.length === 2) yield* row(items, 1.87, 0.72, 0.66, 0.10); else yield* row(items, 1.86, 0.56, 0.55, 0.05); }
    // the ribbons, wall to wall, a centimetre behind every card (seen only between them and past them), and the pegs that nip card and ribbon together at the top edge
    const up = root.parent; up.updateWorldMatrix(true, true); const inv = root.matrixWorld.clone().invert(), at = (o, x, y, z) => o.localToWorld(new THREE.Vector3(x, y, z)).applyMatrix4(inv);
    const rope = new V.Rope(), m = new THREE.Matrix4(); let pn = 0; for (const [c, x, y] of peg) rope.peg(m.makeScale(1, 1, 1.5).setPosition(x, y + 0.006, -0.0012).premultiply(c.matrixWorld).premultiply(inv), ++pn);
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z), WX = 1.734, WZ = -0.62, wall = [], ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }; yield;
    for (const [i, [y, list]] of rows.entries()) {
      const wy = y + 0.13, P = [V3(-WX, wy, WZ)], flat = [], n = list.length, end = (s) => { const [o, w, h] = list[s < 0 ? 0 : n - 1]; return at(o, s * (w / 2 + 0.004), (h ? h / 2 : 0) - 0.019, BEHIND); }, A = end(-1), B = end(1), sag = (a, b, d, k) => a.clone().lerp(b, k).add(V3(0, -d * 4 * k * (1 - k), 0));
      for (const k of [0.25, 0.5, 0.75]) P.push(sag(P[0], A, 0.045, k)); list.forEach(([o, w, h], j) => { const Y = (h ? h / 2 : 0) - 0.019; flat.push([at(o, -w / 2, 0, 0), at(o, w / 2, 0, 0)]); for (const k of w > 0.6 ? [-1, -0.5, 0, 0.5, 1] : [-1, 0, 1]) P.push(at(o, k * (w / 2 + 0.004), Y, BEHIND)); if (j < n - 1) { const [o2, w2, h2] = list[j + 1]; P.push(at(o, w / 2 + 0.004, Y, BEHIND).lerp(at(o2, -w2 / 2 - 0.004, (h2 ? h2 / 2 : 0) - 0.019, BEHIND), 0.5).add(V3(0, -0.004, -0.001))); } });
      const E = V3(WX, wy, WZ); for (const k of [0.25, 0.5, 0.75]) P.push(sag(B, E, 0.045, k)); P.push(E);
      // (how far past the nearest card it is; and on each long bit to the wall, how far along: it turns right over and back once, not in the same place on both, and rolls about a little)
      const past = (p) => { let d = 1; for (const [a, b] of flat) d = Math.min(d, Math.max(a.x - p.x, p.x - b.x, 0)); return d; }, out = (p) => (p.x < A.x ? [-1, (A.x - p.x) / (A.x + WX)] : p.x > B.x ? [1, (p.x - B.x) / (WX - B.x)] : [0, 0]), sd = i * 1.9 + this.id.length;
      yield* rope.satin(P, 0.026, 210, () => V3(0, 1, 0), { seed: i + 1, roll: (p) => { const [s, k] = out(p), a = (s < 0) === (i % 2 === 0) ? 0.30 : 0.44, b = a + 0.24; return s ? s * (Math.PI * (ease((k - a) / 0.17) + ease((k - b) / 0.17)) + 0.30 * Math.sin(k * 7 + sd) * Math.sin(k * Math.PI)) : 0; },
        pinch: (p) => { const d = past(p), [, k] = out(p); return Math.max(d > 0 ? 0.75 * Math.exp(-d * 13) : 0.3, k > 0.93 ? (k - 0.93) / 0.07 : 0); }, dim: (p) => 0.40 + 0.60 * Math.min(1, past(p) * 26), wave: (p, k, s) => { const f = ease((past(p) - 0.01) / 0.12), x = p.x * 1.2 + p.z; return f * (0.0036 * Math.sin(x * 23 + sd + s * 0.5) + 0.0013 * Math.sin(x * 57 + sd * 2 - s * 0.8)); } });
      for (const s of [-1, 1]) { yield* rope.bow(new THREE.Matrix4().makeRotationY(-s * Math.PI / 2 + s * 0.25).setPosition(s * (WX - 0.002), wy, WZ), 1 + i * 2 + s); const e = 0.034, q = (x, yy, w, h) => wall.push([new THREE.Matrix4().makeRotationY(-s * Math.PI / 2).setPosition(s * 1.7485, wy + yy, WZ + x), w, h, e, 0, 0.19]); q(-0.004, -0.010, 0.150, 0.050); q(-0.004, -0.105, 0.062, 0.130); }
      yield;
    }
    // (a little of a peg's shadow on the card it's on)
    for (const [c, x, y] of peg) wall.push([new THREE.Matrix4().makeTranslation(x + 0.004, y - 0.014, 0.0058).premultiply(c.matrixWorld).premultiply(inv), 0.010, 0.030, 0.0085, 0]);
    root.add(rope.mesh(), V.shadows([...dark.map(([c, w, h]) => [new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld), w, h]), ...wall]));
    // back, underneath
    const by = items.length > 5 ? 0.98 : items[0].kind === 'big' ? 0 : 1.07; if (this.id === 'start') this.book = this.small(BOOK, 0.46, 0.132, 0, 1.06, { it: { id: 'book' } }); if (by) this.small({ name: 'Back', icon: 'back', color: '#8a5a1a' }, 0.34, 0.108, 0, by, { back: true });
  }
  // a small one, off the ribbons
  small(art, w, h, a, y, t) { const o = new THREE.Group(), n = t.back ? 'back' : art === BOOK ? 'book' : null, K = { cool: null }, draw = () => V.print(w, h, (g, W, H) => V.BOX.button(g, 0, 0, W, H, art, false)), c = V.cardMesh(n ? this.art(K, 'cool', [n], () => V.real(n), draw) : draw(), w, h); this.root.add(o); o.add(c); place(o, a, y, R - 0.06); const T = { o: c, w, h, card: Object.assign(K, { o, c, w, h, face: c.card.material[0], pop: 0, seed: 0, still: true }), ...t }; this.things.push(T); return T; }
  // (the test room's: looked at each time the screen comes up, as the code may only just have been typed in)
  tests(me) { const s = this.id === 'start', on = (s || (this.id === 'what' && me !== 'joan')) && !!window.xmasTest && window.xmasTest(); if (on && !this.test) this.test = s ? this.small({ name: 'Test room', sub: 'Try things out', icon: 'board', color: V.PLUM }, 0.46, 0.132, 0.19, 1.06, { it: { id: 'test' } }) : this.small({ name: 'Test room', icon: 'board', color: V.PLUM }, 0.40, 0.108, 0.34, 1.07, { it: { id: 'test' } }); if (this.test) { this.test.card.off = !on; this.test.card.o.visible = on; } if (this.book) place(this.book.card.o, on ? -0.19 : 0, 1.06, R - 0.06); }
  show(me) { this.finish(); this.tests(me); this.root.visible = true; this.t = 0; this.hot = -1; for (const K of this.cards) { const no = K.no && me === 'joan'; K.off = !!no; K.face.map = no ? K.no : K.cool; } for (const t of this.things) t.off = !!(t.card && t.card.off); }
  hide() { this.root.visible = false; }
  // (they swing on their pegs for a moment when they come out, and the one you're pointing at comes forward)
  update(dt, hot) {
    if (this.fades.length) this.fades = this.fades.filter(([m, old]) => { if (!m.on(dt)) return true; old.dispose(); return false; }); this.t += dt; const s = this.t < 2.2 ? Math.exp(-this.t * 2.6) : 0;
    this.things.forEach((t, i) => { const K = t.card, h = i === hot ? 1 : 0; K.pop += (h - K.pop) * Math.min(1, dt * 14); K.c.position.z = K.pop * 0.03; K.c.scale.setScalar(1 + K.pop * 0.04); if (!K.still) { const a = K.c.rotation.x = s ? Math.sin(this.t * 8.5 - K.seed * 0.5) * 0.16 * s : 0; K.c.position.y = -K.h / 2 * Math.cos(a); K.c.position.z -= K.h / 2 * Math.sin(a); }      // (from its top edge, where the peg has it: never through the ribbon)
      if (K.warm && !K.off) { const m = h ? K.warm : K.cool; if (K.face.map !== m) K.face.map = m; } });
  }
}

// ---------------- the lot ----------------
export class Menus {
  // A: { comfort, music(on?), put(): the person's stood in the hallway again (their height, where they are) }
  constructor(wait, A) {
    this.wait = wait; this.A = A; this.on = false; this.poses = {}; const root = this.root = new THREE.Group(); wait.group.add(root); this.pt = new Pointer(); wait.scene.add(this.pt.root);
    this.scr = {}; this.cur = null; this.o = {}; this.pick = {}; this.made = false; this.want = null; this.stillT = 0; this.hotWas = -1;
    art().then(() => { this.made = true; for (const id of ['start', 'who', 'house', 'what']) this.scr[id] = new Screen(id, root); this.gold = glow(0, false); root.add(this.gold); this.how = null; if (this.want) { const w = this.want; this.want = null; this.go(w); } });
  }
  open(id, o = {}) { this.o = o; this.pick = { ...o.pick }; this.on = true; this.trail = []; this.testing = false; this.wait.ready = false; this.go(id); }
  close() { this.on = false; this.want = null; this.leave(); this.pt.hide(); this.poses = {}; }
  leave() { if (this.cur && this.scr[this.cur]) this.scr[this.cur].hide(); if (this.how) this.how.root.visible = false; if (this.comf) this.comf.root.visible = false; if (this.book) this.book.root.visible = false; if (this.gold) this.gold.visible = false; this.cur = null; }
  go(id, back = false) {
    if (!this.made) { this.want = id; return; }      // (the lettering's still on its way: a moment)
    if (this.cur && !back) this.trail.push(this.cur); this.leave(); this.cur = id; if (id === 'start') this.testing = false; this.pt.was = null; this.t = 0;
    if (id === 'how') { this.how = this.how || new HowTo(this.root); this.how.start(); } else if (id === 'comfort') { if (!this.comf) { this.comf = comfortPanel({ comfort: this.A.comfort, music: this.A.music, height: () => this.A.put(true), done: () => this.back() }, 9000, true); this.comf.root.position.set(0, 1.5, -1.3); this.root.add(this.comf.root); } this.comf.root.visible = true; this.comf.marks(); }
    else if (id === 'book') { if (!this.book) { this.book = bookPanel({ done: () => this.back() }, 9000, true); this.book.root.position.set(0, 1.5, -1.3); this.root.add(this.book.root); } this.book.root.visible = true; this.book.marks(); }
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
  // the real cards as they come, and whatever's not been sent to the graphics chip yet: one of them, then a rest, so nothing's ever held up by it. (The one on show first)
  renew(dt, hot) {
    if (!this.made || (this.rest = (this.rest || 0) - dt) > 0) return; this.rest = 0.12; const send = (t) => { try { this.wait.r.initTexture(t); } catch (e) {} }, s = this.scr[this.cur];
    if (s && s.next(hot, send)) return; for (const id of ['start', 'who', 'house', 'what']) if (id !== this.cur && this.scr[id].next(-1, send)) return;
  }
  // the next screens, painted while there's nothing else to do: a card's worth each picture
  ahead() { if (!this.made) return; for (const id of ['start', 'who', 'house', 'what']) { const s = this.scr[id]; if (!s.done) { const t = performance.now(); while (!s.work() && performance.now() - t < 2); return; } } }
  // (nobody's doing anything with them: this lot of cards has been up a moment, and the light's been on the same one, or none, for half a second. For a job that can wait: main.js also())
  get settled() { return this.t > 0.6 && this.stillT > 0.5; }
  update(dt) {
    if (!this.on || !this.cur) { this.ahead(); this.renew(dt, -1); this.pt.hide(); this.poses = {}; return; } this.t += dt;
    const S = this.scr[this.cur], P = this.cur === 'comfort' ? this.comf : this.cur === 'book' ? this.book : null, H = this.cur === 'how' ? this.how : null, things = S ? S.things : P ? P.things : H.things, r = this.pt.update(things); this.poses = this.pt.poses; if (r.hot !== this.hotWas || r.pressed) { this.hotWas = r.hot; this.stillT = 0; } else this.stillT += dt; if (r.hot >= 0) V.shine(this.pt.at.x, this.pt.at.y);
    if (S) { S.update(dt, r.hot); const t = things[r.hot]; this.gold.visible = !!t; if (t) { const K = t.card; if (this.gold.parent !== K.c) K.c.add(this.gold); fitGlow(this.gold, K.w, K.h, -0.012, 0.045); } if (this.t > 1.2) this.ahead(); } this.renew(dt, S ? r.hot : -1);
    // (a card that's been pointed at for a moment, not just swept over: whoever wants to know is told, once. That's a second or so before it's pressed)
    if (S && this.o.lean) { const k = things[r.hot] && things[r.hot].it ? this.cur + ' ' + things[r.hot].it.id : ''; if (k !== this.leanOn) { this.leanOn = k; this.leanT = 0; } else if (k && this.leanT >= 0 && (this.leanT += dt) > 0.12) { this.leanT = -1; this.o.lean(...k.split(' ')); } }
    if (P) P.point(r.hot, dt); if (H && H.update(dt, r.hot)) { this.back(); return; }
    const t = r.pressed; if (!t || this.t < 0.25) return; if (S) { if (t.back) this.back(); else this.took(t.it); } else if (P) t.fn(); else if (H) { if (t.skip) this.back(); else H.next(); }
  }
}

// ---------------- how to play: five pictures, four seconds each, or as soon as you've had a go ----------------
class HowTo {
  constructor(root) {
    const G = this.root = new THREE.Group(); root.add(G); const w = 1.0, h = 0.74; this.w = w; this.h = h; this.map = V.print(w, h, (g, W, H) => howCard(g, W, H, 0), 1100);      // (one sheet, printed again for each: five of them, and their ticks, would be 40 MB on the graphics chip)
    this.c = V.cardMesh(this.map, w, h); this.c.position.set(0, 1.62, -1.40); this.c.lookAt(0, 1.62, 0); G.add(this.c); this.things = [];
    const btn = (name, icon, color, x, o) => { const bw = 0.40, bh = 0.115, n = 'how' + name.toLowerCase(), c = V.cardMesh(V.got(n) ? V.real(n) : V.print(bw, bh, (g, W, H) => V.BOX.button(g, 0, 0, W, H, { name, icon, color }, false)), bw, bh); c.position.set(x, 1.10, -1.36); c.lookAt(x * 0.4, EYE, 0); G.add(c); const gl = glow(0, false); fitGlow(gl, bw, bh, -0.012, 0.03); c.add(gl); this.things.push({ o: c, w: bw, h: bh, gl, n, face: c.card.material[0], ...o }); };
    btn('Back', 'back', '#8a5a1a', -0.23, { skip: true }); btn('Next', 'play', V.RED, 0.23, {});
  }
  start() { for (const { n, face } of this.things) if (!face.map.lit && V.got(n)) { const old = face.map; face.map = V.real(n); old.dispose(); }      // (the real ones, if they've come since)
    this.root.visible = true; this.i = -1; this.next(); }
  next() { if (++this.i >= HOWTO.length) return; this.t = 0; this.did = 0; this.set(0); }
  set(d) { const g = this.map.image.getContext('2d'); V.solid(() => howCard(g, this.w * 1000, this.h * 1000, this.i, { done: !!d })); this.map.needsUpdate = true; }
  update(dt, hot) { this.things.forEach((t, k) => { t.gl.visible = k === hot; }); if (this.i >= HOWTO.length) return true; this.t += dt; const S = HOWTO[this.i], L = controllerOf('left'), Rr = controllerOf('right'), none = { axes: [], buttons: [] };
    if (!this.did && this.t > 0.6 && S.did && S.did(L && L.data.gamepad || none, Rr && Rr.data.gamepad || none)) { this.did = this.t; this.set(1); for (const X of [L, Rr]) if (X) try { X.data.gamepad.hapticActuators[0].pulse(0.6, 60); } catch (e) {} }
    if (this.did ? this.t - this.did > 1.1 : this.t > 4.4) this.next(); return this.i >= HOWTO.length; }
}

// ---------------- while a house is got ready: the bulbs come on one by one, and the door opens ----------------
const COLS = ['#ff4a3a', '#ffc23a', '#3ad06a', '#3a9aff', '#ff6ad0'], N = 16;
export function bulbs(hall, group) {
  const G = new THREE.Group(); group.add(G); const v3 = (x, y, z) => new THREE.Vector3(x, y, z), wire = []; for (let i = 0; i <= 60; i++) { const u = i / 60 * 2 - 1; wire.push(v3(u * 1.72, 2.02 - 0.34 * (1 - u * u), -0.75 - 0.72 * Math.pow(1 - Math.abs(u) ** 2.2, 0.8))); }
  const cv = new THREE.CatmullRomCurve3(wire), at = Array.from({ length: N }, (_, i) => cv.getPointAt((i + 0.5) / N)), rope = new V.Rope(), m = new THREE.Matrix4(), c = new THREE.Color(), green = [0.010, 0.050, 0.022];
  // (two green wires twisted together, and a socket with a brass screw for every bulb)
  for (const s of [0, Math.PI]) { const P = []; for (let i = 0; i <= 160; i++) { const p = cv.getPoint(i / 160), a = i * 1.1 + s; P.push(p.add(v3(0, Math.sin(a) * 0.0024, Math.cos(a) * 0.0024))); } rope.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 190, 0.0022, 4), m.identity(), green, 0.8, 2.5); }
  { const cap = new THREE.LatheGeometry([[0.0001, 0.020], [0.0086, 0.020], [0.0104, 0.017], [0.0112, 0.004], [0.0118, -0.004], [0.0104, -0.005]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 14), brass = new THREE.LatheGeometry([[0.0088, -0.0005], [0.0096, -0.002], [0.0088, -0.0035], [0.0096, -0.005], [0.0088, -0.0065], [0.0096, -0.008], [0.0088, -0.010]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 14); for (const p of at) { rope.put(cap, m.makeTranslation(p.x, p.y - 0.010, p.z), green, 0.8, 2.5); rope.put(brass, m.makeTranslation(p.x, p.y - 0.012, p.z), [0.50, 0.30, 0.09], 1.6, 1.2); } }
  // (the glass: the old teardrop shape, ribbed a little by its own light. Each comes on by itself, over a moment: `glim`)
  const glass = new THREE.LatheGeometry([[0.0001, -0.0545], [0.0042, -0.0535], [0.0088, -0.0495], [0.0140, -0.0430], [0.0185, -0.0345], [0.0208, -0.0260], [0.0205, -0.0180], [0.0172, -0.0100], [0.0122, -0.0030], [0.0094, 0.0020]].map(([x, y]) => new THREE.Vector2(x, y)), 20), glim = new THREE.InstancedBufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage), lamps = new THREE.InstancedMesh(glass, V.glassMat(), N); glass.setAttribute('on', glim);
  at.forEach((p, i) => { lamps.setMatrixAt(i, m.makeScale(1.25, 1.25, 1.25).setPosition(p.x, p.y - 0.020, p.z)); lamps.setColorAt(i, c.set(COLS[i % 5])); }); lamps.frustumCulled = false;
  const f = fairy(at.map((p, i) => [p.x, p.y - 0.045, p.z - 0.03, COLS[i % 5]]), 0.006), hp = f.halo.geometry.attributes.position; f.halo.material.size = 0.34; f.halo.material.opacity = 0.85; f.halo.material.blending = THREE.NormalBlending; f.children[0].visible = false; const string = rope.mesh(); string.frustumCulled = false; G.add(string, lamps, f);
  // the light from the living room, more of it as the door opens
  const t = V.paint(0.2, 0.2, (g, W) => { g.clearRect(0, 0, W, W); const r = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,226,150,0.95)'); r.addColorStop(0.45, 'rgba(255,200,100,0.35)'); r.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); }, 640), warm = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const dz = hall.door.position.z - group.position.z, back = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), warm); back.position.set(0, 1.05, dz + 0.004); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.6), warm); fl.rotation.x = -Math.PI / 2; fl.position.set(0.05, 0.02, dz + 0.8); G.add(back, fl);
  const lamp = new THREE.PointLight(0xffc870, 0, 4, 1.8); lamp.position.set(-0.25, 1.2, dz + 0.35); group.add(lamp);      // (always there, dark or not: a light coming and going would mean every shader in the hall built again)
  // what's happening, and beside it how to play, a picture at a time
  const bw = 0.96, bh = 0.30, words = V.print(bw, bh, (g, W, H) => V.paper(g, W, H, { r: 12 })), board = V.cardMesh(words, bw, bh, { torn: true }); G.add(board); place(board, 0, 1.93); let said = null, inked = false;
  const print = (big) => { const cv = words.image, g = cv.getContext('2d'), k = V.PX / 1000; g.setTransform(k, 0, 0, k, 0, 0); const W = bw * 1000, H = bh * 1000; V.solid(() => { V.paper(g, W, H, { r: 12, inset: 8 }); g.fillStyle = V.RED; V.gilded(g, big, W / 2, H * 0.36, W - 100, H * 0.34); g.fillStyle = '#6d4d3e'; V.fit(g, 'The door opens when the lights are all on', W / 2, H * 0.72, W - 120, H * 0.19, V.TEXT, 600); }); words.needsUpdate = true; };
  let tips = null, tip = 0, tipT = 0, n = -1, door = 0, on = true, busy = 0; const tw = 0.62, th = 0.46;
  art().then(() => { inked = true; said = null; });
  const makeTips = () => { tips = HOWTO.map((_, i) => null); }, tipPic = (i) => tips[i] || (tips[i] = V.print(tw, th, (g, W, H) => howCard(g, W, H, i, { dots: false }), 1200)), sent = new Set();
  return {
    // (what it'll say, and how to play, painted and on the chip before they're wanted: a bit each time it's asked, and false when there's nothing left. They were all painted, and sent, in the very picture after your last card)
    ahead(big, send) { if (!inked) return false; if (big !== said) { said = big; print(big); sent.delete(words); return true; } if (!sent.has(words)) { sent.add(words); send(words); return true; }
      if (!tips) makeTips(); const i = tips.findIndex(t => !t || !sent.has(t)); if (i < 0) return false; if (!tips[i]) tipPic(i); else { sent.add(tips[i]); send(tips[i]); } return true; },
    show(y) { if (on === y) return; on = y; G.visible = y; if (!y) { lamp.intensity = 0; hall.setDoor(0); door = 0; n = -1; } else { tipT = 0; tip = Math.floor(Math.random() * HOWTO.length); if (this.tip) this.pic(); } },
    pic() { const T = tipPic(tip); this.tip.card.material[0].map = T; },
    update(dt, k, big) {
      if (big !== said) { said = big; print(big || ''); }
      if (inked && !this.tip) { if (!tips) makeTips(); this.tip = V.cardMesh(tipPic(tip), tw, th); G.add(this.tip); place(this.tip, 0.66, 1.42, 1.36); }
      if (this.tip && (tipT += dt) > 4.5) { tipT = 0; tip = (tip + 1) % HOWTO.length; this.pic(); }
      const q = Math.round(N * k); if (q !== n) { n = q; busy = 1; for (let i = 0; i < N; i++) hp.setY(i, i < q ? at[i].y - 0.045 : -50); hp.needsUpdate = true; }
      if (busy > 0) { busy -= dt; for (let i = 0; i < N; i++) { const w = i < n ? 1 : 0; glim.array[i] = busy > 0 ? glim.array[i] + (w - glim.array[i]) * Math.min(1, dt * 9) : w; } glim.needsUpdate = true; }
      door += (k - door) * Math.min(1, dt * 3); hall.setDoor(0.06 + 0.62 * door); warm.opacity = 0.18 + 0.72 * door; lamp.intensity = 0.4 + 2.6 * door;
    },
    dispose() { G.removeFromParent(); lamp.removeFromParent(); G.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const x of [o.material].flat()) if (x && !x.shared) x.dispose(); }); for (const x of [t, words, ...(tips || [])]) if (x) x.dispose(); },
  };
}
