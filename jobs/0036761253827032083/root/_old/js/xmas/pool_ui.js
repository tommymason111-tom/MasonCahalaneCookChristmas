// THE POOL GAME'S CARDS AND ITS BOARD (poolgame.js). A card with a few big buttons on: who you're playing, whose go it is when there are two of you, and how it ended. The same card either way: a
// page on a phone or a computer; in the headset one of its own cards, in front of you (vrhouse.js), pointed at with the trigger.
//
//   cards = new Cards(g)       cards.show({ title, sub, cols, items: [{ name, sub, face, ball, color, fn, wide }], cancel })     cards.hide()     cards.update() every picture     cards.on
//   strip = new Strip()        the score in the corner of a screen: strip.set(S), or null
//   board = new Board(group)   the chalkboard on the wall by the table: board.ladder(rows), board.score(S)     board.dispose()
import * as THREE from 'three';
import { Panel, picture } from './vrparts.js';
import * as V from './vrcards.js';

const CSS = `#pg-card{position:fixed;inset:0;z-index:26;background:rgba(6,11,28,.66);display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 10px) 10px calc(env(safe-area-inset-bottom) + 10px);box-sizing:border-box;-webkit-user-select:none;user-select:none}
#pg-card[hidden]{display:none}#pg-card .c{width:min(640px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(#fffaf0,#f3e4c6);border:2px solid #c9973a;border-radius:20px;padding:12px 14px 14px;box-sizing:border-box;position:relative;color:#3b1a16;box-shadow:0 10px 30px rgba(0,0,0,.5)}
#pg-card h2{margin:2px 42px 0;padding:0 0 .16em;text-align:center;font:700 clamp(25px,7.4vw,38px)/1.25 "Mountains of Christmas",Georgia,serif;color:#a8182a}#pg-card p{margin:2px 0 10px;text-align:center;font:700 15px/1.3 var(--fb,sans-serif);color:#6b4a38}#pg-card p:empty{margin:0;height:6px}
#pg-card .g{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}#pg-card .g.one{grid-template-columns:1fr}@media(min-width:560px){#pg-card .g{grid-template-columns:repeat(4,1fr)}#pg-card .g.three{grid-template-columns:repeat(3,1fr)}}
#pg-card .g button{display:flex;align-items:center;gap:9px;min-height:60px;padding:5px 9px 5px 6px;border-radius:14px;border:2px solid #e8c878;color:#fffaf0;font:800 17px/1.12 var(--fh,sans-serif);text-align:left;cursor:pointer;touch-action:manipulation;text-shadow:0 1px 2px rgba(0,0,0,.45)}#pg-card .g button:active{transform:scale(.96)}#pg-card .g button.w{grid-column:1/-1;justify-content:center;text-align:center;min-height:56px;font-size:18px}
#pg-card .g img,#pg-card .g i{width:46px;height:46px;border-radius:50%;flex:none;background:rgba(255,255,255,.3);object-fit:cover;object-position:50% 10%}#pg-card .g i{background:radial-gradient(circle at 36% 30%,#fff 0 7%,var(--b) 26%,var(--b2) 100%);box-shadow:0 2px 5px rgba(0,0,0,.4)}#pg-card small{display:block;font:700 12px/1.2 var(--fb,sans-serif);opacity:.88}
#pg-card .x{position:absolute;right:6px;top:6px;width:46px;height:46px;border:0;border-radius:50%;background:rgba(168,24,42,.12);color:#a8182a;font:900 22px/1 sans-serif;cursor:pointer}
@media(orientation:landscape) and (max-height:520px){#pg-card .g{grid-template-columns:repeat(4,1fr)}#pg-card .g.one{grid-template-columns:repeat(3,1fr)}#pg-card .g button{min-height:50px;font-size:15px}#pg-card .g:not(.one) button.w{grid-column:span 2;min-height:50px;font-size:16px}#pg-card .g:not(.one) button:not(.w)+button.w{grid-column:1/span 2}#pg-card .g:not(.one) button:not(.w)+button.w:last-child{grid-column:1/-1}#pg-card .g img,#pg-card .g i{width:36px;height:36px}#pg-card h2{font-size:27px}#pg-card p{margin-bottom:6px;font-size:13px}}`;
const DARK = { red: ['#d8202a', '#6a0a10'], yellow: ['#f2c21c', '#8a6206'], white: ['#f4eedc', '#a89c80'], black: ['#33333a', '#08080a'] };
const face = (id) => `./assets/faces/${id}.png`;

