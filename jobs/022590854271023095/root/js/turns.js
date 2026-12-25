// NOTHING'S WRITTEN OVER WHILE THE CHIP'S STILL LOOKING AT IT (an iPhone or an iPad). Everybody's bones go to the graphics chip as a little picture of numbers, a new lot every picture. They were put straight
// over the last lot, which the chip hadn't finished drawing from: Safari waits till it has, so the page and the chip took turns, one doing nothing while the other worked, every single picture.
// So there are a few of each, used in turn: the one that's written in is one the chip finished with a while ago. Every other browser puts them by for itself already.
//   inTurns(renderer)      once, as soon as there's a renderer (main.js)
//   bonesMoved(skeleton)   its boneMatrices have been worked out: they'll be sent, if they're any different (teddybody.js has his own sort of skeleton)
// Whatever else is written in again and again (the neighbours' list of who's doing what...) goes by way of a bit of memory that's kept for it, before the picture's begun: the chip copies it across when it's ready to.
// (&noturns=1: as it was. &turns=1: on whatever this is)
import * as THREE from 'three';
import { pics } from './chipload.js';
const has = (w) => typeof location !== 'undefined' && new RegExp('[?&]' + w + '=1').test(location.search), APPLE = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)));
const OLD = 3, MANY = 8, BIG = 262144;      // (how many pictures till one's surely finished with; the most of any one there'll be; and the most numbers that go this way, in bytes)
export const said = { turned: 0, same: 0, across: 0, ahead: 0 };
const rings = new WeakMap(), ours = new WeakSet(), due = new Set(), told = Object.getOwnPropertyDescriptor(THREE.Texture.prototype, 'needsUpdate'); let on = false;
const gone = (e) => { const R = rings.get(e.target); if (!R) return; for (const q of R) { q.t.removeEventListener('dispose', gone); rings.delete(q.t); due.delete(q.t); } for (const q of R) if (q.t !== e.target) q.t.dispose(); };
const join = (R, t) => { const q = { t, at: -99 }; R.push(q); rings.set(t, R); t.addEventListener('dispose', gone); return q; };
// (there's something new in t's numbers: which to use from now on. They all have the same numbers behind them)
function turned(t) {
  let R = rings.get(t), to = null; if (!R) { join(R = [], t); ours.add(t.image.data); } said.turned++;
  for (const q of R) if (q.t === t) q.at = pics; else if (!to || q.at < to.at) to = q;
  if ((!to || pics - to.at <= OLD) && R.length < MANY) { const n = new THREE.DataTexture(t.image.data, t.image.width, t.image.height, t.format, t.type); n.internalFormat = t.internalFormat; n.name = t.name; to = join(R, n); }
  const n = to.t; n.version = Math.max(n.version, t.version); told.set.call(n, true); due.delete(t); due.delete(n); return n; }
export function bonesMoved(S) { const t = S.boneTexture; if (!t) return; if (!on) { t.needsUpdate = true; return; }
  const M = S.boneMatrices; let W = S.xmWas, i = 0; if (!W || W.length !== M.length) { W = S.xmWas = new Float32Array(M.length); i = -1; } else while (i < M.length && M[i] === W[i]) i++;
  if (i === M.length) { said.same++; return; } W.set(M); S.boneTexture = turned(t); }      // (nobody's moved, or it's the second look at them in one picture: what's there will do)
export function inTurns(R) {
  if (on || has('noturns') || !(APPLE || has('turns'))) return; const gl = R.getContext(), P = Object.getPrototypeOf(gl); if (!P.texStorage2D) return; on = true;
  const bones = THREE.Skeleton.prototype, sums = bones.update; bones.update = function () { const t = this.boneTexture; if (!t) { sums.call(this); return; } this.boneTexture = null; try { sums.call(this); } finally { this.boneTexture = t; } bonesMoved(this); };
  // (lots of things drawn at once: the list of which of them can be seen, made as they're about to be drawn)
  const batch = THREE.BatchedMesh.prototype, list = batch.onBeforeRender; batch.onBeforeRender = function (...a) { const t = this._indirectTexture, v = t ? t.version : 0; list.apply(this, a); if (t && t === this._indirectTexture && t.version !== v) this._indirectTexture = turned(t); };
  // everything else that's said to have changed, and has been before: sent before the picture's begun (in the middle of one the chip has to put down what it's drawing, and pick it up again)
  Object.defineProperty(THREE.DataTexture.prototype, 'needsUpdate', { configurable: true, set(v) { told.set.call(this, v); if (v === true && this.version > 1 && this.image && this.image.data && this.image.data.byteLength <= BIG) due.add(this); } });
  const draw = R.render; let busy = false; R.render = function (s, c) { if (due.size && !busy) { busy = true; try { for (const t of due) { due.delete(t); const q = R.properties.get(t); if (q.__webglTexture && q.__version !== t.version) { R.initTexture(t); said.ahead++; } } } finally { busy = false; } } return draw.call(this, s, c); };
  const put = gl.texSubImage2D, how = gl.pixelStorei, seen = new WeakMap(), UP = 0x88EC, way = [false, false];
  gl.pixelStorei = function (k, v) { if (k === 0x9240 || k === 0x9241) way[k - 0x9240] = !!v; how.call(gl, k, v); };      // (turned over on the way, or its colours mixed: that can't be done from memory)
  gl.texSubImage2D = function (...a) { const d = a[8]; if (a.length !== 9 || a[1] || a[2] || a[3] || !d || !d.byteLength || d.byteLength > BIG || way[0] || way[1] || ours.has(d)) return put.apply(gl, a);
    let B = seen.get(d); if (!B) { seen.set(d, B = { b: [], n: 0 }); return put.apply(gl, a); }      // (the first time, nothing's looking at it yet)
    const i = B.n; B.n = (i + 1) % OLD; said.across++; const b = B.b[i] || P.createBuffer.call(gl); P.bindBuffer.call(gl, UP, b); if (B.b[i]) P.bufferSubData.call(gl, UP, 0, d); else { B.b[i] = b; P.bufferData.call(gl, UP, d, 0x88E0); }
    a[8] = 0; try { return put.apply(gl, a); } finally { P.bindBuffer.call(gl, UP, null); } };
}
