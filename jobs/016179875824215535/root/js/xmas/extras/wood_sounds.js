// WHAT THE WOOD SOUNDS LIKE (behind the coats: wardrobe.js): everybody's own voice, and the wind, the bells, the roar and the thaw (assets/sounds/wood/, ElevenLabs, made for this).
// Nothing's fetched till you go through the coats (in the order it'll be wanted), and it's all let go of when you come home. They're kept as they came, small, and only the few that
// are wanted next are unpacked: fifty of them unpacked at once would be more than a phone should be asked for. If one can't be had, whoever it was just burbles, as the family do.
//   const S = new WoodSounds()   S.open() you're off   S.say(name, at, who) somebody says it (gives how long it lasts, or 0: it isn't here)   S.soon(...names) get these ready
//   S.fx(name, at, vol, rate) false: it isn't here, make do     S.wind(dt, k) the wind in the trees     S.close() home again
import { audioCtx, decodeClip, playBuffer, stopVoice, turnDown, fxBus } from '../../audio.js';

/*<files>*/const FILES = {"b1":["316f7a8855",3.29],"b2":["d5e4a3f4d3",2.25],"b3":["e301cc008b",1.96],"b4":["0f6c54126c",4.36],"b5":["256f476637",3.0],"b6":["c438215868",2.87],"b7":["520f71229b",1.25],"bleat":["23a8989b23",0.91],"blizzard":["d1fedda20b",2.66],"bloom":["c14206c29d",5.04],"f1":["32edf434d1",2.85],"f10":["fbad683fff",4.28],"f11":["2a830a1b90",2.85],"f12":["786ce1760d",2.98],"f13":["b3d4bdca4e",2.51],"f14":["02948a2446",2.53],"f2":["142b756f37",5.36],"f3":["8aade18366",3.27],"f4":["f2472c9105",3.4],"f5":["622c09bb55",3.19],"f6":["ee75fbe044",2.51],"f7":["25e62d2478",3.03],"f8":["f35070cf98",3.27],"f9":["6bbaa9f19e",3.34],"flee":["65cbf5f2fb",4.05],"ice":["016eaa6ecd",1.59],"l1":["dfa90bc2c3",4.86],"l10":["99414790d8",3.68],"l2":["f5f855feca",5.46],"l3":["cd716e9125",4.05],"l4":["e42a5ec171",3.89],"l5":["69cc10f41f",3.84],"l6":["5ccab413b1",2.93],"l7":["a82f91c461",5.12],"l8":["820a2d459f",4.41],"l9":["67398ba6e1",4.41],"lampon":["8169cf3448",1.91],"m1":["6937bc2580",3.89],"m2":["1ad639cb07",2.35],"m3":["0e69b32427",3.37],"m4":["179fa640ea",4.52],"m5":["59e07c09cf",2.48],"m6":["4459a821fa",3.58],"q1":["c70e6ffb95",2.53],"q10":["cc0c54bc5b",2.87],"q2":["30f5db10f3",4.05],"q3":["e6ddab525a",4.36],"q4":["e495d07a51",2.43],"q5":["e5b3c5ba1d",2.66],"q6":["fa69c8f89f",2.25],"q7":["fa6dd35ee2",5.75],"q8":["162b60369b",2.14],"q9":["a1ebbbe1d6",2.98],"roar":["93d30a8984",4.73],"rumble":["5eb5d3ba17",2.87],"sledge":["90fc29f0ba",3.5],"snort":["cd5204d5b6",1.1],"snowfall":["e71c9f189c",1.57],"splat":["f42c29f546",0.57],"through":["25e5d27008",2.48],"wood":["edc9af543d",9.04]};/*</files>*/      // (filled in by tools/wood/sounds.py: each file's fingerprint, so sw.js can keep it on the device, and how long it lasts)
const FIRST = ['through', 'f1', 'wood', 'bleat', 'f2', 'lampon', 'ice', 'f14', 'm1', 'b1', 'sledge', 'f3', 'f5', 'q1', 'q2', 'q3', 'blizzard', 'splat', 'f6', 'q4', 'q5', 'q6', 'm2', 'b3', 'roar', 'snowfall', 'q7', 'flee', 'snort', 'l1', 'l2', 'rumble', 'bloom', 'l4', 'm3', 'f7', 'b7'], AGAIN = ['through', 'f8', 'wood', 'l6', 'rumble', 'bloom', 'l5', 'sledge', 'b2', 'q8'];
const MOST = 9, LOUD = { l: 0.80, q: 0.72, f: 0.66, b: 0.68, m: 0.66 };
// how wide a mouth is open, thirty times a second
const shape = (b) => { const d = b.getChannelData(0), w = Math.round(b.sampleRate / 30), n = Math.ceil(d.length / w), e = new Float32Array(n); let top = 1e-3; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = i * w, z = Math.min(j + w, d.length); j < z; j += 6) { s += d[j] * d[j]; c++; } e[i] = Math.sqrt(s / Math.max(1, c)); top = Math.max(top, e[i]); } for (let i = 0; i < n; i++) e[i] = Math.min(1, e[i] / top * 1.5); return e; };

