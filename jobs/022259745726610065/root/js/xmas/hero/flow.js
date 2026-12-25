// HOW HIS BODY GOES WITH WHAT HE'S DOING (H.flow, while there's a suit on). Everything here's a spring: it leans before he's away, swings on past and settles, and it's never held still or snapped from one pose to another.
// Nothing here moves HIM, or your view, or his hands: it's only read, by the body in the mirrors (me.js: his hands and head stay exactly where yours are) and by the arms on a phone or a computer (arms.js).
//   k          how much he's off the ground (0 to 1)
//   lean roll  which way his back lies: forward (0 upright, 1.5 flat out along the air), and over into a turn
//   legs side  the same for his legs, which are always a bit behind: they trail, and swing out when he turns
//   knee gap   how bent his knees are, and one leg more than the other
//   dip        how far his knees have given, m: landing, and just before he springs       twist: his shoulders, following the hand that's furthest forward
//   hx hy hz   how far his arms are left behind by it, m, as he sees it
import * as THREE from 'three';
const clamp = THREE.MathUtils.clamp, sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// (a spring: x where it is, v how fast, w how quick it is, z how soon it settles: under 1 it goes on past and comes back)
class Spring { constructor(w, z) { this.w = w; this.z = z; this.x = this.v = 0; } to(g, dt) { this.v += ((g - this.x) * this.w * this.w - 2 * this.z * this.w * this.v) * dt; return this.x += this.v * dt; } }
const ALL = { k: [13, 1], lean: [8.5, 0.72], roll: [7.5, 0.62], legs: [5.6, 0.5], side: [5, 0.42], knee: [9, 0.6], gap: [6, 0.6], dip: [15, 0.5], twist: [15, 0.6], hx: [11, 0.5], hy: [12, 0.5], hz: [12, 0.55] };

