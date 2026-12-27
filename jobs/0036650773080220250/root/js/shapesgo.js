// SHAPES, HELD ONCE (a phone). Every shape was there twice: the page's own lists of numbers, and the graphics chip's copy of them, which is the only one that's ever drawn. So once the chip has one of the shapes
// that nobody ever looks at again, and it's been left alone a while, the page's copy goes.
// WHICH (goes, below): scenery out of doors that's only ever drawn. NOT the house (its walls are broken, its taps, blinds and drawers are cut out of it), the cars (dents), the park's ground and homes (hedges are driven through,
// rockets hit them), people, the mirrors, food, or anything you can hold: they're all read while you play, and what's read has to be there. Something new that's only drawn: put its name in. How it was found out: two
// minutes of everything there is to do, with every list that was read again written down, and who by.
// Even so nobody has to know. Whoever's got hold of the list itself keeps it, and the shape has it back the moment it's asked for. If it's gone, whoever asks for the numbers after all (.array, getX(), a copy of it)
// gets them, read back from the chip there and then. (That makes the page wait for the chip a moment, so one that's asked for twice stays for good)
// (Computers have the room. And a headset that's had its chip taken away gives the page's copies to it again: main.js, chipLost. A phone starts the page afresh, so there they're never wanted for that)
//   watchShapes(renderer)       from now on: remembers where on the chip each list went, and which version of it that was
//   letShapesGo(scene, o)       goes round what's in the house, a little of it each time it's called. o: { which(mesh, name of the list): may it go?, ms: how long it may take, old: how long a list's been on the chip first, every: how long from one time round to the next }. Gives back how many lists went
//   said                        for the tests
import * as THREE from 'three';
import { PHONE } from './quality.js'; import { onLeave } from './pace.js'; import { inParts } from './piecemeal.js'; const HEADSET = typeof navigator !== 'undefined' && /OculusBrowser|Quest/i.test(navigator.userAgent);
const at = new WeakMap(), again = new WeakSet(); export const said = { off: false, n: 0, mb: 0, back: 0, backMb: 0, ms: 0, bad: 0, who: false, by: {} };
let gl = null, sure = false, lost = false; const lent = new Set(), bin = new Set(); let real = null;
// (thrown away while we've only the chip's: it waits there till nobody can ask for it)
const over1 = (b) => { lent.delete(b); if (bin.delete(b)) real.call(gl, b); }, over = typeof FinalizationRegistry !== 'undefined' && typeof WeakRef !== 'undefined' ? new FinalizationRegistry(over1) : null;
export function watchShapes(renderer) {
  if (!PHONE || HEADSET || gl || !over) return; gl = renderer.getContext(); if (!gl.getBufferSubData) { gl = null; return; }
  // (first: is what comes back what went? If it isn't, on this phone, nothing's ever let go of)
  try { sure = [[gl.ARRAY_BUFFER, new Float32Array([1.5, -2.25, 1e-6, 3e7])], [gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 65535, 7])]].every(([k, a]) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, a, gl.STATIC_DRAW); gl.bindBuffer(k, null); const q = read(b, a.constructor, a.length); gl.deleteBuffer(b); return a.every((v, i) => v === q[i]); }); } catch (e) {} if (!sure) { said.bad++; console.warn('shapes: what came back was wrong'); return; }
  renderer.domElement.addEventListener('webglcontextlost', () => { lost = true; sure = false; });      // (nothing can be had back from it now. The page is about to start afresh)
  real = gl.deleteBuffer; gl.deleteBuffer = function (b) { if (lent.has(b)) bin.add(b); else real.call(this, b); };
  const send = gl.bufferData; let list = null, kind = 0; gl.bufferData = function (k, a, ...r) { send.call(this, k, a, ...r); list = a; kind = k; };
  // (a big one goes in pieces, piecemeal.js: there's only room made for it first. It's counted from then, and never let go of till it's all there)
  // (three.js says when a list's gone, with the place it went still the one that's being talked to. And again whenever a bit of one's been changed)
  const told = function () { if (this.usage !== THREE.StaticDrawUsage) { list = null; return; } if (list && (list === this.array || inParts(this) && list === this.array.byteLength)) at.set(this, { b: gl.getParameter(kind === gl.ELEMENT_ARRAY_BUFFER ? gl.ELEMENT_ARRAY_BUFFER_BINDING : gl.ARRAY_BUFFER_BINDING), v: this.version, t: performance.now() }); else { const e = at.get(this); if (e) { e.v = this.version; e.t = performance.now(); } } list = null; };
  THREE.BufferAttribute.prototype.onUploadCallback = told; THREE.InterleavedBuffer.prototype.onUploadCallback = told;
}
const read = (b, A, n) => { const a = new A(n); if (lost) return a; gl.bindBuffer(gl.COPY_READ_BUFFER, b); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, a); gl.bindBuffer(gl.COPY_READ_BUFFER, null); return a; };
const put = (h, value) => Object.defineProperty(h, 'array', { value, writable: true, configurable: true, enumerable: true });
const who = () => (new Error().stack || '').split('\n').slice(3, 9).map(l => l.trim().replace(/^at (async )?/, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?v=\w+/, '').replace(/npm\/three@.*?module\.js/, '3')).filter(l => !/\(3:/.test(l)).slice(0, 3).join(' < ');
function go(h, e) { const a = h.array, A = a.constructor, n = a.length, mb = a.byteLength / 1048576, ref = new WeakRef(a), whole = new WeakRef(a.buffer), from = a.byteOffset;      // (whole: somebody may have hold of a piece of it)
  lent.add(e.b); over.register(h, e.b, h); const back = (v) => { e.gone = false; e.t = performance.now(); put(h, v); over.unregister(h); over1(e.b); return v; };
  Object.defineProperty(h, 'array', { configurable: true, enumerable: true, set(v) { again.add(h); back(v); },
    get() { const had = ref.deref(), all = had ? null : whole.deref(); if (had || all) return back(had || new A(all, from, n)); const t = performance.now(), v = back(read(e.b, A, n)); if (e.asked) again.add(h); e.asked = true; said.back++; said.backMb += mb; said.ms += performance.now() - t; if (!said.who) return v; const w = who(), q = said.by[w]; if (q) { q[0]++; q[1] += mb; } else if (Object.keys(said.by).length < 60) said.by[w] = [1, mb, Math.round(t)]; return v; } });
  said.n++; said.mb += mb; return true; }
const DRAWN = /^(the grass|the tree|porch (things|lights)|park: (the far view|trees, far|gates, from afar|[a-z]+ far)|Christmas round the park: .*)$/, FOES = /^(clatterjacks|army)$/;
// (their triangles are written out again as you go, for how far off it all is. And those that come for him: when one's cut in half what's inside is worked out from its corners, so those stay)
const goes = (o, k) => k !== 'index' && (DRAWN.test(o.name) || k !== 'position' && FOES.test(o.name));
let todo = [], next = 0; onLeave(() => { todo = []; next = 0; });      // (the house you've left isn't held on to)
export function letShapesGo(scene, { which = goes, ms = 0.3, old = 5000, every = 8000 } = {}) {
  if (!sure || said.off) return 0; const t0 = performance.now(); let n = 0; if (!todo.length) { if (t0 < next) return 0; next = t0 + every; todo = scene.children.slice(); }
  while (todo.length && performance.now() - t0 < ms) { const o = todo.pop(); if (!o) continue; for (const c of o.children) todo.push(c); const g = o.geometry; if (!g || !g.attributes || o.isSkinnedMesh || !which(o, 'normal')) continue;
    for (const k in g.attributes) if (which(o, k)) n += one(g.attributes[k], t0, old); if (g.index && which(o, 'index')) n += one(g.index, t0, old); }
  return n; }
function one(q, t, old) { const h = q.isInterleavedBufferAttribute ? q.data : q, e = at.get(h); if (!e || e.gone || e.v !== h.version || t - e.t < old || again.has(h) || inParts(h) || h.isInstancedBufferAttribute || !(h.updateRanges ? !h.updateRanges.length : true)) return 0; e.gone = true; return go(h, e) ? 1 : 0; }
