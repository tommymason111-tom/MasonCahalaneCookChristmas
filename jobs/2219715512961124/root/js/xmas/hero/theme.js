// THE SUPERHEROES' MUSIC (H.theme): from the moment a suit's on till time's up it never stops. One tune, written for this game, and each of them has his own way with it (tools/hero_theme.py wrote it down and played it: assets/theme/).
//   while he's changing    a drum roll that goes round and round, however long the suit takes; then a bar that climbs, and the whole band hits the tune as the light clears
//   with the clock on      its shape, over the three and a half minutes: he's here (all of it), it builds, battle, a breather half way with a new turn of the tune, battle, UP a gear for the last minute, everything they've got for
//                          the last thirty seconds, and a proper finish. A new best has a flourish on the end
//   and what he's doing    nobody near: strings and a harp. A fight: the drive and the drums. Off the ground: the choir and the high strings. A jet, a helicopter or a truck blown up: the whole band hits it, on the beat
// HOW: each hero's file is a dozen bits end to end (theme_map.js). The loops are all on the same bars, so any of them can come in or drop out on any bar, over the others: a bar's got ready a moment before it comes, on the sound card's
// own clock, and each loop goes round by itself, so a slow picture in the headset can't be heard. Faster and higher together is the same loops, run faster. Only the ones you can hear are playing; only the hero he is has his music opened up.
// ANYBODY SPEAKING (the family, the narrator, the army's radio, voice chat): it's turned down under them by how loud they are where you are, in the sound itself: nobody has to tell it.
// The house's music box waits while this is on (hushCarols), and it goes by the same switch and the same slider. update(dt) each picture, paused(on), dispose().
import { audioCtx, musicBus, talkBus } from '../../audio.js'; import { hushCarols, otherTune, heroTune } from '../carols.js'; import { fetch } from '../../line.js';
import MAP from './theme_map.js';
const OUT = 0.95, AHEAD = 0.14, BLOCK = 8, FADE = 0.035, HIT = 1.3, HALF = 105, SEMI = Math.pow(2, 1 / 12), LOOPS = ['calm', 'drive', 'drums', 'tune', 'sky', 'turn'];      // (HIT: how long after the suit's on the tune comes in. HALF: seconds left, half way)
const DIR = './assets/theme/', KEY = { mighty: 58, tinsel: 57, snow: 62, sunny: 64 }, clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
const FILES = {}; let mp3 = null;      // (their files, kept as they came: a couple of megabytes for all four)
const plays = () => { if (mp3 === null) try { mp3 = !new Audio().canPlayType('audio/ogg; codecs=opus'); } catch (e) { mp3 = false; } return mp3 ? 'mp3' : 'opus'; };
const file = (id) => FILES[id] || (FILES[id] = fetch(DIR + id + '.' + plays() + '?v=' + MAP[id].v[plays()], { priority: 'low' }).then(r => { if (!r.ok) throw new Error('theme ' + r.status); return r.arrayBuffer(); }).catch(e => { FILES[id] = null; throw e; }));

export class Theme {
  constructor(H) { this.H = H; this.id = null; this.st = 'off'; this.B = null; this.open_ = null; this.out = null; this.on = {}; this.want = {}; for (const k of LOOPS) { this.on[k] = null; this.want[k] = 0; } this.shots = new Set(); this.rate = 1; this.bar = 0; this.next = 0; this.long = 2; this.heat = 0; this.seen = 0; this.big = 0; this.hp = 1; this.turned = false; this.turning = -1; this.lead = 0; this.held = false; this.dead = false; this.end = 0; this.lidAt = 0; this.outAt = -1; this.sun = 0; this.log = null; }
  // the four files, one after another, in the quiet after he's in
  async ahead(ids) { for (const id of ids) { if (this.dead) return; try { await file(id); } catch (e) { return; } await new Promise(r => setTimeout(r, 500)); } }

