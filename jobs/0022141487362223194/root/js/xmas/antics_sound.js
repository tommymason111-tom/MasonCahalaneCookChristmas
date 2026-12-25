// THE NOISES THAT GO ON (antics.js): the robot vacuum's whirr, the drone's buzz, a trolley's rattle, a suitcase's wheels, a tin rolling. All made here, none recorded.
//   const s = loop('vac'); s.at(pos, 1) every picture: where it is, how loud; s.stop()
import { fxBus } from '../audio.js';
const SET = {      // [the hum's shape and notes, how loud], [the hiss: what kind, where, how sharp, how loud], [the rattle: times a second, how deep]
  vac: [['sawtooth', [96, 193, 388], 0.05], ['bandpass', 1500, 0.7, 0.16], null], drone: [['sawtooth', [212, 219, 431, 437], 0.045], ['bandpass', 3200, 1.2, 0.05], [23, 0.35]],
  trolley: [null, ['bandpass', 3400, 2.2, 0.5], [17, 0.95]], wheels: [null, ['lowpass', 620, 0.8, 0.5], [31, 0.6]], tin: [['triangle', [310, 622], 0.03], ['bandpass', 1100, 3, 0.6], [9, 0.5]],
};
const none = { at() {}, stop() {} };
export function loop(kind) {
  const B = fxBus(), S = SET[kind]; if (!B || !S) return none; const { ctx, out, noise } = B, t = ctx.currentTime, g = ctx.createGain(), p = ctx.createPanner(), run = []; g.gain.value = 0; p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 1; p.rolloffFactor = 1; p.maxDistance = 40; g.connect(p); p.connect(out);
  if (S[0]) for (const f of S[0][1]) { const o = ctx.createOscillator(), a = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = S[0][0]; o.frequency.value = f; a.gain.value = S[0][2]; l.type = 'lowpass'; l.frequency.value = f * 5; o.connect(l); l.connect(a); a.connect(g); o.start(t); run.push(o); }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), n = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = S[1][0]; f.frequency.value = S[1][1]; f.Q.value = S[1][2]; n.gain.value = S[1][3]; s.connect(f); f.connect(n); n.connect(g); s.start(t, Math.random() * 0.4); run.push(s);
  if (S[2]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'square'; o.frequency.value = S[2][0]; a.gain.value = S[1][3] * S[2][1] * 0.5; n.gain.value = S[1][3] * (1 - S[2][1] * 0.5); o.connect(a); a.connect(n.gain); o.start(t); run.push(o); }
  const T = (k, v, w) => { if (k.setTargetAtTime) k.setTargetAtTime(v, ctx.currentTime, w); else k.value = v; }; let over = false;
  return { at(q, v = 1) { if (over) return; T(g.gain, v, 0.05); if (p.positionX) { T(p.positionX, q.x, 0.02); T(p.positionY, q.y, 0.02); T(p.positionZ, q.z, 0.02); } else p.setPosition(q.x, q.y, q.z); },
    stop() { if (over) return; over = true; T(g.gain, 0, 0.05); for (const o of run) try { o.stop(ctx.currentTime + 0.35); } catch (e) {} setTimeout(() => { try { g.disconnect(); p.disconnect(); } catch (e) {} }, 700); } };
}
