// POWERS ON YOUR LEFT WRIST (the headset). Turn your wrist and look at it (wrist.js): the four to choose from; and once you've one on, what you can do and how, with a little picture of each, lit up as you do it.
// Touch it with a finger of your other hand (or point that finger at it and pull the trigger): a power to put it on, a move to see it bigger. CHANGE goes back to the four, TAKE IT OFF is off. It's there under everything else the wrist is asked to show
import * as V from '../vrcards.js'; import { words } from '../wrist.js'; import { picture } from '../../pace.js';
import { WHO, offered, HEAD, NOTE } from './hero.js'; import { numbers } from './shelf.js'; import { how } from './movepics.js';
// (its own look, plain and strong: a pale card with a dark band along the top. Nothing of the season on it)
const INK = '#1b2530', SOFT = '#46525f', BAND = '#22303f', GREY = '#5b6875', DARK = '#33506e', STOP = '#a3262e', ROWS = 4;
// the badges, and the little pictures of the moves (suit.js draws them): once each, kept. (also for the screen's: screen.js)
export class Pics { constructor(H) { this.H = H; this.b = new Map(); this.m = new Map(); this.S = null; this.v = 0; }
  async start() { if (this.S || this.going) return; this.going = true; try { this.S = await import('./suit.js'); for (const id of offered()) { if (this.H.dead) return; await picture(); const c = this.S.badge(id); if (c) { c.key = id; this.b.set(id, c); this.v++; } } } catch (e) { console.warn('hero badges', e); } }
  // (his moves' pictures, before he's in the suit. They're drawn beforehand and only copied out (shelf.js): one a picture was a wait of a dozen pictures. Not there? Drawn here, one a picture)
  async ahead(id, moves) {
    await this.start(); const W = WHO[id] || {}, M = moves.map(m => m.id), dots = (c) => new Uint8Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer);
    const L = await numbers(id, 'moves', async () => { const o = {}; for (const m of M) { if (this.H.dead) return o; await picture(); const c = this.move(id, m); if (c && self.__shelf) o[m] = dots(c); } return o; }, how(), M, [W.row, W.colours, W.trim]);
    for (const m of M) { const k = id + '/' + m, d = L[m]; if (!d || this.m.has(k)) continue; const c = document.createElement('canvas'), n = c.width = c.height = Math.sqrt(d.length / 4); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer, d.byteOffset, d.length), n, n), 0, 0); this.m.set(k, c); } }
  badge(id) { return this.b.get(id) || null; }
  move(id, m) { const k = id + '/' + m; let c = this.m.get(k); if (c === undefined && this.S) { try { c = this.S.pic(id, m) || null; } catch (e) { c = null; } this.m.set(k, c); } return c || null; } }

