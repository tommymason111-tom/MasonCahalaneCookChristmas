// "OOF!": the noises somebody makes when something's hit them. Real voices (assets/sounds/ouch/), men's and women's, each a little higher or lower for whoever it is, and Nan's own (only ever a startled "ooh!").
// It's slapstick, as over the top as it'll go: yelps and gasps, shrieks, a "bleurgh!" for a pie in the face, an "ow" that goes on far too long, a scream (one's an opera singer's, one's a goat's) all the way
// through the air, a dying swan on the floor and a grumble getting up. Over sixty of them: whichever hasn't been heard for longest is likeliest, and nobody ever does the same one twice running.
//   ouch(c, kind, vol)   c: one of the family, a neighbour (npc.js) or one of the police. kind: 'ow' (hit), 'oof' (winded), 'wah' (flying), 'groan' (lying there), 'up' (getting up). Which ones they pick
//                        from goes by what's just hit them, if that's known (struck()). Whatever they were in the middle of is cut short. Says how long it lasts in seconds, 0 if it wasn't played
//   struck(how, v, what, part)   said just before they're told they've been hit: how: 'slap' | 'fist' | 'food' | 'prop' (something off a shelf); v: how fast; what: which food or thing it was; part: which bit of them
//   yelping(c)           how much longer they'll be at it, in seconds: anything they've got to say comes after
//   loadOuch()           the first sixteen, fetched and got ready beforehand, so nothing has to stop for it the first time; the rest come one at a time, a good while after. Till they're here there's the game's own made-up grunt
//   family(g)            the family do it too: a yelp first, then whatever they were going to say
import * as THREE from 'three';
import { audioCtx, decodeClip, playBuffer, moveVoice, fadeVoice, voicePlaying, sfx } from '../audio.js'; import { cut } from './npcvoice.js'; import { FLOOR } from '../ragdoll.js'; import { onLeave } from '../pace.js';

