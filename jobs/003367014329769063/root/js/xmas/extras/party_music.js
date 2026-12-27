// THE PARTY BUTTON'S MUSIC: "Jingle Bells" (1857, nobody's but everybody's) done as a disco record, for this and nothing else, and every instrument in it worked out from sums: no
// recordings. 120 beats a minute: a bar of drums to pick it up, then 24 bars, fifty seconds in all, with a proper ending:
//   A strings and bells on the tune (8 bars) · B the verse on a funky keyboard, the strings holding (8) · A again up a tone, brass answering, and finish (8)
// A helper thread makes it (Song, below) the first time you're anywhere near the button, so nothing in the game waits for it. tune() uses nothing from outside itself: it's
// handed over to that thread as it is. (Node can run it too: that's how it's checked)
import { audioCtx, musicBus } from '../../audio.js';
import { hushCarols } from '../carols.js';

export const BEAT = 0.5, BAR = 2, LONG = 50;      // (seconds)
export function tune() {
  const BEAT = 0.5, BAR = 2, ST = BEAT / 4, TAU = Math.PI * 2, BARS = 25;
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, nz = () => rnd() * 2 - 1, hz = (m) => 440 * Math.pow(2, (m - 69) / 12), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const stamp = (out, s, at, g) => { const i = Math.max(0, Math.round(at)), n = Math.min(s.length, out.length - i); for (let k = 0; k < n; k++) out[i + k] += s[k] * g; };

  // ---- the drums: each hit made once, then set down wherever it's wanted. Four on the floor, a clap on two and four, the hats open in between
  function drums(sr) {
    const out = new Float32Array(Math.ceil((5 * BAR + 0.5) * sr)), make = (secs, f) => { const a = new Float32Array(Math.ceil(secs * sr)); f(a); return a; };
    const kick = make(0.28, (a) => { let p = 0; for (let i = 0; i < a.length; i++) { const t = i / sr; p += TAU * (50 + 110 * Math.exp(-t / 0.02) + 25 * Math.exp(-t / 0.08)) / sr; a[i] = Math.tanh(Math.sin(p) * Math.exp(-t / 0.11) * 1.8 + nz() * Math.exp(-t / 0.002) * 0.4) * Math.min(1, (0.28 - t) / 0.03); } });
    const clap = make(0.3, (a) => { let l = 0, b = 0; for (let i = 0; i < a.length; i++) { const t = i / sr, n = nz(); l += 0.5 * (n - l); const hp = n - l; b += 0.35 * (hp - b); let e = 0; for (const q of [0, 0.011, 0.021]) if (t >= q) e = Math.max(e, Math.exp(-(t - q) / 0.006)); e = Math.max(e, t > 0.028 ? Math.exp(-(t - 0.028) / 0.07) : 0); const tone = Math.sin(TAU * 196 * t) * Math.exp(-t / 0.05); a[i] = Math.tanh((b * 2.3 * e + tone * 0.5) * 1.2) * Math.min(1, (0.3 - t) / 0.02); } });
    const metal = [2.03, 3.0, 4.13, 5.43, 6.79, 8.21].map(m => m * 540), hat = (len, d) => make(len, (a) => { let l1 = 0, l2 = 0; const k = 1 - Math.exp(-TAU * 7000 / sr); for (let i = 0; i < a.length; i++) { const t = i / sr; let m = 0; for (const f of metal) m += ((f * t) % 1) < 0.5 ? 1 : -1; const x = nz() * 0.7 + m / 20; l1 += k * (x - l1); const x1 = x - l1; l2 += k * (x1 - l2); a[i] = (x1 - l2) * Math.exp(-t / d) * Math.min(1, t / 0.0006) * Math.min(1, (len - t) / 0.01); } });
    const shut = hat(0.06, 0.014), open = hat(0.2, 0.075), tom = (f0) => make(0.34, (a) => { let p = 0; for (let i = 0; i < a.length; i++) { const t = i / sr; p += TAU * f0 * (1 + 0.7 * Math.exp(-t / 0.03)) / sr; a[i] = Math.tanh((Math.sin(p) * Math.exp(-t / 0.12) + nz() * 0.2 * Math.exp(-t / 0.008)) * 1.5) * Math.min(1, (0.34 - t) / 0.05); } }), T = [tom(170), tom(128), tom(92)];
    // sleigh bells for a tambourine: a strap of little brass ones, not quite together
    const bells = [0, 1, 2].map(() => make(0.2, (a) => { for (let b = 0; b < 11; b++) { const f = 3000 + rnd() * 3000, at = rnd() * 0.018, d = 0.035 + rnd() * 0.05; for (const [m, q] of [[1, 1], [1.52, 0.7], [2.09, 0.5]]) { const ph = rnd() * TAU; for (let i = Math.floor(at * sr); i < a.length; i++) { const t = Math.max(0, i / sr - at); a[i] += Math.sin(TAU * f * m * t + ph) * q * 0.2 * Math.exp(-t / d); } } } }));
    const line = (bar, s, hit, g) => { for (let i = 0; i < 16; i++) { const v = +s[i] || 0; if (v) stamp(out, Array.isArray(hit) ? hit[i % hit.length] : hit, (bar * BAR + i * ST) * sr, g * v / 9); } };
    // (bar 0 picks it up; 1 and 2 go round; 3's got all the bells; 4 has a run round the drums in it)
    line(0, '9       9       ', kick, 0.7); line(0, '    5     5 7 89', clap, 0.9); line(0, '8 8 8 8         ', shut, 0.5); line(0, '        8 8     ', T[0], 0.7); line(0, '            8 8 ', T[1], 0.75); line(0, '               9', T[2], 0.8);
    for (let b = 1; b < 5; b++) { line(b, b === 2 ? '9   9   9   9 5 ' : '9   9   9   9   ', kick, 0.7); line(b, b === 4 ? '    9       9 78' : '    9       9   ', clap, 1.0); line(b, '7 37 37 37 37 37', shut, 0.62); line(b, '  8   8   8   8 ', open, 0.72); line(b, b > 2 ? '4 646 646 646 64' : '    7       7   ', bells, 0.6); }
    line(4, '          8 8   ', T[0], 0.6); line(4, '            8 8 ', T[1], 0.65); line(4, '              88', T[2], 0.75);
    let m = 0; for (let i = 0; i < out.length; i++) { out[i] = Math.tanh(out[i] * 1.1); m = Math.max(m, Math.abs(out[i])); } for (let i = 0; i < out.length; i++) out[i] *= 0.85 / m; return out;
  }

  // ---- a few sawtooths not quite in tune with each other, through a filter that opens and shuts. o: { n, wide (cents), f0, f1, q, a, d, sus, lev, r, vib, slide (semitones), slideT, sub, drive, hp }
  function saws(out, sr, at, dur, m, g, o) {
    const n = o.n || 1, r = o.r || 0.05, N = Math.ceil((dur + r) * sr), i0 = Math.round(at * sr), ph = new Float64Array(n), dt = new Float64Array(n), base = hz(m), kq = 1 / (o.q || 0.8), mk = 1 / Math.sqrt(n), sus = o.sus ?? 0.6, lev = o.lev ?? 0.8, dd = o.d || 0.2, a = o.a || 0.005, drv = o.drive || 0;
    for (let k = 0; k < n; k++) { ph[k] = rnd(); dt[k] = Math.pow(2, n > 1 ? (k / (n - 1) * 2 - 1) * (o.wide || 0) / 1200 : 0); } let s1 = 0, s2 = 0, sp = 0, a1 = 0, a2 = 0, a3 = 0, inc = 0, hp = 0;
    for (let i = 0; i < N; i++) { const t = i / sr;
      if (!(i & 15)) { const e = t < a ? t / a : 1 - (1 - sus) * Math.min(1, (t - a) / dd), rel = t > dur ? Math.max(0, 1 - (t - dur) / r) : 1, fc = clamp((o.f0 + (o.f1 - o.f0) * Math.pow(e, 1.5) * (0.35 + 0.65 * rel)) * Math.pow(2, clamp((m - 60) / 24, -1, 1) * 0.5), 40, sr * 0.44), G = Math.tan(Math.PI * fc / sr); a1 = 1 / (1 + G * (G + kq)); a2 = G * a1; a3 = G * a2;
        inc = base * Math.pow(2, ((o.vib ? o.vib * Math.sin(TAU * 5.4 * t) * clamp((t - 0.16) / 0.25, 0, 1) / 100 : 0) + (o.slide ? o.slide * Math.exp(-t / (o.slideT || 0.04)) : 0)) / 12) / sr; }
      let x = 0; for (let k = 0; k < n; k++) { const d = inc * dt[k]; let p = ph[k] + d; if (p >= 1) p -= 1; ph[k] = p; let y = 2 * p - 1; if (p < d) { const u = p / d; y -= u + u - u * u - 1; } else if (p > 1 - d) { const u = (p - 1) / d; y -= u * u + u + u + 1; } x += y; } x *= mk; if (o.sub) { sp += inc; if (sp >= 1) sp -= 1; x += o.sub * Math.sin(TAU * sp); }
      const v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; let y = v2; if (drv) y = Math.tanh(y * drv) / Math.tanh(drv); if (o.hp) { hp += o.hp * (y - hp); y -= hp; }
      const amp = (t < a ? t / a : 1 - (1 - lev) * Math.min(1, (t - a) / dd)) * (t > dur ? Math.pow(Math.max(0, 1 - (t - dur) / r), 1.6) : 1), j = i0 + i; if (j >= 0 && j < out.length) out[j] += y * amp * g; } }
  const bell = (out, sr, at, m, g) => { const f = hz(m), N = Math.ceil(1.1 * sr), i0 = Math.round(at * sr); for (const [mul, a, d] of [[1, 1, 0.42], [2, 0.4, 0.3], [3.01, 0.18, 0.16], [5.4, 0.08, 0.06]]) { const w = f * mul; if (w > sr * 0.45) continue; for (let i = 0; i < N && i0 + i < out.length; i++) { const t = i / sr; out[i0 + i] += Math.sin(TAU * w * t) * a * g * Math.exp(-t / d) * Math.min(1, t / 0.002) * Math.min(1, (1.1 - t) / 0.1); } } };

  // ---- the notes. The tune in C, [note, beats]; it's all played a tone up (D), and the last time round another (E)
  const CHORUS = [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, 0.5], [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5]], END1 = [[64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2]], END2 = [[67, 1], [67, 1], [65, 1], [62, 1], [60, 4]];
  const VERSE = [[55, 1], [64, 1], [62, 1], [60, 1], [55, 3], [55, 0.5], [55, 0.5], [55, 1], [64, 1], [62, 1], [60, 1], [57, 4], [57, 1], [65, 1], [64, 1], [62, 1], [59, 4], [67, 1], [67, 1], [65, 1], [62, 1], [64, 4]];
  const CH = { C: [0, 4, 7], C7: [0, 4, 7, 10], F: [5, 9, 12], D7: [2, 6, 9, 12], G7: [7, 11, 14, 17], Am: [9, 12, 16], Dm: [2, 5, 9] };
  const A1 = ['C', 'C', 'C', 'C7', 'F', 'C', 'D7', 'G7'], A2 = ['C', 'C', 'C', 'C7', 'F', 'C', 'G7', 'C'], VB = ['C', 'C', 'C', 'F', 'F', 'G7', 'G7', 'C'];
  const STR = { n: 4, wide: 18, f0: 1300, f1: 5200, a: 0.05, d: 0.3, sus: 0.8, lev: 0.9, r: 0.16, q: 0.7, vib: 11, hp: 0.06 }, PAD = { n: 4, wide: 20, f0: 700, f1: 2400, a: 0.12, d: 0.5, sus: 0.8, lev: 0.85, r: 0.3, q: 0.7, hp: 0.06 }, BRA = { n: 3, wide: 12, f0: 500, f1: 4200, a: 0.022, d: 0.16, sus: 0.55, lev: 0.7, r: 0.07, q: 0.8, slide: -0.6, slideT: 0.025, drive: 1.3, hp: 0.03 };
  const BASS = { n: 1, f0: 170, f1: 1500, a: 0.004, d: 0.13, sus: 0.2, lev: 0.65, r: 0.03, q: 1.2, drive: 1.9, sub: 0.7 }, CLAV = { n: 2, wide: 6, f0: 500, f1: 4600, a: 0.003, d: 0.16, sus: 0.15, lev: 0.35, r: 0.05, q: 2.2, drive: 1.4, hp: 0.05 }, CHIK = { n: 2, wide: 8, f0: 900, f1: 5200, a: 0.002, d: 0.05, sus: 0.2, lev: 0.15, r: 0.03, q: 1.6, hp: 0.16 };
  function band(sr) {
    const out = new Float32Array(Math.ceil((BARS * BAR + 1.4) * sr)), T0 = BAR;
    const part = (bar0, key, ch, how) => { for (let b = 0; b < 8; b++) { const c = CH[ch[b]], t = T0 + (bar0 + b) * BAR, last = how === 'end' && b === 7; let ro = 36 + key + c[0]; if (ro > 45) ro -= 12;
      // the bass: down, up an octave, down, up: that's disco. (And a step or two on the way to the next one)
      if (last) { saws(out, sr, t, 0.28, ro, 0.34, BASS); saws(out, sr, t + BEAT * 2, 0.8, ro, 0.36, BASS); }
      else for (let i = 0; i < 8; i++) { const up = i % 2, nx = CH[ch[(b + 1) % 8]], ro2 = 36 + key + nx[0] - (36 + key + nx[0] > 45 ? 12 : 0), walk = i === 7 && ro2 !== ro; saws(out, sr, t + i * BEAT / 2, up ? 0.13 : 0.19, walk ? ro2 - 1 + (ro2 < ro - 6 ? 12 : 0) : ro + (up ? 12 : 0), up ? 0.18 : 0.23, BASS); if (i === 3 || i === 6) saws(out, sr, t + i * BEAT / 2 + ST, 0.07, ro + 12, 0.13, BASS); }
      // the guitar: chicka-chicka, all sixteenths, most of them barely touched
      if (!last) for (let i = 0; i < 16; i++) { const v = +'0274027402740276'[i]; if (v) for (const x of c.slice(0, 3)) saws(out, sr, t + i * ST, v > 5 ? 0.09 : 0.035, 60 + key + ((x + 12) % 12) + 4, 0.012 * v * (how === 'verse' ? 1.2 : 1), CHIK); }
      // the strings behind: long chords, a bit further back when they've the tune themselves
      if (!last) for (const x of c) saws(out, sr, t, BAR - 0.12, 60 + key + (x % 12), how === 'verse' ? 0.06 : 0.034, PAD); } };
    const tuneOf = (bar0, key, L, f) => { let t = T0 + bar0 * BAR; for (const [m, b] of L) { f(t, b * BEAT, m + key); t += b * BEAT; } };
    const strings = (g) => (t, d, m) => { saws(out, sr, t, Math.max(0.1, d - 0.09), m + 12, g, STR); saws(out, sr, t, Math.max(0.1, d - 0.09), m, g * 0.8, STR); bell(out, sr, t, m + 24, 0.05); };
    // (up the scale in a rush, into a new bit)
    const rush = (bar, key) => { const S = [0, 2, 4, 5, 7, 9, 11, 12]; for (let i = 0; i < 8; i++) saws(out, sr, T0 + bar * BAR - BEAT + i * BEAT / 8, 0.055, 67 + key + S[i], 0.05 + i * 0.008, STR); };
    const stab = (bar, beat, key, c, d = 0.14, g = 0.1) => { for (const x of CH[c]) saws(out, sr, T0 + bar * BAR + beat * BEAT, d, 60 + key + (x > 9 ? x - 12 : x) + (x < 3 ? 12 : 0), g, BRA); };
    part(0, 2, A1, 'chorus'); rush(0, 2); tuneOf(0, 2, [...CHORUS, ...END1], strings(0.15)); for (const [b, q] of [[1, 3], [1, 3.5], [3, 1.5], [3, 2.5], [3, 3], [7, 2.5], [7, 3.5]]) stab(b, q, 2, A1[b]);
    part(8, 2, VB, 'verse'); tuneOf(8, 2, VERSE, (t, d, m) => { saws(out, sr, t, Math.min(0.34, d * 0.8), m + 12, 0.22, CLAV); if (d > 0.9) saws(out, sr, t + 0.25, 0.08, m + 24, 0.05, CLAV); bell(out, sr, t, m + 24, 0.035); }); for (const [b, q] of [[9, 1.5], [9, 2], [11, 1.5], [11, 2], [11, 2.75], [13, 1.5], [13, 2], [13, 2.75], [15, 1], [15, 2], [15, 3], [15, 3.5]]) stab(b, q, b > 14 ? 3 : 2, b > 14 ? 'G7' : VB[b - 8], 0.12, 0.09);
    part(16, 4, A2, 'end'); rush(16, 4); tuneOf(16, 4, [...CHORUS, ...END2.slice(0, 4)], strings(0.16)); for (const [b, q] of [[16, 3.5], [17, 3], [17, 3.5], [19, 1.5], [19, 2.5], [19, 3], [20, 3.5], [21, 3.5], [22, 1.5], [22, 3.5]]) stab(b, q, 4, A2[b - 16]);
    // and finish: one, a breath, and there
    stab(23, 0, 4, 'C', 0.2, 0.1); stab(23, 2, 4, 'C', 0.7, 0.11); for (const m of [64, 68, 71, 76]) saws(out, sr, T0 + 23 * BAR + BEAT * 2, 0.8, m, 0.07, STR); for (const [i, m] of [76, 80, 83, 88].entries()) { bell(out, sr, T0 + 23 * BAR + BEAT * 2 + i * 0.03, m + 12, 0.07); } for (const m of [64, 76]) saws(out, sr, T0 + 23 * BAR, 0.25, m, 0.1, STR);
    // everything else gives way a touch each time the big drum's hit (it breathes)
    for (let b = 0; b < (BARS - 1) * 4 - 2; b++) { const at = Math.round((T0 + b * BEAT) * sr), n = Math.round(0.22 * sr); for (let k = 0; k < n && at + k < out.length; k++) out[at + k] *= 1 - 0.42 * Math.exp(-k / sr / 0.06) * Math.min(1, k / sr / 0.002); }
    // a little room round it, and never too loud
    const D = [0.031, 0.047, 0.071].map(s => Math.round(s * sr)), wet = [0.16, 0.12, 0.09]; for (let i = out.length - 1; i >= 0; i--) for (let k = 0; k < 3; k++) if (i >= D[k]) out[i] += out[i - D[k]] * wet[k];
    let m = 0; for (let i = 0; i < out.length; i++) { out[i] = Math.tanh(out[i] * 1.5); m = Math.max(m, Math.abs(out[i])); } for (let i = 0; i < out.length; i++) out[i] *= 0.85 / m; return out; }
  // (d: five bars of drums, bar 0 the pick-up. m: everything else, right through)
  return { make: (k) => (k === 'd' ? { name: 'd', rate: 36000, data: drums(36000) } : { name: 'm', rate: 22050, data: band(22050) }) };
}

