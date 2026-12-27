// THE HALLWAY COMES FIRST (headset: vrwait.js). A house is got ready behind it, on the same processor and the same graphics chip, and if either's kept too long the next picture
// is late. Stood still that's nothing. Turning your head it's black down one side: the headset swings the last picture round to where you're looking now, and that's all there is of it.
// So what's got ready behind it only ever gets what a picture can spare, and what it can spare is found out as it goes, on whatever headset this is, by whether pictures come on time.
//
//   picture(t, gap, hz, head, hands)   once a picture: when, how long since the one before, how many a second there should be, and where your head and hands are ({ p, q }: a place, a way round)
//   moving        your head or a hand's going somewhere fast: anything that can wait waits
//   rest(t)       true: leave this picture alone altogether
//   still         you're stood still enough for a job that can't be cut up (after half a second and more of moving about it has to be done anyway)
//   ms(own, hz)   how much of the processor's time there is in it, after the hallway's own
//   mb            how much can go to the graphics chip in it (megabytes)
//   none          nothing at all for the chip in this one: there are cards still to pick, you're moving, and one's just been late. (It was nothing for as long as you were moving. Then all of it was left till after
//                 the last card, for anybody who never stood still, and they waited half a minute for the door. A quarter of a megabyte in each picture is a fraction of a thousandth of a second: it's the big pieces that show)
//   choosing      are there cards still to pick? (vrwait.js says)
//   out           how many shaders may be being made at once
//   apart         how many pictures there have to be between one shader and the next
//   shader()      one's been begun
//   usual         how long a picture takes here with nothing at all going on behind it. Late means later than that: a headset that's a bit behind whatever we do isn't helped by holding back, and whoever's in it would wait for ever
//   waited(t)     how long it is since the last card (or 0). From then on each picture's given a good deal more: a door that opens beats a perfect hallway
const LEAST = 0.25, MOST = 6, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export class Steady {
  constructor() { this.stir = 0; this.was = null; this.mbs = 2; this.fine = 0; this.lateAt = -1e9; this.late = false; this.restAt = 0; this.quiet = 0; this.held = 0; this.free = 0; this.choosing = true; this.pickedAt = 0; this.tookAt = 0; this.usual = 0; this.idle = true; this.since = 99; this.dear = 0; this.n = { pictures: 0, late: 0, held: 0, dear: 0 }; }
  // just come in (or been away): nothing at all for a moment
  hush(t, ms = 600) { this.quiet = t + ms; this.was = null; this.stir = 0; }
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
  // (one at a time: whoever's told yes says so with took(). Moving about the whole time: one every so often, or it'd never be done. Often, once you've picked your last card)
  get still() { if (!this.moving) return true; const t = performance.now(), [first, then] = this.choosing ? [600, 100] : [200, 40]; return this.held > 0 && t - this.held > first && t - this.tookAt > then; }
  took() { this.tookAt = performance.now(); }
  waited(t = performance.now()) { return this.pickedAt ? t - this.pickedAt : 0; }
  get none() { return this.choosing && this.moving && performance.now() - this.lateAt < 60; }
  // (still choosing: two while you're moving about, one if they've been late. It was a half to one, and with somebody who never stood still most of the house's pictures were left till after the last card: twelve seconds more at the door.
  //  Once you've picked it the door's what's wanted: as much as it takes, moving or not)
  get mb() { if (this.choosing) return this.moving ? clamp(this.mbs / 2, 1, 2) : clamp(this.mbs, 2, MOST); return this.moving ? MOST : MOST + 2; }
  // (a shader's made by the browser's other half, the one that hands the pictures over, so on some headsets everything waits while it is. Where they've turned out dear: fewer, further apart)
  get apart() { const dear = this.dear > 0.5; return this.choosing ? (dear ? 6 : this.moving ? 3 : 1) : dear && this.waited() < 6000 ? 2 : 1; }
  // (and how many may be being made at once: the browser's other half has more than one pair of hands. One, while you're picking cards and moving about; more once you're waiting for the door)
  get out() { return !this.choosing ? 3 : this.moving ? 1 : 2; }
  // (sums fit in what's left of a picture once the hallway's drawn, whatever your head's doing. Less just after one that was late, if you're moving and there are still cards to pick)
  // (and the last card picked: a steady picture with up to twenty-five thousandths of a second in it, so the door's never kept waiting for the hallway's sake)
  ms(own, hz) { if (!this.choosing) return clamp(25 - own, 9, 18); const m = clamp(1000 / Math.min(hz, 1000 / Math.max(1, this.usual)) - own - 3, 2.5, 9); return this.choosing && this.moving && performance.now() - this.lateAt < 50 ? Math.max(2, m / 2) : m; }
  rest(t) {
    if (t < this.quiet) return true; if (this.late && this.moving && this.choosing && t - this.restAt > 150) { this.restAt = t; return true; }
    if (this.moving) { if (!this.held) this.held = t; this.free = 0; this.n.held++; } else if (++this.free > 30) this.held = 0; return false;
  }
}
