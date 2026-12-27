// WHAT GOES OUT ON A TELLY: the one picture a programme's painted on, 512 across, for Nan's (telly.js) and each of the clubhouse's (../club_telly.js). A programme's a painted backdrop with whatever's moving
// over the top. The new ones have several (a scene each), and the next one's painted beforehand, a sliver of each picture of the game, so a cut's no more work than any other picture. Once a programme's
// over there's nothing of it left: the same three canvases do for the lot.
//   const A = new Air()       A.c: the canvas to show       A.on(show)  this is what's on       A.ahead(ms)  a bit more of the next backdrop, if there's any to do       A.paint(t, F)  t seconds into it
//   A.off(): nothing's on (its two backdrop canvases go too)
//   a show: { back(g), draw(g, t, F) }  or, with scenes: { cuts: [[seconds, which backdrop], ...], backs: [function* (g) { ... yield ... }, ...], draw(g, t, F, S) }, S: { n: which scene, u: seconds into it,
//   k: 0 to 1 through it, d: how long it is, r: how many times it's been right round }. secs(show): how long it is, once through
import { W, H, forget } from './telly_pens.js';
import { fxBus, sfx } from '../../audio.js';
export const PX = 512, PY = 288;
const K = PX / W, sheet = () => { const c = document.createElement('canvas'); c.width = PX; c.height = PY; const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return { c, g }; };
// the programmes themselves (telly_shows.js): a lot of drawing to read, so not till somebody's got the remote in their hand, and then a file at a time with a rest between
let got = null; export const shows = () => got || (got = (async () => { for (const n of ['a', 'b', 'c', 'd', 'heroes']) { await import(`./telly_${n}.js`); await new Promise(r => setTimeout(r, 40)); } return import('./telly_shows.js'); })().catch(e => { got = null; throw e; }));
export const secs = (s) => { let d = 0; if (s.cuts) for (const c of s.cuts) d += c[0]; return d || 60; };
export class Air {
  constructor() { this.a = sheet(); this.p = this.q = null; this.c = this.a.c; this.g = this.a.g; this.S = { n: 0, u: 0, k: 0, d: 1, r: 0 }; this.s = null; this.have = this.next = -1; this.job = null; this.t = 0; }
  off() { this.s = this.job = this.p = this.q = null; forget(); }
  on(s) { if (!this.p) { this.p = sheet(); this.q = sheet(); } else if (this.job) this.q.g.restore(); this.s = s; this.have = this.next = -1; this.job = null; this.t = 0; forget(); }
  // where it's got to
  where(t) { const s = this.s, S = this.S, C = s.cuts; if (!C) { S.n = 0; S.u = t; S.k = 0; S.r = 0; S.d = 60; return S; } const T = secs(s); S.r = Math.floor(t / T); let u = t - S.r * T, i = 0; while (i < C.length - 1 && u >= C[i][0]) u -= C[i++][0]; S.n = i; S.u = u; S.d = C[i][0]; S.k = u / C[i][0]; return S; }
  back(i) { return this.s.cuts ? this.s.cuts[i][1] : 0; }
  begin(i) { const q = this.q.g, s = this.s; this.next = i; q.save(); q.clearRect(0, 0, W, H); const j = s.backs ? s.backs[i](q) : s.back(q); this.job = j && j.next ? j : null; if (!this.job) q.restore(); }
  more(ms) { const t = performance.now(); while (this.job) { if (this.job.next().done) { this.job = null; this.q.g.restore(); } else if (performance.now() - t > ms) return false; } return true; }
  // (this scene's, if it's not there yet; then the next one that's different)
  ahead(ms) { const s = this.s; if (!s) return; if (this.job) { this.more(ms); return; } const S = this.where(this.t), now = this.back(S.n); if (this.have !== now && this.next !== now) { this.begin(now); return; } if (!s.cuts || this.have !== now) return; for (let i = 1; i < s.cuts.length; i++) { const b = this.back((S.n + i) % s.cuts.length); if (b === now) continue; if (this.next !== b) this.begin(b); return; } }
  paint(t, F) { const s = this.s, g = this.g; this.t = t; const S = this.where(t), b = this.back(S.n); if (this.have !== b) { if (this.next !== b) { if (this.job) { this.job = null; this.q.g.restore(); } this.begin(b); } this.more(1e9); const o = this.p; this.p = this.q; this.q = o; this.have = b; this.next = -1; }
    g.save(); g.globalAlpha = 1; g.drawImage(this.p.c, 0, 0, W, H); s.draw(g, t, F, S); g.restore(); }
  dispose() { this.off(); this.c.width = this.c.height = 1; }
}

// ITS NOTES, OUT OF THE SET: a jingle, or a song in the middle of a programme. Only the next few are ever made at a time (step(), each picture), so there's never a lump of them, and it stops when the channel does.
//   T.play([[note, seconds], ...], how long till it starts, where the set is, whose head)       T.step()       T.hush()
export class Tunes {
  play(N, wait, at, head, v = 0.075) { this.hush(); const b = fxBus(); if (!N || !b || b.ctx.state !== 'running') return; const o = b.ctx.createGain(); o.gain.value = v / (1 + Math.max(0, head.distanceTo(at) - 1.5) * 0.35); o.connect(b.out); this.o = o; this.N = N; this.i = 0; this.t = b.ctx.currentTime + wait; }
  step() { if (!this.o) return; const b = fxBus(), c = this.o.context; if (!b || c.state !== 'running') { this.hush(); return; } const now = c.currentTime; if (this.t < now - 0.05) { if (this.i >= this.N.length && now > this.t + 0.6) { this.hush(); return; } if (this.i < this.N.length) this.t = now; }
    while (this.i < this.N.length && this.t < now + 0.2) { const [m, d] = this.N[this.i++], t = Math.max(now, this.t); if (m) for (let k = 1; k < 3; k++) { const s = c.createOscillator(), g = c.createGain(); s.type = k < 2 ? 'triangle' : 'sine'; s.frequency.value = 440 * Math.pow(2, (m - 69) / 12) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k < 2 ? 1 : 0.3, t + 0.008); g.gain.setTargetAtTime(0, t + d * 0.7, 0.05); s.connect(g).connect(this.o); s.start(t); s.stop(t + d + 0.35); } this.t += d; } }
  hush() { const o = this.o; if (!o) return; this.o = null; o.gain.setTargetAtTime(0, o.context.currentTime, 0.03); setTimeout(() => o.disconnect(), 400); }
}
// somebody's face for F, read and unpacked off to one side (drawing one that's still packed holds everything up while it's undone). There's nothing to draw till it's here, and it's forgotten if it isn't wanted by then
export function pic(F, id) { if (F[id]) return; const w = F[id] = {}; fetch(`./assets/faces/${id}.png`).then(r => r.blob()).then(b => createImageBitmap(b)).then(b => { if (F[id] === w) F[id] = b; }, () => {}); }
// the noises in a programme, between a seconds into it and b: from the set, quietly
export function cues(s, a, b, at, k = 1) { if (s.snd) for (const [t, n, v] of s.snd) if (t > a && t <= b) sfx(n, at, v * k); }
// (and is there a song that starts in there?)
export function song(s, a, b) { if (s.song) for (const q of s.song) if (q[0] > a && q[0] <= b) return q[1]; return null; }
