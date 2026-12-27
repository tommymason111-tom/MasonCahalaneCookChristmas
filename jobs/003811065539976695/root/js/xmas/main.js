// CHRISTMAS DAY AT NAN'S: the game.
// The menu (menu.js) picks who you are, which house and what to play; this builds the house, brings the family in,
// and runs the loop. The engine underneath (ragdolls, gait, physics, hands, food, level kit) is Ronnie Simulator's.
import '../quiet.js';       // (before anything: no rubbish made measuring how far things are)
import '../hemquick.js';       // (the hems' springs, in quick little pieces)
import '../bodyquick.js';
import './ledger.js';      // (first: it lists whatever goes on the graphics chip, so a house can be cleared away completely)
import '../picaside.js';      // (an iPhone: pictures opened off to one side)
import '../cheapcopy.js';      // (and this: every shape copied after it is copied the quick way)
import * as THREE from 'three';
import { Bar } from './bar.js';
import { TUNING } from '../config.js';
import { ItemManager, foodSize, outline } from '../foods.js'; import '../foodview.js'; import { handsAre, landed, handsFull } from '../handsfull.js';
import { Character } from '../character.js';
import { Crumbs, Words, Tint } from '../fx.js';
import { readyAside, asideTick } from '../paintaside.js';
import { Player, xrThings, makeHands, handsHere } from '../player.js';
import { initAudio, sfx, setListener, setAmbience, setMuted, audioCtx, sleepAudio } from '../audio.js';
import { createPhysics, forget } from '../physics.js';
import { setupTouch } from '../touch.js';
import { fetchModel, forgetModels, FLOOR, Ragdoll } from '../ragdoll.js';
import { passBy, rest } from '../still.js'; import { roundBehind } from './outofeye.js';
import { SQUAD, SquadMember } from '../squad.js';
import { Gait } from '../gait.js';
import { mergeMaterialGroups, atlasSigns, settleMaterials, sortByShader } from '../perf.js';
import { bothEyesAtOnce } from '../stereo.js'; import { inTurns } from '../turns.js';
import { Far } from '../farcopy.js';
import { Walls } from '../occlude.js';
import * as quality from '../quality.js';
import { buildSandyBay } from '../levels/sandybay.js';
import { startPark, parkAhead } from '../levels/park.js';
import { buildTewkesRoad } from '../levels/tewkes.js';
import { FAMILY, FAMILY_IDS, TEAMS, HIT_BY } from './family.js';
import { addChristmasFood, XMAS_SPREAD, SWEETS } from './xfood.js';
import { Fling, Carry } from './games.js';
import { shapesAhead } from './favprops.js'; import { flamesAhead } from '../levels/fittings.js';
import { Hangry, cleanSpawns, rescueFood, boxNext, guardSpawns, fitsSpot, stand } from './feednan.js';      // (Nan's Hangry, and the food-spot checks every game uses)
import { Hud } from './hud.js';
import { Carols } from './carols.js'; import { MusicFollow } from './music_follow.js';
import { Teddy } from './teddy.js';
import { sharpenTeddy, forgetTeddy } from './teddybody.js';
import { snapsAhead } from './gestures.js'; import { Life } from './life.js';      // (the family getting on with their own day, and their everyday habits)
import { Under } from './under.js'; import { Ice } from './ice.js'; import * as roundroom from '../roundroom.js'; import { dressPanes } from '../panes.js'; import { Loose } from './loose.js';      // (the little things you can pick up: mugs, frames, cushions... room.loose)
import { FoodFight } from './foodfight.js';      // (throw a few too many bits of food and three or four of them throw it back)
import { sweep } from '../sweep.js';
import { updateWind } from '../wind.js';
import { Tipsy } from './tipsy.js';      // (a few beers. Before anything's drawn: it puts one number in the shaders)
import { Look, richMaterials } from '../look.js';      // (HIGH / ULTRA: soft shading in the corners, the glow on the lights, the grade; richer materials)
import { roomEnvTex } from '../levels/sandybay_tex.js';
import { grassTufts } from '../levels/outdoor.js';      // (the breeze in the bushes, hedges and trees: all in the shader)
import { SeeIn } from '../levels/seein.js';      // (the neighbours' parked cars: windows you can see through, when you're near)
import { Driving, carsAhead } from './drive.js';      // (the family's cars, and driving them)
import { Tubs } from './choctub.js';      // (the tubs of chocolates that open)
import { initDetails, asBuilt } from './details.js';      // (the little details: steam, the tree's lights, the clocks, the cat, the post... details.js)
import { hitWord, showHit } from './hitwords.js';      // (BOP! THWACK! WALLOP!: a different word each time)
import { SMALL_DEVICE, letGo } from '../letgo.js'; import { watchPics, letPicsGo } from '../picsgo.js'; import { watchShapes, letShapesGo } from '../shapesgo.js';
import * as surfaces from '../surfaces.js';      // (the floors and walls, close up)
import { Evening } from '../evening.js'; import * as day from '../daylight.js';      // (the time of day goes round while you play)
import * as lit from '../lightvol.js';      // (the light in a house as it really falls: worked out beforehand)
import * as things from '../things.js';      // (the things you pick up, modelled from Tommy's photos)
import { dressFood, dressHouse } from './remade.js';
import { standAll } from '../levels/stand.js'; const TAPPED = /^(sb-(tap|basin|bath|shower)|basin-top|tk-(sink|bath|basin)|tl-shower-kit|out-tap|op-hose)$/;      // (the taps: which corners of the room are theirs is noted, for turning their handles. taps.js)
const MOVERS = new Set(['sb-loo', 'tk-loo', 'sc-looroll', 'tl-loo-roll', 'sc-towelring', 'tl-towel-pink', 'tl-shaving-mirror', 'sc-standmirror', 'sb-pedalbin', 'tk-bin', 'steamer', 'washing-machine', 'tumble-dryer', 'sewing-machine', 'gd-chair', 'sc-curtain', 'tl-curtain-check', 'tl-pendant', 'tl-front-set', 'op-letterbox', 'op-doorbell', 'wheelie-bin']);      // (and what else has a part that moves: moving_parts.js says what, and how)
import * as famtex from '../famtex.js';      // (phones and headsets: the family's pictures ready-made for the graphics chip)
import * as blackbox from './blackbox.js';      // (where it had got to, if it ever closes by itself)
import { inStrips, picInStrips, packedInStrips, numbersInStrips, bigPic } from '../sharper.js';
import { sunView } from '../sunview.js'; import { countOn, setCap, full, sent as handed, nextPicture, onShader, piece } from '../chipload.js';
import { earlyFor, shaders as oneByOne } from '../early.js';
import { inHand } from '../spare.js'; import { shapeSoon } from './moves.js';
import { step, slowly, still, whenStill, another, feed, picture as itsTurn, newPicture, myTurn, setPace, whilePlaying, callOff, orOff, later, nextHouse } from '../pace.js';      // (a house built a little at a time, timers that belong to one house)
import { begin as lifeHall, here as lifeIn, forget as forgetLife } from './vrhall_life.js';
import { sweep as clearChip, dropShaders, partsOf, onChip, lost as forgetChip } from './ledger.js';
import { Comfort } from './vrcomfort.js';
import { floorTop } from './floortop.js'; import { nearDoor } from './doornear.js';      // (the floor as it's drawn: its planks, carpet and rugs)
import { press as pressHigh } from './stretch.js';      // (what's up high, for your hand)
import { Solid } from './solid.js';      // (is there anything in the way of your hand?)
import { Reach } from './reach.js';      // (the headset: what each hand's pointing at or touching, lit up; doors by their handles)
import { tick as chalk } from './board.js';      // (the chalkboards: a line of writing a picture)
import { HouseUi } from './vrhouse.js';      // (the headset's cards inside a house: paused, the board at the end, over Nan's head, on your wrist)
import { Waiting, standAt } from './vrwait.js';      // (the headset: Nan's hallway round you while a house is got ready)
import { Clout } from './clout.js';      // (your hands in the headset: what's a smack and what isn't)
import { practise } from './practise.js';      // (a pile-up of people nobody sees, so the first one you make isn't slow)
import { ahead, sameHouse } from './ahead.js';      // (a phone: the house got ready while you choose)
import { shadersAhead } from '../shaderahead.js'; import PHONELIST from '../shaderlist_phone.js'; import * as chipLoad from '../chipload.js'; import * as line from '../line.js';      // (what's fetched first, and what waits)
import * as piccache from '../piccache.js';      // (FASTER LOADING: the slow-to-paint pictures (floors, the family photos) kept on the device)

addChristmasFood();
// the family join the squad list, so they're built exactly like Ronnie Simulator's characters
for (const id of FAMILY_IDS) { const f = FAMILY[id]; SQUAD[id] = { ...f, look: { skin: 0xf1c3a5, top: 0xaa2222, bottom: 0x222233, prop: f.prop }, body: { h: f.h }, title: '', fail: '' }; }

// FASTER START: everyone's model starts downloading (and unpacking) while you're still on the menu, not after LET'S GO
// (yours too: you're in the photos on the walls). fetchModel keeps each one, so nothing's fetched twice
const XM_PRACTISED = window.__practised = {};
const PREFETCH = setTimeout(() => { for (const id of FAMILY_IDS) fetchModel(FAMILY[id].model).catch(() => {}); }, 250);      // (once the title's drawn)
if (!/nopractise/.test(location.search)) setTimeout(() => { XM_PRACTISED.p = practise(); }, 1500);
// BUILT WHILE YOU CHOOSE (a headset): the house you'll most likely want (what's picked so far, starting with last time's) is
// got ready behind the menu, a few thousandths of a second at a time, so it's there, or nearly, when you press LET'S GO. Pick
// something else and it's called off and the right one's begun (chosen(), at the foot of this file). A phone does it too, in a way of its own
// (ahead.js). Computers wait for LET'S GO as they always have
const AHEAD = /OculusBrowser|Quest/i.test(navigator.userAgent) && !!window.xmasSel; if (AHEAD) inHand(true);      // (what's opened while you choose is kept in hand till you're in: spare.js)
// (a phone or a computer: the house you'll most likely want, or the one you've just picked, put on the device while you choose. Nothing's unpacked or held
// in the page till LET'S GO, so it's no more memory than before)
const allowed = (p) => (p.me === 'joan' && p.mode === 'hangry' ? (p.test ? { ...p, me: 'tommy' } : { ...p, mode: 'roam' }) : p);      // (Nan can't feed herself. Well, she can. That's the problem. In the test room she's one of the people you're testing: you're Tommy)
const PH = await ahead(!AHEAD && quality.PHONE, allowed); let begun = null;      // (begun: the house it's got ready, which fetches its own things)
const soon = () => { if (!document.getElementById('menu').hidden && !(PH && begun) && !(begun && begun.place === window.xmasSel.place)) line.keepSoon(piccache.doorFiles(window.xmasSel.place, quality.PHONE).filter(u => !quality.PHONE || window.xmasSel.place === 'sandybay' || !/ready\/hall/.test(u))).catch(() => {}); };
if (PH && !window.xmasSure) { things.start(); surfaces.start(); { const p = window.xmasSel.place, both = new Set(piccache.doorFiles(p === 'tewkes' ? 'sandybay' : 'tewkes', true)); line.guess(piccache.doorFiles(p, true).filter(u => !both.has(u))); } addEventListener('xm-sure', () => line.guess(null), { once: true }); PH.settled.then(() => line.guess(null)); }      // (never played here: what every house needs, first)
if (!AHEAD && window.xmasSel) { setTimeout(soon, 600); addEventListener('xm-pick', soon); }
const PICK = await (AHEAD ? Promise.race([window.xmasMenu, new Promise(r => setTimeout(() => r({ ...window.xmasSel }), 60))]) : PH ? PH.begin : window.xmasMenu);      // { me, place, mode }
clearTimeout(PREFETCH); if (PH && PH.early) begun = PICK; const pressed = () => { removeEventListener('xm-pick', soon); line.hurry(true); }; if (!AHEAD) { if (begun) PH.settled.then(pressed); else pressed(); }      // (they've pressed LET'S GO: the full-size pictures wait till everybody's in)
blackbox.begin([PICK.me, PICK.place, PICK.mode].join(' '));
// LOADING TIMES: each step's start is marked (performance.mark 'xm:<step>'), so XM.loadTimes() says where the time went
const PM = (n) => { try { performance.mark('xm:' + n); } catch (e) {} blackbox.step(n); };
window.__xmLoadTimes = () => { const m = performance.getEntriesByType('mark').filter(e => e.name.startsWith('xm:')); return m.map((e, i) => [e.name.slice(3), Math.round(e.startTime), Math.round((m[i + 1] ? m[i + 1].startTime : e.startTime) - e.startTime)]); };
PM('menu-done');
// (the pictures kept from last time (piccache.js) are read and unpacked while the models come in: the other house's left be)
const otherHouse = (place) => (place === 'tewkes' ? 'js/levels/sandybay_tex.js' : 'js/levels/tewkes_tex.js');
const PHOTOS = quality.PHONE ? 'phone' : quality.quality.buildTier;      // (which of the ready-made family photos: as in portraits.js)
const PICS = piccache.preload({ skip: [otherHouse(PICK.place)], tier: PHOTOS, hall: PICK.place === 'sandybay' }); if (SMALL_DEVICE && !quality.PHONE) lifeHall(); things.start(PICK.place); surfaces.start(PICK.place); lit.start(PICK.place);
// (everything else it takes to be stood in the house with everybody there, asked for now: line.js puts it in order. So it comes down while you're choosing,
// not a bit at a time as each piece of building gets to it)
const comeIn = (p) => FAMILY_IDS.filter(id => id !== p.me).sort((a, b) => inOrder(a, p.mode) - inOrder(b, p.mode)), inOrder = (id, mode) => (mode === 'hangry' && id === 'joan' ? -10 : 0) + (id === 'lisa' ? -5 : 0) + (id === 'joan' ? -4 : 0);      // (who comes in first)
const doorOf = (place) => piccache.doorFiles(place, quality.PHONE), itsThis = (place) => line.instead(doorOf(place), doorOf(place === 'tewkes' ? 'sandybay' : 'tewkes'));      // (and nothing more of the other one's)
const askAhead = (p) => { try { itsThis(p.place); line.order(comeIn(p)); if (p.place === 'sandybay') startPark(); piccache.fetchReady(comeIn(p), p.place + (p.mode === 'fling' ? '-fling' : ''), quality.PHONE).catch(() => {}); } catch (e) { console.warn('ahead', e); } };
askAhead(PICK); if (AHEAD && !quality.PHONE) line.keepNext(piccache.doorFiles(PICK.place === 'tewkes' ? 'sandybay' : 'tewkes', false)).catch(() => {});
// (they're in, with everybody there: now the full-size pictures, then what this visit fetched kept for the next one, then what the other house needs at its
//  door, put away on the device in case. Not on a phone: it may be out and about)
const allDown = () => { inHand(false); lit.putBack(); if (AHEADS) { const s = AHEADS.said(); blackbox.step(`shaders there ${s.there} of ${s.asked}`); setTimeout(() => AHEADS.keep(), 45000); } line.hurry(false); line.keepAll().catch(() => {}); if (!quality.PHONE) line.keepAhead(piccache.doorFiles(APP.pick.place === 'tewkes' ? 'sandybay' : 'tewkes', false)); };
const lp = (p) => window.__lp && window.__lp(p);
const breathe = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))));      // (let the loading screen draw before the next long step)
window.__ls && window.__ls('family');
const MODEL_URLS = FAMILY_IDS.filter(id => id !== PICK.me).map(id => FAMILY[id].model);
let modelsIn = 0;
const MODEL_LOAD = Promise.allSettled(MODEL_URLS.map(u => fetchModel(u).finally(() => lp(4 + 46 * (++modelsIn / MODEL_URLS.length)))));      // (4 -> 50%: each person's model downloaded)
// (GET IN SOONER: the house doesn't wait for the family's downloads: they carry on, and everyone arrives once you're in)
PM('models-in');
window.__ls && window.__ls('house');
await breathe();

// ---------------- the page: one renderer, one loop, one headset session ----------------
// (a house is made by buildWorld() below, and can be cleared away and another made without the page loading again: switchTo())
const APP_API = { switchTo: (p) => switchTo(p), get busy() { return APP.busy; }, get waiting() { return waiting(); }, get hall() { return APP.wait; }, get pick() { return APP.pick; }, times: () => APP.times, pause: (on) => APP.world && APP.world.setPaused(on), onChip, setPiece: (f) => hallNow().setPiece(f), readout: (on) => readout(on), takeMeBack: () => APP.world && APP.world.takeMeBack(), again: () => APP.world && !APP.busy && APP.world.replay(), get comfort() { return APP.comfort; }, get ui() { return APP.ui; }, renderer: () => renderer, get world() { return APP.world; }, menu: (screen) => vrChoose(screen) };
const APP = { pick: allowed(PICK), world: null, busy: false, session: null, wait: null, touch: null, cb: {}, away: false, lost: false, times: [], cover: true };      // (cover: a screen's menu or loading screen is up, so nobody can see the house yet)
const renderer = new THREE.WebGLRenderer({ antialias: quality.antialias(), powerPreference: 'high-performance' });
// (so many ms, or till that house isn't wanted any more: whichever comes first)
const orOver = (W, ms) => new Promise(r => { const t0 = performance.now(), end = setInterval(() => { if (!W.dead && performance.now() - t0 < ms) return; clearInterval(end); r(); }, 50); });
// (a headset, building a house: something it needs from the internet. Waited for as long as anything's still coming down; eight seconds of nothing at all, or a minute altogether, or it's not wanted any more, and it's on without it)
const by = (what, W, p) => { if (!/OculusBrowser|Quest/i.test(navigator.userAgent)) return orOff(p); let end, t = 0, still = 0, was = line.came(); p = Promise.resolve(p).catch(e => { if (!W.dead) throw e; });
  return Promise.race([p, new Promise(r => { end = setInterval(() => { if (W.dead) { r(); return; } if (document.hidden) return; t += 200; still += 200; if (line.came() !== was) { was = line.came(); still = 0; } if (t < 60000 && still < 8000) return; console.warn('gave up waiting for ' + what); r(); }, 200); })]).finally(() => clearInterval(end)); };
// (three's own compileAsync never answers if something it's waiting on is cleared away meanwhile, or the graphics are lost: whoever was arriving, or the
// hallway, would wait for ever. This one leaves those out, and never waits longer than 20 seconds)
renderer.compileAsync = (what, cam, into = null) => { const ms = renderer.compile(what, cam, into), P = renderer.properties, t0 = performance.now(); return new Promise(done => {
  const look = () => { for (const m of ms) { const p = P.has(m) ? P.get(m).currentProgram : null; if (!p || p.isReady()) ms.delete(m); } if (!ms.size || performance.now() - t0 > 20000) done(what); else setTimeout(look, 10); };
  if (renderer.extensions.get('KHR_parallel_shader_compile')) look(); else setTimeout(look, 10); }); };
