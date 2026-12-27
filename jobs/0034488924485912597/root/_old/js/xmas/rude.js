// HIT A NEIGHBOUR AND THEY'LL TELL YOU WHAT THEY THINK OF YOU: out loud, in their own voice, as soon as they've got over the yelp (or have landed). It's a ladder, for each of them, and a minute of
// being left alone brings them back down it: once, something mild about what you've just done; twice and three times, cross; four to six, furious; seven or more, they've lost it: a rant, and they come
// after you a few steps with their arms going, and then storm off. What they say's in rude_lines.js.
//   cross(c, how, yelp)    c (npc.js's Local) has been hit. how: light, wallop, thrown, car, food, wet. yelp: how long the "ow!" is (ouch.js), so they never talk over themselves. false: they're keeping it clean
//   mutter(c, dt)          every picture, while they've something to say, or are after you (c.cross, c.rage)
//   polite(c)              nobody swears at Nan: if that's who you are, it's all as it was. Nor does anybody without a voice of their own
//   witness(N, b, c)       b saw you do it to c. Waits for c to finish
//   puddle(N)              the swimming pool: jump in, or slap the water, next to somebody
//   cop(c, k)              the police, in the secret bit: what they'd say for k, if it's to be one of these
// The family don't, ever: they're none of them Locals, and nothing here knows them.
import { RUDE, COPS, MAD } from './rude_lines.js';
import { quiet, more, speaking, clipped } from './npcvoice.js';

const FORGET = 60, LOST_IT = 7, of = (c) => RUDE[c.P.id], mad = (c) => MAD[c.P.id];      // (FORGET: so many seconds of peace, and they've calmed down)
export const polite = (c) => { const g = c.N ? c.N.g : c.g; return !g || g.me === 'joan' || !(RUDE[c.P.id] || COPS[c.P.id]); };