export class WoodSounds {
  constructor() { this.raw = new Map(); this.buf = new Map(); this.keys = new Set(); this.on = false; this.n = this.tok = 0; this.windT = 0; }
  open(again = false) {
    if (this.on || !audioCtx()) return; this.on = true; const stop = this.stop = new AbortController(), L = [...new Set([...(again ? AGAIN : []), ...FIRST, ...AGAIN, ...Object.keys(FILES)])].filter(n => FILES[n]);
    const next = async () => { for (let n; !stop.signal.aborted && (n = L.shift());) try { const r = await fetch(`./assets/sounds/wood/${n}.mp3?v=${FILES[n][0]}`, { signal: stop.signal }); if (!r.ok) continue; const b = await r.arrayBuffer(); if (this.stop === stop) this.raw.set(n, b); } catch (e) {} }; next(); next(); next();
  }
  close() { if (!this.on) return; this.on = false; this.tok++; if (this.stop) this.stop.abort(); this.stop = null; for (const k of this.keys) stopVoice(k); this.keys.clear(); this.raw.clear(); this.buf.clear(); this.windT = 0; turnDown(0); }
  has(n) { return this.raw.has(n); }
  // unpacked (the ones used longest ago make room)
  get(n) { const B = this.buf; let p = B.get(n); if (p) { B.delete(n); B.set(n, p); return p; } const r = this.raw.get(n); if (!r) return Promise.resolve(null); p = decodeClip(r.slice(0)).then(b => { if (b && FILES[n][1] && /\d/.test(n)) b.mouth = shape(b); return b; }).catch(() => null); B.set(n, p); for (const k of B.keys()) { if (B.size <= MOST) break; if (k !== 'wood') B.delete(k); } return p; }
  soon(...L) { for (const n of L) if (this.on && this.raw.has(n)) this.get(n); }
  get live() { const c = audioCtx(); return this.on && !!c && c.state === 'running'; }
  play(n, at, vol, key, bus, rate, then) { const tok = this.tok, p = at ? at.clone() : null; this.keys.add(key); this.get(n).then(b => { if (!b || tok !== this.tok || !this.on || (then && !then(b))) return; playBuffer(b, p, vol, key, bus, rate); }); }
  // (one at a time: whoever's next cuts in)
  say(n, at, who = null) {
    if (window.__sfxLog) window.__sfxLog.push('wood:' + n + (this.raw.has(n) ? '' : ' (not here)')); if (!FILES[n] || !this.live || !this.raw.has(n)) return 0; const me = this.line = {}; turnDown(FILES[n][1]);
    this.play(n, at, LOUD[n[0]], 'wood', 'voices', 1, (b) => { if (this.line !== me) return false; if (who) { who.mouthing = b.mouth; who.mouthT = 0; } return true; }); return FILES[n][1];
  }
  hush() { this.line = null; stopVoice('wood'); }
  fx(n, at = null, vol = 1, rate = 1) { if (window.__sfxLog) window.__sfxLog.push('wood:' + n + (this.raw.has(n) ? '' : ' (not here)')); if (!this.live || !this.raw.has(n)) return false; this.play(n, at, vol, 'wood' + (this.n = (this.n + 1) % 12), false, rate); return true; }
  // (each go of it comes in as the last goes out)
  wind(dt, k = 1) { if (!this.live || !this.raw.has('wood')) return; if ((this.windT -= dt) > 0) return; this.windT = FILES.wood[1] - 1.45; this.w = !this.w; this.play('wood', null, 0.55 * k, this.w ? 'woodA' : 'woodB', 'ambience', 1); }
}

// a foot in the snow: a soft thump, then the crystals giving under it (n of them). Made up on the spot, so no two are the same
export function crunch(at, vol = 0.4, n = 6) {
  if (window.__sfxLog) window.__sfxLog.push('crunch'); const B = fxBus(); if (!B || B.ctx.state !== 'running') return; const { ctx, noise } = B, t = ctx.currentTime + 0.005, g = ctx.createGain(), p = ctx.createPanner(); g.gain.value = vol; p.panningModel = 'equalpower'; p.refDistance = 1.2; p.rolloffFactor = 1; if (p.positionX) { p.positionX.value = at.x; p.positionY.value = at.y; p.positionZ.value = at.z; } else p.setPosition(at.x, at.y, at.z); g.connect(p); p.connect(B.out);
  const one = (s, f, q, peak, len, type) => { const b = ctx.createBufferSource(), k = ctx.createBiquadFilter(), e = ctx.createGain(); b.buffer = noise; k.type = type; k.frequency.value = f; k.Q.value = q; e.gain.setValueAtTime(0.0001, s); e.gain.exponentialRampToValueAtTime(peak, s + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, s + len); b.connect(k); k.connect(e); e.connect(g); b.start(s, Math.random() * 0.8); b.stop(s + len + 0.02); };
  one(t, 210, 0.8, 0.55, 0.12, 'lowpass'); one(t + 0.01, 1500, 0.7, 0.22, 0.17, 'bandpass'); for (let i = 0; i < n; i++) one(t + 0.015 + i / n * 0.13 + Math.random() * 0.02, 1700 + Math.random() * 3200, 2.2, 0.55 - 0.35 * i / n, 0.022 + Math.random() * 0.02, 'bandpass');
  setTimeout(() => { try { g.disconnect(); p.disconnect(); } catch (e) {} }, 700);
}
