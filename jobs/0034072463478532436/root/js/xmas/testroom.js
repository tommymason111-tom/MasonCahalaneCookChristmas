// THE TEST ROOM (the hallway's small card: vrmenu.js. Only on the test page, or where the developer code's been typed in: menu.js).
// It's the real house with the family in it and Nan's Hangry going, but her hunger and the clock stand still, nobody asks for anything by
// themselves and it never ends (feednan.js: wherever it says g.test). This is its TEST BOARD: a big card in front of you when you come in,
// and back again from Y. Point at a button and pull the trigger:
//   PEOPLE     everybody. Pick one, and up come the two things they ask you for a hand with (they ask right now; press it again to start it over),
//              and bringing them here, having them say something, and flinging them. "Back to everybody" goes back to the list
//   FOOD       any food or drink, into the hand you pressed with
//   NAN WANTS  what she's after, so its gold can be looked at: out in the house, or shut in a fridge with everything else
//   TRY        how often people ask, how fast you walk, and everything put back where it was
// It's made with the house and goes with it: nothing of it's kept (vrhouse.js: leave).
// HOW OFTEN PEOPLE ASK is one number: HANGRY_TUNING.dzOften in feednan.js. What's tried here (game.test.often) goes over it, in here only
import * as THREE from 'three';
import { FOODS } from '../config.js';
import * as V from './vrcards.js';
import { IMG, picture, nameOf, Panel } from './vrparts.js';
import { FAMILY } from './family.js';
import { PEOPLE, jobsOf, DOES, doesName, doTo } from './devpeople.js';
import { WANTS, NO_PIC, HANGRY_TUNING as T, nm, aName } from './feednan.js';
import { FEEL } from './vrcomfort.js';

const OFTEN = [['Nobody', 0], ['Less', 0.5], ['As now', 1], ['More', 2]];
const PAGES = [['people', 'People'], ['food', 'Food'], ['wants', 'Nan wants'], ['tries', 'Try']];
const W = 1000, H = 1040, X0 = 40, X1 = W - 40, Y0 = 292, SOFT = '#6d4d3e', cap = (s) => s[0].toUpperCase() + s.slice(1);
const foods = () => { const all = Object.keys(FOODS).filter(k => !FOODS[k].hidden && !FOODS[k].prop && k !== 'poop'), ours = (k) => (WANTS[k] ? 0 : FOODS[k].xmas ? 1 : 2); return all.map((k, i) => [k, ours(k), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]); };      // (Nan's favourites first, then the rest of the Christmas food. Not the can: foodSize (foods.js) can't measure it, and Nan's Hangry stops)