renderer.setPixelRatio(quality.pixelRatio());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05; lit.install(renderer);
// (which kind of soft edge shadows have goes into every shader there is, the hallway's as well. It used to be settled when a house was begun, after the hallway's
// had been made: all eighteen of them were made again in your first moments in the headset. So it's said now, before anything's made)
renderer.shadowMap.type = quality.softShadows() ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.xr.setFoveation(1); sortByShader(renderer);
// (asking the chip whether each shader has a mistake in it makes everything wait for the answer: only in developer mode, where someone would read it)
try { renderer.debug.checkShaderErrors = sessionStorage.getItem('xm_dev') === '1'; } catch (e) { renderer.debug.checkShaderErrors = false; }
inTurns(renderer); const stereo = bothEyesAtOnce(renderer); if (SMALL_DEVICE) countOn(renderer.getContext()); watchPics(renderer); watchShapes(renderer);
// (the headset: the house's shaders, started from here on, long before the house wants them: shaderahead.js)
const pickNow = () => (APP.busy || APP.world ? APP.pick : window.xmasSel || APP.pick);      // (a phone has its own list, made behind the title page and the loading screen)
const AHEADS = /OculusBrowser|Quest/i.test(navigator.userAgent) && !/[?&]noahead=1/.test(location.search) ? shadersAhead(renderer, { place: () => (APP.busy || APP.world ? APP.pick : window.xmasSel || APP.pick).place, how: () => (APP.lost || APP.away ? 'no' : window.XM && XM.allIn && !APP.busy && !waiting() ? 'in' : waiting() ? (renderer.xr.isPresenting && !chipLoad.chipFree() ? 'soon' : !APP.wait.choosing ? 'go' : APP.gotReady ? 'idle' : APP.wait.steady.moving ? 'hall' : 'still') : renderer.xr.isPresenting ? 'go' : 'title'), also: () => { const p = pickNow(), h = APP.wait; return p.me === 'jimmy' && p.mode === 'roam' && h && !h.steady.moving && h.menus.settled ? [3] : null; } }) : quality.PHONE && !/[?&]noahead=1/.test(location.search) ? shadersAhead(renderer, { place: () => pickNow().place, how: () => (APP.lost || document.hidden ? 'no' : !document.getElementById('ready-screen').hidden ? 'idle' : window.XM && XM.allIn && !APP.busy ? 'in' : document.getElementById('menu').hidden ? 'go' : APP.built ? 'idle' : 'title'), list: PHONELIST, blind: true, mode: () => pickNow().mode, also: () => { const p = pickNow(); return p.me === 'jimmy' && p.mode === 'roam' ? [2, 3] : null; } }) : null; APP_API.shaders = AHEADS;
// (something drawn where nobody sees it, so all it needs is on the chip by the time it's wanted: into a little picture of its own, of the headset's kind, never the headset's)
function asideTarget() { const t = new THREE.WebGLRenderTarget(64, 64); t.texture.colorSpace = THREE.SRGBColorSpace; t.isXRRenderTarget = true; return t; }
const into = (aside, fn) => { const rt = renderer.getRenderTarget(), xr = renderer.xr.enabled; renderer.xr.enabled = false; renderer.setRenderTarget(aside); try { fn(); } finally { renderer.setRenderTarget(rt); renderer.xr.enabled = xr; } };
document.getElementById('app').appendChild(renderer.domElement);
// THE GRAPHICS CHIP CAN BE TAKEN AWAY (a phone that's short of memory, or that's had the game in the background a while):
// the picture goes black for good. On a phone or headset the same game is started again with the same picks (the pictures the
// page let go of can't be sent twice: letgo.js); more than twice in five minutes and it's back to the menu instead
// LEAVING (a replay, the menu, another house: each is the page loaded again): a phone's browser can keep the page you've just
// left in memory, ready for the back button, with the new one loading beside it: two of the game at once. So on the way out
// this one lets its graphics go. Come back to it with the back button and it starts afresh
let leaving = false;
if (SMALL_DEVICE) {
  addEventListener('pagehide', () => { leaving = true; try { renderer.setAnimationLoop(null); renderer.dispose(); renderer.forceContextLoss(); letGo(renderer.domElement); } catch (e) {} });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
}
// THE TEST READOUT (readout.js): only fetched if it's asked for (?stats=1, or developer mode's STATS)
async function readout(on) { if (!on === !APP.meter) return APP.meter; if (!on) { APP.meter.stop(); APP.meter = null; return null; } const m = await import('./readout.js'); return APP.meter || (APP.meter = m.startReadout(renderer, APP_API)); }
if (/[?&]stats=/.test(location.search) || /\/quest\//.test(location.pathname) || (() => { try { return sessionStorage.getItem('xm_stats') === '1'; } catch (e) { return false; } })()) import('./readout.js').then(m => readout(m.wanted())).catch(e => console.warn('readout', e));
window.__app = APP_API;      // (for the tests: the page's own controls, whether there's a house yet or not)
let againNow = () => {};      // (main.js's own way back, if the headset's can't be: chipLost() below)
if (SMALL_DEVICE) { let gone = false; const again = () => { if (!gone || leaving || document.hidden || APP.mending) return; gone = false; let l = []; try { l = JSON.parse(sessionStorage.getItem('xm_lost') || '[]').filter(t => Date.now() - t < 3e5); l.push(Date.now()); sessionStorage.setItem('xm_lost', JSON.stringify(l)); } catch (e) {}
    location.replace(location.pathname + (l.length > 2 || (begun && PH.early) ? '' : `?go=1&me=${encodeURIComponent(APP.pick.me)}&place=${encodeURIComponent(APP.pick.place)}&mode=${encodeURIComponent(APP.pick.mode)}${APP.pick.test ? '&test=1' : ''}`)); };
  againNow = () => { gone = true; again(); };
  renderer.domElement.addEventListener('webglcontextlost', () => { if (leaving) return; blackbox.step('graphics lost'); if (begun && PH.early) PH.never(); if (renderer.xr.isPresenting) { chipLost(); return; } gone = true; if (PHONE) renderer.setAnimationLoop(null); setTimeout(again, 600); });      // (a phone: nothing more's drawn till the page has started afresh. It'd be sending the whole house again, for half a second)
  document.addEventListener('visibilitychange', () => setTimeout(again, 300)); }
const look = new Look(renderer), AO0 = look.opts.ao, carols = new Carols(); try { if (localStorage.getItem('xm_music') === '0') carols.toggle(false); } catch (e) {}

// ---------------- the loop: one, for as long as the page is open ----------------
// Each picture: whoever's waiting for the next one is told (after it's drawn), then the house you're in is moved on and drawn,
// or, in the headset, the hallway while a house is got ready behind it
const frameWaiters = [];
let looping = false, stepAt = 0; const STEPS = [];      // (how long each step took between frames: XM.steps)
const nextFrame = () => { if (stepAt) { STEPS.push(Math.round(performance.now() - stepAt)); if (STEPS.length > 400) STEPS.shift(); }
  return new Promise(r => { let done = false; const go = () => { if (done) return; done = true; stepAt = performance.now(); r(); }; frameWaiters.push(go); if (!looping) requestAnimationFrame(() => { nextPicture(); setTimeout(go, 0); }); setTimeout(go, 150); }); };      // (the next frame drawn: or a moment, if none are)
const chip = renderer.getContext(); let sentMark = null;
// (a rest, and no more sent until the graphics chip's done with the last lot. It works on behind the page's back, and what's handed over faster than it takes it all comes due at once: a stop in the hallway)
const chipRest = async () => { const was = sentMark; sentMark = handed() ? chip.fenceSync(chip.SYNC_GPU_COMMANDS_COMPLETE, 0) : null; if (sentMark) chip.flush(); await nextFrame();
  if (was) { for (let i = 0; i < 20 && chip.clientWaitSync(was, 0, 0) === chip.TIMEOUT_EXPIRED; i++) await nextFrame(); chip.deleteSync(was); } };
// (and how much is enough for one picture. While you're stood in the hallway, next to nothing: one shader, and none till it's done, and as much else as pictures turn out to have room for (steady.js). Behind the title page, a lot more. A phone's or computer's loading screen: no limit)
const HALLWAY = { sh: 1, mb: 2, apart: 1, out: 1 }, TITLE = { sh: 4, mb: 16 }; onShader(() => { if (APP.wait) APP.wait.steady.shader(); });
setCap(() => (!APP.wait || !APP.wait.on || !renderer.xr.isPresenting ? ((AHEAD && !APP.world) || (begun && PH.early) ? TITLE : null) : Object.assign(HALLWAY, { sh: APP.wait.steady.out > 2 ? 2 : 1, mb: APP.wait.steady.mb, apart: APP.wait.steady.apart, out: APP.wait.steady.out, no: APP.wait.steady.none })));
const calm = async () => { do await chipRest(); while (APP.wait && APP.wait.on && renderer.xr.isPresenting && APP.wait.rest()); }, stoodStill = async () => { if (!waiting() || !renderer.xr.isPresenting) return nextFrame(); do await calm(); while (waiting() && renderer.xr.isPresenting && !APP.wait.steady.still); }; if (AHEAD) { let inFor = 0; piccache.quietNow(() => { if (document.hidden || APP.away) return 'all'; if (!renderer.xr.isPresenting) return true; if (APP.busy || waiting() || !(window.XM && XM.allIn)) { inFor = 0; return false; } const t = performance.now(); if (!inFor) inFor = t; return t - inFor > 15000 && APP.gap < 1400 / ((APP.session && APP.session.frameRate) || 72) && !handsFull() && myTurn('keep'); }); }      // (what's kept on the device for next time: not till you've been in fifteen seconds, and not in a picture that's late, nor while you're turning fast, nor with somebody in your hands. Took the headset off? All of it)
  whenStill(() => { if (!waiting() || !renderer.xr.isPresenting) return true; const s = APP.wait.steady, ok = s.still; if (ok) s.took(); return ok; });      // (and the hallway's left alone when it needs it: vrwait.js)
// (with the hallway up there's nothing to keep smooth but the hallway: as much as fits between two pictures of it, not one step a picture)
let drawnAt = -1e9;
// (IN A HEADSET, A JOB ON THE SIDE ONLY HAS WHAT THE PICTURES HAVE TO SPARE. It used to have three thousandths of a second of every one, however full they were: just after you'd come in, with the most going on, that was
//  what tipped one after another of them over. So: how long the house takes, and how far apart they've been coming, are kept an eye on. One that's come late, and it waits till they're coming steadily again, up to six pictures)
let ownMs = 8, gapMs = 14, gapNow = 14, tickAt = 0; const oneMs = () => 1000 / ((APP.session && APP.session.frameRate) || 72), late = () => gapNow > gapMs * 1.45, hurry = () => (window.XM && XM.game && XM.game.hero ? XM.game.hero.hurry : 0), sideMs = () => (hurry() ? (renderer.xr.isPresenting ? Math.max(hurry() > 1 ? 6 : 3, oneMs() * 0.92 - ownMs) : hurry() > 1 ? 10 : 6) : renderer.xr.isPresenting ? Math.min(3, Math.max(0.6, oneMs() * 0.7 - ownMs)) : 3);      // (hurry: a suit's been asked for before it was all got ready, 2 for the first second of it: it has most of what there is. hero/hero.js)
// (AND THE FIRST FIVE SECONDS ARE YOURS. Everything that used to wake up a second or two after you'd come in waits till they're over (calmly), and what was already on the go behind the hallway only has one picture in four)
let inSince = 0; const hushed = () => !!inSince && performance.now() - inSince < 5000;
// (AND NOTHING WHILE YOU'RE TURNING ROUND: that's when a late picture shows, black down the side you're turning to. seventy degrees a second and up, and a sixth of a second after. Not for ever, or somebody who never stops looking about would never have any of it ready: a second and a bit)
let spin = 0; const lookWas = { x: 0, y: 0, z: 0 }, turning = () => spin > 1.2, looked = (dt) => { const f = window.XM && XM.player && XM.player.fwd; if (!f) return; const d = Math.min(1, f.x * lookWas.x + f.y * lookWas.y + f.z * lookWas.z); lookWas.x = f.x; lookWas.y = f.y; lookWas.z = f.z; spin = Math.max(Math.min(4, Math.acos(Math.max(-1, d)) / Math.max(0.004, dt)), spin * Math.exp(-dt * 7)); };
// (but not while he's stood in a suit and whoever's coming for him is still being got ready: then it's one job in every picture, not in every fourth. Still only the one, and none in a late one or a fast turn. hero/hero.js soon)
const awaited = () => !!(window.XM && XM.game && XM.game.hero && XM.game.hero.soon);
const PHONE = quality.PHONE && !/OculusBrowser|Quest/i.test(navigator.userAgent), easy = async () => { await nextFrame(); if (renderer.xr.isPresenting && !hurry()) { for (let i = 0; i < 3 && hushed() && !awaited(); i++) await nextFrame(); const t = performance.now(); for (let i = 0; !hurry() && ((late() && i < 20) || (turning() && performance.now() - t < 1300)); i++) await nextFrame(); } else if (PHONE && !hurry()) for (let i = 0; i < 4 && late(); i++) await nextFrame(); };      // (a phone too: what's got ready on the side waits while the pictures are behind)
const calmly = async (fn, after, dead) => { await sleep(after); while (!dead() && hushed()) { await sleep(Math.max(60, 5000 - (performance.now() - inSince) + after)); } if (!dead()) fn(); };
whilePlaying(() => (looping && !APP.busy && window.XM && XM.allIn && performance.now() - drawnAt < 500 ? easy : null), sideMs, { on: () => renderer.xr.isPresenting && !hurry(), ok: () => !hushed() && !late() && !turning(), asked: () => !!(XM.game.hero && XM.game.hero.wanted()) });      // (and once you're in and playing, whatever's got ready on the side has a little of each picture; if none are being drawn, there's nothing to keep smooth)
// (a phone: what's kept for next time goes in one at a time as well: a few a second while the menu's up; once you're in, not for five seconds, then one every half a second, never in a picture that's late. Each used to go the moment it was ready, and that was mostly just after you'd come in)
if (PHONE) { let last = 0; piccache.quietNow(() => { if (document.hidden) return 'all'; const t = performance.now(); if (inSince && (hushed() || late() || handsFull() || t - last < 450)) return false; last = t; return true; }, 120); }
const waiting = () => !!(APP.wait && APP.wait.on), SLICE = () => (waiting() && renderer.xr.isPresenting ? APP.wait.spare((APP.session && APP.session.frameRate) || 72) : 14), covered = () => waiting() || APP.cover, pause = () => (covered() ? step() : renderer.xr.isPresenting && !APP.busy && window.XM && XM.allIn ? itsTurn() : easy());      // (covered: the hallway, the menu or the loading screen's in front of it all)
Ragdoll.pace = pause;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const wake = () => { const t = performance.now(); APP.gap = t - drawnAt; drawnAt = t; nextPicture(); newPicture(); if (renderer.xr.isPresenting) looked(APP.gap / 1000); if (frameWaiters.length) { const w = frameWaiters.splice(0); setTimeout(() => { for (const f of w) f(); }, 0); } };      // (the bringing-in's steps: one a frame, just after it)
function tick() {
  wake();
  if (waiting() || APP.cover) inSince = 0; else if (!inSince && APP.world && !APP.menu) inSince = performance.now();
  if (waiting()) { carols.update(); APP.wait.frame(); return; }
  if (APP.menu) return;      // (the menu's up over the game: it waits, not moved on or drawn)
  if (APP.mending) return;      // (the graphics have been taken away: nothing in the house can be drawn till it's been made again)
  if (APP.world) { if (APP.ui && renderer.xr.isPresenting) try { APP.ui.update(); } catch (e) { console.error('headset cards', e); } APP.world.frame(); }
}
// (in the headset three.js calls this for the headset's own pictures, and, if it was started once you were already in there, as it is from
// the title, for the page's as well: the hallway and the whole house were moved on and drawn twice for every picture. Only the headset's count)
const loopOn = () => { looping = true; renderer.setAnimationLoop((t, f) => { if (!f && renderer.xr.isPresenting) { if (APP.away) wake(); return; } const m = APP.meter, a = performance.now(); if (tickAt && a - tickAt < 400) { gapNow = a - tickAt; gapMs += (Math.min(gapNow, gapMs * 2) - gapMs) * 0.06; } tickAt = a; if (m) m.begin(); try { tick(); } catch (e) { console.error('frame', e); } if (m) m.end(); ownMs += (performance.now() - a - ownMs) * 0.12; }); };

// ================================================================ A HOUSE, and everything in it
// SEL: who you are, which house, what to play. W: { first } (the first one, built behind the page's loading screen; the others are
// built behind the headset's hallway). Gives back what the page needs to run it, and to clear it away (dispose)
async function buildWorld(SEL, W) { try { return await makeWorld(SEL, W); } catch (e) { if (W.park) await Promise.race([W.park.catch(() => {}), sleep(8000)]); if (W.tidy) await W.tidy(); throw e; } }      // (called off, or gone wrong: as much of it as there is put away. The park's stopped first, if it's still being made)
async function makeWorld(SEL, W) { PM('begun'); APP.gotReady = APP.built = false; W.coming = new Map(); const without = new Promise(r => { W.leave = () => { W.without = true; r(); }; });      // (without: somebody whose files won't come isn't waited for any longer. coming: who's being waited for, and since when)
 
let ME = SEL.me; const first = W.first; W.tidy = dispose; askAhead(SEL);
// (W.early: nobody's pressed LET'S GO yet, so there's no loading screen up to keep moving, only the menu: small slices)
// (hid: it's going on behind the headset's hallway, as every house but the first is, and the first too if they went in from the title)
const hid = () => !first || waiting();
const lp = (p) => { W.p = p; if (W.at) W.at(p / 200); else if (first && !W.early) window.__lp && window.__lp(p); }, breath = () => (hid() || W.early ? step() : breathe());
const scene = new THREE.Scene(); passBy(scene);
scene.background = new THREE.Color(0xb8c8e0);
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 120);

const madeOf = Promise.all([first && !W.again ? PICS : piccache.preload({ skip: [otherHouse(SEL.place)], again: true, tier: PHOTOS, hall: !quality.PHONE || SEL.place === 'sandybay' }), things.load(SEL.place), surfaces.load(SEL.place)]); if (SEL.place === 'sandybay') W.park = parkAhead(scene);      // (what's outside is made while the files for the house itself are coming)
await by('what the house is made of', W, madeOf); PM('files'); await step(); dressFood(); if (SEL.place === 'tewkes') await flamesAhead(step);
lit.start(SEL.place); if (AHEAD && (hid() || W.early)) lit.ahead(step); PM('level');      // (its light's sent to the chip while the rooms are being worked out)
const BUILD = { sandybay: buildSandyBay, tewkes: buildTewkesRoad };
const room = await (BUILD[SEL.place] || buildSandyBay)(scene, SEL);      // (the level knows the mode: Sandy Bay lays out a longer garden for Fling)
room.placeId = SEL.place; try { await dressHouse(room, SEL.place); for (const s of room.stood || []) if (TAPPED.test(s.id) || MOVERS.has(s.id)) s.moves = s.moves || {}; await standAll(room, scene); } catch (e) { console.warn('things', e); }
for (const e of room.loose || []) if (e && e.mesh) e.mesh.traverse(o => { o.userData.live = true; });      // (things you can pick up keep their own pictures: not put in the sign atlas, which would leave them on the wall)
lp(58); await breath();      // (the loading screen gets a frame between the big steps)
PM('atlas'); await atlasSigns(scene, { home: room.indoors, doors: (room.doors || []).map(d => d.group) }); mergeMaterialGroups(scene); await step();
try { room.grass = grassTufts(scene, room); } catch (e) { console.warn('grass', e); }      // (HIGH / ULTRA: tufts of grass blowing about on the real grass) PM('player');
await step();
// (behind a headset's menus: one of each kind of thing at a time, as a big piece can have a dozen shaders in it, and the chip takes them one by one: chipload.js)
function bits(o) { let lit = false; o.traverse(x => { if (x.isLight) lit = true; }); return lit ? o.children.flatMap(bits) : [o]; }      // (anything with a light in it: the pieces it's made of)
function kindsIn(kinds) { return (o) => { const L = []; o.traverse(x => { for (const m of x.material && (x.isMesh || x.isPoints || x.isLine || x.isSprite) ? (Array.isArray(x.material) ? x.material : [x.material]) : []) { const g = x.geometry, k = [m.uuid, x.isInstancedMesh, !!x.instanceColor, x.isSkinnedMesh, x.isBatchedMesh, x.receiveShadow, g && Object.keys(g.attributes).length, g && !!g.morphAttributes.position].join(); if (!kinds.has(k)) { kinds.add(k); L.push(x); break; } } }); return L.map(x => ({ traverse(f) { f(x); }, traverseVisible() {} })); }; }
room.built = await asBuilt(scene);      // (finished, and nobody in it yet: where everything stood)
FLOOR.at = room.floorAt || null;
if (room.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // (HIGH / ULTRA: softer edges, seventeen filtered samples spread over a few texels of the sun's shadow map)
  if (quality.softShadows() && room.sun && room.sun.shadow) { renderer.shadowMap.type = THREE.PCFShadowMap; room.sun.shadow.radius = 2.4; } }
let eve = null; try { eve = room.evening = new Evening({ scene, room, camera, renderer, slow: true, elsewhere: () => !!(game.extras && game.extras.away && game.extras.away.on) }); } catch (e) { console.warn('the evening', e); }
if (eve) try { await slowly(eve.more); } catch (e) { console.warn('the evening', e); eve = room.evening = null; }
quality.attach({ renderer, scene, camera, room }); sunView(renderer, () => !!APP.world && !W.dead);
// (what a shader calls its things: the first draw asks, and waits for the answer. Asked here once it's built, a couple of thousandths of a second's worth at a time. True: there's more to ask, or one not built yet)
const asked = new WeakSet(), names = () => { let left = false; const t0 = performance.now(); for (const p of renderer.info.programs) if (p.program && !asked.has(p)) { if (!p.isReady()) { left = true; continue; } if (performance.now() - t0 > 2) return true; asked.add(p); p.getUniforms(); p.getAttributes(); } return left; };
// (something stood off to the side has its shaders built: all listed at once and left to it; or, with the hallway up, one, and the next once that's done and there's room for it: steady.js)
async function shadersFor(top) {
  if (!waiting() || !renderer.xr.isPresenting) return renderer.compileAsync(top, camera, scene);
  for (const o of top.children.slice().flatMap(kindsIn(new Set()))) { if (W.dead) return; renderer.compile(o, camera, scene); if (full()) await another(); else await step(); }
  for (let i = 0; i < 400 && names(); i++) await feed();
}
// (THE CHIP STARTS NOW, on a headset's first house: the walls and what's stood in the rooms have the shaders they'll keep, so they're built while the food, the family's things and
// the rest are still being made. It used to sit there with nothing to do till the whole house was finished, and then have all hundred and fifty of them to get through. After the shadows are switched on, just above: that's in every one)
let warming = false; const AHEADSH = !AHEAD || !W.settled ? null : (async () => { const each = kindsIn(new Set()); try { while (!warming && !W.dead) { for (const o of bits(scene).flatMap(each)) { if (warming || W.dead) return; renderer.compile(o, camera, scene); if (full()) await another(); else await step(); if (names()) await feed(); } await another(); await sleep(30); } } catch (e) { if (!W.dead) console.warn('ahead: shaders', e); } })();
room.camera = camera;
room.start = room.start || { x: 0, z: 0, yaw: 0 };

// ---------------- you ----------------
const player = new Player(renderer, scene, camera);
player.rig.position.set(room.start.x, 0, room.start.z);
player.rig.rotation.y = room.start.yaw;
// your eyes at your own height (on a screen: the headset sets its own): the character's height less ~11 cm (Tommy 1.68 -> 1.57,
// Jimmy 1.88 -> 1.77), standing on the floor where you start (a raised floor counts)
const eyes = () => ((FAMILY[ME] && ((FAMILY[ME].modelBody && FAMILY[ME].modelBody.h) || FAMILY[ME].h)) || 1.68) - 0.11;
player.eyeH = eyes(); player.head.set(room.start.x, (room.floorAt ? room.floorAt(room.start.x, room.start.z) || 0 : 0) + player.eyeH, room.start.z);
player.comfort = comfortNow();      // (the headset: how you walk, sat down or stood up, nothing swinging your view: vrcomfort.js)
try { player.headBob = localStorage.getItem('xm_headbob') !== '0'; } catch (e) {}      // (HEAD BOB, in the pause menu: on unless turned off)
{ const f0 = room.floorAt ? room.floorAt(room.start.x, room.start.z) || 0 : 0; player.rig.position.y = f0; player.floorY = f0; }
const items = new ItemManager(scene, room); items.halos.visible = false; items.updateHalos = () => {};      // (NO GLOW ROUND THE FOOD, in any game: the owner's rule. Only the one thing you're after is lit: what Nan wants, feednan.js Glow)
{ const before = scene.onBeforeRender; scene.onBeforeRender = function (r, sc, cam, ...a) { if (before) before.call(this, r, sc, cam, ...a); try { items.syncDraw(cam); } catch (e) {} }; }
player.items = items;
await step(); const physics = createPhysics(room, true); await slowly(physics.fill);
player.setPhysics(physics);
player.room = room;
if (room.far) { camera.far = room.far; camera.updateProjectionMatrix(); }      // (Sandy Bay's seen right across)

// every food spot checked first: on a floor or a top you can reach, never under Sandy Bay's raised floor or inside anything (feednan.js)
lp(61); await breath();
PM('spawns'); await cleanSpawns(room, SEL.place); const spawnGuard = { items, room, loose: null }; guardSpawns(spawnGuard);      // (no food spawned in or on anything else, respawns included: feednan.js)
// the Christmas spread: food on every table and counter (again on an in-place restart)
function* foodBits() {      // (a few at a time while the house is got ready, all at once when you start again)
  const spots = (room.spawns || []).slice().sort(() => Math.random() - 0.5); let i = 0;
  if (spots.length && spots[0].room) {      // (the measured places: the biggest things first, each somewhere it fits)
    const kinds = spots.map((_, k) => XMAS_SPREAD[k % XMAS_SPREAD.length]).sort((a, b) => foodSize(b).wide - foodSize(a).wide);
    for (const t of kinds) { const k = spots.findIndex(s => fitsSpot(t, s)); if (k >= 0) items.spawn(t, spots.splice(k, 1)[0]); if (!(++i % 3)) yield; }
    for (const s of spots.splice(0)) { items.spawn('mincepie', s); yield; } i = 0; }
  else for (const s of spots) { items.spawn(XMAS_SPREAD[i++ % XMAS_SPREAD.length], s); if (!(i % 3)) yield; }
  items.minFood = Math.min(60, (room.spawns || []).length); items.respawnDelay = 6;
  // particular foods and drinks at particular spots (Sandy Bay: the drinks in the fridge in the shed)
  for (const f of room.fixedSpawns || []) { items.spawn(f.id, f.pos); if (!(++i % 3)) yield; }
  // Nan's chocolate tin
  // Nan's tin: just her Quality Street, two of them with room round each (nothing else piled on or round it)
  if (room.stash) { items.__nhNoGuard = true; for (let i = 0; i < 2; i++) { const it = items.spawn('qstreet', new THREE.Vector3(room.stash.x + (i - 0.5) * 0.09, room.stash.y + 0.03, room.stash.z)); it.obj.rotation.y = Math.PI / 2 + (i - 0.5) * 0.12; it.up = true; if (room.tinTop) stand(it, { x: it.pos.x, z: it.pos.z, top: room.tinTop }); } items.__nhNoGuard = false; }      // (side by side)
}
function spreadFood() { for (const _ of foodBits()); }
for (const _ of foodBits()) await step();

// ---------------- the family ----------------
const cast = []; player.cast = cast;
const gameStub = { running: true };
const spots0 = (room.tommySpots || []).slice(), inside = room.indoors && room.nav ? room.nav.sampleSpots(240).filter(s => room.indoors(s.x, s.y)) : [];
// (every clear place to stand in the house, about a metre apart: the few above run out before all eight are in, and two of them stood in one spot)
const roomy = await slowly((function* () { const n = room.nav, out = []; if (!n || !n.free || !room.indoors) return out; const X = n.nx, F = n.free, wide = [], snug = [];
  const clear = (k, r) => { const i = k % X, j = Math.floor(k / X); if (i < r || j < r || i >= X - r || j >= n.nz - r) return false; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (!F[k + b * X + a]) return false; return true; };
  for (let k = 0; k < F.length; k++) { if (!(k & 4095)) yield; if (!F[k]) continue; const c = n.center(k); if (room.indoors(c.x, c.y) && clear(k, 1)) (clear(k, 2) ? wide : snug).push(k); }
  // (a snugger place only counts if you can walk to it from an open one)
  const got = new Uint8Array(F.length), Q = wide.slice(); for (const k of Q) got[k] = 1; for (let q = 0; q < Q.length && Q.length < 20000; q++) for (const m of [Q[q] - 1, Q[q] + 1, Q[q] - X, Q[q] + X]) if (F[m] && !got[m]) { got[m] = 1; Q.push(m); }
  for (const L of [wide, snug.filter(k => got[k])]) { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } for (const k of L) { const p = n.center(k); if (out.length < 40 && out.every(o => o.distanceTo(p) > 0.9)) out.push(p.clone()); } yield; }
  return out; })());
const spots = (SEL.mode === 'fling' ? spots0 : inside.length >= 4 ? inside : spots0).sort(() => Math.random() - 0.5);      // (everyone starts in the house: it's cold out)
lp(66); await breath();      // (the house is built)
// GET IN SOONER: you're let into the house as soon as it's built and you're in it. The family come in once you're there, one
// at a time (whoever the game needs first: Nan in Feed Nan, Lisa (and Teddy) next), each skinned a little each frame and
// stood somewhere you're not looking: bringIn() below, after the loading screen
const ORDER = comeIn({ me: ME, mode: SEL.mode });
const pending = new Set(ORDER);      // (not here yet)
// everyone casts a shadow in the sun at both houses (Tewkes already did; Sandy Bay too now, on HIGH / ULTRA: the Quest keeps
// its budget there). Where it's on in the Quest, quality.js only lets those near you cast one
const shadowOn = (c) => { if (room.shadows && (SEL.place !== 'sandybay' || quality.postOn())) c.rag.group.traverse(o => { if (o.isSkinnedMesh || (o.isMesh && o.parent && o.parent.isBone)) { o.castShadow = true; o.userData.shad = true; } }); };
// the family photos on the walls: the ones kept from last time go straight up (piccache.js); any still to take are taken
// once everyone's here (portraits.js: a little photo shoot of each)
PM('photos'); await piccache.photos();
let photosLeft = [];
if (room.familyPhotos) try { const { paintPhotos } = await import('../portraits.js');
  photosLeft = await paintPhotos(renderer, room.familyPhotos, { keptOnly: true }) || []; } catch (e) { console.warn('photos', e); }
lp(84);
const who = (id) => cast.find(c => c.id === id) || null;
// name tags over everyone's heads, edged in their team's colour (hidden while they're talking: the bubble has the name)
function makeTag(c) {
  const f = FAMILY[c.id], cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
  const col = f.team === 'host' ? '#e6b422' : TEAMS[f.team].color;
  g.font = '900 34px Arial Black, Arial'; const w = Math.min(244, g.measureText(f.name).width + 40);
  g.fillStyle = 'rgba(20,4,8,0.78)'; g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.roundRect((256 - w) / 2, 8, w, 48, 24); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.name, 128, 33);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); tag.scale.set(0.42, 0.105, 1); tag.renderOrder = 11; tag.userData.live = true;
  tag.visible = false; scene.add(tag); c.tag = tag;
}
const _tp = new THREE.Vector3();
function placeTags() { for (const c of cast) { if (!c.tag) continue; c.headPos(_tp); const d = _tp.distanceTo(player.head); c.tag.visible = !!c.rag.mesh && !c.bubble.visible && d < 9 && d > 0.6; c.tag.position.set(_tp.x, _tp.y + 0.27, _tp.z); } }
Character.hearers = () => [player.head];

// ---------------- effects ----------------
const crumbs = new Crumbs(scene);
const words = new Words(scene); words.camera = camera; words.under = () => hud.under();
const tint = new Tint(camera);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion();

// ---------------- the game ----------------
const hud = new Hud({ me: ME, mode: SEL.mode, place: SEL.place, onPause: () => setPaused(!paused) });
const G = { time: 0, over: false };
const ctx = { head: player.head, fwd: player.fwd, player, items };
const TRY = { often: 0 };      // (what's being tried out in the test room (testroom.js). often: how often people ask, over T.dzOften's timings; 0 nobody does by themselves. It goes with the house)
const game = { get wrist() { return this.vr ? this.vr.band : null; }, get test() { return SEL.test ? TRY : null; }, touch: null, scene, camera, renderer, room, player, items, cast, who, words, crumbs, tint, hud, sfx, me: ME, modeId: SEL.mode, G, physics,
  say: (id, bank, pri) => { const c = who(id); return c ? c.say(bank, pri) : false; },
  over: (title, lines, info) => gameOver(title, lines, info), afterWarm: [], get jokes() { return CRACKER_JOKES; }, grabOrThrow: () => grabOrThrow() };
// ---------------- seats: every seat in the house (sofas, chairs, stools, the deck sofa), and who's in them ----------------
// claim(seat, who) / release(who) / taken(seat, who): Nan's seat in Feed Nan, Michael's sit-downs and yours all go through
// here, and the family's own sit-downs (life.js) see yours in its seat list too, so nobody sits on anybody
const SEATS = (() => { const all = [...(room.seats || []), ...((room.quiz && room.quiz.seats) || []), ...(room.quiz && room.quiz.host ? [room.quiz.host] : []), ...((room.dinner && room.dinner.seats) || [])], out = [];
  for (const s of all) if (s && isFinite(s.x) && !out.some(o => Math.hypot(o.x - s.x, o.z - s.z) < 0.15)) out.push({ x: s.x, z: s.z, yaw: s.yaw || 0, h: s.h || 0.47, id: s.id }); return out; })();
const seatClaims = new Map();      // who -> seat
const seats = {
  list: SEATS,
  claim(s, who) { seatClaims.set(who, s); },
  release(who) { seatClaims.delete(who); },
  taken(s, who = 'me') {
    if (s.gone) return true;      // (a chair someone's picked up, or moved: not a seat where it was)
    for (const o of SEATS) if (o !== s && (o.gone || o.moved) && o.home && Math.hypot(o.home.x - s.x, o.home.z - s.z) < 0.15) return true;
    for (const [w, o] of seatClaims) if (w !== who && Math.hypot(o.x - s.x, o.z - s.z) < 0.45) return true;
    for (const c of cast) if (c.id !== who && Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z) < 0.45) return true;
    const ls = game.life && game.life.seats; if (ls) for (const o of ls) if (o.who && o.who !== who && Math.hypot(o.x - s.x, o.z - s.z) < 0.45) return true;
    return false;
  },
};
game.seats = seats;
let mode = null;
if (SEL.mode === 'hangry') { await shapesAhead(step); }      // (what they hand you: made a bit at a time, before it's all put together)
await step(); if (SEL.mode === 'hangry') mode = new Hangry(game);
else if (SEL.mode === 'fling') mode = new Fling(game);
await step();
hud.setMode(SEL.mode);
// Teddy, the Cahalanes' poodle: by Lisa, in every house and every game (teddy.js)
let teddy = null; try { teddy = new Teddy(game); } catch (e) { console.warn('teddy', e); }
if (teddy) { await still(); try { outline('fvball'); } catch (e) {} await step(); }      // (his ball's shape, for the floor: it was worked out the moment he first fetched it. Nine thousandths of a second)
// (Lisa's not here yet (bringIn, below): Teddy waits at the far end of the house from you, not at your feet)
if (teddy && !who('lisa')) try { const far = (inside.length ? inside : spots0).slice().sort((p, q) => Math.hypot(q.x - room.start.x, q.y - room.start.z) - Math.hypot(p.x - room.start.x, p.y - room.start.z))[0]; if (far) teddy.place(far.x, far.y); } catch (e) {}
game.teddy = teddy;
await snapsAhead(); await still(); let life = null; try { life = new Life(game); } catch (e) { console.warn('life', e); }
await still(); let loose = null; try { loose = new Loose(game); } catch (e) { console.warn('loose', e); }
game.loose = loose; spawnGuard.loose = loose;
await step(); let under = null, ice = null; try { under = new Under(game); ice = new Ice(game); dressPanes(scene); } catch (e) { console.warn('under', e); }      // (the soft dark under things: under.js)
await step(); let fight = null; try { fight = new FoodFight(game); } catch (e) { console.warn('food fight', e); } game.fight = fight;
await still(); if (loose && room.doors && room.doors.length) try { loose.batchMovers(room.doors.map(d => d.group)); } catch (e) { console.warn('door batch', e); }      // (the doors, drawers and cupboard fronts: a few draw calls, not one each)
room.built = room.built.filter(([m]) => m.visible);      // (and a front that's drawn with the rest has never been on the details' map)
// a chair (or stool) that's picked up stops being a seat till it's put down again, the right way up, wherever it lands
if (loose) {
  const seatRefs = (e) => { if (e.seatRefs) return e.seatRefs; const c = e.home || e.centre, r = (e.size || 0.5) * 0.6, ids = e.seatIds || (e.seatId ? [e.seatId] : null); return (e.seatRefs = (ids || e.kind === 'furniture') && c ? SEATS.filter(s => ids ? ids.includes(s.id) : Math.hypot(s.x - c.x, s.z - c.z) < r).map(s => { s.home = s.home || { x: s.x, z: s.z, yaw: s.yaw }; return { s, dx: s.home.x - c.x, dz: s.home.z - c.z, yaw: s.home.yaw }; }) : []); };
  const lifeSeats = (s) => (game.life && game.life.seats || []).filter(o => Math.hypot(o.x - s.x, o.z - s.z) < 0.15);
  loose.onTake = (e) => { for (const { s } of seatRefs(e)) { if (seats.taken(s, 'me') && !s.gone && cast.some(c => c.seated && Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z) < 0.45)) continue; for (const o of lifeSeats(s)) if (!o.who) o.who = 'gone'; s.gone = true; if (player.seat === s) player.standUp(); } };
  loose.onSettle = (e, dyaw) => { const refs = seatRefs(e); if (!refs.length) return; const c = loose.centreOf(e, new THREE.Vector3()), cs = Math.cos(dyaw), sn = Math.sin(dyaw);
    for (const { s, dx, dz, yaw } of refs) { const ls = lifeSeats(s); s.x = c.x + dx * cs + dz * sn; s.z = c.z - dx * sn + dz * cs; s.yaw = yaw + dyaw; s.gone = false; s.moved = Math.hypot(s.x - s.home.x, s.z - s.home.z) > 0.15;
      for (const o of ls) { o.x = s.x; o.z = s.z; o.yaw = s.yaw; if (o.who === 'gone') o.who = null; } } };
}
await step(); const carrier = SEL.mode === 'fling' ? null : new Carry(game);      // (Free Roam, Feed Nan: GRAB someone, like in Fling)
game.carrier = carrier; handsAre(() => !!((carrier && carrier.who) || (mode && mode.carrier && mode.carrier.who) || (renderer.xr.isPresenting && player.hands.some(h => h.heldPart))));      // (he's got hold of somebody: handsfull.js)
player.releaseExtra = (h) => h.extra && h.extra.teddy ? teddy.play.letGo(h) : loose && loose.releaseVR(h);
let tubs = null; try { tubs = game.tubs = await Tubs.make(game); } catch (e) { console.warn('tubs', e); }
game.modeNow = () => mode;
game.life = life;
await step(); let tipsy = null; try { tipsy = game.tipsy = new Tipsy(game, look); } catch (e) { console.warn('tipsy', e); }      // (what a few drinks do to you: tipsy.js)
window.XM = { day: { ...day, now: day.DAY }, stereo, physics, get far() { return farCopies; }, get driving() { return driving; }, get dream() { return dream; }, get bar() { return bar; }, get solid() { return solid; }, loadTimes: () => window.__xmLoadTimes(), pics: piccache.stats, look, THREE, game, mode, cast, player, room, scene, renderer, camera, items, teddy, sim: (dt) => { wake(); frame(dt); }, app: APP_API };
let details = null;      // (the little details: built once everyone's here, a few milliseconds a frame while you play: bringIn() below)

