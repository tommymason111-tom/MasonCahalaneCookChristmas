// The on-screen bits (phones, tablets, computers): the objective line, Nan's hangry meter, toasts, the pause
// menu and the end screen. In the headset the same things are shown on the TV and on floating panels instead.

import { openBook, count } from './book.js';
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// (a mouse and a keyboard, not a finger: the words say click, and the buttons show their keys. Not a headset's browser: it points like a mouse but has no keys)
export const KEYS = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches && !/OculusBrowser|Quest/i.test(navigator.userAgent);
export const mine = (t) => KEYS && t ? String(t).replace(/\bTap\b/g, 'Click').replace(/\btap\b/g, 'click').replace(/\btapping\b/g, 'clicking') : t;

export class Hud {
  constructor({ me, mode, onPause }) {
    this.me = me; this.held = false; this.kept = null;
    const root = this.root = document.createElement('div'); root.id = 'hud';
    root.innerHTML = `
      <div id="hud-top">
        <div id="hud-obj" class="chip"></div>
        <div id="hud-meter" class="chip" hidden><span>SPEED</span><div class="mbar"><i id="hud-meter-fill"></i></div></div>
      </div>
      <div id="hud-hangry" class="chip" hidden><div class="hl"><span>🍫 NAN'S HANGRY-O-METER</span><em id="hangry-lvl">HAPPY</em></div><div class="hbar"><i id="hangry-fill"></i></div><div id="hangry-want"></div>
        <div id="hangry-nav" hidden><i id="hangry-arrow"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 2 L21 20 L12 15.5 L3 20 Z" fill="currentColor" stroke="#2a1405" stroke-width="1.4" stroke-linejoin="round"/></svg></i><span id="hangry-navt"></span></div>
        <div id="hangry-hint"></div></div>
      <div id="hud-board" class="chip" hidden></div>
      <button id="hud-pause" class="chip" aria-label="Pause">❚❚</button>
      <div id="hud-toast"></div>
      <div id="hud-pausemenu" hidden><div class="pm"><div class="pm-ico">⏸️</div><h2>Paused</h2><div class="pm-sub" id="pm-sub"></div>
        <button class="primary" data-p="resume">▶ Back to Nan's</button>
        <button data-p="big" hidden>🥧 Go back to normal size</button>
        <button class="row on" data-p="music"><span class="lbl">🎵 Carols</span><span class="sw"></span></button>
        <button class="row on" data-p="mute"><span class="lbl">🔈 Sound</span><span class="sw"></span></button>
        <button class="row on" data-p="headbob"><span class="lbl">🚶 Head bob</span><span class="sw"></span></button>
        <button data-p="hero" hidden>💥 Powers</button>
        <button data-p="book">📖 Book of surprises <em></em></button>
        <div class="two"><button data-p="restart">↻ Restart</button><button data-p="menu">🏠 Menu</button></div></div></div>
      <div id="hud-result" hidden><div class="rs"><div class="pm-ico">🏆</div><h1 id="rs-title"></h1><div id="rs-lines"></div><div class="rs-b"><button class="primary" data-r="again">↻ Play again</button><button data-r="menu">🏠 Main menu</button></div></div></div>`;
    document.body.appendChild(root);
    $('#hud-pause').addEventListener('click', () => onPause());
    this.muted = false;
  }
  show(on) { this.root.classList.toggle('on', on); }
  dispose() { clearTimeout(this._tt); this.root.remove(); document.body.classList.remove('hangry-on', 'paused', 'ui-fling'); }
  setMode(mode) { $('#hud-hangry').hidden = mode !== 'hangry'; document.body.classList.toggle('hangry-on', mode === 'hangry'); $('#hud-board').hidden = true; }
  objective(t) { t = mine(t); const o = $('#hud-obj'); if (o.textContent !== t) o.textContent = t; if (this.vr) this.vr.doing(t); }      // (vr: the headset's cards, when you're in it: vrhouse.js)
  hangry(v, want) { $('#hangry-fill').style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%';
    const lvl = v > 0.75 ? 2 : v > 0.45 ? 1 : 0;
    if (lvl !== this._lvl) { this._lvl = lvl; const h = $('#hud-hangry'); h.classList.toggle('red', lvl === 2); h.classList.toggle('warm', lvl === 1); $('#hangry-lvl').textContent = ['HAPPY', 'PECKISH', 'HANGRY!'][lvl]; }
    const w = $('#hangry-want'); const t = want ? 'Nan wants: ' + want : ''; if (w.textContent !== t) w.textContent = t; }
  // Feed Nan's pointer: an arrow turned the way to go (0 = straight ahead), what it's pointing at and how far; and a hint
  nav(angle, text, hint, hot = false) {
    const n = $('#hangry-nav'), on = angle != null; if (n.hidden === on) n.hidden = !on;
    if (on) { $('#hangry-arrow').style.transform = `rotate(${(angle * 180 / Math.PI).toFixed(0)}deg)`; const t = $('#hangry-navt'); if (t.textContent !== text) t.textContent = text; }
    if (n.classList.contains('nan') !== hot) n.classList.toggle('nan', hot);
    const h = $('#hangry-hint'); if (h.textContent !== (hint || '')) h.textContent = hint || '';
  }
  // Fling the Family's board: the furthest flings so far
  board(rows) { const b = $('#hud-board'); b.hidden = !rows.length; if (!rows.length) return;
    const html = '<div class="bt">📏 FURTHEST</div>' + rows.slice(0, 3).map((r, i) => `<div class="br"><b>${['🥇', '🥈', '🥉'][i]}</b><span>${esc(r.name)}</span><em>${r.foul ? 'NO THROW' : r.d.toFixed(1) + ' m'}</em></div>`).join('');
    if (b.innerHTML !== html) b.innerHTML = html; }
  // how something's done: on your left wrist in the headset (wrist.js), so it's never in front of what you're doing; a few words on the screen otherwise. o: { title, line, small, flat: how it's put on a screen }
  tip(id, o, secs = 5) { if (this.held) { this.kept = [id, o, secs]; return; } const b = this.vr && this.vr.band; if (b) { let l = o.line, s = o.small; if (!s && l.length > 34) { const m = /^(.{8,}?)(?:[.:] | \(|, (?=and |then ))(.+)$/.exec(l); if (m) { l = m[1]; s = m[2].replace(/\)$/, '').replace(/^./, c => c.toUpperCase()); } } b.show(id, { title: o.title, line: l, small: s, pic: o.pic, secs: Math.max(20, secs * 3) }); } else if (!this.vr) this.toast(o.flat || o.line, secs); }
  // (a superhero round's on, hero/round.js: the house's own hints and tips wait till it's over, then the last one's shown. fight(): what the round itself has to say, which is let through)
  hold(on, drop = false) { if (this.held === on) return; this.held = on; const k = this.kept; this.kept = null; if (on) { clearTimeout(this._tt); $('#hud-toast').classList.remove('on'); } else if (k && !drop) this.tip(...k); }
  fight(text, secs) { const h = this.held; this.held = false; this.toast(text, secs); this.held = h; }
  toast(text, secs = 3) { if (this.held) return; if (this.vr) { this.vr.say(text, secs); return; }      // (in the headset the page can't be seen: and measuring it stops everything for a moment)
    const t = $('#hud-toast'); t.textContent = mine(text); t.classList.add('on'); this.placeSoon(); clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.remove('on'), secs * 1000); }
  // toasts never cover a HUD panel: below the lowest panel they'd overlap (the objective, Nan's meter, the board)
  // (measured once the picture's been put up: by then the browser's laid the page out, and asking where things are costs nothing. Asked for there and then, it had to lay it all out again in the
  //  middle of the game's own picture: up to 15 thousandths of a second on a phone, every time there was something to say. It's still fading in, so nobody sees it moved)
  placeSoon() { if (this._pl) return; this._pl = true; requestAnimationFrame(() => setTimeout(() => { this._pl = false; this.placeToast(); }, 0)); }
  placeToast() { const t = $('#hud-toast'); if (t.classList.contains('on')) this.clearOf(t, $('#xpop.on')); }
  // (the same for anything else there's more than one word of: a surprise's pop-up, extras/popup.js, which was asked where it was in the middle of every twelfth picture)
  clearSoon(t) { if (t._cs) return; t._cs = true; requestAnimationFrame(() => setTimeout(() => { t._cs = false; if (t.isConnected) this.clearOf(t); }, 0)); }
  // (t moved down below any of them it'd be over. also: one more to keep clear of: a toast goes under a surprise's pop-up, extras/popup.js)
  clearOf(t, also) { t.style.top = ''; const r0 = t.getBoundingClientRect(); let top = r0.top;
    for (const el of [$('#hud-top'), $('#hud-hangry'), $('#hud-board'), $('#nh-gps'), $('#nh-want.on'), $('#nh-dzb'), $('#satnav'), $('#hint.on'), also]) { if (!el || el.hidden || !el.getClientRects().length) continue; const r = el.getBoundingClientRect(); if (r.height && r.left < r0.right && r.right > r0.left && r.bottom + 8 > top && r.top < top + r0.height) top = r.bottom + 8; }
    if (top !== r0.top) t.style.top = Math.round(top) + 'px'; }
  // the lowest edge of the words along the top, as the view counts it (1 the top, -1 the bottom): the big words in the world keep under it (fx.js). null in the headset.
  // (measured at most every third of a second: only when a word pops up)
  under() { if (document.body.classList.contains('in-vr') || !this.root.offsetParent && !this.root.classList.contains('on')) return null; const now = performance.now(); if (now - (this._ut || -1e9) < 300) return this._u; this._ut = now; let y = 0;
    for (const el of [$('#hud-top'), $('#hud-hangry'), $('#nh-gps'), $('#nh-dzb'), $('#nh-want.on')]) { if (!el || el.hidden || !el.offsetParent) continue; const r = el.getBoundingClientRect(); if (r.height && r.right > innerWidth * 0.4) y = Math.max(y, r.bottom); }
    return this._u = 1 - 2 * Math.min(y + 6, innerHeight * 0.45) / innerHeight; }
  // Fling's speed bar (null hides it); hot: right at the line
  meter(f, hot = false) { const m = $('#hud-meter'), on = f != null; if (m.hidden === on) m.hidden = !on; if (!on) return; $('#hud-meter-fill').style.width = Math.round(f * 100) + '%'; if (m.classList.contains('hot') !== hot) m.classList.toggle('hot', hot); }
  pause(on, act) {
    const m = $('#hud-pausemenu'); m.hidden = !on; if (!on) return;
    const mb = m.querySelector('[data-p="music"]'); if (mb && act.musicOn) mb.classList.toggle('on', !!act.musicOn());
    const sb = m.querySelector('[data-p="mute"]'); sb.classList.toggle('on', !this.muted); sb.querySelector('.lbl').textContent = this.muted ? '🔇 Sound' : '🔈 Sound';
    { const c = count(); m.querySelector('[data-p="book"] em').textContent = `${c.n} of ${c.all}`; }
    { const b = m.querySelector('[data-p="hero"]'), w = act.heroOn ? act.heroOn() : ''; b.hidden = !w; if (w) b.textContent = w; }      // (Jimmy's powers: hero/screen.js)
    if (act.where) $('#pm-sub').textContent = act.where();
    m.querySelector('[data-p="big"]').hidden = !act.big;      // (only while you're tiny: extras/mincepie.js)
    const hb = m.querySelector('[data-p="headbob"]'); if (hb) { hb.hidden = !act.headBob; if (act.headBob) hb.classList.toggle('on', !!act.headBob()); }      // (the view's gentle bob and sway as you walk: off for comfort)
    m.onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p;
      if (k === 'resume') $('#hud-pause').click(); else if (k === 'book') openBook(); else if (k === 'headbob') { if (act.headBob) b.classList.toggle('on', !!act.headBob(!act.headBob())); } else if (k === 'music') { b.classList.toggle('on', !!act.music()); } else if (k === 'mute') { this.muted = !this.muted; act.mute(this.muted); b.classList.toggle('on', !this.muted); b.querySelector('.lbl').textContent = this.muted ? '🔇 Sound' : '🔈 Sound'; } else act[k](); };
  }
  result(title, lines, act) {
    const r = $('#hud-result'); r.hidden = false; $('#rs-title').textContent = title;
    // a burst of confetti behind the card (one go, CSS only)
    r.querySelector('.confetti')?.remove(); const cols = ['#ff5a6e', '#ffd27a', '#5ad6ff', '#6cf09a', '#ffffff', '#c084fc'], cf = document.createElement('div'); cf.className = 'confetti';
    cf.innerHTML = Array.from({ length: 64 }, (_, i) => { const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 240;
      return `<i style="--c:${cols[i % cols.length]};--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d * 0.85 - 70).toFixed(0)}px;--r:${(Math.random() * 1080 - 540).toFixed(0)}deg;--d:${(2.4 + Math.random() * 1.4).toFixed(2)}s;--w:${(Math.random() * 0.25).toFixed(2)}s"></i>`; }).join('');
    r.prepend(cf);
    $('#rs-lines').innerHTML = lines.map(l => `<div class="rl">${esc(l)}</div>`).join('');
    r.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) act[b.dataset.r](); };
  }
  // (looked at eight times a second, not every picture: measuring the page makes the browser lay it all out again there and then)
  update() { if (!this._tt) return; const now = performance.now(); if (now - (this._pt || 0) < 125) return; this._pt = now; if ($('#hud-toast').classList.contains('on')) this.placeSoon(); }
}
