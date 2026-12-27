// ROUND BEHIND YOU, in a headset. The family are moved in full for every picture if you can see them, or if they're within five metres, seen or not (main.js, updateCast): and in a lounge full of people, that's
// all of them, six or seven at once, and more than half of them behind your back. Somebody indoors with you who's nowhere in your view, nor in a mirror's, nor the phone's in your hand, is moved every fourth picture
// now (every other if they're on the move), with the time in between saved up: they get exactly as far, and the very picture you turn round to them they're brought right up to date, before it's drawn.
// Never anybody within reach of you, or being thrown, carried or caught hold of (they're not asked about); nor out of doors, where you might see the shadow of somebody who's behind you.
//   roundBehind(c, off, g, view, few, glass) -> 0: every picture; or one picture in how many        off: how far away they are, squared      view: what the headset saw last
import * as THREE from './three.mjs';
export const ON = { on: true, n: 0 };
const REACH = 1.7 * 1.7, ROOM = 0.6, _b = new THREE.Box3(), indoors = (g, p) => !!(g.room.indoors && g.room.indoors(p.x, p.z));      // (ROOM: metres to spare round the box they fit in, hands, hair, clothes and all (bodyquick.js, cullBounds): what they're holding, and how far you turn your head in a picture)
export function roundBehind(c, off, g, view, few, glass) {
  if (!ON.on || off < REACH || g.items.every) return 0;      // (every: the phone's in your hand, looking wherever it's pointed)
  const S = c.rag._cs, B = S && S.box; if (!B || B.isEmpty() || view.intersectsBox(_b.copy(B).expandByScalar(ROOM))) return 0;
  if (glass && glass.on && (!glass.list || glass.list.includes(c))) return 0;
  if (!indoors(g, g.player.head) || !indoors(g, c.rag.root)) return 0;
  ON.n++; return c.state === 'idle' || c.seated ? few : 2;
}
