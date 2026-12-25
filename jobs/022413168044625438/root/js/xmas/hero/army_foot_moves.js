// HOW THE SQUAD STAND AND MOVE (army_foot.js): the poses only people have, on top of the Clatterjacks' (foe_move.js's POSES says what the numbers are).
import { POSES } from './foe_move.js';
import { MEN } from './army_foot_rig.js'; import { Vector3 } from 'three';
const sin = Math.sin, abs = Math.abs, U = 0, O = 1, T_ = 2, E = 3, W = 4, arm = (g, a, up, out, turn, el, wr = 0) => { g[a + U] = up; g[a + O] = out; g[a + T_] = turn; g[a + E] = el; g[a + W] = wr; }, L = 7, R = 12;
const P = {
  // rifle across the chest, weight on both feet, breathing; a look about
  stand(g, t, s, w, T) { const b = sin(T * 1.7); g[0] = 0.12 + b * 0.01; g[1] = 0.03; g[2] = 0.05 + b * 0.02; g[3] = sin(T * 0.6) * 0.08; arm(g, L, 0.3, 0.2, 0, 0.9); arm(g, R, 0.2, 0.2, 0, 1); return 9; },
  walk(g, t, s, w) { g[0] = 0.24; g[1] = 0.09; g[2] = 0.14; g[3] = 0.1 * w; g[4] = -0.04 * w; arm(g, L, 0.3 - 0.2 * w, 0.18, 0, 0.9); arm(g, R, 0.2 + 0.2 * w, 0.18, 0, 0.9); return 12; },
  run(g, t, s, w) { g[0] = 0.24; g[1] = 0.24; g[2] = 0.22; g[3] = 0.2 * w; g[4] = -0.06 * w; arm(g, L, 0.2 - 0.6 * w, 0.2, 0, 1.4); arm(g, R, 0.2 + 0.6 * w, 0.2, 0, 1.4); return 15; },
  aim(g, t, s, w, T) { g[0] = 0.26; g[1] = 0.1; g[2] = 0.1; g[5] = 0.12; g[6] = 0.12; arm(g, L, 1.2, 0.2, 0, 0.6); arm(g, R, 1.3, 0.1, 0, 0.12); return 11; },
  fire(g, t, s, w, T) { P.aim.call(this, g, t, s, w, T); const k = Math.exp(-t * 14); g[2] -= 0.05 * k; g[R + E] = 0.12 + 0.8 * k; return 22; },
  // down on one knee
  kneel(g, t, s, w, T) { g[0] = 1.25; g[1] = 0.05; g[2] = 0.12 + sin(T * 1.7) * 0.02; g[3] = 0.1; arm(g, L, 0.4, 0.2, 0, 1); arm(g, R, 0.3, 0.2, 0, 1); return 9; },
  kneelaim(g, t, s, w, T) { P.aim.call(this, g, t, s, w, T); g[0] = 1.2; return 11; },
  kneelfire(g, t, s, w, T) { P.fire.call(this, g, t, s, w, T); g[0] = 1.2; return 22; },
  // both hands right up, and a bit of a wobble at the knees
  hands(g, t, s, w, T) { const q = sin(T * 19) * 0.03; g[0] = 0.22 + q; g[2] = -0.05; g[5] = 0.1; g[6] = 0.1 * sin(T * 2.3); arm(g, L, 1.62 + q, 0, 1.05, 1.3); arm(g, R, 1.62 - q, 0, 1.05, 1.3); return 12; },
  // (legging it: arms everywhere)
  flee(g, t, s, w, T) { g[0] = 0.14; g[1] = -0.06; g[2] = -0.14; g[3] = 0.3 * w; g[5] = -0.2; g[6] = 0.3 * sin(T * 5); arm(g, L, 2.5 + 0.5 * sin(T * 11), -0.4, 0.3, 0.5 + 0.4 * sin(T * 9)); arm(g, R, 2.5 + 0.5 * sin(T * 12 + 2), -0.4, 0.3, 0.5 + 0.4 * sin(T * 8 + 1)); return 15; },
  sit(g, t, s, w, T) { g[0] = 0; g[2] = 0.08 + sin(T * 5) * 0.02; g[3] = 0.04 * sin(T * 1.1); arm(g, L, 0.55, 0.12, 0, 1.0); arm(g, R, 0.55, 0.12, 0, 1.0); return 14; },
  // down the rope: hands one over the other, knees together
  slide(g, t, s, w, T) { const k = sin(T * 8); g[2] = 0.06; g[5] = 0.25; arm(g, L, 2.3 + 0.15 * k, 0.02, 0.35, 0.95 - 0.2 * k); arm(g, R, 1.75 - 0.15 * k, 0.02, 0.35, 1.25 + 0.2 * k); return 13; },
  // (hand signals: a flat hand up and over; then a point; then a fist)
  signal(g, t, s, w, T) { const k = t < 0.55 ? 0 : t < 1.1 ? 1 : 2; g[0] = 0.2; g[2] = 0.05; g[3] = k === 1 ? 0.3 : -0.1; arm(g, R, 0.2, 0.15, 0, 1); if (k === 0) arm(g, L, 2.7, -0.25 + 0.25 * sin(t * 12), 0, 0.5); else if (k === 1) arm(g, L, 1.5, 0.05, 0, 0.05); else arm(g, L, 1.35, 0.9, 0, 1.9); return 15; },
  radio(g, t, s, w, T) { g[0] = 0.12; g[2] = 0.08; g[4] = 0.08; g[5] = 0.2; g[6] = 0.18 + 0.05 * sin(T * 7); arm(g, L, 0.95, 0.25, -0.5, 2.2); arm(g, R, 0.15, 0.15, 0, 0.5); return 11; },
  // (he's run down: they've got him. High fives all round)
  jeer(g, t, s, w, T) { const b = sin(T * 7); g[0] = 0.14 + 0.1 * abs(b); g[2] = -0.08; g[5] = 0.08 * b; arm(g, L, 0.3, 0.2, 0, 1); arm(g, R, 2.5 + 0.25 * b, -0.3, 0, 0.5 - 0.3 * b); return 15; } };
