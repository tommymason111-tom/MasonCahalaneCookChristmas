// THE CLUBHOUSE'S SHELL, as plain flat sides: its walls, its windows, its floor, ceilings and roof, from in there and from outside. It answers one thing: going in a straight line from here to there, what's the first of
// it that's in the way? So whatever's going fast (a shot, a rocket, somebody thrown, a chair) is stopped by the wall it would've gone through, however far it comes in one picture. Only the front doors let anything
// by, and only while they're open.
//   shell(a, y, b, u, v, w, H, low = true)   from a, y, b to a + u, y + v, b + w, in the building's own metres (clubspec.js). True if something's in the way: H { t: how much of the way it got (0 to 1), nx, ny, nz: which way what it met
//                                faces (back at it), inn: it was in the room (so it's the inside of the wall it met), top: it's the roof }. (low: the floor counts)
//   side(a, y, b)                1 in the room (its porch, its open doorway), -1 outside, 0 in between: in a wall, in the roof, or in the back of the building where there's no room
//   up(a, b)                     how high the roof is there (0: past its edges)
import { CLUB, clubRoof } from './clubspec.js';
import { DOORS } from './park_builds.js';
const R = CLUB.room, P = CLUB.porch, D = CLUB.door, C = CLUB.ceil, BACK = 3.3, OLD = 7.35, FLAT = 3.28, LOW = 3.08, GABLE = [4.54, 0.96], WIDE = P.z1 - D.z + 0.2;      // (OLD: where the old front wall stands up out of the flat roof behind it. GABLE: the porch's roof, its ridge and how steep)
export const doorsOpen = () => DOORS.length > 0 && DOORS[0].open > 0.3;
// the outside: four solid blocks, each some flat sides [a, y, b, how far out along that]. What's in all of a block's sides is in it
const box = (a0, a1, b0, b1, ...tops) => [[1, 0, 0, a1], [-1, 0, 0, -a0], [0, 0, 1, b1], [0, 0, -1, -b0], ...tops], STEEP = (CLUB.ridge[1] - CLUB.eave[1]) / (CLUB.eave[0] - CLUB.ridge[0]), k = 1 / Math.hypot(1, STEEP), g = 1 / Math.hypot(1, GABLE[1]);
const BLOCKS = [box(OLD, 13.45, -10, 13.6, [STEEP * k, k, 0, (CLUB.ridge[1] + STEEP * CLUB.ridge[0]) * k]), box(4.8, OLD + 0.01, -10, 13.6, [0, 1, 0, FLAT]), box(0, 4.81, -10, 13.6, [0, 1, 0, LOW]),
  box(10.6, D.x, D.z - WIDE, D.z + WIDE, [0, g, GABLE[1] * g, (GABLE[0] + GABLE[1] * D.z) * g], [0, g, -GABLE[1] * g, (GABLE[0] - GABLE[1] * D.z) * g])];
