// THE SHADERS, MADE BEFORE ANYBODY ASKS. A house needs about a hundred and fifty of them (each a little program the graphics chip has to have made for it), and a headset's chip can take
// a tenth of a second or more over each one: after an update, when none of them are remembered from last time, that was most of the wait in the hallway. But they're the same ones every
// time. So a list of them, finished, goes with the game (assets/ready/shaders.*.bin, tools/shaders.mjs), and they're started from the title page on, a few at a time, while the house is still coming
// down and you're choosing who to be. When three.js comes to make one, and it's word for word the same, it's given the one that's there.
//   shadersAhead(renderer, { place, how })     place(): the house most likely wanted.  how(): 'title' | 'hall' | 'still' | 'idle' | 'go' | 'in', 'soon' for not in this picture, and 'no' for not now
//                                              (at the cards. hall: moving about, still: not, idle: and the house behind it's ready)
//   .said()                                    how many were asked for, and how many were there already (the black box)
// One that isn't on the list (or has changed since the list was made) is made the way it always was, and kept in mind on the device for next time.
import LIST from './shaderlist.js'; import { chipBegun } from './chipload.js';
const DB = 'xm-shaders', MOST = 160, key = (v, f, a) => a + '\u0000' + v + '\u0000' + f, PAR = 0x91B1;
const db = () => new Promise((done, no) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => done(q.result); q.onerror = () => no(q.error); });
const inDb = async (mode, fn) => { const d = await db(); try { return await new Promise((done, no) => { const t = d.transaction('s', mode), r = fn(t.objectStore('s')); t.oncomplete = () => done(r && r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
export function shadersAhead(renderer, { place, how }) {
  const gl = renderer.getContext(), P = Object.getPrototypeOf(gl), par = !!gl.getExtension('KHR_parallel_shader_compile');
  let spare = 0; const pool = new Map(), going = new Set(), said = { asked: 0, there: 0, made: 0, early: 0 }, missed = new Map(), usedOwn = new Set(); let todo = [], dead = false, lines = null, own = [];
  // ---- three.js's own asking. What a program's made of isn't handed over till it's all there: if there's one the same already, it never is
  const src = new WeakMap(), of = new WeakMap(), real = (p) => (p && p.xmAs) || p, was = {};      // (xmAs: the finished one it stands for)
  for (const n of ['shaderSource', 'compileShader', 'attachShader', 'bindAttribLocation', 'linkProgram', 'useProgram', 'deleteProgram', 'getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getUniformLocation', 'getActiveAttrib', 'getAttribLocation', 'getUniformBlockIndex', 'uniformBlockBinding']) was[n] = gl[n].bind(gl);
  gl.shaderSource = (s, t) => { src.set(s, t); }; gl.compileShader = () => {};
  gl.attachShader = (p, s) => { let L = of.get(p); if (!L) of.set(p, L = { s: [], a: '' }); L.s.push(s); }; gl.bindAttribLocation = (p, i, n) => { const L = of.get(p); if (L && i === 0) L.a = n; else was.bindAttribLocation(p, i, n); };
  gl.linkProgram = (p) => { const L = of.get(p); if (!L || L.s.length !== 2) { for (const s of L ? L.s : []) { was.shaderSource(s, src.get(s)); was.compileShader(s); was.attachShader(p, s); } was.linkProgram(p); return; }
    of.delete(p); const [v, f] = L.s.map(s => src.get(s)), k = key(v, f, L.a), had = pool.get(k); said.asked++;
    if (had && had.length) { p.xmAs = had.shift(); spare--; if (!had.length) pool.delete(k); said.there++; usedOwn.add(k); return; }
    if (!known(k)) missed.set(k, [v, f, L.a, place()]); for (const [i, s] of L.s.entries()) { was.shaderSource(s, i ? f : v); was.compileShader(s); was.attachShader(p, s); } if (L.a) was.bindAttribLocation(p, 0, L.a); was.linkProgram(p); p.xmKey = k; };
  for (const n of [ 'getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getUniformLocation', 'getActiveAttrib', 'getAttribLocation', 'getUniformBlockIndex', 'uniformBlockBinding']) gl[n] = (p, ...a) => was[n](real(p), ...a);
  // (another house, or the same one again: they're put back, not thrown away, so nothing's ever made twice. three.js tells each one everything afresh the first time it's used; tipsy.js's
  //  softness, which it only mentions when there's some, is wiped here)
  const again = (q) => { was.useProgram(q); q.xmOld = false; const u = was.getUniformLocation(q, 'xmSoft'); if (u) gl.uniform1f(u, 0); };
  gl.useProgram = (p) => { const q = real(p); if (q && q.xmOld) again(q); was.useProgram(q); };
  gl.deleteProgram = (p) => { if (!p) return; const q = p.xmAs || p, k = q.xmKey; if (p.xmAs) { p.xmAs = null; was.deleteProgram(p); } if (dead || !k || spare >= 320) { was.deleteProgram(q); return; } q.xmOld = true; const h = pool.get(k); if (h) h.push(q); else pool.set(k, [q]); spare++; };
  // ---- the list
  const text = (L) => { let s = ''; for (let i = L[0]; i < L[1]; i++) s += (i > L[0] ? '\n' : '') + lines.t[lines.n[i]]; return s; }, names = new Set(), known = (k) => names.has(k);
  const made = (o) => { if (!o.v) { o.v = text(o.L[0]); o.f = text(o.L[1]); } if (!o.k) o.k = key(o.v, o.f, o.a); return o; };
  const make = (o) => { const p = P.createProgram.call(gl), L = [[35633, o.v], [35632, o.f]].map(([t, x]) => { const s = P.createShader.call(gl, t); P.shaderSource.call(gl, s, x); P.compileShader.call(gl, s); P.attachShader.call(gl, p, s); return s; }); if (o.a) P.bindAttribLocation.call(gl, p, 0, o.a); P.linkProgram.call(gl, p); chipBegun(p); p.xmKey = o.k; for (const s of L) P.deleteShader.call(gl, s);
    const h = pool.get(o.k); if (h) h.push(p); else pool.set(o.k, [p]); spare++; o.v = o.f = null; said.made++; return p; };
  const done = (g) => { if (par) return P.getProgramParameter.call(gl, g.p, PAR); if (!g.s) return true; const w = P.clientWaitSync.call(gl, g.s, 0, 0); if (w === 0x911B) return false; P.deleteSync.call(gl, g.s); return true; };
  const rest = (ms) => new Promise(r => setTimeout(r, ms));
  const run = async () => {
    while (!dead) { const w = how(), at = place(); if (w === 'no') { await rest(100); continue; } if (w === 'soon') { await rest(6); continue; }      // (soon: not in this picture of the hallway. steady.js)
      for (const g of going) if (done(g)) { going.delete(g); if (w !== 'in') P.getProgramParameter.call(gl, g.p, 0x8B86); } else if (performance.now() - g.at > 8000) going.delete(g);      // (never held up by one that doesn't answer. Done: what it calls its things is asked for now. The browser fetches the lot the first time, which is a wait, and has them by it from then on)
      const few = w === 'title' ? 3 : w === 'go' ? 2 : 1; if (going.size >= few) { await rest(w === 'title' ? 4 : 12); continue; }
      const mine = (o) => o.h === '' || o.h.includes(at[0]), find = (f) => todo.findIndex(f); let i = find(o => !o.late && mine(o));      // (what this house is stood on; then, with nobody in the headset yet or stood still at the cards, what the other one is; then what turns up once you're in and about.
      //  Each one's a picture of the hallway that nothing else can be sent in, so while this house still has a lot to send that's all there is: the other sixty held its pictures up by a second or two)
      if (i < 0 && (w === 'title' || w === 'still' || w === 'idle')) i = find(o => !o.late); if (i < 0 && (w === 'title' || w === 'idle' || w === 'in')) i = find(mine); if (i < 0) { if (!todo.length) return; await rest(w === 'in' ? 2000 : 300); continue; } const o = todo[i];
      todo.splice(i, 1); try { made(o); names.add(o.k); if (asked(o)) continue; const p = make(o); if (w === 'title') said.early++; going.add({ p, at: performance.now(), s: par ? null : P.fenceSync.call(gl, 0x9117, 0) }); P.flush.call(gl); } catch (e) { console.warn('shaders ahead', e); return; }
      await rest(w === 'title' ? 0 : w === 'go' ? 8 : w === 'hall' || w === 'still' ? 14 : w === 'idle' ? 40 : 250); } };      // (you're stood in the hallway, or playing: one, then a breather)
  const asked = (o) => { if (missed.has(o.k) && !o.twice) { missed.delete(o.k); return true; } return false; };      // (three.js got there first)
  const start = async () => { try { own = Object.values((await inDb('readonly', s => s.get('own'))) || {}); } catch (e) {}
    try { const r = await fetch(new URL('../assets/ready/' + LIST.f, import.meta.url)); if (r.ok) { const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); lines = { t: j.t, n: new Uint16Array(b.slice(4 + n)) }; todo = j.s.map(([v0, v1, f1, a, h, late]) => ({ L: [[v0, v1], [v1, f1]], a, h, late: !!late })); } } catch (e) { console.warn('shaders ahead', e); }
    todo.push(...own.map(([v, f, a, h]) => ({ v, f, a, h: h || '', own: true }))); if (!dead) run(); };
  renderer.domElement.addEventListener('webglcontextlost', () => { dead = true; pool.clear(); spare = 0; going.clear(); });
  // (what wasn't on the list, kept for next time: only what's been wanted lately)
  const keep = async () => { try { for (const o of todo) if (!o.own) { missed.delete(made(o).k); o.v = o.f = null; } const L = [...own.filter(o => usedOwn.has(key(o[0], o[1], o[2]))), ...missed.values()].slice(-MOST); if (L.length || own.length) await inDb('readwrite', s => s.put(L, 'own')); } catch (e) {} };
  start(); return { said: () => ({ ...said, left: todo.length, spare }), keep, stop: () => { dead = true; }, missed };
}