// Michael has a sit down now and then (Free Roam, Feed Nan): a free seat in the lounge (not Nan's), his stick leant on it
const sitter = { t: 30 + Math.random() * 25, seat: null, sat: 0, for: 30 };
function michaelSits(dt) {
  const m = who('michael'); if (!m || SEL.mode === 'fling' || !room.quiz || !room.quiz.seats) return;
  if (m.down) { if (sitter.seat) { sitter.seat = null; seats.release('michael'); m.seated = false; m.active = true; m.faceYaw = null; sitter.t = 40; } return; }
  if (m.birdPair && sitter.seat) { sitter.seat = null; seats.release('michael'); sitter.t = 40; }      // (up for the handshake with Paul: birdpair.js)
  if (!sitter.seat) {
    if ((sitter.t -= dt) > 0 || m.state !== 'idle' || !m.active || m.seated || m.birdPair || m.talkIn) return;
    const h = room.quiz.host, free = room.quiz.seats.filter(s => !(h && Math.hypot(s.x - h.x, s.z - h.z) < 0.2) && !seats.taken(s, 'michael'));
    if (!free.length) { sitter.t = 15; return; }
    sitter.seat = free[Math.floor(Math.random() * free.length)]; seats.claim(sitter.seat, 'michael'); sitter.sat = 0; sitter.go = 0; sitter.for = 25 + Math.random() * 20; m.active = false; return;
  }
  const s = sitter.seat;
  if (!m.seated || m.glide) { sitter.go += dt; m.backTo(s.x, s.z, s.yaw, true); if (sitter.go > 30) { sitter.seat = null; seats.release('michael'); m.active = true; sitter.t = 30; } return; }
  m.faceYaw = s.yaw; sitter.sat += dt;
  if (sitter.sat > sitter.for && m.state === 'idle') {      // up again: out of the seat to the floor in front of it
    let x = s.x + Math.sin(s.yaw) * 0.7, z = s.z + Math.cos(s.yaw) * 0.7;
    if (room.nav) { const k = room.nav.nearestFree(x, z); if (k >= 0) { const c = room.nav.center(k); x = c.x; z = c.y; } }
    m.seated = false; m.faceYaw = null; m.glide = { x0: m.rag.root.x, z0: m.rag.root.z, x, z, y0: m.rag.yaw, yaw: s.yaw, t: 0, dur: 0.9 };
    m.active = true; m.nextMove = 3; sitter.seat = null; seats.release('michael'); sitter.t = 50 + Math.random() * 40;
  }
}
XM.michaelSits = sitter;

// ---------------- eating ----------------
const SNACK_WORDS = { mincepie: ['MINCE PIE!', 'FESTIVE!'], pigblanket: ['PIGGY!', 'BLANKET!'], roastie: ['CRUNCH!', 'ROASTIE!'], turkeyleg: ['GOBBLE!', 'TURKEY!'], pudding: ['PUD!', 'BRANDY!'],
  qstreet: ['THE PURPLE ONE!', 'QUALITY!'], celebration: ['CELEBRATE!', 'MINI!'], selectbox: ['HEROES!', 'ALL OF IT!'], sprout: ['SPROUT?!', 'WHY?!'], choc: ['CHOC!'], sausageroll: ['ROLL!'] };
let lastBite = -1;
function mouthGap(it) {
  if (player.tiny) return player.tiny.mouth(it);
  it.obj.updateMatrixWorld(true); _a.setFromMatrixPosition(it.obj.matrixWorld);
  return Math.max(0, _a.distanceTo(player.mouth) - it.radius * 0.8);
}
function bite(it, hand) {
  if (G.time - lastBite < TUNING.biteCooldown) return;
  lastBite = G.time;
  const at = _b.copy(player.head).addScaledVector(player.fwd, 0.7);
  if (it.def.cracker) { pullCracker(it); return; }
  if (it.def.prop || (tubs && tubs.bite(it, hand))) return;
  it.bitesLeft--;
  const fx = _a.copy(player.mouth).addScaledVector(player.fwd, 0.12);
  sfx(it.def.drink ? 'slurp' : 'chomp', fx, 1);
  if (!it.def.drink) crumbs.burst(fx, ['#d9a05b', '#8a5a2a', '#f2d8a0'], 22, 1.4, player.fwd);
  const w = SNACK_WORDS[it.type] || ['NOM!', 'MMMM!'];
  words.show(w[Math.floor(Math.random() * w.length)], at.add({ x: 0, y: 0.05, z: 0 }), '#ffd400', 0.12, 1.0, 'eat');
  hand && hand.pulse && hand.pulse(0.9, 70);
  mode && mode.onAte && mode.onAte(it);
  if (it.type === 'sprout' && Math.random() < 0.6) later(() => { const c = cast[Math.floor(Math.random() * cast.length)]; c && c.say("Who actually EATS the sprouts?", 3); }, 600);
  if (it.bitesLeft <= 0) {
    later(() => sfx('gulp', null, 1), 220);
    for (const h of player.hands) if (h.held === it) h.held = null; if (player.flatHolder && player.flatHolder.held === it) player.flatHolder.held = null;
    items.remove(it); if (!it.tiny) items.queueRespawn(it.type); if (extras) extras.ate(it.def, it); if (tipsy) tipsy.drink(it.def);
  } else it.obj.scale.setScalar(0.55 + 0.45 * it.eatFraction);
}
// a cracker: pull it (EAT with it in your hand, or bring it to your mouth in VR): BANG, a hat, a joke
const CRACKER_JOKES = ['What do you call Santa\'s helpers? Subordinate Clauses.', 'Why did the turkey join the band? It had the drumsticks.', 'What do snowmen eat for breakfast? Frosties.',
  'Who hides in the bakery at Christmas? A mince spy.', 'What do you get if you eat Christmas decorations? Tinsel-itis.', 'Why is Michael like a Christmas card? He turns up at the wrong house.',
  'What does Nan call a late dinner? A declaration of war.', 'What\'s Jimmy\'s favourite carol? "O Come All Ye Tall".', 'How does Lisa get to work? On the Asda-bus.'];
function pullCracker(it) {
  sfx('popout', it.pos, 1); sfx('crowd_laugh', null, 0.4);
  crumbs.burst(it.pos.clone(), ['#ff3030', '#ffd400', '#30c060', '#ffffff'], 40, 2.2);
  words.show('BANG!', it.pos.clone().add({ x: 0, y: 0.25, z: 0 }), '#ff3030', 0.2, 1.2);
  for (const h of player.hands) if (h.held === it) h.held = null; if (player.flatHolder && player.flatHolder.held === it) player.flatHolder.held = null;
  items.remove(it); items.queueRespawn('cracker');
  hud.toast('🎉 ' + CRACKER_JOKES[Math.floor(Math.random() * CRACKER_JOKES.length)], 5);
  const near = cast.filter(c => c.pos.distanceTo(player.head) < 5); if (near.length) later(() => near[0].say(['Groan.', 'That is TERRIBLE.', 'Hahaha! No.', 'Put your hat on!'][Math.floor(Math.random() * 4)], 3), 1200);
}

// THE NEIGHBOURS (npc.js): fetched the first time you're out of doors in Free Roam, and nothing at all till then
let npc = null, npcAsked = false; const everyone = () => (npc && npc.all.length ? npc.all : cast);
function wakeNpc() { if (room.indoors && room.indoors(player.head.x, player.head.z)) return; npcAsked = true; import('./npc.js').then(m => { if (!W.dead) npc = game.npc = XM.npc = new m.Neighbours(game, { mode: () => SEL.mode, car: () => driving && driving.driving ? driving.now : null, cars: () => driving ? driving.cars : null, bump: (v) => driving && driving.bump(v) }); }).catch(e => console.warn('neighbours', e)); }
// A PROPER GAME OF POOL (poolgame.js): fetched once you're by the clubhouse's table
let pool = null, poolAsked = false;
function wakePool() { poolAsked = true; import('./poolgame.js').then(m => { if (!W.dead) pool = game.pool = XM.pool = new m.PoolMatch(game); }).catch(e => console.warn('the pool game', e)); }
// TALK TO NAN, out loud (nantalk.js): fetched the first time you're near her in Free Roam, once you've been in a few seconds (arriving has enough to do). Whatever stops the game (paused, the headset off, the menu, Next Player, starting again) shuts the line and the microphone there and then
let talk = null, talkAsked = false, talkT = 0; const quiet = (why) => { if (talk) talk.end(why); };
function wakeTalk() { const n = who('joan'); if (!n || Math.hypot(n.rag.root.x - player.head.x, n.rag.root.z - player.head.z) > 7) return; talkAsked = true; import('./nantalk.js').then(m => { if (!W.dead) talk = XM.talk = new m.NanTalk(game); }).catch(e => console.warn('nan talk', e)); }
// thrown things hit people (light ones shove, hard ones knock them flat); sweets thrown to Nan are caught and eaten
function hits() {
  for (let i = items.items.length - 1; i >= 0; i--) {
    const it = items.items[i];
    if (it.dead || it.heldBy || it.resting || !it.thrownByPlayer || it.vel.lengthSq() < 1.2) continue;
    _b.addVectors(it.prev, it.pos).multiplyScalar(0.5);
    let part = null, c = null;
    for (const x of everyone()) { part = x.partAt(it.pos, it.radius + 0.04) || x.partAt(_b, it.radius + 0.04); if (part) { c = x; break; } }
    if (!part) continue;
    if ((mode && mode.onHitWith && mode.onHitWith(c, it)) || (tubs && tubs.radar.caught(c, it))) continue;      // (Feed Nan: she catches it)
    _a.copy(it.vel).multiplyScalar(it.def.mass * 6 * (c.id === 'michael' ? 0.6 : 1));      // (Michael's wobbly: only a proper whack knocks him down)
    if (game.feel) game.feel('food', it.vel.length(), it.type, part);
    const res = c.hitBy(part, it.pos, _a, false, it);
    { const hw = hitWord(res === 'ko' ? 'heavy' : it.vel.length() * it.def.mass > 1.5 ? 'medium' : 'light', it.type); sfx(hw.sfx, it.pos, hw.vol); showHit(words, hw, it.pos.clone().add({ x: 0, y: 0.25, z: 0 }), c.id); }
    if (fight) fight.landed(c, it); it.vel.multiplyScalar(-0.25); it.thrownByPlayer = false;
  }
}
// (the noise of a hand on somebody: open, it's a slap (slap.js, fetched once you've settled in); a fist's a punch)
let slap = null; const wakeSlap = () => import('./slap.js').then(m => { slap = XM.slap = m; return m.load(); }).catch(e => console.warn('slap', e)), smack = (hw, part, at, speed, res, h) => (slap ? slap.land(hw, part, at, speed, res, h) : sfx(h && h.sq ? hw.sfx : 'slap', at, hw.vol));
const smackable = () => { const D = dream && dream.cops, L = everyone(); if (!D || !D.running) return L; SM.length = 0; for (const c of L) SM.push(c); for (const o of D.cops) if (o.up || o.mode === 'down') SM.push(o.c); return SM; }, SM = [];      // (whoever a hand can land on)
// (and the noises they make about it, the family as well as the neighbours: ouch.js. game.feel: what's hit them, so it's the right sort of yelp)
const wakeOuch = () => import('./ouch.js').then(m => { if (!W.dead) { XM.ouch = m; m.family(game); } }).catch(e => console.warn('ouch', e));
// VR: swinging a hand into someone (clout.js: what counts, and what doesn't)
const clout = new Clout(player, { everyone: smackable, leave: (c) => !!(mode && mode.noGrab && mode.noGrab(c)),      // (Nan's Hangry: no slapping Nan, nor whoever's got a hand out to you)
  hit(c, part, at, vel, speed, h, what = 'hand') { const cue = what !== 'hand'; if (game.feel && !cue) game.feel(slap && !slap.open(h) ? 'fist' : 'slap', speed, '', part); const res = c.slap(part, at, vel); if (!res) return false; landed(); const hw = hitWord(res === 'ko' ? 'heavy' : speed > 2.5 ? 'medium' : 'light', what); if (cue) sfx(hw.sfx, at, hw.vol); else smack(hw, part, at, speed, res, h); showHit(words, hw, _a.set(at.x, at.y + 0.25, at.z).clone(), c.id); if (h) h.pulse(1, 80); return true; } });      // (what: something in your hand, the pool cue: cuewhack.js)
player.clout = clout; player.swinging = (h) => clout.swinging(h);      // (a fist closed on the way in is a punch, not somebody picked up)

// ---------------- phone / tablet / computer ----------------
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
const touch = useTouch({
  onUserGesture: () => initAudio(),
  onMove: (x, z) => { if (player.flatMode) { player.flatMove.x = x; player.flatMove.z = z; } },
  onLook: (dx, dy) => { if (!player.flatMode || G.over) return; if (loose && loose.looking) { loose.turn(dx, dy); return; }      // (looking at a picture: drag turns it)
    const k = 1 / zoom.k; player.flatYaw -= dx * k; player.flatPitch = THREE.MathUtils.clamp(player.flatPitch - dy * k, -1.35, 1.35); },      // (zoomed in: finer looking)
  onEat: () => { if (dream && dream.button('eat')) return; if (driving && driving.driving) { driving.horn(); return; } if (loose && loose.held && loose.held.use) { loose.held.use.go(null); return; }      // (a thing that does something: Lisa's scanner. extras/held.js)
    const h = player.flatHolder?.held; if (tubs && !(h && mode && mode.canGive && mode.canGive(h)) && tubs.act()) return; if (!h) return; if (mode && mode.give && mode.give(h) || npc && npc.give(h)) return; if (mode && mode.noEat) { touch.hint('No eating! Give it to Nan'); return; }      // (Nan's Hangry: it's all for Nan)
    if (h.def.cracker) { pullCracker(h); return; } player.flatEat(); },      // (Feed Nan: GIVE, by Nan)
  onTurbo: () => { if (driving && driving.driving && !player.menuLock) driving.turbo.next(); },
  onThrow: () => { if (dream && dream.button('grab')) return; if (driving && driving.driving) return; if (SEL.mode === 'fling' && !player.flatHolder?.held) { mode && mode.onGrabButton(); return; } grabOrThrow(); },
  onGrab: () => { if (dream && dream.button('grab')) return; if (driving && driving.driving) return; if (SEL.mode === 'fling' && !player.flatHolder?.held) { mode && mode.onGrabButton && mode.onGrabButton(); return; } grabOrThrow(); },      // (food in your hand in Fling: you throw that)
  onTrick: () => { if (antics) antics.mineGo(); },
  onJump: () => { if (loose && loose.held && loose.held.shoot) { loose.held.use.go(null); return; } jump(); },      // (the phone: SPACE takes a picture. extras/phone.js)
  onSit: () => toggleSit(),
  onPinch: (k) => { zoom.goal = THREE.MathUtils.clamp(zoom.goal * k, 1, ZOOM_MAX); return zoom.goal > 1.05; },
  onEmote: () => {},
  onZoom: (how) => { if (!how && loose && loose.held && loose.isPicture(loose.held)) return loose.toggleLook();      // (holding a picture: the button is LOOK)
    zoom.goal = how === 'in' ? Math.min(ZOOM_MAX, zoom.goal * 1.25) : how === 'out' ? Math.max(1, zoom.goal / 1.25) : zoom.goal > 1.05 ? 1 : ZOOM_MAX; if (zoom.goal < 1.04) zoom.goal = 1; return zoom.goal > 1.05; },
  onSprint: () => { player.sprint = !player.sprint; return player.sprint; },
  onTap: (x, y) => {
    if (!player.flatMode || G.over) return;
    ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (bar && bar.tap(raycaster.ray)) return;
    if (dream && SEL.mode === 'roam' && dream.tap(raycaster.ray)) return;
    if (driving && driving.driving) { driving.nav.tap(raycaster.ray) || driving.turbo.tap(raycaster.ray); return; }      // (sat in a car: its sat nav)
    if ((antics && !player.tiny && antics.tap(raycaster.ray)) || (extras && extras.tap(raycaster.ray))) return; if (player.tiny) { player.tiny.tap(raycaster.ray); return; } if (tiny()) return; const ray = raycaster.ray, reach = 3; if (tubs && tubs.tap(ray)) return;      // (the tub in your hand, or an open one: choctub.js)
    if (mode && mode.onTapRay && mode.onTapRay(ray)) return;      // (Nan's Hangry, lending someone a hand: favours.js)
    if (loose && loose.held && loose.held.use && loose.held.use.go(ray)) return;      // (something in your hand that you point and press. false: this tap's not for it, a door say)
    let best = null, bd = Infinity;
    for (const it of items.items) { if (it.heldBy || it.dead) continue;
      const along = _a.subVectors(it.pos, ray.origin).dot(ray.direction);
      if (along > 0 && along < bd && ray.distanceSqToPoint(it.pos) < (it.radius + 0.07) ** 2) { bd = along; best = it; } }
    let part = null, c = null;
    for (const x2 of smackable()) for (const p of x2.rag.list) { const b = p.body.position; _b.set(b.x, b.y, b.z);
      const along = _a.subVectors(_b, ray.origin).dot(ray.direction);
      if (along > 0 && along < bd && ray.distanceSqToPoint(_b) < (p.radius + 0.05) ** 2) { bd = along; part = p; c = x2; best = null; } }
    // Teddy: a tap on him is always a pet (never a slap, never a fling)
    const td = teddy ? teddy.rayHit(ray) : Infinity;
    if (td < bd) { if (!teddy.play.tap(td > reach)) touch.hint('Get closer to Teddy!'); return; }
    if (room.doorTap && room.doorTap(ray, Math.min(bd, reach))) return;      // (a door you can open: the sheds', the fridge's)
    if (room.park && room.park.club && room.park.club.pool && room.park.club.pool.tap(ray, Math.min(bd, reach + 1.6))) return;      // (a shot at the clubhouse's pool table: levels/clubpool.js)
    if (driving && canDrive() === true && driving.tap(ray, Math.min(bd, reach))) return;      // (one of the family's cars: in you get)
    // a loose prop (a mug, a photo frame, a cushion) nearer than anything else: pick it up
    const lh = loose && SEL.mode !== 'fling' ? loose.rayHit(ray, Math.min(bd, 6)) : null;
    if (lh && room.doors) { let dd = Infinity; for (const dr of room.doors) dd = Math.min(dd, dr.rayHit(ray)); if (dd < lh.d) { room.doorTap(ray, reach); return; } }      // (a closed door in the way: that's what you tapped)
    if (lh && !player.canGrabNow(player.head, loose.centreOf(lh.e, new THREE.Vector3()), new THREE.Box3().setFromObject(lh.e.mesh))) { touch.hint("Can't reach it from here"); return; }
    if (lh) { if (lh.d > reach) { touch.hint('Too far — walk closer'); return; } loose.grab(lh.e); return; }
    if (part) {
      if (bd > reach + (mode && mode.tapReach || 0)) { touch.hint(`Get closer to ${c.name}!`); return; }
      hitPerson(c, part, ray); return;
    }
    if (!best) { const m = justMissed(ray, reach + (mode && mode.tapReach || 0)); if (!m) return; hitPerson(m.c, m.part, ray); return; }      // (nothing right under it: whoever it only just missed)
    if (bd > reach) { touch.hint('Too far — walk closer'); return; }
    loose && loose.held && loose.drop();
    if (!player.canGrabNow(player.head, best.pos)) { touch.hint("Can't reach it from here"); return; }
    player.flatGrab(best);
  },
});
// ---------------- zoom (phone / computer): 🔍, the mouse wheel or a pinch narrows the view for a closer look ----------------
const ZOOM_MAX = 2.5, zoom = { k: 1, goal: 1, base: 70 };
function updateZoom(dt) {
  if (renderer.xr.isPresenting) { zoom.goal = 1; }      // (a headset's view can't be narrowed: no zoom in VR)
  zoom.k += (zoom.goal - zoom.k) * Math.min(1, dt * 8); if (Math.abs(zoom.k - zoom.goal) < 0.002) zoom.k = zoom.goal;
  // sprinting: the view widens a touch (a gentle kick, eased; off with HEAD BOB)
  const runK = player.sprint && player.flatMove && Math.hypot(player.flatMove.x, player.flatMove.z) > 0.3 && player.headBob !== false && !player.seated ? 1 : 0;
  zoom.run = (zoom.run || 0) + (runK - (zoom.run || 0)) * Math.min(1, dt * 4);
  const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(zoom.base * (1 + 0.07 * zoom.run + 0.13 * (player.rush || 0)) / 2)) / zoom.k));
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  player.zoomK = zoom.k;
}
// ---------------- sitting down: any free seat near you (SIT on a screen, A / X in VR); moving stands you up ----------------
function nearSeat() {
  if (player.scale < 0.5) return null; let best = null, bd = 1.25;
  for (const s of room.park && room.park.club && room.park.club.near ? room.park.seats() : SEATS) { const d = Math.hypot(s.x - player.head.x, s.z - player.head.z); if (d < bd && Math.abs((room.floorAt ? room.floorAt(s.x, s.z) || 0 : 0) - (player.floorY || 0)) < 0.4 && !seats.taken(s, 'me')) { bd = d; best = s; } }
  return best;
}
function lifeSeat(s) { const ls = game.life && game.life.seats; return ls ? ls.find(o => Math.hypot(o.x - s.x, o.z - s.z) < 0.15) : null; }
const tiny = () => player.scale < 0.5 && (touch.hint('You\'re far too small for that!'), true);      // (extras/mincepie.js)
function toggleSit() {
  if (G.over || SEL.mode === 'fling') return; if (dream && SEL.mode === 'roam' && dream.button('sit')) return; if (extras && !(driving && driving.driving) && !player.seated && extras.sit()) return;
  if (driving && driving.driving) { driving.getOut(); return; }
  { const c = driving && canDrive() === true && driving.by(renderer.xr.isPresenting ? 1.6 : undefined); if (c && !player.seated) { driving.getIn(c); return; } }
  if (player.seated) { player.standUp(); return; } if (tiny()) return;
  const s = nearSeat(); if (!s) { touch.hint('No free seat here'); return; }
  seats.claim(s, 'me'); const ls = lifeSeat(s); if (ls && !ls.who) ls.who = 'me';
  player.sitAt(s); sfx('thud', null, 0.3);
}
player.onStand = (s) => { seats.release('me'); const ls = lifeSeat(s); if (ls && ls.who === 'me') ls.who = null; };
player.onSitButton = () => toggleSit(); player.onJumpButton = () => { if ((driving && driving.cars.some(c => c.sign.visible)) || (dream && dream.steal && dream.steal.locked())) toggleSit(); else jump(); };      // (stood by a car in the headset, its sign says A or X: so A gets you in as well, not a hop on the spot)
// JUMP: a hop. Sat down, it gets you up
function jump() { if (G.over || player.drive) return; if (player.seat) { toggleSit(); return; } if (player.jump()) sfx(SEL.mode === 'fling' ? 'boing' : 'whoosh', null, SEL.mode === 'fling' ? 0.4 : 0.22); }
// the family's cars (Free Roam: in Nan's Hangry there's no time for a drive)
const canDrive = () => SEL.mode !== 'roam' ? 'Not now: Nan\'s hungry!' : player.scale < 0.5 ? 'You\'re far too small to drive!' : (carrier && carrier.who) || (mode && mode.busy) ? 'Hands full!' : true;
await carsAhead(room.cars || [], step); await still(); let driving = null; if (room.cars && room.cars.length) try { driving = new Driving(game, { allowed: canDrive, hint: (t) => touch.hint(t), fade: (fn) => APP.comfort.blink(fn), empty: () => { if (loose && loose.held) loose.drop(); player.flatDrop && player.flatDrop(); }, shake: (on) => { for (const e of room.loose || []) if (e.mesh && !e.held && on(e.mesh.position)) loose && loose.wake && loose.wake(e); } }); } catch (e) { console.warn('cars', e); }
const seein = room.seein = room.park || room.parked ? new SeeIn({ scene, renderer, camera, room }) : null;
// (a secret, at Sandy Bay: dream/dream.js)
let farCopies = null; let dream = null; player.claim = (h, k) => !!(dream && SEL.mode === 'roam' && dream.press(h, k));      // (here before any of the surprises put themselves in front of it, whichever of them's in first)
let dreaming = false, dreamT = 1; const wakeDream = () => { if (dream || dreaming || W.dead || SEL.place !== 'sandybay' || SEL.mode === 'fling' || !driving || !room.park) return; dreaming = true; import('./dream/dream.js').then(m => m.Dream.open(game, { driving, zoom, camera, renderer, hud, app: APP, touch, carols, loose, hint: (t) => touch.hint(t), hold: (on) => hold(on), restart: () => replay(), xr: () => renderer.xr.isPresenting })).then(d => { if (W.dead) return d.dispose(); dream = game.dream = d; }).catch(e => { dreaming = false; dreamT = G.time + 6; console.warn('dream', e); }); };
let taps = null; const wakeTaps = () => { if (taps || W.dead || SEL.mode === 'fling') return; import('./taps.js').then(m => { if (!W.dead && !taps) taps = game.taps = XM.taps = new m.Taps(game, { renderer, camera, touch, loose: () => loose }); }).catch(e => console.warn('taps', e)); };      // (every tap runs: taps.js)
let moving = null; const wakeMoving = () => { if (moving || W.dead || SEL.mode === 'fling') return; import('./moving.js').then(m => { if (!W.dead && !moving) moving = game.moving = XM.moving = new m.Moving(game, { renderer, camera, touch, loose: () => loose }); }).catch(e => console.warn('moving', e)); };      // (lids, curtains, letterboxes, the clock: things with moving parts: moving.js)
let notes = null; const wakeNotes = () => { if (notes || W.dead) return; import('./home_notes.js').then(m => { if (!W.dead && !notes) notes = game.notes = new m.HomeNotes(game, { place: SEL.place, mode: () => mode, scene, renderer, camera }); }).catch(e => console.warn('notes', e)); };      // (little notes by the things you do at Nan's: home_notes.js)
let hung = null; const wakeHung = () => { if (hung || W.dead) return; import('./hung.js').then(m => { if (W.dead || hung) return; hung = XM.hung = new m.Hung(game, { renderer, camera, details: () => details }); return hung.load(); }).catch(e => console.warn('hung', e)); };      // (the coats on the hooks and the clothes in the wardrobes: hung.js)
let antics = null; const wakeAntics = () => { if (antics || W.dead || SEL.mode === 'fling') return; import('./antics.js').then(m => { if (!W.dead && !antics) antics = game.antics = XM.antics = new m.Antics(game, { everyone, mode: () => mode }); }).catch(e => console.warn('antics', e)); };      // (everybody's own tricks, on their own button: antics.js)
let mum = null; const wakeMum = () => { if (mum || W.dead || SEL.mode === 'fling') return; import('./mumcalls.js').then(m => { if (!W.dead && !mum) mum = game.mum = XM.mum = new m.MumCalls(game); }).catch(e => console.warn('mum', e)); };      // (Michael's mum rings him: mumcalls.js)
let extras = null; const wakeExtras = () => { if (extras || W.dead) return; import('./extras/extras.js').then(m => { if (W.dead || extras) return; extras = game.extras = new m.Extras(game, { driving, camera, renderer, hud, app: APP, touch, carols, loose, zoom, details: () => details }); return extras.load(); }).catch(e => console.warn('extras', e)); };      // (little things to find, fetched once you're in: extras/extras.js)
let glassy = null, hero = null, heroing = false, heroAsked = false; const wakeHero = () => { if (hero || heroing || W.dead || SEL.mode !== 'roam' || ME !== 'jimmy') return; heroing = true; import('./hero/hero.js').then(m => { if (!W.dead && SEL.mode === 'roam') hero = game.hero = m.open(game, { driving, camera, renderer, hud, app: APP, touch, carols, loose: () => loose, still: () => XM.allIn && !hushed(), shaders: AHEADS }); }).catch(e => console.warn('hero', e)).finally(() => { heroing = false; }); };      // (Jimmy's powers: his menu's there half a second after he is, before the rest of the family; the file's fetched while the door's still shut: hero/hero.js)
let traffic = null, trafficking = false; const wakeTraffic = () => { if (traffic || trafficking || W.dead || !driving || !room.park || SEL.mode !== 'roam') return; trafficking = true; import('./traffic.js').then(m => m.Traffic.open(game, { driving, camera, renderer, mode: () => SEL.mode })).then(t => { if (!t) return; if (W.dead) return t.dispose(); traffic = game.traffic = XM.traffic = t; }).catch(e => console.warn('traffic', e)); };      // (the neighbours out in their cars: traffic.js)
// a closed door (the fridge's, a shed's, a cupboard's) between you and something: you can't reach it till you open it
const _dr = new THREE.Ray();
const _dbox = new THREE.Box3(), _dpt = new THREE.Vector3();
function doorBetween(a, b) { if (!room.doors || !room.doors.length) return false; const d = a.distanceTo(b); _dr.origin.copy(a); _dr.direction.subVectors(b, a).normalize();
  for (const dr of room.doors) { if (!nearDoor(dr, a, b)) continue; const t = dr.rayHit(_dr); if (!(t < d - 0.03)) continue;
    // (only if the hit really is on that door: some openers' rayHit answer for a door across the house)
    if (dr.group) { _dbox.setFromObject(dr.group).expandByScalar(0.12); if (!_dbox.containsPoint(_dr.at(t, _dpt))) continue; }
    return true; }
  return false; }
