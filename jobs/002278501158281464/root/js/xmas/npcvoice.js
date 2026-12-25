// WHAT THE NEIGHBOURS AND THE POLICE SOUND LIKE: a real voice each (assets/voices/<who>.bin; who has which, what's spoken and how they're made: tools/voices/), from where they are, the bubble coming up as
// the words start and staying till they're done.
//   join(c)              somebody's come in (npc.js, dream/folk.js): their pack's fetched, and let go of again when they (and anybody else with the same voice) have gone. Nothing's fetched for anybody who isn't here
//   said(c, text, start) they say it out loud: start(seconds) as the words begin. False if there's no clip of it, or it's not here yet: then it's the bubble and the game's own babble, straight away. Nothing waits for it
//   more(c, kind)        another pack of theirs, <who>_<kind>.bin, fetched when it's wanted: 'rude', what they say when you've hit them, and 'mad', when you won't stop (rude.js). clipped(c, lines): any of these come yet?      speaking(c)  they're saying something, or just about to
//   cut(c, secs)         something's hit them (ouch.js, whose noise lasts secs): flat on their back, that's the end of it; still stood there, what they were just about to say comes after the yelp
// One small file a person, kept as it came (a few hundred K), and a line's decoded when it's said, off to one side: a few seconds of sound at a time, and nothing kept.
// THEY'D SOONER SAY SOMETHING THEY CAN SAY OUT LOUD: of the lines they might pick from, the ones there are clips of. A line that's for anybody at all (the clubhouse's lights, a bang) is changed for one that'll do as well.
import { audioCtx, decodeClip, playBuffer, stopVoice, moveVoice, voicePlaying, getMix, npcMuted, babble, turnDown, rush, HEAR_RANGE } from '../audio.js';
import { lineHash, otherVoices } from '../voices.js';
import { Vector3 } from 'three';
import { onLeave } from '../pace.js';

/*<files>*/const FILES = {"barry.bin": "1d9cdd660c", "barry_mad.bin": "ac0eca2ae0", "barry_rude.bin": "9c7b4d1921", "clive.bin": "d58cd09f42", "clive_mad.bin": "e4871d74bb", "clive_rude.bin": "07449f21df", "cyril.bin": "a14c78a641", "cyril_mad.bin": "2307429557", "cyril_rude.bin": "bc79ceef62", "des.bin": "43a5d0e67b", "des_mad.bin": "b7caed83e2", "des_rude.bin": "cd43f8a4e5", "dot.bin": "c7c2b510d5", "dot_mad.bin": "f2b7e1002b", "dot_rude.bin": "052ef2ca77", "geoff.bin": "f4bce7a536", "geoff_mad.bin": "62c04e8d4a", "geoff_rude.bin": "143562ede0", "harold.bin": "17ff24a350", "harold_mad.bin": "82ffb4fb36", "harold_rude.bin": "6ff55360d4", "hettie.bin": "2d1aa13ae9", "hettie_mad.bin": "ad649dab89", "hettie_rude.bin": "08977ed68e", "ivy.bin": "5306eb2a7c", "ivy_mad.bin": "ecb6ce6148", "ivy_rude.bin": "6bd6fe7937", "len.bin": "76c2f8fa7d", "len_mad.bin": "92ccb9d55f", "len_rude.bin": "bb59c1e928", "marge.bin": "37229fdc52", "marge_mad.bin": "6f2ddc03cf", "marge_rude.bin": "2e605e9a99", "maureen.bin": "b62d6c37ff", "maureen_mad.bin": "11943deed7", "maureen_rude.bin": "dada769533", "mensah.bin": "cdf53ccbad", "mensah_rude.bin": "c65d5c718a", "norman.bin": "94a2a57c28", "norman_mad.bin": "861a64691f", "norman_rude.bin": "36ab0200af", "olive.bin": "ede7ab598b", "olive_mad.bin": "e5f2c282f3", "olive_rude.bin": "db11b0fe76", "pam.bin": "53b469f04f", "pam_mad.bin": "d78251eec8", "pam_rude.bin": "6bb4c9c974", "pearl.bin": "fd4c960ec9", "pearl_mad.bin": "27a0f40ce5", "pearl_rude.bin": "0741c652b2", "potts.bin": "ec8452d227", "potts_rude.bin": "aa1d5e81a9", "queenie.bin": "f8a51b50c3", "queenie_mad.bin": "ffcbe51cae", "queenie_rude.bin": "265f4acc70", "rao.bin": "3356a300b0", "rao_rude.bin": "f9888b6b9f", "reg.bin": "bdc65a72eb", "reg_mad.bin": "602342e75f", "reg_rude.bin": "af32f5bd96", "small.bin": "b4dfe26251", "small_rude.bin": "2856ffa071", "tan.bin": "9cd278c344", "tan_rude.bin": "60af377b47", "wilf.bin": "1f2885e053", "wilf_mad.bin": "67baae7ca9", "wilf_rude.bin": "1833384df8", "winnie.bin": "7678643013", "winnie_mad.bin": "e253bc7da6", "winnie_rude.bin": "a684c47a50"};/*</files>*/      // (filled in by tools/teddy/prints.py)
const packs = new Map(), here = new Map(), talking = new Set(), LATE = 0.9, GIVE_UP = 5, now = () => performance.now() / 1000, _at = new Vector3(); let beat = null, N = 0;
export const VOICE = { packs, talking, log: [], last: null };      // (for the tests: the last few things said out loud)