// what they've got for it, by how many times it's been
function lines(c, how, n) { const T = of(c), F = mad(c), U = c.mem.used; let L = n < 2 ? T[how] || T.light : n === 2 ? [...T.again, ...T.cross] : n === 3 ? [...T.third, ...T.cross] : n < LOST_IT ? F.fury : F.mad.some(t => !U || !U.has(t)) ? F.mad : [...F.mad, ...F.fury]; if (n > 3 && !clipped(c, L)) L = [...T.cross, ...T.third, ...T.wallop]; return L; }      // (clipped: their worst has come down the line. If not, they make do)
// (one they've not said since they last calmed down, if there is one; if not, not the one they've only just said. just: that)
function fresh(c, L) { const U = c.mem.used || (c.mem.used = new Set()); let A = L.filter(t => !U.has(t)); if (!A.length) { for (const t of L) U.delete(t); A = L.length > 1 ? L.filter(t => t !== c.mem.just) : L; } const t = c.pickFrom(A); U.add(t); if (L.length < 5) c.mem.just = t; return t; }
export function cross(c, how, yelp = 0) {
  if (polite(c)) return false; const N = c.N, M = c.mem; if (N.t - (M.hitT ?? -999) > FORGET) { M.goes = 0; M.used && M.used.clear(); } if (!M.goes || N.t - M.goT > 0.9) { M.goes = (M.goes || 0) + 1; M.goT = N.t; } M.hitT = N.t; more(c, 'rude'); more(c, 'mad');
  // (whatever they were saying stops here)
  quiet(c); c.speakT = Math.min(c.speakT, 0.05); c.speakPri = 0; const was = c.cross, n = M.goes; c.rage = null; c.cross = { how: was && was.how !== 'light' && how === 'light' ? was.how : how, n, t: 0, wait: yelp + 0.12, next: n > 3 && n < LOST_IT }; return true;
}
function say(c, t) { const N = c.N; c.speakT = 0; if (!c.say(t, 6)) return false; c.saidT = N.t; N.quiet = Math.max(N.quiet, 2.5); c.met = c.met || N.t; N.look(c, N.g.player.head, 3); return true; }
export function mutter(c, dt) {
  if (c.rage) rage(c, dt); const R = c.cross, N = c.N; if (!R) return; R.t += dt; if (c.gone || c.leaving || c.state === 'grabbed' || c.faded < 0.5 || R.t > 16) { c.cross = null; return; }
  if (c.air > 0 && R.t < 7) { R.wait = 0.45; return; }      // (still in the air: when they've landed)
  if (R.on) { if (speaking(c) || !(c.vo && c.vo.spoke) && c.speakT > 0.7) return; R.on = false; R.wait = 0.15; } if ((R.wait -= dt) > 0) return;
  const T = of(c), lost = R.n >= LOST_IT; if (!say(c, fresh(c, R.again ? [...T.again, ...T.third, ...T.cross, ...T.wallop] : lines(c, R.how, R.n)))) { c.cross = null; return; }
  if (lost) { c.pendingLine = null; c.cross = null; c.rage = { t: 0, n: R.n + 1, up: !c.down, wait: 0, x: c.pos.x, z: c.pos.z, on: 0, off: 0, at: 0, mx: 1e9, mz: 0 }; return; }
  if (c.down) { if (c.pendingLine && !R.next && (R.n > 1 || Math.random() < 0.5)) c.pendingLine = fresh(c, R.n > 3 ? [...T.cross, ...T.wallop] : [...T[R.how] || T.light, ...T.wallop]); } else { c.fistT = 2.6; stop(c, 2.5); if (!c.seated) { c.faceYaw = null; c.nextMove = Math.max(c.nextMove, 4); } }
  if (R.next) { R.next = false; R.again = R.on = true; } else c.cross = null;      // (four times or more: there's another where that came from)
}
function stop(c, hold) { if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; } if (c.w) c.w.hold = Math.max(c.w.hold || 0, hold); }
// (already walking: only where they're going changes, so they never break step)
function go(c, x, z, sp) { if (c.state === 'walk' && c.walkGoal && c.moveTarget) { c.moveTarget.set(x, z); c.walkGoal.x = x; c.walkGoal.z = z; c.walkSpeed = sp; c.stateT = 0; c.walkLimit = 9; if (c.walkT > 9) { c.walkT = 5; c.walkProbe = null; } } else { c.faceYaw = null; c.path = null; c.goTo(x, z, sp); } }
// LOST IT. Up off the ground or out of the chair, and after you, arms going, stopping short of you (nobody ever hits you back); then, when they've said their piece, off in a huff. t: how long they've been up, off: how long they've been storming off
// (somebody behind a bar, or with a wall or a car in the way, does it from where they are)
function rage(c, dt) {
  const R = c.rage, N = c.N, h = N.g.player.head, p = c.pos, end = () => { c.rage = null; if (c.w) c.w.hold = 0; c.dodging = 0; c.nextMove = 0.6; }; if (c.gone || c.leaving || c.state === 'grabbed' || c.faded < 0.5) { c.rage = null; return; }
  if (c.down || c.rag.mode !== 'anim' || c.state === 'recover') { if ((R.on += dt) > 14) c.rage = null; R.up = false; return; }
  if (!R.up) { R.up = true; if (!speaking(c)) { more(c, 'mad'); say(c, fresh(c, lines(c, 'wallop', R.n || LOST_IT))); } }
  if (c.seated && c.unseat) c.unseat(); R.t += dt; c.holdT = c.waveT = c.closeT = 0; c.nextMove = 1.1; c.faceYaw = null; c.dodging = N.t + 0.4; N.quiet = Math.max(N.quiet, 1.2); if (R.off) { R.off += dt; if (R.off > 3.6 || c.state !== 'walk' && R.off > 0.6) end(); return; }
  const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz) || 1, talking = speaking(c) || c.speakT > 0.3, far = Math.hypot(p.x - R.x, p.z - R.z), car = N.o.car && N.o.car();
  if (R.t > 2.2 && !talking || R.t > 11) { R.off = 0.01; const s = c.home, hx = s.x - h.x, hz = s.z - h.z, home = !c.w && s.x < 9e5 && Math.hypot(s.x - p.x, s.z - p.z) > 2 && hx * dx + hz * dz > 0; if (c.P.does === 'serve') return end(); if (home) go(c, s.x, s.z, 1.7); else go(c, p.x + dx / d * 6, p.z + dz / d * 6, 1.7); return; }
  if ((R.wait -= dt) > 0) return; R.wait = 0.25;
  // (not getting anywhere: that's near enough)
  if (R.t - R.at > 0.9) { if (c.state === 'walk' && Math.hypot(p.x - R.mx, p.z - R.mz) < 0.25) R.stuck = true; R.at = R.t; R.mx = p.x; R.mz = p.z; }
  if (R.stuck || car || c.P.does === 'serve' || far > 6 || d < 1.45 || R.t > 6) { if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; } return; } go(c, h.x + dx / d * 1.2, h.z + dz / d * 1.2, 1.9);
}
export function witness(N, b, c, tries = 0) {
  if (polite(c) || !of(b)) return false; if (c.cross || speaking(c)) { if (tries < 14) N.later(0.4, () => { if (!b.gone && !b.down) witness(N, b, c, tries + 1) || b.speak('oi', 4, c.name); }); return true; }
  if (b.cross || b.rage) return true; if (c.mem.goes < 3 && Math.random() < 0.3) return false; more(b, 'rude'); if (!b.say(b.pickFrom(of(b).oi), 4)) return true; b.saidT = N.t; b.fistT = 1.8; N.look(b, N.g.player.head, 3); N.quiet = 3; return true;
}
// a fist shaken at you, in the hand that's free (the left: the other's for the tea). Called with the rest of how they're standing
export function fist(c, t) { const r = c.rag, k = Math.sin(t * 17); r.aim('uArmL', 0.5, -0.12, 0.62); r.aim('lArmL', 0.02 + k * 0.05, 1, 0.42 + k * 0.3); }
// ...and both of them, all over the place, stood still or on the move. Walking off, it's one good "I give up" over the shoulder
export function arms(c, t) { const r = c.rag, R = c.rage, a = Math.sin(t * 11), b = Math.sin(t * 9.1 + 1.9); if (R.off) { if (R.off < 1.3) { r.aim('uArmL', 0.62, 0.42, 0.1); r.aim('lArmL', 0.2, 1, 0.1 + a * 0.2); } return; }
  r.aim('uArmL', 0.62, 0.22 + a * 0.42, 0.55); r.aim('lArmL', 0.1 + b * 0.25, 1, 0.38 + a * 0.45); if (c.prop || c.cue) return; r.aim('uArmR', -0.62, 0.22 + b * 0.42, 0.55); r.aim('lArmR', -0.1 + a * 0.25, 1, 0.38 + b * 0.45); }
