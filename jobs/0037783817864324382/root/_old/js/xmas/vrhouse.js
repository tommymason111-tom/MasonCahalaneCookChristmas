// THE HEADSET'S BITS INSIDE A HOUSE (the hallway's are vrmenu.js):
//   - Y on the left controller: a big card in front of you. Resume, next player, change game, comfort, take me back
//   - the end of a game: the family's board on an easel, with play again, next player and change game
//   - Nan's Hangry: how she's doing on a card over her head, fairy lights on the floor all the way to the food, and a sign
//   - what's just happened, on a card low in front of you for a moment
//   - on your left wrist, when you look at it: what to do now (wrist.js), or what you're playing and which button does what
//   - in the test room: its board (testroom.js), and a button for it on Y's card
// One set for as long as the page is open: whichever house you're in borrows it (join), so nothing's made again
import * as THREE from 'three';
import { Follow } from './follow.js';
import * as V from './vrcards.js';
import { box, merged, fairy } from './vrhall.js';
import { FAMILY } from './family.js';
import { art, IMG, picture, plain, nameOf, sheet, quiet, Panel, Pointer, comfortPanel } from './vrparts.js';
import { bookPanel } from './vrbook.js';
import { controllerOf, handsIdle } from '../player.js';
import { Wrist } from './wrist.js';

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _c = new THREE.Color(), _box = new THREE.Box3(), SOFT = '#6d4d3e', clamp = THREE.MathUtils.clamp;
// (how far off the cards are, when there's room: two metres, where they're easy on the eyes and you can see all of one without moving your head)
const AWAY = 2;
const again = (t, w, h, px, draw) => { const c = t.image, g = c.getContext('2d'), k = px / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(k, k); draw(g, w * 1000, h * 1000); t.needsUpdate = true; };
// Nan's face, drawn like the enamel ones on her hangry-o-meter (her own short fair crop, hoops and shell necklace): happy, peckish, hangry (never nasty)
function smiley(g, x, y, r, v) {
  const m = v < 0.33 ? 0 : v < 0.62 ? 1 : v < 0.86 ? 2 : 3, k = r / 58, INK = '#4a2610', ring = (cx, cy, q, fill, line, w) => { g.beginPath(); g.arc(cx, cy, q, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
  const shape = (d, fill, line, w) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(p); } };
  g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
  // the enamel button she's painted on, with a brass rim
  const b = g.createLinearGradient(0, -58, 0, 58); b.addColorStop(0, '#fff0b8'); b.addColorStop(0.35, '#e2b752'); b.addColorStop(0.7, '#8a5d18'); b.addColorStop(1, '#d9a945'); ring(0, 0, 57, b, '#5a3a0c', 1.5); const e = g.createRadialGradient(-14, -18, 4, 0, 0, 52); [['#eafbe6', '#58b45c'], ['#fdfbd6', '#c9cf3c'], ['#fff0d6', '#f39a2c'], ['#ffe2da', '#d8352c']][m].forEach((c, i) => e.addColorStop(i, c)); ring(0, 0, 50.5, e, '#5a3a0c', 1.6);
  g.beginPath(); g.arc(0, 0, 49, 0, 7); g.clip();
  // a puff of steam from each ear when she really needs it
  if (m === 3) for (const s of [-1, 1]) for (const [a, c, q] of [[40, -8, 5.5], [43, -19, 7.5], [37, -29, 5.5]]) ring(s * a, c, q, '#ffffff', '#b9bec4', 1.4);
  const sk = [['#ffe3c8', '#eab98f'], ['#ffdfc2', '#e8b288'], ['#ffcdab', '#e2946a'], ['#ffb393', '#d87252']][m], f = g.createRadialGradient(-9, -8, 4, 0, 4, 34); f.addColorStop(0, sk[0]); f.addColorStop(1, sk[1]);
  shape('M-10 26 V41 Q-34 42 -44 56 H44 Q34 42 10 41 V26 Z', sk[1], INK, 1.6); shape('M-21 44 Q-38 46 -48 58 H-16 Z M21 44 Q38 46 48 58 H16 Z', '#fdf6f0', '#b98a7a', 1.4); for (const [a, c] of [[-28, 49], [-22, 54], [28, 49], [23, 55]]) ring(a, c, 1.9, '#d8434a');
  for (let i = -3; i <= 3; i++) ring(i * 4.4, 47 - i * i * 0.75, 1.7, '#fffaf0', '#b9a58c', 0.7);
  for (const s of [-1, 1]) { ring(s * 28.5, 6, 5, sk[1], INK, 1.4); ring(s * 29.5, 14.5, 3.6, null, '#e9ecef', 1.8); }
  shape('M-28 -4 Q-30 22 -16 31 Q0 40 16 31 Q30 22 28 -4 Q24 -28 0 -28 Q-24 -28 -28 -4 Z', f, INK, 1.8);
  // the hair: a short crop, brushed over to one side
  const h = g.createLinearGradient(-20, -44, 16, 0); h.addColorStop(0, '#d9a864'); h.addColorStop(0.5, '#b17a3c'); h.addColorStop(1, '#7d4f22');
  shape('M-27 8 Q-36 -2 -34 -20 Q-31 -42 -4 -44 Q26 -46 33 -22 Q37 -4 28 8 Q28 -4 23 -14 Q10 -10 3 -21 Q-4 -9 -19 -13 Q-25 -4 -27 8 Z', h, '#5a3614', 1.8); g.globalAlpha = 0.75; for (const d of ['M-29 -8 Q-28 -28 -10 -39', 'M-22 -15 Q-17 -31 0 -40', 'M-8 -14 Q-1 -22 3 -38', 'M8 -17 Q14 -26 10 -39', 'M18 -15 Q24 -25 18 -35', 'M28 -4 Q31 -16 26 -28']) shape(d, null, '#f0cc8c', 1.8); g.globalAlpha = 1;
  for (const s of [-1, 1]) { ring(s * 17, 14, 6, `rgba(226,84,60,${[0.32, 0.24, 0.42, 0.66][m]})`); g.beginPath(); g.ellipse(s * 11, 2, 6.2, m > 1 ? 4.4 : 5.6, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); ring(s * 11 + 0.6, 2.4, 3.3, '#3a4a4e'); ring(s * 11 - 0.6, 1, 1.1, '#ffffff'); }
  g.strokeStyle = '#7d4f22'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); if (m > 1) { g.moveTo(s * 18, m === 3 ? -9 : -7); g.lineTo(s * 5, m === 3 ? -2.5 : -3.6); } else { g.moveTo(s * 18, -5.5); g.quadraticCurveTo(s * 11, m ? -8 : -10.5, s * 5, m ? -6 : -7.5); } g.stroke(); }
  shape('M-2.5 12 Q0 14 2.5 12', null, '#a8683f', 1.7); const L = '#c23a4e';
  if (m === 0) { shape('M-12 18 Q0 34 12 18 Q0 21 -12 18 Z', L, '#7a1c2a', 1.5); shape('M-9 19.5 Q0 22.4 9 19.5 L7 22.5 Q0 25 -7 22.5 Z', '#ffffff'); } else if (m === 1) shape('M-8 23.500 Q1 20 9 22', null, L, 3); else if (m === 2) shape('M-9.500 26 Q0 17 9.500 26', null, L, 3.2); else shape('M-10 28 Q0 12 10 28 Q0 23.500 -10 28 Z', '#6a1019', L, 2.2);
  g.restore();
}
// her hangry-o-meter: a glass tube bound in brass, a cap at each end, an engraved scale along it
function bar(g, x, y, w, h, k) {
  const t = h * 0.14, c = h * 0.36, brass = g.createLinearGradient(0, y, 0, y + h); for (const [p, q] of [[0, '#fff0b8'], [0.22, '#e2b752'], [0.55, '#a87420'], [0.8, '#6d4710'], [1, '#d9a945']]) brass.addColorStop(p, q);
  const X = x + c * 0.7, W = w - c * 1.4, ix = X + t, iy = y + h * 0.1 + t, iw = W - t * 2, ih = h * 0.8 - t * 2, zone = (a) => { const f = g.createLinearGradient(ix, 0, ix + iw, 0); for (const [p, q] of [[0, '47,154,85'], [0.36, '190,196,48'], [0.63, '240,150,40'], [0.9, '211,32,47']]) f.addColorStop(p, `rgba(${q},${a})`); return f; };
  V.rr(g, X, y + h * 0.1, W, h * 0.8, h * 0.4); g.fillStyle = brass; g.fill();
  g.save(); V.rr(g, ix, iy, iw, ih, ih / 2); g.fillStyle = '#efe2c2'; g.fill(); g.clip(); g.fillStyle = zone(0.42); g.fillRect(ix, iy, iw, ih);
  const L = Math.max(ih, iw * k); g.fillStyle = zone(1); V.rr(g, ix, iy, L, ih, ih / 2); g.fill(); const sh = g.createLinearGradient(0, iy, 0, iy + ih); sh.addColorStop(0, 'rgba(255,255,255,0.4)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = sh; V.rr(g, ix, iy, L, ih, ih / 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 40; i++) { const bx = ix + ((i * 0.618) % 1) * iw, by = iy + ih * (0.3 + ((i * 0.377) % 1) * 0.45); if (bx < ix + L - ih * 0.3) { g.beginPath(); g.arc(bx, by, ih * (0.02 + (i % 4) * 0.012), 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(38,18,4,0.8)'; for (let i = 1; i < 50; i++) { const big = i % 5 === 0; g.fillRect(ix + iw * i / 50 - ih * (big ? 0.03 : 0.016), iy + ih * (big ? 0.58 : 0.78), ih * (big ? 0.06 : 0.032), ih); }
  g.fillStyle = 'rgba(255,255,255,0.5)'; V.rr(g, ix + ih * 0.3, iy + ih * 0.1, iw - ih * 0.6, ih * 0.16, ih * 0.08); g.fill(); g.restore();
  g.fillStyle = brass; g.strokeStyle = 'rgba(70,42,6,0.85)'; g.lineWidth = Math.max(0.4, h * 0.02); for (const p of [0.35, 0.62, 0.86]) { g.fillRect(ix + iw * p - h * 0.03, iy, h * 0.06, ih); g.strokeRect(ix + iw * p - h * 0.03, iy, h * 0.06, ih); }
  for (const cx of [x, x + w - c]) { V.rr(g, cx, y, c, h, c * 0.3); g.fillStyle = brass; g.fill(); g.stroke(); g.fillStyle = 'rgba(60,34,4,0.35)'; for (let i = 1; i < 9; i++) g.fillRect(cx, y + h * i / 9, c, h * 0.025); g.beginPath(); g.arc(cx + c / 2, y + h / 2, c * 0.3, 0, 7); g.fillStyle = '#f7dd92'; g.fill(); g.stroke(); g.fillStyle = '#5a3a0c'; g.fillRect(cx + c * 0.26, y + h / 2 - h * 0.015, c * 0.48, h * 0.03); }
}
const FEELS = ['Nan is happy', 'Nan is peckish', 'Nan is hangry', 'Nan needs it now'], FACE = [0.1, 0.46, 0.72, 0.95];
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// words as big as will fit a box, over as many lines as it takes
function lines(g, s, x, y, w, h, z) { const W = s.split(' '); let L = []; for (; z > 12; z *= 0.94) { g.font = `600 ${z}px ${V.TEXT}`; L = ['']; for (const q of W) { const t = L[L.length - 1], n = t ? t + ' ' + q : q; if (t && g.measureText(n).width > w) L.push(q); else L[L.length - 1] = n; } if (L.length * z * 1.16 <= h && L.every(l => g.measureText(l).width <= w)) break; } g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + (i - (L.length - 1) / 2) * z * 1.16)); }