export class Cards {
  constructor(g) { this.g = g; this.S = null; this.P = null; this.old = null; this.el = null; this.vr = false; }
  get on() { return !!this.S; }
  get xr() { return this.g.renderer.xr.isPresenting; }
  show(S) { this.hide(); this.S = S; this.t = 0; this.put(); }
  put() { this.vr = this.xr; if (this.vr) this.panel(); else this.page(); }
  hide() { this.S = null; if (this.el) this.el.hidden = true; const P = this.P, ui = this.g.vr; if (P) { this.P = null; if (ui && ui.open === P) ui.shut(); P.root.visible = false; this.bin(P); } }
  // (let go of at the next picture: it may be its own button that's just been pressed)
  bin(P) { if (this.old) this.old.dispose(); this.old = P; }
  press(it) { const S = this.S; if (!S) return; this.hide(); this.g.sfx('tap', null, 0.6); it.fn && it.fn(); }
  cancel() { const S = this.S; this.hide(); if (S && S.cancel) S.cancel(); }
  update() {
    if (this.old) { this.old.dispose(); this.old = null; } if (!this.S) return; if (this.vr !== this.xr) { const S = this.S; this.hide(); this.S = S; this.put(); return; }      // (the headset's gone on, or come off)
    if (this.vr) { const ui = this.g.vr; if (!this.P) { if (ui && ui.made) this.panel(); return; } if (ui.open !== this.P) { if (this.up) this.cancel(); else this.up = ui.open == null && ui.show(this.P); } } }

  // ---------------------------------------------------------------- the headset's
  panel() {
    const S = this.S, ui = this.g.vr; if (!ui || !ui.made) return; const small = S.items.filter(i => !i.wide), wide = S.items.filter(i => i.wide), cols = Math.min(S.cols || 4, Math.max(1, small.length)), W = cols > 2 ? 1010 : 760, gap = 16, m = 40, bw = (W - m * 2 - gap * (cols - 1)) / cols, bh = 112, top = S.sub ? 196 : 158, rows = Math.ceil(small.length / cols), H = top + rows * (bh + gap) + wide.length * (106 + gap) + 26, B = [];
    small.forEach((it, i) => B.push(this.key(it, m + (i % cols) * (bw + gap), top + Math.floor(i / cols) * (bh + gap), bw, bh))); wide.forEach((it, i) => B.push(this.key(it, m, top + rows * (bh + gap) + i * (106 + gap), W - m * 2, 106)));
    const P = this.P = new Panel({ w: W / 1000, h: H / 1000, buttons: B, draw: (g) => { V.holly(g, 84, 76, 1.7, -0.4); V.holly(g, W - 84, 76, 1.7, 0.4); g.fillStyle = V.RED; V.fit(g, S.title, W / 2, 84, W - 270, 88, V.TITLE, 700); if (S.sub) { g.fillStyle = V.INK; V.fit(g, S.sub, W / 2, 156, W - 90, 36, V.TEXT, 600); } } }); P.stay = !S.cancel; ui.root.add(P.root); this.up = ui.open == null || ui.open === ui.board ? ui.show(P) : false;
  }
  key(it, x, y, w, h) { return { x, y, w, h, it: { name: it.name }, fn: () => this.press(it), paint: (g, W, Hh) => {
    const c = it.color || V.RED, f = g.createLinearGradient(0, 0, 0, Hh); f.addColorStop(0, c); f.addColorStop(1, '#' + new THREE.Color(c).multiplyScalar(0.62).getHexString()); V.rr(g, 1, 1, W - 2, Hh - 2, Hh * 0.2); g.fillStyle = f; g.fill(); V.foil(g, () => V.rr(g, 3, 3, W - 6, Hh - 6, Hh * 0.18), W, Hh, 1.8); const pic = it.face || it.ball, r = Hh * 0.34, cx = Hh * 0.42; let x0 = 12;
    if (pic) { g.save(); g.beginPath(); g.arc(cx, Hh / 2, r, 0, 7); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fill(); if (it.ball) { const [a, b] = DARK[it.ball], q = g.createRadialGradient(cx - r * 0.3, Hh / 2 - r * 0.4, r * 0.05, cx, Hh / 2, r); q.addColorStop(0, '#fff'); q.addColorStop(0.2, a); q.addColorStop(1, b); g.fillStyle = q; g.fill(); } else { g.clip(); const im = picture(it.face, face(it.face)); if (im) g.drawImage(im, cx - r, Hh / 2 - r * 0.94, r * 2, r * 2); } g.restore(); x0 = cx + r + 6; }
    g.fillStyle = '#fffaf0'; const w0 = W - x0 - 12, mx = x0 + w0 / 2; if (it.sub) { V.fit(g, it.name, mx, Hh * 0.38, w0, Hh * 0.34, V.TEXT, 600); V.fit(g, it.sub, mx, Hh * 0.72, w0, Hh * 0.2, V.TEXT, 600); } else V.fit(g, it.name, mx, Hh * 0.53, w0, Hh * (it.wide ? 0.42 : 0.36), V.TEXT, 600); } }; }

