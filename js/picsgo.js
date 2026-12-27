// PICTURES, HELD ONCE (a phone). Every sign, notice, label and pattern the game paints for itself was there twice: the canvas it was painted on, and the graphics chip's copy, which is the only one that's ever
// drawn. So once the chip has it, and nobody's painted on it for a while, the picture lets go of its canvas.
// Nobody has to know. Whoever still has the canvas or its brush in their hand (a scoreboard, a clock, the wrist menu) keeps it, just as before, and the picture has it back the moment it's asked for. If it's
// gone, and somebody wants it after all (.image), it's read back from the chip there and then, and it stays after that. (That makes the page wait, so one that's been painted on again even once is left alone for good.)
// (Computers have the room. And a phone that loses its chip starts the page afresh: main.js, again. So there they're never wanted for that)
//   watchPics(renderer)             once, as the page starts: a scrap of a picture's sent and read back. If what comes back isn't what went, on this phone, nothing's ever let go of
//                                  From then on, too: the big list of numbers three.js makes of how somebody's shape can change (their blinks, their bellies), for the chip and nobody else, goes once it's there.
//                                  (Thrown away and wanted again, it's made afresh from the shape)
//   letPicsGo(scene, o)             goes round what's in the house, a little of it each time it's called. o: { ms: how long it may take, old: how long it's to have been left alone first, every: how long from one time round to the next }. Gives back how many went
//   said                            for the tests
// (userData.redrawn on a picture: it'll be painted on again one day, by way of .image, so it's left alone: vrcards.js, popup.js, npc.js, steal_car.js)
import * as THREE from 'three';
import { PHONE } from './quality.js'; import { onLeave } from './pace.js'; const HEADSET = typeof navigator !== 'undefined' && /OculusBrowser|Quest/i.test(navigator.userAgent), ON = PHONE && !HEADSET && typeof WeakRef !== 'undefined' && typeof FinalizationRegistry !== 'undefined';
export const said = { off: false, n: 0, mb: 0, back: 0, backMb: 0, bad: 0, who: false, by: [] };
const seen = new WeakMap(), again = new WeakSet(), lent = new Set(), bin = new Set(); let R = null, gl = null, fb = null, sure = false, lost = false, real = null;
// (thrown away while we've only the chip's: it waits there till nobody can ask for it)
const over = ON ? new FinalizationRegistry((tex) => over1(tex)) : null, over1 = (tex) => { lent.delete(tex); if (bin.delete(tex)) real.call(gl, tex); };
export function watchPics(renderer) { if (!ON || gl) return; R = renderer; gl = R.getContext(); real = gl.deleteTexture; gl.deleteTexture = function (t) { if (lent.has(t)) bin.add(t); else real.call(this, t); };
  // (nobody but three.js can get at one of those: it's the only list of layers there is with fractions in it)
  const gone = (t) => { const i = t.source.data; if (i && i.data) t.source.data = { data: null, width: i.width, height: i.height, depth: i.depth }; }, told = new WeakMap(); Object.defineProperty(THREE.DataArrayTexture.prototype, 'onUpdate', { configurable: true, set(f) { told.set(this, f); }, get() { return told.get(this) || (this.type === THREE.FloatType && !this.userData.keep ? gone : null); } });
  const c = document.createElement('canvas'), n = c.width = c.height = 16, g = c.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < 16; i++) { g.fillStyle = `rgb(${i * 17},${255 - i * 9},${(i * 83) % 256})`; g.fillRect((i % 4) * 4, (i >> 2) * 4, 4, 4); } g.clearRect(12, 12, 4, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; try { R.initTexture(t); const a = g.getImageData(0, 0, n, n).data, b = read(R.properties.get(t).__webglTexture, n, n, t.flipY).data; sure = a.every((v, i) => Math.abs(v - b[i]) < 2); } catch (e) {} t.dispose(); if (!sure) { said.bad++; console.warn('pictures: what came back was wrong'); } R.domElement.addEventListener('webglcontextlost', () => { lost = true; sure = false; }); }
