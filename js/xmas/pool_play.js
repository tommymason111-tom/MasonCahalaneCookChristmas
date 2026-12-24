// HOW THE OTHERS PLAY POOL: which ball, which pocket, how hard, and how far out they are when they hit it. Sums only (no three.js, no page), in the table's own metres: x across it, z along it, from its middle.
//
//   s = choose(T, { on, level, hand, breaking, reach, kind })
//        T      the table: { x, z, up } (clubpool.js: 0 to 6 red, 7 the black, 8 to 14 yellow, 15 the white; up 2: on the table)
//        on     'any' | 'red' | 'yellow' | 'black'      level 0 (just learning) to 1 (good)      hand the white's theirs to put down      kind over 1: a bit further out than usual (they're a long way ahead)
//        reach(x, z, nx, nz)   how awkward it is to get the cue behind the white for a shot that way: 0 easy, over 9 can't
//   s: { nx, nz, v, spin: { side, top }, kind: 'break' | 'pot' | 'touch' | 'bank', ball, hole, odds, place: [x, z] or null }      (nx, nz already have the wobble in them)
//
// Like a person, they go for the one they think they'll get, not always the best one; if there's nothing on they just try to hit one of theirs; and how straight they hit it is a wobble, not a
// miss on purpose. So a poor player leaves you easy ones, and now and then pots a corker.
export const WHITE = 15, BLACK = 7, SPEC = { a: 0.457, b: 0.9145, r: 0.0254, w: 0.0238, line: -(0.9145 - 0.366), slow: 0.2 };      // (half across, half along, a ball, the white, the line they break from; slow: how quickly a ball rolling along loses its speed)
const { a: A, b: B, r: R, w: W } = SPEC, G = R + W, MOUTHS = [-1, 1].flatMap(z => [-1, 1].map(x => [x * (A - 0.006), z * (B - 0.006), 0, 0.024])).concat([-1, 1].map(x => [x * (A + 0.012), 0, x, 0.021]));      // (x, z; a middle one: which way it faces; how much room there is either side of a ball going in)
export const colour = (i) => (i === WHITE ? 'white' : i === BLACK ? 'black' : i < BLACK ? 'red' : 'yellow');
const good = (on) => (i) => (on === 'any' ? i !== BLACK : colour(i) === on), gauss = (rng) => { let s = 0; for (let i = 0; i < 6; i++) s += rng(); return (s - 3) * 1.414; };
// how sure of hand each is: how far out they are (radians), and how steady their speed is
export const WOBBLE = (l) => ({ aim: 0.034 * Math.pow(0.12, l), pace: 0.16 - 0.1 * l });

