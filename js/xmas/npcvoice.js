// WHAT THE NEIGHBOURS AND THE POLICE SOUND LIKE: a real voice each (assets/voices/<who>.bin; who has which, what's spoken and how they're made: tools/voices/), from where they are, the bubble coming up as
// the words start and staying till they're done.
//   join(c)              somebody's come in (npc.js, dream/folk.js): their pack's fetched, and let go of again when they (and anybody else with the same voice) have gone. Nothing's fetched for anybody who isn't here
//   said(c, text, start) they say it out loud: start(seconds) as the words begin. False if there's no clip of it, or it's not here yet: then it's the bubble and the game's own babble, straight away. Nothing waits for it
//   cut(c, secs)         something's hit them (ouch.js, whose noise lasts secs): flat on their back, that's the end of it; still stood there, what they were just about to say comes after the yelp
// One small file a person, kept as it came (a few hundred K), and a line's decoded when it's said, off to one side: a few seconds of sound at a time, and nothing kept.
// THEY'D SOONER SAY SOMETHING THEY CAN SAY OUT LOUD: of the lines they might pick from, the ones there are clips of. A line that's for anybody at all (the clubhouse's lights, a bang) is changed for one that'll do as well.
import { audioCtx, decodeClip, playBuffer, stopVoice, moveVoice, voicePlaying, getMix, npcMuted, babble, rush, HEAR_RANGE } from '../audio.js';
import { lineHash, otherVoices } from '../voices.js';
import { Vector3 } from 'three';
import { onLeave } from '../pace.js';

/*<files>*/const FILES = {"barry.bin": "1d9cdd660c", "clive.bin": "d58cd09f42", "cyril.bin": "a14c78a641", "des.bin": "43a5d0e67b", "dot.bin": "c7c2b510d5", "geoff.bin": "f4bce7a536", "harold.bin": "17ff24a350", "hettie.bin": "2d1aa13ae9", "ivy.bin": "5306eb2a7c", "len.bin": "76c2f8fa7d", "marge.bin": "37229fdc52", "maureen.bin": "b62d6c37ff", "mensah.bin": "cdf53ccbad", "norman.bin": "94a2a57c28", "olive.bin": "ede7ab598b", "pam.bin": "53b469f04f", "pearl.bin": "fd4c960ec9", "potts.bin": "ec8452d227", "queenie.bin": "f8a51b50c3", "rao.bin": "3356a300b0", "reg.bin": "bdc65a72eb", "small.bin": "b4dfe26251", "tan.bin": "9cd278c344", "wilf.bin": "1f2885e053", "winnie.bin": "7678643013"};/*</files>*/      // (filled in by tools/teddy/prints.py)
const packs = new Map(), here = new Map(), talking = new Set(), LATE = 0.3, now = () => performance.now() / 1000, _at = new Vector3(); let beat = null, N = 0;
export const VOICE = { packs, talking, log: [], last: null };      // (for the tests: the last few things said out loud)

async function fetchPack(K) {
  if (K.coming || K.clips) return; K.coming = true;
  try { const r = await fetch('./assets/voices/' + K.id + '.bin?v=' + FILES[K.id + '.bin'], { priority: 'low' }); if (!r.ok) throw 0; const b = await r.arrayBuffer(); if (!packs.has(K.id)) return; const n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); K.at = 4 + n; K.buf = b; K.swap = J.swap; K.clips = J.clips; warm(K); }
  catch (e) { K.tries = (K.tries || 0) + 1; if (K.tries < 3) setTimeout(() => { if (packs.get(K.id) === K) fetchPack(K); }, 15000); } finally { K.coming = false; }
}
// (the first one a device ever decodes is a slow one: got out of the way beforehand)
let warmed = false;
function warm(K) { const x = audioCtx(); if (warmed || !x || x.state !== 'running') return; warmed = true; const e = Object.values(K.clips).sort((a, b) => a[1] - b[1])[0]; decodeClip(K.buf.slice(K.at + e[0], K.at + e[0] + e[1])).catch(() => {}); }
export function join(c) {
  const id = c.P && c.P.id; if (!id || c.vo || !FILES[id + '.bin']) return; let K = packs.get(id); if (!K) packs.set(id, K = { id, n: 0, clips: null, swap: null, buf: null }); K.n++; fetchPack(K);
  const V = c.vo = { K, key: 'said_' + id + '_' + ++N, tok: null, wait: 0, on: null, tpl: null }, say = c.say, fill = c.fill, pick = c.pickFrom, end = c.dispose; if (c.neighbour) here.set(id, c);
  c.pickFrom = (L) => { const M = K.clips ? L.filter(t => K.clips[lineHash(t)]) : L; return pick.call(c, M.length ? M : L); };
  if (fill) c.fill = (t, who) => { const s = fill.call(c, t, who); V.tpl = [s, t]; V.whom = who; return s; };      // (the clip's of the line as it's written, before the name goes in)
  if (c.neighbour) c.say = (t, pri) => say.call(c, instead(c, t), pri);
  c.dispose = () => { if (c.vo) { quiet(c); c.vo = null; if (here.get(id) === c) here.delete(id); if (--K.n <= 0 && packs.get(id) === K) packs.delete(id); } return end.call(c); };
}
// (somebody else now, or gone from a crowd: crowd.js)
export function leave(c) { const V = c.vo; if (!V) return; quiet(c); c.vo = null; if (here.get(V.K.id) === c) here.delete(V.K.id); if (--V.K.n <= 0 && packs.get(V.K.id) === V.K) packs.delete(V.K.id); for (const k of ['pickFrom', 'fill', 'say', 'dispose']) delete c[k]; }
const idOf = (V, t) => lineHash(V.tpl && V.tpl[0] === t ? V.tpl[1] : t);
function instead(c, t) { const V = c.vo, K = V && V.K; if (!K || !K.clips || typeof t !== 'string' || c.banks && c.banks[t]) return t; const h = idOf(V, t); if (K.clips[h]) return t; for (const [no, yes] of K.swap) if (no.includes(h)) { const s = yes[Math.floor(Math.random() * yes.length)]; return s.includes('{') ? c.fill(s, V.whom) : s; } return t; }

