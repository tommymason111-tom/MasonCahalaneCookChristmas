// WHAT FLYING, BEAMS AND LIGHT SOUND LIKE (sky.js): made up as they're played, no files, out through the game's own effects (so its volume and mute work). The ones that go on (the wind past your ears, the beams' hum) are made
// the first time they're wanted, turned up and down after that, and stopped a couple of seconds after they've gone quiet.
import { fxBus } from '../../audio.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export class SkySound {
  constructor() { this.on = {}; this.last = {}; }
  bus() { const B = fxBus(); return B && B.ctx.state === 'running' ? B : null; }
  // one that goes on: made by make(ctx, out) -> [what to stop], its loudness and note eased to where you ask
  held(id, k, make, set) {
    let L = this.on[id]; const B = this.bus(); if (!L) { if (k <= 0.001 || !B) return; const g = B.ctx.createGain(); g.gain.value = 0.0001; g.connect(B.out); L = this.on[id] = { g, ctx: B.ctx, k: 0, quiet: 0, ...make(B.ctx, g, B.noise) }; }
    if (Math.abs(k - L.k) > 0.01 || (k === 0 && L.k)) { L.k = k; L.g.gain.setTargetAtTime(Math.max(0.0001, k), L.ctx.currentTime, k ? 0.09 : 0.14); L.quiet = L.ctx.currentTime; } if (set && k > 0) set(L); if (k <= 0 && L.ctx.currentTime - L.quiet > 2) this.stop(id); }
  stop(id) { const L = this.on[id]; if (!L) return; delete this.on[id]; for (const s of L.src) try { s.stop(); s.disconnect(); } catch (e) { /* gone */ } try { L.g.disconnect(); } catch (e) { /* gone */ } }
  hiss(ctx, to, noise, type, f, q, rate = 1) { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = rate; const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(to); s.start(0, Math.random() * 0.5); return [s, b]; }
  hum(ctx, to, type, f, k) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.value = k; o.connect(g); g.connect(to); o.start(); return o; }
  wind(sp) { const k = clamp((sp - 2) / 75, 0, 1); this.held('wind', k <= 0 ? 0 : 0.05 + 0.34 * k, (c, g, n) => { const [s, f] = this.hiss(c, g, n, 'bandpass', 380, 0.6, 0.6); return { src: [s], f }; }, (L) => { if (Math.abs(sp - (L.sp || 0)) > 1.5) { L.sp = sp; L.f.frequency.setTargetAtTime(300 + sp * 17, L.ctx.currentTime, 0.12); } });
    // (and over that, getting on for flat out, a thin high whistle of it that climbs as he does)
    const q = clamp((sp - 34) / 62, 0, 1); this.held('rush', q <= 0 ? 0 : 0.02 + 0.13 * q, (c, g, n) => { const [s, f] = this.hiss(c, g, n, 'bandpass', 1500, 5, 1); return { src: [s], f }; }, (L) => { if (Math.abs(sp - (L.sp || 0)) > 1.5) { L.sp = sp; L.f.frequency.setTargetAtTime(900 + sp * 24, L.ctx.currentTime, 0.15); } }); }
  // the eyes: a warm hum with a flutter in it, like a toaster with ideas; the palms: lower and rounder, two notes that agree
  eyes(k) { this.held('eyes', 0.16 * k, (c, g, n) => { const lo = c.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 1500; lo.connect(g); const a = this.hum(c, lo, 'sawtooth', 196, 0.28), b = this.hum(c, lo, 'sawtooth', 197.7, 0.28), d = this.hum(c, lo, 'triangle', 588, 0.3), [s] = this.hiss(c, g, n, 'highpass', 5200, 0.7); return { src: [a, b, d, s] }; }); }
  palm(k) { this.held('palm', 0.2 * k, (c, g) => ({ src: [this.hum(c, g, 'triangle', 220, 0.4), this.hum(c, g, 'triangle', 330.8, 0.3), this.hum(c, g, 'sine', 442, 0.3)] })); }
  charge(k, note) { this.held('charge', k ? 0.10 : 0, (c, g) => { const a = this.hum(c, g, 'sine', 330, 0.6), b = this.hum(c, g, 'triangle', 495, 0.25); return { src: [a, b], a, b }; }, (L) => { const f = 262 * Math.pow(2, note * 1.0); L.a.frequency.setTargetAtTime(f, L.ctx.currentTime, 0.1); L.b.frequency.setTargetAtTime(f * 1.5, L.ctx.currentTime, 0.1); }); }
  // (a ball of light growing: a low hum that climbs with it, and beats quicker)
  pulse(on, s) { this.held('pulse', on ? 0.07 + 0.11 * s : 0, (c, g, n) => { const a = this.hum(c, g, 'triangle', 98, 0.7), b = this.hum(c, g, 'sine', 147, 0.45), [w, f] = this.hiss(c, g, n, 'bandpass', 500, 1.2, 0.8); return { src: [a, b, w], a, b, f }; }, (L) => { const t = L.ctx.currentTime, f = 98 * Math.pow(2, s * 1.5); L.a.frequency.setTargetAtTime(f, t, 0.08); L.b.frequency.setTargetAtTime(f * 1.5 + 3 + 9 * s, t, 0.08); if (L.f && L.f.frequency) L.f.frequency.setTargetAtTime(500 + 1500 * s, t, 0.08); }); }
  fire(s) { const B = this.once('fire', 0.06); if (!B) return; this.note(B, 'triangle', 620 - 330 * s, 170 - 90 * s, 0.28 + 0.25 * s, 0.26 + 0.2 * s); this.puff(B, 0.35 + 0.4 * s, 'bandpass', 2600, 500, 0.8, 0.3 + 0.4 * s, 0.006); if (s > 0.3) this.note(B, 'sine', 120, 38, 0.45, 0.7 * s); }
  burstIt(s) { const B = this.once('burstit', 0.08); if (!B) return; this.puff(B, 0.4 + 0.5 * s, 'lowpass', 3800, 200, 0.6, 0.35 + 0.6 * s, 0.003); this.note(B, 'sine', 130, 34, 0.4 + 0.3 * s, 0.3 + 0.55 * s); }
  sizzle(k) { this.held('sizzle', 0.12 * k, (c, g, n) => ({ src: [this.hiss(c, g, n, 'bandpass', 4200, 0.8, 0.8)[0]] })); }
  // one-offs
  once(id, gap = 0.08) { const B = this.bus(); if (!B) return null; const t = B.ctx.currentTime; if (t - (this.last[id] || -9) < gap) return null; this.last[id] = t; return B; }
  puff(B, dur, type, f0, f1, q, peak, a = 0.01) { const { ctx, out, noise } = B, t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); s.onended = () => g.disconnect(); }
  note(B, type, f0, f1, dur, peak, at = 0, a = 0.008) { const { ctx, out } = B, t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05); o.onended = () => g.disconnect(); }
  up() { const B = this.once('up', 0.4); if (B) this.puff(B, 0.7, 'bandpass', 300, 1500, 0.8, 0.35, 0.12); }
  burst(sp) { const B = this.once('burst', 0.4); if (!B) return; this.puff(B, 0.9, 'lowpass', 1800, 180, 0.7, 0.7, 0.015); this.note(B, 'sine', 95, 38, 0.5, 0.5); }
  thump(k) { const B = this.once('thump', 0.3); if (!B) return; this.note(B, 'sine', 110, 36, 0.4, 0.7 * k); this.puff(B, 0.35, 'lowpass', 900, 160, 0.6, 0.5 * k); }
  ping() { const B = this.once('ping', 0.1); if (B) { this.note(B, 'triangle', 1180, 900, 0.18, 0.12); this.puff(B, 0.22, 'bandpass', 5200, 2400, 1, 0.16); } }
  pop() { const B = this.once('pop', 0.03); if (B) { this.puff(B, 0.09, 'bandpass', 2400, 700, 0.7, 0.8, 0.002); this.note(B, 'sine', 420, 120, 0.09, 0.4); } }
  // a tin can, hollow and not quite in tune with itself; a melon giving up
  can(k = 0.6) { const B = this.once('can', 0.035); if (!B) return; const f = 900 + Math.random() * 500; this.puff(B, 0.03, 'highpass', 4200, 2600, 0.7, 0.4 * k, 0.001); this.note(B, 'triangle', f, f * 0.985, 0.16, 0.24 * k, 0, 0.001); this.note(B, 'sine', f * 2.63, f * 2.6, 0.11, 0.14 * k, 0, 0.001); this.note(B, 'sine', f * 4.1, f * 4.07, 0.07, 0.07 * k, 0, 0.001); }
  splat() { const B = this.once('splat', 0.1); if (!B) return; this.puff(B, 0.26, 'lowpass', 2600, 260, 1.2, 0.9, 0.003); this.note(B, 'sine', 190, 55, 0.16, 0.5); for (let i = 0; i < 5; i++) this.note(B, 'sine', 260 + Math.random() * 240, 120, 0.06, 0.12, 0.12 + i * 0.05 + Math.random() * 0.03); }
  // one great clap: a crack, the boom under it, and then every window in the place rattling in its frame
  clap() { const B = this.once('clap', 0.3); if (!B) return; this.puff(B, 0.06, 'highpass', 1400, 900, 0.7, 1, 0.001); this.puff(B, 0.75, 'lowpass', 4200, 120, 0.6, 1, 0.002); this.note(B, 'sine', 105, 26, 0.8, 0.9); this.puff(B, 1.3, 'bandpass', 520, 140, 0.6, 0.35, 0.08); for (let i = 0; i < 13; i++) { const t = 0.14 + i * 0.062 + Math.random() * 0.02, k = 0.09 * Math.exp(-i * 0.2), f = 2100 + (i % 3) * 740 + Math.random() * 160; this.note(B, 'triangle', f, f * 0.98, 0.045, k, t, 0.001); this.note(B, 'square', 150 + Math.random() * 40, 110, 0.03, k * 0.8, t, 0.001); } }
  light() { const B = this.once('light', 0.2); if (B) this.puff(B, 0.4, 'highpass', 2200, 5200, 0.6, 0.2, 0.04); }
  bang() { const B = this.once('bang', 0.3); if (B) { this.puff(B, 0.5, 'lowpass', 5200, 220, 0.6, 1, 0.002); this.note(B, 'sine', 130, 34, 0.5, 0.8); this.puff(B, 0.9, 'bandpass', 900, 260, 0.6, 0.3, 0.05); } }
  // a ball of light leaving your hand; landing; the rays all lit
  throwIt() { const B = this.once('throw', 0.1); if (B) { this.note(B, 'triangle', 520, 1040, 0.3, 0.2); this.puff(B, 0.35, 'bandpass', 900, 2600, 0.8, 0.22, 0.02); } }
  bloom() { const B = this.once('bloom', 0.08); if (B) [523, 659, 784, 1047].forEach((f, i) => this.note(B, 'sine', f, f, 0.7, 0.10, i * 0.05)); }
  full() { const B = this.once('full', 1); if (B) [392, 494, 587, 784].forEach((f, i) => this.note(B, 'triangle', f, f, 0.9, 0.11, i * 0.09)); }
  droop() { const B = this.once('droop', 1); if (B) { this.note(B, 'triangle', 440, 165, 1.3, 0.2); this.note(B, 'sine', 330, 110, 1.5, 0.15, 0.1); } }
  off() { for (const id in this.on) this.stop(id); }
}