// ...or a wall, a unit, a bit of furniture: the line from your eye (or hand) to it is tested against the level (sweep.js), except
// the box it's in or on (a wardrobe, a cupboard, a table: there, its door decides)
const _rs = {}, _rb = new THREE.Vector3();
function lineBlocked(a, b) { if (doorBetween(a, b)) return true; const d = a.distanceTo(b); if (d < 0.05) return false; _rb.copy(b).addScaledVector((_rs.dir || (_rs.dir = new THREE.Vector3())).subVectors(a, b).normalize(), 0.04); return sweep(room, a, _rb, 0, _rs, false, b); }
const _ro = new THREE.Vector3(), RO = [[0, 0.04, 0], [0.03, 0, 0], [-0.03, 0, 0], [0, 0, 0.03], [0, 0, -0.03]];
function reachable(a, b) { if (!lineBlocked(a, b)) return true; for (const o of RO) if (!lineBlocked(a, _ro.set(b.x + o[0], b.y + o[1], b.z + o[2]))) return true; return false; }      // (no allocation: it runs every frame for GRAB's light)
// ...and nothing you can SEE in the way either (the side of a fridge, a shelf, a wall), from your eye (or hand) to it. The house's
// own still shapes, sorted into boxes a little at a time once you're in (solid.js); its doors are asked where they are now, above
const isProp = (o) => o.isSkinnedMesh || o === player.rig || !!(o.userData && (o.userData.loose || o.userData.item || o.userData.live)) || /^windy|^door-batch$|^loose-batch$|^mover-batch$/.test(o.name) || DOORS.has(o) || (o.parent === scene && items.items.some(i => i.obj === o));
const _md = new THREE.Vector3(), DOORS = new Set((room.doors || []).map(d => d.group)), solid = game.solid = player.solid = new Solid(scene, isProp);
// THE FLOOR YOU SEE (floortop.js): what everybody stands, lies and drops things on. (room.floorAt is the boards under it: a centimetre or two lower)
const floor = floorTop(room, solid); room.floorTop = floor.top; room.floorUnder = floor.under; if (room.park) room.park.pool.join(game); const bar = game.bar = room.park && SEL.mode !== 'fling' ? new Bar(game) : null;      // (making drinks at the clubhouse: bar.js)      // (the swimming pool: whose splashes they are. levels/park_pool.js)
earlyFor(game); { const on = room.park ? room.park.over(floor.on) : floor.on; room.drawnOn = driving ? driving.over(on) : on; } room.floorSeen = false; FLOOR.at = floor.top; FLOOR.up = 0.003; crumbs.floor = floor.under;
const seenBlocked = (a, b) => { const d = a.distanceTo(b); return d >= 0.12 && solid.hits(a, b, d - 0.1); };
// (a thing has size: if you can see any part of it (its middle, top, bottom or sides: a coat hanging in an open bay, under the
// shelf above it), you can take it)
player.canGrabNow = (a, p, box = null) => { if (!reachable(a, p)) return false;
  // sample points inside the thing's own box (its middle, and towards its top, bottom and sides: never outside it)
  const B = box || new THREE.Box3().setFromCenterAndSize(p, new THREE.Vector3(0.06, 0.06, 0.06)), c = B.getCenter(new THREE.Vector3()), hs = B.getSize(new THREE.Vector3()).multiplyScalar(0.35);
  const from = [a, a.clone().add({ x: 0, y: -0.35, z: 0 }), a.clone().add({ x: 0, y: -0.8, z: 0 })];      // (from your eye, reaching in lower down with your arm (under a shelf), or bending down to a low one)
  for (const f of from) for (const o of [[0, 0, 0], [0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) if (!seenBlocked(f, _md.set(c.x + o[0] * hs.x, c.y + o[1] * hs.y, c.z + o[2] * hs.z).clone())) return true;
  return false; };
player.canReach = (p) => reachable(player.head, p);
// a door's handle, for a hand in the headset: not through a wall or another shut door
function handleBlocked(a, b, own) { const d = a.distanceTo(b); _dr.origin.copy(a); _dr.direction.subVectors(b, a).normalize();
  for (const dr of room.doors) { if (dr === own || !nearDoor(dr, a, b) || !(dr.rayHit(_dr) < d - 0.1)) continue; _dr.at(dr.rayHit(_dr), _dpt); _dbox.setFromObject(dr.group).expandByScalar(0.02); if (_dbox.containsPoint(_dpt)) return true; }
  if (d < 0.25) return false; _rb.copy(b).addScaledVector(_dr.direction, -0.12); return sweep(room, a, _rb, 0, _rs, true, b); }
new Reach(game, { mode: () => mode, fling: SEL.mode === 'fling', doorBlocked: handleBlocked });
// VR: a hand reaching for something: not through a wall (head to hand), and nothing between the hand and the thing
player.canReachVR = (h, p) => !lineBlocked(player.head, h.pos) && reachable(h.pos, p);
// GRAB (phone / computer, outside Fling): whatever's in reach in front of you: food or a loose prop
function inReach() {
  if (player.flatHolder?.held || (loose && loose.held)) return null;
  let best = null, bs = 0.88;
  for (const it of items.items) { if (it.dead || it.heldBy) continue; _a.subVectors(it.pos, player.head); const d = _a.length(); if (d > 1.7) continue; const s = _a.dot(player.fwd) / Math.max(d, 1e-3); if (s > bs && reachable(player.head, it.pos)) { bs = s; best = { it }; } }
  const e = loose && loose.inReach(player.head, player.fwd); if (e && reachable(player.head, loose.centreOf(e, _b).clone())) { loose.centreOf(e, _a).sub(player.head); const s = _a.dot(player.fwd) / Math.max(_a.length(), 1e-3); if (s > bs) best = { e }; }
  return best;
}
// what GRAB would take: whoever you're looking at, close (they're picked up like in Fling), or else food or a loose prop in reach
function aimTarget() {
  if (player.scale < 0.5) return player.tiny ? player.tiny.aim() : null;      // (the size of a toy: extras/mincepie_hands.js)
  if (carrier && !carrier.who) { let best = null, bd = 2.1; camera.getWorldPosition(_a); camera.getWorldDirection(_b);
    for (const c of everyone()) { if (c.down || c.seated && c === null || (mode && mode.noGrab && mode.noGrab(c))) continue; for (const pt of c.rag.list) { const p = pt.body.position; const vx = p.x - _a.x, vy = p.y - _a.y, vz = p.z - _a.z, along = vx * _b.x + vy * _b.y + vz * _b.z;
      if (along <= 0 || along > bd) continue; const dx = vx - _b.x * along, dy = vy - _b.y * along, dz = vz - _b.z * along; if (dx * dx + dy * dy + dz * dz < (pt.radius + 0.14) ** 2 && !lineBlocked(_a, _p0.set(p.x, p.y, p.z))) { bd = along; best = { c }; } } }
    if (best) return best; }
  return inReach();
}
function grabOrThrow() {
  if (G.over) return; if (player.tiny) { player.tiny.button(); return; } if (tiny() || (antics && antics.press())) return;      // (something of theirs on its way to you: batted. Tiny: it's taking hold of things)
  if (mode && mode.onThrow && mode.onThrow()) return;      // (the mop's a scrub, the phone's a snap: favours.js)
  if (teddy && teddy.play.holding) { teddy.play.grab(camera); return; }      // (Teddy's in your arms: he's put down, on his feet)
  if (carrier && carrier.who) { camera.getWorldDirection(_b); _b.y = 0; _b.normalize(); const v = 3 + Math.min(5, runSpeed) * 1.1; const c = carrier.launch(_b.x, _b.z, v, 3.2);
    if (c) { sfx('throw', c.pos, 1); words.show(runSpeed > 3.5 ? 'MEGA THROW!' : 'THROW!', c.pos.clone().add({ x: 0, y: 1, z: 0 }), '#ff5a36', 0.24, 1.1); } return; }
  if (loose && loose.throw()) return;
  if (player.flatHolder?.held) { player.flatThrow(); return; }
  const r = aimTarget(); if (!(r && r.it) && teddy && teddy.play.grab(camera, !!r)) { player.flatDrop(); return; } if (!r) { touch.hint('Nothing in reach: aim at someone or something'); return; }
  if ((r.it || r.e) && !player.canGrabNow(player.head, r.it ? r.it.pos : loose.centreOf(r.e, new THREE.Vector3()), r.it ? null : new THREE.Box3().setFromObject(r.e.mesh))) { touch.hint("Can't reach it from here"); return; }
  if (r.c) { player.flatDrop(); carrier.grab(r.c); } else if (r.e) loose.grab(r.e); else player.flatGrab(r.it);
}
const tapHands = []; let runSpeed = 0; const _lastHead = new THREE.Vector3();
function updateTouchUI() {
  const held = player.flatHolder?.held, eat = document.getElementById('btn-eat');
  if (!eat) return;
  // (driving: the horn, and getting out. Nothing else)
  if (driving && driving.driving !== !!driving.shown) { driving.shown = driving.driving; document.body.classList.toggle('ui-drive', driving.shown); }
  if (driving && driving.driving) { const Q = document.body.classList; if (Q.contains('ui-noeat')) Q.remove('ui-noeat'); touch.setEatLabel('HORN', true); touch.setSit(true, false, driving.now.C.hop ? 'GET OFF' : 'GET OUT'); return; }
  if (SEL.mode !== 'fling') {
    const lh = loose && loose.held, pic = !!(lh && loose.isPicture(lh)), ted = !!(teddy && teddy.play.holding), holding = !!(held || lh || ted || (carrier && carrier.who)), B = document.body.classList;
    // the one GRAB button: dimmed until you're aiming at someone (or something) in reach; THROW while you're holding anything
    if (!B.contains('ui-grabmode')) B.add('ui-grabmode');
    touch.setGrab(holding ? (ted || lh && lh.putDown ? 'PUT DOWN' : lh && lh.keepsake ? 'PLACE' : lh && lh.scrub && lh.scrub(true) ? 'SCRUB' : 'THROW') : 'GRAB', false); const gb = document.getElementById('btn-grab'), off = !holding && !aimTarget() && !(teddy && !player.tiny && teddy.play.aimed(camera)); if (gb && gb.classList.contains('off') !== off) gb.classList.toggle('off', off);
    touch.setZoomLabel(pic ? '🖼️ LOOK' : '🔍 ZOOM', pic ? '🖼️ LOWER' : '🔍 ZOOMED', pic ? !!loose.looking : zoom.goal > 1.05);
    if (lh) { document.getElementById('btn-throw')?.classList.remove('off'); const w = lh.use && lh.use.word; if (w) { if (eat.textContent !== w || eat.classList.contains('off')) touch.setEatLabel(w, true); } if (B.contains('ui-noeat') !== !w) B.toggle('ui-noeat', !w); if (B.contains('ui-nothrow')) B.remove('ui-nothrow'); touch.setSit(!!nearSeat(), player.seated); return; }
  }
  if (SEL.mode !== 'fling') { const b = !player.seated && SEL.mode === 'roam' && dream && dream.steal && dream.steal.word, c = !b && driving && !player.seated && canDrive() === true && driving.by(), s = !b && !!nearSeat(), w = b || (!c && !player.seated && extras && extras.word); touch.setSit(!!c || s || !!w, player.seated, c ? c.C.word || 'DRIVE' : w || ''); }      // (b: the dream's. It's asked first when it's pressed, so it's first here)
  const give = held && (mode && mode.canGive && mode.canGive(held) || npc && npc.canGive(held));
  const tub = tubs && !give ? tubs.word(held) : '';      // (OPEN, TAKE ONE)
  const label = tub || (!held ? 'EAT' : give ? 'GIVE' : held.def.cracker ? 'PULL' : held.def.drink ? 'DRINK' : held.def.prop ? '—' : 'EAT');
  if (eat.textContent !== label) eat.textContent = label;
  const off = tub ? tub === 'EMPTY' : !held || (!!held.def.prop && !held.def.cracker) || (!!(mode && mode.noEat) && !give);      // (a real true/false: toggle('off', undefined) flips the class every frame, which made EAT flicker. Nan's Hangry: only GIVE, by Nan)
  if (eat.classList.contains('off') !== off) eat.classList.toggle('off', off);
  document.getElementById('btn-throw')?.classList.toggle('off', !held);
  // EAT only when you're holding something you can eat (or drink, or pull); THROW only when you're holding something
  const noEat = tub ? false : off || !!held.def.veg, noThrow = !held, B = document.body.classList;
  if (B.contains('ui-noeat') !== noEat) B.toggle('ui-noeat', noEat); if (B.contains('ui-nothrow') !== noThrow) B.toggle('ui-nothrow', noThrow);
}
// THE HAND YOU'LL SEE, made ready while you're looking at the ready screen: a picture of it to a frame, then its shaders. They all went to the chip at once, just after you were in (a stop of
// up to a tenth of a second). Pressed play before it's done? What's left goes then, as it always did
async function handAhead() {
  await player.flatHand(); const h = player.flatHandModel, r = h.root, off = () => W.dead || player.flatMode || renderer.xr.isPresenting, pics = new Set(), shapes = []; if (!h.ready) return;
  r.traverse(o => { if (o.isMesh) { shapes.push(o.geometry); for (const k of ['map', 'normalMap', 'roughnessMap']) if (o.material[k]) pics.add(o.material[k]); } });
  for (const t of pics) { if (off()) return; renderer.initTexture(t); await nextFrame(); } if (off()) return;
  for (const g of shapes) g.setDrawRange(0, 0); camera.add(r); try { await nextFrame(); await nextFrame(); } finally { for (const g of shapes) g.setDrawRange(0, Infinity); if (r.parent === camera) camera.remove(r); }      // (drawn, none of it, for a picture)
  if (off()) return; readyAside(); await nextFrame(); if (off()) return; await player.flatHandLeft();      // (and whoever paints the speech bubbles, and your other hand: each was a late picture of its own, just after you were in)
  for (const w of [['GOT YOU!', '#ffd400'], ['THROW!', '#ff5a36'], ['NUDGE!', '#ff5a36']]) { await nextFrame(); if (off()) return; renderer.initTexture(words.ready(...w)); }      // (and what comes up the first time you pick somebody up, throw them or give them a nudge)
}
// keyboard on a computer: WASD / arrows to walk (touch.js), E eat, F / space throw, mouse drag to look
function startFlat() {
  initAudio();
  document.body.classList.add('flat', 'playing');
  player.enterFlat();
  touch.show(true); touch.setZoomAvailable(SEL.mode !== 'fling', false);
  document.body.classList.toggle('ui-fling', SEL.mode === 'fling');      // (Fling the Family: just GRAB / THROW, JUMP and SPRINT)
  hud.show(true);
  startMode();
}

// (a tap or a click on somebody; and who it only just missed: a finger's a fat thing to aim with. Within a hand's width of the outside of them, and only when there's nothing else there)
function hitPerson(c, part, ray) {
  if (mode && mode.onTapPerson && mode.onTapPerson(c, part, ray)) return;      // (give Nan a sweet, fling someone)
  const pos = part.body.position; _b.set(pos.x, pos.y, pos.z); if (game.feel) game.feel('slap', 0, '', part); const res = c.slap(part, _b, _a.copy(ray.direction).multiplyScalar(4.2));
  if (res) { landed(); const hw = res === 'ko' ? hitWord('heavy', 'hand') : { text: 'NUDGE!', sfx: 'slap', vol: 0.8 }; smack(hw, part, _b, 4.2, res); words.show(hw.text, _b.clone().add({ x: 0, y: 0.3, z: 0 }), '#ff5a36', 0.22, 1); }
}
function justMissed(ray, reach) {
  let got = null, bg = 0.16;
  for (const c of smackable()) { const r = c.rag.parts.pelvis.body.position; if (Math.abs(r.x - ray.origin.x) > reach + 1 || Math.abs(r.z - ray.origin.z) > reach + 1) continue; for (const p of c.rag.list) { const b = p.body.position; _b.set(b.x, b.y, b.z); const along = _a.subVectors(_b, ray.origin).dot(ray.direction); if (along < 0 || along > reach) continue; const g = Math.sqrt(ray.distanceSqToPoint(_b)) - p.radius; if (g < bg) { bg = g; got = { c, part: p }; } } }
  return got && player.canGrabNow(player.head, got.part.body.position) ? got : null;      // (not through a wall)
}
game.touch = touch;
function fitCamera() {
  const aspect = window.innerWidth / window.innerHeight; camera.aspect = aspect;
  const hHalf = Math.tan(THREE.MathUtils.degToRad(37.5));
  zoom.base = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(hHalf / aspect)), 60, 100);
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(zoom.base / 2)) / zoom.k));
  camera.updateProjectionMatrix();
}
fitCamera();

// ---------------- pause & the end ----------------
let paused = false;
// RESTART / PLAY AGAIN: straight back into the same game (same person, house and game; developer mode kept, it's in this
// tab's sessionStorage). It restarts where it is, no reload: the house, the family and the models are all still here. (If that
// goes wrong: in the headset it's all put back behind the hallway, so you never leave it (switchTo()); on a screen, the page loads again)
function replay() { if (!mode || mode.dispose) { try { restartInPlace(); return; } catch (e) { console.warn('restart', e); } } if (renderer.xr.isPresenting) { switchTo({}); return; } location.href = addressOf(SEL); }
// BACK IN FROM THE MENU, no page load: the same person in the same house, the same game again, or the other one it's laid out for
// (Nan's Hangry and Free Roam have the same house; Fling the Family has its own garden)
const plays = (p) => p.me === ME && p.place === SEL.place && (p.mode === SEL.mode || (p.mode !== 'fling' && SEL.mode !== 'fling'));
function playHere(m) { SEL.test = false; SEL.mode = game.modeId = m; replay(); if (player.flatMode) touch.show(true); else startFlat(); }
// (developer mode on a phone or computer: the test room's Nan's Hangry, begun where you're stood. Already in Nan's Hangry: that one does)
function testHere() { if (SEL.mode === 'hangry') return true; if (SEL.mode === 'fling' || ME === 'joan') return false; if (mode && mode.dispose) mode.dispose(); SEL.test = true; SEL.mode = game.modeId = 'hangry'; mode = window.XM.mode = new Hangry(game); hud.setMode('hangry'); wantStart = false; startMode(); return true; }
function setPaused(on) { paused = on; if (hero && hero.round) { hero.round.paused(on); hero.theme.paused(on); } if (hero && hero.radio) hero.radio.paused(on); if (on) quiet('paused'); if (on && player.reach) player.reach.hide(); if (on && driving) driving.wheel.letGo(true); if (on && dream) dream.hush(); document.body.classList.toggle('paused', on); hud.pause(on, { heroOn: () => hero && !hero.calm ? (hero.on ? '💥 Powers: change, or take it off' : '💥 Powers') : '', hero: () => { setPaused(false); if (hero) hero.screen.open('choose'); }, where: () => (SEL.test ? '🧪 Test room' : ({ hangry: "🍫 Nan's Hangry", fling: '🚀 Fling the Family', roam: '🎁 Free Roam' })[SEL.mode]) + ' · ' + (SEL.place === 'tewkes' ? "🏠 Nan's old house" : '🏡 Sandy Bay'), music: () => { const v = carols.toggle(); try { localStorage.setItem('xm_music', v ? '1' : '0'); } catch (e) {} return v; }, musicOn: () => carols.on, headBob: (v) => { if (v != null) { player.headBob = !!v; try { localStorage.setItem('xm_headbob', v ? '1' : '0'); } catch (e) {} } return player.headBob !== false; }, restart: () => replay(), menu: () => toMenu(), mute: (m) => setMuted(m), big: extras && extras.by.mincepie && extras.by.mincepie.phase === 'small' ? () => { setPaused(false); extras.by.mincepie.normal(); } : null }); }
function restartInPlace() { quiet('again'); if (hero) hero.clear(); if (fight) fight.stop(true); if (antics) antics.stop(); if (pool) pool.stop(true); if (dream) dream.stop(); if (driving) driving.quit(true);      // (out of the car, and all of them back where they live)
  const t0 = performance.now();
  const xr = renderer.xr.isPresenting; if (mode) mode.dispose(); if (paused) setPaused(false);
  if (xr) for (const h of player.hands) { if (h.heldPart) player.releaseTommy(h); if (h.held) player.release(h, true); } document.getElementById('hud-result').hidden = true;
  // you: back at the door, nothing in your hands
  player.flatDrop && player.flatDrop(); if (carrier && carrier.who) carrier.drop(); if (loose && loose.held) loose.drop(); if (player.seated) player.standUp();
  player.knock = null; player.throwAnim = null; player.clearEffects && player.clearEffects(); if (extras) extras.clear(); if (mum) mum.clear(); if (tipsy) tipsy.clear(); if (bar && bar.M) bar.M.quit(null);
  { const f0 = room.floorAt ? room.floorAt(room.start.x, room.start.z) || 0 : 0; player.rig.position.set(room.start.x, f0, room.start.z); player.floorY = f0; } player.rig.rotation.set(0, room.start.yaw, 0); player.flatYaw = 0; player.flatPitch = -0.22; player.sitY = 0; player.seat = player.seatAnim = null;
  player.sprint = false; if (xr) W.place = () => { W.place = null; putAt({ x: room.start.x, z: room.start.z, yaw: room.start.yaw }); if (mode && mode.toStart) mode.toStart(true); };      // (in the headset: at the next picture)
  // the food: all put out fresh
  for (const it of items.items.slice()) if (!it.heldBy) items.remove(it); items.respawnQueue.length = 0; spreadFood();
  // everyone: on their feet, back about the house
  seatClaims.clear(); const sp = []; for (const L of [(inside.length >= 4 ? inside : spots0).slice().sort(() => Math.random() - 0.5), roomy]) for (const s of L) if (Math.hypot(room.start.x - s.x, room.start.z - s.y) > 1.2 && sp.every(o => Math.hypot(o.x - s.x, o.y - s.y) > 0.9)) sp.push(s);
  const met = [], rest = []; drawLots(); for (const c of cast) { const g = greetSpot(c.id, met); if (g) { met.push(g); onFeet(c, g.x, g.y, g.yaw); } else rest.push(c); }
  const free = sp.filter(s => met.every(o => Math.hypot(o.x - s.x, o.y - s.y) > 0.9)); rest.forEach((c, i) => { const s = free[i % Math.max(1, free.length)] || { x: room.start.x + i * 0.6, y: room.start.z - 2 }; onFeet(c, s.x, s.y, Math.random() * 6); });
  sitter.seat = null; sitter.t = 30 + Math.random() * 25; if (teddy) { teddy.carriedBy = null; teddy.searching = null; teddy.freeLisa(); const l = who('lisa'); teddy.place(l ? l.rag.root.x + 0.6 : room.start.x, l ? l.rag.root.z + 0.4 : room.start.z - 1); teddy.setMode('follow'); }
  G.over = false; clock.getDelta();
  mode = SEL.mode === 'hangry' ? new Hangry(game) : SEL.mode === 'fling' ? new Fling(game) : null; window.XM.mode = mode; hud.setMode(SEL.mode); if (!mode) hud.objective(''); wantStart = false; startMode();      // (as soon as whoever it needs is in)
  if (detKnown) for (const o of scene.children) detKnown.add(o);      // (all of this goes straight in: the shaders are the ones it had before)
  window.__restartMs = performance.now() - t0;
}
// (whatever they were up to, they're stood here, nothing on their mind. The developer menus' Bring here too: devpeople.js)
game.onFeet = onFeet;
function onFeet(c, x, z, yaw) {
  if (life) { life.habits.stop(c); life.release(c); } if (c.rag.mode !== 'anim') c.rag.setMode('anim', 0);
  c.state = 'idle'; c.stateT = 0; c.seated = false; c.glide = null; c.path = null; c.chase = null; c.faceYaw = null; c.active = true; c.life = { k: 'none', until: 0 }; c.nextMove = 1 + Math.random() * 4; c.stoopK = 0;
  c.rag.placeAt(x, z, yaw);
  if (c.stick) { c.stick.sw = c.stick.swTo = 0; if (c.stick.mode !== 'hand') { c.stick.mode = 'hand'; c.stick.tipSet = false; } }
}
const band = new MusicFollow(carols, () => { const p = dream && dream.phase; NOW.mode = mode; NOW.over = G.over; NOW.driving = driving && driving.driving ? driving.now : null; NOW.fight = !!(fight && fight.on); NOW.seated = !!player.seated; NOW.dream = !!p && p !== 'off' && p !== 'free'; return NOW; }), NOW = {};      // (the music follows what's going on: music_follow.js)
function gameOver(title, lines, info) {
  if (G.over) return; G.over = true;
  if (info && renderer.xr.isPresenting && APP.ui) APP.ui.results({ ...info, key: info.key + ' ' + SEL.place, me: ME });      // (the family's board, on an easel)
  hud.result(title, lines, { again: () => replay(), menu: () => toMenu() });
  if (!band.done(info)) sfx('victory', null, 1);
}