// they stop: whatever's being said, or about to be
export function quiet(c) { const V = c.vo; if (!V) return; if (V.tok) c.voicePending = false; V.tok = null; V.wait = 0; stopVoice(V.key); if (V.on) { V.on = null; talking.delete(c); } }
export function said(c, text, start) {
  const V = c.vo; if (!V) return false; quiet(c); const K = V.K, e = K.clips && K.clips[idOf(V, text)], ctx = audioCtx(); if (!e || !ctx || ctx.state !== 'running') return false; const m = getMix(); if (npcMuted() || !(m.master * m.voices > 0.005) || off(c) > HEAR_RANGE + 2) return false;
  // (the bubble and the words come up together, a few hundredths of a second from now; if it isn't ready by then it's the babble after all)
  const tok = V.tok = {}, give = setTimeout(() => { if (V.tok !== tok) return; V.tok = null; start(0); babble(c.headPos(_at), Math.min(14, 4 + Math.floor(text.length / 8)), c.P.pitch || 1); }, LATE * 1000);
  decodeClip(K.buf.slice(K.at + e[0], K.at + e[0] + e[1])).then(b => {
    const go = () => { if (V.tok !== tok || c.gone) return; V.tok = null; V.wait = 0; const d = begin(c, b); VOICE.log.push(VOICE.last = { who: K.id, id: idOf(V, text), text, dur: d, t: now(), took: now() - t0 }); if (VOICE.log.length > 60) VOICE.log.shift(); start(d); };
    clearTimeout(give); if (V.tok !== tok) return; const w = V.wait - now(); if (w > 0.02) setTimeout(go, w * 1000); else go(); }, () => {}); const t0 = now();
  return true;
}
const off = (c) => { const g = c.N ? c.N.g : c.g, h = g && g.player && g.player.head; return h ? c.headPos(_at).distanceTo(h) : 0; };
function begin(c, b) {
  const V = c.vo, up = 1 + (rush.voice * rush.giant - 1) * 0.55, d = playBuffer(b, c.headPos(_at), 0.8, V.key, 'voices', up); V.on = { b, t0: now() }; talking.add(c); if (c.N) c.N.quiet = Math.max(c.N.quiet || 0, d + 0.4);      // (quiet: none of the others starts up over the top of them)
  if (window.__sfxLog) window.__sfxLog.push('said_' + V.K.id);
  if (!beat) beat = setInterval(follow, 90); return d;
}
// (they're on the move, some of them: the words go with them. Only while somebody's talking)
function follow() { const t = now(); for (const c of talking) { const V = c.vo, O = V && V.on; if (!O || c.gone || !voicePlaying(V.key) && t > O.t0 + 0.3) { talking.delete(c); if (V) V.on = null; continue; } if (c.faded !== undefined && c.faded < 0.3) { quiet(c); continue; } moveVoice(V.key, c.headPos(_at)); } if (!talking.size) { clearInterval(beat); beat = null; } }
export function cut(c, secs = 0) {
  const V = c.vo; if (!V || !V.tok && !V.on) return; if (c.down || c.out || c.state === 'ko') { quiet(c); return; }
  const w = secs * 0.8; if (V.tok) { V.wait = now() + w; return; } const O = V.on; quiet(c);
  if (now() - O.t0 < 0.25) { const tok = V.tok = {}; c.speakT += w; setTimeout(() => { if (V.tok !== tok || c.gone || c.down) return; V.tok = null; begin(c, O.b); }, w * 1000); } else c.speakT = Math.min(c.speakT, 0.05);      // (only just begun: from the top again, after the yelp. Halfway through: never mind)
}
otherVoices((id, text, o) => { const c = here.get(id); return c ? said(c, text, o.onStart) : false; });
onLeave(() => { for (const c of [...talking]) quiet(c); packs.clear(); here.clear(); });
