// THE ESCAPE RAMP'S LINE (the dream): off the long straight of Seaway Drive, round to the right and up, over the sea wall and off the end, down onto the beach. Only sums in here:
// story.js drives the car up it and through the air, leap_set.js is what it looks like and the beach at the other end.
// Headings are the game's: ry 0 is +z, so ahead is (sin ry, cos ry), and a car's right is (-cos ry, sin ry).
const DEG = Math.PI / 180;
export const RAMP = { x: 79.0, z: -43.2, ry0: -117.7 * DEG, ry1: -155.4 * DEG, turn: 46, straight: 15, w: 8, top: 11, wall: 0.95 };      // (its foot in the middle of the road; the way it starts and ends up going; the length of its bend, and of the straight after; how wide, how high at the end, how high its sides)
RAMP.L = RAMP.turn + RAMP.straight;
export const LAND = { x: 14.7, z: -148.4, r: 12, y: 0 };      // (the middle of the target on the sand, and how big: story.js measures y off the park's ground)
export const G = 6.5;      // (lighter than it should be, for time to look about: about three and a half seconds of it)
const TURN = RAMP.ry1 - RAMP.ry0, STEP = 0.5, N = Math.round(RAMP.L / STEP), X = new Float64Array(N + 1), Z = new Float64Array(N + 1);
export const heading = (s) => RAMP.ry0 + TURN * Math.min(1, Math.max(0, s / RAMP.turn));
{ let x = RAMP.x, z = RAMP.z; X[0] = x; Z[0] = z; for (let i = 1; i <= N; i++) { const a = heading((i - 0.5) * STEP); x += Math.sin(a) * STEP; z += Math.cos(a) * STEP; X[i] = x; Z[i] = z; } }
// how high it is s along it: flat for a moment, then steeper and steeper
export const height = (s) => { const t = Math.min(1, Math.max(0, s / RAMP.L)); return RAMP.top * t * t; };
export const slope = (s) => 2 * RAMP.top * Math.min(1, Math.max(0, s / RAMP.L)) / RAMP.L;
// the spot s along it and u to the driver's right of its middle: { x, y, z, ry, up (its slope, radians) }. Before its foot and past its end it carries straight on
export function at(s, u = 0, o = {}) { const q = Math.min(N, Math.max(0, s / STEP)), i = Math.min(N - 1, Math.floor(q)), f = q - i, a = heading(s), over = s < 0 ? s : s > RAMP.L ? s - RAMP.L : 0; o.x = X[i] + (X[i + 1] - X[i]) * f + Math.sin(a) * over - Math.cos(a) * u; o.z = Z[i] + (Z[i + 1] - Z[i]) * f + Math.cos(a) * over + Math.sin(a) * u; o.y = height(s); o.ry = a; o.up = Math.atan(slope(s)); return o; }
// where a spot on the ground is on it: { s along, u to the right }, the nearest there is
export function near(x, z, o = {}) { let best = 1e9, k = 0; for (let i = 0; i <= N; i += 4) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < best) { best = d; k = i; } } let s = k * STEP; for (let n = 0; n < 3; n++) { const p = at(s, 0, P); s += (x - p.x) * Math.sin(p.ry) + (z - p.z) * Math.cos(p.ry); } const p = at(s, 0, P); o.s = s; o.u = -(x - p.x) * Math.cos(p.ry) + (z - p.z) * Math.sin(p.ry); return o; }
const P = {};
// how far it goes through the air, off the end at v metres a second along the ramp, down to `floor` high
export function flight(v, floor = 0) { const a = Math.atan(slope(RAMP.L)), vy = v * Math.sin(a), t = (vy + Math.sqrt(vy * vy + 2 * G * (RAMP.top - floor))) / G; return { t, d: v * Math.cos(a) * t, vy, vx: v * Math.cos(a) }; }