// ---------------- the loop ----------------
// WARM UP: every shader the house, the family, the food and the details will need is built now (in parallel where the
// browser can), every picture is sent to the graphics chip, and one frame is drawn from where you'll start (the sun's
// shadow shaders too), so nothing stops to build or upload on first sight once you're playing
// (draws whatever's in the house and hasn't been drawn yet, a little at a time, everything in it whether it's in view or not.
//  A little: by how much there is to send, so one big thing never brings five more with it)
const restChip = () => (waiting() ? feed() : step());      // (behind the headset's hallway)
const drawnAside = new WeakSet(), drawBytes = (g) => { let n = g.index && g.index.array ? g.index.array.byteLength : 0; for (const k in g.attributes) { const A = g.attributes[k], a = A.array || (A.data && A.data.array); if (a) n += a.byteLength; } return n; }, sizeOf = (o) => { let n = 0; o.traverse(x => { if (x.geometry) n += drawBytes(x.geometry); }); return n; };
// (a shape goes to the chip the first time it's drawn, every list of numbers it's got in one go: nine megabytes for some. So they're shown to it first, as many at a time as a picture has room for, on something
// that isn't drawn, and when it is they're there already)
const onChip = new WeakSet(), shown = new THREE.Scene(), blank = new THREE.MeshBasicMaterial({ visible: false }); let one = null;
const seen = (o, fn) => { fn(o); for (const c of o.children) if (c.visible) seen(c, fn); };
// (every picture a thing's got on, added to a set)
const KEYS = ['map', 'normalMap', 'emissiveMap', 'alphaMap', 'aoMap', 'bumpMap', 'roughnessMap', 'metalnessMap', 'specularMap', 'lightMap', 'envMap', 'matcap', 'gradientMap', 'displacementMap'], picsOf = (o, texs) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m) { for (const k of KEYS) if (m[k] && m[k].isTexture) texs.add(m[k]); for (const U of [m.uniforms, renderer.properties.has(m) && renderer.properties.get(m).uniforms]) if (U) for (const u in U) { const v = U[u] && U[u].value; if (v && v.isTexture) texs.add(v); } } return texs; };      // (and what's been worked into its shader: the park's ground, where the sun gets to)
const sendPic = async (t, rest) => { try { if (!await inStrips(renderer, t, rest) && !await picInStrips(renderer, t, rest, () => 2) && !await packedInStrips(renderer, t, rest) && !await numbersInStrips(renderer, t, rest)) renderer.initTexture(t); } catch (e) {} };
// (every picture the house has got on, a thing at a time: what's gone already isn't sent again)
async function picsAhead(rest) { const gone = new Set(); for (const o of scene.children.slice()) { const texs = new Set(); o.traverse(x => picsOf(x, texs)); for (const t of texs) { if (gone.has(t)) continue; gone.add(t); if (t.isRenderTargetTexture || t.isVideoTexture || !(t.version > 0)) continue; const p = renderer.properties.get(t); if (p.__webglTexture && p.__version === t.version) continue; await sendPic(t, rest); if (W.dead) return; if (full()) await rest(); } await step(); } }
// (and its pictures: whoever's come in since they were all sent, and what they're carrying, and the last of the little details. One lot went thirteen megabytes at once, the first time it was drawn)
async function sendPics(o, rest) { const texs = new Set(); seen(o, x => picsOf(x, texs)); for (const t of texs) { if (t.isRenderTargetTexture || t.isVideoTexture || !(t.version > 0)) continue; const p = renderer.properties.get(t); if (p.__webglTexture && p.__version === t.version) continue; await sendPic(t, rest); if (W.dead || W.enough) return; if (full()) await rest(); } }
async function sendShapes(o, draw, rest) {
  const L = []; seen(o, x => { const g = x.geometry; if (!g || !g.attributes || g.isInstancedBufferGeometry || !(x.isMesh || x.isPoints || x.isLine)) return; for (const k in g.attributes) { const a = g.attributes[k], d = a.isInterleavedBufferAttribute ? a.data : a; if (!d.array || onChip.has(d) || a.isGLBufferAttribute) continue; onChip.add(d); L.push([a, d.array.byteLength]); } });
  let all = 0; for (const l of L) all += l[1]; if (all < piece(1.2e6) * 1.5) return; if (!one) { one = new THREE.Mesh(new THREE.BufferGeometry(), blank); one.frustumCulled = false; shown.add(one); } let t0 = performance.now();
  while (L.length) { const g = new THREE.BufferGeometry(); let n = 0, k = 0; do { const [a, b] = L.shift(); g.setAttribute('a' + k++, a); n += b; } while (L.length && n + L[0][1] < piece(1.2e6)); g.boundingSphere = new THREE.Sphere(); one.geometry = g;
    try { draw(() => renderer.render(shown, camera)); } finally { g.attributes = {}; g.dispose(); } if (full() || performance.now() - t0 > SLICE() * (L.length ? 1 : 0.5)) { await rest(); if (W.dead || W.enough) return; t0 = performance.now(); } }      // (as many lots as the picture has room for: it was one a picture, however small)
}
async function drawAside(draw, long, wait, stop = null) {      // (long: how long at a time, asked again each time: it may change. stop: says when it's not wanted any more)
  let t0 = performance.now(); const rest = async () => { await wait(); t0 = performance.now(); };      // (a new picture's a new start, whoever it was that waited for it)
  try { const kids = scene.children.slice(), was = new Map(), lit = (o) => { let l = false; o.traverse(x => { if (x.isLight) l = true; }); return l; };
    const all = kids.filter(o => (o.visible || o.userData.drawAhead) && !lit(o)), todo = all.filter(o => !drawnAside.has(o)), back = () => { for (const [o, v] of was) o.visible = v; was.clear(); scene.matrixWorldAutoUpdate = true; };      // (as it was found just before: the rest of the house is being got on with in between)
    // (what's got lights in it is there in every one of these pictures, so all of it went up with the very first: 24 MB at Tewkes. It's sent first, in small pieces)
    if (waiting() && renderer.xr.isPresenting) for (const o of kids) if (o.visible && lit(o)) { await sendPics(o, rest); if (W.dead || W.enough) return; await sendShapes(o, draw, rest); if (W.dead || W.enough) return; }
    scene.updateMatrixWorld();
    // (part: a big thing's done some of its pieces at a time, the rest of them out of the picture meanwhile. L: what there is of it still to do)
    let part = null;
    while (todo.length || part) { const some = new Set(), culled = [], out = [], much = piece(1.2e6), few = waiting() && renderer.xr.isPresenting; let n = 0;
      if (part) { some.add(part.o); } else do { const o = todo.shift(), z = sizeOf(o); if (few && z > much * 1.5) { const L = []; o.traverse(x => { if (x.isMesh || x.isPoints || x.isLine || x.isSprite) L.push(x); }); if (L.length > 1) { if (n) { todo.unshift(o); break; } part = { o, L }; some.add(o); break; } } some.add(o); drawnAside.add(o); n += z; } while (todo.length && some.size < 6 && n < much);
      if (part) { const now = new Set(); let m = 0; do { const x = part.L.shift(), g = x.geometry; now.add(x); m += g && g.attributes.position ? drawBytes(g) : 0; } while (part.L.length && m < much && now.size < 24); part.o.traverse(x => { if ((x.isMesh || x.isPoints || x.isLine || x.isSprite) && !now.has(x)) { out.push([x, x.layers.mask]); x.layers.mask = 0; } }); }
      if (few) for (const o of some) { await sendPics(o, rest); if (W.dead || W.enough) return; await sendShapes(o, draw, rest); if (W.dead || W.enough) return; }
      for (const o of all) { was.set(o, o.visible); o.visible = some.has(o); } scene.matrixWorldAutoUpdate = false;
      for (const o of some) o.traverse(x => { if (x.frustumCulled) { x.frustumCulled = false; culled.push(x); } });
      try { draw(() => renderer.render(scene, camera)); } finally { for (const x of culled) x.frustumCulled = true; for (const [x, m] of out) x.layers.mask = m; back(); }
      if (part && !part.L.length) { drawnAside.add(part.o); part = null; }
      if (performance.now() - t0 > long() || full()) { await rest(); if (W.dead || W.enough || (stop && stop())) return; } } } catch (e) { console.warn('warm: batches', e); }
}
// (your hands, drawn once in this house's light, with their shadow, and the ring, line and glow that show what they're pointing at. They're the ones you've got in the hallway: lent for the one drawing, and given straight back)
function handsSeen(draw) {
  const L = Object.values(player.ctrlHands || {}).filter(h => h && h.ready).map(h => [h.root, h.root.parent, h.root.visible]); if (!L.length) return; const band = APP.ui && APP.ui.band, watch = band && band.ahead ? band.ahead() : null, wore = !!watch && watch.visible;      // (and your watch, that's on the left one)
  const lit = (o) => { let l = false; o.traverse(x => { if (x.isLight) l = true; }); return l; }, mine = player.reach ? player.reach.made.filter(o => o.parent === scene).map(o => [o, o.visible]) : [], off = scene.children.filter(o => o.visible && !lit(o)), culled = [], cast2 = [];
  try { for (const o of off) o.visible = false; for (const [o] of mine) o.visible = true; if (watch) watch.visible = true; for (const [r] of L) { scene.add(r); r.visible = true; r.traverse(x => { if (x.frustumCulled) { x.frustumCulled = false; culled.push(x); } if (x.isSkinnedMesh && !x.castShadow) { x.castShadow = true; cast2.push(x); } }); } draw(() => renderer.render(scene, camera)); }
  finally { for (const x of culled) x.frustumCulled = true; for (const x of cast2) x.castShadow = false; if (watch) watch.visible = wore; for (const [r, p, v] of L) { r.visible = v; if (p) p.add(r); else scene.remove(r); } for (const [o, v] of mine) o.visible = v; for (const o of off) o.visible = true; }
}
// READY FOR YOU: with the hallway still up and everyone in, everything your first picture of the house needs is made and sent:
// the family (their shapes, pictures and shadows), and your hands as they look in this house's light. So the first picture is
// as quick as any other
// REHEARSED: the first time the browser runs any piece of the game it's slow at it (it only makes fast code of what it's seen run a few
// dozen times), so the first pictures used to take two or three times as long as the rest. So the house is lived in for a moment first,
// unseen, behind the hallway: everyone moving, the doors, the physics, the lot, looked at from the start spot all the way round. Then
// everyone goes all floppy for a few pictures, as they do when you grab one of them, so that isn't slow the first time either; and
// they're stood back where they were
// (after the first house the browser knows the game by heart: half as long does)
const REHEARSE = APP.rehearsed ? 12 : 26, FLOP = APP.rehearsed ? 7 : 14, rehCam = camera.clone(false); XM.rehearsed = [];
// (what can be practised before there's anybody in the house, and what can't)
const ALONE = [(d) => player.update(d, G.time), (d) => items.update(d), (d) => physics.step(d, false), (d) => { if (teddy) teddy.update(d); if (life) life.update(d); }, (d) => room.update && room.update(d), (d) => { lit.tick(d, cast, room.floorAt, driving && driving.cars); if (eve) eve.tick(d, driving); }, () => items.keepUp()];
const ONCE = APP.rehearsed ? [] : [...ALONE, updateCast, (d) => details && details.update(d), () => renderer.xr.isPresenting && APP.ui && APP.ui.late(), () => renderer.xr.isPresenting && player.reach && player.reach.practise()];
// (PRACTISED WHILE THE CHIP'S BUSY. The house's pictures go to the chip so much a picture, a couple of seconds of it with little else to do, and all of this used to wait till the end of that, with you at the door. So what can be is begun beside
//  them, or while you're at the cards: sums only, nothing's drawn, one piece a picture and never two, in its turn with everything else that's going on; the first go at each, the long one, when you're stood still. Four times round. Whatever's not had
//  its first go by the time everybody's in has it then, as it always did)
let onStage = false; async function practise() {
  if (!ONCE.length) return; const no = () => W.dead || W.enough || onStage; if (!renderer.xr.isPresenting) { while (!renderer.xr.isPresenting) { if (no()) return; await nextFrame(); } await sleep(1500); }      // (just put the headset on: the hallway has its first moments to itself)
  for (let n = 0; n < 4; n++) for (const f of ALONE) { if (n) { await nextFrame(); await step(); } else await still(); if (no() || !renderer.xr.isPresenting) return; const say = Character.sayGate, lock = player.menuLock; Character.sayGate = () => false; player.menuLock = true;
    try { f(1 / 72); } finally { Character.sayGate = say; player.menuLock = lock; } if (!n) ONCE.splice(ONCE.indexOf(f), 1); }
  PM('practised');
}
let gripped = null; async function rehearse(aside, REHEARSE) { onStage = true;
  const D = details && details.D, face = () => !!(D && D.mirrors && D.mirrors.some(go => go())), FL = Math.min(FLOP, REHEARSE), U = APP.ui && APP.ui.made && APP.ui.W ? APP.ui : null;      // (face: one side of what the oven and the telly reflect, in place of a look round. They used to be drawn over your first two seconds in here)
  const tuck = () => { if (waiting() && APP.ui && APP.ui.band) APP.ui.band.watch.visible = false; };      // (what's practised puts your watch on: not in the hallway)
  const gap = () => (waiting() && APP.wait.choosing ? breath() : nextFrame());      // (still at the cards: not till the chip's done with the last one. At the door, waiting for it to open: straight on with the next)
  const say = Character.sayGate, lock = player.menuLock, were = []; Character.sayGate = () => false; player.menuLock = true;
  // (the very first go at any of it takes several times as long as the next. All of it in one picture was a tenth of a second with the hallway stopped, just as the door's about to open: so the big pieces are each run once on their own first, a picture apiece: ONCE)
  // (the last card's in, so it's only the door you're waiting for: once all the way round and a few floppy ones is what the game needs, as it is for a second house. It used to be three times round, a second or more of standing there; each round's no quicker after the first six or so)
  const LEAST = 13, door = () => AHEAD && waiting() && !APP.wait.choosing, flops = (c) => (c.state === 'idle' || c.state === 'enter') && !c.seated && c.rag.mode === 'anim' && c.active !== false, limp = (c) => { were.push([c, c.rag.root.x, c.rag.root.z, c.rag.yaw, c.hits, c.state, c.stateT]); c.grabbed(); }; let flop = -1;      // ('enter': just come in, about to say hello. Everybody is, the first time)
  let last = 9;      // (how long the last look round took: two halves that'd make this picture late between them go in one each, and it's no slower for it)
  try { while (ONCE.length) { if (W.dead || W.enough) break; ONCE.shift()(1 / 72); tuck(); await gap(); }
    for (let k = 0; k < REHEARSE && !W.dead && !W.enough && !(k >= LEAST && flop >= 0 && k - flop >= 5 && door()); k++) { const t0 = performance.now();
    if (flop < 0 && (k === FLOP || (k >= 8 && door()))) { flop = k; const c = cast.find(flops); if (c) { limp(c); gripped = physics.grip(c.rag.parts.lArmL || c.rag.parts.chest); } } else if (flop >= 0 && k === flop + 2) { if (gripped) gripped(); gripped = null; for (const c of cast) if (flops(c)) limp(c); }      // (one of them held by the arm for two pictures, the way your own hand will, then the rest of them limp as well. While you've hold of somebody the physics goes about it another way (physics.js, even), and in this house that had never been run till you first took hold)
    frame(1 / 72); tuck(); if (!k) await gap(); rehCam.position.set(room.start.x, player.floorY + 1.6, room.start.z); rehCam.rotation.set(-0.1, room.start.yaw + k * Math.PI / 4, 0, 'YXZ'); if (!k) stereo.ahead(scene, rehCam); if (U) for (let i = 0; i < 4; i++) U.gap(rehCam.position, Math.sin(k + i), Math.cos(k + i), 1.05); if (k < 3) await stoodStill(); else if (waiting() && ((APP.wait.steady.moving && APP.wait.choosing) || performance.now() - t0 + last > 11)) await gap(); const t1 = performance.now(); if (k >= (door() ? 6 : FL) || !face()) into(aside, () => stereo.through(scene, rehCam)); last = performance.now() - t1;      // (the first few are far the slowest: half in one picture, half in the next. All of them, if you're moving about at the cards: standing still, only the ones that need it)
    XM.rehearsed.push(+(performance.now() - t0).toFixed(1)); if (W.at) W.at(0.96 + 0.04 * (k + 1) / REHEARSE); await gap(); } }
  catch (e) { console.warn('rehearse', e); }
  finally { if (gripped) gripped(); gripped = null; Character.sayGate = say; player.menuLock = lock; if (!W.dead) for (const [c, x, z, yaw, hits, st, t] of were) { c.grabbedBy = 0; c.hits = hits; c.pendingLine = null; onFeet(c, x, z, yaw); c.state = st; c.stateT = t; } }
  for (let i = 0; i < 240 && !W.dead && !W.enough && face(); i++) await breath();
  // (every door's handle found now, not one a picture as you walk in: reach.js)
  const R = player.reach; if (R) { R.ready(); for (let t = performance.now(); R.todo.length && !W.dead && !W.enough;) { R.ready(); if (performance.now() - t > (waiting() ? 2 : 5)) { await breath(); t = performance.now(); } } }
}
// THE GAME ITSELF, OPENED BEHIND THE HALLWAY TOO: what Nan wants picked and put out, its signs and its lights painted, or everybody lined up on
// the lawn. All that used to land on your very first picture of the house. What's said and what pops up as it starts is kept back, and comes out
// once you're stood there, one a picture (openTick). Its clock only runs while you're playing
let opening = null;
function openAhead() {
  if (!mode || !mode.start || mode.started || wantStart || (SEL.mode === 'hangry' ? pending.has('joan') : pending.size)) return;
  const kept = [], hold = (o, k) => { const own = Object.prototype.hasOwnProperty.call(o, k), was = o[k]; o[k] = (...a) => { kept.push(() => o[k](...a)); return true; }; return () => { if (own) o[k] = was; else delete o[k]; }; };
  const back = [hold(hud, 'toast'), hold(hud, 'tip'), hold(game, 'sfx'), ...cast.map(c => hold(c, 'say'))]; game.vr = APP.ui || null; try { startMode(); } finally { for (const f of back) f(); } opening = kept;
}
function openTick() { const f = opening.shift(); if (!opening.length) opening = null; if (f) try { f(); } catch (e) { console.warn('opening', e); } }
// (in two halves. nearly(): all that can be got on with whichever game it is, while you're still at the cards. Then ready(): the game itself, and a last look round)
let half = null, open1 = false; const nearly = () => half || (half = getReady().catch(e => { if (!W.dead) console.warn('nearly', e); }));
async function ready() { if (!renderer.xr.isPresenting) return; await nearly(); if (W.dead) return; const aside = asideTarget();
  try { if (!open1) { await drawAside((fn) => into(aside, fn), SLICE, restChip); await stoodStill(); openAhead(); await stoodStill(); await rehearse(aside, 8); } PM('rehearsed'); }
  catch (e) { console.warn('ready', e); } finally { aside.dispose(); allDown(); if (!renderer.xr.isPresenting) game.vr = null; } }
