// HIT A NEIGHBOUR AND THEY'LL TELL YOU WHAT THEY THINK OF YOU: out loud, in their own voice, as soon as they've got over the yelp (or have landed), and worse the more you do it. What they say's in rude_lines.js.
//   cross(c, how, yelp)    c (npc.js's Local) has been hit. how: light, wallop, thrown, car, food, wet. yelp: how long the "ow!" is (ouch.js), so they never talk over themselves. false: they're keeping it clean
//   mutter(c, dt)          every picture, while they've something to say (c.cross)
//   polite(c)              nobody swears at Nan: if that's who you are, it's all as it was. Nor does anybody without a voice of their own
//   witness(N, b, c)       b saw you do it to c. Waits for c to finish
//   puddle(N)              the swimming pool: jump in, or slap the water, next to somebody
//   cop(c, k)              the police, in the secret bit: what they'd say for k, if it's to be one of these
// The family don't, ever: they're none of them Locals, and nothing here knows them.
import { RUDE, COPS } from './rude_lines.js';
import { quiet, more, speaking } from './npcvoice.js';

const FORGET = 90, pick = (L) => L[Math.floor(Math.random() * L.length)], of = (c) => RUDE[c.P.id];      // (FORGET: so many seconds of being left alone, and they start again from the beginning)
export const polite = (c) => { const g = c.N ? c.N.g : c.g; return !g || g.me === 'joan' || !(RUDE[c.P.id] || COPS[c.P.id]); };

// what they've got for it: the first time it's about what you've just done, then it's you again, then that's three times
function lines(c, how, n) { const T = of(c); return n === 2 ? T.again : n === 3 ? T.third : T[how] || T.light; }
export function cross(c, how, yelp = 0) {
  if (polite(c)) return false; const N = c.N, M = c.mem, gap = N.t - (M.hitT ?? -999); if (gap > FORGET) M.goes = 0; if (gap > 2.2 || !M.goes) M.goes = (M.goes || 0) + 1; M.hitT = N.t; more(c, 'rude');
  // (whatever they were saying stops here)
  quiet(c); c.speakT = Math.min(c.speakT, 0.05); c.speakPri = 0; const was = c.cross; c.cross = { how: was && was.how !== 'light' && how === 'light' ? was.how : how, n: M.goes, t: 0, wait: yelp + 0.12, next: M.goes > 3 }; return true;
}
export function mutter(c, dt) {
  const R = c.cross, N = c.N; R.t += dt; if (c.gone || c.leaving || c.state === 'grabbed' || c.faded < 0.5 || R.t > 14) { c.cross = null; return; }
  if (c.air > 0 && R.t < 7) { R.wait = 0.45; return; }      // (still in the air: when they've landed)
  if (R.on) { if (speaking(c) || !c.vo && c.speakT > 0.7) return; R.on = false; R.wait = 0.15; } if ((R.wait -= dt) > 0) return;
  const T = of(c), t = c.pickFrom(R.again ? [...T[R.how] || T.light, ...T.wallop] : lines(c, R.how, R.n)); c.speakT = 0; if (!c.say(t, 6)) { c.cross = null; return; } c.saidT = N.t; N.quiet = Math.max(N.quiet, 2.5); c.met = c.met || N.t;
  if (c.down) { if (c.pendingLine && !R.next && (R.n > 1 || Math.random() < 0.5)) c.pendingLine = c.pickFrom([...T[R.how] || T.light, ...T.wallop]); } else { c.fistT = 2.4; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; if (c.w) c.w.hold = 2.5; } if (!c.seated) { c.faceYaw = null; c.nextMove = Math.max(c.nextMove, 4); } N.look(c, N.g.player.head, 3); }
  if (R.next) { R.next = false; R.again = R.on = true; } else c.cross = null;      // (four times or more: there's another where that came from)
}
export function witness(N, b, c, tries = 0) {
  if (polite(c) || !of(b)) return false; if (c.cross || speaking(c)) { if (tries < 14) N.later(0.4, () => { if (!b.gone && !b.down) witness(N, b, c, tries + 1) || b.speak('oi', 4, c.name); }); return true; }
  if (c.mem.goes < 3 && Math.random() < 0.3) return false; more(b, 'rude'); if (!b.say(b.pickFrom(of(b).oi), 4)) return true; b.saidT = N.t; b.fistT = 1.8; N.look(b, N.g.player.head, 3); N.quiet = 3; return true;
}
// a fist shaken at you, in the hand that's free (the left: the other's for the tea). Called with the rest of how they're standing
export function fist(c, t) { const r = c.rag, k = Math.sin(t * 17); r.aim('uArmL', 0.5, -0.12, 0.62); r.aim('lArmL', 0.02 + k * 0.05, 1, 0.42 + k * 0.3); }
export function clench(c) { const h = c.rag.handPose && c.rag.handPose.lArmL; if (h) { h.curl = h.index = h.mid = h.ring = h.pinky = 1.5; h.thumb = 0.8; } }
export function puddle(N) {
  const P = N.g.room.park && N.g.room.park.pool; if (!P || !P.splash) return; const was = P.splash;
  P.splash = function (x, z, k = 1) { was.call(this, x, z, k); if (k < 0.28) return; const h = N.g.player.head, you = Math.hypot(x - h.x, z - h.z) < 1.4;
    for (const c of N.on) { const o = c.rag.root, d = Math.hypot(o.x - x, o.z - z), inn = d < 0.6 && c.state === 'ko'; if (inn) { c.air = 0; cross(c, 'wet', 0.5); } else if (you && !c.down && c.faded === 1 && d < 0.9 + 1.5 * k && N.t - (c.wetT ?? -9) > 2.5) { c.wetT = N.t; c.jumpT = 0.45; if (cross(c, 'wet', 0.25)) N.happened('hit', c); } } };
}
export function cop(c, k) { const L = (COPS[c.P.id] || {})[k]; if (!L || polite(c)) return null; more(c, 'rude'); return Math.random() < 0.6 ? L : null; }
