// LITTLE DETAILS: their sounds, every one synthesised (no recordings): clocks chiming and ticking, the tap dripping, the
// fridge's hum, wind chimes, the letterbox, the kettle, the church bell, gulls, the TV, the radiator, phones buzzing, a
// toaster, a door creaking, a bauble, a snore, a robin, a cat... They go out through the game's own effects bus (so the
// sound settings and mute work on them), placed where they come from.
import { fxBus } from '../audio.js';
import { onLeave } from '../pace.js';

let B = null;
const bus = () => (B = fxBus());
// an output at a place in the world (or none: in your head), at a volume
function out(pos, vol = 1, ref = 1, roll = 0.9) {
  const { ctx, out: o } = B; const g = ctx.createGain(); g.gain.value = vol;
  if (pos) { const p = ctx.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = roll; p.maxDistance = 60;
    if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y, pos.z);
    g.connect(p); p.connect(o); g._p = p; } else g.connect(o);
  return g;
}
function done(g, secs) { setTimeout(() => { try { g.disconnect(); g._p && g._p.disconnect(); } catch (e) {} }, (secs + 0.5) * 1000); }
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
function tone(d, t, type, f0, f1, dur, peak, a = 0.004) { const { ctx } = B, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + a + dur);
  const g = ctx.createGain(); env(g, t, a, peak, dur); o.connect(g); g.connect(d); o.start(t); o.stop(t + a + dur + 0.05); return o; }
function noise(d, t, dur, type, f, q, peak, a = 0.005, rate = 1) { const { ctx } = B, s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; s.playbackRate.value = rate;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); env(g, t, a, peak, dur);
  s.connect(fl); fl.connect(g); g.connect(d); s.start(t, Math.random() * 0.5); s.stop(t + a + dur + 0.05); return fl; }
function bell(d, t, f, dur, peak, partials = [[1, 1], [2.76, 0.3], [5.4, 0.12]]) { for (const [m, k] of partials) tone(d, t, 'sine', f * m, f * m * 0.999, dur * (m > 1 ? 0.55 : 1), peak * k, 0.002); }
function bend(d, t, type, pts, peak, a = 0.02) { const { ctx } = B, o = ctx.createOscillator(); o.type = type; const g = ctx.createGain(), end = t + pts[pts.length - 1][0];
  o.frequency.setValueAtTime(pts[0][1], t); for (const [dt, f] of pts.slice(1)) o.frequency.linearRampToValueAtTime(f, t + dt);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, Math.max(t + a, end - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, end);
  o.connect(g); g.connect(d); o.start(t); o.stop(end + 0.05); return o; }
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