const way = (y, b) => Math.abs(b - D.z) < D.w / 2 && y < D.head;
const lid = (a, b) => a < C.beam[0] ? C.back + 0.1 : a < 12.4 || (b > P.z0 && b < P.z1) ? C.front + 0.1 : Math.min(C.front + 0.1, clubRoof(a) - 0.04), room = (a, y, b) => y < lid(a, b) && y > -0.3 && ((a > BACK - 0.1 && a < R.x1 + 0.1 && b > R.z0 - 0.1 && b < R.z1 + 0.1) || (a >= R.x1 && a < P.x1 + 0.1 && b > P.z0 - 0.1 && b < P.z1 + 0.1));      // (or a hand's breadth into its walls and its ceiling. Along the front the roof comes down to less than that over it: lid)
const block = (B, a, y, b) => { for (const s of B) if (a * s[0] + y * s[1] + b * s[2] > s[3]) return false; return true; };
export function side(a, y, b) { if (room(a, y, b) || (a >= P.x1 && a < D.x + 0.05 && way(y, b) && doorsOpen())) return 1; for (const B of BLOCKS) if (block(B, a, y, b)) return 0; return -1; }
export function up(a, b) { if (b < -10 || b > 13.6 || a < 0 || a > D.x) return 0; const d = Math.abs(b - D.z), q = d < WIDE && a > 10.6 ? GABLE[0] - GABLE[1] * d : 0; return a > 13.45 ? q : Math.max(q, a > OLD ? clubRoof(a) : a > 4.8 ? FLAT : LOW); }
const put = (H, t, x, y, z, inn, top = false) => { H.t = Math.max(0, t); H.nx = x; H.ny = y; H.nz = z; H.inn = inn; H.top = top; return true; };
// from in there: the nearest of the room's own sides, or out of the doors (then there's nothing more of it to meet). at: how far along it's come already
function within(a, y, b, u, v, w, H, at, low) {
  let t = 1, n = 0; const see = (q, side) => { if (q < t) { t = q; n = side; } }, to = (d, s) => Math.max(0, d / s);      // (a bit into a wall already and still going: it's there, not behind it)
  if (v < 0) { if (low) see(to(R.floor - y, v), 1); } else if (v > 0) { const f = to(C.front - y, v), q = to(C.back - y, v); if (a + u * f > C.beam[0]) see(f, 2); if (a + u * q <= C.beam[0]) see(q, 2); }
  if (u < 0) { see(to(BACK - a, u), 3); if (a > C.beam[0]) { const q = to(C.beam[0] - a, u); if (y + v * q > C.back) see(q, 3); } }
  if (w) { const s = w > 0, q = to((s ? R.z1 : R.z0) - b, w), p = to((s ? P.z1 : P.z0) - b, w); if (a + u * q < R.x1 + 0.001) see(q, s ? 4 : 5); if (a + u * p > R.x1) see(p, s ? 4 : 5); }
  if (u > 0) { if (a < R.x1 + 0.1) { const q = to(R.x1 - a, u), z = b + w * q; if (z < P.z0 || z > P.z1) see(q, 6); }
    const q = to(P.x1 - a, u); if (q < t) { if (!doorsOpen() || !way(y + v * q, b + w * q)) see(q, 6); else { const c = w ? (D.z + Math.sign(w) * D.w / 2 - b) / w : 9; if (c > Math.min(t, (D.x + 0.05 - a) / u)) return false; t = c; n = w > 0 ? 4 : 5; } } }
  if (!n) return false; return put(H, at + t * (1 - at), n === 3 ? 1 : n === 6 ? -1 : 0, n === 1 ? 1 : n === 2 ? -1 : 0, n === 5 ? 1 : n === 4 ? -1 : 0, true); }
export function shell(a, y, b, u, v, w, H, low = true) {
  if (side(a, y, b) === 1) return within(a, y, b, u, v, w, H, 0, low); let best = 1, bs = null, bb = null;
  for (const B of BLOCKS) { let t0 = -1e9, t1 = best, s0 = null; for (const s of B) { const d = s[0] * u + s[1] * v + s[2] * w, e = s[3] - (s[0] * a + s[1] * y + s[2] * b); if (Math.abs(d) < 1e-9) { if (e < 0) { t1 = -1e9; break; } continue; } const q = e / d; if (d < 0) { if (q > t0) { t0 = q; s0 = s; } } else if (q < t1) t1 = q; if (t0 > t1) break; } if (t0 <= t1 && t0 >= 0 && t0 < best && s0) { best = t0; bs = s0; bb = B; } }
  if (!bs) return false;
  // (in at the open doors, then it's whatever it comes to in there)
  if (bb === BLOCKS[3] && bs[0] === 1 && doorsOpen() && way(y + v * best, b + w * best)) { const p = Math.min(1, best + 0.0001), q = 1 - p; return within(Math.min(a + u * p, D.x), y + v * p, b + w * p, u * q, v * q, w * q, H, p, low); }
  return put(H, best, bs[0], bs[1], bs[2], false, bs[1] > 0.3); }
// p { a, y, b } is in the building itself, or nearer than r to the outside of it: put out of it by the nearest way. True if it was, and H says which way
export function clear(p, r, H) { if (side(p.a, p.y, p.b) === 1) return false; let hit = false; const gap = doorsOpen() && way(p.y, p.b); for (const B of BLOCKS) { if (gap && B === BLOCKS[3] && p.a > P.x1) continue; let near = 1e9, s = null; for (const q of B) { const d = q[3] + r - (p.a * q[0] + p.y * q[1] + p.b * q[2]); if (d <= 0) { near = -1; break; } if (d < near) { near = d; s = q; } } if (near <= 0 || !s) continue; p.a += s[0] * near; p.y += s[1] * near; p.b += s[2] * near; H.nx = s[0]; H.ny = s[1]; H.nz = s[2]; H.top = s[1] > 0.3; H.inn = false; H.flat = s[1] === 1; hit = true; } return hit; }
