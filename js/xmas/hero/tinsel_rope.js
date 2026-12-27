// THE SWINGING ITSELF, as plain sums (no pictures, no three.js: it can be tried out by itself). SWINGING (tinsel.js) does what this says.
//
//   A ROPE'S A REAL PENDULUM, and nothing else moves him: he falls, the line comes taut, and round he goes about the point it hangs from, quickest at the bottom and floating at the top. Whatever he drops he gets back as speed, and
//   that carries him up the other side. (It used to be driven: something pushed him along to the same 24 m/s every time, the line paid out and took in to suit, and it let go by itself. That's why it felt stiff)
//     plan()     finds where it hangs from: well ahead and above, so that he falls in to the arc without a jerk (where he'll be in a moment, and the way he'll be going then, is a line that just touches the circle), and so that the
//                bottom of it clears whatever's under there. Stuck to something real, that's where it hangs from; if it's too low for an arc (a bungalow's roof), from straight over it, high enough for one
//     hold()     takes hold. Till the line comes taut he's just falling, and it takes up its own slack
//     swing()    the pendulum, a little step at a time. Only the line's length holds him. Coming taut his speed's turned along the arc, not lost, and the line gives a little as it does it. Nearer than the line's length, it's slack
//                What he can do about it: lean (or the stick) the way he's going, and he goes quicker, up to PUMP; pull the line in, and he goes quicker still, as he would. It's also taken in by itself, in good time, if the way round
//                would have his feet in the grass or in a roof; and helps a bit, if he's got hardly any go in him (from a standing start)
//     ripe       it's the moment to let go: on the way up and out. letGo(): off he goes with all the speed he's got
//     fly()      between ropes: a bit floaty at the top, never a hard landing, and up and over a wall that's coming
//
//   What it needs to know about the world is one thing, top(x, z): how high the highest solid thing is there. outer: the edges of the map.
//   p is the middle of you (HOLD over your feet), v how fast, metres and seconds. No new things are made once it's going.
export const HOLD = 1.45, CLEAR = 0.5;      // (the middle of you over your feet; how far your feet stay over what you swing across)
export const S = { G: 12.7, FALL: 12.7, FLOAT: 7.5, PUMP: 25, MOST: 34, SINK: 22, SHORT: 6, LONG: 25, REEL: 5.5, EASE: 0.1 };      // (how hard everything falls, on a rope and off one, and at the top of a jump; how quick leaning gets you, and the most there is; the fastest you come down with no rope; how short a rope may be pulled in, and how long they are; how fast you pull yourself in; how softly it comes taut, seconds)
const NIP = 0.7;      // (how near what he's hanging from he can climb: his hand's there)
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, LOOK = [0.22, 0.4, 0.62, 0.9], ROUND = [0.12, 0.25, 0.4, 0.6, 0.85, 1.15, 1.5], _h = { x: 0, z: 0 };

// the way to go: hx, hz (one long). Turned back in from the edge of the map before you're there
export function within(world, x, z, h, far = 55) { const B = world.outer; if (!B) return h; const m = 12, tx = clamp(x + h.x * far, B.x0 + m, B.x1 - m), tz = clamp(z + h.z * far, B.z0 + m, B.z1 - m); let dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz);
  if (l < 6) { dx = (B.x0 + B.x1) / 2 - x; dz = (B.z0 + B.z1) / 2 - z; l = Math.hypot(dx, dz) || 1; } h.x = dx / l; h.z = dz / l; return h; }