// PLAYING IT: Song.ready() asks for it (once), start() plays it from the top, near(k) how loud (0..1, and duller the further off), stop(secs) it fades away and the carols come back
export class Song {
  constructor(carols) { this.carols = carols; this.parts = {}; this.asked = null; this.on = null; this.dead = false; }
  ready() { if (this.asked || this.dead) return this.asked; return this.asked = new Promise((ok) => { let n = 0; const got = (p) => { if (this.dead) return ok(); const b = new AudioBuffer({ length: p.data.length, sampleRate: p.rate, numberOfChannels: 1 }); b.copyToChannel(p.data, 0); this.parts[p.name] = b; if (++n === 2) { this.quit(); ok(); } };
    const here = () => { this.quit(); const T = tune(); let i = 0; const go = () => { if (this.dead) return ok(); const k = ['d', 'm'][i++]; if (!k) return; if (!this.parts[k]) got(T.make(k)); setTimeout(go, 300); }; setTimeout(go, 50); };      // (no helper threads here: made on the spot)
    try { const url = URL.createObjectURL(new Blob([`onmessage = () => { const T = (${tune})(); for (const k of ['d', 'm']) { const p = T.make(k); postMessage(p, [p.data.buffer]); } };`], { type: 'text/javascript' })), w = this.w = new Worker(url); URL.revokeObjectURL(url); w.onmessage = (e) => got(e.data); w.onerror = () => here(); w.postMessage(0); } catch (e) { here(); } }); }
  quit() { if (this.w) { this.w.onmessage = this.w.onerror = null; this.w.terminate(); this.w = null; } }
  get made() { return !!(this.parts.d && this.parts.m); }
  start() { const c = audioCtx(), mb = musicBus(); if (!c || !mb || !mb.out || this.on) return; if (!this.made) return; const t = c.currentTime + 0.08, g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; g.gain.value = 0; lp.connect(g); g.connect(mb.out); const src = [];
    const play = (b, at, off, dur, v) => { const s = c.createBufferSource(), q = c.createGain(); q.gain.value = v; s.buffer = b; s.connect(q); q.connect(lp); s.start(at, off, dur); src.push(s, q); };
    play(this.parts.m, t, 0, LONG + 1.4, 0.62); play(this.parts.d, t, 0, BAR, 0.6); for (let b = 1; b < 24; b++) { const q = (b - 1) % 8; play(this.parts.d, t + b * BAR, BAR * (q === 7 ? 4 : q > 3 && q % 2 === 0 ? 3 : 1 + (q % 2)), BAR, 0.6); }
    play(this.parts.d, t + 24 * BAR, BAR, 0.24, 0.6); play(this.parts.d, t + 24 * BAR + BEAT * 2, BAR, 0.3, 0.7);      // (the last bar: one, a breath, and there)
    this.on = { t0: t, g, lp, src, k: -1, hush: 0 }; }
  // seconds since the top (below nought: it's about to). null: it isn't playing
  get at() { const c = audioCtx(); return this.on && c && c.state === 'running' ? c.currentTime - this.on.t0 : null; }
  near(k, quiet) { const o = this.on, c = audioCtx(); if (!o || !c) return; if (c.currentTime > o.hush) { o.hush = c.currentTime + 1; hushCarols(2, k < 0.05); } const v = this.carols && !this.carols.on ? 0 : k * (quiet ? 0.4 : 1); if (Math.abs(v - o.k) < 0.02) return; o.k = v; o.g.gain.setTargetAtTime(v, c.currentTime, 0.12); o.lp.frequency.setTargetAtTime(500 + 17500 * v * v, c.currentTime, 0.12); }
  stop(secs = 0.5) { const o = this.on, c = audioCtx(); if (!o) return; this.on = null; if (!c) return; const t = c.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, secs / 3); for (const s of o.src) if (s.stop) try { s.stop(t + secs + 0.2); } catch (e) {} hushCarols(secs + 0.6); setTimeout(() => { for (const n of [...o.src, o.lp, o.g]) try { n.disconnect(); } catch (e) {} }, secs * 1000 + 500); }
  dispose() { this.stop(0.1); this.dead = true; this.quit(); this.parts = {}; }
}