export class Flow {
  constructor(H) { this.H = H; this.S = {}; for (const n in ALL) { this.S[n] = new Spring(...ALL[n]); this[n] = 0; } this.vx = this.vy = this.vz = this.ax = this.ay = this.az = this.t = this.turn = this.yaw = 0; this.was = 'walk'; this.low = 0; this.fresh = true; }
  clear() { for (const n in ALL) this.S[n].x = this.S[n].v = this[n] = 0; this.fresh = true; }
  update(dt) {
    if (!(dt > 0)) return; dt = Math.min(dt, 0.06); const H = this.H, B = H.body, v = B.vel, up = B.own && !B.grounded, f = H.g.player.fwd, l = Math.hypot(f.x, f.z) || 1, fx = f.x / l, fz = f.z / l, yaw = Math.atan2(fx, fz), S = this.S; this.t += dt;
    if (this.fresh) { this.fresh = false; this.vx = v.x; this.vy = v.y; this.vz = v.z; this.yaw = yaw; }
    // (his push and his turn, a little smoothed: a hand's never quite still, and nor is a picture's length)
    const e = 1 - Math.exp(-dt / 0.05); this.ax += ((v.x - this.vx) / dt - this.ax) * e; this.ay += ((v.y - this.vy) / dt - this.ay) * e; this.az += ((v.z - this.vz) / dt - this.az) * e; this.turn += (wrap(yaw - this.yaw) / dt - this.turn) * e; this.yaw = yaw;
    const down = !up && this.was === 'air' ? Math.max(0, -this.low) : 0; this.low = up ? v.y : 0; this.vx = v.x; this.vy = v.y; this.vz = v.z; this.was = up ? 'air' : 'walk';
    const vf = v.x * fx + v.z * fz, vs = v.z * fx - v.x * fz, vu = v.y, sp = Math.hypot(vf, vs, vu), af = clamp(this.ax * fx + this.az * fz, -90, 90), as = clamp(this.az * fx - this.ax * fz, -90, 90), au = clamp(this.ay, -120, 120), W = H.who, line = up && W && W.hang || null, zip = up && !line && !!(W && W.zipping), fly = up && (B.air === 'fly' || zip), g = fly ? sm(sp / 17) : 0, idle = fly ? 1 - sm(sp / 6) : 0, t = this.t;
    // how his back lies: along the way he's going if he's flying, more or less upright if it's a jump; and always leaning into what he's about to do
    let lean, legs, knee, gap, over = 0;
    // ON A LINE (tinsel.js hang): he hangs from his hand, so his back lies along the line and his legs go on from there, further than he does. Coming down they trail out behind him, through the bottom he tucks them up,
    // and going up the other side they're out in front, straight, feet first; one a bit after the other. Out to the side as well, when the line's off to one side of him
    if (line) {
      const df = line.x * fx + line.z * fz, ds = line.z * fx - line.x * fz, du = Math.max(0.12, line.y), a = clamp(Math.atan2(df, du), -1.25, 1.25), q = sm(sp / 13), going = sp > 1 ? clamp(vu / sp * 1.7, -1, 1) : 0, on = clamp(vf / 9, -1, 1);
      lean = a * 0.62 + 0.1 * q * on; legs = a * 0.9 + q * on * (going > 0 ? -0.62 * going : -0.5 * going) + 0.05 * Math.sin(t * 1.7); knee = 0.16 + 0.62 * q * (1 - Math.abs(going)) + 0.38 * q * Math.max(0, -going) + 0.05 * Math.sin(t * 2.1); gap = 0.3 + 0.16 * Math.sin(t * 1.1) * (1 - 0.5 * q); over = clamp(Math.atan2(ds, du), -1, 1) * 0.55; }
    else if (fly) { lean = g * clamp(Math.atan2(vf, Math.max(vu, -0.5 * sp) + 0.28 * sp + 0.01), -0.6, 1.62) + 0.1 * idle; legs = lean * 0.96 + g * 0.06; knee = 0.1 + 0.34 * idle + 0.05 * Math.sin(t * 1.9) * (0.4 + idle); gap = 0.16 + 0.24 * idle + 0.06 * Math.sin(t * 1.3); { const n = vu < -0.4 ? sm(1.15 - B.under / 3.2) : 0; lean *= 1 - 0.8 * n; legs = legs * (1 - 0.95 * n) - 0.28 * n; knee += 0.3 * n; }      // (the ground coming up: he comes upright, his legs reaching for it)
      lean += 0.035 * Math.sin(t * 1.15) * idle; legs += 0.07 * Math.sin(t * 1.15 - 0.9) * idle; }
    else if (up) { const rise = clamp(vu / 9, -1, 1), near = vu < 0 ? sm(1 - B.under / 4) : 0; lean = clamp(vf * 0.03, -0.3, 0.5) + 0.1 * Math.max(0, rise); legs = lean * 0.7 + 0.3 * Math.max(0, rise) - 0.34 * near; knee = 0.12 + 0.75 * (1 - Math.abs(rise)) * (1 - near) + 0.3 * near; gap = 0.34 * (1 - near); }
    else { lean = 0; legs = 0; knee = 0; gap = 0; }
    lean += clamp(af * (up ? 0.011 : 0.008), -0.38, 0.38) * (line ? 0.3 : up ? 1 : 0.4); const roll = clamp((line ? over + as * 0.004 : as * 0.013) + (fly ? vs * 0.012 : 0), -0.85, 0.85) * (up ? 1 : 0.35);
    if (down > 1) S.dip.v += Math.min(1.9, 0.35 + down * 0.13); const spring = B.shU < 1 && B.sh.y > 0 && B.under < 1.2 ? 0.1 * (1 - B.shU) : 0;
    // (which hand's furthest forward: his shoulders go with it, so a punch comes from his back)
    const [L, R] = H.hands, a = L.here ? (L.palm.x - H.eye.x) * fx + (L.palm.z - H.eye.z) * fz : 0.1, b = R.here ? (R.palm.x - H.eye.x) * fx + (R.palm.z - H.eye.z) * fz : 0.1, tw = H.xr ? clamp((b - a) * 0.9, -0.5, 0.5) : (this.jab || 0); this.jab = (this.jab || 0) * Math.exp(-dt * 9);
    // (what's behind him swings out the other way: the turn of his body, as well as the way he's pushed)
    const swing = clamp(this.turn * (up ? 0.16 : 0), -0.6, 0.6), n = dt > 0.018 ? Math.ceil(dt / 0.018) : 1, h = dt / n;
    for (let i = 0; i < n; i++) { S.k.to(up ? 1 : 0, h); S.lean.to(lean, h); S.roll.to(roll, h); S.legs.to(legs - 0.25 * (S.lean.v * 0.1), h); S.side.to(roll * 0.8 - swing, h); S.knee.to(knee, h); S.gap.to(gap, h); S.dip.to(spring, h); S.twist.to(tw, h); S.hx.to(clamp(-as * 0.0011 + this.turn * 0.014, -0.05, 0.05), h); S.hy.to(clamp(-au * 0.0007 - (down > 1 ? 0.03 : 0), -0.05, 0.04), h); S.hz.to(clamp(af * 0.0009, -0.03, 0.05), h); }
    for (const q in ALL) this[q] = S[q].x; this.k = clamp(this.k, 0, 1); this.dip = clamp(this.dip, -0.03, 0.24); this.knee = clamp(this.knee, 0, 1.6); }
}
