// "OOF!": the noises somebody makes when something's hit them. Real voices (assets/sounds/ouch/), men's and women's, each a little higher or lower for whoever it is. It's slapstick: a yelp, a
// wobbly wail through the air, a groan on the floor, and a grunt getting up.
//   ouch(c, kind, vol)   c: a neighbour (npc.js) or one of the police. kind: 'ow' (stung), 'oof' (winded), 'wah' (flying), 'groan' (lying there), 'up' (getting up). Whatever they were in the
//                        middle of is cut short. Says how long it lasts, 0 if it wasn't played
//   loadOuch()           fetched and got ready beforehand, so nothing has to stop for it the first time. Till they're here (or if they can't be had) there's the game's own made-up grunt
import * as THREE from 'three';
import { audioCtx, decodeClip, playBuffer, sfx } from '../audio.js'; import { cut } from './npcvoice.js';

/*<files>*/const FILES = {"m_groan1.mp3": "d51521d19f", "m_groan2.mp3": "15df4d91a4", "m_oof1.mp3": "502f02cfb8", "m_oof2.mp3": "8bc550cfad", "m_ow1.mp3": "40380c0b39", "m_ow2.mp3": "2be416181b", "m_up.mp3": "358569c015", "m_wah.mp3": "550fb06588", "w_groan1.mp3": "37f6a38cd3", "w_groan2.mp3": "421ffc6535", "w_oof1.mp3": "7b675d660c", "w_oof2.mp3": "9c3cb5577e", "w_ow1.mp3": "c95861d603", "w_ow2.mp3": "3ab4b80ed9", "w_up.mp3": "679439925a", "w_wah.mp3": "79c8ce1e69"};/*</files>*/      // (filled in by tools/teddy/prints.py)
const KINDS = { ow: ['ow1', 'ow2'], oof: ['oof1', 'oof2'], wah: ['wah'], groan: ['groan1', 'groan2'], up: ['up'] }, LOUD = { ow: 0.62, oof: 0.7, wah: 0.8, groan: 0.55, up: 0.42 }, MOST = 4;
const got = new Map(), busy = new Map(), last = new Map(), _at = new THREE.Vector3(); let asked = false;
export function loadOuch() {
  if (asked || !audioCtx()) return; asked = true; const names = Object.keys(FILES);
  const next = async () => { for (let n; (n = names.shift());) try { const r = await fetch('./assets/sounds/ouch/' + n + '?v=' + FILES[n]); if (r.ok) { const b = await decodeClip(await r.arrayBuffer()); if (b) got.set(n.slice(0, -4), b); } } catch (e) {} }; next(); next();
}
// (cut: whatever they were saying. A groan on the floor waits its turn, though: the police have a last word as they go down)
export function ouch(c, kind, vol = 1) { if (kind === 'groan' && c.vo && (c.vo.on || c.vo.tok)) return 0; const d = noise(c, kind, vol); if (kind !== 'up') cut(c, d); return d; }
function noise(c, kind, vol) {
  loadOuch(); const id = c.P ? c.P.id : c.id || 'x', p = c.P && c.P.pitch || c.cfg && c.cfg.voicePitch || 1, now = performance.now() / 1000; let n = 0; for (const [k, t] of busy) if (t < now) busy.delete(k); else if (k !== id) n++;
  if (n >= MOST) return 0;      // (a whole roomful goes up at once: four of them are plenty to hear)
  const L = KINDS[kind], man = p < 0.95, was = last.get(id), k = L.length > 1 && L[0] === was ? L[1] : L.length > 1 && L[1] === was ? L[0] : L[Math.floor(Math.random() * L.length)], b = got.get((man ? 'm_' : 'w_') + k), at = c.headPos ? c.headPos(_at) : c.pos; last.set(id, k); if (window.__sfxLog) window.__sfxLog.push('ouch_' + kind);
  if (!b) { if (kind !== 'up') sfx('grunt', at, 0.5 * vol); return 0; }
  const rate = (man ? 0.92 + (p - 0.68) * 0.6 : 0.9 + (p - 1) * 0.5) * (0.97 + Math.random() * 0.06), d = playBuffer(b, at, LOUD[kind] * vol, 'ouch_' + id, false, rate); busy.set(id, now + d); return d;
}
