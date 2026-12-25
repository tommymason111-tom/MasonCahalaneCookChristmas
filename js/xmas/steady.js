// THE HALLWAY COMES FIRST (headset: vrwait.js). A house is got ready behind it, on the same processor and the same graphics chip, and if either's kept too long the next picture
// is late. Stood still that's nothing. Turning your head it's black down one side: the headset swings the last picture round to where you're looking now, and that's all there is of it.
// So what's got ready behind it only ever gets what a picture can spare, and what it can spare is found out as it goes, on whatever headset this is, by whether pictures come on time.
//
//   picture(t, gap, hz, head, hands)   once a picture: when, how long since the one before, how many a second there should be, and where your head and hands are ({ p, q }: a place, a way round)
//   moving        your head or a hand's going somewhere fast: anything that can wait waits
//   rest(t)       true: leave this picture alone altogether
//   still         you're stood still enough for a job that can't be cut up (after three seconds of moving about it has to be done anyway)
//   ms(own, hz)   how much of the processor's time there is in it, after the hallway's own
//   mb            how much can go to the graphics chip in it (megabytes)
//   none          nothing at all for the chip in this one: you're moving. While there are cards still to pick (choosing) there's no hurry, so that goes on for six seconds together. Once you've picked
//                 the last of them you're waiting for the door, and somebody who looks about the whole time would wait for ever: so after half a second of it, a little every few pictures
//   choosing      are there cards still to pick? (vrwait.js says)
//   out           how many shaders may be being made at once
//   apart         how many pictures there have to be between one shader and the next
//   shader()      one's been begun
//   usual         how long a picture takes here with nothing at all going on behind it. Late means later than that: a headset that's a bit behind whatever we do isn't helped by holding back, and whoever's in it would wait for ever
//   waited(t)     how long it is since the last card (or 0). The longer that is, the more each picture's given: a door that opens beats a perfect hallway
const LEAST = 0.25, MOST = 6, HOLD = 3000, PATIENT = 6000, WAITING = 300;
export class Steady {
  constructor() { this.stir = 0; this.was = null; this.mbs = 1.5; this.fine = 0; this.lateAt = -1e9; this.late = this.rested = false; this.quiet = 0; this.held = 0; this.free = 0; this.choosing = true; this.pickedAt = 0; this.tookAt = 0; this.usual = 0; this.idle = true; this.since = 99; this.dear = 0; this.n = { pictures: 0, late: 0, held: 0, dear: 0 }; }
  // just come in (or been away): nothing at all for a moment
  hush(t, ms = 1100) { this.quiet = t + ms; this.was = null; this.stir = 0; }
  picture(t, gap, hz, head, hands = [], idle = false) {
    const dt = Math.min(0.1, Math.max(0.004, gap / 1000)), w = this.was, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) / dt; let k = 0;
    // (1 is about when a late picture starts to show: fifty degrees a second, a third of a metre a second, or a hand at two thirds)
    if (w && head) { const a = head.q, b = w.q, d = Math.min(1, Math.abs(a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w)); k = Math.max(2 * Math.acos(d) / dt / 0.9, far(head.p, w.p) / 0.35); hands.forEach((h, i) => { if (h && w.h[i]) k = Math.max(k, far(h.p, w.h[i]) / 0.7); }); }
    if (head) this.was = { p: { x: head.p.x, y: head.p.y, z: head.p.z }, q: { x: head.q.x, y: head.q.y, z: head.q.z, w: head.q.w }, h: hands.map(h => h && { x: h.p.x, y: h.p.y, z: h.p.z }) };
    this.stir = Math.max(Math.min(k, 4), this.stir * Math.exp(-dt * 5));      // (and for a quarter of a second after)
    this.n.pictures++; this.since++; 
    // (idle: nothing was handed to the chip and next to nothing worked out since the last one)
    if (idle && gap < 80) this.usual = this.usual ? this.usual + (gap - this.usual) * 0.08 : gap; this.late = t > this.quiet && gap > 1.4 * Math.max(1000 / hz, this.usual);
    if (this.choosing) this.pickedAt = 0; else if (!this.pickedAt) this.pickedAt = t;
    if (this.late) { this.n.late++; this.lateAt = t; this.fine = 0; this.mbs = Math.max(LEAST, this.mbs * 0.7); if (this.since < 9) { this.dear = Math.min(1, this.dear + 0.34); this.n.dear++; } }
    else { if (++this.fine % 4 === 0) this.mbs = Math.min(MOST, this.mbs * 1.25); if (this.since === 9) this.dear = Math.max(0, this.dear - 0.1); }
  }
  get moving() { return this.stir > 1; }
  shader() { this.since = 0; }
  // (one at a time: whoever's told yes says so with took(). Moving about the whole time: one every so often, or it'd never be done. Often once you've picked your last card, and oftener the longer that is)
  get still() { if (!this.moving) return true; const t = performance.now(), w = this.waited(t); return t - Math.max(this.held || t, this.tookAt) > (this.choosing ? HOLD : w < 3000 ? 500 : 120); }
  took() { this.tookAt = performance.now(); }
  waited(t = performance.now()) { return this.pickedAt ? t - this.pickedAt : 0; }
  get none() { if (!this.moving) return false; const t = performance.now(), m = this.held ? t - this.held : 0; if (this.choosing) return !(m > PATIENT && this.since > 40); const w = this.waited(t); return w < 3000 && (m < WAITING || this.n.pictures % 2 > 0); }
  get mb() { if (this.choosing) return this.moving ? LEAST / 4 : this.mbs; const w = this.waited(), least = LEAST * (w < 3000 ? 1 : w < 6000 ? 2 : 4); return Math.max(least, this.moving ? Math.min(2, this.mbs / 2) : this.mbs); }
  // (a shader's made by the browser's other half, the one that hands the pictures over, so on some headsets everything waits while it is. Where they've turned out dear: fewer, further apart)
  get apart() { const w = this.waited(); return w > 6000 ? 1 : this.dear > 0.5 ? 6 : this.moving ? 4 : 1; }
  // (and how many may be being made at once: the browser's other half has more than one pair of hands. One, till you've picked your last card; two after, if you're still)
  get out() { return this.choosing || this.moving ? 1 : 2; }
  // (sums fit in what's left of a picture once the hallway's drawn, whatever your head's doing: only the picture after one that was late gets less. Still choosing and moving about: half)
  ms(own, hz) { const m = Math.min(8, Math.max(2.5, 1000 / Math.min(hz, 1000 / Math.max(1, this.usual)) - own - 4)); return performance.now() - this.lateAt < 100 || (this.moving && this.choosing) ? Math.max(2, m / 2) : m; }
  rest(t) {
    if (t < this.quiet) return true; if (this.late && !this.rested) { this.rested = true; return true; } this.rested = false;
    if (this.moving) { if (!this.held) this.held = t; this.free = 0; this.n.held++; } else if (++this.free > 30) this.held = 0; return false;
  }
}