  // ---------------------------------------------------------------- the page's
  page() {
    if (!this.el) { const st = this.css = document.createElement('style'); st.textContent = CSS; document.head.append(st); const E = this.el = document.createElement('div'); E.id = 'pg-card'; E.hidden = true; E.innerHTML = '<div class="c"><button class="x" aria-label="Close">✕</button><h2></h2><p></p><div class="g"></div></div>'; document.body.append(E); for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'click', 'wheel', 'touchmove']) E.addEventListener(ev, (x) => x.stopPropagation(), { passive: true });
      E.querySelector('.x').addEventListener('click', () => this.cancel()); E.addEventListener('click', (e) => { if (e.target === E && this.S && this.S.cancel) this.cancel(); }); this.esc = (e) => { if (e.code === 'Escape' && !E.hidden && this.S && this.S.cancel) { e.stopPropagation(); this.cancel(); } }; window.addEventListener('keydown', this.esc, true); }
    const E = this.el, S = this.S, q = (s) => E.querySelector(s); q('h2').textContent = S.title; q('p').textContent = S.sub || ''; q('.x').hidden = !S.cancel; q('.g').className = 'g' + (S.items.every(i => i.wide) ? ' one' : S.cols === 3 ? ' three' : ''); q('.g').replaceChildren(...S.items.map(it => { const b = document.createElement('button'), c = it.color || '#a8182a'; b.style.background = `linear-gradient(${c}, color-mix(in srgb, ${c} 62%, #000))`; if (it.wide) b.className = 'w'; if (it.face) { const i = new Image(); i.src = face(it.face); i.alt = ''; b.append(i); } else if (it.ball) { const i = document.createElement('i'); i.style.setProperty('--b', DARK[it.ball][0]); i.style.setProperty('--b2', DARK[it.ball][1]); b.append(i); } const s = document.createElement('span'); s.textContent = it.name; if (it.sub) { const m = document.createElement('small'); m.textContent = it.sub; s.append(m); } b.append(s); b.addEventListener('click', () => this.press(it)); return b; }));
    E.hidden = false; if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) { /* fine */ }
  }
  dispose() { this.hide(); if (this.old) { this.old.dispose(); this.old = null; } if (this.esc) window.removeEventListener('keydown', this.esc, true); if (this.el) this.el.remove(); if (this.css) this.css.remove(); this.el = this.css = null; }
}

