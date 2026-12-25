// THE SWINGING ITSELF, as plain sums (no pictures, no three.js: it can be tried out by itself). SWINGING (tinsel.js) does what this says.
//
//   A ROPE'S A REAL PENDULUM: you go round the place it hangs from, quicker the lower you are, and quicker still if you pull yourself in. What makes it work for somebody who's never done it:
//     plan()     finds where it hangs from: ahead of the way you're pointing, and high enough that the bottom of the swing clears every roof and tree on the way, and the ground.
//                What the hook's seen to stick to (a tree, a lamp post, a roof) is tinsel.js's business: a low thing would only drag you along the grass, so the swing's worked out from a point over it
//     hold()     takes hold with no jerk: the rope gives a little at first, and the speed you had is turned the way you're to go, not lost
//     swing()    the pendulum, once a picture. It's never slack: it takes itself in as you come up to it, pays out as you go down (so you never scrape along and never hang about up high),
//                and pushes you on a bit till you're going a good speed: gently on your first, more on the ones straight after
//     ripe       it's the moment to let go: on the way up and out. letGo() makes a bit more of it, if it was
//     tie()      it's stuck to something real, and low: a roof's edge, a wall, a lamp post. A true pendulum from there would have your feet in the grass, so how high you go is still worked out from a good high point over
//                the way you're going, and what it's stuck to does the rest: it pulls you to it (quicker than the sky ever does), takes itself in as you come up to it, whips you round it as you go by, and slings you off
//     fly()      between ropes: a bit floaty at the top, never a hard landing, and up and over a wall that's coming
//
//   What it needs to know about the world is one thing, top(x, z): how high the highest solid thing is there. outer: the edges of the map.
//   p is the middle of you (HOLD over your feet), v how fast, metres and seconds. No new things are made once it's going.
export const HOLD = 1.45, CLEAR = 1.15;      // (the middle of you over your feet; how far your feet stay over what you swing across)
export const S = { G: 17, FALL: 13.5, FLOAT: 7.5, BEST: 29, MOST: 36, SINK: 15, SHORT: 9, LONG: 21, REEL: 5.5 };      // (how hard everything falls on a rope, and off one, and at the top of a jump; the speed it helps you up to, and the most there is; the fastest you come down with no rope; how short a rope may be pulled in, and how long they are, as a rule; how fast you pull yourself in)
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, LOOK = [0.22, 0.4, 0.62, 0.9], FARLOOK = [0.18, 0.32, 0.5, 0.7, 0.95, 1.25], _h = { x: 0, z: 0 };

// the way to go: hx, hz (one long). Turned back in from the edge of the map before you're there
export function within(world, x, z, h, far = 55) { const B = world.outer; if (!B) return h; const m = 12, tx = clamp(x + h.x * far, B.x0 + m, B.x1 - m), tz = clamp(z + h.z * far, B.z0 + m, B.z1 - m); let dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz);
  if (l < 6) { dx = (B.x0 + B.x1) / 2 - x; dz = (B.z0 + B.z1) / 2 - z; l = Math.hypot(dx, dz) || 1; } h.x = dx / l; h.z = dz / l; return h; }

// where to hang from. dir: the way the arm points (any length; fx, fz: the way you're facing, if it's straight up); out: { x, y, z the point, L how long the rope should be at the bottom, hx, hz the way it'll take you, low how high the bottom of it is }
// far: how far along that way the bottom of it is to be, if it's stuck to something real there
export function plan(p, v, dir, world, out, far = 0) {
  let l = Math.hypot(dir.x, dir.z); const sp = Math.hypot(v.x, v.z), up = Math.atan2(dir.y, l); _h.x = dir.x; _h.z = dir.z;
  // (pointing nearly straight up, there's hardly any way in it: the way you're already going)
  if (l < 0.25 * Math.hypot(dir.x, dir.y, dir.z)) { if (sp > 1.5) { _h.x = v.x; _h.z = v.z; } else if (dir.fx || dir.fz) { _h.x = dir.fx; _h.z = dir.fz; } l = Math.hypot(_h.x, _h.z); } if (l < 1e-6) { _h.x = 0; _h.z = -1; l = 1; } _h.x /= l; _h.z /= l;
  within(world, p.x, p.z, _h, 40 + sp); const hx = _h.x, hz = _h.z;
  // (how far ahead: further the faster you're going, and the lower you point)
  const d = far ? clamp(far, 6.5, 21) : clamp(9 + sp * 0.32 + (0.9 - clamp(up, 0.25, 1.35)) * 5, 7, 19), long = clamp(12 + sp * 0.3, 13, S.LONG);
  // what's under it: the nearer the middle, the lower you'll be there, so the more it matters
  let low = -1e9; for (let s = 1.6; s < 2 * d + 4; s += 1.6) { const far = Math.abs(s - d) / long, sag = far < 1 ? long * (1 - Math.sqrt(1 - far * far)) : long; for (let e = -1; e <= 1; e++) { const y = world.top(p.x + hx * s - hz * e * 1.1, p.z + hz * s + hx * e * 1.1); if (y - sag > low) low = y - sag; } }
  low = Math.max(low, world.top(p.x + hx * d, p.z + hz * d)) + HOLD + CLEAR; const y = Math.max(low + long, p.y + 8 + (v.y > 0 ? v.y * v.y / (2 * S.G) : 0));
  out.x = p.x + hx * d; out.y = y; out.z = p.z + hz * d; out.L = Math.min(y - low, 40); out.hx = hx; out.hz = hz; out.low = low; return out;
}

