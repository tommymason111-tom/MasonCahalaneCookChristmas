// HIS HANDS ARE FULL (headset and phone). He's got hold of somebody, or he grabbed, threw, punched or slapped them less than half a second ago. Those are the moments everybody's watching, and the first
// picture of each had other jobs landing in it that had nothing to do with it: the inside of a parked car put together, the house sorted into boxes, a face sent to the chip at full size. From
// 4 to 28 thousandths of a second each, and any of them could have waited. So they do:
//   handsAre(fn)          fn(): has he got hold of somebody? (main.js. Grabbing and letting go are both seen from that)
//   landed()              he's just hit somebody
//   handsFull()           nothing that can wait is begun now. For three seconds on end at the most: then it all gets a second at the least, and after that only his next go at somebody puts it off again
//   await whenFree(wait)  wait(), the next picture say, and again if his hands are full by then
// Only for what nobody would miss for three seconds. Never for his suits, whoever's coming for him, or anything somebody's stood waiting for
import { onLeave } from './pace.js';
const AFTER = 500, MOST = 3000, LET = 1000, nap = () => new Promise(r => setTimeout(r, 40));
let held = null, was = false, at = -1e9, from = 0; onLeave(() => { held = null; was = false; at = -1e9; from = 0; });
export const handsAre = (fn) => { held = fn; }, landed = () => { at = performance.now(); };
export function handsFull() { const t = performance.now(), h = !!held && !!held(); if (h !== was) { was = h; at = t; } if (!h && t - at > AFTER) { from = 0; return false; }
  if (!from || at - from > MOST + LET) from = t; return t - from < MOST; }
export async function whenFree(wait) { do { while (handsFull()) await nap(); await wait(); } while (handsFull()); }