function read(tex, w, h, flip) { if (lost) return null; const was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), pb = gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING), a = new Uint8ClampedArray(w * h * 4); if (!fb) fb = gl.createFramebuffer(); if (pb) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); const ok = gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (ok) gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a);
  gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); if (pb) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); if (!ok) return null;
  if (flip) { const n = w * 4, L = new Uint8ClampedArray(n); for (let y = 0; y < h >> 1; y++) { const p = y * n, q = (h - 1 - y) * n; L.set(a.subarray(p, p + n)); a.copyWithin(p, q, q + n); a.set(L, q); } } return new ImageData(a, w, h); }
const put = (s, value) => Object.defineProperty(s, 'data', { value, writable: true, configurable: true, enumerable: true });
function go(t, tex) { const s = t.source, c = s.data, w = c.width, h = c.height, flip = t.flipY;
  const ref = new WeakRef(c); lent.add(tex); over.register(s, tex, s); said.n++; said.mb += w * h / 262144;
  const back = (v) => { again.add(s); put(s, v); over.unregister(s); over1(tex); return v; };
  Object.defineProperty(s, 'data', { configurable: true, enumerable: true, set: back, get() { const had = ref.deref(); if (had) return back(had);
    said.back++; said.backMb += w * h / 262144; if (said.who && said.by.length < 40) said.by.push([w + 'x' + h, (new Error().stack || '').split('\n').slice(2, 7).map(l => l.trim().replace(/^at (async )?/, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?v=\w+/, '')).join(' < ')]);
    const n = document.createElement('canvas'), q = read(tex, w, h, flip); n.width = w; n.height = h; if (q) n.getContext('2d').putImageData(q, 0, 0); return back(n); } });
  return true; }
let todo = [], mats = new Set(), next = 0; onLeave(() => { todo = []; mats.clear(); next = 0; });      // (the house you've left isn't held on to)
export function letPicsGo(scene, { ms = 0.3, old = 6000, every = 3000 } = {}) {
  if (!sure || said.off) return 0; const t0 = performance.now(); let n = 0; if (!todo.length) { if (t0 < next) return 0; next = t0 + every; mats.clear(); todo = scene.children.slice(); }
  while (todo.length && performance.now() - t0 < ms) { const o = todo.pop(); if (!o) continue; for (const c of o.children) todo.push(c); const M = o.material; if (!M) continue;
    if (Array.isArray(M)) for (const m of M) n += each(m, t0, old); else n += each(M, t0, old); }
  return n; }
function each(m, t0, old) { if (!m || mats.has(m)) return 0; mats.add(m); let n = 0; for (const k in m) { const t = m[k]; if (t && t.isTexture) n += one(t, t0, old); } if (m.uniforms) for (const k in m.uniforms) { const u = m.uniforms[k], t = u && u.value; if (t && t.isTexture) n += one(t, t0, old); } return n; }
function one(t, now, old) { const s = t.source; if (again.has(s) || lentOut(s) || t.isRenderTargetTexture || t.premultiplyAlpha || t.userData.redrawn || t.format !== THREE.RGBAFormat || t.type !== THREE.UnsignedByteType) return 0; const c = s.data; if (!c || !c.getContext || c.width * c.height < 4096) return 0;
  const P = R.properties.get(t); if (!P.__webglTexture || !t.version || P.__version !== t.version) return 0; const e = seen.get(s); if (!e) { seen.set(s, { v: s.version, t: now }); return 0; }
  if (e.v !== s.version) { again.add(s); return 0; } return now - e.t < old ? 0 : go(t, P.__webglTexture) ? 1 : 0; }      // (painted on again: it's one that changes)
const lentOut = (s) => { const d = Object.getOwnPropertyDescriptor(s, 'data'); return !!(d && d.get); };
