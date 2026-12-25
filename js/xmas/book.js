// THE BOOK OF SURPRISES: what's been found so far of the little hidden things (extras/), so you can go back to one. It's in the menu: on the title screen, when you pause, and in the
// headset (vrbook.js). A page for each you've found: what it does, how to do it again, who found it and when. The ones you haven't are only a question mark: it never says what they are.
//   found(id, who, place) -> { fresh, n, all }    one's been found (extras.js E.found)       fresh: the first time. Tells the page (xm-book)
//   count() -> { n, all }      list() -> [{ id, icon, name, what, how, at }]  every one, at: { t, who, place } once it's been found       openBook()  the page, on a screen
// One more's in here that isn't counted (extra): it's not mentioned anywhere till it's been found.
// Kept on this device (localStorage xm_book). No three.js in here: the title screen has it before anything else is fetched
import { FAMILY } from './family.js';

const KEY = 'xm_book', ROAM = 'Free Roam: ';
const PAGES = [
  ['sugar', '🍬', 'Sugar rush', 'Everything goes faster, and everybody talks in a squeaky voice.', ROAM + 'eat three sweet things in a row.'],
  ['mincepie', '🥧', 'The tiny mince pie', "You shrink to the size of a toy soldier. Have a look under the sofa!", ROAM + 'eat the mince pie with a note by it, on the coffee table.'],
  ['party', '🪩', 'The party button', 'Down comes the mirror ball, and everybody dances.', 'Press the little red button on the wall, in the corner by the Christmas tree.'],
  ['globe', '❄️', 'The snow globe', 'It snows. Indoors!', 'Shake the snow globe in the living room.'],
  ['wardrobe', '🚪', 'Back of the wardrobe', 'A snowy wood, a lamp post, and somebody to talk to.', ROAM + 'walk in between the coats. Sandy Bay: the wardrobe in the red bedroom. Tewkes Road: the corner cupboard in the spare room.'],
  ['telly', '📺', "Nan's telly", "Dozens of channels, and somebody you know's on some of them.", 'Pick up the remote in the living room and change the channel.'],
  ['cheats', '🎮', "Jimmy's cheat codes", 'Big heads, moon gravity, and everybody bouncy.', ROAM + "pick up Jimmy's controller in the living room."],
  ['scanner', '🏷️', "Lisa's scanner", 'Beep somebody, and see what they cost.', 'Pick up the scanner in the kitchen and point it at somebody.'],
  ['wrap', '🎁', 'Wrap somebody up', "They're a present, bow and all, till they burst out of it.", ROAM + 'take the wrapping paper by the Christmas tree round and round somebody.'],
  ['shiny', '🧽', 'The shiny floor', 'So shiny that everybody slides across it.', ROAM + 'go over the kitchen floor with the mop till it gleams.'],
  ['suitcase', '🧳', "Charli's suitcase", "Open it, and everybody's on the beach.", ROAM + 'lift the lid. Sandy Bay: at the end of the hall. Tewkes Road: in the spare room.'],
  ['selfie', '📸', 'The phone', "It takes real pictures, and keeps them till the page is refreshed.", ROAM + 'pick up the phone on the little pink stand in the living room.'],
  ['glue', '🧴', 'The little tube of glue', 'Whatever you touch sticks to your hand. Mugs, mince pies, Jimmy...', ROAM + "it's in a drawer. Sandy Bay: the top one by the bed in the yellow bedroom. Tewkes Road: the top one under the telly. Pick it up!"],
  ['scooter', '🛵', 'The souped-up scooter', 'Faster than any car in the park.', "Sandy Bay, Free Roam: ride one of the scooters with flames down the side, near Nan's or outside the clubhouse."],
  ['plug', '🛁', 'The great big plug', 'Out goes all the water, and somebody pops up to say hello.', 'Sandy Bay: pull the plug at the bottom of the swimming pool.'],
  ['headset', '🥽', "Tommy's headset", "It's Christmas Day in there as well. And in there, on the same chair...", ROAM + "put on the headset with the tape on it. Sandy Bay: the chair by the living room door. Tewkes Road: the wicker chair by the tree."],
  ['comics', '📚', "Jimmy's comics", 'Captain Leftovers, the Night Bin Man and the rest. Mind the corners!', ROAM + 'pick one up and turn the page. There are four, lying about the house.'],
  ['stars', '⭐', 'Max and Archie', 'Two bright stars, still keeping an eye on everybody.', 'Go outside and look up at the sky for a little while. Some days they come out.'],
  ['dream', '💭', 'The weird dream', "Nobody else remembers a thing about it.", "Sandy Bay, Free Roam: drive off in a car that isn't the family's.", true],
].map(([id, icon, name, what, how, extra]) => ({ id, icon, name, what, how, extra: !!extra }));
const ALL = PAGES.filter(p => !p.extra).length;

