// THE CHASE, PLAYED: the tune's in show_tune.js. A helper thread makes its pieces once (a few seconds of its own time, none of the game's), and they're laid out here on the sound
// card's own clock, seven seconds at a time and four and a half ahead, by a timer: not by the pictures. So a slow picture in a headset can't make it stutter.
//
//   ready(max)            the first few pieces are in (or that many seconds have gone by: whatever's late joins in on the next beat after it comes)
//   start() stop()        off it goes, the carols fading out under it; and away again, the carols back as they were
//   level(stars, lost)    which of it you hear: drums, bass, guitars and bells to begin with; the tune, the strings and the stabs as the stars go up; bells and a thud through the wall when they've lost you
//   fall(secs)            the end of the dream: it runs down like a record with the plug pulled out
import { audioCtx, musicBus } from '../../audio.js';
import { hushCarols } from '../carols.js';
import { tune } from './show_tune.js';

const ORDER = 'dA gA p dB sA gB lB sB lA dC gC lC sC x dD gD sD gU lU sU gE lE sE'.split(' '), FIRST = 4, LEAD = 4.5, OUT = 0.7;
const MIX = { d: 0.62, g: 0.42, p: 0.42, l: 0.46, s: 0.62, x: 0.34 };      // (d drums, g bass and guitars, p sleigh bells, l the tune, s strings and stabs, x more drums)
const HOW = { lost: { d: 0.5, g: 0.85, p: 0.7, l: 0, s: 0, x: 0 }, 1: { d: 0.95, g: 0.95, p: 0.45, l: 0.6, s: 0, x: 0 }, 2: { d: 1, g: 1, p: 0.7, l: 0.85, s: 0.55, x: 0 }, 3: { d: 1, g: 1, p: 1, l: 1, s: 1, x: 0 }, 4: { d: 1, g: 1, p: 1, l: 1, s: 1.1, x: 0.6 }, 5: { d: 1, g: 1, p: 1, l: 1, s: 1.2, x: 1 } };

export class Chase {
  // carols: the music box (whose on / off switch this goes by too). paused(): is the pause menu up?
  constructor(carols, paused = () => false, own = null) { this.carols = carols; this.paused = paused; this.own = own; this.T = tune(); this.parts = {}; this.n = 0; this.worker = this.timer = this.out = null; this.live = new Set(); this.late = []; this.how = '1'; this.going = this.falling = false; this.vol0 = null; this.k = 1; this.asked = null; this.dead = false; }
  now() { const c = this.own ? this.own.ctx : audioCtx(); return c || null; }

  // ---- its pieces
  load() { if (this.asked) return this.asked; return this.asked = new Promise((ok) => { this.ok = ok; const got = (p) => { if (this.dead) return; const b = new AudioBuffer({ length: p.data.length, sampleRate: p.rate, numberOfChannels: 1 }); b.copyToChannel(p.data, 0); this.parts[p.name] = { b, bars: p.bars }; if (++this.n === FIRST) ok(); if (this.n === ORDER.length) this.quit(); };
      const here = () => { this.quit(); const L = ORDER.filter(k => !this.parts[k]), go = () => { if (this.dead || !L.length) return; got(this.T.make(L.shift())); this.slow = setTimeout(go, 400); }; go(); };      // (no helper threads: one at a time, with a breath between)
      try { const src = `onmessage = (e) => { const T = (${tune})(); for (const k of e.data) { const p = T.make(k); postMessage(p, [p.data.buffer]); } };`, url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = this.worker = new Worker(url); URL.revokeObjectURL(url); w.onmessage = (e) => got(e.data); w.onerror = (e) => { console.warn('dream: the band', e.message || e); here(); }; w.postMessage(ORDER); } catch (e) { here(); } }); }
  quit() { if (this.worker) { this.worker.onmessage = this.worker.onerror = null; this.worker.terminate(); this.worker = null; } clearTimeout(this.slow); }
  ready(max = 2.5) { return Promise.race([this.load(), new Promise(r => setTimeout(r, max * 1000))]); }

  // ---- the desk: a fader for each of them, and two that thud through the wall when you've got away
  wire(c) {
    const G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, F = (f, to) => { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = 0.6; b.connect(to); return b; }, P = (v, to) => { if (!c.createStereoPanner) return to; const p = c.createStereoPanner(); p.pan.value = v; p.connect(to); return p; };
    const bus = this.own ? this.own.out : (musicBus() || {}).out; if (!bus) return false; this.out = G(0, bus); this.lid = F(20000, this.out); this.wall = F(20000, this.lid); const L = this.lay = {}, H = HOW[this.how]; for (const k in MIX) L[k] = G(MIX[k] * H[k]);
    L.d.connect(this.wall); L.g.connect(this.wall); L.l.connect(this.lid); L.p.connect(P(0.3, this.lid)); L.x.connect(P(-0.25, this.lid)); L.s.connect(P(-0.55, this.lid)); const D = c.createDelay(0.05); D.delayTime.value = 0.013; L.s.connect(D); D.connect(P(0.55, this.lid)); return true;      // (the strings are all round you: a touch later on the right)
  }
  level(stars, lost) { const h = lost ? 'lost' : String(Math.max(1, Math.min(5, stars | 0))); if (h === this.how) return; const up = !lost && this.how !== 'lost' && h > this.how; this.how = h; const c = this.now(); if (!this.out || !c || this.falling) return; const t = c.currentTime, H = HOW[h]; for (const k in MIX) this.lay[k].gain.setTargetAtTime(MIX[k] * H[k], t, lost ? 0.9 : up ? 0.12 : 0.4); this.wall.frequency.setTargetAtTime(lost ? 420 : 20000, t, lost ? 0.5 : 0.12); }

