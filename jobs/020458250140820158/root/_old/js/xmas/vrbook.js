// THE BOOK OF SURPRISES, IN THE HEADSET (what's in it: book.js). A card with a round for each: its picture if it's been found, a question mark if it hasn't. Point at one and its
// words come up underneath. On the hallway's first screen (vrmenu.js) and in Y's menu (vrhouse.js), a card like the comfort one (vrparts.js Panel).
// It's looked at again each time it's opened (marks()), and only what's new is painted
import * as THREE from 'three';
import * as V from './vrcards.js';
import { Panel, sheet, quiet } from './vrparts.js';
import { round } from './extras/popup.js';
import { list, count, said, by } from './book.js';

V.ICON.book = (g) => { g.save(); g.beginPath(); g.moveTo(-0.7, -6.6); g.quadraticCurveTo(-5, -9.6, -10, -7.6); g.lineTo(-10, 6.4); g.quadraticCurveTo(-5, 4.6, -0.7, 7.6); g.closePath(); g.moveTo(0.7, -6.6); g.quadraticCurveTo(5, -9.6, 10, -7.6); g.lineTo(10, 6.4); g.quadraticCurveTo(5, 4.6, 0.7, 7.6); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.font = `700 9px ${V.TEXT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 5.4, -0.6); g.restore(); };
export const CARD = { name: 'Book of surprises', icon: 'book', color: '#1f6a4a' };

const W = 860, D = 116, X0 = 48, CW = (W - X0 * 2) / 4, Y0 = 186, RH = 132, WY = Y0 + RH * 4 + 4, WH = 236, H = WY + WH + 146;      // (mm)
const ALL = count().all, LAST = ALL % 4 ? ALL - ALL % 4 : ALL;      // (how many there are to find; and where a bottom row that isn't full starts: it goes in the middle)
const at = (i) => (i === ALL ? [W - 106, 98] : [X0 + CW * (i % 4 + 0.5 + (i >= LAST ? (4 - ALL % 4) / 2 : 0)), Y0 + RH * (i >> 2) + D / 2 + 2]);      // (the one that isn't counted, if you've it, goes up in the corner)
// words over as many lines as they need, as big as will fit: y down from the top. Gives back how far down they came
function lines(g, s, y, w, z, most, font, weight) { let L; for (; ; z *= 0.95) { g.font = `${weight} ${z}px ${font}`; L = ['']; for (const q of s.split(' ')) { const t = L[L.length - 1], n = t ? t + ' ' + q : q; if (t && g.measureText(n).width > w) L.push(q); else L[L.length - 1] = n; } if (z < 15 || L.length <= most) break; } g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, 390, y + (i + 0.5) * z * 1.2)); return y + L.length * z * 1.2; }

export function bookPanel(A, order = 9000, hangs = false) {
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = 200; const tg = tmp.getContext('2d'); let pages = [], was = '', over = null, P = null;
  const mark = (g, i, p) => { const [x, y] = at(i), r = D / 2;
    if (p.at) { round(tg, 200, p.icon, true); g.drawImage(tmp, x - r, y - r, D, D); V.foil(g, () => { g.beginPath(); g.arc(x, y, r - 1.5, 0, 7); }, W, H, 5); return; }
    g.beginPath(); g.arc(x, y, r - 2, 0, 7); g.fillStyle = '#eadcc3'; g.fill(); g.strokeStyle = 'rgba(150,110,60,0.45)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#a58a66'; V.fit(g, '?', x, y + 3, 80, 62, V.TEXT, 600); };
  const tally = (g) => { g.fillStyle = '#efe0c2'; V.rr(g, W / 2 - 132, 137, 264, 44, 22); g.fill(); g.fillStyle = V.GREEN; V.fit(g, said(count()), W / 2, 161, 240, 33, V.TEXT, 600); };
  const key = () => pages.map(p => (p.at ? 1 : 0)).join('');
  pages = list(); was = key();
  P = new Panel({ hangs, w: W / 1000, h: H / 1000, order, px: 1200, buttons: [{ x: 44, y: H - 128, w: W - 88, h: 104, it: { name: 'Done', icon: 'back', color: V.RED }, fn: () => A.done() }],
    draw: (g) => { V.holly(g, 104, 98, 1.9, -0.4); if (pages.length <= ALL) V.holly(g, W - 104, 98, 1.9, 0.4); g.fillStyle = V.RED; V.fit(g, 'Book of surprises', W / 2, 84, pages.length > ALL ? 500 : 540, 92, V.TITLE, 700); tally(g); pages.forEach((p, i) => mark(g, i, p)); } });
  // each round's something to point at (nothing more to draw: they're all on the card)
  for (let i = 0; i <= ALL; i++) { const o = new THREE.Group(), [x, y] = at(i); o.position.set((x - W / 2) / 1000, (H / 2 - y) / 1000, 0.004); P.root.add(quiet(o)); P.things.push({ o, w: D / 1000, h: D / 1000, page: i, pop: 0, off: i >= pages.length, fn: () => {} }); }
  // the words underneath, on a little sheet of their own
  const ww = 0.78, wh = WH / 1000, tex = V.paint(ww, wh, () => {}, 1200), words = sheet(tex, ww, wh, { order: order + 1, r: 0.012 }); words.position.set(0, (H / 2 - WY - WH / 2) / 1000, 0.002); P.root.add(words);
  const say = (i) => { if (over === i) return; over = i; const g = tex.image.getContext('2d'), k = 1.2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tex.image.width, tex.image.height); g.scale(k, k); const p = pages[i], C = count();
    g.fillStyle = 'rgba(120,80,40,0.10)'; V.rr(g, 0, 0, 780, WH, 14); g.fill();
    if (p && p.at) { g.fillStyle = V.RED; V.fit(g, p.name, 390, 33, 740, 54, V.TITLE, 700); g.fillStyle = V.INK; const y = lines(g, p.what, 61, 744, 31, 1, V.TEXT, 500); g.fillStyle = V.GREEN; lines(g, p.how, y + 2, 744, 30, p.how.length > 110 ? 3 : 2, V.TEXT, 600); g.fillStyle = '#7a5a4a'; V.fit(g, by(p.at), 390, WH - 17, 740, 23, V.TEXT, 500); }
    else { const [a, b] = p ? ['?', 'Still to find'] : C.n ? ['Point at one', "and I'll tell you how to do it again"] : ['Nothing in here yet', 'Find a surprise, and it goes in the book']; g.fillStyle = V.RED; V.fit(g, a, 390, 88, 700, 70, V.TITLE, 700); g.fillStyle = V.INK; V.fit(g, b, 390, 152, 720, 36, V.TEXT, 500); }
    tex.needsUpdate = true; };
  say(-1); const point = P.point.bind(P);
  P.point = (i, dt) => { point(i, dt); const t = P.things[i]; if (t && t.page != null) say(t.page); };
  P.marks = () => { over = null; pages = list(); const k = key(); if (k !== was) { const g = P.tex.image.getContext('2d'); if (pages.length > ALL && was.length <= ALL) { was = k; P.repaint(); } else { pages.forEach((p, i) => { if (p.at && was[i] !== '1') mark(g, i, p); }); tally(g); was = k; P.tex.needsUpdate = true; } P.things.forEach(t => { if (t.page != null) t.off = t.page >= pages.length; }); } say(-1); };
  P.root.traverse(quiet); return P;
}
