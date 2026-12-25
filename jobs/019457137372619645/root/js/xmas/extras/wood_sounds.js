// WHAT THE WOOD SOUNDS LIKE (behind the coats: wardrobe.js): everybody's own voice, and the wind, the bells, the roar and the thaw (assets/sounds/wood/, ElevenLabs, made for this).
// They're fetched as soon as there's a wardrobe to go through (in the order they'll be wanted: a megabyte and a half, all told). Left till you'd gone through, they stood in line behind the rest of the house, and
// the first few lines came and went without a sound. They're kept as they came, small, and only the few that are wanted next are unpacked: fifty of them unpacked at once would be more than a phone should be
// asked for. If one can't be had, whoever it was just burbles, as the family do; if it's only late, they wait for it (coming()).
//   const S = new WoodSounds()   S.fetch() start getting them   S.ahead(again) you're stood at the wardrobe: the first few unpacked   S.open() you're off   S.say(name, at, who) somebody says it (gives how long it lasts, or 0: it isn't here)   S.soon(...names) get these ready
//   S.fx(name, at, vol, rate) false: it isn't here, make do     S.coming(name) not here yet, but on its way (and it's next)     S.wind(dt, k) the wind in the trees     S.close() home again     S.drop() the house is finished with
import { audioCtx, decodeClip, playBuffer, stopVoice, turnDown, fxBus } from '../../audio.js';

/*<files>*/const FILES = {"b1":["f1379651bb",3.29],"b2":["8acc849d36",2.25],"b3":["1dcb2c74bd",1.96],"b4":["22400b444c",4.31],"b5":["c880696b1f",3.0],"b6":["5cc696facd",2.87],"b7":["197c4c6003",1.25],"bleat":["ee7e8fe505",0.91],"blizzard":["9d114023c0",2.66],"bloom":["70867ea849",5.04],"f1":["59b7ec67e0",2.87],"f10":["723962067c",4.26],"f11":["a273153be6",2.87],"f12":["832c0d962e",2.98],"f13":["b47776a951",2.51],"f14":["218ef51a5f",2.53],"f2":["6d0a7e65cf",5.36],"f3":["00bf731495",3.27],"f4":["5c3fa7ab38",3.4],"f5":["6f2dd7352f",3.19],"f6":["476e90a3f1",2.51],"f7":["82d5155cb5",3.03],"f8":["701ea4a188",3.27],"f9":["9162687828",3.32],"flee":["3a716f8a32",4.05],"ice":["3624aaad31",1.59],"l1":["2cddf663da",4.86],"l10":["c74907c37f",3.68],"l2":["db532d176d",5.33],"l3":["e3d817483f",4.05],"l4":["6feda4b77b",3.89],"l5":["46e3f625a7",3.84],"l6":["d296ae1127",2.93],"l7":["bff12784f0",5.12],"l8":["789be39fd1",4.26],"l9":["dc020bbd7f",4.41],"lampon":["68326e3daf",1.91],"m1":["7b2ba5b890",3.71],"m2":["599515a32c",2.35],"m3":["3c44a71951",3.37],"m4":["f933180244",4.52],"m5":["34ebc2bfad",2.48],"m6":["e751cb9f67",3.58],"q1":["0fa057d6ca",2.53],"q10":["1c50c9f9b2",2.87],"q2":["664a9efaf5",4.05],"q3":["9d77b85417",4.36],"q4":["22b9174248",2.43],"q5":["24b9785a0b",2.66],"q6":["c00f295b4a",2.25],"q7":["0077ea5aec",5.72],"q8":["9b60d38c58",2.14],"q9":["b8440756dd",2.98],"roar":["9ed58c0cc0",4.73],"rumble":["76b27fe26b",2.87],"sledge":["b7489283fd",3.5],"snort":["5e1622d589",1.1],"snowfall":["cfcff5d6aa",1.57],"splat":["794e60b17c",0.57],"through":["b12dcc8728",2.48],"wood":["ddef341105",9.04]};/*</files>*/      // (filled in by tools/wood/sounds.py: each file's fingerprint, so sw.js can keep it on the device, and how long it lasts)
const FIRST = ['through', 'f1', 'wood', 'bleat', 'f2', 'lampon', 'ice', 'f14', 'm1', 'b1', 'sledge', 'f3', 'f5', 'q1', 'q2', 'q3', 'blizzard', 'splat', 'f6', 'q4', 'q5', 'q6', 'm2', 'b3', 'roar', 'snowfall', 'q7', 'flee', 'snort', 'l1', 'l2', 'rumble', 'bloom', 'l4', 'm3', 'f7', 'b7'], AGAIN = ['through', 'f8', 'wood', 'l6', 'rumble', 'bloom', 'l5', 'sledge', 'b2', 'q8'];
const MOST = 9, LOUD = { l: 0.80, q: 0.72, f: 0.66, b: 0.68, m: 0.66 };
// how wide a mouth is open, thirty times a second
const shape = (b) => { const d = b.getChannelData(0), w = Math.round(b.sampleRate / 30), n = Math.ceil(d.length / w), e = new Float32Array(n); let top = 1e-3; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = i * w, z = Math.min(j + w, d.length); j < z; j += 6) { s += d[j] * d[j]; c++; } e[i] = Math.sqrt(s / Math.max(1, c)); top = Math.max(top, e[i]); } for (let i = 0; i < n; i++) e[i] = Math.min(1, e[i] / top * 1.5); return e; };