// ---- how the buttons look
const cream = (g, w, h) => { V.rr(g, 1.5, 1.5, w - 3, h - 3, 14); g.fillStyle = '#f3e6cd'; g.fill(); V.foil(g, () => V.rr(g, 3.5, 3.5, w - 7, h - 7, 12), w, h, 1.4); };
function paw(g, x, y, r) { g.fillStyle = '#fff6e2'; g.beginPath(); g.ellipse(x, y + r * 0.24, r * 0.38, r * 0.3, 0, 0, 7); g.fill(); for (const a of [-0.95, -0.33, 0.33, 0.95]) { g.beginPath(); g.ellipse(x + Math.sin(a) * r * 0.62, y + r * 0.14 - Math.cos(a) * r * 0.6, r * 0.15, r * 0.2, a * 0.6, 0, 7); g.fill(); } }
// (somebody: their picture and their name, and a word under it if there is one)
function person(g, w, h, id, what, you, bare) {
  if (!bare) cream(g, w, h); if (you) g.globalAlpha = 0.45; const r = h * 0.39, x = r + 14, y = h / 2; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = (FAMILY[id] || {}).color || '#8a5a1a'; g.fill(); g.clip(); if (IMG[id]) g.drawImage(IMG[id], x - r, y - r * 0.92, r * 2, r * 2); else paw(g, x, y, r); g.restore(); V.foil(g, () => { g.beginPath(); g.arc(x, y, r, 0, 7); }, w, h, 2);
  const tx = x + r + 18; g.fillStyle = V.RED; const sub = you ? "That's you" : what; V.fit(g, nameOf(id), tx, h * (sub ? 0.35 : 0.53), w - tx - (bare ? 16 : 60), h * (sub ? 0.42 : 0.5), V.TEXT, 600, 'left'); if (sub) { g.fillStyle = V.INK; V.fit(g, sub, tx, h * 0.72, w - tx - 16, h * 0.29, V.TEXT, 500, 'left'); } else if (!bare) V.icon(g, 'play', w - 34, h / 2, h * 0.2, V.RED); g.globalAlpha = 1;
}
// (its name over as many lines as it takes, as big as will go)
function words(g, s, x, y, w, h, z) { const L0 = s.split(' '); let L = [s]; for (; z > 12; z *= 0.95) { g.font = `600 ${z}px ${V.TEXT}`; L = ['']; for (const q of L0) { const t = L[L.length - 1], n = t ? t + ' ' + q : q; if (t && g.measureText(n).width > w) L.push(q); else L[L.length - 1] = n; } if (L.length * z * 1.05 <= h && L.every(l => g.measureText(l).width <= w)) break; } g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + 2 + (i - (L.length - 1) / 2) * z * 1.05)); }
function food(g, w, h, k) { cream(g, w, h); const I = NO_PIC.has(k) ? null : IMG['food_' + k], name = cap(nm(k)); g.fillStyle = V.INK; if (!I) { words(g, name, w / 2, h / 2, w - 24, h - 24, 40); return; } const s = h * 0.53, m = Math.min(s / I.height, s * 1.8 / I.width), iw = I.width * m, ih = I.height * m; g.drawImage(I, w / 2 - iw / 2, 10 + (s - ih) / 2, iw, ih); V.fit(g, name, w / 2, h * 0.79, w - 18, 34, V.TEXT, 600); }
// (something to do: a little picture, and what it is under it, or beside it if it's a thin one)
function deed(g, w, h, icon, name, off) { cream(g, w, h); if (off) g.globalAlpha = 0.35; const tall = h > 140; g.fillStyle = V.INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${tall ? h * 0.4 : h * 0.46}px serif`; g.fillText(icon, tall ? w / 2 : h * 0.52, tall ? h * 0.32 : h * 0.54); g.fillStyle = tall ? V.RED : V.INK; if (tall) words(g, name, w / 2, h * 0.75, w - 36, h * 0.44, 50); else words(g, name, h * 0.86 + (w - h * 0.86) / 2 - 6, h / 2, w - h * 0.86 - 14, h - 20, 40); g.globalAlpha = 1; }
function pickOne(g, w, h, name, sub, on) { V.rr(g, 1.5, 1.5, w - 3, h - 3, 14); g.fillStyle = on ? '#1f6a4a' : '#f3e6cd'; g.fill(); V.foil(g, () => V.rr(g, 3.5, 3.5, w - 7, h - 7, 12), w, h, on ? 2.6 : 1.4); g.fillStyle = on ? '#fff6e2' : V.INK; V.fit(g, name, w / 2, sub ? h * 0.38 : h * 0.53, w - 28, sub ? h * 0.38 : h * 0.42, V.TEXT, 600); if (sub) V.fit(g, sub, w / 2, h * 0.74, w - 22, h * 0.25, V.TEXT, 500); }

export class TestRoom extends Panel {
  // made with the house, a page at a time (ui: vrhouse.js)
  static async make(ui, game) {
    const w = ui.W, rest = ui.A.rest; await Promise.race([Promise.all(Object.keys(WANTS).filter(k => !NO_PIC.has(k)).map(k => new Promise(r => { if (picture('food_' + k, `./assets/food/${k}.webp`, r)) r(); }))), new Promise(r => setTimeout(r, 3000))]); if (ui.W !== w) return null;
    const B = new TestRoom(ui, game); for (const [p] of PAGES) { await rest(); if (ui.W !== w) { B.dispose(); return null; } B[p](); } await rest(); if (ui.W !== w) { B.dispose(); return null; } B.who(); B.go('people'); ui.wear(B); return B;
  }
  constructor(ui, game) {
    const tw = (X1 - X0 - (PAGES.length - 1) * 12) / PAGES.length; let B = null;
    super({ w: W / 1000, h: H / 1000, draw: (g) => { V.holly(g, 262, 80, 1.7, -0.4); V.holly(g, W - 262, 80, 1.7, 0.4); g.fillStyle = V.RED; V.fit(g, 'Test board', W / 2, 78, 400, 92, V.TITLE, 700); },
      buttons: [...PAGES.map(([k, name], i) => ({ x: X0 + i * (tw + 12), y: 136, w: tw, h: 92, it: { name }, isOn: () => !!B && (B.page === k || (k === 'people' && B.page === 'who')), fn: () => B.go(k) })), { x: X0, y: H - 140, w: X1 - X0, h: 100, it: { name: 'Put it away', icon: 'play', color: V.RED }, fn: () => ui.resume() }] });
    B = this; this.big = 1.35;      // (there's a lot more to read on it than on Y's card)
    this.ui = ui; this.g = game; this.bar = this.things; this.pages = {}; this.page = ''; this.mode = null; this.soon = 0; this.fridge = false; this.given = []; this.n = 0;
    // (whatever's picked up and carried off: where it was to begin with. And the doors, drawers and cupboards)
    this.homes = new Map(); this.doors = (game.room.doors || []).filter(d => d && d.open && d.close).map(d => [d, !!d.isOpen]); const L = game.loose; if (L) { const was = L.onTake; L.onTake = (e) => { if (!this.homes.has(e)) this.homes.set(e, { parent: e.mesh.parent, pos: e.mesh.position.clone(), quat: e.mesh.quaternion.clone() }); if (was) was(e); }; }
  }
  get M() { return window.XM && window.XM.game === this.g ? window.XM.mode : null; }
  // (what's said about this one, not still about the one before)
  tell(s, secs) { const u = this.ui; u.notes = []; u.note.t = Math.min(u.note.t, 0.01); u.say(s, secs); }
  // a page: its buttons, and a line along the top of it
  add(id, hint, buttons) { const t = V.paint(0.92, 0.05, (g, w, h) => { g.fillStyle = SOFT; V.fit(g, hint, w / 2, h / 2 + 1, w - 8, 34, V.TEXT, 500); }, this.px), m = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.05), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = this.order + 2; m.position.set(0, this.h / 2 - 0.262, 0.004); this.root.add(m); const L = buttons.map(b => Object.assign(this.button(b), { off: !!b.off, paint: b.paint })); this.root.traverse(o => { o.userData.live = true; o.matrixAutoUpdate = true; }); for (const o of [m, ...L.map(q => q.o)]) o.visible = false; this.pages[id] = { m, L }; return L; }
  go(id) { for (const k in this.pages) { const on = k === id; this.pages[k].m.visible = on; for (const t of this.pages[k].L) { t.o.visible = on && !t.none; t.pop = 0; t.o.scale.setScalar(1); } } this.page = id; this.things = [...this.bar, ...this.pages[id].L]; this.marks(); if (this.root.visible) this.point(-1, 0); this.ui.pt.was = null; }
  // ---------------- PEOPLE
  people() { const w = (X1 - X0 - 14) / 2, h = 107, me = this.g.me; this.add('people', "Pick somebody, and see what they'll do", PEOPLE.map((id, i) => ({ x: X0 + (i % 2) * (w + 14), y: Y0 + Math.floor(i / 2) * (h + 12), w, h, off: id === me, paint: (g, w, h) => person(g, w, h, id, '', id === me), fn: () => this.show(id) }))); }
  // whoever was picked: one page, painted again for each of them
  who() { this.id = PEOPLE.find(id => id !== this.g.me); const w2 = (X1 - X0 - 14) / 2, job = (i) => jobsOf(this.id)[i] || { icon: '', name: '' };
    const L = [{ x: X0, y: Y0, w: X1 - X0, h: 112, off: true, paint: (g, w, h) => person(g, w, h, this.id, 'What do you want them to do?', false, true), fn: () => {} }];
    for (const i of [0, 1, 2, 3]) L.push({ x: X0 + (i % 2) * (w2 + 14), y: Y0 + 124 + (i >> 1) * 94, w: w2, h: 82, paint: (g, w, h) => deed(g, w, h, job(i).icon, job(i).name), fn: () => { if (job(i).key) this.ask(job(i).key); } });
    DOES.forEach((D, i) => L.push({ x: X0 + (i % 2) * (w2 + 14), y: Y0 + 312 + (i >> 1) * 98, w: w2, h: 88, paint: (g, w, h) => deed(g, w, h, D.icon, doesName(D, this.id), !D.can(this.g, this.id)), fn: () => this.does(D) }));
    L.push({ x: X0, y: Y0 + 508, w: X1 - X0, h: 88, it: { name: 'Back to everybody', icon: 'back', color: '#2a3f7a' }, fn: () => this.go('people') }); this.add('who', 'It starts as soon as you press it', L); }
  show(id) { this.id = id; const L = this.pages.who.L; L.slice(0, 5 + DOES.length).forEach((t, i) => { t.none = i > 0 && i < 5 && !jobsOf(id)[i - 1]; this.again(t, (g, w, h) => t.paint(g, w, h)); }); DOES.forEach((D, i) => { L[5 + i].off = !D.can(this.g, id); }); this.go('who'); }
  // (one button's picture, drawn over)
  again(t, paint) { const m = t.no.material.map, c = m.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(this.px / 1000, this.px / 1000); paint(g, t.w * 1000, t.h * 1000); m.needsUpdate = true; }
  does(D) { const id = this.id; this.ui.resume(); this.empty(); if (!doTo(this.g, id, D.k)) this.tell('Not just now', 2.5); }
  ask(id) { const M = this.M; this.ui.resume(); this.empty(); if (!M || !M.ask(id)) this.tell('Not just yet. Try again in a moment', 3); }
  // ---------------- FOOD
  food() { const w = (X1 - X0 - 3 * 12) / 4, h = 112, all = this.all = foods(), P = Math.ceil(all.length / 16), L = [];
    for (let i = 0; i < 16; i++) L.push({ x: X0 + (i % 4) * (w + 12), y: Y0 + Math.floor(i / 4) * (h + 12), w, h, paint: (g, w, h) => food(g, w, h, all[i]), fn: () => this.give(this.all[this.n * 16 + i]) });
    const y = Y0 + 4 * (h + 12) + 4, bw = (X1 - X0 - 14) / 2; for (const [i, [name, icon, d]] of [['Back', 'back', -1], ['More', 'on', 1]].entries()) L.push({ x: X0 + i * (bw + 14), y, w: bw, h: 92, it: { name, icon, color: '#2a3f7a' }, fn: () => this.turn((this.n + d + P) % P) }); this.add('food', 'It goes in the hand you press with', L); }
  turn(n) { this.n = n; this.pages.food.L.slice(0, 16).forEach((t, i) => { const k = this.all[n * 16 + i]; t.none = !k; t.o.visible = !!k; if (k) this.again(t, (g, w, h) => food(g, w, h, k)); }); }
  give(k) {
    const p = this.g.player, side = this.ui.pt.side, busy = (h) => !!(h.held && h.held.stick && !this.given.some(G => G.it === h.held)), L = p.hands.filter(h => h.tracked), h = L.find(h => h.handedness === side && !busy(h)) || L.find(h => !busy(h)); this.ui.resume(); if (!h) { this.tell('Your hands are full', 2.5); return; }
    this.empty(h); if (h.heldPart || h.remoteGrab) p.releaseTommy(h); if (h.extra) p.release(h, true); if (h.held) p.release(h, true); const it = this.g.items.spawn(k, h.pos.clone(), new THREE.Vector3()); p.takeItem(h, it); it.stick = true; this.given.push({ h, it, let: false }); this.tell(`${cap(nm(k))}. Squeeze to hold it, and let go to throw`, 4);
  }
  // (it stays in your hand, though you're not squeezing, till you've squeezed: from then on it's like anything else you've picked up)
  empty(h) { for (const G of this.given) if (!h || G.h === h) { if (G.it.stick) { G.it.stick = false; if (G.h.held === G.it) this.g.player.release(G.h, true); } } this.given = h ? this.given.filter(G => G.h !== h) : []; }
  // ---------------- NAN WANTS
  wants() { const w = (X1 - X0 - 3 * 12) / 4, h = 112, L = Object.keys(WANTS).map((k, i) => ({ x: X0 + (i % 4) * (w + 12), y: Y0 + Math.floor(i / 4) * (h + 12), w, h, paint: (g, w, h) => food(g, w, h, k), fn: () => this.want(k) })), y = Y0 + 4 * (h + 12) + 4, bw = (X1 - X0 - 2 * 12) / 3;
    [['Out in the house', false], ['Shut in the fridge', 'near'], ['Drinks fridge', 'full']].forEach(([name, v], i) => L.push({ x: X0 + i * (bw + 12), y, w: bw, h: 92, isOn: () => this.fridge === v, paint: (g, w, h, on) => pickOne(g, w, h, name, '', on), fn: () => { this.fridge = v; this.marks(); } })); this.add('wants', "Press what Nan's after, then go and look for the gold", L); }
  want(k) { const M = this.M; this.ui.resume(); this.empty(); const q = M && M.nanWants(k, this.fridge); this.tell(q ? `Nan wants ${aName(k)}. ${cap(q.room.toLowerCase())}: ${q.text}` : 'Not just yet. Try again in a moment', 4.5); }
  // ---------------- TRY
  tries() { const C = this.ui.A.comfort, S = this.g.test, x0 = 262, n4 = (X1 - x0 - 3 * 12) / 4, F = Object.keys(FEEL), n3 = (X1 - x0 - (F.length - 1) * 12) / F.length, lab = (a, b) => (g, w, h) => { g.fillStyle = V.INK; V.fit(g, a, 6, h * 0.34, w - 10, 42, V.TEXT, 600, 'left'); V.fit(g, b, 6, h * 0.7, w - 10, 42, V.TEXT, 600, 'left'); };
    const L = [{ x: X0, y: Y0 + 6, w: x0 - X0 - 6, h: 150, off: true, paint: lab('How often', 'people ask'), fn: () => {} }, { x: X0, y: Y0 + 196, w: x0 - X0 - 6, h: 150, off: true, paint: lab('How fast', 'you walk'), fn: () => {} }];
    for (const [i, [name, k]] of OFTEN.entries()) L.push({ x: x0 + i * (n4 + 12), y: Y0 + 6, w: n4, h: 150, isOn: () => S.often === k * T.dzOften, paint: (g, w, h, on) => pickOne(g, w, h, name, k ? `${Math.round(T.dzEvery0 / (k * T.dzOften))} seconds` : 'on their own', on), fn: () => { S.often = k * T.dzOften; const M = this.M; if (M && k) M.dzNext = T.dzEvery0; this.marks(); } });
    for (const [i, k] of F.entries()) L.push({ x: x0 + i * (n3 + 12), y: Y0 + 196, w: n3, h: 150, isOn: () => C.feel === k, paint: (g, w, h, on) => pickOne(g, w, h, FEEL[k].name, '', on), fn: () => { C.setFeel(k); this.marks(); } });
    L.push({ x: X0, y: Y0 + 398, w: X1 - X0, h: 150, it: { name: 'Put everything back', sub: 'You, the family, the food and the doors', icon: 'again', color: '#1f6a4a' }, fn: () => this.back() }); this.add('tries', 'Then put the board away and try it', L); }
  // everything where it was: the game from the start (main.js), and whatever's been carried off or left open too. It's done in a blink
  back() { const u = this.ui, w = u.W; u.shut(); u.A.comfort.blink(() => { if (u.W !== w) return; this.empty(); w.replay(); this.tidy(); }); }
  tidy() {
    const L = this.g.loose; if (L) for (const [e, a] of this.homes) { if (e === L.held || e.heldBy) continue; L.flying.delete(e); e.vel = e.spin = e.snap = null; e.hit = null; (a.parent || this.g.scene).add(e.mesh); e.mesh.position.copy(a.pos); e.mesh.quaternion.copy(a.quat); e.mesh.updateMatrixWorld(true); L.onSettle && L.onSettle(e, 0); } this.homes.clear();
    for (const [d, was] of this.doors) if (!!d.isOpen !== was) was ? d.open() : d.close();
  }
  // each picture (vrhouse.js: update). It comes up by itself once you're stood there and the game's begun, and again whenever that's begun over
  tick(dt, w) {
    const M = this.M; if (M && M !== this.mode && M.started) { this.mode = M; this.soon = 0.7; this.given = []; }
    if (this.soon > 0 && !w.placing() && !this.ui.open && !w.isPaused() && (this.soon -= dt) <= 0) { w.setPaused(true); this.ui.show(this); }
    if (this.given.length && !w.isPaused()) this.given = this.given.filter(G => { if (G.it.dead || G.h.held !== G.it || !G.it.stick) { G.it.stick = false; return false; } if (!G.h.grabbing) G.let = true; else if (G.let) { G.it.stick = false; return false; } return true; });
  }
  dispose() { this.given = []; this.homes.clear(); this.doors = []; this.pages = {}; this.bar = []; this.mode = null; super.dispose(); }
}
