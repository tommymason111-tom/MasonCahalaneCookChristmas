// A LITTLE AT A TIME, AND ONE HOUSE AT A TIME (headset: js/xmas/main.js changes house, game or player without the page loading again)
//
//   await step()      in the middle of a long job (building a house): carry straight on, or, when the headset's showing the
//                     hallway while it's done, stop for the next picture if this slice has had its time. With nothing to
//                     keep moving (a phone's or computer's loading screen) it never stops, exactly as before
//                     (or if the graphics chip's been handed enough for one picture: chipload.js)
//   setPace(fn, ms)   fn: the wait for the next picture (null: there's nothing to keep moving), ms: a slice (or a function that says)
//   callOff(true)     somebody's changed their mind: the job stops where it is (its next step() throws), till callOff(false)
//   later(fn, ms)     setTimeout for something that belongs to this house: forgotten if you've left it by then
//   nextHouse()       you're leaving: everything still waiting in later() is forgotten
//   onLeave(fn)       something kept in a file's own store that belongs to one house: fn puts it back as it started
import { full } from './chipload.js';
let next = null, slice = 12, t0 = 0;
export function setPace(fn, ms = 12) { next = fn; slice = ms; t0 = performance.now(); }
let off = false; export function callOff(on) { off = on; }
const CALLED_OFF = () => { if (off) throw new Error('called off'); };
export async function step() { CALLED_OFF(); const t = performance.now(), S = self.__steps; if (S) S.push([seg || t, t, new Error().stack]);
  if (!next || (t - t0 < (typeof slice === 'function' ? slice() : slice) && !full())) { if (S) seg = performance.now(); return; } await next(); CALLED_OFF(); t0 = seg = performance.now(); }
let seg = 0;      // (window.__steps = []: how long each piece was between one step() and the next, and where, for finding the long ones)

let house = 0; const leaving = [];
export const later = (fn, ms) => { const h = house; return setTimeout(() => { if (h === house) fn(); }, ms); };
export const onLeave = (fn) => { leaving.push(fn); };
export function nextHouse() { house++; for (const fn of leaving) try { fn(); } catch (e) { console.warn('leave', e); } }
