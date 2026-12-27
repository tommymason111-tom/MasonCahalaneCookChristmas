// THE MUSIC FOLLOWS THE GAME: looks at what's going on, every picture, and tells the music box (carols.js) how to play it. Nothing here makes a sound itself,
// and none of the games know about it: it only reads them. Whatever you're playing and whoever you are is asked fresh each time (both can change after the house is built).
//
//   Nan's Hangry        faster with her meter, and the band comes in a bit at a time; up a key when she's nearly had enough, and another (with a tick, tock) at meltdown.
//                       Something she wanted: a little run of bells, and it eases back. She's happy: ta-da. She needs a sit down: down it droops
//   Fling the Family    your run-up climbs, it hangs there while they're in the air, and lands with them (a bigger ta-da for the furthest yet; wah-wah for a no throw)
//   Free Roam           in a car: a trot with sleigh bells, as fast as you're going. A food fight: lively. Sat down a good while: slow and soft
const SIT = 12;      // (seconds sat down before it takes the hint)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), PLAIN = { pace: 1, tension: 0, lift: 0, soft: 0, ride: 0, clock: 0 };

export class MusicFollow {
  // see(): { mode, over, driving, fight, seated, dream } as they are now
  constructor(carols, see) { this.c = carols; this.see = see; this.how = { ...PLAIN }; this.m = null; this.fed = 0; this.n = 0; this.fly = null; this.sat = 0; }
  set(o) { Object.assign(this.how, PLAIN, o); }

  update(dt) {
    const S = this.see(), C = this.c, m = S.mode || null;
    if (m !== this.m) { this.m = m; this.fed = m && m.fed || 0; this.n = m && m.results ? m.results.length : 0; this.fly = null; C.climb(0); C.hang(false); }      // (a new game, or none)
    this.sat = S.seated && !m && !S.driving ? this.sat + dt : 0; this.set();
    if (S.dream || S.over) { C.climb(0); C.hang(false); }      // (it's got music of its own; or it's finished)
    else if (m) { if (m.started) { if (m.hunger) this.hangry(m); else if (m.results) this.fling(m); } }
    else if (S.driving) this.drive(S.driving);
    else if (S.fight) this.set({ pace: 1.32, tension: 0.72 });
    else if (this.sat > SIT) this.set({ pace: 0.8, soft: 1 });
    C.follow(this.how);
  }
  hangry(m) {
    const v = clamp(m.hunger.v), up = v >= 1 || m.melt > 0 ? 2 : v > 0.86 ? 1 : 0;
    this.set({ pace: 1 + 0.6 * v * v + (up > 1 ? 0.1 : 0), tension: v * 0.86, lift: up, clock: up > 1 ? 1 : 0 });
    if (m.fed > this.fed) this.c.play('treat'); this.fed = m.fed;
  }
  fling(m) {
    const C = this.c, holding = !!(m.carry || m.vrHeld), f = m.flying, R = m.results;
    if (f && !this.fly) { this.fly = f; C.hang(true); } else if (f) C.hang(f.t < 9);
    else if (this.fly) { const foul = this.fly.foul, r = R.length > this.n ? R[R.length - 1] : null; this.fly = null; C.hang(false); C.play(!r || foul || r.foul || r.d < 0.5 ? 'wah' : R.length > 1 && R.every(q => q === r || q.d < r.d) ? 'tadaBig' : 'tada'); }      // (no result: they didn't get as far as the line, or a foot was over it: another go)
    this.n = R.length; C.climb(holding && !f ? clamp((m.speed - 2) / 2.8) : 0); this.set({ pace: 1.08, tension: holding ? 0.45 : 0.3 });
  }
  drive(car) {
    const k = Math.abs(car.v || 0) / 13.4, k1 = Math.min(1, k), k2 = clamp((k - 1) / 2);      // (flat out; then what the turbo adds)
    this.set({ pace: 0.95 + 0.33 * k1 + 0.37 * k2, tension: 0.2 + 0.3 * k1 + 0.4 * k2, ride: 0.3 + 0.7 * Math.min(1, k1 * 1.6), lift: k2 > 0.8 ? 1 : 0 });
  }
  // it's finished. True: that's all there is to hear (the brass isn't wanted over somebody having to have a sit down)
  done(info) { const lost = !!info && info.key === 'hangry' && info.s == null; return this.c.play(lost ? 'droop' : 'win') && lost; }
}