async function getReady() {
  PM('ready'); const aside = asideTarget(); if (APP.ui && APP.ui.band) APP.ui.band.ahead();      // (your watch goes on now, so it's got ready along with the hand it's on)
  try { for (const ch of Object.values(player.ctrlHands || {})) if (ch && ch.ready) { renderer.compile(ch.root, camera, scene); await step(); }
    await Promise.race([bringing, without]); await getOn(() => !W.enough, SLICE); PM('left-done');
    // (which walls hide what's worked out here, before the door opens: occlude.js)
    if (stereo && stereo.hide !== false) { const w = scene.userData.walls || (scene.userData.walls = new Walls()); while (!w.done && !W.dead && !W.enough) { w.work(scene, Math.min(waiting() && !APP.wait.choosing ? 12 : 4, SLICE())); await step(); } } PM('walls');
    if (SEL.test && APP.ui && APP.ui.made && APP.ui.W) try { const { TestRoom } = await import('./testroom.js'); if (!W.dead) await TestRoom.make(APP.ui, game); } catch (e) { console.warn('test room', e); }      // (its board: in with the rest, so it's drawn ahead too)
    await quality.readyShadows(step); if (sharps.length) await Promise.race([Promise.all(sharps), orOver(W, W.early ? 4000 : 600)]);
    await drawAside((fn) => into(aside, fn), SLICE, restChip); await stoodStill(); handsSeen((fn) => into(aside, fn)); PM('sent'); if (W.at) W.at(0.96);
    for (let i = 0; i < 300 && W.settled && !W.early && !decided && !W.dead; i++) await sleep(15);      // (the last card's in: which game it is is being seen to this moment)
    const known = !W.settled || decided; await stoodStill(); if (known && SEL.mode === 'hangry') { openAhead(); await stoodStill(); } readyAside(); await stoodStill(); await rehearse(aside, REHEARSE); if (known && SEL.mode !== 'hangry') openAhead(); open1 = known; APP.rehearsed = APP.gotReady = true; PM('nearly'); } finally { aside.dispose(); }
  spareTime().catch(e => { if (!W.dead) console.warn('spare time', e); });
}
// (EVERYTHING'S READY, AND YOU'RE STILL AT THE CARDS: the odd jobs that would come up in the first few minutes you're in there, a sliver between two pictures of the hallway. How far out everybody's clothes come, how big each
//  loose thing is, the lever and the sat nav in the cars, and what's solid in the house. The moment the last card's pressed it stops where it is, and the rest's done once you've been in a while, as it always was)
async function spareTime() {
  const on = () => !W.dead && waiting() && APP.wait.choosing; await sleep(300);
  for (const c of cast) { if (!on()) return; if (c.rag.mesh) await shapeSoon(c.rag, step); }
  while (on() && boxNext(game)) await step();
  if (on() && driving && !driving.early) await driving.ahead();
  while (on() && !solid.done) { solid.tick(Math.min(1.5, SLICE())); await another(); }
  while (on() && solid.done && !floor.lay(Math.min(1.5, SLICE()), game)) await another();
  if (!W.dead) PM('spare-time');
}
// (the headset's cards: in the house before its shaders are built, so theirs are too)
if (await Promise.race([APP.canVR(), sleep(1500)])) cardsNow();      // (painted a card at a time, behind the menus)
if (APP.ui) { await Promise.race([APP.ui.here, sleep(4000)]); APP.ui.join({ scene, camera, player, room, setPaused, isPaused: () => paused, replay: () => replay(), placing: () => !!W.place || held, special: () => !!hero && hero.special(0, true), hopTo: (x, z) => putAt({ x, z, yaw: Math.atan2(-player.fwd.x, -player.fwd.z) }) }); }
PM('light'); const lightCome = () => lit.dress(scene, step).then(() => W.dead ? false : lit.use(scene, room, { step, fade: APP.world === null || hid() ? 0 : 0.8 })).catch(e => console.warn('light', e)); const outCome = () => W.dead || lit.outside(scene, { step, fade: APP.world === null || hid() ? 0 : 0.8 }); const LIGHTIN = (lit.here() ? lightCome() : lit.come().then(ok => ok && !W.dead && lightCome())).then(outCome);      // (worked out aside while the shaders are built, and waited for before any shape goes to the chip. It's nearly always here by now. If it isn't nobody waits for it: it's faded up when it comes. Then the same out of doors)
PM('warmup');
const seenIn = () => PHONE && quality.postOn() && !renderer.xr.isPresenting, asSeen = (fn) => (seenIn() ? look.aside(fn) : fn());      // (a phone: into the picture the house is really drawn in. look.js)
async function warmUp(again = false) {
  warming = true; if (window.__early) window.__early.push(renderer.info.programs.length); await AHEADSH;
  let aside = null; const yieldF = async () => { if (hid()) return restChip(); if (AHEAD && W.early) return feed(); await nextFrame(); await step(); }, long = () => (hid() ? SLICE() : W.early ? 14 : 30);
  const warmDraw = (fn) => (seenIn() ? look.aside(fn) : !first || renderer.xr.isPresenting ? into(aside || (aside = asideTarget()), fn) : fn());
  if (quality.postOn()) try { look.rich = await richMaterials(scene, renderer, again && look.rich ? { was: look.rich, yieldF } : { envTex: roomEnvTex(), yieldF }); } catch (e) { console.warn('warm: materials', e); }      // (before the shaders are built: they change them)
  try { settleMaterials(scene); } catch (e) { console.warn('warm: kinds', e); }      // (each kind of thing its own copy of a shared material: perf.js. Before the shaders are built)
  // (your VR hands aren't in the house until you're in the headset: their shader's built now, so entering VR builds nothing)
  try { for (const ch of Object.values(player.ctrlHands || {})) if (ch && ch.ready && !ch.root.parent) { const v = ch.root.visible; ch.root.visible = true; renderer.compile(ch.root, camera, scene); ch.root.visible = v; } } catch (e) { console.warn('warm: hands', e); }
  // (a headset's first house: its pictures begin to go to the chip now, beside the shaders. They used to wait till every shader was made, and the shapes till every picture had gone: each of them alone, with most of every picture of the hallway to spare. The door opened seconds later for it)
  const BESIDE = AHEAD && !!W.settled && !again, PIX = BESIDE ? picsAhead(yieldF).catch(e => { if (!W.dead) console.warn('warm: pictures', e); }) : null;
  try { player.rig.updateMatrixWorld(true);
    // (a piece of the scene at a time, with the scene's own lights, so the loading screen keeps moving between shaders)
    const each = kindsIn(new Set());
    let t0 = performance.now(); for (const o of hid() || W.early ? bits(scene).flatMap(each) : bits(scene)) { renderer.compile(o, camera, scene); if (performance.now() - t0 > long() || full()) { await yieldF(); t0 = performance.now(); } }
    PM('compiled'); await Promise.race([renderer.compileAsync(scene, camera), orOver(W, 12000)]); PM('linked'); } catch (e) { console.warn('warm: compile', e); }
  if (lit.near()) await Promise.race([LIGHTIN, orOver(W, 2500)]);
  await by('the pictures of things', W, things.pictures());      // (a phone: they came while the house was being built. Nothing's been drawn, or given to the graphics chip, before this)
  const shapesGo = async () => { if (AHEAD) try { for (let i = 0; i < 400 && names(); i++) await feed(); } catch (e) { if (W.dead) throw e; console.warn('warm: names', e); } PM('warm-geo'); await drawAside(warmDraw, long, yieldF); PM('shapes-gone'); }, GEO = BESIDE ? shapesGo() : null; if (GEO) GEO.catch(() => {});      // (BESIDE: its shapes, and every way of drawing it, beside the last of its pictures)
  if (BESIDE) practise().catch(e => { if (!W.dead) console.warn('practise', e); });
  lp(87); PM('warm-tex'); if (PIX) await PIX;
  try { const texs = new Set();
    scene.traverse(o => { picsOf(o, texs); });
    if (scene.background && scene.background.isTexture) texs.add(scene.background);
    let t0 = performance.now(); for (const t of texs) { if (t.isRenderTargetTexture || t.isVideoTexture) continue; if (hid() || W.early) await sendPic(t, yieldF); else try { renderer.initTexture(t); } catch (e) {} if (full() || performance.now() - t0 > (!hid() && !W.early ? 24 : hid() && W.early ? 4 : 8)) { await yieldF(); t0 = performance.now(); } }
  } catch (e) { console.warn('warm: textures', e); }
  // (the reflections in the oven glass and the TV (details): their little cube maps taken now, every shader they need built)
  PM('warm-refl'); if (game.afterWarm) for (const f of game.afterWarm.splice(0)) try { warmDraw(f); } catch (e) { console.warn('warm: reflections', e); }
  game.afterWarm = null;
  // (GET IN SOONER: the house drawn a batch at a time, behind the loading screen, everything in it whether it's in view or
  // not, so each batch's shapes go up to the graphics chip and every way of drawing it is ready (the sun's shadow too), a
  // frame for the loading screen between batches, instead of all of it at once in the first frame)
  // (and what each shader calls its bits: asked the first time it's drawn, otherwise, and a big batch could ask for a dozen in the one picture)
  await (GEO || shapesGo());
  PM('warm-frame'); if (first && !renderer.xr.isPresenting) try { look.setEnabled(quality.postOn()); look.render(scene, camera); } catch (e) { console.warn('warm: frame', e); }
  if (aside) aside.dispose();
  lp(90); await yieldF();
}
// (a headset's first house: the family are made and the little details built at the same time as its shaders and pictures go to the chip, below)
const SIDE = AHEAD && !!W.settled, WARM = warmUp(); WARM.catch(() => {}); if (!SIDE) await WARM;
if (W.dead) throw new Error('called off');
const clock = new THREE.Clock();
setAmbience('garden', () => player.head);
const menuCam = new THREE.PerspectiveCamera(60, 1, 0.05, room.far || 120); let menuT = 0, menuSpot = 0;
// people flung or thrown never go through a wall (or a fence): each body part's move this step is tested against the level's
// tall boxes (sweep.js), and one that would cross is put back at the wall and bounced off it
const _sw = {}, _p0 = new THREE.Vector3(), _p1 = new THREE.Vector3();
function keepInside(L = everyone()) {
  for (const c of L) { const r = c.rag; if (r.mode !== 'ragdoll') { c._prevParts = null; continue; }
    const prev = c._prevParts || (c._prevParts = r.list.map(pt => new THREE.Vector3(pt.body.position.x, pt.body.position.y, pt.body.position.z)));
    r.list.forEach((pt, i) => { const b = pt.body, q = b.position; _p1.set(q.x, q.y, q.z);
      if (sweep(room, prev[i], _p1, Math.min(0.12, (pt.radius || 0.08) * 0.7), _sw, true)) { q.set(_sw.p.x, _sw.p.y, _sw.p.z); const v = b.velocity, vn = v.x * _sw.n.x + v.y * _sw.n.y + v.z * _sw.n.z; if (vn < 0) { v.x -= _sw.n.x * vn * 1.3; v.y -= _sw.n.y * vn * 1.3; v.z -= _sw.n.z * vn * 1.3; v.x *= 0.5; v.z *= 0.5; } }
      prev[i].set(q.x, q.y, q.z); }); }
}
// SMOOTHER: the family's animation in full for anyone you can see or who's near you; anyone out of view and over 5 m away
// (behind you, in another room) is moved every other picture instead, or over 10 m away, too far off for their shadow to be seen either, one in three at sixty a second and one in four in a
// headset (never more than a fifteenth of a second at once), with the time saved up, so they walk and turn exactly as far; and the very picture they come into view they're brought up to date.
// In view but wholly behind a wall as it was last drawn (stereo.js), or a speck sixty metres off: every other one. In a headset, somebody close by indoors but round behind you: outofeye.js. Nobody you can see is ever touched, nor anyone flying, being carried or getting up
const _cfr = new THREE.Frustum(), _cpm = new THREE.Matrix4(), _csp = new THREE.Sphere(); let castTick = 0, uiTick = 0;
function updateCast(dt) {
  castTick++;
  const xr = renderer.xr.isPresenting, cam = xr ? renderer.xr.getCamera() : camera, few = dt < 0.0155 ? 4 : dt < 0.021 ? 3 : 2, now = performance.now();
  _cpm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _cfr.setFromProjectionMatrix(_cpm); _csp.radius = xr ? 3 : 1.8;
  for (let i = 0; i < cast.length; i++) { const c = cast[i], r = c.rag; let far = 0, seen = false, away = 0;
    let full = r.mode !== 'anim' || !r.mesh || (carrier && carrier.who === c) || c.glide;
    if (!full) { const dx = r.root.x - player.head.x, dz = r.root.z - player.head.z; far = dx * dx + dz * dz; if (xr && far < 100) away = roundBehind(c, far, game, _cfr, few, glassy); full = far < 25 && !away; }
    if (!full && !away) { _csp.center.set(r.root.x, (FLOOR.at ? FLOOR.at(r.root.x, r.root.z) || 0 : 0) + 0.9, r.root.z); seen = _cfr.intersectsSphere(_csp); full = seen && far < 3600 && !(now - r.mesh.behindAt < 24); }
    const acc = (c._lodDt || 0) + dt;
    if (full || (castTick + i) % (away || (seen || far < 100 ? 2 : few)) === 0 || acc > 0.07) { c._lodDt = 0; c.update(Math.min(acc, 0.1), ctx); } else { c._lodDt = acc; if (!seen) rest(r); } }
}
// THE WIND (wind.js): its clock; the draught (a door to the garden open: the indoor plants stir) and the Christmas tree's
// shiver when someone brushes past it
const OUTER_DOOR = /front door|back door|french|patio|garden door|side door|conservatory/i, _tn = { x: 0, z: 0, r: 0.6, k: 0 };
let draughtT = 0, draught = 0;
function windTick(dt) {
  if ((draughtT -= dt) <= 0) { draughtT = 0.5; draught = 0; for (const d of room.doors || []) if (d && d.isOpen && OUTER_DOOR.test(d.name || '')) { draught = 1; break; } }
  let nk = 0; const tr = room.tree;
  if (tr) { _tn.x = tr.x; _tn.z = tr.z;
    const near = (x, z, moving) => { if (!moving) return; const d = Math.hypot(x - tr.x, z - tr.z); if (d < 1.3) nk = Math.max(nk, 1 - d / 1.3); };
    near(player.head.x, player.head.z, runSpeed > 0.3); for (const c of cast) near(c.rag.root.x, c.rag.root.z, c.state === 'walk' || c.rag.mode !== 'anim'); }
  _tn.k = nk; updateWind(dt, { draught, nudge: tr ? _tn : null });
}
function frame(simDt) {
  if (extras && extras.inside) return extras.inside.frame(simDt, paused || held);      // (Tommy's headset: the house is asleep while it's on you. extras/headset.js)
  const dt0 = (simDt ?? Math.min(clock.getDelta(), 0.05)) * (window.__timeScale || 1) * (dream ? dream.slow : 1), pace = extras ? extras.pace : 1, dt = pace === 1 ? dt0 : Math.min(0.06, dt0 * pace);      // (developer mode's slow motion; the dream's. pace: a sugar rush, everything going faster but the clock on it, and you in a headset: extras/sugar.js)
  if (!(paused || held) || simDt != null) band.update(dt0); carols.update();
  const xr = renderer.xr.isPresenting;
  if (xr && vrFirst) { vrFirst = false; PM('vr-frame'); }
  if (xr) comfortTick(simDt == null ? Math.min(0.05, dt0) : dt0);
  if (xr && W.place) W.place();      // (just come in: stood on the start spot, facing the right way)
  else if (opening && !(paused || held) && !waiting()) openTick();
  look.setEnabled(quality.postOn());
  // (paused: nothing moves. In a headset you can still look round and see your hands: the picture always follows your head)
  if ((paused || held) && simDt == null) { if (xr && APP.ui) APP.ui.late(); look.render(scene, camera); return; }
  G.time += dt;
  // waiting on the ready screen: a slow look round the house
  if (!xr && !player.flatMode && simDt == null) {
    menuT -= dt; const sp = room.tommySpots || [];
    if (menuT <= 0 && sp.length) { menuT = 6; menuSpot = (menuSpot + 7) % sp.length; const s = sp[menuSpot]; menuCam.position.set(s.x, (room.floorAt ? room.floorAt(s.x, s.y) || 0 : 0) + eyes(), s.y); menuCam.userData.yaw = Math.random() * 6.28; }      // (eye height, on whatever floor's there)
    menuCam.userData.yaw = (menuCam.userData.yaw || 0) + dt * 0.08; menuCam.rotation.set(-0.1, menuCam.userData.yaw, 0, 'YXZ');
    if (menuCam.aspect !== camera.aspect) { menuCam.aspect = camera.aspect; menuCam.fov = camera.fov; menuCam.updateProjectionMatrix(); }
    room.camera = menuCam; room.update && room.update(dt); room.camera = camera; windTick(dt);
    for (const c of cast) c.update(dt, { head: menuCam.position, fwd: _a.set(0, 0, -1) });
    if (teddy) teddy.update(dt);
    look.render(scene, menuCam); return;
  }
  if (player.flatMode) updateZoom(dt);
  if (!hero && !heroing && !heroAsked && !waiting() && inSince && performance.now() - inSince > 500) { heroAsked = true; wakeHero(); } if (hero) hero.move(xr ? dt0 : dt); player.update(xr ? dt0 : dt, G.time); if (hero) hero.update(dt); if (driving) driving.update(dt); if (dream && SEL.mode === 'roam') dream.update(dt); if (traffic) traffic.update(dt); if (seein) seein.update(dt, XM.allIn); player.updateFace(dt);
  if (!(mode && mode.noEat)) for (const h of player.flatMode ? [player.flatHolder] : player.hands) { const it = h && h.held; if (!it || it.dead) continue; if (mouthGap(it) < TUNING.mouthRadius) bite(it, h); }
  if (!room.floorSeen && XM.allIn && !handsFull() && (floor.ready || (!hushed() && !(xr && (late() || !myTurn('floor')))))) room.floorSeen = solid.tick(xr ? 0.7 : 2) && floor.lay(xr ? 0.7 : 2, game);      // (sorting the house's shapes, for reaching: solid.js; and how thick the floor is: floortop.js)
  rescueFood(game, dt);      // (anything that's ended up where you can't get to it goes back on a proper spot)
  items.update(dt);
  hits(); if (xr) clout.update(dt, G.time); handsFull();
  physics.step(dt, xr && (!!gripped || player.hands.some(h => h.heldPart)));      // (one step a picture, only while you've got hold of somebody: landing, lying about and flying are as they always were)
  keepInside();
  if (room.nav) room.nav.spent = 0;
  updateCast(dt);
  if (npc) npc.update(dt); else if (!npcAsked && XM.allIn && SEL.mode === 'roam') wakeNpc(); if (!dreaming && room.park && G.time > dreamT && SEL.mode === 'roam' && !(room.indoors && room.indoors(player.head.x, player.head.z))) wakeDream();      // (straight out of the door, with the family still arriving: it's ready by the time you're over the road)
  if (life) life.update(dt);
  if (loose) loose.update(dt);
  if (tubs) tubs.update(dt); if (fight) fight.update(dt); if (antics) antics.update(dt); if (room.park && room.park.club && room.park.club.pool) room.park.club.pool.play(dt, game, touch.hint);
  if (carrier) carrier.update(dt);
  if (dt > 0) { runSpeed += (Math.min(8, Math.hypot(player.head.x - _lastHead.x, player.head.z - _lastHead.z) / dt) - runSpeed) * Math.min(1, dt * 6); _lastHead.copy(player.head); }
  // nobody walks through anybody (or you). Whoever's in the middle of something with you stands their ground: it's the other one goes round,
  // and not between the two of you either, they'd be stood in your hands
  const dz = mode && mode.dz, mateR = dz && dz.c && dz.c.rag.mode !== 'ragdoll' ? dz.c.rag.root : null, mateX = mateR ? mateR.x - player.head.x : 0, mateZ = mateR ? mateR.z - player.head.z : 0, mateL = Math.hypot(mateX, mateZ), apart = mateR && mateL > 0.3 && mateL < 1.6;
  for (let i = 0; i < cast.length; i++) {
    const a = cast[i].rag; if (a.mode === 'ragdoll' || cast[i].seated) continue;
    const dxp = a.root.x - player.head.x, dzp = a.root.z - player.head.z, dp = Math.hypot(dxp, dzp), ring = player.ring ?? 0.45;      // (ring: next to nothing while you're tiny, or they'd all slide off out of reach. extras/mincepie.js)
    if (dp < ring && dp > 1e-3 && !(cast[i].shot && player.flatMode)) { a.root.x += dxp / dp * (ring - dp); a.root.z += dzp / dp * (ring - dp); }
    if (apart && cast[i] !== dz.c && !cast[i].glide && (dxp * mateX + dzp * mateZ) > 0 && (dxp * mateX + dzp * mateZ) < mateL * mateL) { const s = (dxp * mateZ - dzp * mateX) / mateL, q = 0.52 - Math.abs(s); if (q > 0) { const m = Math.min(q, 2.2 * dt) * (s < 0 ? -1 : 1) / mateL; a.root.x += mateZ * m; a.root.z -= mateX * m; } }
    for (let j = i + 1; j < cast.length; j++) { const b = cast[j].rag; if (b.mode === 'ragdoll' || cast[j].seated) continue;
      const dx = b.root.x - a.root.x, dy = b.root.z - a.root.z, d = Math.hypot(dx, dy);
      if (d < 0.8 && !(dz && (dz.busy(cast[i]) || dz.busy(cast[j])))) { const w = cast[i].squeezing() ? cast[i] : cast[j].squeezing() ? cast[j] : null; if (w) { w.squeeze(w === cast[i] ? cast[j] : cast[i], dt); continue; } }      // (held up where there's only room for one: shoulder to shoulder, and past)
      if (d < 0.55 && d > 1e-3) { const p = (0.55 - d) / d, k = dz && dz.busy(cast[i]) ? 0 : dz && dz.busy(cast[j]) ? p : p / 2; a.root.x -= dx * k; a.root.z -= dy * k; b.root.x += dx * (p - k); b.root.z += dy * (p - k); } }
  }
  if (talk) talk.update(dt0); else if (!talkAsked && XM.allIn && SEL.mode === 'roam' && (talkT += dt0) > 3 && !hushed()) wakeTalk();
  if (teddy) { teddy.update(dt); if (xr) teddy.vrPet(player.hands); }
  // (the little details you can press with a hand right at them. The doors are reach.js's: a handle that's lit up)
  if (xr && room.doorHands) { tapHands.length = 0; for (const h of player.hands) { h._doorWas = true; if (h.door || h.extra || h.heldPart) h._detWas = true; else tapHands.push(h); } pressHigh(player, details, tapHands); room.doorHands(tapHands); }
  // (Michael's sit-downs are life.js's now, with everyone else's: michaelSits no longer runs)
  if (mode && !G.over) mode.update(dt);
  placeTags();
  asideTick(renderer, xr); crumbs.update(dt); words.update(dt); tint.update(dt);
  room.update && room.update(dt); lit.tick(dt, cast, room.floorAt, driving && driving.cars); { const to = lit.inside(_a.setFromMatrixPosition(camera.matrixWorld)) ? 0 : AO0, v = look.opts.ao + (to - look.opts.ao) * Math.min(1, dt * 3); look.opts.ao = Math.abs(to - v) < 0.02 ? to : v; }      // (the corners are as dark as they really are already where the light's as it really falls, so there's nothing left to work out on the screen, and it isn't)
  if (eve) eve.tick(dt0, driving); windTick(dt); if (taps) taps.update(dt); if (moving) moving.update(dt); if (extras) extras.update(dt0); if (mum) mum.update(dt); if (tipsy) tipsy.update(dt);
  if (details) details.update(dt);
  if (detKnown) stageDetails();
  items.keepUp(); if (loose) loose.keepUp(); if (under) under.tick(); roundroom.tick(player.head, dt, !!(room.indoors && room.indoors(player.head.x, player.head.z))); if (ice) ice.tick(dt);      // (last of all: nothing's left in the floor. And which room's in the polished floors; the ice on the puddles)
  setListener(player.head, player.fwd, _b.set(0, 1, 0).applyQuaternion(camera.getWorldQuaternion(_q)));
  if (player.flatMode && (++uiTick % 3 === 0 || simDt != null)) updateTouchUI();      // (the buttons' labels and states: ten-odd times a second is plenty)
  hud.update(dt, mode); chalk(); if (notes) notes.update(dt); if (bar) bar.update(dt); if (pool) pool.update(dt); else if (!poolAsked && room.park && room.park.club && room.park.club.pool && room.park.club.pool.d < 8) wakePool();
  quality.frame && quality.frame(simDt, false, camera);
  if (stereo && renderer.xr.isPresenting && scene.userData.home) (farCopies || (farCopies = new Far(renderer, scene))).step(player.head, cast);      // (lighter copies of what's in the house, for when you're right across the park: farcopy.js)
  if (xr && APP.ui) APP.ui.late();
  if (glassy) glassy.update(dt);      // (you, and whoever's in the room, in the mirrors: levels/glass_live.js. Last of all: everything's where it'll be drawn)
  if (PHONE && details && details.ready && !letPicsGo(scene)) letShapesGo(scene);      // (what the chip's got and nobody's going to paint on, or look at, again: picsgo.js, shapesgo.js)
  if (simDt == null) { if (hero) hero.tilt(true); look.render(scene, camera); if (hero) hero.tilt(false); }
}
function wakeGlass() { if (glassy || W.dead) return; import('../levels/glass_live.js').then(m => { if (!W.dead) glassy = XM.glass = new m.GlassLive(game); }).catch(e => console.warn('mirrors', e)); }

// ---------------- the family arrive ----------------
// EVERYBODY'S THERE WHEN YOU ARE (the owner, 25 Dec: "i need them to be right away not a few seconds to spawn in"): they're all brought in before
// the loading screen or the hallway goes, whoever the game needs first first. On a phone they're made behind the menu, with the house (make), and
// stood in it once it's known who you are and what you're playing (comeInto). Each is skinned a step at a time (Ragdoll.pace), their shaders
// built off to the side (compileAsync). Then the photos still to take (the first time only)
// and the little details. A game that needs someone (Nan, in Feed Nan) starts its clock once they're here
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sph = new THREE.Sphere(), _cp = new THREE.Vector3();
const viewCam = () => renderer.xr.isPresenting ? renderer.xr.getCamera() : player.flatMode ? camera : menuCam;
function unseen(x, z) { if (covered()) return true; const cam = viewCam(); if (!renderer.xr.isPresenting) cam.updateMatrixWorld();      // (in a headset it's where it was for the last picture. Asked to work itself out again, it forgets where in the house you are)
  _pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  const y = room.floorAt ? room.floorAt(x, z) || 0 : 0; _sph.center.set(x, y + 0.9, z); _sph.radius = 1.1; _cp.setFromMatrixPosition(cam.matrixWorld);
  const d = Math.hypot(_cp.x - x, _cp.z - z); return d > 14 || (d > 2.5 && !_fr.intersectsSphere(_sph)); }
function freeSpot() { const list = (SEL.mode === 'fling' ? spots0 : inside.length >= 4 ? inside : spots0).slice().sort(() => Math.random() - 0.5);
  // (clear of everyone already in, and of the spots just given to the people still on their way in: two never arrive in one spot)
  const clear = (s) => !cast.some(c => Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.y) < 0.8) && !spotsGiven.some(g => Math.hypot(g.x - s.x, g.y - s.y) < 0.8) && Math.hypot(player.head.x - s.x, player.head.z - s.y) > 1.5;
  const more = SEL.mode === 'fling' ? [] : roomy, most = (L) => { let b = null, bd = -1; for (const s of L) { const d = Math.min(...cast.map(c => Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.y)), ...spotsGiven.slice(-3).map(g => Math.hypot(g.x - s.x, g.y - s.y)), 9); if (d > bd) { bd = d; b = s; } } return b; };
  const hid = (s) => clear(s) && unseen(s.x, s.y), s = list.find(hid) || more.find(hid) || list.find(clear) || more.find(clear) || most([...list, ...more]) || { x: room.start.x, y: room.start.z - 2 };      // (nowhere clear at all: the spot furthest from anybody)
  spotsGiven.push(s); if (spotsGiven.length > 12) spotsGiven.shift(); return s; }
const spotsGiven = [];
// SOMEBODY TO SEE AS YOU COME IN. They were stood anywhere in the house, so with everyone in the back rooms the first you saw of Christmas Day was
// an empty hall. Up to three of them are stood where you can see them from the front step, facing you, not in your way and not hiding each
// other. Never Nan when she's the one you've to find and feed. (a phone held upright only sees 15 degrees each side: the first goes in the middle)
const GREET = 3, _ge = new THREE.Vector3(), _gp = new THREE.Vector3(); let greetL = null;
function greetSpots() { if (greetL) return greetL; const st = room.start, f = (x, z) => (room.floorAt ? room.floorAt(x, z) || 0 : 0), fx = -Math.sin(st.yaw), fz = -Math.cos(st.yaw), L = []; _ge.set(st.x, f(st.x, st.z) + 1.6, st.z);
  for (const s of [...roomy, ...inside]) { const dx = s.x - st.x, dz = s.y - st.z, d = Math.hypot(dx, dz); if (d < 2.6 || d > 9.5) continue; const a = Math.atan2(dx * fz - dz * fx, dx * fx + dz * fz); if (Math.abs(a) > 0.6) continue; const y = f(s.x, s.y);
    if (lineBlocked(_ge, _gp.set(s.x, y + 1.5, s.y)) || lineBlocked(_ge, _gp.set(s.x, y + 1.05, s.y))) continue; L.push({ x: s.x, y: s.y, a, d, yaw: Math.atan2(-dx, -dz) }); }
  return greetL = L; }
// (a different three each time)
let greeters = null; const drawLots = () => { greeters = FAMILY_IDS.filter(id => id !== ME && !(SEL.mode === 'hangry' && id === 'joan')).map(id => [Math.random(), id]).sort((a, b) => a[0] - b[0]).slice(0, GREET).map(x => x[1]); };
function greetSpot(id, had) { if (SEL.mode === 'fling') return null; if (!greeters) drawLots(); if (!greeters.includes(id)) return null;
  let b = null, bs = 1e9; for (const s of greetSpots()) { if (had.some(g => Math.hypot(g.x - s.x, g.y - s.y) < 0.95 || Math.abs(g.a - s.a) < 0.09) || (s.d < 3.6 && Math.abs(s.a) < 0.12)) continue; const v = (had.length ? 0 : Math.abs(s.a) * 6) + Math.abs(s.d - 4.5) * 0.35 + Math.random() * 0.9; if (v < bs) { bs = v; b = s; } }
  return b; }