  // ---- opened up: off to one side, and only ever one hero's
  load(id) {
    if (this.open_ && this.open_.id === id) return this.open_.p; const q = this.open_ = { id, p: null }; this.B = null;
    const go = async (again) => { const ab = await file(id), C = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new C(1, 1, 32000); let b; try { b = await new Promise((ok, no) => { const p = c.decodeAudioData(ab.slice(0), ok, no); if (p && p.catch) p.catch(no); }); } catch (e) { if (again || mp3) throw e; mp3 = true; FILES[id] = null; return go(true); }      // (it says it can, and it can't? The other kind, then)
      if (this.open_ !== q || this.dead) return null; const M = MAP[id]; this.B = { id, b, M, off: b.duration - M.secs > 0.02 ? 1105 / 24000 : 0 }; return this.B; };      // (an mp3 comes out a whisker late, in some browsers: the loops have room round them for it)
    q.p = go(false).catch(e => { console.warn('hero music', e.message || e); if (this.open_ === q) this.open_ = null; return null; }); return q.p; }

  // ---- the desk: loops > lid (a door shut on it: the pause menu, or his suit run down) > duck (somebody's speaking) > out
  wire(c) {
    if (this.out) return true; const mb = musicBus(); if (!mb || !mb.out) return false; const G = (v) => { const g = c.createGain(); g.gain.value = v; return g; }; const o = this.out = G(0), d = this.duck = G(1), l = this.lid = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 20000; l.Q.value = 0.5; l.connect(d); d.connect(o); o.connect(mb.out); this.outAt = -1; this.lidAt = 20000;
    // how loud they are, smoothed out, turned upside down, and laid on the fader
    this.ear = []; const T = talkBus && talkBus(); if (T) { const abs = c.createWaveShaper(), n = 257, a = new Float32Array(n), s = new Float32Array(1025), f = c.createBiquadFilter(), up = G(6), k = c.createWaveShaper(); for (let i = 0; i < n; i++) a[i] = Math.abs(i / 128 - 1); abs.curve = a; f.type = 'lowpass'; f.frequency.value = 2.2; f.Q.value = 0.5; for (let i = 0; i < 1025; i++) { const v = Math.max(0, i / 512 - 1), q = clamp((v - 0.02) / 0.28); s[i] = -0.6 * q * q * (3 - 2 * q); } k.curve = s; const mix = this.tap = G(1); mix.channelCount = 1; mix.channelCountMode = 'explicit'; for (const b of T) b.connect(mix); this.talk = T; mix.connect(abs); abs.connect(f); f.connect(up); up.connect(k); k.connect(d.gain); this.ear.push(mix, abs, f, up, k); }
    return true; }
  unwire(secs = 0.1) { const o = this.out; if (!o) return; const L = [o, this.duck, this.lid, ...this.ear], T = this.talk, tap = this.tap; this.out = this.duck = this.lid = this.talk = this.tap = null; setTimeout(() => { if (T) for (const b of T) try { b.disconnect(tap); } catch (e) { /* gone already */ } for (const n of L) try { n.disconnect(); } catch (e) { /* gone already */ } }, secs * 1000 + 150); }