/*<files>*/const FILES = {"m_blurgh1.mp3": "529fb880df", "m_blurgh2.mp3": "498d609216", "m_gasp1.mp3": "bacac7b8a7", "m_groan1.mp3": "d51521d19f", "m_groan2.mp3": "15df4d91a4", "m_groan3.mp3": "172c69076f", "m_groan4.mp3": "67c529b063", "m_long1.mp3": "cf40152d8f", "m_long2.mp3": "d99df517a3", "m_oof1.mp3": "502f02cfb8", "m_oof2.mp3": "8bc550cfad", "m_oof3.mp3": "04dfc8fbad", "m_oof4.mp3": "24e441983b", "m_oof5.mp3": "ab75fe94dd", "m_ow1.mp3": "40380c0b39", "m_ow2.mp3": "2be416181b", "m_ow3.mp3": "62b4d2d455", "m_shriek1.mp3": "7841993d56", "m_up.mp3": "358569c015", "m_up2.mp3": "4d92783b9a", "m_wah.mp3": "550fb06588", "m_wah2.mp3": "a316018c8f", "m_wah3.mp3": "51ff70637d", "m_wah4.mp3": "a170b2444b", "m_wah5.mp3": "8392eecf1c", "m_yelp1.mp3": "0fa0fea652", "m_yelp2.mp3": "529a9c7a01", "m_yelp3.mp3": "66e9a17d99", "m_yelp4.mp3": "1fca14502b", "n_ooh1.mp3": "2974ad057e", "n_ooh2.mp3": "e0272288b6", "n_ooh3.mp3": "57c5a5ce9a", "n_ooh4.mp3": "42816dcaf3", "n_ooh5.mp3": "3ba991167e", "n_up1.mp3": "5b0a3f2040", "n_whee1.mp3": "1abb83ce82", "w_blurgh1.mp3": "084d713e5c", "w_blurgh2.mp3": "d3523072b2", "w_gasp1.mp3": "f8b3dad879", "w_gasp2.mp3": "605055b4de", "w_groan1.mp3": "37f6a38cd3", "w_groan2.mp3": "421ffc6535", "w_groan3.mp3": "54a53749b7", "w_groan4.mp3": "bedac6bee6", "w_groan5.mp3": "c6804a5e16", "w_long1.mp3": "b84a0a9ae8", "w_oof1.mp3": "7b675d660c", "w_oof2.mp3": "9c3cb5577e", "w_oof3.mp3": "6785ad25c2", "w_oof4.mp3": "4a7d5b0292", "w_ow1.mp3": "c95861d603", "w_ow2.mp3": "3ab4b80ed9", "w_ow3.mp3": "8a3f373136", "w_ow4.mp3": "e45ea273ee", "w_shriek1.mp3": "0b6dc48bf9", "w_up.mp3": "679439925a", "w_up2.mp3": "dfc36b3682", "w_wah.mp3": "79c8ce1e69", "w_wah2.mp3": "7b1a09648d", "w_wah3.mp3": "591386767e", "w_wah4.mp3": "044a2f6467", "w_wah5.mp3": "ff808a727e", "w_yelp1.mp3": "b13bb2da1d", "w_yelp2.mp3": "ef99231853", "w_yelp3.mp3": "5f4e48df5e", "w_yelp4.mp3": "3adede2a99", "w_yelp5.mp3": "0108ebb49e"};/*</files>*/      // (filled in by tools/teddy/prints.py)
// what they pick from, for what's happened. (tap: a light one, or something soft. shriek: a proper wallop. ow: something hard. mush: food)
const SETS = {
  m: { tap: ['yelp1', 'yelp3', 'yelp4', 'gasp1', 'ow1', 'ow2', 'yelp2'], shriek: ['shriek1', 'ow3', 'yelp2', 'yelp1', 'long1', 'ow1'], ow: ['ow1', 'ow2', 'ow3', 'yelp2', 'yelp4', 'long1', 'long2'], mush: ['blurgh1', 'blurgh2', 'gasp1', 'blurgh1', 'yelp3'],
    oof: ['oof1', 'oof2', 'oof3', 'oof4'], wah: ['wah', 'wah2', 'wah3', 'wah4', 'wah5'], groan: ['groan1', 'groan2', 'groan3', 'groan4', 'oof5', 'long2'], up: ['up', 'up2'] },
  w: { tap: ['yelp1', 'yelp2', 'yelp3', 'yelp4', 'gasp1', 'gasp2', 'ow1', 'ow2'], shriek: ['shriek1', 'ow3', 'ow4', 'yelp5', 'long1', 'yelp3'], ow: ['ow1', 'ow2', 'ow3', 'ow4', 'yelp4', 'yelp5', 'long1'], mush: ['blurgh1', 'blurgh2', 'gasp1', 'blurgh1', 'yelp2'],
    oof: ['oof1', 'oof2', 'oof3', 'oof4'], wah: ['wah', 'wah2', 'wah3', 'wah4', 'wah5'], groan: ['groan1', 'groan2', 'groan3', 'groan4', 'groan5', 'long1'], up: ['up', 'up2'] },
  n: { tap: ['ooh1', 'ooh2', 'ooh3', 'ooh4', 'ooh5'], shriek: ['ooh2', 'ooh1', 'ooh4', 'ooh5'], ow: ['ooh1', 'ooh2', 'ooh3', 'ooh4'], mush: ['ooh3', 'ooh4', 'ooh5', 'ooh2'], oof: ['ooh4', 'ooh2', 'ooh5'], wah: ['whee1', 'ooh1'], groan: ['ooh1', 'ooh3'], up: ['up1', 'ooh5'] } };
const LOUD = { tap: 0.58, shriek: 0.82, ow: 0.7, mush: 0.66, oof: 0.7, wah: 0.8, groan: 0.55, up: 0.42 }, MOST = 4;
// the family: whose set, and how much higher or lower. not: ones that aren't for them
const KIN = { tommy: ['m', 1.06], jimmy: ['m', 0.93], paul: ['m', 0.9], michael: ['m', 0.98, ['blurgh2', 'wah5', 'groan4', 'groan3', 'oof5']], karen: ['w', 0.98], lisa: ['w', 0.95], charli: ['w', 1.06], sophie: ['w', 1.1], joan: ['n', 1] };
// (what's a mouthful of mush and what's a clonk: food's soft unless it's one of these, and a thing's hard unless it's one of those)
const HARD = /^(can|beer|pint|cider|wine|spirit|coffee|soft|cup|glass|mug|carrot|apple|pear|dart|bat|choc|cookie|sprout|baguette|pretzel)$|prosecco|baileys|sherry|bottle|candy|cane|sweet|celebr|qstreet|cracker|nut/i, SOFT = /cushion|pillow|towel|cloth|soft|hat|sock|slipper|scarf|jumper|paper|card|magazine|bag|blanket/i;

