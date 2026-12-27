// YOUR HANDS FIRST. The moment you pick somebody up, throw them or give them a slap is the moment a late picture shows, and it was hardly ever the picking up that was late: it was
// something else in the house being got ready behind you that happened to have its turn just then (a doormat's lettering, the scanner's stickers, a cat). None of it's in a hurry. So
// for the first moment from when you take hold of something, let go of it or hit somebody, whatever's being got ready waits. (Walking about holding them isn't one of those moments.)
//   watch(people, player, loose)   once a picture: has anybody just been taken hold of, thrown or hit; has anything just been picked up or let go of?
//   busyHands()                    is it one of those moments? (main.js, before a job on the side has its bit of a picture; details.js)
//   each                           what else wants doing just then, every picture, with all the sums done and nothing drawn yet: each(busy)
//   atIt(ms)                       it is, for that long: for anybody else who knows they've started something
// Never for long: a second and a bit at the most, and then they've half a second of it, or a house where somebody's always being thrown about would never be finished (it was twice as long: a minute and a
// half of nothing but throwing people, and the wardrobe and the telly still weren't in)
const STRETCH = 1200, BREATH = 500, AFTER = 400; let until = 0, since = 0, held = 0, hit = 0;
export const each = new Set();
export const atIt = (ms = AFTER) => { const t = performance.now(); if (t > until + BREATH) since = t; if (t + ms > until) until = t + ms; };
export const busyHands = () => { const t = performance.now(); return t < until && (t - since) % (STRETCH + BREATH) < STRETCH; };
export function watch(people, player, loose) {
  let h = 0, k = 0; for (let i = 0; i < people.length; i++) { const c = people[i]; if (c.state === 'grabbed') h++; if (c.slapCool > 0.2) k++; if (c.rag && c.rag.mode === 'ragdoll') k++; }
  if (loose && loose.held) h++; if (player.flatMode) { if (player.flatHolder && player.flatHolder.held) h++; } else for (const q of player.hands) { if (q.held) h++; if (q.extra) h++; if (q.heldPart) h++; }
  if (h !== held || k > hit) atIt(); held = h; hit = k; if (each.size) { const b = busyHands(); for (const f of each) f(b); }
}