let rec = null;      // (kept here as well: where nothing can be saved, it still works till the page is closed)
const read = () => { if (rec) return rec; try { const r = JSON.parse(localStorage.getItem(KEY) || '{}'); rec = r && typeof r === 'object' && !Array.isArray(r) ? r : {}; for (const k of Object.keys(rec)) if (!PAGES.some(p => p.id === k)) delete rec[k]; } catch (e) { rec = {}; } return rec; };      // (one that's been taken out of the game since goes out of the book too: it only ever counts what's there to find)
const got = (id) => { const r = read()[id]; return r && typeof r === 'object' ? r : null; };
export const list = () => PAGES.filter(p => !p.extra || got(p.id)).map(p => ({ ...p, at: got(p.id) }));
export const count = () => ({ n: PAGES.filter(p => !p.extra && got(p.id)).length, all: ALL });
export function found(id, who, place) {
  const P = PAGES.find(p => p.id === id); if (!P || got(id)) return { fresh: false, ...count() };
  read()[id] = { t: Date.now(), who: String(who || ''), place: String(place || '') }; try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
  try { dispatchEvent(new Event('xm-book')); } catch (e) {} return { fresh: true, extra: P.extra, ...count() }; }
export const said = (c = count()) => `${c.n} of ${c.all} found`;
const nameOf = (id) => (id === 'joan' ? 'Nan' : (FAMILY[id] || {}).name || '');
export function by(at) { const w = nameOf(at.who), h = { sandybay: ' at Sandy Bay', tewkes: ' at Tewkes Road' }[at.place] || ''; let d = ''; try { d = new Date(at.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).replace(' ', '\u00a0'); if (/invalid/i.test(d)) d = ''; } catch (e) {} return `Found${w ? ' by ' + w : ''}${h}${d ? ', ' + d : ''}`; }
export const WHERE = 'Most are in Free Roam, and some are only at one of the houses.';

