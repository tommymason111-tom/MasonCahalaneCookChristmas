// SHAPES, HELD ONCE (a phone). Every shape was there twice: the page's own lists of numbers, and the graphics chip's copy of them, which is the only one that's ever drawn. So once the chip has a shape
// that doesn't change, and it's been left alone a while, the page's copy goes.
// Nobody has to know. Whoever asks for the numbers after all (.array, getX(), a clone of it) gets them, read back from the chip there and then, and they stay after that. (That makes the page wait for the
// chip, so what's known to be read in the middle of playing is left as it is: `keep`.)
// (Computers have the room. And a headset that's had its chip taken away gives the page's copies to it again: main.js, chipLost. A phone starts the page afresh, so there they're never wanted for that)
//   watchShapes(renderer)       from now on: remembers where on the chip each list went, and which version of it that was
//   letShapesGo(scene, o)       goes round what's in the house, a little of it each time it's called. o: { keep(mesh): leave this one's alone, ms: how long it may take, old: how long a list's been on the chip first, every: how long from one time round to the next }. Gives back how many lists went
//   said                        for the tests
import * as THREE from 'three';
import { PHONE } from './quality.js'; import { onLeave } from './pace.js'; const HEADSET = typeof navigator !== 'undefined' && /OculusBrowser|Quest/i.test(navigator.userAgent);
const at = new WeakMap(), again = new WeakSet(); export const said = { off: false, n: 0, mb: 0, back: 0, backMb: 0, bad: 0, by: [] };
let gl = null, sure = false; const lent = new Set(), bin = new Set(); let real = null;
// (thrown away while we've only the chip's: it waits there till nobody can ask for it)
const over1 = (b) => { lent.delete(b); if (bin.delete(b)) real.call(gl, b); }, over = typeof FinalizationRegistry !== 'undefined' ? new FinalizationRegistry(over1) : null;
export function watchShapes(renderer) {
  if (!PHONE || HEADSET || gl || !over) return; gl = renderer.getContext(); if (!gl.getBufferSubData) { gl = null; return; }
  // (first: is what comes back what went? If it isn't, on this phone, nothing's ever let go of)
  try { sure = [[gl.ARRAY_BUFFER, new Float32Array([1.5, -2.25, 1e-6, 3e7])], [gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 65535, 7])]].every(([k, a]) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, a, gl.STATIC_DRAW); gl.bindBuffer(k, null); const q = read(b, a.constructor, a.length); gl.deleteBuffer(b); return a.every((v, i) => v === q[i]); }); } catch (e) {} if (!sure) { said.bad++; console.warn('shapes: what came back was wrong'); return; }
  real = gl.deleteBuffer; gl.deleteBuffer = function (b) { if (lent.has(b)) bin.add(b); else real.call(this, b); };
  const send = gl.bufferData; let list = null, kind = 0; gl.bufferData = function (k, a, ...r) { send.call(this, k, a, ...r); list = a; kind = k; };
  // (three.js says when a list's gone, with the place it went still the one that's being talked to. And again whenever a bit of one's been changed)
  const told = function () { if (this.usage !== THREE.StaticDrawUsage) { list = null; return; } if (list && list === this.array) at.set(this, { b: gl.getParameter(kind === gl.ELEMENT_ARRAY_BUFFER ? gl.ELEMENT_ARRAY_BUFFER_BINDING : gl.ARRAY_BUFFER_BINDING), v: this.version, t: performance.now() }); else { const e = at.get(this); if (e) { e.v = this.version; e.t = performance.now(); } } list = null; };
  THREE.BufferAttribute.prototype.onUploadCallback = told; THREE.InterleavedBuffer.prototype.onUploadCallback = told;
}
const read = (b, A, n) => { const a = new A(n); gl.bindBuffer(gl.COPY_READ_BUFFER, b); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, a); gl.bindBuffer(gl.COPY_READ_BUFFER, null); return a; };
const put = (h, value) => Object.defineProperty(h, 'array', { value, writable: true, configurable: true, enumerable: true });
function go(h, e) { const a = h.array, A = a.constructor, n = a.length;
  lent.add(e.b); over.register(h, e.b, h); const back = (v) => { again.add(h); put(h, v); over.unregister(h); over1(e.b); return v; };
  Object.defineProperty(h, 'array', { configurable: true, enumerable: true, set: back,
    get() { const v = read(e.b, A, n); back(v); said.back++; said.backMb += v.byteLength / 1048576; if (said.by.length < 40) said.by.push([Math.round(v.byteLength / 1024) + 'k', (new Error().stack || '').split('\n').slice(2, 6).map(l => l.trim().replace(/^at (async )?/, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?v=\w+/, '')).join(' < ')]); return v; } });
  said.n++; said.mb += a.byteLength / 1048576; return true; }
let todo = [], next = 0; onLeave(() => { todo = []; next = 0; });      // (the house you've left isn't held on to)
export function letShapesGo(scene, { keep = () => false, ms = 0.3, old = 5000, every = 8000 } = {}) {
  if (!sure || said.off) return 0; const t0 = performance.now(); let n = 0; if (!todo.length) { if (t0 < next) return 0; next = t0 + every; todo = scene.children.slice(); }
  while (todo.length && performance.now() - t0 < ms) { const o = todo.pop(); if (!o) continue; for (const c of o.children) todo.push(c); const g = o.geometry; if (!g || !g.attributes || o.isSkinnedMesh || keep(o)) continue;
    for (const k in g.attributes) n += one(g.attributes[k], t0, old); if (g.index) n += one(g.index, t0, old); }
  return n; }
function one(q, t, old) { const h = q.isInterleavedBufferAttribute ? q.data : q, e = at.get(h); if (!e || e.gone || e.v !== h.version || t - e.t < old || again.has(h) || !(h.updateRanges ? !h.updateRanges.length : true)) return 0; e.gone = true; return go(h, e) ? 1 : 0; }
