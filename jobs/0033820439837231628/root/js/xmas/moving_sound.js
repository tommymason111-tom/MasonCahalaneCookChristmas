// WHAT THE MOVING PARTS SOUND LIKE (moving.js), made up on the spot as the rest of the little sounds are (details_sound.js)
import { more } from './details_sound.js';
more(({ tone, noise, bend, bell }) => ({
  hinge(d, t) { bend(d, t, 'sawtooth', [[0, 210 + Math.random() * 50], [0.1, 290], [0.2, 240]], 0.012, 0.03); noise(d, t, 0.12, 'bandpass', 1500, 5, 0.06, 0.02); },
  knock(d, t) { tone(d, t, 'triangle', 420, 300, 0.05, 0.22, 0.001); noise(d, t, 0.03, 'bandpass', 1400, 3, 0.3, 0.001); },
  lidShut(d, t) { tone(d, t, 'triangle', 310, 190, 0.09, 0.4, 0.001); noise(d, t, 0.04, 'bandpass', 1100, 2, 0.6, 0.001); tone(d, t + 0.004, 'sine', 1240, 1180, 0.09, 0.05, 0.001); },
  binShut(d, t) { tone(d, t, 'sine', 150, 88, 0.16, 0.5, 0.002); noise(d, t, 0.07, 'lowpass', 900, 1, 0.6, 0.001); noise(d, t + 0.05, 0.05, 'bandpass', 700, 2, 0.2, 0.001); },
  steelShut(d, t) { bell(d, t, 640, 0.18, 0.09, [[1, 1], [2.3, 0.6], [3.9, 0.3]]); noise(d, t, 0.04, 'bandpass', 2100, 3, 0.4, 0.001); },
  panLid(d, t) { for (let i = 0; i < 4; i++) { const s = t + i * (0.045 - i * 0.006); bell(d, s, 1480 + i * 40, 0.12, 0.06 / (1 + i * 0.5), [[1, 1], [2.6, 0.5], [4.4, 0.25]]); } },
  flapShut(d, t) { noise(d, t, 0.025, 'bandpass', 2700, 4, 0.55, 0.001); bell(d, t, 1050, 0.12, 0.08, [[1, 1], [2.7, 0.5]]); },
  latch(d, t) { noise(d, t, 0.02, 'bandpass', 1900, 5, 0.6, 0.001); tone(d, t, 'triangle', 520, 380, 0.04, 0.16, 0.001); noise(d, t + 0.05, 0.015, 'bandpass', 2600, 5, 0.3, 0.001); },
  rattle(d, t) { for (let i = 0; i < 6; i++) noise(d, t + i * (0.032 + Math.random() * 0.014), 0.022, 'bandpass', 1500 + Math.random() * 1300, 5, 0.32 - i * 0.045, 0.001); },
  signShake(d, t) { for (let i = 0; i < 9; i++) { const s = t + i * 0.034; noise(d, s, 0.022, 'bandpass', 1100 + (i % 2) * 500, 6, 0.3 - i * 0.03, 0.001); tone(d, s, 'triangle', 340 + (i % 2) * 60, 320, 0.03, 0.07 - i * 0.006, 0.001); } },
  wheelTick(d, t) { noise(d, t, 0.008, 'bandpass', 3400, 7, 0.45, 0.0005); },
  chair(d, t) { bend(d, t, 'sawtooth', [[0, 118], [0.16, 150], [0.34, 128], [0.5, 142]], 0.014, 0.05); noise(d, t, 0.4, 'bandpass', 520, 3, 0.05, 0.08); },
  swishCurtain(d, t) { for (let i = 0; i < 7; i++) { noise(d, t + i * 0.06, 0.03, 'bandpass', 3600 + Math.random() * 900, 5, 0.2, 0.002); bell(d, t + i * 0.06 + 0.01, 2300 + Math.random() * 500, 0.05, 0.02, [[1, 1], [2.1, 0.4]]); } noise(d, t, 0.5, 'bandpass', 1500, 0.7, 0.14, 0.08); },
  louvres(d, t) { for (let i = 0; i < 9; i++) noise(d, t + i * 0.055 + Math.random() * 0.02, 0.03, 'bandpass', 1900 + Math.random() * 900, 4, 0.11, 0.003); noise(d, t, 0.5, 'bandpass', 900, 0.8, 0.05, 0.08); },
  paperRoll(d, t) { for (let i = 0; i < 8; i++) noise(d, t + i * 0.055, 0.045, 'bandpass', 2300 + (i % 2) * 500, 1.6, 0.13, 0.006); noise(d, t, 0.4, 'lowpass', 500, 1, 0.1, 0.03); },
  cloth(d, t) { noise(d, t, 0.18, 'lowpass', 1100, 0.8, 0.2, 0.03); },
  spring(d, t) { bend(d, t, 'triangle', [[0, 300], [0.05, 640], [0.12, 420], [0.2, 520]], 0.05, 0.004); noise(d, t, 0.03, 'bandpass', 1800, 4, 0.25, 0.001); },
  dial(d, t) { for (let i = 0; i < 3; i++) noise(d, t + i * 0.045, 0.01, 'bandpass', 2300, 6, 0.5, 0.0006); },
  rocker(d, t) { noise(d, t, 0.009, 'bandpass', 1700, 4, 0.9, 0.0004); tone(d, t, 'triangle', 760, 520, 0.018, 0.16, 0.0005); },
  cord(d, t) { noise(d, t, 0.02, 'bandpass', 1300, 4, 0.5, 0.001); noise(d, t + 0.16, 0.012, 'bandpass', 2200, 5, 0.75, 0.0005); tone(d, t + 0.16, 'triangle', 700, 480, 0.02, 0.14, 0.0005); },
  // a flush: the button's clunk, the rush of it, away down the pan, then the cistern filling up behind it
  flush(d, t) { noise(d, t, 0.03, 'lowpass', 900, 2, 0.5, 0.001); const a = noise(d, t + 0.08, 2.6, 'bandpass', 900, 0.6, 0.6, 0.16); a.frequency.setValueAtTime(700, t + 0.08); a.frequency.linearRampToValueAtTime(1500, t + 0.7); a.frequency.linearRampToValueAtTime(420, t + 2.6); noise(d, t + 0.1, 1.9, 'highpass', 3600, 0.6, 0.12, 0.2);
    for (let i = 0; i < 9; i++) { const f = 240 - i * 12 + Math.random() * 60; tone(d, t + 1.75 + i * 0.1, 'sine', f, f * 1.7, 0.07, 0.17 - i * 0.012, 0.01); } const b = noise(d, t + 2.5, 5.6, 'bandpass', 2600, 0.9, 0.055, 0.8); b.frequency.setValueAtTime(2100, t + 2.5); b.frequency.linearRampToValueAtTime(3900, t + 8); },
  // (pressed again before it's filled up: a clunk, and not much else)
  flushEmpty(d, t) { noise(d, t, 0.03, 'lowpass', 900, 2, 0.5, 0.001); tone(d, t + 0.03, 'sine', 190, 120, 0.1, 0.25, 0.003); noise(d, t + 0.1, 0.35, 'bandpass', 800, 0.8, 0.12, 0.05); },
}), ({ noise }) => ({
  // a little fan in a bathroom's wall: its hum and the air going through it
  fan: (ctx, g) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 118; const k = ctx.createGain(); k.gain.value = 0.16; o.connect(k); k.connect(g); const s = ctx.createBufferSource(); s.buffer = noise(); s.loop = true; s.playbackRate.value = 0.7; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 760; f.Q.value = 0.6; const k2 = ctx.createGain(); k2.gain.value = 0.42; s.connect(f); f.connect(k2); k2.connect(g); return [o, s]; },
}));
