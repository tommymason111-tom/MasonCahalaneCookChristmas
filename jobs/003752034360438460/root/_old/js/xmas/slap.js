// A PROPER SLAP: an open hand landing on somebody. Five of them (assets/sounds/slap/slaps.mp3: real ones, with the skin, the wet and the room put in), each two ways: on a face it's crisp, on the rest of them it's duller with a bit
// of a thump under it. The harder it is the louder and lower it comes, and a hard one rings round the room after. Never the same one twice running, and never quite the same note.
//   load()                              fetched and got ready once you've been in a few seconds. Till then there's the game's own made-up one
//   land(hw, part, at, speed, res, h)   somebody's been hit, just now: the noise of it, there and then. hw: the word that goes up (hitwords.js), changed for one that goes with a slap. part: which bit of them;
//                                       speed: how fast the hand was going; res: 'ko' if they've gone over; h: which hand (none: a tap or a click, always a slap). A closed fist is a punch, as ever: hw's own noise. true if it was a slap
//   open(h)                             is that hand open? (Controllers: nothing squeezed. Your own hands: the fingers out)
import { audioCtx, decodeClip, playBuffer, sfx } from '../audio.js'; import { hapticFor } from '../haptics.js';

/*<files>*/const FILES = {"slaps.mp3": "669d8f6a8c"};/*</files>*/      // (filled in by tools/teddy/prints.py)
// (where each one starts in the file, in seconds: five on a face, five on a body, then what's left ringing after either. FIRST: how far into the first one its bang is, so a decoder that puts a bit of nothing in front is allowed for)
const AT = [0.06, 0.38, 0.7, 1.02, 1.34, 1.66, 1.98, 2.3, 2.62, 2.94, 3.26, 4.27], HIT = 0.26, RING = 0.95, FIRST = 0.0006;
const LIGHT = ['SLAP!', 'SMACK!', 'CLAP!', 'THWAP!'], HARD = ['SLAAAP!', 'SMAAACK!', 'KER-SLAP!', 'WHAPPP!', 'CRAAACK!'];
let clips = null, asked = false, last = -1, word = ''; export const SLAPS = { get in() { return !!clips; }, get clips() { return clips; }, n: 0, last: null };      // (for the tests)

export async function load() {
  const x = audioCtx(); if (asked || !x) return; asked = true;
  try { const r = await fetch('./assets/sounds/slap/slaps.mp3?v=' + FILES['slaps.mp3']); if (!r.ok) throw 0; const b = await decodeClip(await r.arrayBuffer()), d = b.getChannelData(0), q = b.sampleRate; let i = 0; while (i < d.length && Math.abs(d[i]) < 0.3) i++; const late = Math.max(-0.02, Math.min(0.08, i / q - AT[0] - FIRST));
    const L = []; for (let k = 0; k < AT.length; k++) { const s = Math.max(0, Math.round((AT[k] + late) * q)), n = Math.round((k < 10 ? HIT : RING) * q), c = x.createBuffer(1, n, q); c.copyToChannel(d.subarray(s, s + n), 0); L.push(c); await new Promise(r => setTimeout(r, 30)); } clips = L; }
  catch (e) { asked = false; }
}
const pick = (L) => { const M = L.filter(w => w !== word); return word = M[Math.floor(Math.random() * M.length)]; };
export function open(h) {
  if (!h) return true; const J = h.isHand && h.hand ? h.hand.joints : null;
  if (J) { const w = J.wrist, a = J['middle-finger-tip'], b = J['ring-finger-tip'], k = J['middle-finger-phalanx-proximal']; return !w || !a || !b || !k || (a.position.distanceTo(w.position) + b.position.distanceTo(w.position)) / 2 > 1.45 * k.position.distanceTo(w.position); }      // (a fist's fingertips are back by its knuckles: 1.1 or so. A flat hand's are nearly twice as far out)
  const g = h.source && h.source.gamepad && h.source.gamepad.buttons, s = g && g[1]; return !(h.sq || s && s.value > 0.45);
}
export function land(hw, part, at, speed, res, h = null) {
  if (!open(h)) { sfx(hw.sfx, at, hw.vol); return false; }
  // (how hard, 0 to 1. A finger's always as fast as the next one, so those are whatever they happen to be)
  const face = part.name === 'head', k = h ? Math.max(res === 'ko' ? 0.6 : 0, Math.min(1, (speed - 1.5) / 3.6)) : (res === 'ko' ? 0.62 : 0.3) + Math.random() * 0.33, hard = k > 0.45;
  hw.text = pick(hard ? HARD : LIGHT); SLAPS.n++;
  if (!clips) { load(); sfx('slap', at, 0.6 + 0.6 * k); return true; }
  let i = Math.floor(Math.random() * 4); if (i >= last) i++; last = i; const rate = (1.06 - 0.13 * k) * (0.96 + Math.random() * 0.08), vol = 0.4 + 0.6 * k;
  SLAPS.last = { i, face, k, rate, vol }; if (window.__sfxLog) window.__sfxLog.push('slap_' + (face ? 'face' : 'body') + (i + 1)); hapticFor('slap', at);
  playBuffer(clips[i + (face ? 0 : 5)], at, vol, null, false, rate); if (k > 0.2) playBuffer(clips[face ? 10 : 11], at, 0.62 * (k - 0.1), null, false, rate * (0.97 + Math.random() * 0.06)); return true;
}
