// A LITTLE AT A TIME, AND ONE HOUSE AT A TIME (headset: js/xmas/main.js changes house, game or player without the page loading again)
//
//   await step()      in the middle of a long job (building a house): carry straight on, or, when the headset's showing the
//                     hallway while it's done, stop for the next picture if this slice has had its time. With nothing to
//                     keep moving (a phone's or computer's loading screen) it never stops, exactly as before
//                     (or if this job's just handed the graphics chip something and it's had enough for one picture: chipload.js. A job that's all sums doesn't stop for that)
//                     (and nobody who's making shaders has a go at all while it's still busy with the last one: chipFree(). Whoever's sending pictures and shapes does, up to what one picture of the hallway can take between them)
//   setPace(fn, ms)   fn: the wait for the next picture (null: there's nothing to keep moving), ms: a slice (or a function that says)
//   whilePlaying(fn, ms)   what step() does when nobody's set a pace and you're in and playing: fn() gives the wait for the next picture (or null: straight on)
//                     and ms how much of each picture a job on the side can have (or a function that says: main.js gives it what the last few pictures had to spare). The clubhouse, the beach in a suitcase and the like are made then, and with
//                     no pace set each went through in one go, up to a fifth of a second of it, between one picture and the next
//                     (more than one job at a time? They share the one slice of each picture between them, whoever's waited longest first. So the graphics chip's
//                     shaders, a few a picture, the family and the little details all get on side by side: ages went on waiting for one before the next was begun. Whoever's
//                     feeding the chip goes first, as that's soon done and it's got on with meanwhile; if that's taken all there was, the others go first next time)
//                     (IN A HEADSET, ONE JOB A PICTURE: whilePlaying's third, { on(), ok() }. Getting things ready for later is never worth a late picture now. So while on() says so, whoever's turn it is has the picture to
//                     itself, two thousandths of a second at most; one that couldn't stop in time is made up for, with nothing at all for as many pictures as it took too long by; and there's nothing in a picture that's late, or while you're turning your
//                     head fast (main.js waits for those in fn). newPicture(): there's been another. myTurn('floor'): the same, for a job that isn't waiting in here: may it have this picture? Turn about with whoever's waiting. fine(): is this one all right for something he's asked for? That may have more, just not in a late one)
//   await favour()    picture(), for what he may ask for any moment: his suits. Every other turn is theirs, however many are waiting (whilePlaying's asked() says how many running: three while he's waiting for the bad guys, all of them till the suit he wore last is there. It's soon done), as much of it as they can use (three
//                     thousandths of a second); and once he's pressed one nobody goes before it. What's started from one of theirs, or in favouring(fn), is theirs too
//   await atStart(fn)   fn() at the very start of a picture, before any of it's drawn: for asking the graphics chip something. Asked just after one's been handed over, as everything else in here is, it doesn't answer till it's read all of that. Before
//                     the next is begun it's had time to, and there's nothing in the way. That's that picture's job done, too. (null: there's no need, or he's waiting for it. Straight on, then)
//   await another()   the next picture whatever's left of this one's slice (or, with nothing to keep moving, straight on)
//   await feed()      the same, for whoever's sending pictures and shapes: it only waits for the last shader to be done if it's just begun one
//   await picture()   playing: the next picture, however little of this one's been used (for what the graphics chip's handed). Any other time it's step()
//   await still()     before a job that's long and can't be cut up: when whoever's in the headset's hallway isn't turning their head (steady.js), and at the start of a picture's slice. Any other time, straight on
//   whenStill(fn)     fn() says if they are
//   await slowly(job)   a long job written as function*, with a yield everywhere it may stop: got on with a slice at a time, and what it gives back. straight(job): all of it now, for whoever can't wait
//   callOff(true)     somebody's changed their mind: the job stops where it is (its next step() throws), till callOff(false)
//   later(fn, ms)     setTimeout for something that belongs to this house: forgotten if you've left it by then
//   nextHouse()       you're leaving: everything still waiting in later() is forgotten
//   onLeave(fn)       something kept in a file's own store that belongs to one house: fn puts it back as it started
import { full, fullOf, given, chipFree } from './chipload.js';
let next = null, slice = 12, t0 = 0, play = null, bit = 3, lone = null, shown = 0, usedIn = -1, usedBy = '', owed = 0;
export const whilePlaying = (fn, ms = 3, one = null) => { play = fn; bit = ms; lone = one; };
const single = () => !next && !!lone && !!play && !!play() && lone.on(), LONE = 2;
export const fine = () => !single() || lone.ok();
const early = []; export const atStart = (fn, fav = false) => (single() ? new Promise((r, no) => { early[fav ? 'unshift' : 'push']({ at: performance.now(), go: () => { try { r(fn()); } catch (e) { no(e); } } }); }) : null);
export const newPicture = () => { shown++; if (owed > 0) owed--; const t = performance.now(); while (early.length) { if (!single()) { early.shift().go(); continue; } if ((owed > 0 || !lone.ok()) && t - early[0].at < 1500) break; usedIn = shown; usedBy = ''; early.shift().go(); if (performance.now() - t > 0.3) break; } };
export const myTurn = (k) => { if (!single()) return true; if (usedIn === shown || owed > 0 || !lone.ok() || (usedBy === k && Q.length + C.length) || Q.some(r => r.fav)) return false; usedIn = shown; usedBy = k; return true; };
// (playing: they take turns, whoever's waited longest first, and share the one bit of each picture between them. They used to be let go together, and then each had a bit of its own)
const Q = [], C = []; let going = false, passed = false, ch = null; const now = () => performance.now(), rest = () => new Promise(r => { if (!ch) ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });      // (rest: till the one that's been let go has got to its next step())
const most = () => { if (next) return typeof slice === 'function' ? slice() : slice; const m = typeof bit === 'function' ? bit() : bit; return single() ? Math.min(lot(cur), m) : m; };
let cur = null, favoured = 0, count = 0; const lot = (r) => (r && r.fav ? 3 : LONE); export const favouring = (fn) => { const was = cur; cur = { fav: true }; try { return fn(); } finally { cur = was; } };
const turns = async () => { going = true; try { while (Q.length || C.length) { const w = next || (play && play()); if (w) await w(); while (w && single() && (owed > 0 || usedIn === shown)) await w(); const one = !!w && single(); if (one) { usedIn = shown; usedBy = ''; } t0 = seg = now(); const all = Q.splice(0), chip = [...(!w || chipFree() ? C.splice(0) : []), ...all.filter(r => r.chip)], sums = all.filter(r => !r.chip), L = passed ? [...sums, ...chip] : [...chip, ...sums]; passed = false; if (one) L.sort((a, b) => a.no - b.no); if (w && !next && (!one || favoured < (lone.asked ? lone.asked() : 1)) && L.some(r => r.fav)) L.sort((a, b) => !!b.fav - !!a.fav); if (one) favoured = L[0] && L[0].fav ? favoured + 1 : 0; let mine = null;
  const over = []; while (L.length) { const r = L.shift(); if (r.chip === 'mb' && w && fullOf() === 'mb') { over.push(r); continue; } const a = now(); cur = mine = r; r(); await rest(); if (now() - t0 >= most() || (one && now() - a > 0.2 && !(r.fav && L[0] && L[0].fav))) break; } cur = null; spent += now() - t0; if (one) owed = Math.min(6, Math.floor((now() - t0) / (mine && mine.fav ? 3.3 : LONE)) + 1); L.unshift(...over);
  if (L.length) { C.unshift(...L.filter(r => r.chip === 'sh')); Q.unshift(...L.filter(r => r.chip !== 'sh')); passed = L.some(r => !r.chip); } } } finally { going = false; } };