const greeted = [];
const stage = new THREE.Scene();
// (something taken out of the house while it waits off to the side is taken from there too: it doesn't come back in on its own)
{ const out = scene.remove; scene.remove = function (...os) { for (const o of os) if (o && o.parent === stage) stage.remove(o); return out.apply(this, os); }; }
// (the details, while they're being built: whatever a slice of building adds to the house waits off to the side, out of
// sight, while its shaders are built (compileAsync), then goes in: so nothing new stops a frame to build its shaders)
// (last: every card's been pressed, so that's the game it is. Until then it's only the likeliest, and nothing that belongs to one game alone is given out or put away)
let decided = false; function makeSure(last) { if (!last) return; decided = true; if (game.sure) { game.sure(SEL.mode === 'roam'); game.sure = null; } }
let detKnown = null, detHeld = [], detBusy = false;
function stageDetails() {
  for (const o of scene.children) if (!detKnown.has(o)) { detKnown.add(o); settleMaterials(o); if (!o.isLight && !o.isCamera && !(o.userData && o.userData.live)) detHeld.push(o); }
  if (decided && game.sure) makeSure(true);      // (LET'S GO came half way through them, and which game it is is known by now)
  // (while they're still choosing, or at the PLAY button: off to the side till this house's shaders are all there. Theirs are on that list too, and asked for before it's got to them they're made twice over, and everything stands still while they are)
  const early = PHONE && !player.flatMode && !renderer.xr.isPresenting && (W.early ? !!W.hands : !covered()); if (early) { for (const o of detHeld) if (o.parent === scene) { scene.remove(o); stage.add(o); } if (AHEADS && !AHEADS.caught()) return; }
  if (detHeld.length && !detBusy) { detBusy = true; const batch = detHeld.splice(0, waiting() || early || (PHONE && detHeld.length > 8) ? detHeld.length : 1).filter(o => o.parent === scene || o.parent === stage);      // (one thing at a time: a browser that can't build shaders on its own threads waits for each in turn, a short stop each)
    for (const o of batch) { scene.remove(o); stage.add(o); }
    const vis = batch.map(o => o.visible); for (const o of batch) o.visible = true;
    const these = { traverse(f) { for (const o of batch) o.traverse(f); }, traverseVisible(f) { for (const o of batch) o.traverseVisible(f); } }, p = early ? oneByOne(these, () => !W.dead, Object.assign(() => false, { turn: atRest })) : PHONE && !covered() ? oneByOne(these, () => !W.dead) : shadersFor(stage); batch.forEach((o, i) => { o.visible = vis[i]; });      // (the shaders are listed straight away: then they're left to build. On a phone that's playing, one to a picture, and what each calls its things is asked for before it's seen)
    Promise.race([p, sleep(8000)]).catch(() => {}).then(async () => { let n = 0; for (const o of batch) { if (o.parent === stage) { stage.remove(o); scene.add(o); } if (PHONE && !early && !W.dead && batch.length > 8 && (n += 1e5 + sizeOf(o)) > 5e5) { n = 0; await nextFrame(); } } detBusy = false; }); }      // (a lot of them made before you were in: a few a picture, or their shapes would all be sent in the one)
  if (details && details.ready && !detHeld.length && !detBusy) detKnown = null;
}
// WHAT'S LEFT (the little details, and everyone's grip on the things they might hold): got on with while you're still choosing, on the
// ready screen and behind the headset's hallway, so none of it's left to do in the first moments you're stood in the house
async function getOn(on, ms) {
  for (;;) { if (W.dead || !on()) return; let more = false; if (details) { details.D.calm = waiting(); if (details.D.calm && details.big) { await still(); if (W.dead || !on()) return; } }      // (one of the long ones: when you're stood still, and on its own)
    if (details && !details.ready) { details.build(typeof ms === 'function' ? ms() : ms); more = true; } else if (life && life.habits && life.habits.fitSome(typeof ms === 'function' ? ms() : ms)) more = true;
    if (detKnown) { stageDetails(); more = true; } if (!more) return;
    if (W.at && details && waiting()) W.at(pending.size ? 0.5 + 0.1 * details.done : Math.min(0.95, 0.85 + 0.1 * details.done)); await (waiting() ? step() : nextFrame()); }
}
// (where every door's handle is, and which walls hide what's behind them: sums and nothing else, so they're done as soon as the last of the details is in, beside the shapes going to the chip. They were kept till everybody was in, and by then you were waiting at the door)
async function handles() { const R = player.reach; if (!R || W.dead) return; do { R.ready(); await step(); } while (R.todo.length && !W.dead); }
async function hiders() { if (!AHEAD || !stereo || stereo.hide === false || W.dead) return; const w = scene.userData.walls || (scene.userData.walls = new Walls()); while (!w.done && !W.dead) { w.work(scene, Math.min(4, W.early ? 5 : SLICE())); await step(); } }
const sharps = [], made = new Map();      // (whoever's been made, waiting off to the side to come in: id -> what comeInto needs)
async function make(id, again = false, early = false) {      // (early: got ready before the last card, so there's no harm in leaving them for now)
  if (early) await still();      // (skinning somebody is one long job: when you're stood still)
  const s0 = room.start; let gone = false;
  const c = new SquadMember(scene, room, physics, id, [s0.x, s0.z, Math.random() * 6], gameStub);
  c.fam = FAMILY[id];
  const held = [c.prop, c.stick && c.stick.mesh].filter(Boolean); c.rag.group.visible = false; for (const o of held) o.visible = false;
  fetchModel(FAMILY[id].model).catch(() => { gone = true; });      // (it couldn't be fetched? Then it's asked for once more, and if that's no good everybody else comes in without them. They all used to stand waiting forty seconds for the one)
  W.coming.set(id, performance.now()); for (const t = performance.now(); !c.rag.mesh && performance.now() - t < 40000;) { if (gone && AHEAD) { c.dispose(); if (again) throw new Error('no model: ' + id); return make(id, true, early); } if (W.dead || (early && W.alone)) { c.dispose(); return null; } await (covered() ? sleep(4) : nextFrame()); } W.coming.delete(id);      // (their model downloaded and skinned)
  shadowOn(c);
  const sharp = famtex.settle(FAMILY[id].model, renderer, pause).catch(() => {}); if (SIDE) sharps.push(sharp); else await Promise.race([sharp, sleep(covered() ? 400 : 1500)]);      // (at full size straight away, if the big pictures are here; but nobody's kept outside for it. Got ready behind the headset's cards, the next one's made meanwhile: they're all waited for together, in getReady)
  // (a computer: their pictures aren't packed for the chip as a phone's are, and there's up to 96 MB of them each. They went when somebody was first in view: a stop for each of them, and if they
  // were all in before you'd pressed PLAY, a stop of up to a second for the lot as you first saw the room. So they're sent first, a strip a picture
  // (a whole one while it's still the ready screen), and whoever's next is got on with meanwhile)
  const pics = new Set(); c.rag.group.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) for (const k of ['map', 'normalMap']) if (m[k] && bigPic(renderer, m[k])) pics.add(m[k]); });
  scene.remove(c.rag.group); stage.add(c.rag.group); c.rag.group.visible = true; settleMaterials(c.rag.group);
  c.rag.group.traverse(o => { if (o.isBone && !o.children.length) o.visible = false; });      // (a bone's never drawn, and there are over a thousand of them between everyone: three.js needn't look through them for something to draw. They still move)
  return { c, held, pics, built: shadersFor(stage).catch(() => {}) };
}
async function arrive(id) {
  const m = made.get(id) || await make(id); made.delete(id); if (!m) return;
  const come = () => comeInto(id, m); if (!m.pics.size && !comers) return come();
  comers = (comers || Promise.resolve()).then(come).catch(e => { console.warn('arrive ' + id, e); pending.delete(id); }).then(inAt);
}
let comers = null;
async function comeInto(id, { c, held, pics, built }) {
  if (W.dead) { c.dispose(); return; }
  // (they react to whoever's hitting them: you)
  const hb = HIT_BY[id] && HIT_BY[id][ME]; if (hb && hb.length) c.banks = { ...c.banks, hit: hb.concat(c.banks.hit || []).slice(0, hb.length + 1), slap: hb };
  for (const t of pics) try { await picInStrips(renderer, t, pause, () => ((player.flatMode && !APP.cover) || waiting() || renderer.xr.isPresenting ? 16 : Infinity)); } catch (e) { if (!W.dead) console.warn('pictures ' + id, e); }
  await Promise.race([built, orOver(W, 20000)]); stage.remove(c.rag.group); scene.add(c.rag.group);
  await pause(); if (W.dead) { c.dispose(); return; }
  const g = covered() ? greetSpot(id, greeted) : null; if (g) { greeted.push(g); spotsGiven.push(g); } const s = g || freeSpot(); c.rag.placeAt(s.x, s.y, g ? g.yaw : Math.random() * 6); try { c.rag.sync(); } catch (e) {}
  makeTag(c); for (const o of held) o.visible = true;
  cast.push(c); pending.delete(id);
  if (player.cast !== cast && !player.cast.includes(c)) player.cast.push(c);      // (Feed Nan keeps its own list of who you can grab)
  if (life) try { life.attach(c); } catch (e) { console.warn('life attach', e); }
  if (mode && mode.join) try { mode.join(c); } catch (e) { console.warn('join', e); }
  if (wantStart) startMode();
}
let wantStart = false;
function startMode() {
  if (!mode || !mode.start || mode.started) return;
  const need = SEL.mode === 'hangry' ? !pending.has('joan') : SEL.mode === 'fling' ? cast.length > 0 : true;
  if (need) { wantStart = false; mode.start(); return; }
  if (!wantStart) hud.toast(SEL.mode === 'hangry' ? "🍫 Nan's just coming in…" : '👪 The family are just coming in…', 3);
  wantStart = true;
}
XM.pending = pending; game.pending = pending; XM.steps = STEPS;
let allHere; const peopleIn = new Promise(r => { allHere = r; }); peopleIn.then(() => famtex.go());
// (how far along, for the hallway's lights: half of them for the house, then one more for each of the family, then the last bits. In from
// the ready screen the house is done, so it's nearly all family)
W.far = () => { const f = 1 - pending.size / ORDER.length; return first && !W.hall ? 0.85 * f : 0.5 + 0.35 * f; }; const inAt = () => { if (W.at) W.at(W.far()); else if (APP.cover) lp(90 + 10 * (1 - pending.size / ORDER.length)); };
// (a phone: all of that went on behind the menu, for whoever you were last time. Now LET'S GO's been pressed, and it's known who you are and what you're playing)
// (a headset: the same, behind the title page and the cards in the hallway, and further. The little details are the same whoever you are, so they're next; the first card says
// who you are, and everybody else comes in while you're still on the others; then nearly(), below. Which game it is comes last: settle())
if (W.settled) { W.up = true; PM('family-ahead'); const came = new Map(ORDER.map(id => [id, fetchModel(FAMILY[id].model).then(() => id, () => id)])); let on; const alone = new Promise(r => { on = r; });      // (whoever's come down first is made first)
  const kin = (async () => { while (came.size && !W.dead) { const id = await Promise.race([...came.values(), alone]); if (!id) break; try { const m = await make(id, false, true); if (m) made.set(id, m); } catch (e) { console.warn('ahead ' + id, e); if (W.dead) throw e; } came.delete(id); } })();
  // (somebody whose files have stopped coming: once all the rest's done and every card's been picked, five seconds of nothing coming down, or fifteen whatever, and the house is on without them. They come in by themselves after)
  const notForEver = async (rest) => { await Promise.allSettled(rest); await W.who; for (let t = 0, still = 0, was = line.came(); came.size && !W.dead; ) { await sleep(200); t += 200; still += 200; if (line.came() !== was) { was = line.came(); still = 0; } if (still < 5000 && t < 15000) continue; console.warn('the house: on without waiting for ' + [...came.keys()].join(' ')); W.alone = true; break; } on(null); };
  if (SIDE) { game.afterWarm = null; await nextFrame(); startDetails(); const bits = getOn(() => true, () => (W.early ? 5 : SLICE())).then(handles).then(hiders); if (AHEAD) notForEver([bits, WARM]); try { await Promise.all([kin, bits, WARM]); } catch (e) { W.dead = true; await Promise.allSettled([kin, bits, WARM]); throw e; } PM('made'); } else await kin;
  PM('waiting'); APP.built = true; if (PHONE && W.early) { const on = () => W.early && !W.dead; limpNow([...made.values()].map(m => m.c), on, W.hands ? atRest : nextFrame).then(() => W.hands && atRest()).then(() => W.hands && on() && whileUnseen(on, () => (W.hands() ? 0 : 6))).then(() => { if (W.hands && on()) PM('spare-time'); }, e => { if (!W.dead) console.warn('while choosing', e); }); }      // (two of them thrown about first, half a second of it, then the little details: one after the other)
  const p = await (AHEAD ? W.who : W.settled); if (W.dead) throw new Error('called off'); PM('chosen'); if (W.limping) try { W.limping(); } catch (e) { console.warn('limp', e); } W.me = p.me; ME = SEL.me = game.me = hud.me = p.me; if (ME === 'jimmy' && p.mode === 'roam') import('./hero/hero.js').then(m => m.ahead()).catch(() => {}); SEL.test = p.test; player.head.y += eyes() - player.eyeH; player.eyeH = eyes(); fitCamera(); ORDER.splice(0, 99, ...comeIn(p)); pending.clear(); for (const id of ORDER) pending.add(id); line.order(comeIn(p)); piccache.fetchReady(ORDER.filter(id => !made.has(id)), null, quality.PHONE).catch(() => {}); for (const [id, m] of made) if (!pending.has(id)) { made.delete(id); stage.remove(m.c.rag.group); m.c.dispose(); }      // (it's you, after all)
  if (W.alone) ORDER.sort((a, b) => made.has(b) - made.has(a));      // (whoever's here comes in first, not after somebody who may never come)
  if (AHEAD) await settle(p); else if (p.mode !== SEL.mode) { if (mode && mode.dispose) mode.dispose(); mode = null; SEL.mode = game.modeId = p.mode; if (p.mode === 'hangry') { await shapesAhead(step); mode = new Hangry(game); } else hud.objective(''); window.XM.mode = mode; hud.setMode(p.mode); await warmUp(true); }
  if (!AHEAD) makeSure(true);
  for (const id of ORDER) fetchModel(FAMILY[id].model).catch(() => {}); }
// (a phone, still at the menu: two of them picked up, thrown and hit where nobody sees, so it isn't the first time when you do it. limp.js. LET'S GO stops it within a picture)
async function limpNow(who, on, next = nextFrame) { try { await next(); const { limp, limpOver } = await import('./limp.js'); if (!on()) return; W.limping = limpOver;
  const n = await limp({ g: game, who, ctx, on, next, inside: keepInside, back(c, x, z, yaw) { if (W.dead) return; if (cast.includes(c)) return onFeet(c, x, z, yaw); c.rag.setMode('anim', 0); c.rag.placeAt(x, z, yaw); } }); if (n) PM('limp'); } catch (e) { if (!W.dead) console.warn('limp', e); } W.limping = null; }
// WHICH GAME, once it's known (a headset: the house, and everybody in it, were got ready before the last card was pressed). The game's own things are made and their
// shaders built off to the side, and Nan's never the one stood there as you walk in, when she's who you've to find
async function settle(p, last = false) {
  SEL.test = !!p.test; if (p.mode === SEL.mode) { makeSure(last); return; } const roam = SEL.mode === 'roam' || p.mode === 'roam'; if (mode && mode.dispose) mode.dispose(); mode = null; SEL.mode = game.modeId = p.mode;
  if (p.mode === 'hangry') { const had = new Set(scene.children); await shapesAhead(step); mode = new Hangry(game); const mine = scene.children.filter(o => !had.has(o)); for (const o of mine) { settleMaterials(o); scene.remove(o); stage.add(o); } if (mine.length) await Promise.race([shadersFor(stage), sleep(2000)]); for (const o of mine) if (o.parent === stage) { stage.remove(o); scene.add(o); }
    const j = who('joan'); if (j && greeters && greeters.includes('joan')) { const s = freeSpot(); onFeet(j, s.x, s.y, Math.random() * 6); try { j.rag.sync(); } catch (e) {} } }
  else hud.objective('');
  makeSure(last); window.XM.mode = mode; hud.setMode(p.mode); if (antics) antics.stop(); else if (XM.allIn) calmly(wakeAntics, 400, () => W.dead); if (roam && XM.allIn) wakeTraffic(); if (roam && extras) { extras.dispose(); extras = game.extras = null; calmly(wakeExtras, 1500, () => W.dead); } if (roam) { if (hero) hero.dispose(); hero = game.hero = null; heroAsked = false; }      // (some of the surprises are only there in Free Roam)
}
function startDetails() { PM('details'); game.ownMs = () => (late() ? 99 : ownMs); detKnown = new Set(scene.children); if (W.settled && (AHEAD || W.early)) game.unsure = SEL.mode !== 'fling'; try { details = game.details = initDetails(game); XM.details = details; } catch (e) { console.warn('details', e); } }      // (then built a few milliseconds a frame: details.update)
// (A PHONE, THE HOUSE IS UP, AND THEY'RE STILL CHOOSING. There was nothing more for it to do, and then everything there was left came in your first ten seconds in there: the little details being made were three quarters of what made those pictures
//  later than the ones after. So they're made now, and drawn once where nobody sees; then what's solid in the house, and how thick the floor is. A small bite of each picture, and none at all from the moment the menu's touched till it's been let be for a bit.
//  LET'S GO stops it where it is. What's left is got on with again at the PLAY button (there's a picture in front of the house there too), and then once they're in, as it always did)
async function atRest() { do await nextFrame(); while (W.early && !W.dead && W.hands()); }
async function whileUnseen(on, bite) {
  if (!details) startDetails(); await getOn(on, bite); if (!on()) return;
  items.keepUp(); await atRest(); if (on()) await drawAside(asSeen, bite, atRest, () => !on());
  while (on() && !solid.done) { solid.tick(bite()); await atRest(); } while (on() && !floor.lay(bite(), game, W.early)) await atRest();      // (still choosing: only the working out. Nobody hears about it till everybody's in and theirs is done too)
}
// somebody's picture files, once they're on the chip: let go of. famtex.js keeps them with whose they are, and would for good (its own way of forgetting somebody is for when they've gone: their pictures go too, so they're held back
// from it here). Nobody asks for them again: if the chip's taken away and given back, everybody's forgotten and read afresh, from what the device keeps
async function filesGone(url) {
  for (let n = 0; n < 60 && !W.dead; n++) { const S = famtex.setOf(url); if (!S) return; if (S.full) S.hi = null; if (S.full === 'no') { S.hiIn = null; return; }
    if (S.full && !S.lo) { const { map, nrm } = S; S.map = S.nrm = null; famtex.forgetOne(url); S.map = map; S.nrm = nrm; S.got = null; return; } await sleep(1000); }      // (S.lo: it's still being sent, by whoever brought them in)
}
const bringing = (async () => {
  await pause();
  PM('family');
  // (whose full-size picture comes first: Nan's when she's who you're feeding, then whoever's nearest, with anybody behind you counted as further off)
  const nearest = (id) => { if (id === ME) return 1000; if (SEL.mode === 'hangry' && id === 'joan') return -1; const c = cast.find(c => c.id === id); if (!c) return 100 + ORDER.indexOf(id); const x = c.rag.root.x - player.head.x, z = c.rag.root.z - player.head.z, m = camera.matrixWorld.elements; return Math.hypot(x, z) + (-m[8] * x - m[10] * z < 0 ? 5 : 0); };
  // (their files, 54 MB of them, were held for as long as the page was there, long after the chip had them. So each is let go of once it has; and on a phone, where they all came in as fast as they could and
  //  then stood waiting for one another, the next isn't fetched till the last one's been begun: one being sent, one waiting)
  if (PHONE) line.holdOff(() => !W.dead && ORDER.some(id => { const S = famtex.setOf(FAMILY[id].model); return S && S.hiIn && !S.full; }));
  const faces = Promise.all(ORDER.map(id => famtex.sharpenAll(renderer, [FAMILY[id].model], pause, fetchModel, nearest).then(() => { filesGone(FAMILY[id].model); }))); const shapes = Promise.resolve(things.sharpen(renderer, { after: faces, pace: pause })).catch(() => {}), ted = shapes.then(() => W.dead || sharpenTeddy(renderer, pause)).catch(e => console.warn('teddy, full size', e)), fine = Promise.resolve(surfaces.sharpen(renderer, { after: ted, pace: pause })).catch(() => {});      // (one lot after another: Teddy, then the floors and walls, then the park)
  lit.sharpen(renderer, { after: shapes, pace: pause }).catch(e => console.warn('light out of doors, full size', e)); if (room.sharpen) room.sharpen(renderer, { after: fine, pace: pause });      // (and whoever's came later: as it comes in)
  for (const id of ORDER) { if (W.dead) return; PM('in-' + id); try { await arrive(id); } catch (e) { console.warn('arrive ' + id, e); pending.delete(id); } inAt(); }
  if (comers) await comers; if (W.dead) return;
  if (APP.cover && !waiting() && !renderer.xr.isPresenting) { PM('family-sent'); await drawAside(asSeen, () => 30, breathe); if (W.dead) return; }      // (their pictures and shapes on the graphics chip now, behind the loading screen, not in your first picture of the room)
  if (wantStart) startMode();
  // (the family photos still to take. Behind the headset's hallway or the loading screen, where nobody's looking, the family pose for them themselves;
  //  otherwise they're in the room with you by now, so each is loaded a second time for the studio)
  const photos = async (rags) => { if (!room.familyPhotos || !photosLeft.length) return; PM('photos-late'); try { const { paintPhotos } = await import('../portraits.js'); await paintPhotos(renderer, photosLeft.splice(0), { pause, rags, stop: () => W.dead }); } catch (e) { console.warn('photos', e); } };
  const posing = covered(); if (posing) await photos(Object.fromEntries(cast.map(c => [FAMILY[c.id].model, c.rag])));
  allHere();
  if (!posing) await photos();
  if (W.dead) return;
  if (!details) startDetails(); else if (PHONE && detKnown) for (const o of scene.children) detKnown.add(o);      // (LET'S GO came half way through them: whoever's come in since isn't one)
  PM('all-in'); XM.allIn = true; if (!waiting()) allDown(); { const gone = () => W.dead; calmly(wakeDream, 0, gone); calmly(wakeAntics, 400, gone); calmly(wakeNotes, 1000, gone); calmly(wakeGlass, 2200, gone); calmly(wakeSlap, 800, gone); calmly(wakeOuch, 2000, gone); calmly(wakeTaps, 1500, gone); calmly(() => import('./firsts.js').then(m => m.firsts(game, gone)).catch(e => console.warn('firsts', e)), 1200, gone); calmly(wakeExtras, 2500, gone); calmly(wakeMoving, 3000, gone); calmly(wakeTraffic, 3500, gone); calmly(wakeHung, 5000, gone); wakeHero(); calmly(wakeMum, 7000, gone); } blackbox.step('playing');
  // (still on the menu, on a headset: the little details are got on with too, so there's none of that left to do once you're in)
  // (and on a headset's ready screen)
  await getOn(() => (W.early || APP.xr) && !player.flatMode && !waiting(), 6);
  if (PHONE && !APP.xr) await whileUnseen(() => !W.dead && !player.flatMode && !waiting() && !renderer.xr.isPresenting, () => 8);      // (and a phone's: whatever they were too quick for)
})().finally(allHere);

// ---------------- in and out of the headset ----------------
// into it: your hands are yours again, and at the first picture you're stood where you should be, looking the right way (at the
// start, or just where you were if you'd taken it off), and the game starts
let been = null, vrFirst = false;
function toVR() {
  if (player.flatMode) { player.flatDrop(); player.flatMode = false; if (player.flatGrip) player.flatGrip.visible = false; touch.show(false); }
  if (paused) setPaused(false); hold(false); hud.show(true); player.takeHands(); vrFirst = true;
  APP.comfort.wear(camera); hud.vr = game.vr = APP.ui || null;
  W.place = () => { W.place = null; const at = been || { x: room.start.x, z: room.start.z, yaw: room.start.yaw }; been = null; putAt(at); W.stood = true; clock.getDelta(); if (opening && mode && mode.toStart) mode.toStart(true); startMode(); };      // (opening: it was started behind the hallway, before you were stood anywhere)
}
// (your real head, wherever it is over your own floor, put at a spot in the house, facing a way, at a stood-up height)
function putAt(at) { if (driving) driving.quit();
  const f0 = room.floorAt ? room.floorAt(at.x, at.z) || 0 : 0, c = renderer.xr.getCamera(); APP.comfort.measure(c.position.y);
  standAt(renderer, player.rig, at.x, f0 - (player.sitY || 0) + APP.comfort.lift, at.z, at.yaw); player.floorY = f0;
  camera.position.copy(c.position); camera.quaternion.copy(c.quaternion); player.rig.updateMatrixWorld(true); camera.getWorldPosition(player.head); camera.getWorldDirection(player.fwd); _lastHead.copy(player.head);
  player.resetHandHistory && player.resetHandHistory();
}
// TAKE ME BACK: stuck, or lost? Back to where you came in (or the throwing line), out of any seat, while it's dark for a moment
function takeMeBack() {
  APP.comfort.blink(() => { const s = player.seat; if (s || player.sitY) { player.seat = player.seatAnim = null; player.sitY = 0; if (s && player.onStand) player.onStand(s); }
    player.sprint = false; if (!renderer.xr.isPresenting) return; putAt({ x: room.start.x, z: room.start.z, yaw: room.start.yaw }); if (mode && mode.toStart) mode.toStart(true); });
}
// (the headset's own "recentre" button moved the middle of your room: you stay just where you were in the house)
function recentred() { if (driving && driving.driving) { driving.place(true, true); return; } if (!W.place && W.stood) { const at = { x: player.head.x, z: player.head.z, yaw: Math.atan2(-player.fwd.x, -player.fwd.z) }; W.place = () => { W.place = null; putAt(at); }; } }
// (sat or stood, changed in the menu, or someone else has the headset on: measured again)
function heightAgain() { if (!renderer.xr.isPresenting) return; APP.comfort.blink(() => { const was = APP.comfort.lift; player.rig.position.y += (APP.comfort.measure(renderer.xr.getCamera().position.y) - was) * player.scale; player.resetHandHistory(); }); }
function comfortTick(dt) { const C = APP.comfort; C.update(dt); if (!paused && !held && !W.place && C.stood(renderer.xr.getCamera().position.y, dt)) heightAgain(); }
function outOfVR() { quiet('out of vr'); if (hero) hero.clear(); if (extras) extras.clear(); if (mum) mum.clear(); if (tipsy) tipsy.clear(); const car = driving && driving.driving ? driving.quit() : null; hud.vr = game.vr = null; if (APP.ui) APP.ui.hideAll(); player.rig.position.y -= APP.comfort.lift; APP.comfort.lift = 0; APP.comfort.takeOff(); if (W.stood && !W.place) been = car || { x: player.head.x, z: player.head.z, yaw: Math.atan2(-player.fwd.x, -player.fwd.z) }; hold(false); }
// the headset's come off for a moment (or its own menu's up): everything stops just as it is, and carries on when it's back
let held = false;
function hold(on) { if (held === on) return; held = on; if (on) quiet('held'); if (on && driving) driving.wheel.letGo(true); if (!on) { clock.getDelta(); player.syncHands(); } }

// ---------------- leaving: everything in this house put away ----------------
// (the people, the physics, the game, the sounds, the timers and the screen's bits of it; what's on the graphics chip goes next, in switchTo)
async function dispose() {
  // (called off half way through being built, some of these aren't there yet, which is a ReferenceError: nothing to put away)
  const tidy = (what, fn) => { try { fn(); } catch (e) { if (!(e instanceof ReferenceError)) console.warn('leaving: ' + what, e); } };
  W.dead = true; W.at = W.place = W.tidy = null; tidy('start', () => { wantStart = false; });
  try { await Promise.race([Promise.all([bringing, half]), sleep(10000)]); } catch (e) {}
  tidy('cards', () => { hud.vr = game.vr = null; if (APP.ui && APP.ui.W && APP.ui.W.scene === scene) APP.ui.leave(); });
  tidy('hero', () => { if (hero) hero.dispose(); hero = game.hero = null; });
  tidy('hands', () => { if (carrier && carrier.who) carrier.drop(); if (loose && loose.held) loose.drop(); });
  tidy('tricks', () => { if (antics) antics.dispose(); antics = game.antics = null; });
  tidy('fight', () => { if (fight) fight.dispose(); fight = game.fight = null; }); tidy('game', () => mode && mode.dispose && mode.dispose());
  tidy('pool', () => { if (pool) pool.dispose(); pool = game.pool = null; });
  tidy('traffic', () => { if (traffic) traffic.dispose(); traffic = game.traffic = null; });
  tidy('neighbours', () => { if (npc) npc.dispose(); npc = game.npc = null; });
  tidy('talk', () => { if (talk) talk.dispose(); talk = game.talk = null; });
  tidy('people', () => { for (const c of cast.splice(0)) tidy(c.id, () => c.dispose()); }); tidy('teddy', () => teddy && teddy.dispose());
  tidy('mum', () => { if (mum) mum.dispose(); mum = game.mum = null; }); tidy('hung', () => { if (hung) hung.dispose(); hung = null; });
  tidy('antics', () => { if (antics) antics.dispose(); antics = game.antics = null; }); tidy('moving', () => { if (moving) moving.dispose(); moving = game.moving = null; }); tidy('taps', () => { if (taps) taps.dispose(); taps = game.taps = null; }); tidy('notes', () => { if (notes) notes.dispose(); notes = game.notes = null; }); tidy('extras', () => { if (extras) extras.dispose(); extras = game.extras = null; }); tidy('tipsy', () => tipsy && tipsy.dispose()); tidy('comfort', () => { if (APP.comfort && APP.comfort.on === camera) APP.comfort.takeOff(); }); tidy('bar', () => { if (bar) bar.dispose(); }); tidy('dream', () => { if (dream) dream.dispose(); dream = game.dream = player.claim = null; }); tidy('cars', () => { if (driving) driving.dispose(); document.body.classList.remove('ui-drive'); }); tidy('see in', () => { if (seein) seein.dispose(); room.seein = null; }); tidy('loose', () => loose && loose.dispose()); tidy('reach', () => player.reach && player.reach.dispose()); tidy('player', () => player.dispose()); tidy('hud', () => hud.dispose());
  tidy('physics', () => { const w = physics.world; for (const c of w.constraints.slice()) w.removeConstraint(c); for (const b of w.bodies.slice()) w.removeBody(b); forget(w); });
  tidy('far', () => { if (farCopies) farCopies.dispose(); farCopies = null; });
  tidy('evening', () => { if (eve) eve.dispose(); eve = room.evening = null; });
  quality.detach(); nextHouse();
  Character.ALL.clear(); Character.sayGate = null; Character.hearers = null; Gait.eye = null; FLOOR.at = null; FLOOR.up = 0.02; window.__onSnd = null; look.rich = null;
  scene.onBeforeRender = () => {}; scene.clear(); tidy('stage', () => stage.clear());
}
return { replay, plays, playHere, testHere, takeMeBack, recentred, heightAgain, SEL, toast: (t, s) => hud.toast(t, s), scene, camera, player, frame, fit: fitCamera, startFlat, handAhead, toVR, outOfVR, hold, peopleIn, nearly, nearlyIs: () => half, settle: (p) => settle(p, true), ready, inAt, setPaused, isPaused: () => paused, dispose, W };
}

// ================================================================ THE PAGE AND THE HEADSET
const addressOf = (p) => location.pathname + `?go=1&me=${encodeURIComponent(p.me)}&place=${encodeURIComponent(p.place)}&mode=${encodeURIComponent(p.mode)}${p.test ? '&test=1' : ''}`;
// (in the headset it's the cards in the hallway: nobody's put out of VR to choose. On a screen what-to-play comes up over the game,
// at once: the game waits behind it, stopped and quiet. Out of developer mode, it's the page loaded again)
function toMenu() {
  if (APP.vrMenu && renderer.xr.isPresenting) { APP.vrMenu(); return; }
  const w = APP.world; let dev = false; try { dev = sessionStorage.getItem('xm_dev') === '1'; } catch (e) {}
  if (w && !APP.busy && !dev && window.xmasOpen) { if (APP.menu) return; APP.menu = true; blackbox.step('menu'); w.hold(true); sleepAudio(true); if (APP.touch) { APP.touch.busy(true); APP.touch.busy(false); APP.touch.show(false); } document.body.classList.remove('playing'); window.xmasOpen(APP.pick, picked); return; }
  try { sessionStorage.removeItem('xm_dev'); sessionStorage.setItem('xm_at', '1'); } catch (e) {} location.href = location.pathname + '?at=what'; }      // (what-to-play, just this once: menu.js)