export class WoodSounds {
  constructor() { this.raw = new Map(); this.buf = new Map(); this.keys = new Set(); this.on = false; this.n = this.tok = 0; this.windT = 0; this.todo = null; this.out = new Set(); }
  // (two at a time for the first dozen, then one, out of everybody else's way; three once you're there)
  fetch() { if (this.todo) return; this.stop = new AbortController(); this.todo = [...new Set([...FIRST, ...AGAIN, ...Object.keys(FILES)])].filter(n => FILES[n]); this.pump(); }
  pump() { while (this.todo && this.todo.length && this.out.size < (this.on ? 3 : this.raw.size < 12 ? 2 : 1)) this.one(this.todo.shift()); }
  async one(n, tries = 0) {
    const s = this.stop; this.out.add(n); let ok = false; try { const r = await fetch(`./assets/sounds/wood/${n}.mp3?v=${FILES[n][0]}`, { signal: s.signal, priority: this.on || this.raw.size < 12 ? 'high' : 'low' }); if (r.ok) { const b = await r.arrayBuffer(); if (this.stop === s) { this.raw.set(n, b); ok = true; } } } catch (e) {}
    if (this.stop !== s) return; this.out.delete(n); if (!ok && tries < 2 && !this.on) setTimeout(() => { if (this.stop === s && !this.raw.has(n) && !this.out.has(n)) this.one(n, tries + 1); }, 4000); this.pump();
  }
  // is it on its way? (and if it's still stood in line, it's at the front of it now)
  coming(n) { if (!FILES[n] || !this.live || this.raw.has(n)) return false; if (this.out.has(n)) return true; const i = this.todo ? this.todo.indexOf(n) : -1; if (i < 0) return false; this.todo.splice(i, 1); this.one(n); return true; }
  ahead(again = false) { if (audioCtx()) for (const n of again ? ['through', 'f8', 'wood'] : ['through', 'f1', 'bleat', 'wood']) if (this.raw.has(n)) this.get(n); }
  open(again = false) {
    if (this.on || !audioCtx()) return; this.on = true; this.fetch(); const was = this.todo, L = again ? AGAIN : FIRST; this.todo = [...new Set([...L.filter(n => was.includes(n)), ...was])]; for (const n of Object.keys(FILES)) if (!this.raw.has(n) && !this.out.has(n) && !this.todo.includes(n)) this.todo.push(n); this.pump();      // (any that couldn't be had before get another go)
  }
  close() { if (!this.on) return; this.on = false; this.tok++; for (const k of this.keys) stopVoice(k); this.keys.clear(); this.buf.clear(); this.windT = 0; turnDown(0); }
  drop() { this.close(); if (this.stop) this.stop.abort(); this.stop = this.todo = null; this.out.clear(); this.raw.clear(); this.buf.clear(); }
  has(n) { return this.raw.has(n); }
  lasts(n) { return FILES[n] ? FILES[n][1] : 0; }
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
