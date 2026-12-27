// YOUR HANDS FIRST. The moment you pick somebody up, throw them or give them a slap is the moment a late picture shows, and it was hardly ever the picking up that was late: it was
// something else in the house being got ready behind you that happened to have its turn just then (a doormat's lettering, the scanner's stickers, a cat). None of it's in a hurry. So
// while your hands are busy, and for half a second after, whatever's being got ready waits.
//   watch(people, player, loose)   once a picture: has anybody been taken hold of, thrown or hit; has anything been picked up or let go of?
//   busyHands()                    is it one of those moments? (main.js, before a job on the side has its bit of a picture; details.js)
//   atIt(ms)                       it is, for that long: for anybody else who knows they've started something
// Never for long: two and a half seconds at the most, and then they've half a second of it, or a house where somebody's always being thrown about would never be finished
const STRETCH = 2500, BREATH = 500, AFTER = 500; let until = 0, since = 0, had = 0;
export const atIt = (ms = AFTER) => { const t = performance.now(); if (t > until + BREATH) since = t; if (t + ms > until) until = t + ms; };
export const busyHands = () => { const t = performance.now(); return t < until && (t - since) % (STRETCH + BREATH) < STRETCH; };
export function watch(people, player, loose) {
  let on = false, n = 0; for (let i = 0; i < people.length; i++) { const c = people[i]; if (c.state === 'grabbed' || c.slapCool > 0.2 || (c.rag && c.rag.mode === 'ragdoll' && c.stateT < 1.1)) { on = true; break; } }
  if (loose && loose.held) n++; if (player.flatMode) { if (player.flatHolder && player.flatHolder.held) n++; } else for (const h of player.hands) { if (h.held) n++; if (h.extra) n++; if (h.heldPart) n++; }
  if (n !== had) { had = n; on = true; } if (on) atIt();
}
