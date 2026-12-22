// A LITTLE AT A TIME, AND ONE HOUSE AT A TIME (headset: js/xmas/main.js changes house, game or player without the page loading again)
//
//   await step()      in the middle of a long job (building a house): carry straight on, or, when the headset's showing the
//                     hallway while it's done, stop for the next picture if this slice has had its time. With nothing to
//                     keep moving (a phone's or computer's loading screen) it never stops, exactly as before
//   later(fn, ms)     setTimeout for something that belongs to this house: forgotten if you've left it by then
//   nextHouse()       you're leaving: everything still waiting in later() is forgotten
//   onLeave(fn)       something kept in a file's own store that belongs to one house: fn puts it back as it started
let next = null, slice = 12, t0 = 0;
export function setPace(fn, ms = 12) { next = fn; slice = ms; t0 = performance.now(); }
export async function step() { if (!next || performance.now() - t0 < slice) return; await next(); t0 = performance.now(); }

let house = 0; const leaving = [];
export const later = (fn, ms) => { const h = house; return setTimeout(() => { if (h === house) fn(); }, ms); };
export const onLeave = (fn) => { leaving.push(fn); };
export function nextHouse() { house++; for (const fn of leaving) try { fn(); } catch (e) { console.warn('leave', e); } }
