// THE SHADERS, MADE BEFORE ANYBODY ASKS. A house needs about a hundred and fifty of them (each a little program the graphics chip has to have made for it), and a headset's chip can take
// a tenth of a second or more over each one: after an update, when none of them are remembered from last time, that was most of the wait in the hallway. But they're the same ones every
// time. So a list of them, finished, goes with the game (assets/ready/shaders.*.bin, tools/shaders.mjs), and they're started from the title page on, a few at a time, while the house is still coming
// down and you're choosing who to be. When three.js comes to make one, and it's word for word the same, it's given the one that's there.
//   shadersAhead(renderer, { place, how })     place(): the house most likely wanted.  how(): 'title' | 'hall' | 'still' | 'idle' | 'go' | 'in', 'soon' for not in this picture, and 'no' for not now
//                                              (at the cards. hall: moving about, still: not, idle: and the house behind it's ready)
//   .want(2) the suits', .want(3) the bad guys'     made only once somebody asks, one at a time while he's playing. A promise: they're all there (or it's been long enough). now: before anything else that's still to come
//   A PHONE (list: its own, shaderlist_phone.js. blind, also, mode(): what he's playing): the same, behind its title page and its loading screen, which never wait for it: what's not made yet is made the way it always was. An iPhone's Safari
//                                              says it can make shaders in the background, but asking it whether one's done stops everything till it is: so it's never asked, they're each given a moment. also(): what else he's
//                                              likely to want, made after the house's ([2, 3]: the suits and the bad guys, when it's Jimmy in Free Roam). There's nobody to notice there, and a freeze for each of them once he's playing
//   .said()                                    how many were asked for, and how many were there already (the black box)
// One that isn't on the list (or has changed since the list was made) is made the way it always was, and kept in mind on the device for next time.
import LIST from './shaderlist.js'; import { chipBegun } from './chipload.js';
const DB = 'xm-shaders', MOST = 160, GIVE = 150, key = (v, f, a) => a + '\u0000' + v + '\u0000' + f, PAR = 0x91B1;
const db = () => new Promise((done, no) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => done(q.result); q.onerror = () => no(q.error); });
const inDb = async (mode, fn) => { const d = await db(); try { return await new Promise((done, no) => { const t = d.transaction('s', mode), r = fn(t.objectStore('s')); t.oncomplete = () => done(r && r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
export function shadersAhead(renderer, { place, how, list = LIST, blind = false, also = null, mode = null }) {
  const gl = renderer.getContext(), P = Object.getPrototypeOf(gl), par = !blind && !!gl.getExtension('KHR_parallel_shader_compile');
  let spare = 0; const pool = new Map(), going = new Set(), said = { asked: 0, there: 0, made: 0, early: 0 }, missed = new Map(), usedOwn = new Set(); const wants = new Map(); let todo = [], first = 0, dead = false, lines = null, own = [];
  // ---- three.js's own asking. What a program's made of isn't handed over till it's all there: if there's one the same already, it never is
  const src = new WeakMap(), of = new WeakMap(), real = (p) => (p && p.xmAs) || p, was = {};      // (xmAs: the finished one it stands for)
  for (const n of ['shaderSource', 'compileShader', 'attachShader', 'bindAttribLocation', 'linkProgram', 'useProgram', 'deleteProgram', 'getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getUniformLocation', 'getActiveAttrib', 'getAttribLocation', 'getUniformBlockIndex', 'uniformBlockBinding']) was[n] = gl[n].bind(gl);
  gl.shaderSource = (s, t) => { src.set(s, t); }; gl.compileShader = () => {};
  gl.attachShader = (p, s) => { let L = of.get(p); if (!L) of.set(p, L = { s: [], a: '' }); L.s.push(s); }; gl.bindAttribLocation = (p, i, n) => { const L = of.get(p); if (L && i === 0) L.a = n; else was.bindAttribLocation(p, i, n); };
  gl.linkProgram = (p) => { const L = of.get(p); if (!L || L.s.length !== 2) { for (const s of L ? L.s : []) { was.shaderSource(s, src.get(s)); was.compileShader(s); was.attachShader(p, s); } was.linkProgram(p); return; }
    of.delete(p); const [v, f] = L.s.map(s => src.get(s)), k = key(v, f, L.a), had = pool.get(k); said.asked++;
    if (had && had.length) { p.xmAs = had.shift(); spare--; if (!had.length) pool.delete(k); said.there++; usedOwn.add(k); return; }
    if (!known(k)) missed.set(k, [v, f, L.a, place(), how() === 'in' ? first || 1 : 0]); for (const [i, s] of L.s.entries()) { was.shaderSource(s, i ? f : v); was.compileShader(s); was.attachShader(p, s); } if (L.a) was.bindAttribLocation(p, 0, L.a); was.linkProgram(p); p.xmKey = k; p.xmAt = performance.now(); };
  for (const n of [ 'getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getUniformLocation', 'getActiveAttrib', 'getAttribLocation', 'getUniformBlockIndex', 'uniformBlockBinding']) gl[n] = (p, ...a) => was[n](real(p), ...a);
  if (blind) gl.getProgramParameter = (p, w) => (w === PAR ? performance.now() - (real(p).xmAt || 0) > GIVE : was.getProgramParameter(real(p), w));      // (whoever asks if one's done, three.js or chipload.js: by the clock)
  // (another house, or the same one again: they're put back, not thrown away, so nothing's ever made twice. three.js tells each one everything afresh the first time it's used; tipsy.js's
  //  softness, which it only mentions when there's some, is wiped here)
  const again = (q) => { was.useProgram(q); q.xmOld = false; const u = was.getUniformLocation(q, 'xmSoft'); if (u) gl.uniform1f(u, 0); };
  gl.useProgram = (p) => { const q = real(p); if (q && q.xmOld) again(q); was.useProgram(q); };
  gl.deleteProgram = (p) => { if (!p) return; const q = p.xmAs || p, k = q.xmKey; if (p.xmAs) { p.xmAs = null; was.deleteProgram(p); } if (dead || !k || spare >= 320) { was.deleteProgram(q); return; } q.xmOld = true; const h = pool.get(k); if (h) h.push(q); else pool.set(k, [q]); spare++; };
  // ---- the list
  const text = (L) => { let s = ''; for (let i = L[0]; i < L[1]; i++) s += (i > L[0] ? '\n' : '') + lines.t[lines.n[i]]; return s; }, names = new Set(), known = (k) => names.has(k);
  // (is it on the list? The same length first, so the words are only put together for one that may well be)
  let by = null; const size = (L) => { let n = L[1] - L[0] - 1; for (let i = L[0]; i < L[1]; i++) n += lines.t[lines.n[i]].length; return n; }, listed = ([v, f, a]) => !!by && (by.get(v.length + ' ' + f.length + ' ' + a) || []).some(L => text(L[0]) === v && text(L[1]) === f);
  const made = (o) => { if (!o.v) { o.v = text(o.L[0]); o.f = text(o.L[1]); } if (!o.k) o.k = key(o.v, o.f, o.a); return o; };
  const make = (o) => { const p = P.createProgram.call(gl), L = [[35633, o.v], [35632, o.f]].map(([t, x]) => { const s = P.createShader.call(gl, t); P.shaderSource.call(gl, s, x); P.compileShader.call(gl, s); P.attachShader.call(gl, p, s); return s; }); if (o.a) P.bindAttribLocation.call(gl, p, 0, o.a); P.linkProgram.call(gl, p); chipBegun(p); p.xmKey = o.k; p.xmAt = performance.now(); for (const s of L) P.deleteShader.call(gl, s);
    const h = pool.get(o.k); if (h) h.push(p); else pool.set(o.k, [p]); spare++; o.v = o.f = null; said.made++; return p; };
  const done = (g) => { if (blind) return performance.now() - g.at > 50; if (par) return P.getProgramParameter.call(gl, g.p, PAR); if (!g.s) return true; const w = P.clientWaitSync.call(gl, g.s, 0, 0); if (w === 0x911B) return false; P.deleteSync.call(gl, g.s); return true; };
  let wake = null; const rest = (ms) => new Promise(r => { wake = r; setTimeout(r, ms); });
  // (the suits', and whoever comes for him: most never put one on, so they're not made for the door, or for anybody who hasn't asked)
  const tell = () => { for (const [n, q] of wants) if (dead || (!todo.some(o => o.late === n && ours(o, place())) && ![...going].some(g => g.n === n))) q.go(); };
  const want = (n, now = false) => { if (now) first = n; let q = wants.get(n); if (!q) { q = {}; q.p = new Promise(r => { q.go = r; setTimeout(r, 25000); }); wants.set(n, q); } if (wake) wake(); tell(); return q.p; };
  const run = async () => {
    while (!dead) { const w = how(), at = place(); if (w === 'no') { await rest(100); continue; } if (w === 'soon') { await rest(6); continue; }      // (soon: not in this picture of the hallway. steady.js)
      for (const g of going) if (done(g)) { going.delete(g); if (wants.size) tell(); if (w !== 'in' && !blind) P.getProgramParameter.call(gl, g.p, 0x8B86); } else if (performance.now() - g.at > 8000) going.delete(g);      // (never held up by one that doesn't answer. Done: what it calls its things is asked for now. The browser fetches the lot the first time, which is a wait, and has them by it from then on)
      const few = blind && w === 'title' ? (todo.some(o => !o.late && ours(o, at)) ? 5 : 2) : w === 'title' ? 3 : w === 'go' ? 2 : 1; if (going.size >= few) { await rest(w === 'title' ? 4 : 12); continue; }
      const mine = (o) => ours(o, at), find = (f) => todo.findIndex(f); let i = find(o => !o.late && mine(o));      // (what this house is stood on; then, with nobody in the headset yet or stood still at the cards, what the other one is. What turns up once you're in and about waits till you are, or it's done on the title page: never in the hallway.
      //  Each one's a picture of the hallway that nothing else can be sent in, so while this house still has a lot to send that's all there is: the other sixty held its pictures up by a second or two)
      if (i < 0 && !blind && (w === 'title' || w === 'still' || w === 'idle')) i = find(o => !o.late); if (w === 'in' && first) { const j = find(o => o.late === first && mine(o)); if (j >= 0) i = j; } if (i < 0 && (w === 'title' || w === 'in')) i = find(o => o.late < 2 && (!o.own || w === 'in') && mine(o)); if (i < 0 && w === 'in') i = find(o => wants.has(o.late) && mine(o)); if (i < 0 && also && w === 'title') { const A = also(); if (A) i = find(o => A.includes(o.late) && mine(o)); } if (i < 0) { if (!todo.length) return; await rest(w === 'in' ? 2000 : 300); continue; } const o = todo[i];
      todo.splice(i, 1); try { made(o); names.add(o.k); if (asked(o)) { tell(); continue; } const p = make(o); if (w === 'title') said.early++; going.add({ p, n: o.late, at: performance.now(), s: par || blind ? null : P.fenceSync.call(gl, 0x9117, 0) }); P.flush.call(gl); } catch (e) { console.warn('shaders ahead', e); todo.length = 0; tell(); return; }
      await rest(blind && w === 'in' ? 90 : w === 'title' ? 0 : w === 'go' ? 8 : w === 'hall' || w === 'still' ? 14 : w === 'idle' ? 40 : o.late > 1 && o.late === first ? 110 : 250); } };      // (you're stood in the hallway, or playing: one, then a breather)
  const ours = (o, at) => (o.h === '' || o.h.includes(at[0])) && (!mode || !o.m || o.m.includes((mode() || 'roam')[0]));      // (this house's, and, where the list says, this game's)
  const asked = (o) => { if (missed.has(o.k) && !o.twice) { missed.delete(o.k); return true; } return false; };      // (three.js got there first)
  const start = async () => { try { own = Object.values((await inDb('readonly', s => s.get('own'))) || {}).filter(o => o.length > 4); } catch (e) {}
    try { if (!list.f) throw new Error('no list'); const r = await fetch(new URL('../assets/ready/' + list.f, import.meta.url)); if (r.ok) { const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); lines = { t: j.t, n: new Uint16Array(b.slice(4 + n)) }; todo = j.s.map(([v0, v1, f1, a, h, late, m = '']) => ({ L: [[v0, v1], [v1, f1]], a, h, late: +late || 0, m })); } } catch (e) { console.warn('shaders ahead', e); }
    // (what this device had kept for itself, less any that are on the list now: they'd be made twice, and the suits' for the door)
    if (lines) { by = new Map(); for (const o of todo) { const z = size(o.L[0]) + ' ' + size(o.L[1]) + ' ' + o.a; if (!by.has(z)) by.set(z, []); by.get(z).push(o.L); } own = own.filter(o => !listed(o)); }
    todo.push(...own.map(([v, f, a, h, late]) => ({ v, f, a, h: h || '', late, own: true }))); if (!dead) run(); };
  renderer.domElement.addEventListener('webglcontextlost', () => { dead = true; pool.clear(); spare = 0; going.clear(); });
  // (what wasn't on the list, kept for next time, and what it was for: only what's been wanted lately. Kept without that, everything a round with the suit on had asked for was made in the lobby the next time, before the house)
  const keep = async () => { try { for (const [k, o] of missed) if (listed(o)) missed.delete(k); const L = [...own.filter(o => usedOwn.has(key(o[0], o[1], o[2]))), ...missed.values()].slice(blind ? -40 : -MOST); if (blind ? missed.size || L.length !== own.length : L.length || own.length) await inDb('readwrite', s => s.put(L, 'own')); } catch (e) {} };
  start(); return { said: () => ({ ...said, left: todo.length, spare }), want, keep, stop: () => { dead = true; tell(); }, missed };
}