const first = (n) => /_(ow|oof)[12]|_groan[12]|_wah\.|_up\./.test(n), got = new Map(), used = new Map(), last = new Map(), live = new Map(), wait = new Map(), _at = new THREE.Vector3(), now = () => performance.now() / 1000, rnd = (a, b) => a + Math.random() * (b - a);
let asked = false, dec = null, beat = null, N = 0; const F = { how: '', v: 0, what: '', face: false, t: -9 }; export const OUCH = { got, live, SETS, files: FILES, last: null };      // (for the tests)

// (a buffer at the clips' own 32,000 a second takes two thirds of the room it would at the headset's. And some players put a bit of nothing in front: off it comes, or the yelp's late)
async function fetchOne(n) {
  try { const r = await fetch('./assets/sounds/ouch/' + n + '?v=' + FILES[n]); if (!r.ok) return; const a = await r.arrayBuffer(); let b = null; try { dec = dec || new OfflineAudioContext(1, 1, 32000); b = await dec.decodeAudioData(a.slice(0)); } catch (e) { b = await decodeClip(a); } if (!b) return;
    const d = b.getChannelData(0), q = b.sampleRate; let i = 0; while (i < d.length && Math.abs(d[i]) < 0.012) i++; if (i > q * 0.012 && i < d.length / 2) { const s = i - Math.round(q * 0.003), c = audioCtx().createBuffer(1, d.length - s, q); c.copyToChannel(d.subarray(s), 0); b = c; } got.set(n.slice(0, -4), b); } catch (e) {}
}
export function loadOuch() {
  if (asked || !audioCtx()) return; asked = true; const names = Object.keys(FILES), A = names.filter(first), B = names.filter(n => !first(n)).sort((a, b) => a.slice(-5) < b.slice(-5) ? -1 : 1);
  const next = async () => { for (let n; (n = A.shift());) await fetchOne(n); }; next(); next();
  const more = async () => { if (document.hidden) { setTimeout(more, 4000); return; } const n = B.shift(); if (!n) { dec = null; return; } await fetchOne(n); setTimeout(more, 260); }; setTimeout(more, 15000);
}
export function struck(how, v = 0, what = '', part = null) { F.how = how; F.v = v; F.what = String(what); F.face = !!part && part.name === 'head'; F.t = now(); }
// which set: from what's just hit them, if anything's been said about it in the last moment
function feel(c, kind) {
  if (kind !== 'ow' && kind !== 'oof') return kind; const how = now() - F.t < 0.08 ? F.how : '', over = c.down || c.state === 'ko'; F.how = ''; if (!how) return kind;
  if (over && c.stateT > 0.3) return 'oof';      // (flat out already)
  if (how === 'food') return HARD.test(F.what) ? 'ow' : 'mush'; if (how === 'prop') return SOFT.test(F.what) ? 'tap' : 'ow'; if (how === 'fist') return F.face ? 'ow' : 'oof';
  return F.v > 3 || over && (F.v || Math.random() < 0.7) ? 'shriek' : 'tap';
}
const talking = (c) => !!(c.vo && (c.vo.on || c.vo.tok));
export const yelping = (c) => { const L = live.get(idOf(c)); return L ? Math.max(0, L.end - now()) : 0; };
// (cut: whatever they were saying. A groan on the floor waits its turn, though: the police have a last word as they go down, and the neighbours have plenty to say from there)
export function ouch(c, kind, vol = 1) {
  if (kind === 'groan' && (talking(c) || c.cross)) { if (c.state === 'ko') { wait.set(idOf(c), { c, t: now(), at: 0 }); start(); } return 0; }
  if (kind === 'up') { const L = live.get(idOf(c)); if (L && L.kind === 'groan' && L.end - now() > 0.4 && Math.random() < 0.6) return 0; }      // (still milking it as they get up)
  const late = F.how && now() - F.t < 0.08 ? 0.1 : 0, d = noise(c, feel(c, kind), vol, kind, late); if (kind !== 'up') cut(c, d);
  if (c.P && c.state === 'ko' && (kind === 'ow' || kind === 'oof') && !(c.air > 0) && !(c.moanT > 0)) { const t = now(); wait.set(idOf(c), { c, t: t + d, at: t + d + rnd(0.15, 0.5) }); start(); } return d;      // (a neighbour, over they've gone: a groan in a bit, if they're still lying there)
}
const idOf = (c) => c.P ? c.P.id : c.id || 'x';
// whichever of them's been heard least lately, more or less, and never the one they did last
function pick(sex, set, id, not) {
  const S = SETS[sex], can = (L) => L.filter(k => got.has(sex + '_' + k) && !(not && not.includes(k))); let L = can(S[set]); if (!L.length) L = can(S[set === 'mush' || set === 'tap' || set === 'shriek' ? 'ow' : 'oof']); if (!L.length) return null;
  const was = last.get(id); L = L.filter(k => k !== was); if (!L.length) L = can([...S.ow, ...S.oof]).filter(k => k !== was); if (!L.length) return null; L.sort((a, b) => (used.get(sex + a) || 0) - (used.get(sex + b) || 0)); return L[Math.floor(Math.random() * Math.ceil(L.length / 2))];
}
function noise(c, set, vol, kind, late = 0) {
  loadOuch(); if (!audioCtx()) return 0; const id = idOf(c), kin = !c.P && KIN[id], p = c.P && c.P.pitch || c.cfg && c.cfg.voicePitch || 1, t = now(); let n = 0; for (const [k, L] of live) if (k !== id && L.end > t) n++;
  if (n >= MOST) return 0;      // (a whole roomful goes up at once: four of them are plenty to hear)
  const sex = kin ? kin[0] : p < 0.95 ? 'm' : 'w', k = pick(sex, set, id, kin && kin[2]), at = c.headPos ? c.headPos(_at) : c.pos, key = 'ouch_' + id; if (window.__sfxLog) window.__sfxLog.push('ouch_' + kind + (k ? ':' + sex + '_' + k : ''));
  if (!k) { if (kind !== 'up' && sex !== 'n') sfx('grunt', at, 0.5 * vol); return 0; }
  last.set(id, k); used.set(sex + k, ++N); const rate = (kin ? kin[1] : sex === 'm' ? 0.92 + (p - 0.68) * 0.6 : 0.9 + (p - 1) * 0.5) * (0.96 + Math.random() * 0.08); fadeVoice(key, 0.04); const B = got.get(sex + '_' + k), d = B.duration / rate + late, L = { c, id, key, kind, t0: t, end: t + d, vol, slow: 0 }, go = () => playBuffer(B, c.headPos ? c.headPos(_at) : c.pos, LOUD[set] * vol, key, false, rate); live.set(id, L); start();
  if (late) setTimeout(() => { if (live.get(id) === L && !c.gone && !c.disposed) go(); }, late * 1000); else go();      // (late: the smack first, then the yelp, or neither's heard properly)
   OUCH.last = { id, kind, set, k: sex + '_' + k, d, rate }; return d;
}
// WHILE THEY'RE AT IT, sixteen times a second and only then: it goes along with them, a scream lasts till they've landed, on the floor or the furniture (and there's another breath in them if they haven't), and it stops for anything they've got to say
function start() { if (!beat) beat = setInterval(tick, 60); }
const high = (c) => { const b = c.rag && c.rag.parts.pelvis.body.position; return b ? b.y - (FLOOR.at ? FLOOR.at(b.x, b.z) || 0 : 0) : 0; }, landed = (c) => { if (!c.rag || c.rag.mode !== 'ragdoll') return true; const y = high(c); return y < 0.34 || y < 0.6 && c.rag.speed() < 2; };
function tick() {
  const t = now(); for (const [id, L] of live) { const c = L.c; if (c.gone || c.disposed) { fadeVoice(L.key, 0.1); live.delete(id); continue; }
    if (L.kind === 'wah' && t - L.t0 > 0.3) { const v = c.rag ? c.rag.speed() : 0; L.slow = v < 0.8 ? L.slow + 1 : 0; if (landed(c) || L.slow > 4) { fadeVoice(L.key, 0.07); live.delete(id); continue; } if (t > L.end - 0.05 && high(c) > 0.9 && v > 2 && !(KIN[id] && KIN[id][0] === 'n')) { live.delete(id); noise(c, 'wah', L.vol, 'wah'); continue; } }
    if ((L.kind === 'groan' || L.kind === 'up' || L.kind === 'oof') && c.vo && c.vo.on && voicePlaying(L.key)) { fadeVoice(L.key, 0.14); live.delete(id); continue; }
    if (t > L.end) { live.delete(id); continue; } if (c.headPos) moveVoice(L.key, c.headPos(_at)); }
  for (const [id, W] of wait) { const c = W.c; if (c.gone || c.disposed || c.state !== 'ko' || t - W.t > 5) wait.delete(id); else if (t > W.at && !talking(c) && !c.cross && !live.has(id) && c.rag.speed() < 1.5) { wait.delete(id); noise(c, 'groan', 1, 'groan'); } }
  if (!live.size && !wait.size) { clearInterval(beat); beat = null; }
}
onLeave(() => { live.clear(); wait.clear(); last.clear(); if (beat) { clearInterval(beat); beat = null; } F.how = ''; });