// (behind a shield: it's held up in front, the truncheon ready beside it)
const guard = (g, up = 0.95) => arm(g, L, up, -0.12, -0.55, 0.75, 0.1);
const S = {
  stand(g, t, s, w, T) { const b = sin(T * 1.9); g[0] = 0.42 + b * 0.015; g[1] = 0.12; g[2] = 0.12; g[3] = -0.25; guard(g, 0.95 + b * 0.02); arm(g, R, 0.5, 0.35, 0, 1.7); return 11; },
  walk(g, t, s, w, T) { S.stand(g, t, s, w, T); g[3] = -0.25 + 0.06 * w; g[4] = -0.03 * w; return 12; },
  run(g, t, s, w, T) { g[0] = 0.32; g[1] = 0.24; g[2] = 0.2; g[3] = -0.2 + 0.1 * w; guard(g, 1); arm(g, R, 0.2 + 0.6 * w, 0.25, 0, 1.5); return 15; },
  kneel(g, t, s, w, T) { S.stand(g, t, s, w, T); g[0] = 1.2; return 10; },
  // (bang, bang, bang on the shield with it, all of them together)
  drum(g, t, s, w, T) { S.stand(g, t, s, w, T); const k = Math.max(0, sin(t * 9.4)); arm(g, R, 1.0 + 0.3 * k, -0.15, 0.6, 1.5 - 0.7 * k); return 20; },
  wind(g, t) { const h = Math.min(1, t / 0.4), q = sin(t * 34) * 0.012 * h; g[0] = 0.36; g[1] = 0; g[2] = -0.1 + q; g[3] = -0.7; guard(g, 0.8); arm(g, R, 2.7 + q * 2, 0.5, -0.3, 1.3, -0.2); return 9; },
  swing(g, t) { const o = t < 0.34; g[0] = 0.4; g[1] = o ? 0.24 : 0.12; g[2] = o ? 0.45 : 0.3; g[3] = o ? 0.7 : 0.4; guard(g, 0.5); arm(g, R, o ? 0.9 : 0.4, 0.05, 0.35, o ? 0.1 : 0.5, 0.25); return o ? 26 : 10; },
  jeer(g, t, s, w, T) { S.drum(g, T % 100, s, w, T); return 20; } };
MEN.swat.poses = MEN.soldier.poses = P; MEN.shield.poses = { ...P, ...S };
export { P as MOVES, POSES };
// (an arm that goes up takes its shoulder with it, or it looks stuck on at the armpit. After move(), before anything's hung on his hands)
const _u = new Vector3(), _v = new Vector3();
export function shoulders(f) { const A = f.K.at, t = A.torso; if (f.slot[t] < 0) return; for (let k = 1; k > -2; k -= 2) { const s = k > 0 ? 'L' : 'R', u = A['uarm' + s]; if (f.slot[u] < 0 || f.open[u] > 0.01) continue; _u.set(0, 1, 0).applyQuaternion(f.Q[t]); const h = Math.min(1, (0.15 - _v.set(0, 1, 0).applyQuaternion(f.Q[u]).dot(_u)) / 1.1); if (h <= 0) continue; _u.multiplyScalar(0.036 * h).addScaledVector(_v.set(-k, 0, 0).applyQuaternion(f.Q[t]), 0.022 * h); for (let i = u; i < u + 3; i++) if (f.slot[i] >= 0) f.P[i].add(_u); } }