// ---------------------------------------------------------------- the score, up in the corner of a screen while you're playing (in the headset it's the chalkboard's, and your wrist's)
const STRIP = `#pg-score{position:fixed;right:max(68px,calc(env(safe-area-inset-right) + 66px));top:max(12px,calc(env(safe-area-inset-top) + 4px));z-index:24;pointer-events:none;width:min(190px,calc(100vw - 196px));box-sizing:border-box;padding:5px 10px 6px;border-radius:14px;background:rgba(10,16,22,.72);border:1px solid rgba(232,196,117,.55);color:#fff;font:800 13px/1.2 var(--fh,sans-serif);-webkit-user-select:none;user-select:none}#pg-score[hidden]{display:none}
#pg-score div{display:flex;align-items:center;gap:6px;height:21px;opacity:.62;white-space:nowrap}#pg-score div.up{opacity:1;color:#ffd86a}#pg-score div::before{content:'';width:0;height:0;border:5px solid transparent;border-left:7px solid transparent;border-right:0}#pg-score div.up::before{border-left-color:#ffd86a}#pg-score b{flex:1;overflow:hidden;text-overflow:ellipsis;max-width:92px}#pg-score span{display:flex;gap:2px}#pg-score i{width:9px;height:9px;border-radius:50%;box-sizing:border-box;border:1px solid rgba(255,255,255,.35)}#pg-score em{font-style:normal;opacity:.85;min-width:10px;text-align:right}
#pg-score p{margin:3px 0 0;font:700 12px/1.25 var(--fb,sans-serif);color:#fff;text-align:center;text-wrap:balance}#pg-score p:empty{display:none}body.ui-pool #hud-toast{top:max(128px,calc(env(safe-area-inset-top) + 118px))}@media(orientation:landscape) and (max-height:500px){body.ui-pool.ui-pool.ui-pool #hud-toast{top:max(10px,env(safe-area-inset-top));left:calc(50% - 67px);max-width:calc(100% - 410px)}}`;
export class Strip {
  constructor() { this.k = ''; this.el = null; }
  // S: as the board's, and line: what you're on. null: put away
  set(S) {
    const k = S ? JSON.stringify(S) : ''; if (k === this.k) return; this.k = k; if (!S) { if (this.el) this.el.hidden = true; return; } if (!this.el) { const st = this.css = document.createElement('style'); st.textContent = STRIP; document.head.append(st); this.el = document.createElement('div'); this.el.id = 'pg-score'; document.body.append(this.el); }
    this.el.hidden = false; this.el.replaceChildren(...[0, 1].map(i => { const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'), e = document.createElement('em'), c = S.col[i]; if (S.turn === i) d.className = 'up'; b.textContent = S.names[i]; e.textContent = S.won[i]; for (let q = 0; q < 7; q++) { const o = document.createElement('i'); if (c && q < S.left[c]) o.style.background = DARK[c][0]; else if (c && !S.left[c] && !q) o.style.background = '#111'; s.append(o); } d.append(b, s, e); return d; }), Object.assign(document.createElement('p'), { textContent: S.line || '' })); }
  dispose() { if (this.el) this.el.remove(); if (this.css) this.css.remove(); this.el = this.css = null; this.k = ''; }
}

// ---------------------------------------------------------------- THE CHALKBOARD. It's drawn on the wall already, with last year's ladder on (tools/park/clubin_art.py): this one hangs in front of it, and can be chalked on
const W = 480, H = 640, BW = 0.6, BH = 0.8, CHALK = '"Chalkboard SE", "Comic Sans MS", "Marker Felt", Fredoka, "Trebuchet MS", sans-serif';
export class Board {
  constructor(group) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; this.x = c.getContext('2d'); const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = this.m = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: t, color: 0xd2ccc0, toneMapped: false })); m.name = 'clubhouse: the pool board'; m.position.set(3.3 + 0.0145, 1.62, 10.69); m.rotation.y = Math.PI / 2; m.userData.live = m.userData.park = true; m.raycast = () => {}; group.add(m); m.updateMatrixWorld(true); this.key = ''; }
  // (a wobbly bit of chalk: the same letters, a little off straight and a little faded in places)
  chalk(s, x, y, z, col = '#eee9dc', max = 420, al = 'center') { const g = this.x; g.save(); g.textAlign = al; g.textBaseline = 'middle'; do { g.font = `700 ${z}px ${CHALK}`; z *= 0.95; } while (z > 12 && g.measureText(s).width > max); g.fillStyle = col; g.globalAlpha = 0.93; g.translate(x, y); g.rotate(((s.length * 7 + y) % 5 - 2) * 0.004); g.fillText(s, 0, 0); g.globalAlpha = 0.25; g.fillText(s, 0.8, 0.7); g.restore(); }
  wipe() { const g = this.x; g.globalAlpha = 1; g.fillStyle = 'rgb(34,38,42)'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = (i * 97) % W, y = (i * 211) % H; g.fillStyle = `rgba(235,235,225,${0.008 + (i % 4) * 0.004})`; g.save(); g.translate(x, y); g.rotate(i); g.fillRect(-120, -18, 240, 36); g.restore(); } }
  line(y) { const g = this.x; g.strokeStyle = 'rgba(238,233,220,0.65)'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, y); for (let x = 60; x <= W - 40; x += 20) g.lineTo(x, y + Math.sin(x * 0.7) * 1.2); g.stroke(); }
  // rows: [{ name, n, new }] the most wins first
  ladder(rows) { const k = 'l' + JSON.stringify(rows); if (k === this.key) return; this.key = k; this.wipe(); this.chalk('POOL LADDER', W / 2, 62, 52, '#ffe9a0'); this.line(100); rows.slice(0, 7).forEach((r, i) => { const y = 148 + i * 60; this.chalk(`${i + 1}`, 58, y, 36, '#9fd0ff', 60); this.chalk(r.name, 92, y, 40, r.new ? '#ffd24a' : '#eee9dc', 230, 'left'); this.chalk(String(r.n), 418, y, 42, r.new ? '#ffd24a' : '#eee9dc', 80); }); this.chalk('Winner stays on!', W / 2, 588, 34, '#ff9d9d'); this.tex.needsUpdate = true; }
  // S: { names: [a, b], col: [..], left: { red, yellow }, won: [n, n], turn, shots, say }
  score(S) {
    const k = 's' + JSON.stringify(S); if (k === this.key) return; this.key = k; const g = this.x; this.wipe(); this.chalk(S.say || 'POOL', W / 2, 56, 46, '#ffe9a0'); this.line(94);
    for (let i = 0; i < 2; i++) { const y = 156 + i * 212, c = S.col[i], up = S.turn === i; if (up) { g.fillStyle = 'rgba(255,233,160,0.10)'; g.beginPath(); g.roundRect(24, y - 48, W - 48, 186, 16); g.fill(); this.chalk('▶', 48, y, 30, '#ffd24a', 40); } this.chalk(S.names[i], 74, y, 46, up ? '#ffd24a' : '#eee9dc', 270, 'left'); this.chalk(String(S.won[i]), 424, y, 48, '#9fd0ff', 60);
      const n = c ? S.left[c] : 7; for (let q = 0; q < 7; q++) { const x = 66 + q * 51, yy = y + 58; g.globalAlpha = 1; g.beginPath(); g.arc(x, yy, 18, 0, 7); if (c && q < n) { g.fillStyle = DARK[c][0]; g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(x - 6, yy - 7, 4, 0, 7); g.fill(); } else { g.strokeStyle = c ? 'rgba(238,233,220,0.3)' : 'rgba(238,233,220,0.6)'; g.lineWidth = 2.4; g.stroke(); } }
      const on = c ? (n ? `${n} to go` : 'on the black!') : ''; if (on) this.chalk(up && S.shots > 1 ? on + ' · two shots' : on, 66, y + 106, 28, 'rgba(238,233,220,0.9)', 350, 'left'); else if (up && S.shots > 1) this.chalk('two shots', 66, y + 106, 28, '#eee9dc', 350, 'left'); }
    this.chalk('frames', 424, 112, 20, '#9fd0ff', 90); this.chalk('Winner stays on!', W / 2, 596, 30, '#ff9d9d'); this.tex.needsUpdate = true; }
  dispose() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.tex.dispose(); }
}