// where to hang from. dir: the way the arm points (any length; fx, fz: the way you're facing, if it's straight up); out: { x, y, z the point, L how long the rope should be at the bottom, hx, hz the way it'll take you, low how high the bottom of it is }
// at: what it's stuck to, if that's something real: { x, y, z }
export function plan(p, v, dir, world, out, at = null) {
  let l = Math.hypot(dir.x, dir.z); const sp = Math.hypot(v.x, v.z), up = Math.atan2(dir.y, l); _h.x = dir.x; _h.z = dir.z;
  // (pointing nearly straight up, there's hardly any way in it: the way you're already going)
  if (l < 0.25 * Math.hypot(dir.x, dir.y, dir.z)) { if (sp > 1.5) { _h.x = v.x; _h.z = v.z; } else if (dir.fx || dir.fz) { _h.x = dir.fx; _h.z = dir.fz; } l = Math.hypot(_h.x, _h.z); } if (l < 1e-6) { _h.x = 0; _h.z = -1; l = 1; } _h.x /= l; _h.z /= l;
  within(world, p.x, p.z, _h, 40 + sp); const hx = _h.x, hz = _h.z, G = S.G, along = Math.max(0, v.x * hx + v.z * hz); let D, y, L, low;
  const under = (d, L) => { let m = -1e9; for (let s = 1.6; s < d * 1.9 + 3; s += 1.6) { const f = Math.abs(s - d) / L, sag = f < 1 ? L * (1 - Math.sqrt(1 - f * f)) : L; for (let e = -1; e <= 1; e++) { const t = world.top(p.x + hx * s - hz * e * 1.1, p.z + hz * s + hx * e * 1.1); if (t - sag > m) m = t - sag; } } return Math.max(m, world.top(p.x + hx * d, p.z + hz * d)) + HOLD + CLEAR; };
  if (at) {
    // (round what it's stuck to, or round a point straight over that. How high over: so that the way down to the bottom starts from about where he is)
    D = Math.hypot(at.x - p.x, at.z - p.z); L = clamp(D * 1.15, 13, S.LONG); low = under(D, L); const H = p.y + Math.max(0, v.y) * v.y / (2 * G) - low, u = D > 0.5 ? (v.x * (at.x - p.x) + v.z * (at.z - p.z)) / D : 0; out.x = at.x; out.z = at.z;
    if (u < 4) { if (H > 1) L = clamp((D * D + H * H) / (2 * H), 13, S.LONG); y = low + L; }
    // (already on his way to it: so that he comes on to the arc the way he's going, wherever he's got to by then)
    else { y = low + L; for (let t = 0.1; t < Math.max(0, v.y) / G + 0.9; t += 0.08) { const a = Math.max(0, Math.atan2(G * t - v.y, u)), far = D - u * t, h = p.y + v.y * t - G * t * t / 2, l = far > 0 ? clamp(far / Math.max(0.05, Math.sin(a)), 13, S.LONG) : 13; if (t > 0.15 && h - l * (1 - Math.cos(a)) < low) break; L = l; y = Math.max(low + l, h + l * Math.cos(a)); if (far < 0) break; } }
    if (at.y > y) { y = at.y; L = Math.max(S.SHORT, y - Math.max(low, p.y - 25)); } }
  else {
    // (the sky: the longer he falls first the deeper the arc. Not so long that he'd wonder if it had caught, nor so far that there's no room left for the rest of it)
    L = clamp(15 + sp * 0.35 + (0.9 - clamp(up, 0.3, 1.3)) * 3, 13, S.LONG); low = under(L * 0.8, L); const top = Math.max(0, v.y) / G, room = p.y + Math.max(0, v.y) * v.y / (2 * G) - low; let b = null;
    if (along < 2.5) { const a = Math.acos(clamp(1 - Math.max(room, 2) / L, 0.46, 0.93)); D = L * Math.sin(a) + along * 0.4; y = p.y + Math.max(0, v.y) * 0.3 + L * Math.cos(a); }
    else { let bt = 0.3, ba = 0.2; for (let t = 0.2; t < top + 0.85; t += 0.08) { const w = v.y - G * t, a = Math.atan2(-w, along); if (a < 0.12) { bt = t; continue; } const h = p.y + v.y * t - G * t * t / 2, bottom = h - L * (1 - Math.cos(a)); if (b != null && bottom < low) break; bt = t; ba = a; b = bottom; } D = along * bt + L * Math.sin(ba); y = Math.max(p.y + v.y * bt - G * bt * bt / 2, low - 2) + L * Math.cos(ba); }
    y = Math.max(y, low + Math.min(L, 12)); out.x = p.x + hx * D; out.z = p.z + hz * D; }
  out.y = y; out.L = Math.max(S.SHORT, Math.min(L, 40)); out.hx = hx; out.hz = hz; out.low = low; return out;
}