export class Card {
  constructor(H) { this.H = H; this.pics = new Pics(H); this.page = 'choose'; this.from = 0; this.one = null; this.hits = []; this.hot = -1; this.up = false; this.sig = -1; this.w = null; this.t = 0; this.paint = (g, w, h) => this.draw(g, w, h); this.tap = (x, y) => { const q = this.at(x, y); if (q >= 0) this.hits[q].f(); }; this.over = (x, y) => { const q = x == null ? -1 : this.at(x, y); if (q !== this.hot) { this.hot = q; this.again(); } return q >= 0 ? q : false; }; }
  // (the nearest there is, a finger's width off and all: and it doesn't flick to the next one till you're properly on it)
  at(x, y) { let b = -1, d = 9; for (let i = 0; i < this.hits.length; i++) { const q = this.hits[i], e = Math.max(q.x - x, x - q.x - q.w, q.y - y, y - q.y - q.h) - (i === this.hot ? 2.6 : 0); if (e < d) { d = e; b = i; } } return b; }
  again() { if (this.w) this.w.again('hero'); }
  go(page) { this.page = page; this.hot = -1; this.again(); }
  // a suit's gone on, or come off
  turned() { this.page = this.H.on ? 'moves' : 'choose'; this.from = 0; this.hot = -1; this.sig = -1; this.up = false; }
  update(dt) {
    const H = this.H, w = H.g.wrist, on = !!w && H.xr && !H.calm && H.g.modeId === 'roam'; if (!on) { if (this.w) { this.w.full = false; this.w.hide('hero'); this.w = null; this.up = false; } return; }
    w.full = !!(H.who && H.who.full);      // (both his hands on a cord, one right by the other's wrist: that's not him reading it, and TAKE IT OFF is on it)
    if (this.w !== w) { this.w = w; this.up = false; } if (!this.pics.going && (w.open || H.warmed)) this.pics.start(); this.t += dt;
    // (what's lit, and how ready each is: drawn again only when that's changed)
    let s = this.pics.v; if (this.page === 'moves' || this.page === 'one') { const L = H.moves; for (let i = 0; i < L.length; i++) s = (s * 23 + (H.isLit(L[i].id) ? 11 : 0) + Math.round((H.waits.has(L[i].id) ? H.waits.get(L[i].id) : 1) * 10)) % 1000003; } if (H.raid) s = (s * 31 + (H.raid.on ? 5 : 0) + (H.raid.gore ? 3 : 0) + (H.raid.left || 0) * 7 + Math.round((H.raid.hp || 0) * 24)) % 1000003; if (H.round) s = (s * 31 + H.round.v) % 1000003; if (H.next) s += 7; if (s !== this.sig) { this.sig = s; this.again(); }
    // (a round on: the clock and the score are on the watch itself, in place of his badge: round.js)
    const face = (H.round && H.round.face) || this.pics.badge(H.on) || null; if (face !== this.face) { this.face = face; this.up = false; }
    if (!this.up) { this.up = true; const first = !this.shown; this.shown = true; w.show('hero', { title: H.on ? H.me().name : HEAD, line: H.on ? 'moves' : 'choose', base: true, quiet: !first, mark: face, paint: this.paint, tap: this.tap, over: this.over }); this.again(); }
    // (a passing tip never covers the powers: it's what he's looked at his wrist for, and a press on somebody else's card does nothing. It's under Tip, in the corner. Something he's in the middle of, a game of pool, does cover them)
    const N = w.now; if (N && N.id !== 'hero' && N.left != null) w.raise('hero'); const T = this.tip(); if (!T !== !this.tipWas) { this.tipWas = T; if (this.page === 'tip' && !T) this.page = H.on ? 'moves' : 'choose'; this.again(); } }
  // the newest passing tip there is
  tip() { const L = this.w ? this.w.L : null; if (L) for (let i = L.length; i--;) if (L[i].id !== 'hero' && L[i].left != null) return L[i]; return null; }