// ---- THE FAMILY. They've something to say when they're hit as it is: that waits till the yelp's done
const FLY = new Set(['launched', 'WORTH IIIIIIT!', 'Waaaaaah!']);
export function family(g) { loadOuch(); g.feel = struck; for (const c of g.cast) if (KIN[c.id]) feels(c); }
function feels(c) {
  if (c.feels) return; c.feels = true; const { slap, hitBy, released, update, say } = c; let hold = false, q = null, qt = 0, until = 0, air = 0, moan = 0, was = '', downT = 0, slow = 0;
  const yelp = (kind, vol = 1) => { const d = ouch(c, kind, vol); if (d) until = now() + d * 0.94; return d; }, fly = () => { if (!air) { air = 0.01; return yelp('wah') > 0; } return true; };
  // (hit: anything they say to it is held on to, and said when the yelp's over)
  const hit = (fn, a, kind) => { hold = true; q = null; let r; try { r = fn.apply(c, a); } finally { hold = false; } if (r) { const over = c.state === 'ko'; yelp(over && kind === 'hitBy' ? 'oof' : 'ow', kind === 'hitBy' && !over ? 0.8 : 1); was = c.state; if (over && !air) moan = rnd(0.4, 0.8); } return r; };
  c.slap = (...a) => hit(slap, a, 'slap'); c.hitBy = (...a) => hit(hitBy, a, 'hitBy');
  c.say = (t, pri = null) => {
    if (hold) { q = [t, pri]; qt = now(); return true; }
    if (FLY.has(t) && c.rag.mode === 'ragdoll') { if (!fly()) return say.call(c, t, pri); const s = c.banks.launched ? c.line('launched') : t; if (s) c.showLine(s, 6, 0); return true; }      // (the bubble, with the scream in place of the babble)
    if (now() < until) { if (pri === null || pri < 4) return false; q = [t, pri]; qt = now(); return true; } return say.call(c, t, pri); };
  c.released = (...a) => { const s = c.state; released.apply(c, a); if (s === 'grabbed' && c.state === 'ko' && c.rag.speed() > 4) fly(); };
  c.update = (dt, ctx) => {
    update.call(c, dt, ctx); if (q && now() >= until) { const [t, pri] = q; q = null; if (now() - qt < 4 && !c.down) say.call(c, t, pri); }
    const s = c.state, r = c.rag; if (s === 'ko' && r.mode === 'ragdoll') { downT += dt; if (was !== 'ko' && now() > until && !air) { if (r.speed() > 5) fly(); else yelp('oof'); moan = moan || rnd(0.4, 0.8); }      // (over they've gone, and nobody's said why: a car, a bang)
      if (air) { air += dt; const v = r.speed(); slow = v < 0.8 ? slow + dt : 0; if (air > 0.22 && (landed(c) || slow > 0.25)) { if (v > 1 || air > 0.6) yelp('oof', 0.9); air = slow = 0; moan = rnd(0.4, 0.8); } } else if (moan > 0 && (moan -= dt) <= 0) { moan = 0; if (yelping(c)) moan = 0.2; else yelp('groan', 0.9); } }
    else { if (was === 'ko' && s === 'recover' && downT > 0.8) yelp('up'); air = moan = downT = 0; } was = s; };
}