export class Rope {
  constructor() { this.on = false; this.x = this.y = this.z = 0; this.L = this.d = 10; this.t = this.since = 0; this.hx = 0; this.hz = -1; this.kick = 0; this.ripe = this.done = false; this.angle = 0; this.taut = 0; this.sp = 0; this.row = 0; this.pull = this.drawn = this.dv = 0; this.G = S.G; this.clear = CLEAR; this.set = this.past = false; this.hop = 0; this.rate = 0; this.low = 0; this.least = S.SHORT; this.fast = S.PUMP; this.go = 140; }
  // hop: from the ground, how long he's still being picked up off it
  hold(p, v, q, hop = 0) { this.on = true; this.set = this.past = this.ripe = this.done = false; this.x = q.x; this.y = q.y; this.z = q.z; this.hx = q.hx; this.hz = q.hz; this.L = this.d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); this.t = this.since = this.kick = this.taut = this.pull = this.drawn = this.dv = this.rate = 0; this.sp = Math.hypot(v.x, v.y, v.z); this.angle = 0; this.row++; this.G = q.G || S.G; this.clear = q.clear || CLEAR; this.hop = hop; this.low = q.low; this.least = q.L < S.SHORT ? q.L * 0.85 : Math.max(S.SHORT, q.L * 0.85); this.fast = q.best || S.PUMP; this.go = q.best ? q.best * q.best / 2 : 140; if (this.L < this.least) this.L = this.least; }

  // one little step of it: v is changed, and you go v * dt. o: { reel 0..1 pulling yourself in, drawn how many metres he's hauled the line in by hand, sx, sz the way you're leaning (0, 0: none) }
  // (and with a hand or two on it, tinsel_grip.js: hand 1, G whose haul it is, still 1: he's climbing it or just hanging there, so nothing helps him along and he settles, two 1: both hands, pump 0..1 how hard both are pulling)
  swing(p, v, dt, world, o) {
    this.t += dt; let nx = p.x - this.x, ny = p.y - this.y, nz = p.z - this.z; const d = this.d = Math.hypot(nx, ny, nz) || 1e-3, G = this.G; nx /= d; ny /= d; nz /= d; let vr = v.x * nx + v.y * ny + v.z * nz, sp = Math.hypot(v.x, v.y, v.z); const hs = Math.hypot(v.x, v.z);
    // the bend of it: leaning the way he's going, or what little help he gets if he's hardly any go in him (from a standing start, say). Sideways, he drifts that way. Never against him
    if (this.hop > 0) { this.hop -= dt; v.y += 24 * dt; } const two = o.two ? 1 : 0, lean = (o.sx || o.sz) && hs > 1 ? (o.sx * v.x + o.sz * v.z) / hs : 0; let a = lean > 0.1 && ny < -0.35 ? 7 * lean * Math.max(0, 1 - (sp / this.fast) ** 2) : lean < -0.3 ? 3 * lean : 0; if (o.pump && ny < -0.3) a += 7 * o.pump * Math.max(0, 1 - (sp / (this.fast + 4)) ** 2); const go = v.x * this.hx + v.z * this.hz; { const E = sp * sp / 2 + G * Math.max(0, p.y - this.low); if (!o.still && go > -0.5 && E < this.go && ny < -0.2) a += Math.min(7, 14 * (1 - E / this.go)); }
    if (a) { if (sp > 1.5) { const k = a * dt / sp; v.x += v.x * k; v.y += v.y * k; v.z += v.z * k; } else { v.x += this.hx * a * dt; v.z += this.hz * a * dt; } } if (o.sx || o.sz) { const k = clamp((o.sz * v.x - o.sx * v.z) / Math.max(hs, 3), -1, 1) * 8 * dt; if (hs > 1) { v.x += -v.z / hs * k; v.z += v.x / hs * k; } else { v.x += o.sx * 5 * dt; v.z += o.sz * 5 * dt; } }
    // still falling in to it: the line takes up its own slack, till he's as near as he'll get
    if (!this.set) { v.y -= G * dt; vr = v.x * nx + v.y * ny + v.z * nz; if (vr < 0) { if (d < this.L) this.L = Math.max(this.least, d); this.taut = Math.max(0, this.taut - dt * 4); this.angle = 0; return; } if (d < this.L - 0.02) return; this.set = true; this.since = 0; this.L = d; }
    // hauled in: by the grip (or the button), by his hand coming down, and by itself if the way round goes through anything. Looked at a few times a second
    this.pull += ((o.reel ? S.REEL * o.reel : 0) - this.pull) * Math.min(1, dt * 7); const short = o.hand ? NIP : S.SHORT; let rate = this.L > S.SHORT + 1 ? this.pull : 0; const more = (o.drawn || 0) - this.drawn; this.dv += ((more > 0.01 ? Math.min(more * 11, 8.5) : 0) - this.dv) * Math.min(1, dt * 16); if (more > 0.01) { const k = Math.min(more, this.dv * dt); this.drawn += k; if (this.L > S.SHORT + 1) rate += k / dt; } else if (more < 0) this.drawn = o.drawn || 0; if (o.hand) { const k = o.G.eat(dt); if (k < 0 || this.L > short) rate += k / dt; }
    { let r = 0; if (sp > 1) { const T = 1 / sp; let tx = v.x - vr * nx, ty = v.y - vr * ny, tz = v.z - vr * nz; const q = Math.hypot(tx, ty, tz); if (q > 0.5) { tx /= q; ty /= q; tz /= q; for (const t of ROUND) { const b = Math.min(sp, 30) * t / d; if (b > 1.7) break; const c = Math.cos(b), s = Math.sin(b), Y = this.y + d * (ny * c + ty * s), need = world.top(this.x + d * (nx * c + tx * s), this.z + d * (nz * c + tz * s)) + HOLD + (o.still ? 0.04 : this.clear); if (Y < need) { const down = Math.max(0.4, -(ny * c + ty * s)); r = Math.max(r, (need - Y) / down / t * 1.35); } } } } this.rate += clamp((Math.min(r, 16) - this.rate) * Math.min(1, dt * 12), -30 * dt, 45 * dt); rate += this.rate; }
    // the line's length, and that's all that holds him
    this.since += dt; const slack = d < this.L - (o.hand ? 0.3 : 0.03); if (rate > 0) this.L = Math.min(this.L, Math.max(o.hand ? NIP : S.SHORT * 0.6, this.L - rate * dt)); else if (rate < 0) this.L -= rate * dt;
    if (slack && rate < 0.5) { v.y -= G * dt; this.taut = Math.max(0.1, this.taut - dt * 4); }
    else {
      // (coming taut: his speed's turned along the arc, over a moment, and the line gives a bit as it does it. Hauled in, it's the same thing the other way)
      let tx = v.x - vr * nx, ty = v.y - vr * ny, tz = v.z - vr * nz, t = Math.hypot(tx, ty, tz); const want = -rate - (o.hand ? clamp((d - this.L) * 6, -2.5, 4) : d > this.L + 0.01 ? Math.min(3, (d - this.L) * 3) : 0), over = vr - want, round = t * t * dt / (2 * d);      // (round: the other half of last step's turn)
      if (over < 0 && o.hand) vr -= Math.max(over, -26 * dt);      // (by his hands he's held to it both ways: he doesn't float on up past where they've pulled him)
      if (over > 0) { const left = vr - Math.min(over, round + 45 * dt, round + Math.max(over * (1 - Math.exp(-dt / S.EASE)), 4 * dt)); if (vr > 0) { const l = Math.max(0, left), keep = Math.sqrt(Math.max(0, sp * sp - l * l)); if (t < 0.25 * sp) { const q = this.hx * nx + this.hz * nz; tx += (this.hx - q * nx) * 3 * dt * sp; ty -= q * ny * 3 * dt * sp; tz += (this.hz - q * nz) * 3 * dt * sp; } const T = Math.hypot(tx, ty, tz); if (T > 1e-6) { const k = keep / T; tx *= k; ty *= k; tz *= k; } } vr = left; if (vr > 0.05 && d > this.L) this.L = d; }
      // (gravity along the arc; and what it takes to stay on it: turned in by half of how far round he goes this step, so that he's still on it at the end)
      const gn = -G * ny; tx += -gn * nx * dt; ty += (-G - gn * ny) * dt; tz += -gn * nz * dt; if (o.still) { const k = Math.exp(-dt * 0.4); tx *= k; ty *= k; tz *= k; } if (two && !o.sx && !o.sz) { const s = (tx * this.hz - tz * this.hx) * (1 - Math.exp(-dt)); tx -= s * this.hz; tz += s * this.hx; } t = Math.hypot(tx, ty, tz); const b = t * dt / (2 * d); v.x = tx * (1 - b * b / 2) + (vr - t * b) * nx; v.y = ty * (1 - b * b / 2) + (vr - t * b) * ny; v.z = tz * (1 - b * b / 2) + (vr - t * b) * nz; this.taut = Math.min(1, this.taut + dt * 6); }
    sp = Math.hypot(v.x, v.y, v.z); if (sp > S.MOST) { const k = 1 - Math.min(1, dt * 3) * (1 - S.MOST / sp); v.x *= k; v.y *= k; v.z *= k; sp *= k; } this.sp = sp;
    const out = (p.x - this.x) * this.hx + (p.z - this.z) * this.hz; this.angle = Math.atan2(out, this.y - p.y); if (out > 0) this.past = true; this.ripe = v.y > 1 && this.t > 0.35 && this.angle > 0.6 && go > 2.5; }
  // letting go: all of his own speed, and a bit of a throw on top of it if it was a good moment (0 to 1)
  letGo() { this.on = false; const k = this.ripe ? ease((this.angle - 0.3) / 0.45) : 0; this.kick = 0.22 * k; this.taut = 0; return k; }

  // between ropes. o: { sx, sz the way you'd like to go (0, 0: just as you're going) }. Gives back how far your feet are off what's below
  fly(p, v, dt, world, o) {
    const y = world.top(p.x, p.z), h = p.y - HOLD - y, g = Math.abs(v.y) < 5 ? S.FLOAT + (S.FALL - S.FLOAT) * ease(Math.abs(v.y) / 5) : S.FALL; let sp = Math.hypot(v.x, v.z); v.y -= g * dt;
    if (this.kick > 0) { const t = Math.min(this.kick, dt); this.kick -= t; v.y += 15 * t; if (sp > 1 && sp < S.PUMP) { const m = 1 + 0.5 * t; v.x *= m; v.z *= m; } }
    if (v.y < -S.SINK) v.y += (-S.SINK - v.y) * Math.min(1, dt * 3);
    // (a soft landing: slower and slower the nearer the ground is, so that you step down on to it)
    if (v.y < 0 && h < 9) { const most = Math.sqrt(9 + 40 * Math.max(0, h)); if (-v.y > most) v.y += Math.min(-v.y - most, 45 * dt); }
    if (sp > 5) skim(p, v, dt, world);
    if (o.sx || o.sz) { const l = Math.hypot(o.sx, o.sz), k = Math.min(1, l) * (sp > 9 ? 9 : 13) / l * dt; v.x += o.sx * k; v.z += o.sz * k; const n = Math.hypot(v.x, v.z), most = Math.max(sp, 9); if (n > most) { v.x *= most / n; v.z *= most / n; } }
    const B = world.outer; if (B) { v.x += edge(p.x, v.x, B.x0, B.x1, dt); v.z += edge(p.z, v.z, B.z0, B.z1, dt); } return h; }
}
const edge = (p, v, lo, hi, dt) => (p < lo + 14 && v < 0 ? Math.min(-v, 26 * dt) : p > hi - 14 && v > 0 ? -Math.min(v, 26 * dt) : 0);      // (slowing by itself before the edge of the map)
// a wall's coming, and you're not over the top of it: up you go, smoothly, before you're there
// (slow: he's coming down on to a roof, and it's only its slope. Going fast, it's the ridge of it, and it's over that as well)
function skim(p, v, dt, world) { let a = 0; const here = world.top(p.x, p.z), slow = v.x * v.x + v.z * v.z < 200; for (const t of LOOK) { const y = world.top(p.x + v.x * t, p.z + v.z * t); if (y < p.y - HOLD - 0.2 && v.y > -9) continue; if (y < here + 0.8 && slow) continue; const need = y + HOLD + 0.5, have = p.y + v.y * t; if (have < need) a = Math.max(a, 2 * (need - have) / (t * t)); } if (a > 0) v.y += Math.min(a, 55) * dt; return a; }