async function fetchPack(K) {
  if (K.coming || K.clips) return; K.coming = true;
  try { const r = await fetch('./assets/voices/' + K.id + '.bin?v=' + FILES[K.id + '.bin']); if (!r.ok) throw 0; const b = await r.arrayBuffer(); if (!packs.has(K.id)) return; const n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); K.at = 4 + n; K.buf = b; K.swap = J.swap; K.clips = J.clips; warm(K); }
  catch (e) { K.tries = (K.tries || 0) + 1; if (K.tries < 5) setTimeout(() => { if (packs.get(K.id) === K) fetchPack(K); }, 4000 * K.tries); } finally { K.coming = false; }
}
// (the first one a device ever decodes is a slow one: got out of the way beforehand)
let warmed = false;
function warm(K) { const x = audioCtx(); if (warmed || !x || x.state !== 'running') return; warmed = true; const e = Object.values(K.clips).sort((a, b) => a[1] - b[1])[0]; decodeClip(K.buf.slice(K.at + e[0], K.at + e[0] + e[1])).catch(() => {}); }
export function more(c, kind) {
  const K = c.vo && c.vo.K, f = K && K.id + '_' + kind + '.bin'; if (!K || !FILES[f] || K.asked && K.asked.has(kind)) return; (K.asked || (K.asked = new Set())).add(kind);
  const go = async () => { for (let i = 0; i < 3; i++) try { const r = await fetch('./assets/voices/' + f + '?v=' + FILES[f], { priority: 'low' }); if (!r.ok) throw 0; const buf = await r.arrayBuffer(); if (packs.get(K.id) !== K) return; const n = new DataView(buf).getUint32(0, true); (K.more || (K.more = [])).push({ buf, at: 4 + n, clips: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))).clips }); return; } catch (e) { await new Promise(r => setTimeout(r, 6000)); if (packs.get(K.id) !== K) return; } };
  go();
}
// where somebody's clip of a line is: their own pack, or one of the others
function find(K, h) { if (K.clips && K.clips[h]) return K; if (K.more) for (const B of K.more) if (B.clips[h]) return B; return null; }
export const clipped = (c, L) => { const K = c.vo && c.vo.K; return !K || !K.clips || L.some(t => find(K, lineHash(t))); };
export const speaking = (c) => !!(c.voicePending || c.vo && (c.vo.tok || c.vo.on));
export function join(c) {
  const id = c.P && c.P.id; if (!id || c.vo || !FILES[id + '.bin']) return; let K = packs.get(id); if (!K) packs.set(id, K = { id, n: 0, clips: null, swap: null, buf: null }); K.n++; fetchPack(K).then(() => more(c, 'rude'));
  const V = c.vo = { K, key: 'said_' + id + '_' + ++N, tok: null, wait: 0, on: null, tpl: null, born: now() }, say = c.say, fill = c.fill, pick = c.pickFrom, end = c.dispose; if (c.neighbour) here.set(id, c);
  c.pickFrom = (L) => { const M = K.clips ? L.filter(t => find(K, lineHash(t))) : L; return pick.call(c, M.length ? M : L); };
  if (fill) c.fill = (t, who) => { const s = fill.call(c, t, who); V.tpl = [s, t]; V.whom = who; return s; };      // (the clip's of the line as it's written, before the name goes in)
  // (their voice is still on its way: they wait a moment for it, they don't mumble. Whoever asked asks again. Not when something's just hit them)
  if (c.neighbour) c.say = (t, pri) => !K.clips && !((pri || 0) >= 5) && now() - V.born < 12 ? false : say.call(c, instead(c, t), pri);
  c.dispose = () => { if (c.vo) { quiet(c); c.vo = null; if (here.get(id) === c) here.delete(id); if (--K.n <= 0 && packs.get(id) === K) packs.delete(id); } return end.call(c); };
}
// (somebody else now, or gone from a crowd: crowd.js)
export function leave(c) { const V = c.vo; if (!V) return; quiet(c); c.vo = null; if (here.get(V.K.id) === c) here.delete(V.K.id); if (--V.K.n <= 0 && packs.get(V.K.id) === V.K) packs.delete(V.K.id); for (const k of ['pickFrom', 'fill', 'say', 'dispose']) delete c[k]; }
const idOf = (V, t) => lineHash(V.tpl && V.tpl[0] === t ? V.tpl[1] : t);
function instead(c, t) { const V = c.vo, K = V && V.K; if (!K || !K.clips || typeof t !== 'string' || c.banks && c.banks[t]) return t; const h = idOf(V, t); if (find(K, h)) return t; for (const [no, yes] of K.swap) if (no.includes(h)) { const s = yes[Math.floor(Math.random() * yes.length)]; return s.includes('{') ? c.fill(s, V.whom) : s; } return t; }

