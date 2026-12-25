// THE LIGHT GOES FUNNY: as the dream starts the sun flickers, and comes back low and orange, with a violet sky. Nothing's added and nothing's built again: it's only the colours the
// sun, the sky and the clouds already have, moved along a bit, and put back to exactly what they were. (evening.js does it: it looks after all of them)
const ease = (k) => k * k * (3 - 2 * k), SECS = 5;
// what each is multiplied by at the end of it
const LAST = { sun: [1.0, 0.66, 0.40], shade: [1.05, 0.72, 0.86], cloud: [1.0, 0.62, 0.50], glow: [1.0, 0.7, 0.42], street: [1.0, 0.68, 0.56], dome: { uZen: [3.2, 0.72, 0.62], uMid: [9.0, 0.85, 0.52], uHor: [2.2, 0.72, 0.30], uLow: [2.0, 0.62, 0.30] } };
export class Dusk {
  constructor(room) { this.room = room; this.on = false; this.t = 0; }
  // (whatever the time was: evening.js brings the daytime back as it goes, so it's the same for everybody, and gives the evening back after)
  start() { this.stop(); this.t = 0; this.on = !!this.room.evening; }
  // (two soft dips, half a second apart: never a strobe)
  update(dt) { if (!this.on || this.t >= SECS) return; const t = this.t = Math.min(SECS, this.t + dt), k = ease(Math.min(1, t / SECS)), dip = (a, w, m) => 1 - m * Math.max(0, 1 - Math.abs(t - a) / w); this.room.evening.funny(k, dip(0.25, 0.2, 0.45) * dip(0.85, 0.25, 0.6), LAST); }
  stop() { if (this.on) this.room.evening.funny(0, 1); this.on = false; }
}