  // ---------------------------------------------------------------- the drawing, in thousandths of a metre
  hit(x, y, w, h, f) { this.hits.push({ x, y, w, h, f }); return this.hits.length - 1 === this.hot; }
  pill(g, x, y, w, h, text, c, f) { const hot = this.hit(x, y, w, h, f); g.fillStyle = hot ? '#d08a12' : c; V.rr(g, x, y, w, h, h / 2); g.fill(); g.fillStyle = '#ffffff'; V.fit(g, text, x + w / 2, y + h / 2 + 0.4, w - 9, h * 0.62, V.TEXT, 600); }
  sheet(g, w, h) { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#f6f8fa'); f.addColorStop(1, '#dfe5eb'); g.fillStyle = f; V.rr(g, 0, 0, w, h, 8); g.fill(); g.strokeStyle = '#7f8c9a'; g.lineWidth = 1.4; V.rr(g, 0.9, 0.9, w - 1.8, h - 1.8, 7.3); g.stroke(); }
  head(g, w, text, id) { const W = WHO[id], b = id && this.pics.badge(id); g.save(); V.rr(g, 0, 0, w, 60, 8); g.clip(); g.fillStyle = W ? W.row || W.colours[0] : BAND; g.fillRect(0, 0, w, 29); g.fillStyle = W ? W.trim : '#8fa3b8'; g.fillRect(0, 29, w, 1.3); g.restore(); if (b) g.drawImage(b, 8, 3.5, 22.5, 22.5); g.fillStyle = '#ffffff'; V.fit(g, text, b ? 36 : 12, 15.6, w - (b ? 48 : 24) - (this.right || 0), 16.5, V.TEXT, 700, 'left'); }
  draw(g, w, h) { this.hits.length = 0; this.right = 0; const p = this.page; return p === 'usual' ? this.usual(g, w, h) : p === 'tip' && this.tip() ? this.told(g, w, h) : p === 'one' && this.H.on ? this.big(g, w, h) : p === 'moves' && this.H.on ? this.moves(g, w, h) : this.choose(g, w, h); }
  choose(g, w, h) {
    const H = this.H, L = offered(), rh = H.on ? 21.4 : 23.6, gap = 1.6, tall = Math.min(h, 33 + L.length * (rh + gap) + (H.on ? 17 : 0) + 12); this.sheet(g, w, tall); this.right = 44; this.head(g, w, HEAD); this.right = 0; const T = this.tip(); this.pill(g, w - 52, 8, 42, 13.5, T ? 'Tip' : 'Buttons', T ? '#b06a00' : GREY, () => this.go(T ? 'tip' : 'usual')); let y = 32.6;
    for (const id of L) { const W = WHO[id], me = id === H.on, wait = id === H.next, hot = this.hit(9, y, w - 18, rh, () => { if (me) this.go('moves'); else if (H.can(id)) H.pick(id); }); g.fillStyle = W.row || W.colours[0]; V.rr(g, 9, y, w - 18, rh, 5); g.fill(); g.save(); g.clip(); g.fillStyle = W.trim; g.fillRect(9, y, 2.6, rh); g.fillRect(w - 11.6, y, 2.6, rh); g.restore(); if (hot) { g.fillStyle = 'rgba(255,255,255,0.2)'; V.rr(g, 9, y, w - 18, rh, 5); g.fill(); } if (hot || me || wait) { g.strokeStyle = hot ? '#ffe9a8' : '#ffd36b'; g.lineWidth = hot ? 3 : 1.8; V.rr(g, 9.9, y + 0.9, w - 19.8, rh - 1.8, 4.3); g.stroke(); }
      const b = this.pics.badge(id); if (b) g.drawImage(b, 14.5, y + rh / 2 - 9.5, 19, 19); g.fillStyle = '#ffffff'; V.fit(g, W.name, 39, y + rh * (H.on ? 0.34 : 0.35), w - 55, rh * 0.57, V.TEXT, 700, 'left'); g.fillStyle = 'rgba(255,255,255,0.92)'; V.fit(g, `${W.power}, ${W.credit}${me ? ' (on now)' : ''}`, 39, y + rh * (H.on ? 0.76 : 0.785), w - 55, 7.4, V.TEXT, 500, 'left'); y += rh + gap; }
    // (and with the army about: whether they get hurt properly or just fall over: raid.js)
    if (H.on) { const R = H.raid, gore = R && R.others, bw = (w - 18 - (gore ? 8 : 4)) / (gore ? 3 : 2); let x = 9; this.pill(g, x, y + 1, bw, 14, 'Back', DARK, () => this.go('moves')); x += bw + 4; if (gore) { this.pill(g, x, y + 1, bw, 14, R.gore ? 'Gore: on' : 'Gore: off', R.gore ? '#8c2b1c' : GREY, () => { R.goreToggle(); this.again(); }); x += bw + 4; } this.pill(g, x, y + 1, bw, 14, 'Take it off', STOP, () => H.off()); y += 17; }
    g.fillStyle = SOFT; V.fit(g, NOTE, w / 2, y + 3.4, w - 22, 5.4, V.TEXT, 500); return tall; }
  moves(g, w, h) {
    const H = this.H, W = H.me(), A = H.moves, n = Math.min(ROWS, A.length), rh = 23, tall = Math.min(h, 33 + n * (rh + 1.4) + 21); const R = H.raid, Q = H.round && H.round.showing ? H.round : null, pw = Q ? 50 : 63; this.sheet(g, w, tall); this.right = R ? pw + 3 : 0; this.head(g, w, Q ? '' : W.name, H.on); if (Q) Q.head(g, 36, w - 36 - pw - 13); this.right = 0; let y = 32.6; if (this.from >= A.length) this.from = 0;
    for (const m of A.slice(this.from, this.from + ROWS)) { const lit = H.isLit(m.id), hot = this.hit(9, y, w - 18, rh, () => { this.one = m; this.go('one'); }), k = H.waits.has(m.id) ? H.waits.get(m.id) : 1; g.fillStyle = lit ? '#ffdf8a' : hot ? '#d5e2f0' : 'rgba(40,60,90,0.09)'; V.rr(g, 9, y, w - 18, rh, 5); g.fill(); if (lit || hot) { g.strokeStyle = lit ? '#d9901a' : '#2f6fb0'; g.lineWidth = hot ? 2.2 : 1.4; g.stroke(); }
      if (k < 0.99) { g.save(); V.rr(g, 9, y, w - 18, rh, 5); g.clip(); g.fillStyle = 'rgba(30,40,60,0.16)'; g.fillRect(9 + (w - 18) * k, y, (w - 18) * (1 - k), rh); g.restore(); }
      const p = this.pics.move(H.on, m.id); if (p) g.drawImage(p, 11, y + 1.5, 20, 20); g.fillStyle = INK; V.fit(g, m.name, 35, y + 6.6, w - 48, 10.6, V.TEXT, 700, 'left'); g.fillStyle = SOFT; words(g, m.how.vr, 35, y + 11.6, w - 48, rh - 12.2, 6.7, { most: 2, weight: 500, align: 'left' }); y += rh + 1.4; }
    const more = A.length > ROWS, bw = (w - 18 - (more ? 8 : 4)) / (more ? 3 : 2); let x = 9; y = tall - 20.2; this.pill(g, x, y, bw, 14.5, 'Change', DARK, () => this.go('choose')); x += bw + 4; if (more) { this.pill(g, x, y, bw, 14.5, `More ${Math.floor(this.from / ROWS) + 1}/${Math.ceil(A.length / ROWS)}`, GREY, () => { this.from += ROWS; if (this.from >= A.length) this.from = 0; this.go('moves'); }); x += bw + 4; } this.pill(g, x, y, bw, 14.5, 'Take it off', STOP, () => H.off());
    // (the bad robots: how many are left, and a press has them come or not. And how much of his power there is, along under his name, while they're at him: raid.js)
    if (R) { this.pill(g, w - 9 - pw, 7.6, pw, 14, !R.on ? `${R.others ? 'Bad guys' : 'Robots'}: off` : R.left > 0 ? Q ? `${R.left} about` : `${R.others ? 'Bad guys' : 'Robots'}: ${R.left} left` : `${R.others ? 'Bad guys' : 'Robots'}: on`, R.on ? '#8c2b1c' : GREY, () => { R.toggle(); this.again(); }); if (R.on && (R.left > 0 || R.hp < 1)) { const k = Math.max(0, Math.min(1, R.hp)); g.fillStyle = 'rgba(20,30,40,0.35)'; g.fillRect(0, 28, w, 3); g.fillStyle = k > 0.5 ? '#35c46a' : k > 0.25 ? '#f0a020' : '#e0392c'; g.fillRect(0, 28, w * k, 3); } }
    return tall; }
  big(g, w, h) {
    const H = this.H, m = this.one, tall = 128; if (!m) return this.moves(g, w, h); this.sheet(g, w, tall); this.head(g, w, m.name, H.on); const p = this.pics.move(H.on, m.id); if (p) g.drawImage(p, 11, 36, 62, 62); g.fillStyle = INK; words(g, m.how.vr, 79 + (w - 90) / 2, 35, w - 90, 66, 15.5, { most: 5, mid: true }); this.pill(g, w / 2 - 34, 105, 68, 15.5, 'All the moves', DARK, () => this.go('moves')); return tall; }
  // (a tip, as the wrist draws them, and the way back)
  told(g, w, h) { const t = this.w.draw(g, w, h - 18, this.tip()), y = Math.min(h - 16, t + 2); this.pill(g, w / 2 - 34, y, 68, 14.5, 'Back', DARK, () => this.go(this.H.on ? 'moves' : 'choose')); return y + 16; }
  // (what every button does, and what you're playing: the watch's own card, still there)
  usual(g, w, h) { g.save(); const q = (w - 0) / 132; g.scale(q, q); this.w.ui.usual(g, 132, 106); g.restore(); this.pill(g, w - 70, 8, 60, 14.5, this.H.on ? 'Moves' : 'Powers', STOP, () => this.go(this.H.on ? 'moves' : 'choose')); return h; }
  dispose() { if (this.w) this.w.hide('hero'); this.w = null; this.pics.b.clear(); this.pics.m.clear(); }
}
