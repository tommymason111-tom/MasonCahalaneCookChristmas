// A little music box in the corner: public-domain carols played note by note on a synthesised bell (nothing recorded,
// no audio files). Quiet, through the game's music bus, and switched off in the pause menu.
//
// AND IT FOLLOWS WHAT YOU'RE DOING (music_follow.js reads the game and says how): the same carol, but faster, with more of a band behind it, and up a key.
//   follow({ pace, tension, lift, soft, ride, clock })   how it's to be now. It eases there by itself, and back to the plain music box if nobody's said for half a second
//       pace     how fast (1; at most 1.7)            tension  0 .. 1: a plucked bass comes in, then chords on the off beat, then sleigh bells
//       lift     up this many semitones (it changes at the start of a bar)     soft 0 .. 1: quieter      ride 0 .. 1: sleigh bells whatever the tension      clock 0 .. 1: tick, tock
//   climb(k)      a run-up: the carol gives way to notes climbing and quickening with k (0 .. 1). 0: that's it, back to the carol
//   hang(on)      somebody's in the air: a held shimmer, for as long as they are
//   play(name)    'treat' a little run of bells on top    'tada' 'tadaBig' 'win' (after the brass)    'wah' oh dear    'droop' down, down, down. False if it isn't to be heard
// Each note's one looping wave (made once, a sixteenth of a second's work) and one gain, and it's unplugged when it's done: Safari never lets go of anything left plugged in.
import { audioCtx, musicBus, rush } from '../audio.js';

// [midi note, beats] (0 = a rest)
const TUNES = {
  'Jingle Bells': { bpm: 200, n: [[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,0.5],[64,4],[65,1],[65,1],[65,1.5],[65,0.5],[65,1],[64,1],[64,1],[64,0.5],[64,0.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],
    [64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,0.5],[64,4],[65,1],[65,1],[65,1.5],[65,0.5],[65,1],[64,1],[64,1],[64,0.5],[64,0.5],[67,1],[67,1],[65,1],[62,1],[60,4],[0,2]] },
  'Deck the Halls': { bpm: 170, n: [[67,1.5],[65,0.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,0.5],[64,0.5],[65,0.5],[62,0.5],[64,1.5],[62,0.5],[60,1],[59,1],[60,2],
    [67,1.5],[65,0.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,0.5],[64,0.5],[65,0.5],[62,0.5],[64,1.5],[62,0.5],[60,1],[59,1],[60,2],[0,2]] },
  'We Wish You a Merry Christmas': { bpm: 180, n: [[60,1],[65,1],[65,0.5],[67,0.5],[65,0.5],[64,0.5],[62,1],[62,1],[62,1],[67,1],[67,0.5],[69,0.5],[67,0.5],[65,0.5],[64,1],[60,1],[60,1],[69,1],[69,0.5],[70,0.5],[69,0.5],[67,0.5],[65,1],[62,1],[60,0.5],[60,0.5],[62,1],[67,1],[64,1],[65,3],[0,2]] },
  'Silent Night': { bpm: 110, n: [[67,1.5],[69,0.5],[67,1],[64,3],[67,1.5],[69,0.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3],[69,2],[69,1],[72,1.5],[71,0.5],[69,1],[67,1.5],[69,0.5],[67,1],[64,3],[0,2]] },
};
// the chords under them: [chord, beats]. pick: beats before the first bar; bar: beats in one; key: how far up its home note is from C
const BAND = {
  'Jingle Bells': { bar: 4, ch: 'C4 C4 C4 C4 F4 C4 D7:4 G4 C4 C4 C4 C4 F4 C4 G7:4 C4' },
  'Deck the Halls': { bar: 4, ch: 'C4 C4 G7:2 C2 G2 C2 C4 C4 G7:2 C2 G2 C2' },
  'We Wish You a Merry Christmas': { bar: 3, pick: 1, key: 5, ch: 'F3 Bb3 G7:3 C3 A7:3 Dm3 Gm2 C7:1 F3' },
  'Silent Night': { bar: 3, ch: 'C3 C3 C3 C3 G7:3 G7:3 C3 C3 F3 F3 C3 C3' },
};
const CHORD = { C: [48, 55, 60, 64], G: [43, 55, 59, 62], G7: [43, 53, 59, 62], F: [53, 53, 57, 60], D7: [50, 54, 57, 60], A7: [45, 55, 57, 61], Dm: [50, 53, 57, 62], Gm: [43, 55, 58, 62], C7: [48, 52, 58, 60], Bb: [46, 53, 58, 62] };      // (its lowest note, and three to pluck)
const ORDER = Object.keys(TUNES);
export const carol = (name) => ({ ...TUNES[name], ...BAND[name], chords: CHORD });      // (for the carol singers out by the road: folk/out_sound.js)
// each written out in half beats: what's played there, the chord it's over, and where in the bar it is
const SCORE = ORDER.map(name => { const T = TUNES[name], B = BAND[name], pick = (B.pick || 0) * 2, at = [], ch = []; let q = 0; for (const [m, b] of T.n) { at[q] = [m, b]; q += b * 2; } let c = pick; for (const s of B.ch.split(' ')) { const [, n, l] = /^([A-G]b?m?7?):?(\d)$/.exec(s), k = l * 2; for (let i = 0; i < k; i++) ch[c + i] = { c: CHORD[n], first: !i }; c += k; } return { name, bpm: T.bpm, len: q, at, ch, pick, bar: B.bar * 2, key: B.key || 0 }; });
// (somebody's playing a tune of their own: the music box waits this many seconds, then carries on where it was)
// (hero: it's the superheroes' music that's asking: hero/theme.js. otherTune: till when anybody else has the floor, so that one keeps quiet as well; heroTune.on: it's playing, so nobody strikes up outside)
let quiet = 0, other = 0; export const hushCarols = (secs, hero = false) => { const c = audioCtx(); if (c) { quiet = c.currentTime + secs; if (!hero) other = quiet; } }, otherTune = () => other, heroTune = { on: false };