// ---- one-shots: snd(name, pos, vol)
const S = {
  tick(d, t) { noise(d, t, 0.012, 'bandpass', 3800, 8, 0.5, 0.0006); tone(d, t, 'sine', 2400, 2300, 0.015, 0.08, 0.0005); },
  tock(d, t) { noise(d, t, 0.014, 'bandpass', 2900, 8, 0.45, 0.0006); tone(d, t, 'sine', 1900, 1800, 0.02, 0.08, 0.0005); },
  drip(d, t) { tone(d, t, 'sine', 1500 + Math.random() * 500, 700, 0.06, 0.35, 0.001); noise(d, t, 0.02, 'bandpass', 5000, 3, 0.08, 0.0005); },
  plink(d, t) { tone(d, t, 'sine', 2400, 2200, 0.08, 0.15, 0.001); },
  carriage(d, t) { bell(d, t, 1760, 1.2, 0.25, [[1, 1], [2.4, 0.4], [4.1, 0.15]]); },
  chimeRod(d, t, f) { bell(d, t, f, 2.4, 0.22, [[1, 1], [2.0, 0.25], [2.9, 0.12], [4.2, 0.06]]); },
  strike(d, t) { bell(d, t, 196, 3.2, 0.3, [[1, 1], [2.0, 0.45], [3.0, 0.2], [4.2, 0.1]]); },
  churchBell(d, t) { bell(d, t, 220, 6, 0.35, [[0.5, 0.6], [1, 1], [1.19, 0.4], [1.5, 0.3], [2, 0.35], [2.5, 0.12], [3, 0.1]]); },
  windchime(d, t) { const P = [72, 74, 76, 79, 81, 84, 86]; const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) bell(d, t + i * (0.08 + Math.random() * 0.25), hz(P[Math.floor(Math.random() * P.length)]), 2.2, 0.12 + Math.random() * 0.06, [[1, 1], [2.76, 0.25], [5.4, 0.08]]); },
  letterbox(d, t) { noise(d, t, 0.03, 'bandpass', 2600, 4, 0.6, 0.001); tone(d, t, 'square', 320, 260, 0.04, 0.12, 0.001); noise(d, t + 0.06, 0.05, 'bandpass', 1800, 6, 0.35, 0.001); tone(d, t + 0.06, 'triangle', 900, 700, 0.12, 0.12, 0.001); },
  flap(d, t) { noise(d, t, 0.08, 'bandpass', 1200, 1, 0.35, 0.002); },
  paperFall(d, t) { noise(d, t, 0.25, 'bandpass', 3200, 0.8, 0.12, 0.01); noise(d, t + 0.28, 0.06, 'lowpass', 700, 1, 0.2, 0.002); },
  click(d, t) { noise(d, t, 0.01, 'bandpass', 2500, 5, 0.7, 0.0005); tone(d, t, 'square', 1200, 900, 0.012, 0.06, 0.0005); },
  kettleClick(d, t) { noise(d, t, 0.015, 'bandpass', 1800, 6, 0.8, 0.0005); tone(d, t + 0.005, 'triangle', 600, 500, 0.04, 0.12, 0.001); },
  toasterDown(d, t) { noise(d, t, 0.1, 'bandpass', 900, 3, 0.4, 0.002); tone(d, t + 0.08, 'triangle', 300, 200, 0.06, 0.2, 0.001); },
  toasterPop(d, t) { tone(d, t, 'triangle', 420, 1200, 0.08, 0.35, 0.001); noise(d, t, 0.05, 'bandpass', 2200, 3, 0.5, 0.001); tone(d, t + 0.02, 'sine', 900, 600, 0.25, 0.08, 0.002); },
  creak(d, t) { const o = bend(d, t, 'sawtooth', [[0, 140 + Math.random() * 60], [0.25, 210], [0.5, 170], [0.75, 240]], 0.06, 0.04); const { ctx } = B; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6; o.disconnect(); const g = ctx.createGain(); env(g, t, 0.05, 0.4, 0.7); o.connect(f); f.connect(g); g.connect(d); },
  tinkle(d, t) { bell(d, t, hz(88 + Math.floor(Math.random() * 6)), 0.9, 0.12); bell(d, t + 0.07, hz(93 + Math.floor(Math.random() * 4)), 0.6, 0.07); },
  buzz(d, t) { for (let i = 0; i < 2; i++) { const s = t + i * 0.55; tone(d, s, 'square', 168, 168, 0.32, 0.06, 0.01); noise(d, s, 0.32, 'bandpass', 380, 2, 0.08, 0.01); } },
  ding(d, t) { bell(d, t, hz(84), 0.6, 0.12); bell(d, t + 0.12, hz(91), 0.8, 0.1); },
  snore(d, t) { noise(d, t, 1.4, 'bandpass', 260, 3, 0.25, 0.8); tone(d, t + 0.3, 'sawtooth', 70, 62, 1.1, 0.02, 0.5); noise(d, t + 2.0, 0.9, 'highpass', 2200, 0.6, 0.04, 0.4); },
  robin(d, t) { let s = t; for (let i = 0; i < 9 + Math.floor(Math.random() * 6); i++) { const f = 3000 + Math.random() * 3200; tone(d, s, 'sine', f, f * (0.75 + Math.random() * 0.6), 0.05 + Math.random() * 0.06, 0.16, 0.003); s += 0.06 + Math.random() * 0.1; } },
  tweet(d, t) { const f = 4200 + Math.random() * 900; tone(d, t, 'sine', f, f * 1.25, 0.05, 0.15, 0.002); tone(d, t + 0.08, 'sine', f * 1.1, f * 0.9, 0.05, 0.12, 0.002); },
  wings(d, t) { for (let i = 0; i < 6; i++) noise(d, t + i * 0.07, 0.05, 'bandpass', 700 + Math.random() * 300, 1, 0.3 - i * 0.04, 0.004); },
  gull(d, t) { const b = 1300 + Math.random() * 300; for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) { const s = t + i * 0.32; bend(d, s, 'sawtooth', [[0, b * 1.25], [0.08, b * 1.35], [0.26, b * 0.8]], 0.035, 0.02); bend(d, s, 'sine', [[0, b * 1.25], [0.08, b * 1.35], [0.26, b * 0.8]], 0.08, 0.02); } },
  coo(d, t) { for (let i = 0; i < 3; i++) { const s = t + i * 0.45; bend(d, s, 'sine', [[0, 320], [0.12, 380], [0.35, 300]], 0.12, 0.05); } },
  meow(d, t) { bend(d, t, 'sawtooth', [[0, 520], [0.15, 760], [0.45, 620], [0.6, 480]], 0.03, 0.05); bend(d, t, 'sine', [[0, 520], [0.15, 760], [0.45, 620], [0.6, 480]], 0.1, 0.05); },
  doorbell(d, t) { bell(d, t, hz(76), 1.4, 0.3, [[1, 1], [2, 0.2], [3, 0.08]]); bell(d, t + 0.55, hz(72), 1.8, 0.3, [[1, 1], [2, 0.2], [3, 0.08]]); },
  carBy(d, t) { const f = noise(d, t, 3.2, 'lowpass', 300, 0.7, 0.35, 1.4); f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(900, t + 1.4); f.frequency.linearRampToValueAtTime(240, t + 3.2); tone(d, t, 'sawtooth', 62, 48, 3.0, 0.02, 1.2); },
  plane(d, t) { const f = noise(d, t, 9, 'lowpass', 220, 0.6, 0.18, 3.5); f.frequency.linearRampToValueAtTime(380, t + 5); },
  boiler(d, t) { noise(d, t, 0.02, 'bandpass', 2000, 4, 0.5, 0.001); const f = noise(d, t + 0.25, 1.8, 'lowpass', 180, 0.8, 0.4, 0.15); f.frequency.linearRampToValueAtTime(320, t + 1.8); },
  timer(d, t) { for (let i = 0; i < 14; i++) bell(d, t + i * 0.07, 2600, 0.08, 0.1, [[1, 1], [2.3, 0.3]]); },
  iceMaker(d, t) { for (let i = 0; i < 5; i++) { noise(d, t + i * 0.05 + Math.random() * 0.03, 0.03, 'bandpass', 1600 + Math.random() * 1500, 3, 0.25, 0.001); } tone(d, t + 0.4, 'sine', 120, 90, 0.2, 0.15, 0.01); },
  dice(d, t) { for (let i = 0; i < 7; i++) noise(d, t + i * (0.05 + i * 0.012), 0.02, 'bandpass', 2400 + Math.random() * 1200, 4, 0.4 - i * 0.04, 0.0005); },
  squeak(d, t) { bend(d, t, 'square', [[0, 1500], [0.1, 2200], [0.22, 1300]], 0.05, 0.01); },
  blow(d, t) { noise(d, t, 0.35, 'bandpass', 900, 0.7, 0.35, 0.03); },
  match(d, t) { noise(d, t, 0.06, 'highpass', 3000, 0.7, 0.4, 0.002); noise(d, t + 0.05, 0.5, 'bandpass', 700, 0.8, 0.15, 0.05); },
  splash(d, t) { noise(d, t, 0.18, 'bandpass', 1400, 0.8, 0.3, 0.003); noise(d, t + 0.05, 0.15, 'highpass', 4000, 0.6, 0.15, 0.003); },
  seal(d, t) { noise(d, t, 0.06, 'lowpass', 400, 1, 0.6, 0.002); tone(d, t, 'sine', 90, 70, 0.08, 0.25, 0.002); },
  rustle(d, t) { for (let i = 0; i < 5; i++) noise(d, t + i * 0.06 + Math.random() * 0.04, 0.06, 'bandpass', 2500 + Math.random() * 2500, 1.5, 0.12, 0.004); },
  tapTurn(d, t) { noise(d, t, 0.03, 'bandpass', 1500, 5, 0.25, 0.002); bend(d, t + 0.01, 'sine', [[0, 620], [0.09, 760 + Math.random() * 160], [0.17, 640]], 0.025, 0.03); },
  gurgle(d, t) { let s = t; for (let i = 0; i < 13; i++) { const f = 190 + Math.random() * 170 - i * 6; tone(d, s, 'sine', f, f * (1.5 + Math.random() * 0.7), 0.05 + Math.random() * 0.05, 0.2 - i * 0.009, 0.008); noise(d, s, 0.07, 'bandpass', 520 + Math.random() * 300, 3, 0.14, 0.01); s += 0.06 + Math.random() * 0.08 + i * 0.006; } noise(d, s, 0.3, 'bandpass', 700, 2, 0.12, 0.05); },
  brush(d, t) { for (let i = 0; i < 4; i++) noise(d, t + i * 0.22, 0.14, 'bandpass', 3800, 1, 0.12, 0.03); },
  sizzle(d, t) { noise(d, t, 0.8, 'highpass', 5000, 0.7, 0.05, 0.2); },
  tvSting(d, t) { const n = [72, 76, 79, 84]; n.forEach((m, i) => tone(d, t + i * 0.12, 'triangle', hz(m), hz(m), 0.25, 0.05, 0.01)); },
  // a little music box tune (a simple traditional one): played by the dancing Santa and the musical card
  tune(d, t) { const N = [[67, 1], [72, 1], [72, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [69, 1], [69, 1], [69, 1], [74, 1], [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1], [67, 1]]; let s = t; for (const [m, b] of N) { tone(d, s, 'square', hz(m), hz(m), 0.18 * b, 0.025, 0.004); tone(d, s, 'sine', hz(m) * 2, hz(m) * 2, 0.15 * b, 0.02, 0.004); s += 0.27 * b; } },
  foghorn(d, t) { for (const f of [92, 138]) { const o = tone(d, t, 'sawtooth', f, f * 0.98, 3.2, 0.05, 0.4); } noise(d, t, 3.2, 'lowpass', 300, 1, 0.1, 0.5); },
  bark(d, t) { for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) { const s = t + i * 0.32; bend(d, s, 'sawtooth', [[0, 380], [0.05, 520], [0.14, 300]], 0.05, 0.005); noise(d, s, 0.12, 'bandpass', 900, 2, 0.15, 0.005); } },
  thud(d, t) { tone(d, t, 'sine', 120, 60, 0.12, 0.4, 0.002); noise(d, t, 0.05, 'lowpass', 500, 1, 0.3, 0.001); },
  purr(d, t) { for (let i = 0; i < 10; i++) noise(d, t + i * 0.12, 0.08, 'lowpass', 140, 2, 0.15, 0.02); },
};
export function snd(name, pos = null, vol = 1) {
  if (window.__sfxLog) window.__sfxLog.push('det:' + name);
  try { window.__onSnd && window.__onSnd(name, pos, vol); } catch (e) {}      // (the family can jump at it: life.js)
  if (!bus() || B.ctx.state !== 'running' || !S[name]) return;
  const t = B.ctx.currentTime + 0.01, g = out(pos, vol); try { S[name](g, t); } catch (e) {} done(g, 10);
}
// the mantel clock's quarter chimes (the four notes on the hour, then the hour struck), and a church's bells
export function westminster(pos, hours, vol = 0.8) {
  if (window.__sfxLog) window.__sfxLog.push('det:westminster');
  if (!bus() || B.ctx.state !== 'running') return;
  const g = out(pos, vol); let t = B.ctx.currentTime + 0.05;
  const Q = [[68, 66, 64, 59], [64, 68, 66, 59], [64, 66, 68, 64], [68, 64, 66, 59], [59, 66, 68, 64]];
  for (const ph of Q.slice(1)) { for (let i = 0; i < 4; i++) S.chimeRod(g, t + i * 0.55, hz(ph[i] + 12)); t += 2.6; }
  t += 0.8; for (let i = 0; i < hours; i++) { S.strike(g, t); t += 1.6; }
  done(g, t - B.ctx.currentTime + 4);
}
export function westminsterQ(pos, q, vol = 0.7) {      // a quarter (one phrase), the half (two), three quarters (three)
  if (window.__sfxLog) window.__sfxLog.push('det:quarter' + q);
  if (!bus() || B.ctx.state !== 'running') return;
  const g = out(pos, vol); let t = B.ctx.currentTime + 0.05; const Q = [[68, 66, 64, 59], [64, 68, 66, 59], [64, 66, 68, 64]];
  for (let k = 0; k < q; k++) { const ph = Q[k % 3]; for (let i = 0; i < 4; i++) S.chimeRod(g, t + i * 0.55, hz(ph[i] + 12)); t += 2.6; }
  done(g, t - B.ctx.currentTime + 4);
}
export function carriageChime(pos, hours, vol = 0.6) {
  if (window.__sfxLog) window.__sfxLog.push('det:carriage');
  if (!bus() || B.ctx.state !== 'running') return;
  const g = out(pos, vol); let t = B.ctx.currentTime + 0.05; for (let i = 0; i < hours; i++) { S.carriage(g, t); t += 0.9; } done(g, t - B.ctx.currentTime + 3);
}
export function churchBells(pos, n = 8, vol = 0.5) {
  if (window.__sfxLog) window.__sfxLog.push('det:church');
  if (!bus() || B.ctx.state !== 'running') return;
  const g = out(pos, vol, 30, 0.3); let t = B.ctx.currentTime + 0.05; const P = [0, 2, 4, 5, 7, 9, 11, 12];
  for (let i = 0; i < n; i++) { bell(g, t, 330 * Math.pow(2, -P[(7 - i % 8)] / 12), 4, 0.25, [[0.5, 0.5], [1, 1], [1.19, 0.35], [1.5, 0.25], [2, 0.3]]); t += 0.55; }
  done(g, t - B.ctx.currentTime + 6);
}
export function tvBabble(pos, vol = 0.5) {
  if (!bus() || B.ctx.state !== 'running') return;
  const { ctx } = B, g = out(pos, vol, 1.2, 1.2); let t = ctx.currentTime + 0.02;
  const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 900; lp.Q.value = 0.6; lp.connect(g);
  const f0 = Math.random() < 0.5 ? 120 : 210;
  for (let i = 0, n = 5 + Math.floor(Math.random() * 7); i < n; i++) { const f = f0 * (0.85 + Math.random() * 0.4), o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (0.8 + Math.random() * 0.4), t + 0.1);
    const e = ctx.createGain(); env(e, t, 0.02, 0.12, 0.09); o.connect(e); e.connect(lp); o.start(t); o.stop(t + 0.15); t += 0.1 + Math.random() * 0.08; }
  done(g, t - ctx.currentTime + 1);
}