// LET'S GO, with a game already there: the same house and person starts again where it is, straight away. Another house, or somebody
// else: on a computer this one's cleared away and that one's made, behind the loading screen (switchTo)
function shutMenu() { if (!APP.menu) return; APP.menu = false; window.xmasShut(); sleepAudio(false); if (APP.world) APP.world.hold(false); }
function picked(p) {
  const w = APP.world; p = allowed(p); APP.menu = false; document.getElementById('ready-screen').hidden = true;
  if (w && w.plays(p) && !p.test) { sleepAudio(false); w.hold(false); APP.pick = p; blackbox.begin([p.me, p.place, p.mode].join(' ')); blackbox.step('playing'); document.body.classList.add('playing'); w.playHere(p.mode); return; }
  if (SMALL_DEVICE) { window.xmasLoading(); location.href = addressOf(p); return; }      // (a phone: by loading the page. Measured, the next house goes up before the browser has given all of the last one's memory back: about 300 to 500 MB more at the worst moment than from a fresh page, and iPhones close a page for that)
  switchTo(p);
}
// (a screen's loading screen, in place of the headset's hallway)
const PAGE = { on: false, show() { document.body.classList.remove('flat', 'playing'); window.xmasLoading(); window.__ls('family'); }, wait() {}, at() {}, hide() { window.__ls('go'); sleepAudio(false); } };
// one set of touch controls for the page: whichever house you're in answers them
function useTouch(cb) { Object.assign(APP.cb, cb, { canvas: renderer.domElement }); return APP.touch || (APP.touch = setupTouch(APP.cb)); }

// ANOTHER HOUSE, GAME OR PLAYER (or the same again), without the page loading again: pick: { me, place, mode }, whichever's
// changing. The hallway comes up round you first and stays till the floors, the walls and the people are all there; behind it the
// old house is cleared away, down to the last picture on the graphics chip, and the new one's built a slice at a time
async function switchTo(pick = {}, { fresh = false } = {}) {
  if (APP.busy) return false; APP.busy = true;
  const to = allowed({ ...APP.pick, ...pick }), t0 = performance.now(), T = { ...to }, lap = (k) => { const t = performance.now(); T[k] = Math.round(t - lap.t); lap.t = t; }; lap.t = t0;
  try {
    blackbox.begin([to.me, to.place, to.mode].join(' ')); PM('switch'); line.hurry(true);
    const page = !renderer.xr.isPresenting && !waiting(); APP.cover = page; const hall = page ? PAGE : hallNow(); if (!hall.on) hall.show(sayWait(to)); else hall.wait(sayWait(to)); setPace(page ? null : calm, SLICE); await nextFrame(); await nextFrame();      // (it's on screen before anything's touched)
    const old = APP.world; APP.world = null; if (old) await old.dispose(); lap('out');
    if (!fresh) T.cleared = await clearHouse(APP.wait, to.place); else forgetChip(); if (page) { window.__ls('house'); await sleep(0); } lap('clear');
    hall.at(0.05); APP.pick = to;
    const world = await buildWorld(to, page ? { first: true, again: true } : { at: (k) => hall.at(k > 0.72 ? k : 0.05 + 0.67 * k), waited: true }); piccache.release(); lap('house');      // (on a screen: just as the first one's built)
    if (page) await everybody(world); else await letIn(world); lap('people');
    APP.world = world; setPace(null); APP.cover = false;
    if (renderer.xr.isPresenting) world.toVR(); else showReady();
    hall.hide(); devPanel(); T.all = Math.round(performance.now() - t0); APP.times.push(T); return true;
  } catch (e) { console.error('switch', e); setPace(null); location.href = addressOf(to); return false; }      // (it couldn't: the page is loaded again with the same picks, as on a phone)
  finally { APP.busy = false; APP.cover = false; }
}
// (a screen: the loading screen stays till every one of them's in the house. Not for ever, though: if somebody's still coming down after 40 seconds, on a connection that's all but gone, you're let in and they follow)
const everybody = (w) => Promise.race([w.peopleIn, sleep(40000)]);
// (everything the old house had on the graphics chip: all but the hallway, your hands, the page's own things and the family's pictures)
// (next: a headset, which house is next. The pictures that one has as well stay where they are: things.js)
async function clearHouse(hall, next = null) {
  const there = (t) => !!renderer.properties.get(t).__webglTexture, stay = [things, surfaces].flatMap(k => k.forget(AHEAD ? next : null, there)); lit.forget(); forgetTeddy(); forgetLife();      // (read again from what's kept on the device)
  const keep = new Set(stay); if (hall) { partsOf(hall.scene, keep); keep.add(hall.env); keep.add(hall.env.texture); }
  for (const o of xrThings()) partsOf(o, keep); if (APP.comfort) for (const o of APP.comfort.parts) partsOf(o, keep); if (APP.ui) for (const o of APP.ui.parts) partsOf(o, keep); partsOf(look.quad, keep); for (const m of Object.values(look.m)) partsOf(m, keep);
  const rt = renderer.getRenderTarget(); if (rt) { keep.add(rt); for (const t of [rt.texture, rt.depthTexture]) if (t) keep.add(t); }
  for (const id of FAMILY_IDS) { const g = await Promise.race([fetchModel(FAMILY[id].model).catch(() => null), sleep(0).then(() => null)]); for (const t of g ? [g.__skin && g.__skin.map, g.__skin && g.__skin.alphaMap, g.__normal] : []) if (t) keep.add(t); }
  const n = await clearChip(renderer, keep, step); renderer.renderLists.dispose(); if (quality.PHONE) { dropShaders(renderer); if (AHEADS) AHEADS.forget(); } return n;
}
const sayWait = () => "Getting Nan's house ready";
const tunes = (on) => { if (on != null && !!on !== !!carols.on) { carols.toggle(); try { localStorage.setItem('xm_music', carols.on ? '1' : '0'); } catch (e) {} } return !!carols.on; };
const hallNow = () => APP.wait || (APP.wait = new Waiting(renderer, comfortNow(), { music: tunes }));
// THE MENUS IN THE HEADSET: the hallway, with the cards up (vrmenu.js). The game you were in waits just as it was: go back and it
// carries on. screen: 'who' (someone else's turn: the same house and game, with them) or 'house' (then what to play)
function vrChoose(screen = 'house') {
  const w = APP.world; if (!w || APP.busy || !renderer.xr.isPresenting || waiting()) return; const was = { ...APP.pick }; w.outOfVR(); if (screen === 'who') APP.comfort.newPerson();
  hallNow().choose(screen, { pick: was, next: screen === 'who', back: () => { APP.wait.hide(); w.toVR(); },
    done: (p) => { p = allowed(p); if (p.me !== was.me || p.place !== was.place || p.mode !== was.mode || !p.test !== !was.test) { switchTo(p); return; } APP.wait.hide(); w.toVR(); w.replay(); } });      // (the very same again: it's all still there)
}
// (straight in from the title: the first house is being built behind the cards, for what's picked so far)
function vrStart() {
  if (!looping) loopOn(); hallNow().soon = sayWait(); hallNow().choose('start', { pick: { ...window.xmasSel }, sofar: (p) => { Object.assign(window.xmasSel, allowed(p)); dispatchEvent(new Event('xm-pick')); }, lean: (on, id) => { if (on === 'house') dispatchEvent(new CustomEvent('xm-lean', { detail: id })); }, done: (p) => { APP.wait.wait(sayWait()); window.xmasGo(allowed(p)); } });
}
APP.canVR = () => APP.vrOk || (APP.vrOk = 'xr' in navigator ? navigator.xr.isSessionSupported('immersive-vr').catch(() => false) : Promise.resolve(false));      // (asked once)
function cardsNow() { return APP.ui || (APP.ui = new HouseUi(renderer, { rest: nextFrame, comfort: comfortNow(), music: tunes, next: () => vrChoose('who'), change: () => vrChoose('house'), again: () => APP.comfort.blink(() => APP.world && APP.world.replay()), back: () => APP.world && APP.world.takeMeBack(), height: () => APP.world && APP.world.heightAgain() })); }
APP.vrMenu = () => vrChoose('house');
function comfortNow() { return APP.comfort || (APP.comfort = new Comfort(renderer)); }
const showReady = () => { document.getElementById('ready-screen').hidden = false; };

// ---------------- VR ----------------
const vrBtn = document.getElementById('enter-vr');
// THE DOOR OPENS WHATEVER HAPPENS: everybody in and everything ready first, as ever, but nobody's left stood in the hallway by one thing that never comes. Once there's a house to go into it's twenty
// seconds if the bulbs have stopped coming on, forty if they haven't, or five if it's somebody we're waiting for and nothing at all's coming down (not counting any with the headset off): then in you go, whoever's still on their way comes in after you, and what wasn't got ready is done as it's first seen
async function letIn(w, only = false) {      // (only: just the people)
  const W = w.W, sorry = (what) => { console.warn('the door: open without waiting any longer for ' + what); blackbox.step('late: ' + what); };
  if (!W.without && !await inTime(w.peopleIn.catch(e => console.warn('people', e)), () => (W.alone ? 1500 : [...W.coming.values()].some(t => performance.now() - t > 4000) ? 5000 : 0))) { sorry('people'); W.leave(); }
  if (only) return; const r = w.ready().catch(e => console.warn('ready', e)); if (!await inTime(r)) { sorry('getting ready'); W.enough = true; await Promise.race([r, sleep(2000)]); } try { sessionStorage.removeItem('xm_rebuilt'); } catch (e) {}
}
// (true: p's done. False: it's not worth waiting for. quick(): so long with no more bulbs and nothing coming down is enough, or 0. Only for somebody whose files haven't come: a slow headset that's still busy making them gets them all in first)
async function inTime(p, quick = () => 0) {
  let t = 0, k = 0, at = 0, heard = 0, was = line.came(), end; const ok = await Promise.race([p.then(() => true), new Promise(go => { end = setInterval(() => { if (!APP.away && !document.hidden) t += 250; const n = APP.wait ? APP.wait.k : 0; if (n > k + 0.001) { k = n; at = t; } if (line.came() !== was) { was = line.came(); heard = t; }
    if (t >= 40000 || (t - at >= 5000 && t >= 20000) || (quick() && t - Math.max(at, heard) >= quick())) go(false); }, 250); })]); clearInterval(end); return ok;
}
// in: straight into the house if everyone's there, or the hallway till they are
async function enterVR() {
  shutMenu(); const w = APP.world; if (APP.busy) return; document.body.classList.add('in-vr', 'playing'); if (!w) { vrStart(); return; }
  if (w.W.waited) { w.toVR(); return; }
  APP.busy = true; const hall = hallNow(); if (!hall.on) hall.show(sayWait()); w.W.at = (k) => hall.at(k); w.inAt(); setPace(calm, SLICE);
  try { await nextFrame(); await letIn(w); w.W.waited = true; } finally { setPace(null); APP.busy = false; }
  w.W.at = null; if (renderer.xr.isPresenting) w.toVR(); hall.hide();
}
// the headset off (or its own menu up): the game and the sound stop; back on: they carry on from there
function away(on, off) { if (off) APP.off = true; if (APP.away === on) return; APP.away = on; const a = audioCtx(); try { a && (on ? a.suspend() : APP.menu || a.resume()); } catch (e) {} if (APP.world) APP.world.hold(on || !!APP.menu);
  // (it's been right off somebody's head: they're put back just where they were, facing the same way, with the card up to carry on)
  if (!on && APP.off) { APP.off = false; if (waiting()) APP.wait.place = true; else if (APP.world && APP.session) { APP.world.recentred(); if (APP.ui) APP.ui.soon = true; } } }
async function startSession() {
  const session = APP.session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] });
  session.addEventListener('visibilitychange', () => away(session.visibilityState !== 'visible', session.visibilityState === 'hidden'));
  // (left VR: back to the ready screen, the house and the game just as they were, one press from going back in)
  session.addEventListener('end', () => { if (APP.session === session) APP.session = null; away(false); document.body.classList.remove('in-vr'); if (APP.wait) APP.wait.hide(); if (APP.world) APP.world.outOfVR(); if (APP.world && !leaving && !APP.busy) showReady(); if (!APP.world) document.body.classList.remove('playing');
    setTimeout(() => { if (renderer.xr.isPresenting) return; renderer.setPixelRatio(quality.pixelRatio()); if (APP.world) APP.world.fit(); renderer.setSize(innerWidth, innerHeight); }, 0); });      // (the screen's own size and sharpness again)
  await renderer.xr.setSession(session); PM('vr-session');
  // (72 pictures a second is what the game's made to keep up with, and has to be asked for: a headset may start at 90, which leaves
  // each one a fifth less time, and whenever one's late it's shown twice: 45 a second)
  try { const hz = session.supportedFrameRates; if (session.updateTargetFrameRate && hz && [...hz].includes(72)) session.updateTargetFrameRate(72).catch(() => {}); } catch (e) {}
}
renderer.xr.addEventListener('sessionstart', () => { try { renderer.xr.getReferenceSpace().addEventListener('reset', () => { if (APP.wait && APP.wait.on) APP.wait.place = true; if (APP.world) APP.world.recentred(); }); } catch (e) {} });
(async () => {
  if (!('xr' in navigator)) return;
  if (!await APP.canVR()) { const b = document.getElementById('title-vr'); if (b) b.hidden = true; return; }
  makeHands(renderer); vrBtn.hidden = false; const press = async () => {
    initAudio();
    if (APP.session) { APP.session.end(); return; }
    PM('vr-click');      // (XM.loadTimes(): the click, the headset's session, the first frame in it)
    document.getElementById('ready-screen').hidden = true;
    try { await startSession(); await enterVR(); }
    catch (err) { console.warn('VR', err); if (APP.world) APP.world.toast('Could not start VR: ' + err.message, 4); APP.session = null; if (APP.world) showReady(); }
  };
  vrBtn.addEventListener('click', press);
  // (a headset: from the title straight into the hallway, where the rest is chosen)
  const tb = document.getElementById('title-vr'); if (AHEAD && tb) { tb.addEventListener('click', press); const up = () => { tb.textContent = 'PLAY IN VR'; tb.disabled = false; tb.hidden = false; }; if (APP.hallUp) up(); else { APP.onHall = up; hallReady(); setTimeout(up, 9000); } }      // (not before the hallway's really ready: gone into early, its first second was all stops and starts. After nine seconds, whatever)
  APP.xr = true;
})();
document.getElementById('play-flat').addEventListener('click', () => { document.getElementById('ready-screen').hidden = true; APP.world.startFlat(); });

// THE GRAPHICS CHIP TAKEN AWAY WHILE YOU'RE IN THE HEADSET (it was asleep, or short of memory): when it's given back (a moment later),
// everything that was on it is made again, the hallway first, and you're put back in the same game without leaving VR. If it isn't
// given back, or it won't go again, the page starts the same game afresh
async function chipLost() {
  if (APP.mending) return; APP.mending = true; const cv = renderer.domElement, n = (APP.lost = (APP.lost || 0) + 1);
  const back = await Promise.race([new Promise(r => cv.addEventListener('webglcontextrestored', () => r(true), { once: true })), sleep(8000).then(() => false)]);
  try {
    if (!back || !APP.session || n > 3 || (!APP.world && !APP.busy)) throw new Error('not given back');
    for (let i = 0; APP.busy && i < 200; i++) await sleep(100);      // (a change of house was under way: let it finish, then do it again properly)
    forgetModels(); things.forget(); surfaces.forget(); lit.forget(); forgetTeddy(); forgetLife(); if (APP.wait) { APP.wait.hide(); APP.wait = null; }
    renderer.xr.isPresenting = false; await renderer.xr.setSession(APP.session);
    if (!await switchTo({}, { fresh: true })) throw new Error('could not'); APP.mending = false;
  } catch (e) { console.warn('graphics', e); APP.mending = false; againNow(); }
}

addEventListener('resize', () => { if (renderer.xr.isPresenting) return; if (APP.world) APP.world.fit(); renderer.setSize(innerWidth, innerHeight); });

// ---------------- go ----------------
// (in a function of its own: awaited here in the open, the page would hold on to the first house for good)
await (async () => { APP.world = await (AHEAD ? chosen() : begun ? readyAhead(begun) : buildWorld(APP.pick, { first: true })); if (!waiting()) await everybody(APP.world); APP.cover = false; })();
piccache.release();
PM('ready');
document.body.classList.add('ready');
window.__ls && window.__ls('go');
if (!looping) loopOn();
// (they're in the headset already, waiting in the hallway: straight in, once everyone's here)
if (renderer.xr.isPresenting && waiting()) { document.getElementById('ready-screen').hidden = true; enterVR().catch(e => console.warn('VR', e)); }
// (a headset: the hallway's made ready while you're looking at the ready screen, so it's there the moment it's wanted)
if (SMALL_DEVICE) hallReady();
APP.canVR().then(vr => (vr ? lifeHall() : APP.world.handAhead())).catch(e => console.warn('hand', e));      // (a phone or computer: the hand you'll see)
async function hallReady() { for (let i = 0; i < 40 && !APP.xr; i++) await sleep(50); if (!APP.xr) return; if (APP.hallIs) return APP.hallIs; return (APP.hallIs = (async () => {
  PM('hall'); const hands = handsHere(); await Promise.race([lifeHall(), sleep(4000)]); if (!lifeIn()) await Promise.race([piccache.hallPics, sleep(1500)]);      // (hands: fetched alongside)
  await nextFrame(); const h = hallNow(), M = h.menus, sent = new Set(), free = () => APP.wait === h && !h.on;
  const send = async (from, ms) => { let t0 = performance.now(); for (const t of partsOf(from)) if (t.isTexture && !t.isRenderTargetTexture && !sent.has(t)) { sent.add(t); if (performance.now() - t0 > ms) { await nextFrame(); t0 = performance.now(); } try { renderer.initTexture(t); } catch (e) {} } };      // (a few at a time)
  // (all of it drawn once where nobody sees it, looking all the way round, with your hands and what they point with in it. So your first picture in the headset has nothing left to make, or to send)
  const drawn = async () => { const back = h.dress(), aside = asideTarget(); try { try { await renderer.compileAsync(h.scene, h.cam); } catch (e) {} await send(h.scene, 24); for (let k = 0; k < 9 && free(); k++) { h.glance(k); into(aside, () => stereo.through(h.scene, h.cam)); await nextFrame(); } } catch (e) { console.warn('hallway', e); } finally { back(); aside.dispose(); } };
  PM('hall-made'); await Promise.race([hands, sleep(1500)]); for (let i = 0; free() && i < 60 && !(M.made && M.scr.start.done); i++) { await nextFrame(); if (free()) M.ahead(); } PM('hall-hands'); if (free()) await drawn(); PM('hall-up'); APP.hallUp = true; if (APP.onHall) APP.onHall();
  // (its full pictures: only while nobody's anywhere, or while they're stood in it. And if it wasn't here in time, it takes the plain one's place the first moment there's nobody in there)
  const quiet = async () => { while (APP.wait === h && !h.on && renderer.xr.isPresenting) await sleep(400); await nextFrame(); }, full = () => h.hall.sharpen(renderer, { pace: quiet }).catch(e => console.warn('hallway', e)); if (h.hall.life) full(); else lifeHall().then(async (ok) => { while (APP.wait === h && h.on) await sleep(700); if (ok && APP.wait === h && h.better()) { await drawn(); full(); } });
  while (free() && !M.painted) { await nextFrame(); if (free()) M.ahead(); } while (free() && h.piece.ahead && h.piece.ahead(sayWait(), (t) => { try { renderer.initTexture(t); } catch (e) {} })) await nextFrame(); if (free()) await drawn(); PM('hall-all'); })()); }
// (a headset: the house for what's picked so far, begun behind the menu, and begun again if that changes; then, once LET'S GO's
// pressed, the rest of it as fast as it'll go. A change of mind stops it at its next step, and what there is of it is put away
// just as a house is when you leave it)
async function chosen() {
  // (the house they'll most likely want is finished, and they're still at the cards: the other one's files, opened, in case it's that one after all)
  //   (or it isn't finished, but it's the other one they're pointing at: the same, there and then. It costs nothing if they don't press it: this one's still being got ready. A file at a time, and none while your head's going round or a picture's just been late)
  const other = async (W) => { if (!W || W.other || W.dead) return; W.other = true; const mine = W.pick.place, p = mine === 'tewkes' ? 'sandybay' : 'tewkes', on = () => !went && !W.dead, st = () => waiting() && renderer.xr.isPresenting && APP.wait.steady;
    const turn = async () => { do await (waiting() ? calm() : sleep(50)); while (on() && st() && (st().moving || st().late)); return on(); };
    try { for (const f of [() => things.ready(p, turn), () => surfaces.ready(p, turn), () => lit.ready(p), () => piccache.ahead({ skip: [otherHouse(p)], tier: PHOTOS, turn })]) { if (!(await turn())) return; await f(); } } catch (e) { console.warn('the other house', e); } };
  let now = null; const lean = (e) => { if (now && e.detail !== now.pick.place) other(now); }; addEventListener('xm-lean', lean);
  const same = (a, b) => a.me === b.me && a.place === b.place && a.mode === b.mode, fits = (p, W) => sameHouse(p, W.pick) && (!W.me || W.me === p.me), frame = () => (waiting() ? calm() : nextFrame()), bit = () => (waiting() ? SLICE() : APP.hallUp ? 45 : 14);      // (with the hallway up round somebody, less at a time. On the title page, once the hallway's ready for you, nearly all the time there is: it's a flat page, and what's done here isn't left to do in there)
  let went = null, said = false, stir = () => {}, failed = 0; const hear = () => { if (waiting()) said = true; stir(); }, news = () => new Promise(r => { stir = r; }), want = () => went || allowed({ ...window.xmasSel });
  window.xmasMenu.then(p => { went = allowed(p); PM('go'); line.hurry(true); blackbox.begin([went.me, went.place, went.mode].join(' ')); stir(); }); addEventListener('xm-pick', hear); await sleep(0);
  if (!went && !APP.hallUp) await Promise.race([hallReady(), sleep(1500), news()]);      // (the hallway first: PLAY IN VR is there sooner, and the house has all the time you spend choosing)
  try { for (let again = false; ; again = true) {
    const pick = APP.pick = want(), W = now = { first: true, early: !went, again, pick: { ...pick } }; let world = null, wrong = null, knew, sure; W.who = new Promise(r => { knew = r; }); W.settled = new Promise(r => { sure = r; });      // (who: the first card in the hallway's been pressed. settled: they all have)
    const tell = () => { if (said || went) knew(want()); if (went) sure(want()); };
    const inHall = () => { const h = APP.wait; W.hall = true; W.at = (k) => { h.at(k); window.__lp && window.__lp(100 * k); }; W.at(W.far ? W.far() : (W.p || 0) / 200); setPace(calm, SLICE); };      // (they've gone in from the title: the bulbs come on as it's built)
    const hurry = () => { if (went && W.early) { W.early = false; if (waiting()) inHall(); else { setPace(null); window.__lp && window.__lp(W.p || 0); } } };
    if (went && waiting()) inHall(); else setPace(went ? null : frame, bit); const done = buildWorld(pick, W).then(w => { world = w; (waiting() ? w.peopleIn.then(() => w.nearlyIs()) : Promise.resolve()).then(() => other(W)); if (waiting()) w.peopleIn.then(() => { if (!W.dead) w.nearly(); }); }, e => { wrong = e; });
    while (fits(want(), W) && !(went && (world || wrong))) { const n = news(); tell(); hurry(); await (world || wrong ? n : Promise.race([done, n])); }
    hurry(); tell(); if (world && fits(want(), W)) { await letIn(world, true); await world.settle(want()); APP.pick = want(); return world; }
    if (wrong && fits(want(), W) && ++failed > 1) {      // (it went wrong by itself, twice: that's not a change of mind)
      // (it used to stop there, with somebody stood in the hallway for good. So the page is loaded again with the same picks, once, as it is if a change of house goes wrong; if that's no good either, the title page)
      console.error('built', wrong); blackbox.step('could not build'); if (AHEAD && went) { let n = 0; try { n = +sessionStorage.getItem('xm_rebuilt') || 0; sessionStorage.setItem('xm_rebuilt', n + 1); } catch (e) { n = 1; } location.href = n ? location.pathname : addressOf(pick); await new Promise(() => {}); } throw wrong; }
    if (wrong) console.warn('built ahead', wrong);
    PM('changed'); W.dead = true; itsThis(want().place); callOff(true); setPace(null); knew(want()); sure(want()); await done; if (world) await Promise.race([world.nearlyIs(), sleep(3000)]); callOff(false); if (world) await world.dispose();
    PM('put-away'); setPace(went && !waiting() ? null : frame, bit); await clearHouse(APP.wait, want().place); PM('cleared');
    while (!went && !waiting()) { const was = want(); await Promise.race([sleep(350), news()]); if (same(was, want())) break; }      // (they've settled on it, not just passing through. The cards in the hallway are only ever pressed on purpose)
  } } finally { setPace(null); removeEventListener('xm-pick', hear); removeEventListener('xm-lean', lean); }
}
// (a phone: the house begun behind the menu, ahead.js. Once LET'S GO's pressed, what's left of it as fast as it'll go. If it's another house they want, what there is of this one is put away and that one's begun, there
// and then, while they're still choosing. It used to be left till LET'S GO, and the whole page loaded again: four to seven seconds of it)
// (HOW OFTEN: twice, and the page starts afresh for the next, as it always used to: that one's left till LET'S GO, which loads it again. A little of the phone's memory goes each time, and a phone that's short of it shuts the game
//  with no warning. One that's shut it in the last day starts afresh every time)
async function readyAhead(pick) {
  const most = blackbox.lately() ? 0 : 2; let changes = 0; const afresh = (p) => { location.href = addressOf(p); };
  let touched = -1e9; const touch = () => { touched = performance.now(); }, TOUCH = ['pointerdown', 'pointerup', 'touchmove', 'wheel', 'scroll', 'keydown', 'click', 'xm-pick'], hands = () => performance.now() - touched < 500; for (const k of TOUCH) addEventListener(k, touch, { capture: true, passive: true });      // (hands: the menu's being touched, or was half a second ago, and what that did is still coming in)
  // (nobody touching it: most of two pictures at a time. All that moves on the menu by itself, the snow and the lights, is moved by the browser and doesn't wait for this page. It was half of one all the time, and the house was up a few seconds later for it)
  let went = null, W = null; const wrong = () => { if (!W || W.off) return; W.off = W.dead = true; const p = went || PH.now(); line.guess(null); itsThis(p.place); callOff(true); W.sure(p); };      // (another house after all: it stops at its next step)
  PH.settled.then(p => { went = p; PM('go'); setPace(null); blackbox.begin([p.me, p.place, p.mode].join(' ')); W.early = false; if (changes >= most && (W.off || !sameHouse(p, W.pick))) { afresh(p); return; } if (W.off || !sameHouse(p, W.pick)) { window.__lp && window.__lp(0); wrong(); return; } window.__lp && window.__lp(W.p || 0); W.sure(p); });
  try { for (let again = false; ; again = true) { if (again) changes++;
    begun = pick = APP.pick = { ...pick }; const w = W = { first: true, early: !went, again, pick, hands }; let sure, bad = null; w.settled = new Promise(r => { sure = r; }); w.sure = sure; if (went) sure(went); else PH.change(pick, () => { if (W !== w || (changes >= most && w.up)) return; if (changes >= most) begun = null; wrong(); if (!begun) soon(); }, () => (w.up ? 900 : 350));      // (it's all there? Then it's kept a bit longer, in case they come back to it)
    setPace(went ? null : nextFrame, () => (hands() ? 8 : 26)); const world = await buildWorld(pick, w).catch(e => { bad = e; return null; }); if (world) { APP.pick = pick; return world; }
    callOff(false); if (!w.off) { console.warn('built ahead', bad); W.off = true; setPace(null); afresh(await PH.settled); return new Promise(() => {}); }      // (it went wrong by itself: LET'S GO loads the page again, as a phone always used to)
    PM('put-away'); piccache.release(); await clearHouse(null); PM('cleared'); if (changes >= most) { PH.over(); setPace(null); afresh(await PH.settled); return new Promise(() => {}); } pick = went || PH.now();
  } } finally { PH.over(); for (const k of TOUCH) removeEventListener(k, touch, { capture: true }); }
}
// developer mode (settings cog -> DEVELOPER MODE -> the code -> a house): the test panel (devmode.js)
function devPanel() { let dev = false; try { dev = sessionStorage.getItem('xm_dev') === '1' && localStorage.getItem('xm_dev_locked') !== '1'; } catch (e) {}
  if (dev) import('./devmode.js').then(m => { if (APP.dev) APP.dev(); APP.dev = m.startDev(window.XM); }).catch(e => console.warn('dev', e)); }
devPanel();