// ---------------------------------------------------------------- what it's played on
const ROUND = 100, LEN = 16384;      // (exactly a hundred times round, so it loops without a join: 3.01 and a half come out whole as well)
// (each is made a bit at a time: every yield is somewhere it can stop for the next picture)
const wave = function* (ctx, parts) { const b = ctx.createBuffer(1, LEN, ctx.sampleRate), d = b.getChannelData(0); for (const [mul, a] of parts) { const w = 2 * Math.PI * Math.round(mul * ROUND) / LEN, k = 2 * Math.cos(w); let s1 = 0, s2 = -Math.sin(w); for (let i = 0; i < LEN; i++) { if (!(i & 4095)) yield; d[i] += a * s1; const s = k * s1 - s2; s2 = s1; s1 = s; } } return b; };
const hit = function* (ctx, secs, f) { const n = Math.ceil(secs * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let was = 0; for (let i = 0; i < n; i++) { if (!(i & 511)) yield; const r = Math.random() * 2 - 1; d[i] = f(i / ctx.sampleRate, r - was) * Math.min(1, i / 40) * Math.min(1, (n - i) / 200); was = r; } return b; };
const TAU = Math.PI * 2, TRI = 8 / (Math.PI * Math.PI);
const KIT = {
  bell: (c) => wave(c, [[1, 1], [2, 0.35], [3.01, 0.12 * TRI], [9.03, -0.12 * TRI / 9], [15.05, 0.12 * TRI / 25], [0.5, 0.25]]),      // (a music box: a bright bell with a soft low note under it)
  pluck: (c) => wave(c, [[1, 1], [2, 0.55], [3, 0.3], [4, 0.16], [5, 0.09], [6, 0.05]]),
  shake: (c) => hit(c, 0.17, (t, r) => { let s = r * 0.32 * Math.exp(-t * 46); for (const [f, a] of [[3910, 0.30], [5130, 0.34], [6240, 0.26], [7480, 0.18], [9010, 0.12]]) s += a * Math.sin(TAU * f * t) * Math.exp(-t * 27); return s; }),
  tick: (c) => hit(c, 0.07, (t) => Math.sin(TAU * 1850 * t) * Math.exp(-t * 85) + 0.45 * Math.sin(TAU * 3170 * t) * Math.exp(-t * 130)),
};
const CALM = { pace: 1, tension: 0, lift: 0, soft: 0, ride: 0, clock: 0 }, SLOW = { pace: 0.4, tension: 0.55, soft: 0.8, ride: 0.5, clock: 0.4 }, MOST = 1.7, AHEAD = 0.6;
const over = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

export class Carols {
  constructor() { this.on = true; this.ti = Math.floor(Math.random() * ORDER.length); this.b = 0; this.next = 0; this.vol = 0.16; this.want = { ...CALM }; this.is = { ...CALM }; this.key = 0; this.heard = -9; this.was = 0; this.live = new Set(); this.bus = null; this.kit = null; this.till = 0; this.run = 0; this.runs = null; this.air = false; this.io = null; }
  get title() { return ORDER[this.ti]; }
  toggle(on = !this.on) { this.on = on; if (!on) this.cut(); return on; }
  follow(o) { const W = this.want; for (const k in CALM) W[k] = o[k] ?? CALM[k]; W.pace = Math.max(0.7, Math.min(MOST, W.pace)); const c = this.now(); this.heard = c ? c.now : -9; }

  // the clock, and where it goes (io: a test's own, rendered without being listened to)
  now() { if (this.io) return this.io; const ctx = audioCtx(); if (!ctx || ctx.state !== 'running') return null; const mb = musicBus(); return mb && mb.out ? { ctx, out: mb.out, now: ctx.currentTime, quiet } : null; }
  get able() { const c = this.now(); return c && this.on && !(c.now < (c.quiet || 0)) ? c : null; }
  // everything it's got going fades, and what it was about to play isn't
  cut(secs = 0.05) { const B = this.bus, c = this.now(); if (!B) return; this.bus = null; const L = [...this.live]; this.live.clear(); const end = () => { for (const n of L) { n.s.onended = null; try { n.s.stop(); } catch (e) {} n.s.disconnect(); n.g.disconnect(); } B.disconnect(); }; if (!c) { end(); return; } B.gain.setTargetAtTime(0, c.now, secs); for (const n of L) try { n.s.stop(c.now + secs * 6); } catch (e) {} if (!this.io) setTimeout(end, secs * 6000 + 200); }
  sound(c, buf, rate, t, vol, secs, { attack = 0.01, loop = true, bend = null } = {}) {
    if (!(vol > 0.0004)) return; const { ctx } = c; if (!this.bus) { this.bus = ctx.createGain(); this.bus.connect(c.out); }
    const s = ctx.createBufferSource(), g = ctx.createGain(), n = { s, g }; s.buffer = buf; s.loop = loop; s.playbackRate.setValueAtTime(rate, bend ? t : 0); if (bend) for (const [at, r] of bend) s.playbackRate.linearRampToValueAtTime(rate * r, t + at); s.connect(g); g.connect(this.bus);
    if (loop) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + secs); s.start(t); s.stop(t + secs + 0.05); } else { g.gain.value = vol; s.start(t); }
    this.live.add(n); s.onended = () => { this.live.delete(n); s.disconnect(); g.disconnect(); };
  }
  // (one: only a thousandth of a second of it just now, and nothing back till they're all made. All four held up the first picture of the headset's hallway, and even one at a time each was a late one)
  has(c, one = false) { const K = this.kit && this.kit.ctx === c.ctx ? this.kit : (this.kit = { ctx: c.ctx, f0: ROUND * c.ctx.sampleRate / LEN, todo: Object.keys(KIT) }); const t0 = one ? performance.now() : 0; while (K.todo.length) { const k = K.todo[0], r = (K.job || (K.job = KIT[k](c.ctx))).next(); if (r.done) { K[k] = r.value; K.job = null; K.todo.shift(); } if (one && performance.now() - t0 > 1) return null; } return K; }
  rate(m) { return 440 * Math.pow(2, (m - 69) / 12) * (1 + (rush.beat - 1) * 0.5) / this.kit.f0; }
  bell(c, m, t, secs, vol = 1, o) { this.sound(c, this.kit.bell, this.rate(m), t, this.vol * vol, secs, o); }
  pluck(c, m, t, secs, vol, o) { this.sound(c, this.kit.pluck, this.rate(m), t, this.vol * vol, secs, { attack: 0.006, ...o }); }
  shake(c, t, vol, r = 1) { this.sound(c, this.kit.shake, r, t, this.vol * vol, 0, { loop: false }); }

  // called every picture: works out the next few notes ahead of time
  update() {
    const c = this.able; if (!c) { if (this.bus) this.cut(0.1); return; }
    const { now } = c, dt = Math.max(0, Math.min(0.25, now - this.was)), M = this.is, W = now - this.heard < 0.5 ? this.want : CALM; this.was = now; for (const k in SLOW) M[k] += (W[k] - M[k]) * (1 - Math.exp(-dt / SLOW[k])); if (!this.has(c, !this.io)) return;
    if (now - this.heard >= 0.5) { this.run = 0; this.air = false; }
    if (this.air) { this.shimmer(c); return; } if (this.runs || this.run > 0.12) { this.running(c, dt); return; }
    if (this.next < now) this.next = now + 0.1; if (this.next < this.till) this.next = this.till;
    for (let n = 0; n < 12 && this.next < now + AHEAD; n++) this.half(c, W);      // (by the time it was when we started: read again after each note, on something so slow a note took longer to make than to play, it never caught up and never stopped)
  }
  // half a beat of it: the tune, and whoever's playing along
  half(c, W) {
    const T = SCORE[this.ti], M = this.is, t = this.next, b = this.b, spb = 60 / (T.bpm * Math.min(2, M.pace * rush.beat)), p = (b - T.pick + T.bar * 2) % T.bar, H = T.ch[b], loud = 1 - 0.4 * M.soft, X = M.tension;
    if (p === 0) { const to = Math.round(W.lift); this.key = to > this.key ? this.key + 1 : to; }      // (up a step at a time; down again all at once)
    const N = T.at[b], K = this.key; if (N && N[0]) this.bell(c, N[0] + K, t, Math.max(0.5, N[1] * spb * 1.6), loud);
    if (H && !(p & 1)) { const beat = p / 2, three = T.bar === 6, C = H.c, bass = over(X, 0.16, 0.36), chord = over(X, 0.36, 0.56), off = three ? beat > 0 : beat & 1; this.last = C;
      if (bass > 0.02 && (beat === 0 || H.first || (!three && beat === 2))) { const low = beat === 0 || H.first ? C[0] : C[0] + (C[0] > 47 ? -5 : 7); this.pluck(c, (low < 48 ? low + 12 : low) + K - 12, t, Math.min(0.55, spb * 1.5), 0.50 * bass * loud); }
      if (chord > 0.02 && off) for (let i = 1; i < 4; i++) this.pluck(c, C[i] + K, t + i * 0.004, Math.min(0.22, spb * 0.7), 0.13 * chord * loud); }
    { const sl = Math.max(over(X, 0.56, 0.78), M.ride); if (sl > 0.02 && H) { if (!(p & 1)) this.shake(c, t, (p % 4 ? 0.26 : 0.42) * sl * loud, 1); else if (spb > 0.24) this.shake(c, t, 0.15 * sl * loud, 1.06); } }
    if (M.clock > 0.02 && !(p & 1)) this.sound(c, this.kit.tick, p & 2 ? 0.80 : 1, t, this.vol * 0.34 * M.clock, 0, { loop: false });
    this.next = t + spb / 2; if (++this.b >= T.len) { this.b = 0; this.next += 1.5 / Math.max(1, M.pace); do this.ti = (this.ti + 1) % ORDER.length; while (X > 0.4 && ORDER[this.ti] === 'Silent Night'); }      // (nothing silent about it while it's all going on)
  }
  // back to the start of the bar it was in
  bar() { const T = SCORE[this.ti]; this.b = Math.max(0, this.b - (this.b - T.pick + T.bar * 2) % T.bar); }
  get home() { return SCORE[this.ti].key + this.key; }

  climb(k) { this.run = k; }
  running(c, dt) {
    const { now } = c, k = Math.max(0, Math.min(1, this.run)); let R = this.runs; if (!R) { this.cut(0.06); this.bar(); R = this.runs = { next: now + 0.02, n: 0, k: 0, idle: 0 }; }
    R.idle = k > 0.12 ? 0 : R.idle + dt; if (R.idle > 0.45) { this.runs = null; this.next = now + 0.08; return; } R.k += (k - R.k) * (1 - Math.exp(-dt / 0.12)); if (R.next < now) R.next = now + 0.02;
    const UP = [59, 62, 65, 67, 71, 74, 77, 79], h = this.home > 6 ? this.home - 12 : this.home;      // (the chord that wants to go home: it does, when they land)
    while (R.next < now + 0.16) { const i = Math.min(7, Math.floor(R.k * 7.2)), t = R.next; if (R.n & 1) this.bell(c, UP[i] + h, t, 0.42, 0.42 + 0.4 * R.k); else this.pluck(c, 55 + h, t, 0.16, 0.34 + 0.2 * R.k); if (!(R.n % 2)) this.shake(c, t, 0.12 + 0.3 * R.k); R.n++; R.next += 0.165 - 0.085 * R.k; }
  }
  hang(on) { if (on === !!this.air) return; if (on) { const c = this.able; if (!c) return; this.cut(0.05); if (!this.runs) this.bar(); this.runs = null; this.run = 0; this.air = { next: c.now + 0.02, n: 0 }; } else { this.air = false; const c = this.now(); this.next = c ? c.now + 0.1 : 0; } }
  shimmer(c) { const A = this.air, { now } = c, h = this.home > 6 ? this.home - 12 : this.home; if (A.next < now) A.next = now + 0.02; while (A.next < now + 0.2) { const k = Math.min(1, A.n / 12); this.bell(c, [77, 83, 79, 86][A.n % 4] + h, A.next, 0.55, (0.16 + 0.16 * k) * (A.n > 40 ? Math.max(0.35, 1 - (A.n - 40) / 60) : 1), { attack: 0.03 }); A.n++; A.next += 0.075; } }

  play(name) {
    const c = this.able; if (!c) return false; this.has(c); const t0 = c.now + 0.03, h = this.home > 6 ? this.home - 12 : this.home;
    if (name === 'treat') { const C = this.last || CHORD.C, L = [C[1], C[2], C[3]].map(m => m + 12 + this.key).sort((a, b) => a - b); [...L, ...L.map(m => m + 12)].forEach((m, i) => this.bell(c, m, t0 + i * 0.068, 0.7, 0.34 + i * 0.035)); return true; }
    this.cut(0.05); this.runs = null; this.run = 0; this.air = false; this.bar(); let t = t0 + 0.04; const both = (L, at, secs, v) => { for (const m of L) this.bell(c, m + h, at, secs, v); };
    if (name === 'win') t += 1.75;      // (the brass has it first)
    if (name === 'tada' || name === 'tadaBig' || name === 'win') { const big = name !== 'tada'; if (big) { [67, 69, 71, 74].forEach((m, i) => this.bell(c, m + h, t + i * 0.075, 0.4, 0.5)); t += 0.32; }
      both([59, 65, 67], t, 0.4, 0.42); this.pluck(c, 43 + h, t, 0.25, 0.5); this.shake(c, t, 0.4); t += big ? 0.26 : 0.22; both(big ? [60, 64, 67, 72] : [60, 64, 67], t, big ? 2.2 : 1.5, big ? 0.44 : 0.46); this.pluck(c, 48 + h, t, 0.7, 0.6); this.shake(c, t, 0.55); for (let i = 1; i < (big ? 9 : 5); i++) this.shake(c, t + i * 0.075, 0.34 * (1 - i / (big ? 9 : 5)), 1.05);
      if (big) [76, 79, 84, 88].forEach((m, i) => this.bell(c, m + h, t + 0.16 + i * 0.09, 0.9, 0.3)); this.till = t + (big ? 1.7 : 1.1); }
    else if (name === 'wah') { for (const [m, at, len] of [[63, 0, 0.42], [60, 0.46, 0.95]]) this.pluck(c, m + h, t + at, len, 0.6, { attack: 0.09, bend: [[len * 0.35, 1], [len, 0.945]] }); this.till = t + 1.6; }
    else if (name === 'droop') { let at = 0; for (const [m, len] of [[67, 0.36], [66, 0.42], [65, 0.50]]) { this.pluck(c, m - 12 + h, t + at, len * 1.1, 0.55, { attack: 0.05, bend: [[len * 0.5, 1], [len, 0.96]] }); this.bell(c, m + h, t + at, len * 1.4, 0.34); at += len; } this.pluck(c, 52 + h, t + at, 1.7, 0.62, { attack: 0.06, bend: [[0.2, 1], [0.35, 1.03], [0.5, 0.97], [0.65, 1.02], [0.8, 0.95], [1.7, 0.72]] }); this.bell(c, 64 + h, t + at, 1.6, 0.3, { bend: [[0.4, 1], [1.6, 0.74]] }); this.pluck(c, 36 + 12 + h, t + at + 1.75, 0.3, 0.4); this.till = t + at + 3.0; }
    this.next = this.till; return true;
  }
}