export function clench(c) { shut(c.rag, 'lArmL'); if (c.rage && !c.prop && !c.cue) shut(c.rag, 'lArmR'); }
function shut(r, n) { const h = r.handPose && r.handPose[n]; if (h) { h.curl = h.index = h.mid = h.ring = h.pinky = 1.5; h.thumb = 0.8; } }
export function puddle(N) {
  const P = N.g.room.park && N.g.room.park.pool; if (!P || !P.splash) return; const was = P.splash;
  P.splash = function (x, z, k = 1) { was.call(this, x, z, k); if (k < 0.28) return; const h = N.g.player.head, you = Math.hypot(x - h.x, z - h.z) < 1.4;
    for (const c of N.on) { const o = c.rag.root, d = Math.hypot(o.x - x, o.z - z), inn = d < 0.6 && c.state === 'ko'; if (inn) { c.air = 0; cross(c, 'wet', 0.5); } else if (you && !c.down && c.faded === 1 && d < 0.9 + 1.5 * k && N.t - (c.wetT ?? -9) > 2.5) { c.wetT = N.t; c.jumpT = 0.45; if (cross(c, 'wet', 0.25)) N.happened('hit', c); } } };
}
export function cop(c, k) { const L = (COPS[c.P.id] || {})[k]; if (!L || polite(c)) return null; more(c, 'rude'); return Math.random() < 0.65 ? L : null; }