export class Rope {
  constructor() { this.on = false; this.x = this.y = this.z = 0; this.want = this.d = 10; this.t = 0; this.hx = 0; this.hz = -1; this.owed = this.kick = 0; this.ripe = this.done = this.back = false; this.angle = 0; this.taut = 0; this.sp = 0; this.row = 0; this.pull = 0; this.best = S.BEST; this.G = S.G; this.clear = CLEAR; this.at = false; this.ax = this.ay = this.az = this.u = this.h = this.turned = this.most = this.quick = this.gx = this.gz = 0; this.past = this.hid = false; }
  hold(p, v, q) { this.on = true; this.at = this.past = false; this.back = this.ripe = this.done = false; this.x = q.x; this.y = q.y; this.z = q.z; this.hx = q.hx; this.hz = q.hz; this.want = q.L; this.d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); this.t = this.owed = this.kick = this.taut = this.pull = 0; this.sp = Math.hypot(v.x, v.y, v.z); this.angle = Math.atan2((p.x - q.x) * q.hx + (p.z - q.z) * q.hz, q.y - p.y); this.row++; this.best = q.best || S.BEST; this.G = q.G || S.G; this.clear = q.clear || CLEAR; }

  // stuck to something real: where, how far round it he may be whipped (radians), and how quick (radians a second)
  tie(p, a, most, quick) { this.at = true; this.ax = a.x; this.ay = a.y; this.az = a.z; this.u = (p.x - this.x) * this.hx + (p.z - this.z) * this.hz; this.h = Math.hypot(a.x - p.x, a.z - p.z); this.turned = 0; this.gx = this.hx; this.gz = this.hz; this.most = most; this.quick = quick; this.row = Math.max(this.row, 2); }
  // the pull of it, and round it. (The high point's kept straight ahead of him or straight behind, whichever way he's going now)
  round(p, v, dt, soft) {
    let sp = Math.hypot(v.x, v.z); if (sp > 2.5 && v.x * this.hx + v.z * this.hz > 0) { this.hx = v.x / sp; this.hz = v.z / sp; } let hx = this.hx, hz = this.hz; const rx = this.ax - p.x, rz = this.az - p.z, r = Math.hypot(rx, rz) || 1e-3, ahead = rx * hx + rz * hz, side = rz * hx - rx * hz;
    // (already flying some other way: round to the way it's to go, first)
    if (ahead > 0 && this.t < 0.9 && sp > 2.5) { const w = clamp(Math.atan2(hx * this.gz - hz * this.gx, hx * this.gx + hz * this.gz), -1.4 * dt, 1.4 * dt), c = Math.cos(w), s = Math.sin(w), x = v.x * c - v.z * s; v.z = v.x * s + v.z * c; v.x = x; const X = hx * c - hz * s; hz = this.hz = hx * s + hz * c; hx = this.hx = X; }
    if (ahead > 0) { this.h = Math.max(Math.min(this.h, r), 4.5); if (sp < S.BEST * 1.1) { const a = 8 * soft * dt; v.x += hx * a; v.z += hz * a; } } else this.past = true;
    if (Math.abs(side) > r * 0.25 && this.turned < this.most && sp > 3) { const k = clamp((0.45 - ahead / r) / 0.45, 0, 1), w = Math.min(this.quick, sp / Math.max(this.h, 3)) * k * Math.min(1, (this.most - this.turned) * 4 + 0.05) * dt; this.turned += w; const c = Math.cos(w), s = Math.sin(w) * Math.sign(side), x = v.x * c - v.z * s, z = v.x * s + v.z * c; v.x = x; v.z = z; const X = hx * c - hz * s; hz = this.hz = hx * s + hz * c; hx = this.hx = X; }
    this.u += (v.x * hx + v.z * hz) * dt; this.x = p.x - hx * this.u; this.z = p.z - hz * this.u; }

  // one picture of it: v is changed, and you go v * dt. o: { reel 0..1 pulling yourself in, sx, sz the way you'd like to lean (0, 0: none) }
  swing(p, v, dt, world, o) {
    this.t += dt; const soft = ease(this.t / 0.4); if (this.at) this.round(p, v, dt, soft); let nx = p.x - this.x, ny = p.y - this.y, nz = p.z - this.z; const d = this.d = Math.hypot(nx, ny, nz) || 1e-3; nx /= d; ny /= d; nz /= d;
    v.y -= this.G * dt;
    // the push, along the way you're going round (or, hanging still, the way you pointed): only till you're going well, and only forwards
    let tx = this.hx, ty = 0, tz = this.hz, q = tx * nx + tz * nz; tx -= nx * q; ty -= ny * q; tz -= nz * q; q = Math.hypot(tx, ty, tz) || 1; tx /= q; ty /= q; tz /= q;
    let along = v.x * tx + v.y * ty + v.z * tz; const out = (p.x - this.x) * this.hx + (p.z - this.z) * this.hz; this.angle = Math.atan2(out, this.y - p.y);      // (0: straight down; less than that, still on the way there; more: on the way up and out)
    if (along > -2 && this.angle < 0.5) { const f = clamp(along / this.best, 0, 1), a = this.best / S.BEST * (10 + 5 * Math.min(this.row, 3)) * (1 - f * f) * soft * dt; v.x += tx * a; v.y += ty * a; v.z += tz * a; }
    if (o.sx || o.sz) { const k = o.sx * -this.hz + o.sz * this.hx, a = clamp(k, -1, 1) * 9 * soft * dt; v.x += -this.hz * a; v.z += this.hx * a; }      // (leaning to one side)
    // how long it is. Longer than it should be at the bottom: taken in. Shorter: paid out, no quicker than's comfortable. And as much shorter as you pull
    this.pull += ((o.reel ? S.REEL * o.reel : 0) - this.pull) * Math.min(1, dt * 7); if (this.want > S.SHORT) this.want = Math.max(S.SHORT, this.want - this.pull * dt);
    const e = d - this.want, may = e > 0 ? -Math.min(15, e * 3.2) * soft : Math.min(17, 1 - e * 3), vr = v.x * nx + v.y * ny + v.z * nz; let dv = may - vr;
    if (dv < 0) { const was = Math.hypot(v.x, v.y, v.z); if (soft < 1) dv = Math.max(dv, -(8 + 110 * soft) * dt); v.x += nx * dv; v.y += ny * dv; v.z += nz * dv; this.taut = Math.min(1, this.taut + dt * 5); this.owed = Math.min(12, this.owed + Math.max(0, was - Math.hypot(v.x, v.y, v.z)) * 0.85); } else this.taut = Math.max(0.25, this.taut - dt * 3);
    // (what the rope's stopped you falling, given back the way you're going: a fall becomes a swing)
    along = v.x * tx + v.y * ty + v.z * tz; if (this.owed > 0.01) { const g = Math.min(this.owed, 26 * dt), s = along >= -1 ? 1 : -1; this.owed -= g; v.x += tx * g * s; v.y += ty * g * s; v.z += tz * g * s; }
    let sp = Math.hypot(v.x, v.y, v.z); if (sp > S.MOST) { const k = 1 - Math.min(1, dt * 4) * (1 - S.MOST / sp); v.x *= k; v.y *= k; v.z *= k; sp *= k; } this.sp = sp;
    // (would the way round take you through a roof? Up a bit, in good time)
    let lift = 0; for (const t of this.at ? FARLOOK : LOOK) { const a = along * t / d; if (a > 1.6 || a < -1.6) break; const c = Math.cos(a), s = Math.sin(a), y = this.y + d * (ny * c + ty * s), need = world.top(this.x + d * (nx * c + tx * s), this.z + d * (nz * c + tz * s)) + HOLD + this.clear * 0.6; if (y < need) lift = Math.max(lift, 2.4 * (need - y) / (t * t)); } if (lift) v.y += Math.min(lift, 70) * dt;
    this.ripe = v.y > 0 && this.t > 0.35 && this.angle > 0.62 && along > 3; this.done = this.angle > 1.45 && this.t > 0.6 && along > 0;      // (done: right round to level with where it hangs from. Any further and you'd be over the top: it lets go by itself)
    if (this.angle > 0.2 && along < -1) this.back = true; else if (this.angle < -0.2 && along > 1) this.back = false; }
  // letting go: your own speed, and a bit more up and on if it was a good moment (0 to 1), over the next moment, not all at once
  // (hid: there's a roof come between you and what it's stuck to. Up off the top of it, then, however low you were)
  letGo(hid = false) { this.on = false; this.hid = hid; let k = this.ripe ? ease((this.angle - 0.3) / 0.45) : 0; if (this.at && this.past) k = Math.max(k, 0.75); this.kick = hid ? 0.4 : (this.at ? 0.27 : 0.22) * k; return k; }

  // between ropes. o: { sx, sz the way you'd like to go (0, 0: just as you're going) }. Gives back how far your feet are off what's below
  fly(p, v, dt, world, o) {
    const y = world.top(p.x, p.z), h = p.y - HOLD - y, g = Math.abs(v.y) < 5 ? S.FLOAT + (S.FALL - S.FLOAT) * ease(Math.abs(v.y) / 5) : S.FALL; let sp = Math.hypot(v.x, v.z); v.y -= g * dt;
    if (this.kick > 0) { const t = Math.min(this.kick, dt); this.kick -= t; v.y += (this.hid ? 28 : 15) * t; if (sp > 1 && sp < S.BEST) { const m = 1 + 0.5 * t; v.x *= m; v.z *= m; } }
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