// ---- the family's best, kept on this headset: { 'hangry sandybay': [{ me, s, t }] }, one each
const BOARD = 'xm_vr_board';
export function best(key, me, s, t, low) { let B = {}; try { B = JSON.parse(localStorage.getItem(BOARD) || '{}') || {}; } catch (e) {} const L = Array.isArray(B[key]) ? B[key] : (B[key] = []), mine = L.find(r => r.me === me);
  if (s != null && (!mine || (low ? s < mine.s : s > mine.s))) { if (mine) Object.assign(mine, { s, t }); else L.push({ me, s, t }); L.sort((a, b) => (low ? a.s - b.s : b.s - a.s)); try { localStorage.setItem(BOARD, JSON.stringify(B)); } catch (e) {} } return L.map((r, i) => ({ ...r, n: i + 1 })); }

const btns = (list, x, y, w, h, gap) => list.map(([name, icon, color, fn], i) => ({ x, y: y + i * (h + gap), w, h, it: { name, icon, color }, fn }));
const _hm = new THREE.Matrix4();
// (ways.js cross(), for gap(): how far along the line from CR's first two, going its next two, this solid thing is. The numbers are left in a list for it and it leaves its answer there: handed over
//  and back, each was wrapped up and thrown away, four hundred solid things five times a picture. BX: the solid things themselves, six numbers each, b where this one starts)
const CR = new Float64Array(8); let BX = null;
function clear(b) { if (BX[b + 5] < CR[4] || BX[b + 4] > CR[5]) return; let a = 0, c = 1;
  for (let i = 0; i < 2; i++) { const p = CR[i], d = CR[2 + i], lo = BX[b + i * 2], hi = BX[b + i * 2 + 1]; if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) { a = 2; break; } continue; } let q = (lo - p) / d, w = (hi - p) / d; if (q > w) { const t = q; q = w; w = t; } if (q > a) a = q; if (w < c) c = w; if (a > c) { a = 2; break; } }
  const f = (a > 0 ? a : 2) * CR[6]; if (f < CR[7]) CR[7] = f; }
