// GOT READY WHILE YOU CHOOSE (a phone). Opening the game took a while twice over: the title, the choosing, and only then, once LET'S GO was pressed, the
// whole of the house: fetched, built, painted and handed to the graphics chip. The headset had it built behind its menus already (main.js, chosen()), and
// now a phone does too, in its own way. The house you were in last time is begun as soon as the title's up, a few thousandths of a second at a time so the menu
// keeps moving, and it waits there, finished, for LET'S GO. Who you are and which game can still be anything: neither changes the house (but for Fling, which has
// a garden of its own). It's one house, the same as before and no more memory than before, only sooner.
//   Never played here before? The house that's picked to begin with is begun all the same, once what either house needs has come down (line.js, guess()). It used to wait till you'd said which house, with the phone doing nothing.
//   (A phone that's been told to save data still waits: xm-sure, menu.js)
//   Another house after all? What there is of this one is put away, and the right one's begun there and then (main.js, readyAhead()). It used to be left till LET'S GO, which loaded the page again with the right one, as the menu
//   still does in the middle of a game (a phone's slow to give back the memory of a house that's been played in). Here nobody's been in, it's never more than a bit of one house at a time, and it's a little over what a fresh page takes.
//   Twice, that is: after that, or on a phone that's shut the game by itself in the last day, it's left till LET'S GO and the page is loaded again.
//   And if the page ever closes by itself while it's at this (a phone short of memory), it isn't done again on that phone till the next version.
//
//   ahead(on, allowed)    null if there's none of this to be done (not a phone, or LET'S GO's been pressed: ?go=1). Otherwise:
//     .begin                 (a promise) what to begin with: { me, place, mode }. Or what was settled on, if LET'S GO came first
//     .early                 still choosing
//     .settled               (a promise) LET'S GO: what was settled on
//     .change(pick, fn, ms)  fn() if another house (or garden) than pick's is chosen, and stays chosen a moment (ms() says how long)
//     .over()                the house is up: nothing to watch for any more
import { saving } from '../line.js';
const KEY = 'xm_ahead', get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, put = (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} };
export const sameHouse = (a, b) => a.place === b.place && (a.mode === 'fling') === (b.mode === 'fling');
export async function ahead(on, allowed) {
  if (!on || !window.xmasSel || !window.xmasMenu) return null;
  let went = null; const settled = window.xmasMenu.then(p => (went = allowed(p))); await Promise.resolve(); await Promise.resolve(); if (went) return null;
  const V = String(window.GAME_BUILD || ''), was = get(); if (was === V + ' at it' || was === V + ' never') { put(V + ' never'); return null; }
  // ("at it": written down for as long as it's going on, and rubbed out when it's done or the page is left, or put away for a while. So if it's there next time, the page closed by itself)
  let busy = false; const mark = () => put(busy && !document.hidden ? V + ' at it' : null), gone = () => put(null); addEventListener('pagehide', gone); document.addEventListener('visibilitychange', mark);
  const now = () => allowed({ ...window.xmasSel }), sure = window.xmasSure || !saving() ? Promise.resolve() : new Promise(r => addEventListener('xm-sure', r, { once: true }));
  // (one pair of ears for all of it, and it lets go of each house as it's done with. It used to keep one a house till LET'S GO, and each of those kept hold of its whole house: three changes of mind and there were three of them still in the phone's memory)
  let watch = null, t = 0; const other = (w) => watch === w && !went && !sameHouse(now(), w.pick), hear = () => { const w = watch; clearTimeout(t); if (w && other(w)) t = setTimeout(() => { if (other(w)) { watch = null; w.fn(); } }, w.soon()); }; addEventListener('xm-pick', hear); settled.then(() => { watch = null; clearTimeout(t); removeEventListener('xm-pick', hear); });
  const A = { settled, now, get early() { return !went; }, begin: Promise.race([settled, sure.then(() => new Promise(r => setTimeout(r, 60))).then(now)]).then(p => { busy = true; mark(); return went || p; }),
    change(pick, fn, soon = () => 350) { watch = { pick, fn, soon }; },
    never() { busy = false; put(V + ' never'); removeEventListener('pagehide', gone); document.removeEventListener('visibilitychange', mark); },      // (it asked too much of this phone)
    over() { if (!busy) return; busy = false; put(null); removeEventListener('pagehide', gone); document.removeEventListener('visibilitychange', mark); } };
  return A;
}