  start() { if (this.going) this.stop(); this.load(); this.going = true; this.falling = false; this.u = 0; this.t0 = null; this.k = -1; this.vol0 = this.carols ? this.carols.vol : null; this.began = performance.now(); this.timer = setInterval(() => this.tick(), 250); this.tick(); }
  tick(lead = LEAD) { const c = this.now(); if (!this.going || !c) return;
    // the music box gives way over a couple of seconds, and keeps out of it
    if (this.vol0 != null && !this.falling) { const k = 1 - (performance.now() - this.began) / 1800; if (k > 0.1) this.carols.vol = this.vol0 * k; else { this.carols.vol = this.vol0 * 0.1; hushCarols(1.2); } }
    if (!this.out && !this.wire(c)) return; const now = c.currentTime, T = this.T, k = this.carols && !this.carols.on ? 0 : this.paused() ? 0.42 : 1; if (this.falling) return;
    if (k !== this.k) { this.out.gain.setTargetAtTime(OUT * k, now, this.k < 0 ? 0.01 : 0.12); this.lid.frequency.setTargetAtTime(k === 0.42 ? 650 : 20000, now, 0.1); this.k = k; }
    // a bar of drums to pick it up, then round and round
    if (this.t0 == null) { this.t0 = now + 0.12 + T.BAR; if (this.parts.dB) this.play('dB', this.t0 - 4 * T.BAR, this.t0 - T.BAR); else this.t0 = now + 0.12; }
    for (let q; (q = this.t0 + this.u * T.UNIT) < now + lead; this.u++) { if (q + T.UNIT < now) continue; for (const n of T.SONG[this.u % T.SONG.length]) this.want(n, q, now); for (const n of ['p', 'x']) { this.want(n, q, now); this.want(n, q + T.UNIT / 2, now); } }
    for (let i = this.late.length - 1; i >= 0; i--) { const [n, q] = this.late[i]; if (now > q + T.bars(n) * T.BAR - T.BAR) this.late.splice(i, 1); else if (this.parts[n]) { this.late.splice(i, 1); this.want(n, q, now); } } }
  want(n, q, now) { if (!this.parts[n]) { this.late.push([n, q]); return; } const beat = this.T.BAR / 4; this.play(n, q, q > now + 0.05 ? q : q + Math.ceil((now + 0.08 - q) / beat) * beat); }
  // (n as if it had begun at q, heard from `at`)
  play(n, q, at) { const c = this.now(), p = this.parts[n], s = c.createBufferSource(), off = Math.max(0, at - q); if (off > p.b.duration - 0.05) return; s.buffer = p.b; s.connect(this.lay[n[0]]); s.start(at, off); this.live.add(s); s.onended = () => { this.live.delete(s); s.disconnect(); }; }

  fall(secs = 1.8) { const c = this.now(); if (!this.going || this.falling || !this.out || !c) return; this.falling = true; const t = c.currentTime; for (const s of this.live) { s.playbackRate.setValueAtTime(1, t); s.playbackRate.exponentialRampToValueAtTime(0.22, t + secs); try { s.stop(t + secs + 0.05); } catch (e) {} } this.out.gain.cancelScheduledValues(t); this.out.gain.setTargetAtTime(0, t + secs * 0.55, secs * 0.16); this.lid.frequency.cancelScheduledValues(t); this.lid.frequency.setValueAtTime(9000, t); this.lid.frequency.exponentialRampToValueAtTime(260, t + secs); }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.going = this.falling = false; this.late.length = 0; if (this.vol0 != null) { this.carols.vol = this.vol0; this.vol0 = null; hushCarols(0.6); } this.how = '1';
    const c = this.now(), o = this.out; if (!o || !c) return; const t = c.currentTime, all = [...this.live]; o.gain.cancelScheduledValues(t); o.gain.setTargetAtTime(0, t, 0.07); for (const s of all) try { s.stop(t + 0.4); } catch (e) {} this.live.clear(); this.out = null; const L = [o, this.lid, this.wall, ...Object.values(this.lay)]; this.lay = this.lid = this.wall = null; setTimeout(() => { for (const n of [...all, ...L]) try { n.disconnect(); } catch (e) {} }, 700); }
  dispose() { this.stop(); this.dead = true; this.quit(); this.parts = {}; if (this.ok) this.ok(); }
}