// ---------------- the page (a phone or a computer) ----------------
// (the same cream card, gold edge and lettering as the pop-up that said you'd found it: extras/popup.js)
const CSS = `#book{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:calc(env(safe-area-inset-top) + 12px) calc(env(safe-area-inset-right) + 12px) calc(env(safe-area-inset-bottom) + 12px) calc(env(safe-area-inset-left) + 12px);background:radial-gradient(120% 80% at 50% 40%,rgba(16,28,64,.62),rgba(4,8,20,.88));pointer-events:auto;animation:bkf .2s ease-out}#book[hidden]{display:none}
@keyframes bkf{from{opacity:0}}@keyframes bkp{from{transform:translate3d(0,26px,0) scale(.95);opacity:0}}
#book .bk{position:relative;display:flex;flex-direction:column;width:min(860px,100%);max-height:100%;box-sizing:border-box;padding:20px 10px 14px;border-radius:24px;color:#3b1a16;text-align:center;background:radial-gradient(120% 90% at 12% 0%,#fffdf6,#fbf1de 55%,#f2dfc0);box-shadow:inset 0 0 0 5px #fbf1de,inset 0 0 0 6.5px #c9973a,0 26px 70px rgba(0,0,0,.55);animation:bkp .34s cubic-bezier(.2,1.3,.4,1)}
#book h2{margin:0 48px;font:700 clamp(32px,8.6vw,46px)/1.02 "Mountains of Christmas",Georgia,serif;color:#a8182a;text-wrap:balance}#book .n{margin:6px 0 12px;font:600 17px/1.2 Fredoka,var(--fh);color:#1f5a3c}
#book .x{position:absolute;top:12px;right:12px;width:46px;height:46px;border-radius:50%;border:0;background:#a8182a;color:#fff6e2;font:600 18px Fredoka,var(--fh);box-shadow:0 2px 8px rgba(90,20,10,.4)}
#book .in{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:2px 10px 6px}
#book .l{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:10px}#book .c{display:flex;align-items:center;gap:13px;padding:11px 13px 11px 11px;border-radius:18px;text-align:left;background:rgba(255,255,255,.62);box-shadow:inset 0 0 0 1.5px rgba(201,151,58,.55)}
#book .r{flex:none;width:74px;height:74px;border-radius:50%;display:grid;place-items:center;font-size:40px;line-height:1;background:radial-gradient(circle,#fff3cf,#f0b95c 42%,#b3263a 80%,#7d1226);box-shadow:0 0 0 3px #ffd76e,0 3px 9px rgba(60,20,10,.4)}
#book .c b{display:block;font:700 25px/1.05 "Mountains of Christmas",Georgia,serif;color:#a8182a}#book .c p{margin:3px 0 0;font:500 15px/1.28 Fredoka,var(--fh);color:#3b1a16}#book .c p.h{color:#1f5a3c}#book .c i{display:block;margin-top:4px;font:500 13px/1.2 Fredoka,var(--fh);color:#7a5a4a}
#book h3{margin:18px 0 9px;font:700 25px/1 "Mountains of Christmas",Georgia,serif;color:#a8182a}#book .q{display:flex;flex-wrap:wrap;justify-content:center;gap:9px}#book .q i{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font:600 25px Fredoka,var(--fh);color:#a58a66;background:rgba(120,80,40,.1);box-shadow:inset 0 0 0 2px rgba(150,110,60,.38)}
#book .w{margin:12px auto 4px;max-width:440px;font:500 15px/1.35 Fredoka,var(--fh);color:#5a3a2c;text-wrap:balance}#book .none{margin:8px auto 2px;max-width:440px;font:500 17px/1.4 Fredoka,var(--fh);color:#3b1a16;text-wrap:balance}
#book .done{flex:none;margin:10px 10px 0;min-height:54px;border:0;border-radius:16px;background:#1f6a4a;color:#fff6e2;font:600 19px Fredoka,var(--fh);box-shadow:inset 0 0 0 2px rgba(255,216,106,.55),0 4px 12px rgba(20,60,40,.35)}#book .done:active,#book .x:active{transform:scale(.97)}
@media (max-height:540px){#book .bk{padding:12px 10px 10px}#book h2{font-size:30px}#book .n{margin:2px 0 8px;font-size:15px}#book .done{display:none}#book .x{top:9px;right:10px}}
@media (prefers-reduced-motion:reduce){#book,#book .bk{animation:none}}`;
const letters = () => { for (const [n, f, w] of [['Mountains of Christmas', 'mountains', '700'], ['Fredoka', 'fredoka500', '500'], ['Fredoka', 'fredoka600', '600']]) try { if ([...document.fonts].some(q => q.family.replace(/["']/g, '') === n && q.weight === w)) continue; const F = new FontFace(n, `url(./assets/fonts/${f}.woff2)`, { weight: w }); document.fonts.add(F); F.load().catch(() => {}); } catch (e) {} };
let box = null, back = null;
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function draw() {
  const L = list(), F = L.filter(p => p.at).sort((a, b) => (b.at.t || 0) - (a.at.t || 0)), U = L.length - F.length, C = count();
  box.querySelector('.n').textContent = said(C); const over = F.some(p => p.extra);
  box.querySelector('.in').innerHTML = (F.length ? `<div class="l">${F.map(p => `<div class="c"><div class="r" aria-hidden="true">${p.icon}</div><div><b>${esc(p.name)}</b><p>${esc(p.what)}</p><p class="h">${esc(p.how)}</p><i>${esc(by(p.at))}</i></div></div>`).join('')}</div>` : `<p class="none">Nothing in here yet. There are ${C.all} surprises hidden about the place: when you find one, it goes in the book, so you can always go back to it.</p>`)
    + (U ? `<h3>Still to find</h3><div class="q" aria-label="${U} still to find">${'<i>?</i>'.repeat(U)}</div><p class="w">${WHERE}</p>` : `<p class="w">That's every one of them.${over ? '' : ' Well done!'}</p>`); box.querySelector('.in').scrollTop = 0; }
export function openBook() {
  if (!box) { letters(); const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); box = document.createElement('div'); box.id = 'book'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Book of surprises');
    box.innerHTML = '<div class="bk"><h2>Book of surprises</h2><div class="n"></div><button type="button" class="x" aria-label="Close">✕</button><div class="in"></div><button type="button" class="done">Close the book</button></div>'; document.body.appendChild(box);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.x,.done')) closeBook(); });
    // (keys and wheels stay in the book: behind it there may be a game that's only paused)
    addEventListener('keydown', (e) => { if (box.hidden) return; if (e.key === 'Escape') { closeBook(); e.preventDefault(); } if (e.key !== 'Tab') e.stopImmediatePropagation(); }, true); }
  draw(); back = document.activeElement; box.hidden = false; try { box.querySelector('.x').focus({ preventScroll: true }); } catch (e) {} }
export function closeBook() { if (!box || box.hidden) return; box.hidden = true; try { back && back.focus && back.focus({ preventScroll: true }); } catch (e) {} back = null; }