  // ---- a bit of it: k, from `off` seconds in, at `at`. ring: round and round
  play(c, k, at, off, v, ring, B = this.B, rate = this.rate) {
    const [a, n] = B.M.parts[k], s = c.createBufferSource(), g = c.createGain(), q = { k, s, g, v, B }, t0 = a + B.off; s.buffer = B.b; s.playbackRate.value = rate; s.connect(g); g.connect(this.lid); const at0 = Math.max(c.currentTime + 0.002, at - FADE), late = (at0 - (at - FADE)) * rate;      // (in from a hair before the beat, so its first note's all there)
    if (ring) { s.loop = true; s.loopStart = t0; s.loopEnd = t0 + n; s.start(at0, t0 + (((off - FADE * rate + late) % n) + n) % n); } else { const o = off ? off - FADE * rate + late : 0; s.start(Math.max(c.currentTime + 0.002, off ? at0 : at), t0 + o, n - o); }
    if (ring || off) { g.gain.setValueAtTime(0, at0); g.gain.linearRampToValueAtTime(v, at0 + FADE); } else g.gain.value = v; if (!ring) this.shots.add(q); s.onended = () => { this.shots.delete(q); s.disconnect(); g.disconnect(); }; return q; }
  fade(q, at, secs) { if (!q) return; const g = q.g.gain; try { g.cancelScheduledValues(at); g.setTargetAtTime(0, at, secs / 3.5); q.s.stop(at + secs * 1.6); } catch (e) { /* finished already */ } }
  all(at, secs) { for (const k of LOOPS) { this.fade(this.on[k], at, secs); this.on[k] = null; } this.fade(this.roll, at, secs); this.roll = null; }
  set(c, k, v, at) { const q = this.on[k]; if (v < 0.02) { if (q) { this.fade(q, at, k === 'drums' || k === 'drive' ? 0.3 : 0.6); this.on[k] = null; } return; } if (!q) { const n = this.B.M.parts[k][1]; this.on[k] = this.play(c, k, at, (this.bar * this.len) % n, v, true); return; } if (Math.abs(q.v - v) < 0.02) return; q.v = v; q.g.gain.setTargetAtTime(v, Math.max(c.currentTime, at - 0.03), 0.035); }
  get len() { return 240 / this.B.M.bpm; }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    const H = this.H, R = H.round, c = audioCtx(); if (this.dead || !c || c.state !== 'running') return; const now = c.currentTime, yes = !H.o.carols || H.o.carols.on, id = yes ? H.busy || H.on : null; heroTune.on = !!id;
    if (!id) { if (this.st !== 'off') this.stop(1.3); if (!this.asked && yes && H.still !== false && (this.idle = (this.idle || 0) + dt) > 5) { this.asked = true; this.ahead(Object.keys(MAP)); } return; } if (!this.wire(c)) return; hushCarols(1.5, true);
    this.level(c, now); if (H.busy) { if (this.st !== 'hold' || this.id !== H.busy) this.hold(c, now, H.busy); if (!this.roll && this.B && this.B.id === this.id) this.roll = this.play(c, 'hold', now + 0.04, 0, 1, true); return; }
    // he's in it. (Straight there, or he's changed his mind and stayed as he was)
    if (this.st === 'off' || this.id !== H.on) this.hold(c, now, H.on); if (this.st === 'hold') { this.t = (this.t || 0) + dt; if (!this.B || this.B.id !== this.id) { if (this.t > 0.7 && !this.fan) { this.fan = true; this.fanfare(c, now + 0.03); } return; } this.rise(c, now); return; }
    this.look(dt, R); if (this.st === 'end') { if (R.st !== 'end' && R.st !== 'off') { this.rise(c, now); return; } if (now > this.end) this.begin(c, now + 0.15, true); return; }      // (go again: up it comes again)
    if (R.st === 'end' && !this.over) { this.finish(c, now, R); return; } if (R.st !== 'end' && this.over) { this.over = false; if (R.st !== 'off') { this.all(now, 0.5); this.rise(c, now); return; } }
    if (this.boom && now > this.boomAt) { this.boom = false; this.boomAt = now + 1.2; const b = this.len / 8 / this.rate, k = Math.ceil((now + 0.05 - this.next) / b); this.play(c, 'hit', this.next + k * b, 0, 0.9, false); }
    while (now > this.next - AHEAD) { if (now < this.next + this.len / this.rate * 0.5) this.plan(c, R); else this.skip(R); this.next += this.len / this.rate; this.bar++; } }
  // (how loud, and is there a door shut on it)
  level(c, now) { const v = this.held ? 0.42 : now < otherTune() ? 0 : 1, f = this.held ? 650 : this.H.raid && this.H.raid.spent ? 1100 : 20000; if (v !== this.outAt) { this.out.gain.setTargetAtTime(OUT * v, now, this.outAt < 0 ? 0.01 : 0.12); this.outAt = v; } if (f !== this.lidAt) { this.lid.frequency.setTargetAtTime(f, now, f > this.lidAt ? 0.25 : 0.1); this.lidAt = f; } }
  // what's going on. heat: 0 nobody about, 1 in the thick of it
  look(dt, R) {
    const H = this.H, A = H.raid, B = H.body; let near = 0; if (A.fighting) for (let i = 0; i < A.L.length; i++) { const f = A.L[i].f; if (f && f.d2 < 900) near++; } if (A.hp < this.hp - 0.01) this.heat += 0.35; this.hp = A.hp;
    if (R.beaten !== this.seen) { if (R.beaten > this.seen) this.heat += 0.4; this.seen = R.beaten; let n = 0; for (const [K, k] of R.tally) if (K[2] >= 400) n += k; if (n > this.big) this.boom = true; this.big = n; } this.heat = Math.max(near ? Math.min(1, 0.55 + near * 0.12) : 0, Math.min(1.2, this.heat) * Math.exp(-dt / 9));
    this.air = B.air !== 'walk' && !B.grounded ? (this.air || 0) + dt : 0; if (this.air > 0.3) this.up = 2.5; else this.up = Math.max(0, (this.up || 0) - dt); const v = B.vel; this.fast = this.air > 0 && v.x * v.x + v.y * v.y + v.z * v.z > 400; }

  hold(c, now, id) { this.all(now, 0.45); this.st = 'hold'; this.id = id; this.t = 0; this.fan = this.over = false; this.rate = 1; this.load(id); if (this.B && this.B.id === id) this.roll = this.play(c, 'hold', now + 0.05, 0, 1, true); }
  // up to the tune: it's there HIT seconds from now
  rise(c, now) { const n = this.len, h = Math.min(HIT, n), at = now + h; this.rate = 1; this.all(now + 0.04, 0.12); for (const q of this.shots) this.fade(q, now, 0.4); this.play(c, 'rise', now + 0.02, n - h + 0.02, 0.95, false); this.begin(c, at, false); }
  // from the top. soft: it's all over, and he's stood looking at his score
  begin(c, at, soft) { const R = this.H.round; this.st = 'on'; this.over = soft || R.st === 'end'; this.rate = 1; this.bar = 0; this.next = at; this.turned = false; this.turning = -1; this.lead = 0; this.boom = false; this.boomAt = at; this.seen = R.beaten; this.big = 0; for (const [K, k] of R.tally) if (K[2] >= 400) this.big += k; }

  // THE NEXT BAR: what's in it. (bar: how many since the top; next: when it starts)
  gear(R) { return R.st !== 'run' || this.over ? 1 : R.left < 30 + this.len * 1.5 ? SEMI * SEMI : R.left < 60 + this.len * 1.5 ? SEMI : 1; }
  part(R) {      // (which eight bars it's on, and is it time for the new turn)
    const b = this.bar % BLOCK, n = Math.floor(this.bar / BLOCK); if (b) return n; this.lead = n; if (this.turning >= 0 && n > this.turning) this.turning = -1; const half = this.len * BLOCK / 2;
    if (R.st === 'run' && !this.over) { if (!this.turned && n > 0 && R.left < HALF + half && R.left > 60 + half * 1.4) { this.turned = true; this.turning = n; } } else if (n > 0 && n % 4 === 3) this.turning = n; return n; }
  skip(R) { this.part(R); }
  plan(c, R) {
    const W = this.want, at = this.next, n = this.part(R), b = this.bar % BLOCK, h = clamp(this.heat), run = R.st === 'run' && !this.over, up = this.up > 0, odd = n % 2 === 1; for (const k of LOOPS) W[k] = 0;
    if (b % 4 === 0) { const g = this.gear(R); if (Math.abs(g - this.rate) > 0.001) { const more = g > this.rate; this.rate = g; for (const k of LOOPS) if (this.on[k]) this.on[k].s.playbackRate.setValueAtTime(g, at); if (more) this.play(c, 'hit', at, 0, 0.8, false); } }      // (up a gear: quicker and higher, both at once, from the top of a line)
    const flat = run && this.rate > SEMI + 0.01, last = run && this.rate > 1.001;
    if (this.turning === n) { W.turn = 1; W.drums = b < 4 ? (h > 0.6 ? 0.4 : 0) : run ? 0.55 + 0.4 * h : 0.35; }
    else if (this.over) W.calm = 0.8;
    else if (n === 0) { W.tune = 1; W.drive = 0.95; W.drums = 0.9; }      // (he's here)
    else if (flat) { W.drive = W.drums = 1; W.tune = odd ? 0.6 : 1; W.sky = odd ? 1 : 0.65; }
    else if (last) { W.drive = 1; W.drums = 0.95; W.tune = odd ? (up ? 0.5 : 0) : 1; W.sky = odd ? 1 : up ? 0.6 : 0.3; }
    else if (run) { const k = R.left > 160 ? 0.8 : 1; W.drive = k * (0.6 + 0.4 * h); W.drums = k * (0.45 + 0.55 * h); if (up) { W.sky = 1; W.tune = odd ? 0 : 0.7; } else if (odd) { if (h > 0.35) W.sky = 0.9; else W.calm = 1; } else W.tune = 0.78 + 0.22 * h; }
    else if (h > 0.3) { W.drive = 0.7 + 0.3 * h; W.drums = 0.5 + 0.5 * h; if (odd || up) W.sky = 0.9; else W.tune = 0.9; }
    else if (up) { W.calm = 0.75; W.sky = 0.95; if (this.fast) { W.drive = 0.6; W.drums = 0.4; if (!odd) W.tune = 0.75; } }
    else { W.calm = 1; if (odd) W.drive = 0.28; }
    for (const k of LOOPS) this.set(c, k, W[k], at); if (this.log) this.log.push([+(at - this.log.t0).toFixed(3), this.bar, +this.rate.toFixed(3), LOOPS.filter(k => W[k] > 0).map(k => k + ' ' + W[k].toFixed(2)).join(', ')]); }

  // TIME'S UP: on the next half beat, whatever they were in the middle of
  finish(c, now, R) { const r = this.rate, b = this.len / 8 / r, at = this.next + Math.ceil((now + 0.06 - this.next) / b) * b, one = this.len / 4 / r, P = this.B.M.parts; this.all(at - 0.02, 0.12); for (const q of this.shots) if (q.k !== 'finish') this.fade(q, at - 0.02, 0.15); this.play(c, 'finish', at, 0, 1, false); let end = at + P.finish[1] / r; if (R.isBest) { const t = at + one * 6.9 + 0.35; this.play(c, 'best', t, 0, 1, false); end = t + P.best[1] / r; } this.st = 'end'; this.over = true; this.end = end + 0.4; if (this.log) this.log.push([+(at - this.log.t0).toFixed(3), 'finish' + (R.isBest ? ', a new best' : '')]); }

  // the suit's off: away it goes, and the music box comes back
  stop(secs = 1.3) { const c = audioCtx(); heroTune.on = false; if (this.st === 'off') return; this.st = 'off'; this.id = null; this.over = false; if (c && this.out) { const t = c.currentTime; this.all(t, secs); for (const q of this.shots) this.fade(q, t, secs); hushCarols(secs * 0.8, true); this.unwire(secs * 1.7); } this.open_ = null; this.B = null; }
  paused(on) { this.held = !!on; if (this.st === 'off' || !this.out) return; const c = audioCtx(); if (!c) return; hushCarols(on ? 36000 : 1.5, true); this.level(c, c.currentTime); }
  dispose() { this.stop(0.3); this.dead = true; this.B = this.open_ = null; }

  // (it isn't here yet, on a slow line: the start of the tune on a horn or two of its own, so he's never put a suit on to nothing)
  fanfare(c, at) { const k = KEY[this.id] || 58, L = this.id === 'snow' ? [[7, 0, 0.4], [3, 0.42, 0.14], [5, 0.58, 0.28], [-2, 0.88, 0.28], [0, 1.18, 1.5]] : [[0, 0, 0.34], [4, 0.36, 0.12], [2, 0.5, 0.24], [9, 0.76, 0.26], [7, 1.04, 1.5]], f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.connect(this.lid);
    for (const [m, t, d] of L) for (const [o, v, e] of [[0, 0.09, -5], [0, 0.09, 6], [-12, 0.08, 0], ...(t > 1 ? [[-5, 0.05, 3], [this.id === 'snow' ? 3 : -3, 0.05, -4]] : [])]) { const s = c.createOscillator(), g = c.createGain(), t0 = at + t; s.type = 'sawtooth'; s.frequency.value = 440 * Math.pow(2, (k + m + o - 69) / 12); s.detune.value = e; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.04); g.gain.setTargetAtTime(v * 0.7, t0 + 0.05, 0.1); g.gain.setTargetAtTime(0, t0 + d, 0.06); s.connect(g); g.connect(f); s.start(t0); s.stop(t0 + d + 0.4); s.onended = () => g.disconnect(); } setTimeout(() => f.disconnect(), 4000); }
}