export class HouseUi {
  // A: { comfort, music(on?), resume(), next(), change(), back(), again(), height() }
  constructor(renderer, A) {
    this.r = renderer; this.A = A; this.root = new THREE.Group(); this.root.name = 'headset cards'; this.band = new Wrist(this); this.parts = [this.root, this.band.watch]; this.W = null; this.open = null; this.made = false; this.test = null; this.y = true; this.notes = []; this.hang = new Follow(); this.last = performance.now(); this.task = ''; this.H = null;
    this.here = art().then(() => this.make()).catch(e => console.warn('headset cards', e));
  }
  // Y's card. extra: one more button on it, under Resume
  paused(extra, slow = false) {
    const A = this.A, shut = () => this.shut(), L = [['Resume', 'play', V.RED, () => this.resume()], ['Next player', 'next', '#1f6a4a', () => { shut(); A.next(); }], ['Change game', 'cards', '#2a3f7a', () => { shut(); A.change(); }], ['Comfort', 'chair', '#7a2a5a', () => this.show(this.comf)], ['Surprises', 'book', '#176577', () => this.show(this.book)], ['Take me back', 'back', '#8a5a1a', () => { this.resume(); A.back(); }]]; if (extra) L.splice(1, 0, extra);
    return new Panel({ w: 0.78, h: (186 + L.length * 140) / 1000, slow, buttons: btns(L, 40, 164, 700, 126, 14), draw: (g, W) => { V.holly(g, 150, 88, 1.9, -0.4); V.holly(g, W - 150, 88, 1.9, 0.4); g.fillStyle = V.RED; V.fit(g, 'Paused', W / 2, 84, 380, 104, V.TITLE, 700); } });
  }
  // THE TEST ROOM'S BOARD (testroom.js): it goes with the house, so it's let go of when you leave (off)
  wear(B) { this.off(); this.test = B; this.usual = this.pause; this.pause = this.paused(['Test board', 'board', V.PLUM, () => this.show(B)]); this.root.add(B.root, this.pause.root); this.warm(); }
  // ONE MORE BUTTON, on a little card of its own under Y's, there only while on() says so (the tiny mince pie: extras/mincepie.js). It's made ahead
  strip(name, icon, color, fn, on) {
    const h = 0.166, Q = new Panel({ w: 0.78, h, buttons: btns([[name, icon, color, () => { this.resume(); fn(); }]], 40, 20, 700, 126, 14), draw: () => {} }), P = this.pause, y = -(P.h + h) / 2 - 0.012, B = Q.things[0]; Q.glow.removeFromParent();
    for (const o of [Q.card, B.o]) { o.position.y += y; o.visible = false; P.root.add(o); } this.more = { P, B, card: Q.card, on }; return Q.card; }
  strips(P) { const M = this.more; if (!M || P !== M.P) return; const on = !!M.on(), i = P.things.indexOf(M.B); M.card.visible = M.B.o.visible = on; if (on && i < 0) P.things.push(M.B); else if (!on && i >= 0) P.things.splice(i, 1); }
  off() { if (!this.test) return; this.test.dispose(); this.pause.dispose(); this.pause = this.usual; this.test = this.usual = null; }
  // (a bit at a time: it's done while somebody's choosing, or while a house is built round them)
  async make() {
    const R = this.root, A = this.A, shut = () => this.shut();
    this.pt = new Pointer(); R.add(this.pt.root);
    // ---- paused
    this.pause = this.paused(null, true); await this.pause.fill(A.rest);
    await A.rest();
    this.comf = comfortPanel({ comfort: A.comfort, music: A.music, height: () => { A.height(); this.again = 0.3; }, done: () => this.show(this.pause) }, 9000, false, true); await this.comf.fill(A.rest);
    await A.rest();
    this.book = bookPanel({ done: () => this.show(this.pause) });
    await A.rest();
    // ---- the end: a board on an easel
    this.res = { title: '', rows: [], line: '' };
    this.board = new Panel({ w: 0.84, h: 1.02, slow: true, buttons: btns([['Play again', 'again', V.RED, () => { shut(); A.again(); }], ['Next player', 'next', '#1f6a4a', () => { shut(); A.next(); }], ['Change game', 'cards', '#2a3f7a', () => { shut(); A.change(); }]], 40, 440, 760, 171.3, 16), draw: (g, W) => this.printBoard(g, W) }); await this.board.fill(A.rest);
    await A.rest();
    const E = this.easel = new THREE.Group(); E.rotation.order = 'YXZ'; E.visible = false; { const l = [], oak = 0xa97a48, h = 1.02, y0 = 1.40, top = y0 + h / 2 + 0.16; for (const q of [-1, 1]) { const x0 = q * 0.44, x1 = q * 0.12, len = Math.hypot(top, x0 - x1); box(l, 0.04, len, 0.028, (x0 + x1) / 2, top / 2, 0, oak, [0, 0, Math.atan2(x0 - x1, top)]); } box(l, 0.34, 0.05, 0.03, 0, top - 0.06, 0.004, oak); box(l, 0.90, 0.035, 0.085, 0, y0 - h / 2 - 0.018, 0.03, 0x986c3e); box(l, 0.035, top * 1.02, 0.028, 0, top / 2, -0.30, oak, [0.30, 0, 0]);
      const wood = merged(l, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 })); E.add(quiet(this.wood = wood)); this.board.root.position.set(0, y0, 0.03); E.add(this.board.root); E.rotation.x = -0.07; }
    R.add(this.pause.root, this.comf.root, this.book.root, E);
    await A.rest();
    // ---- a word about what's just happened (what to DO is on your wrist: wrist.js)
    this.note = { w: 0.5, h: 0.092, t: 0 }; this.note.tex = V.paint(this.note.w, this.note.h, () => {}, 1200); this.note.m = sheet(this.note.tex, this.note.w, this.note.h, { r: 0.02, order: 8990 }); this.note.m.visible = false; this.note.m.frustumCulled = false; R.add(this.note.m);
    // ---- your left wrist
    this.band.make(R);
    await A.rest();
    this.nan = new NanCards(R); await A.rest(); this.hop = new Hop(R); this.made = true;
    if (this.W) this.warm();
  }
  printBoard(g, W) { const Q = this.res; g.fillStyle = V.RED; V.fit(g, Q.title, W / 2, 88, W - 110, 104, V.TITLE, 700); let y = 162; const line = (s) => { g.fillStyle = 'rgba(120,80,40,0.10)'; V.rr(g, 40, y, W - 80, 80, 12); g.fill(); g.fillStyle = V.INK; V.fit(g, s, W / 2, y + 42, W - 130, 40, V.TEXT, 600); y += 88; };
    if (Q.line) line(Q.line);
    for (const r of Q.rows) { if (y > 400) break; g.fillStyle = r.me === Q.me ? 'rgba(255,190,60,0.45)' : 'rgba(120,80,40,0.10)'; V.rr(g, 40, y, W - 80, 80, 12); g.fill(); g.fillStyle = V.RED; V.fit(g, String(r.n), 78, y + 42, 50, 46, V.TEXT, 600); g.save(); g.beginPath(); g.arc(152, y + 40, 35, 0, 7); g.clip(); g.fillStyle = (FAMILY[r.me] || {}).color || '#a8325a'; g.fillRect(110, y, 90, 90); if (IMG[r.me]) g.drawImage(IMG[r.me], 114, y + 4, 76, 76); g.restore(); g.fillStyle = V.INK; V.fit(g, nameOf(r.me), 212, y + 42, 300, 46, V.TEXT, 600, 'left'); V.fit(g, r.t, W - 66, y + 42, 200, 46, V.TEXT, 600, 'right'); y += 88; }
    for (const s of Q.more || []) { if (y > 400) break; line(s); } }

  // ---------------- whose house it's in ----------------
  // world: { scene, camera, player, room, game, setPaused, isPaused, hopTo }
  join(world) { this.W = world; world.scene.add(this.root); this.hideAll(); this.band.clear(); if (this.made) this.warm(); }
  hideAll() { this.shut(); this.notes = []; if (!this.made) return; this.note.m.visible = false; this.note.t = 0; this.nan.hide(); this.hop.hide(); this.band.shut(); this.task = ''; this.band.hide('task'); }
  leave() { this.hideAll(); if (this.nw) this.nw.on = false; if (this.W) this.W.player.handsOff = false; this.later = 0; this.soon = false; this.off(); this.root.removeFromParent(); this.band.clear(); this.W = null; }
  // (built off to the side with the rest of the house, so the first press of Y is as quick as the last)
  warm() { this.root.updateMatrixWorld(true); }

  // ---------------- the cards ----------------
  // how far it's clear that way (dx, dz) before a wall, a cupboard or a shut door, up to `far`: for something `half` wide each side at `far`, all
  // of it seen from where you are, so nothing it's stood in front of cuts into it, and nothing's between you and it
  gap(eye, dx, dz, far, half = 0) {
    const S = this.solids(), K = this.W.player.scale || 1, lo = eye.y - 0.5 * K, hi = eye.y + 0.36 * K; let best = far;      // (K: how big you are. Tiny, everything floats that much nearer: extras/mincepie.js)
    const n = half ? 2 : 0, N = S.length * 6; if (this.flatOf !== S || this.flatAt !== this.doorT) { this.flatOf = S; this.flatAt = this.doorT; if (!this.flat || this.flat.length < N) this.flat = new Float64Array(N + 60); const F = this.flat; for (let i = 0, o = 0; i < S.length; i++) { const b = S[i]; F[o++] = b.x0; F[o++] = b.x1; F[o++] = b.z0; F[o++] = b.z1; F[o++] = b.y0; F[o++] = b.y1; } } BX = this.flat;
    for (let k = -n; k <= n; k++) { const o = n ? half * k / n : 0, X = dx * far - dz * o, Z = dz * far + dx * o;      // (to that much of its edge)
      CR[0] = eye.x; CR[1] = eye.z; CR[2] = X; CR[3] = Z; CR[4] = lo; CR[5] = hi; CR[6] = far; CR[7] = best; for (let i = 0; i < N; i += 6) clear(i); best = CR[7]; }
    return best < far ? Math.max(0.25 * K, best - 0.07 * K) : far;
  }
  // (everything that's solid: the walls and furniture, once for each house, and the doors, wherever they've been left)
  solids() {
    const R = this.W.room, now = performance.now(); let L = this.solid; if (this.solidAt !== R) { this.solidAt = R; L = this.solid = []; this.doorN = 0; this.doorT = 0;
      for (const b of R.blockers || []) if (!b.soft) L.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: b.y0 == null ? -9 : b.y0, y1: b.y1 == null ? 9 : b.y1 }); for (const c of R.colliders || []) L.push({ x0: c.min.x, x1: c.max.x, z0: c.min.z, z1: c.max.z, y0: c.min.y, y1: c.max.y }); this.fixed = L.length; }
    if (now > this.doorT) { this.doorT = now + 500; let n = this.fixed; for (const d of R.doors || []) { const o = d && (d.group || d.pivot); if (!o || !(d.box && d.box.isBox3) && !d.w) continue; if (d.box && d.box.isBox3) _box.copy(d.box); else { _box.min.set(0, 0, -0.03); _box.max.set(d.w, d.h || 2, 0.03); } if (_box.max.y - _box.min.y < 1.2) continue; o.updateWorldMatrix(true, false); _box.applyMatrix4(o.matrixWorld);
        const q = L[n] || (L[n] = {}); n++; q.x0 = _box.min.x; q.x1 = _box.max.x; q.z0 = _box.min.z; q.z1 = _box.max.z; q.y0 = _box.min.y; q.y1 = _box.max.y; } L.length = n; }
    return L; }
  // which way to put a card: the way you're looking if there's room, or else a little to one side. (More than `side` round costs a lot: it's to come up where you can see it.) { a: how far round, g: how far off }
  way(eye, far, half, list, side = 9) { const K = this.W.player.scale || 1, f = Math.atan2(_u.x, _u.z); let b = null; for (const a of list) { const g = this.gap(eye, Math.sin(f + a), Math.cos(f + a), far, half), s = (g - Math.max(0, 0.9 * K - g) * 1.5) / K - Math.abs(a) * 1.1 - Math.max(0, Math.abs(a) - side) * 3; if (!b || s > b.s + 0.05) b = { a, g, s, x: Math.sin(f + a), z: Math.cos(f + a) }; } return b; }
  floor(p) { const f = this.W.room.floorAt; return f ? f(p.x, p.z) || 0 : 0; }
  eye(out) { const c = this.W.camera; c.getWorldPosition(out); c.getWorldQuaternion(_q); _u.set(0, 0, -1).applyQuaternion(_q); if (Math.hypot(_u.x, _u.z) < 0.25) _u.set(0, _u.y > 0 ? -1 : 1, 0).applyQuaternion(_q); _u.y = 0; _u.normalize(); return out; }
  show(P) {
    if (!this.made || !this.W) return false; const from = this.open; if (from && from !== P) from.root.visible = false; this.open = P; this.doorT = 0; const K = this.pt.k = this.W.player.scale || 1; this.strips(P); P.root.visible = true; P.marks(); P.point(-1, 0); this.pt.was = null; this.t = 0;
    if (P === this.board) { const E = this.easel, e = this.eye(_v), w = this.way(e, AWAY + 0.35, 0.62, [-0.28, 0.28, 0, -0.55, 0.55, -0.8, 0.8], 0.6), room = w.g - 0.35, d = room > 0.75 ? Math.min(room, AWAY) : Math.max(0.4, w.g), x = e.x + w.x * d, z = e.z + w.z * d, k = room > 0.75 ? clamp(d / 1.6, 0.8, 1) : d / 1.8; E.visible = true; this.wood.visible = room > 0.75;
      E.position.set(x, room > 0.75 ? this.floor({ x, z }) : e.y - (0.1 + P.root.position.y) * k, z); E.rotation.y = Math.atan2(e.x - x, e.z - z); E.scale.setScalar(k); this.pt.reach = d; }      // (nose to a wall: there's no room to stand the easel, so it's only the board)
    else if (from && from !== P && from !== this.board) { P.root.position.copy(from.root.position); P.root.quaternion.copy(from.root.quaternion); P.root.scale.copy(from.root.scale).multiplyScalar((P.big || 1) / (from.big || 1)); }      // (one in place of the other)
    else { const e = this.eye(_v), w = this.way(e, AWAY * K, (P.w * (P.big || 1) / 2 + 0.06) * K, [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.85, -0.85, 1.05, -1.05], 0.42), d = Math.max(0.4 * K, w.g), k = d / AWAY; P.root.position.set(e.x + w.x * d, e.y - 0.12 * k, e.z + w.z * d); P.root.scale.setScalar(k * (P.big || 1)); P.root.up.set(0, 1, 0); P.root.lookAt(e.x, e.y, e.z); this.pt.reach = d; }      // (closer to, it's smaller, so it always looks the same size)
    this.root.updateMatrixWorld(true); return true;
  }
  shut() { if (this.open) this.open.root.visible = false; this.open = null; if (!this.made) return; this.easel.visible = false; this.pt.hide(); const p = this.W && this.W.player; if (p) { p.handPose = null; this.offT = 0.25; } }      // (the trigger that pressed the button doesn't pick anything up as well)
  pauseNow() { const w = this.W; if (!w || !this.made || this.open) return; if (!w.isPaused()) w.setPaused(true); this.show(this.pause); }
  resume() { const w = this.W; this.shut(); if (w && w.isPaused()) w.setPaused(false); this.A.resume && this.A.resume(); }
  // the end of a game. I: { key, title, me, s (the score), t (how it's written), low (low is best), line, more }
  results(I) { const w = this.W; if (!w || !this.made) return false; const L = best(I.key, I.me, I.s, I.t, I.low), n = I.line ? 2 : 3, i = L.findIndex(r => r.me === I.me), rows = i >= n ? [...L.slice(0, n - 1), L[i]] : L.slice(0, n);
    this.res = { title: I.title, me: I.me, line: I.line || '', rows, more: I.more || [] }; this.board.repaint(); this.later = 1.6; return true; }      // (a moment to see Nan's face first)

  // ---------------- the little things ----------------
  say(text, secs = 3) { const s = plain(text).replace(/\bJoan\b/g, 'Nan'); if (!s || !this.made) return; const n = this.notes; if (n.length && n[n.length - 1][0] === s) return; n.push([s, clamp(secs, 2, 6)]); while (n.length > 2) n.shift(); }
  hush(s) { const N = this.note; this.notes = this.notes.filter(n => n[0] !== s); if (N && N.s === s && N.t > 0.3) N.t = 0.3; }      // (not needed any more)
  // what you're doing now: on your wrist, "what · how many" (hud.js objective)
  doing(text) { if (!this.made) return; const s = plain(text).replace(/\bJoan\b/g, 'Nan').replace(/\s*·\s*/g, ' · '); if (s === this.task) return; this.task = s; if (!s) return this.band.hide('task'); const p = s.split(' · '), game = /^[A-Z !]+$/.test(p[0]) && p.length > 1 ? p.shift() : ''; let m, step = 0, of = 0; if ((m = / \((\d+) of (\d+)\)$/.exec(p[p.length - 1]))) { p[p.length - 1] = p[p.length - 1].slice(0, m.index); step = +m[1]; of = +m[2]; } this.band.show('task', { title: game ? game[0] + game.slice(1).toLowerCase() : 'What to do', line: p[0], small: p.slice(1).join(' · '), step, of, keep: true }); }
  tick(dt) {
    const N = this.note; if (N.t > 0) { if (this.pop && this.pop.up) N.t = Math.min(N.t, 0.3); N.t -= dt; const k = clamp(Math.min(N.t / 0.3, (N.all - N.t) / 0.2), 0, 1); N.m.material.opacity = k; if (N.t <= 0) N.m.visible = false; }
    if (N.t <= 0 && this.notes.length && !this.open && !(this.pop && this.pop.up)) { const [s, secs] = this.notes.shift(); N.s = s; N.t = N.all = secs; again(N.tex, N.w, N.h, 1200, (g, W, H) => { V.paper(g, W, H, { r: 17, inset: 4 }); g.fillStyle = V.INK; lines(g, s, W / 2, H * 0.52, W - 44, H - 17, 35); }); N.m.visible = true; N.m.material.opacity = 0; if (!(this.pop && this.pop.here)) this.hang.fresh(); }
  }
  // the last thing before the picture, when you and the car have moved: what floats goes with you (follow.js)
  late() {
    const w = this.W; if (!this.made || !w || !w.player) return; const t = performance.now(), dt = Math.min(0.1, (t - (this.lateT || t)) / 1000), p = w.player, N = this.note; this.lateT = t;
    const X = this.pop, xs = !!X && X.here; if (xs && !this.xs && !N.m.visible) this.hang.fresh(); this.xs = xs;      // (pop: a surprise's card, extras/popup.js. It goes where these do)
    if (N.m.visible || xs) { const K = p.scale || 1; let d = 1.6 * K; if (!p.drive) { const e = this.eye(_v); d = this.gap(e, _u.x, _u.z, 1.6 * K, 0.33 * K); } N.m.scale.setScalar(this.hang.step(N.m, w.camera, p.rig, dt, d, -0.42) / 1.6); } if (X) X.at(N.m, N.m.scale.x * 0.8, !!this.open);      // (low down, and no bigger than it need be: it's never over what you're doing)
    this.band.late(dt);
    // (a card that's up while things are still going on, the car still rolling: it's carried along as well)
    const P = this.open; if (!P || P === this.board || w.isPaused()) { this.heldP = null; return; } p.rig.updateMatrixWorld(true); if (this.heldP !== P) { this.heldP = P; P.root.updateMatrix(); this.heldM = (this.heldM || new THREE.Matrix4()).copy(p.rig.matrixWorld).invert().multiply(P.root.matrix); return; }
    _hm.multiplyMatrices(p.rig.matrixWorld, this.heldM).decompose(P.root.position, P.root.quaternion, P.root.scale);
  }
  // ---- your wrist, when nobody's told it anything (wrist.js): what you're playing, and the buttons. mine: { key, top(g, W), keys }: the dream's own few lines at the top of it, and its buttons
  usualKey() { const D = this.W.player && this.W.player.drive, car = D && D.now, H = car ? null : this.H, M = this.mine; return (M ? M.key : '') + (car ? `car ${car.id} ${D.wheel.manual}` : `${this.task}|${H ? H.st + ' ' + Math.round(H.v * 40) + H.what + H.where : ''}`); }
  usual(g, W, Hh) {
    const D = this.W.player && this.W.player.drive, car = D && D.now, H = car ? null : this.H, M = this.mine; V.paper(g, W, Hh, { r: 6, inset: 3 }); let y = 9; if (M) y = M.top(g, W); else if (car) { g.fillStyle = V.RED; V.fit(g, plain(car.C.own).replace(/^(\w)(.*?)'S CAR$/, (m, a, b) => a + b.toLowerCase() + "'s car"), W / 2, 16, W - 20, 14, V.TITLE, 700); y = 28; } else if (H) { smiley(g, 16, 18, 8.5, FACE[H.st]); g.fillStyle = V.INK; V.fit(g, FEELS[H.st], 29, 13.5, W - 38, 9, V.TEXT, 600, 'left'); bar(g, 29, 19, W - 39, 6.4, H.v); g.fillStyle = V.RED; V.fit(g, H.what, W / 2, 36, W - 16, 12, V.TITLE, 700); g.fillStyle = SOFT; V.fit(g, H.where, W / 2, 46.5, W - 16, 7.4, V.TEXT, 600); y = 54; } else { g.fillStyle = V.RED; V.fit(g, 'Merry Christmas', W / 2, 17, W - 20, 15, V.TITLE, 700); y = 30; }
    g.strokeStyle = 'rgba(120,80,40,0.28)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(8, y); g.lineTo(W - 8, y); g.stroke(); const keys = M && M.keys ? M.keys : car ? D.wheel.keys : [['Left stick', 'walk'], ['Right stick', 'turn'], ['Side button', 'pick up'], ['A', 'jump'], ['B', 'your own trick'], ['X', 'sit, or drive'], ['Y', 'menu']], gap = (Hh - y - 6) / keys.length; keys.forEach(([a, b], i) => { const q = y + gap * (i + 0.5) + 1; g.fillStyle = SOFT; V.fit(g, a, 10, q, W * 0.55, Math.min(8.6, gap * 0.72), V.TEXT, 500, 'left'); g.fillStyle = V.INK; V.fit(g, b, W - 10, q, W * 0.4, Math.min(8.6, gap * 0.72), V.TEXT, 600, 'right'); }); }
  // (and on the watch itself: Nan's face, while she's hangry)
  tiny() { return this.H && !this.mine ? 'nan' + this.H.st : ''; }
  face(g, w, h) { if (!this.H || this.mine) return false; smiley(g, w / 2, h / 2, w * 0.42, FACE[this.H.st]); return true; }

  // ---------------- each picture, before the house's own ----------------
  update() {
    const t = performance.now(), dt = Math.min(0.1, (t - this.last) / 1000); this.last = t; const w = this.W; if (!this.made || !w) return; const p = w.player;
    // Y: the menu, and away again
    const L = controllerOf('left'), gp = L && !L.data.hand && L.data.gamepad, y = !!(gp && gp.buttons[5] && gp.buttons[5].pressed); if (y && !this.y && !(this.open && this.open.stay)) { if (this.open && this.open !== this.board) this.resume(); else if (!this.open && !(w.special && w.special())) this.pauseNow(); } this.y = y;      // (stay: one with only its own button to get rid of it. The dream)
    if (this.open && this.open.onB) { const R = controllerOf('right'), rp = R && !R.data.hand && R.data.gamepad, b = !!(rp && rp.buttons[5] && rp.buttons[5].pressed); if (b && !this.b) this.open.onB(); this.b = b; }      // (a card B puts away as well: the dream's)
    if (this.soon && !w.placing()) { this.soon = false; if (!this.open && !(this.later > 0)) this.pauseNow(); }      // (the headset's just gone back on)
    if (this.again > 0 && (this.again -= dt) <= 0 && this.open) { const P = this.open; this.open = null; this.show(P); }      // (they're a different height now: the card comes with them)
    if (this.later > 0 && (this.later -= dt) <= 0 && !this.open) this.show(this.board);
    if (this.offT > 0 && (this.offT -= dt) <= 0 && !this.open) p.handsOff = false;
    const P = this.open; if (P) { this.t += dt; const r = this.pt.update(P.things); P.point(r.hot, dt); p.handsOff = true; p.handPose = this.pt.poses; if (w.isPaused()) handsIdle(this.pt.poses); if (r.pressed && this.t > 0.2) r.pressed.fn(); }
    this.tick(dt); if (this.test) this.test.tick(dt, w);
    const C = this.A.comfort; if (C.hop && !P && !p.drive && !w.isPaused()) this.hop.update(this, dt); else this.hop.hide(); p.noWalk = !!C.hop;
    if (w.isPaused()) return; if (!this.fed) { this.H = null; this.nan.hide(); if (this.nw && this.nw.on) { this.nw.on = false; this.band.hide('nan'); } } this.fed = false;
  }
  // Nan's Hangry, each picture it's going on (feednan.js)
  hangry(dt, D) {
    if (!this.made) return; this.fed = true; const H = this.H = this.nan.update(dt, D, this), line = D.todo || H.what, small = D.how || H.where, img = D.pic ? picture(D.pic, D.url, () => {}) : null, N = this.nw || (this.nw = {}), B = this.band;
    // (what she's after, and where, on your wrist. A new thing to do buzzes)
    if (!N.on || N.line !== line || N.small !== small || N.img !== img || N.st !== H.st) { N.on = true; N.line = line; N.small = small; N.img = img; N.st = H.st; B.show('nan', { title: FEELS[H.st], line, small, pic: img, face: 'nan' + H.st, hue: true, keep: true }); } B.how('nan', H.v); }
}

// ---------------- NAN'S HANGRY: the card over her head, the fairy lights, the sign ----------------
const NL = 46, WIRE = NL + 60;      // (how many are lit at once: 14 m of them; the wire has more points, to go over the edge of each stair)
class NanCards {
  constructor(R) {
    const G = this.root = new THREE.Group(); R.add(G); const w = 0.80, h = 0.27; this.t = 0;
    this.faces = FEELS.map((s, i) => { const m = sheet(V.paint(w, h, (g, W, H) => { V.paper(g, W, H, { r: 26 }); smiley(g, 98, H / 2, 70, FACE[i]); g.fillStyle = V.INK; V.fit(g, s, 192, 84, W - 220, 78, V.TEXT, 600, 'left'); }, 900), w, h, { r: 0.02, order: 13, over: false }); return m; });
    this.bw = w - 0.232; this.bh = 0.072; this.bar = sheet(this.btex = V.paint(this.bw, this.bh, (g, W, H) => bar(g, 1, 1, W - 2, H - 2, 0.02), 900), this.bw, this.bh, { r: 0.003, order: 14, over: false }); this.bar.position.set((192 + (w * 1000 - 232) / 2) / 1000 - w / 2, h / 2 - (142 + 36) / 1000, 0.004); this.meter = new THREE.Group(); this.meter.add(...this.faces, this.bar); G.add(this.meter); this.v = -1;
    // the sign
    this.sw = 0.46; this.sh = 0.40; this.stex = V.paint(this.sw, this.sh, () => {}, 1000); this.sign = new THREE.Group(); this.sm = sheet(this.stex, this.sw, this.sh, { order: 12, over: false }); this.sign.add(this.sm); G.add(this.sign); this.skey = ''; this.pop = 0; this.sat = new THREE.Vector3(1e6, 0, 0);
    // the lights along the floor, the glow under each, and their wire
    const at = Array.from({ length: NL }, (_, i) => [0, -50, 0, ['#ffd27a', '#ff6a5a', '#7ae08a', '#ffd27a', '#7ab8ff'][i % 5]]); this.lights = fairy(at, 0.022); [this.bulbs, this.halo] = this.lights.children; this.col = this.halo.geometry.attributes.color.array.slice(); this.halo.material.fog = this.bulbs.material.fog = false;
    const pool = V.paint(0.1, 0.1, (g, W) => { g.clearRect(0, 0, W, W); const r = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,190,80,0.75)'); r.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); }, 640);
    this.pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.36, 0.36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, toneMapped: false, fog: false }), NL); this.pools.renderOrder = 3;
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WIRE * 6), 3).setUsage(THREE.DynamicDrawUsage)); { const I = []; for (let i = 0; i < WIRE - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } wg.setIndex(I); } this.wire = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: 0x16402a, side: THREE.DoubleSide, fog: false }));
    for (const o of [this.bulbs, this.halo, this.pools, this.wire]) { o.frustumCulled = false; } this.trail = new THREE.Group(); this.trail.add(this.lights, this.pools, this.wire); G.add(this.trail); G.traverse(quiet); this.n = 0; this.R = null; this.rs = 0; G.visible = false;
  }
  hide() { this.root.visible = false; this.R = null; this.pop = 0; }
  // D: { v, stage, nan, way (the GPS: its route, and how far along it you are: feednan.js, ways.js), door ({ x, z }: where it goes into the next room), goal, near, name, line, pic, url, beside, where }
  update(dt, D, ui) {
    this.root.visible = true; this.t += dt; const e = ui.eye(_v), ex = e.x, ey = e.y, ez = e.z;
    // over her head: how she's doing
    const j = D.nan, M = this.meter; M.visible = !!j; if (j) { const h = j.headPos(_w), up = j.bubble && j.bubble.visible ? 0.84 : 0.40; this.up = this.up == null ? up : this.up + (up - this.up) * Math.min(1, dt * 7); const d = Math.hypot(h.x - ex, h.z - ez), k = clamp(d / 3, 0.42, 1.55); M.position.set(h.x, h.y + this.up + (k - 1) * 0.10, h.z); M.scale.setScalar(k * (D.stage >= 2 ? 1 + 0.025 * Math.sin(this.t * 7) : 1)); M.up.set(0, 1, 0); M.lookAt(ex, ey, ez); this.faces.forEach((f, i) => { f.visible = i === D.stage; });
      const v = Math.round(D.v * 100); if (v !== this.v) { this.v = v; again(this.btex, this.bw, this.bh, 900, (g, W, H) => bar(g, 1, 1, W - 2, H - 2, clamp(v / 100, 0.02, 1))); } }
    // the lights: counted back from where they go, so each stays put as you walk (the ones you've passed go out)
    const G = D.way, R = D.goal && G && G.route, has = !!R; this.trail.visible = has; if (has && (R !== this.R || Math.abs(G.s - this.rs) > 0.1)) { this.R = R; this.rs = G.s; this.lay(R, G.s, G.ways); }
    if (has) { const c = this.halo.geometry.attributes.color, A = c.array, run = this.t * 5; for (let i = 0; i < this.n; i++) { const q = (i + run) % 9, k = 0.62 + 0.5 * Math.max(0, 1 - q / 2.2); A[i * 3] = this.col[i * 3] * k; A[i * 3 + 1] = this.col[i * 3 + 1] * k; A[i * 3 + 2] = this.col[i * 3 + 2] * k; } c.needsUpdate = true; }
    // the sign: at the next door on the way, over the thing itself once it's in the same room, or beside whoever's stopped you
    const S = this.sign, on = !!D.name && !!(D.goal || D.beside); if (on) {
      if (D.beside) { const rx = ez - D.beside.z, rz = D.beside.x - ex, l = Math.hypot(rx, rz) || 1, o = 0.5 + clamp(l - 1.3, 0, 2) * 0.12; _w.set(D.beside.x + rx / l * o, D.beside.y + 0.06, D.beside.z + rz / l * o); } else if (D.door) _w.set(D.door.x, ui.floor(D.door) + 1.52, D.door.z); else { _w.set(D.goal.x, Math.max(D.goal.y + (D.lift || 0.46), ui.floor(D.goal) + 1.02), D.goal.z);
        // (under a wall cupboard or a shelf: it hangs out in front of it, toward you, so it's never half in a cupboard)
        const rx = ex - _w.x, rz = ez - _w.z, l = Math.hypot(rx, rz) || 1; if ((this.outT = (this.outT || 0) - dt) <= 0) { this.outT = 0.2; const S = ui.solids(), q = clamp(l / 2.6, 0.55, 1), hw = 0.24 * q, hh = 0.21 * q, clear = (o) => { const x = _w.x + rx / l * o, z = _w.z + rz / l * o, y = _w.y + 0.06; for (const b of S) if (x > b.x0 - hw && x < b.x1 + hw && z > b.z0 - hw && z < b.z1 + hw && y > b.y0 - hh && y < b.y1 + hh && b.y0 > D.goal.y) return false; return true; }; this.out = 0; for (const o of [0, 0.18, 0.32, 0.46, 0.6]) { if (o > l - 0.5) break; this.out = o; if (clear(o)) break; } }
        _w.x += rx / l * this.out; _w.z += rz / l * this.out; }
      const jump = this.sat.distanceTo(_w) > 0.6; if (jump && this.pop > 0.02) this.pop = Math.max(0, this.pop - dt * 7); else { if (jump) this.sat.copy(_w); else this.sat.lerp(_w, Math.min(1, dt * 6)); this.pop = Math.min(1, this.pop + dt * 4); }
      const img = D.pic ? picture(D.pic, D.url, () => { this.skey = ''; }) : null, key = `${D.name}|${D.line}|${img ? 1 : 0}`; if (key !== this.skey && (!jump || this.pop < 0.03)) { this.skey = key; again(this.stex, this.sw, this.sh, 1000, (g, W, H) => { V.paper(g, W, H, { r: 10 }); if (img) { const k = Math.min(230 / img.width, 200 / img.height); g.drawImage(img, W / 2 - img.width * k / 2, 122 - img.height * k / 2, img.width * k, img.height * k); } else if (D.emoji) { g.font = '150px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(D.emoji, W / 2, 126); } g.fillStyle = V.RED; V.fit(g, D.name, W / 2, 262, W - 44, 66, V.TITLE, 700); g.fillStyle = SOFT; V.fit(g, D.line, W / 2, 338, W - 50, 44, V.TEXT, 600); }); }
      const d = Math.hypot(this.sat.x - ex, this.sat.z - ez), k = (D.beside ? clamp(d / 1.65, 0.78, 1.7) * 0.74 : clamp(d / 2.6, 0.55, 1.5)) * (D.door ? clamp((d - 0.55) / 0.75, 0, 1) : 1) * (this.pop * this.pop * (3 - 2 * this.pop)); S.visible = k > 0.02 && d > 0.45; S.position.copy(this.sat); S.position.y += Math.sin(this.t * 2) * 0.012 + (D.beside || D.door ? 0 : Math.max(0, k - 1) * 0.2 + 0.06);      // (bigger further off, but it grows upwards: what's under it is never covered)
      S.scale.setScalar(Math.max(0.001, k)); S.up.set(0, 1, 0); S.lookAt(ex, ey, ez);
    } else { S.visible = false; this.pop = 0; }
    return { v: D.v, st: D.stage, what: D.title || D.name || '', where: D.where || D.line || '' };
  }
  lay(R, at, ways) {
    const B = ways.lights(R); let all = B.length; while (all > 0 && B[all - 1].s < at + 0.5) all--;
    const first = Math.max(0, all - NL), n = this.n = all - first, P = this.halo.geometry.attributes.position, wp = this.wire.geometry.attributes.position, L = [];
    for (let i = 0; i < NL; i++) { if (i >= n) { this.bulbs.setMatrixAt(i, _m.makeTranslation(0, -60, 0)); this.pools.setMatrixAt(i, _m); P.setXYZ(i, 0, -60, 0); continue; } const k = first + i, q = B[k], w = q.step ? 0.72 : 1;      // (its pool of light's smaller on a stair: it stays on the tread)
      this.bulbs.setMatrixAt(i, _m.makeTranslation(q.x, q.y + 0.022, q.z)); this.pools.setMatrixAt(i, _m.makeScale(w, 1, w).setPosition(q.x, q.y + 0.009 + (k % 3) * 0.0012, q.z)); P.setXYZ(i, q.x, q.y + 0.03, q.z); if (i < n - 1) ways.wire(R, q, B[k + 1], L); else L.push([q.x, q.y, q.z]); }
    const c = Math.min(L.length, WIRE); for (let i = 0; i < c; i++) { const q = L[i], a = L[Math.max(0, i - 1)], b = L[Math.min(c - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, ox = -dz / l * 0.0045, oz = dx / l * 0.0045; wp.setXYZ(i * 2, q[0] + ox, q[1] + 0.012, q[2] + oz); wp.setXYZ(i * 2 + 1, q[0] - ox, q[1] + 0.012, q[2] - oz); }
    this.wire.geometry.setDrawRange(0, Math.max(0, c - 1) * 6);
    for (const a of [this.bulbs.instanceMatrix, this.pools.instanceMatrix, P, wp]) a.needsUpdate = true;
  }
}

// ---------------- HOP: for anyone who'd rather not glide about. Push the left stick forward, point at the floor, let go ----------------
const HN = 14;
class Hop {
  constructor(R) { const G = this.root = new THREE.Group(); G.visible = false; R.add(G); this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false, fog: false }), HN); this.dots.frustumCulled = false;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.20, 0.27, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, fog: false })); this.ring.renderOrder = 4; G.add(this.dots, this.ring); G.traverse(quiet); this.aim = false; this.at = null; }
  hide() { this.root.visible = false; this.aim = false; this.at = null; }
  update(ui, dt) {
    const L = controllerOf('left'), gp = L && !L.data.hand && L.data.gamepad, y = gp ? (gp.axes[3] || 0) : 0, x = gp ? (gp.axes[2] || 0) : 0, push = Math.hypot(x, y), w = ui.W, nav = w.room.nav;
    if (this.aim && push < 0.3) { const at = this.at; this.hide(); if (at) ui.A.comfort.blink(() => w.hopTo(at.x, at.z), { out: 0.08, hold: 0.03, back: 0.12 }); return; } if (push > 0.6) this.aim = true; if (!this.aim || !gp || !nav) { this.root.visible = false; return; }
    const o = _v.setFromMatrixPosition(L.ctrl.matrixWorld), d = _w.set(0, 0, -1).transformDirection(L.ctrl.matrixWorld), me = w.player.head; let hit = null; const S = 0.045; for (let i = 1; i <= 40; i++) { const t = i * S, px = o.x + d.x * 5.2 * t, py = o.y + d.y * 5.2 * t - 4.9 * t * t, pz = o.z + d.z * 5.2 * t, fy = ui.floor({ x: px, z: pz }); if (py <= fy + 0.02) { hit = [px, fy, pz, t]; break; } }
    let ok = null; if (hit && Math.hypot(hit[0] - me.x, hit[2] - me.z) < 4.2) { const k = nav.nearestFree(hit[0], hit[2]); if (k >= 0) { const c = nav.center(k, this.c2 || (this.c2 = new THREE.Vector2())), near = Math.hypot(c.x - hit[0], c.y - hit[2]); if (near < 0.55) { const X = near < 0.2 ? hit[0] : c.x, Z = near < 0.2 ? hit[2] : c.y; if (!this.was || Math.hypot(this.was.x - X, this.was.z - Z) > 0.12) { const D = Math.hypot(X - me.x, Z - me.z), P = nav.path(me.x, me.z, X, Z); let l = 0, q = [me.x, me.z]; for (const a of P || []) { l += Math.hypot(a.x - q[0], a.y - q[1]); q = [a.x, a.y]; } this.was = { x: X, z: Z, ok: !!P && l < D * 1.7 + 0.8 }; } if (this.was.ok) ok = this.was; } } }
    this.at = ok; this.root.visible = true; const T = hit ? hit[3] : 0.7; for (let i = 0; i < HN; i++) { const t = T * (i + 1) / (HN + 1); this.dots.setMatrixAt(i, _m.makeTranslation(o.x + d.x * 5.2 * t, o.y + d.y * 5.2 * t - 4.9 * t * t, o.z + d.z * 5.2 * t)); } this.dots.instanceMatrix.needsUpdate = true; this.dots.material.color.set(ok ? 0xffd98a : 0xb8a8a0); this.ring.visible = !!ok; if (ok) this.ring.position.set(ok.x, ui.floor(ok) + 0.02, ok.z);
  }
}
