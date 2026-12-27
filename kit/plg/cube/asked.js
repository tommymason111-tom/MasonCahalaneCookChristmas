// WHAT A SHADER CALLS ITS BITS, ASKED WHEN THE CHIP'S GOT NOTHING ON. Before a shader's used for the first time three.js asks the graphics chip what everything in it is called, and nothing else happens
// till the answer's back: and the answer comes after everything the chip's already been given. In the middle of drawing a picture that's all of the picture so far (up to a fiftieth of a second, the
// first time each kind of thing came into view). So they're asked beforehand: just before a picture's drawn, while nobody's being grabbed or hit, and only once the chip says it's
// finished the last one. One to a picture, or a few if they're quick. The answers are kept by three.js as they always were, so nothing's asked again.
//   turn(renderer, busy)   once a picture, after the game's own sums and before any drawing (atit.js each). busy: not now
//   await ask(p)           one that somebody's getting ready (early.js): says when it's been asked. There and then if nobody's giving anybody turns (a menu, a loading screen)
let R = null, gl = null, at = 0, last = -1e9, mark = null, sent = false, waited = 0, tells = true, DONE = new WeakSet(); const SEEN = new WeakMap(), Q = [], SOON = 0.4, LONG = 14;
const one = (p) => { DONE.add(p); try { if (p.program) { p.getUniforms(); p.getAttributes(); } } catch (e) { console.warn('asked', e); } };
export function ask(p) { if (DONE.has(p)) return null; if (performance.now() - last > 250) { one(p); return null; } return new Promise(done => Q.push({ p, done })); }
// (is it finished being made? One that doesn't say: two seconds and a bit after it was first seen, it will be)
const made = (p) => { if (tells) return p.isReady && p.isReady(); const t = SEEN.get(p); if (t === undefined) SEEN.set(p, last); return last - t > 2500; };
// (a mark put in after everything that's gone to the chip: has it got to it yet?)
const drop = () => { if (mark) { try { gl.deleteSync(mark); } catch (e) { /* gone already */ } } mark = null; };
function idle() { if (!mark) return false; let y = true; try { y = gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.UNSIGNALED; } catch (e) { /* asked anyway */ } return y; }
const later = () => { sent = false; if (!R || gl.isContextLost()) return; drop(); try { mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } catch (e) { mark = null; } };
function next(L) { if (Q.length) return Q[0].p; for (let n = L.length; n > 0; n--) { if (at >= L.length) at = 0; const p = L[at++]; if (!DONE.has(p) && p.program && made(p)) return p; } return null; }
export function turn(renderer, busy = false) {
  if (R !== renderer) { drop(); R = renderer; gl = renderer.getContext(); at = 0; tells = renderer.extensions.has('KHR_parallel_shader_compile'); } last = performance.now(); const L = renderer.info.programs; if (!L || (busy && !Q.length)) return;
  let p = next(L); if (!p) { waited = 0; return; } if ((busy || !idle()) && ++waited < LONG) { if (!sent) { sent = true; setTimeout(later, 0); } return; } waited = 0;
  do { one(p); if (Q.length && Q[0].p === p) Q.shift().done(); p = performance.now() - last < SOON ? next(L) : null; } while (p); if (!sent) { sent = true; setTimeout(later, 0); } }
// (nobody's left waiting when a house goes)
export function stop() { last = -1e9; drop(); while (Q.length) { const q = Q.shift(); one(q.p); q.done(); } }