// is there a ball in the way of one that wide going from one place to another? (skip: not that one)
function clear(T, x0, z0, x1, z1, wide, skip) { const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1e-9; for (let i = 0; i < WHITE; i++) { if (i === skip || T.up[i] !== 2) continue; const px = T.x[i] - x0, pz = T.z[i] - z0, t = Math.max(0, Math.min(1, (px * dx + pz * dz) / l2)), ex = px - dx * t, ez = pz - dz * t; if (ex * ex + ez * ez < wide * wide) return false; } return true; }
// going that way from there, the first ball the white meets before a cushion: { i, l } (or null)
export function meets(T, x, z, nx, nz) { let l = Infinity; if (nx) l = Math.min(l, ((nx > 0 ? A - W : W - A) - x) / nx); if (nz) l = Math.min(l, ((nz > 0 ? B - W : W - B) - z) / nz); let best = null; for (let i = 0; i < WHITE; i++) { if (T.up[i] !== 2) continue; const px = T.x[i] - x, pz = T.z[i] - z, along = px * nx + pz * nz, off2 = px * px + pz * pz - along * along; if (along <= 0 || off2 >= G * G) continue; const d = along - Math.sqrt(G * G - off2); if (d < l) { l = d; best = i; } } return best === null ? null : { i: best, l: Math.max(0, l) }; }
// can whoever's on `on` see any of theirs straight? (if not they're snookered)
export function sees(T, on) { const x = T.x[WHITE], z = T.z[WHITE], ok = good(on); for (let i = 0; i < WHITE; i++) { if (T.up[i] !== 2 || !ok(i)) continue; const dx = T.x[i] - x, dz = T.z[i] - z, l = Math.hypot(dx, dz) || 1e-6; for (const o of [0, 0.7, -0.7]) { const px = dx - dz / l * o * G, pz = dz + dx / l * o * G, m = Math.hypot(px, pz), h = meets(T, x, z, px / m, pz / m); if (h && ok(h.i)) return true; } } return false; }
// how hard: a ball skids off, then rolls at five sevenths of the speed, then slows bit by bit. start: how fast to set one off to be doing v when it's gone d; reach that far with `left` to spare
const SKID = 1.96, start = (v, d) => { const a = Math.sqrt(v * v + 2 * SKID * d); return 12 * a * a / (49 * SKID) >= d ? a : 1.4 * Math.sqrt(v * v + 2 * SPEC.slow * d); }, pace = (d, left = 0.5) => start(left, d);
// the pots there are from where the white is: each with how much it can be out and still go in
export function pots(T, on, reach) {
  const x = T.x[WHITE], z = T.z[WHITE], ok = good(on), L = [];
  for (let i = 0; i < WHITE; i++) { if (T.up[i] !== 2 || !ok(i)) continue; const bx = T.x[i], bz = T.z[i];
    for (let h = 0; h < 6; h++) { const [mx, mz, face, room] = MOUTHS[h]; let ox = mx - bx, oz = mz - bz; const d2 = Math.hypot(ox, oz) || 1e-6; ox /= d2; oz /= d2; if (face && ox * face < 0.64) continue;      // (too thin for a middle one)
      const gx = bx - ox * G, gz = bz - oz * G; if (Math.abs(gx) > A - W + 0.002 || Math.abs(gz) > B - W + 0.002) continue; let nx = gx - x, nz = gz - z; const d1 = Math.hypot(nx, nz); if (d1 < 0.004) continue; nx /= d1; nz /= d1; const cut = nx * ox + nz * oz; if (cut < 0.26) continue;
      if (!clear(T, x, z, gx, gz, G - 0.0012, i) || !clear(T, bx, bz, mx, mz, R * 2, i)) continue; const awk = reach(x, z, nx, nz);
      const give = Math.atan(room * (face ? ox * face : 1) / Math.max(0.05, d2)) * G * cut / Math.max(0.05, d1);
      // where the white goes on to after: off along the side of it, bent forwards as it's rolling. Not down a hole, if it can be helped
      const s = Math.sqrt(Math.max(0, 1 - cut * cut)), tx = nx - ox * cut, tz = nz - oz * cut, tl = Math.hypot(tx, tz) || 1; let fx = nx * 0.286 + tx / tl * s * 0.714, fz = nz * 0.286 + tz / tl * s * 0.714; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl; let risk = 0; for (const [px, pz] of MOUTHS) { const ax = px - gx, az = pz - gz, al = ax * fx + az * fz; if (al > 0 && Math.abs(ax * fz - az * fx) < 0.045) risk = Math.max(risk, 1 - al / 2.2); }
      const v = Math.min(4.5, start(pace(d2) / (0.88 * Math.max(0.3, cut)), d1)); L.push({ nx, nz, v, ball: i, hole: h, give, awk, risk: s < 0.12 ? risk * 0.8 : risk * 0.55, straight: s < 0.2, d1, d2, cut }); } }
  return L;
}
// nothing on: just hit one of theirs, straight or off a cushion
function touches(T, on, reach) {
  const x = T.x[WHITE], z = T.z[WHITE], ok = good(on), L = [];
  for (let i = 0; i < WHITE; i++) { if (T.up[i] !== 2 || !ok(i)) continue; const dx = T.x[i] - x, dz = T.z[i] - z, l = Math.hypot(dx, dz) || 1e-6; for (const o of [0, 0.45, -0.45, 0.8, -0.8]) { let nx = dx - dz / l * o * G, nz = dz + dx / l * o * G; const m = Math.hypot(nx, nz); nx /= m; nz /= m; const h = meets(T, x, z, nx, nz); if (!h || h.i !== i) continue; L.push({ nx, nz, v: Math.min(2.4, pace(l, 0.9)), kind: 'touch', ball: i, awk: reach(x, z, nx, nz), bad: Math.abs(o) * 0.8 + l * 0.35 }); } }
  if (!L.length) for (let i = 0; i < WHITE; i++) { if (T.up[i] !== 2 || !ok(i)) continue; for (const [cx, cz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const mx = cx ? cx * 2 * (A - W) - T.x[i] : T.x[i], mz = cz ? cz * 2 * (B - W) - T.z[i] : T.z[i]; let nx = mx - x, nz = mz - z; const l = Math.hypot(nx, nz); nx /= l; nz /= l; const t = cx ? (cx * (A - W) - x) / nx : (cz * (B - W) - z) / nz, qx = x + nx * t, qz = z + nz * t; if (!(t > 0) || Math.abs(qx) > A || Math.abs(qz) > B || (cx ? Math.abs(qz) < 0.08 || Math.abs(qz) > B - 0.09 : Math.abs(qx) > A - 0.09)) continue;      // (not off a cushion where there's a hole)
    if (!clear(T, x, z, qx, qz, G, -1) || !clear(T, qx, qz, T.x[i], T.z[i], G, i)) continue; L.push({ nx, nz, v: Math.min(2.8, pace(l, 1.1)), kind: 'bank', ball: i, awk: reach(x, z, nx, nz), bad: 1 + l * 0.4 }); } }
  return L;
}
// roughly how awkward a shot is to reach: how far it is from the white back to the table's edge
export const nearly = (x, z, nx, nz) => { const e = Math.min(nx ? (0.61 + Math.sign(nx) * x) / Math.abs(nx) : 9, nz ? (1.0675 + Math.sign(nz) * z) / Math.abs(nz) : 9); return e < 0.98 ? Math.max(0, e - 0.6) * 0.3 : e < 1.3 ? 0.3 + (e - 0.98) * 3 : 9 + e; };

// (a ball hit thinly is dragged a little off line by the white: anybody who plays knows to allow for it. T.look: the table's own sums for where one'd go)
const _l = {}; export function allow(T, s) { if (!T.look || s.kind || s.ball == null) return; const [mx, mz] = MOUTHS[s.hole], bx = T.x[s.ball], bz = T.z[s.ball], want = Math.atan2(mx - bx, mz - bz); let a = Math.atan2(s.nx, s.nz); const off = (q) => { const L = T.look(Math.sin(q), Math.cos(q), s.v, s.spin, _l); if (L.hit !== s.ball) return null; const e = Math.atan2(L.ox, L.oz) - want; return Math.atan2(Math.sin(e), Math.cos(e)); };
  let e = off(a); for (let i = 0; i < 4 && e !== null && Math.abs(e) > 0.002; i++) { const h = 0.0008, e1 = off(a + h); if (e1 === null || Math.abs(e1 - e) < 1e-6) break; const b = a - Math.max(-0.02, Math.min(0.02, e * h / (e1 - e))), eb = off(b); if (eb === null || Math.abs(eb) >= Math.abs(e)) break; a = b; e = eb; } s.nx = Math.sin(a); s.nz = Math.cos(a); }

export function choose(T, { on = 'any', level = 0.5, hand = false, breaking = false, reach = nearly, kind = 1, rng = Math.random } = {}) {
  const w = WOBBLE(level), aim = w.aim * kind, put = (s, place = null) => { const a = gauss(rng) * aim, c = Math.cos(a), k = Math.sin(a), nx = s.nx * c - s.nz * k, nz = s.nx * k + s.nz * c; return { kind: s.kind || 'pot', ball: s.ball ?? null, hole: s.hole ?? null, odds: s.odds || 0, spin: s.spin || { side: 0, top: 0 }, v: Math.max(0.35, Math.min(6.5, s.v * (1 + gauss(rng) * w.pace))), nx, nz, place }; };
  if (breaking) { const x = (rng() - 0.5) * 0.16, z = SPEC.line - 0.02 - rng() * 0.03, hx = (rng() - 0.5) * 0.012, hz = B / 2 - 2 * (R * 1.7321), l = Math.hypot(hx - x, hz - z); return put({ nx: (hx - x) / l, nz: (hz - z) / l, v: 4.6 + level * 1.6, kind: 'break' }, [x, z]); }
  // the white in hand: a few places behind the line, whichever leaves the best pot
  const x0 = T.x[WHITE], z0 = T.z[WHITE], set = (p) => { T.x[WHITE] = p ? p[0] : x0; T.z[WHITE] = p ? p[1] : z0; }, where = hand ? Array.from({ length: 5 + Math.round(level * 9) }, () => [(rng() * 2 - 1) * (A - 0.1), SPEC.line - 0.015 - rng() * 0.24]).filter(([x, z]) => clear(T, x, z, x, z, G + 0.004, -1)) : [null]; if (!where.length) where.push([0.1, SPEC.line - 0.1]);
  let best = null, bs = -1, at = where[0];
  for (const p of where) { set(p); for (const s of pots(T, on, reach)) { if (s.awk >= 9) continue; s.odds = 1 - Math.exp(-Math.pow(s.give / (aim * 1.15), 1.35)); const sc = (s.odds * (1 - s.risk * 0.45) + 0.04 / (1 + s.d1 + s.d2)) * (1 - Math.min(0.6, s.awk * 0.5)) * (1 + (rng() - 0.5) * (0.7 - 0.6 * level)); if (sc > bs) { bs = sc; best = s; at = p; } } }
  if (best && bs > 0.035) { set(at); best.spin = { side: 0, top: best.straight && best.d1 < 0.8 && level > 0.3 ? -0.45 : 0 }; allow(T, best); set(null); return put(best, at); }
  set(at); let t = null, ts = 1e9; for (const s of touches(T, on, reach)) { const q = s.bad + Math.min(6, s.awk) + rng() * 0.5; if (q < ts) { ts = q; t = s; } }
  // (can't see one any way at all: have a go at the nearest and hope)
  if (!t) { const ok = good(on); let d = 9; for (let i = 0; i < WHITE; i++) if (T.up[i] === 2 && ok(i)) { const dx = T.x[i] - T.x[WHITE], dz = T.z[i] - T.z[WHITE], l = Math.hypot(dx, dz) || 1e-6; if (l < d) { d = l; t = { nx: dx / l, nz: dz / l, v: 2.2, kind: 'touch', ball: i }; } } if (!t) t = { nx: 0, nz: 1, v: 1.5, kind: 'touch' }; }
  set(null); return put(t, at);
}

// ---------------------------------------------------------------- how good they are: three strengths, picked by themselves from how you're getting on
export const LEVELS = [0.12, 0.45, 0.8];
// K: { at: 0..2 (in between counts), n }, kept on the device. After a frame: did you win, and how many of the loser's were left up
export function learn(K, won, gap) { const at = K && isFinite(K.at) ? K.at : 0.5, step = (0.35 + Math.min(5, gap) * 0.09) * (won ? 1 : -1); return { at: Math.max(0, Math.min(2, +(at + step).toFixed(2))), n: ((K && K.n) || 0) + 1 }; }
export function levelOf(K, plus = 0) { const at = Math.max(0, Math.min(2, (K && isFinite(K.at) ? K.at : 0.5) + plus)), i = Math.min(1, Math.floor(at)); return LEVELS[i] + (LEVELS[i + 1] - LEVELS[i]) * (at - i); }