// they stop: whatever's being said, or about to be
export function quiet(c) { const V = c.vo; if (!V) return; if (V.tok) c.voicePending = false; V.tok = null; V.wait = 0; stopVoice(V.key); if (V.on) { V.on = null; talking.delete(c); } }
export function said(c, text, start) {
  const V = c.vo; if (!V) return false; quiet(c); V.spoke = false; const id = idOf(V, text), K = V.K, B = find(K, id), e = B && B.clips[id], ctx = audioCtx(); if (!e || !ctx || ctx.state !== 'running') return false; const m = getMix(); if (npcMuted() || !(m.master * m.voices > 0.005) || off(c) > HEAR_RANGE + 2) return false;
  // (the bubble and the words come up together, a few hundredths of a second from now. A headset with its hands full can take a good deal longer over it: after a second the bubble comes up by itself and the words follow as soon as they're ready.
  // It's only the babble if the clip can't be played at all: on a busy headset it used to be the babble most of the time, and nobody heard them talk)
  const tok = V.tok = {}, t0 = now(); let up = false; const mumble = () => { if (V.tok !== tok) return; V.tok = null; V.spoke = false; if (!up) start(0); babble(c.headPos(_at), Math.min(14, 4 + Math.floor(text.length / 8)), c.P.pitch || 1); };
  const first = setTimeout(() => { if (V.tok !== tok || c.gone) return; up = true; start(1.2 + text.length * 0.06); c.voicePending = true; }, LATE * 1000), last = setTimeout(mumble, GIVE_UP * 1000);
  decodeClip(B.buf.slice(B.at + e[0], B.at + e[0] + e[1])).then(b => {
    const go = () => { if (V.tok !== tok || c.gone) return; V.tok = null; V.wait = 0; c.voicePending = false; const d = begin(c, b); VOICE.log.push(VOICE.last = { who: K.id, id, text, dur: d, t: now(), took: now() - t0 }); if (VOICE.log.length > 60) VOICE.log.shift(); if (up) c.speakT = Math.max(c.speakT || 0, d + 0.5); else start(d); };
    clearTimeout(first); clearTimeout(last); if (V.tok !== tok) return; if (!b) return mumble(); const w = V.wait - now(); if (w > 0.02) setTimeout(go, w * 1000); else go(); }, () => { clearTimeout(first); clearTimeout(last); mumble(); });
  return true;
}
const off = (c) => { const g = c.N ? c.N.g : c.g, h = g && g.player && g.player.head; return h ? c.headPos(_at).distanceTo(h) : 0; };
function begin(c, b) {
  const V = c.vo, up = 1 + (rush.voice * rush.giant - 1) * 0.55, d = playBuffer(b, c.headPos(_at), 1, V.key, 'voices', up); if (off(c) < 8) turnDown(d, 0.6);      // (everything else steps back a little while somebody near you's speaking)
  V.on = { b, t0: now() }; V.spoke = true; talking.add(c); if (c.N) c.N.quiet = Math.max(c.N.quiet || 0, d + 0.4);      // (quiet: none of the others starts up over the top of them)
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