export function setPace(fn, ms = 12) { next = fn; slice = ms; t0 = performance.now(); }
let off = false; export function callOff(on) { off = on; }
const CALLED_OFF = () => { if (off) throw new Error('called off'); };
const turn = async (chip = false, fav = !!(cur && cur.fav)) => { await new Promise(r => { r.chip = chip; r.fav = fav; r.no = count++; (chip === 'sh' ? C : Q).push(r); if (!going) turns(); }); had = given(); CALLED_OFF(); }; let had = 0;
export const picture = () => (!next && play && play() ? turn() : step());
export const favour = () => (!next && play && play() ? turn(false, true) : step());
export const another = () => (next || (play && play()) ? turn('sh') : step());
export const feed = () => (next || (play && play()) ? turn(fullOf() || 'mb') : step());
let calmNow = null; export const whenStill = (fn) => { calmNow = fn; };
export async function still() { if (!next || !calmNow) return step(); do await turn(); while (!calmNow()); }
export async function step() { CALLED_OFF(); const t = now(), S = self.__steps; if (S) S.push([seg || t, t, new Error().stack]); const mine = !next && play && play();
  const fed = given() !== had && fullOf(); had = given(); if ((!next && !mine) || (t - t0 < most() && !fed)) { if (S) seg = now(); return; }
  await turn(fed); if (S) seg = now(); }
export async function slowly(job) { for (;;) { const r = job.next(); if (r.done) return r.value; await step(); } }
export function straight(job) { let r; do r = job.next(); while (!r.done); return r.value; }
let spent = 0; export const worked = () => { const s = spent; spent = 0; return s; };      // (how many milliseconds have gone on it since this was last asked)
let seg = 0;      // (window.__steps = []: how long each piece was between one step() and the next, and where, for finding the long ones)

let house = 0; const leaving = [];
export const later = (fn, ms) => { const h = house; return setTimeout(() => { if (h === house) fn(); }, ms); };
export const onLeave = (fn) => { leaving.push(fn); };
export function nextHouse() { house++; for (const fn of leaving) try { fn(); } catch (e) { console.warn('leave', e); } }