// ---- loops that run while you're near: hum, kettle rumble, the tap running, distant traffic, a washing machine
// loop(kind) -> { set(vol, pos) }: started the first time it's turned up, its volume eased; silent (and stopped) when far
const LOOPS = {
  fridge: (ctx, g) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; const k = ctx.createGain(); k.gain.value = 0.18; o.connect(f); f.connect(k); k.connect(g);
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 100; const k2 = ctx.createGain(); k2.gain.value = 0.1; o2.connect(k2); k2.connect(g);
    const l = ctx.createOscillator(); l.frequency.value = 0.21; const lg = ctx.createGain(); lg.gain.value = 0.05; l.connect(lg); lg.connect(k.gain); return [o, o2, l]; },
  kettle: (ctx, g) => { const s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; s.playbackRate.value = 0.6; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 2; s.connect(f); f.connect(g);
    const s2 = ctx.createBufferSource(); s2.buffer = B.noise; s2.loop = true; const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2500; f2.Q.value = 1.5; const k2 = ctx.createGain(); k2.gain.value = 0.25; s2.connect(f2); f2.connect(k2); k2.connect(g); g._f = f; return [s, s2]; },
  tap: (ctx, g) => { const s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.7; s.connect(f); f.connect(g); return [s]; },
  // water into a sink: the rush of it (_f: higher as whatever's under it fills), a hiss on top, and a wandering gurgle
  water: (ctx, g) => { const s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1000; f.Q.value = 0.8; s.connect(f); f.connect(g);
    const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 4200; const hk = ctx.createGain(); hk.gain.value = 0.16; s.connect(h); h.connect(hk); hk.connect(g); const w = ctx.createBiquadFilter(); w.type = 'bandpass'; w.frequency.value = 480; w.Q.value = 7; const wk = ctx.createGain(); wk.gain.value = 0.9; s.connect(w); w.connect(wk); wk.connect(g);
    const l = ctx.createOscillator(); l.frequency.value = 5.3; const lg = ctx.createGain(); lg.gain.value = 170; l.connect(lg); lg.connect(w.frequency); const l2 = ctx.createOscillator(); l2.frequency.value = 3.1; const lh = ctx.createGain(); lh.gain.value = 0.55; l2.connect(lh); lh.connect(wk.gain); g._f = f; return [s, l, l2]; },
  shower: (ctx, g) => { const s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.45; s.connect(f); f.connect(g); const s2 = ctx.createBufferSource(); s2.buffer = B.noise; s2.loop = true; s2.playbackRate.value = 0.5; const p = ctx.createBiquadFilter(); p.type = 'lowpass'; p.frequency.value = 520; const pk = ctx.createGain(); pk.gain.value = 0.5; s2.connect(p); p.connect(pk); pk.connect(g); g._f = f; return [s, s2]; },
  traffic: (ctx, g) => { const s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; s.playbackRate.value = 0.4; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; s.connect(f); f.connect(g);
    const l = ctx.createOscillator(); l.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 120; l.connect(lg); lg.connect(f.frequency); return [s, l]; },
  washer: (ctx, g) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 75; const k = ctx.createGain(); k.gain.value = 0.12; o.connect(k); k.connect(g);
    const s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; s.playbackRate.value = 0.5; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 1; const k2 = ctx.createGain(); k2.gain.value = 0.5; s.connect(f); f.connect(k2); k2.connect(g);
    const l = ctx.createOscillator(); l.frequency.value = 0.5; const lg = ctx.createGain(); lg.gain.value = 0.35; l.connect(lg); lg.connect(k2.gain); return [o, s, l]; },
  fire: (ctx, g) => { const s = ctx.createBufferSource(); s.buffer = B.noise; s.loop = true; s.playbackRate.value = 0.3; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; s.connect(f); f.connect(g); return [s]; },
};
// (more of them, from elsewhere: moving_sound.js)
export const more = (f, l) => { Object.assign(S, f({ tone, noise, bell, bend, hz })); if (l) Object.assign(LOOPS, l({ noise: () => B.noise })); };
const LOUD = new Set();      // (the ones sounding now)
onLeave(() => { for (const l of LOUD) l.end(); LOUD.clear(); });      // (left this house: its fridge stops humming)
export function loop(kind) {
  let g = null, srcs = null, offT = 0;
  const me = {
    end() { if (!g) return; for (const s of srcs) try { s.stop(); } catch (e) {} const gg = g; setTimeout(() => { try { gg.disconnect(); gg._p && gg._p.disconnect(); } catch (e) {} }, 300); g = null; srcs = null; offT = 0; LOUD.delete(me); },
    set(vol, pos) {
      if (!bus() || B.ctx.state !== 'running') return;
      const { ctx } = B;
      if (vol > 0.002 && !g) { g = out(pos, 0); g.gain.value = 0; srcs = LOOPS[kind](ctx, g); for (const s of srcs) s.start(); LOUD.add(me); this._v = undefined; this._p = null; this._pi = undefined; }
      if (!g) return;
      // (only told when something's changed: a new ramp every frame for every sound piled up work for the audio thread)
      const moved = pos && (!this._p || Math.abs(pos.x - this._p.x) + Math.abs(pos.y - this._p.y) + Math.abs(pos.z - this._p.z) > 0.01);
      if (moved && g._p) { const p = g._p; if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } (this._p || (this._p = { x: 0, y: 0, z: 0 })).x = pos.x; this._p.y = pos.y; this._p.z = pos.z; }
      if (this._v === undefined || Math.abs(vol - this._v) > Math.max(0.0015, this._v * 0.03) || (vol <= 0.002 && this._v > 0)) { g.gain.setTargetAtTime(vol, ctx.currentTime, 0.15); this._v = vol <= 0.002 ? 0 : vol; }
      if (g._f && this.pitch && (this._pi === undefined || Math.abs(this.pitch - this._pi) > this._pi * 0.005)) { g._f.frequency.setTargetAtTime(this.pitch, ctx.currentTime, 0.3); this._pi = this.pitch; }
      if (vol <= 0.002) { if ((offT += 1) > 120) me.end(); }
      else offT = 0;
    },
  };
  return me;
}
