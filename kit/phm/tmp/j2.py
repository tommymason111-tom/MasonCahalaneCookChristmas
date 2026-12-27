def sub(f, a, b, n=1):
    t = open(f, encoding='utf8').read(); assert t.count(a) == n, (f, a[:70], t.count(a)); open(f, 'w', encoding='utf8').write(t.replace(a, b))
H='js/sharper.js'
sub(H, "//   await unzip(blob)      its bytes, unzipped off to one side (at the bottom)\n//   await sharper(renderer, t, hi, lo, { block, pace, fade, alive })\n",
"//   await unzip(blob)      its bytes, unzipped off to one side (at the bottom)\n//   await bits(blob)       the same, but only ever a bit of it at a time (at the bottom)\n//   await sharper(renderer, t, hi, lo, { block, pace, fade, alive, from })\n")
sub(H, "fade: seconds (0: nobody's looking); alive(): is it still wanted? Says true if it got there\n",
"fade: seconds (0: nobody's looking); alive(): is it still wanted? Says true if it got there\n//     from: what bits() gave. hi's levels say where they are in it then ({ width, height, o, l }), and each strip's opened just before it's sent\n")
sub(H, "{ block, pace = null, fade = 0.25, alive = () => true } = {}) {", "{ block, pace = null, fade = 0.25, alive = () => true, from = null } = {}) {")
sub(H, """    for (let k = all.length - 1; k >= 0; k--) { const m = all[k], row = Math.ceil(m.width / block) * 16, rows = Math.ceil(m.height / block), each = strips ? Math.max(1, Math.floor(piece(STRIP) / row)) : rows;
      if (each >= rows) { if (k < n) { await rest(); if (!ok()) { off(); return false; } } on(); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, 0, m.width, m.height, fmt, m.data); continue; }
      for (let y = 0; y < rows; y += each) { await rest(); if (!ok()) { off(); return false; } on(); const to = Math.min(rows, y + each); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, y * block, m.width, Math.min(m.height, to * block) - y * block, fmt, m.data.subarray(y * row, to * row)); } }
""", """    // (the small one's levels, then its own: the smallest first, or, a bit at a time, in the order they're in the file. The bit's asked for first, then the wait for the next picture: it's there by then)
    try { for (let j = 0; j < all.length; j++) { const k = from && j >= all.length - n ? j - all.length + n : all.length - 1 - j, m = all[k], row = Math.ceil(m.width / block) * 16, rows = Math.ceil(m.height / block), each = strips ? Math.max(1, Math.floor(piece(STRIP) / row)) : rows, far = from && k < n;
      if (each >= rows) { const d = far ? await from.get(m.o, m.l) : m.data; if (k < n) { await rest(); if (!ok()) { off(); return false; } } on(); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, 0, m.width, m.height, fmt, d); continue; }
      for (let y = 0; y < rows; y += each) { const to = Math.min(rows, y + each), d = far ? await from.get(m.o + y * row, (to - y) * row) : null; await rest(); if (!ok()) { off(); return false; } on(); gl.compressedTexSubImage2D(gl.TEXTURE_2D, k, 0, y * block, m.width, Math.min(m.height, to * block) - y * block, fmt, d || m.data.subarray(y * row, to * row)); } }
    } catch (e) { off(); throw e; }
""")
sub(H, "t.mipmaps = []; allSent(hi); how[", "t.mipmaps = []; if (!from) allSent(hi); how[")
t = open(H, encoding='utf8').read(); i = t.index("const here = (blob) => new Response("); j = t.index("// FINISHED WITH: once every picture in it's on the chip"); k = t.index("export async function unzip(blob) {")
t = t[:i] + r"""//
// AND BITS OF IT. The things' sharp pictures are 41 MB opened, and a phone was holding all of that while it was sent to the chip half a megabyte at a time (and for a moment twice: the browser gathers up what comes out, then puts it end to end).
// So bits(blob) opens only what's about to be sent. What it gives:
//   F.list                 what's written at the front of it
//   await F.get(o, l)      those bytes of it, counting from after that. They're only there till the next is asked for: it's the same half a megabyte every time, handed to and fro, so nothing's left lying about for an older phone to clear up.
//                          Asked for in the order they're in the file (if not, it starts again from the top to get to them)
//   F.end()                finished with
// (these four are the worker's, and the page's own if there's no worker to be had. The file's read half a megabyte at a time too, when there's room for it: some browsers' stream() of a file hands over the lot at once)
const flow = (b) => { let at = 0; return new ReadableStream({ async pull(c) { if (at >= b.size) return c.close(); const to = Math.min(b.size, at + 524288), a = await b.slice(at, to).arrayBuffer(); at = to; c.enqueue(new Uint8Array(a)); } }).pipeThrough(new DecompressionStream('gzip')).getReader(); };
const start = (b) => ({ r: flow(b), left: null, at: 0 });      // (left: what's come out and hasn't been wanted yet. at: how far through it is)
const fill = async (o, a, n) => { for (let i = 0; i < n;) { if (!o.left) { const q = await o.r.read(); if (q.done) throw new Error('there is no more'); o.left = q.value; } const k = Math.min(o.left.length, n - i); if (a) a.set(k < o.left.length ? o.left.subarray(0, k) : o.left, i); o.left = k < o.left.length ? o.left.subarray(k) : null; i += k; } o.at += n; return a; };      // (the next n of it, into a. No a: passed over)
const whole = async (b) => { const n = new DataView(await b.slice(b.size - 4).arrayBuffer()).getUint32(0, true), o = start(b), a = await fill(o, new Uint8Array(n), n); for (let q = { value: o.left }; q && !q.done; q = await o.r.read()) if (q.value && q.value.length) throw new Error('there is more'); return a.buffer; };      // (a gzip says at its end how much there is in it: so it's one list, the right size from the start)
const here = (blob) => new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const WORK = `const flow = ${flow}, start = ${start}, fill = ${fill}, whole = ${whole}, files = new Map(), open = new Map();
onmessage = async (e) => { const [n, b, id, at, len, buf] = e.data; try {
  if (!id) { let a = null; if (b.size > 3e6) try { a = await whole(b); } catch (x) {} if (!a) a = await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); postMessage([n, a], [a]); return; }
  let o = open.get(id); if (!n) { files.delete(id); open.delete(id); if (o) o.r.cancel().catch(() => {}); return; }
  if (b) files.set(id, b); if (!o || at < o.at) { if (o) o.r.cancel().catch(() => {}); open.set(id, o = start(files.get(id))); }
  if (at > o.at) await fill(o, null, at - o.at); const a = buf || new ArrayBuffer(len); await fill(o, new Uint8Array(a, 0, len), len); postMessage([n, a], [a]);
} catch (x) { open.delete(id); if (n) postMessage([n, null]); } }`;
let W = null, count = 0, idle = 0, flows = 0; const asked = new Map(), opened = new WeakSet();      // (opened: what's been given back, to be let go of when it's finished with. flows: how many are being opened a bit at a time)
const letGo = () => { if (W) W.terminate(); W = null; for (const [, no] of asked.values()) no(); asked.clear(); }, idler = () => { clearTimeout(idle); if (!asked.size && !flows) idle = setTimeout(letGo, 3000); };
const worker = () => { if (W) return W; const u = URL.createObjectURL(new Blob([WORK], { type: 'text/javascript' })); W = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 5000); W.onerror = letGo; W.onmessage = (e) => { const [n, a] = e.data, q = asked.get(n); asked.delete(n); idler(); if (q) a ? q[0](a) : q[1](); }; return W; };
const ask = (m, give = []) => new Promise((done, no) => { clearTimeout(idle); const w = worker(), n = ++count, late = setTimeout(() => asked.has(n) && letGo(), 8000); asked.set(n, [(a) => { clearTimeout(late); done(a); }, () => { clearTimeout(late); no(new Error('the worker')); }]); w.postMessage([n, ...m], give); });
""" + t[j:k] + r"""export async function unzip(blob) { try { const a = await ask([blob]); opened.add(a); return a; } catch (e) { return here(blob); } }
export async function bits(blob) {
  const id = ++count; let told = null, buf = null, own = null, over = false; flows++;      // (told: the worker that's been given the file. own: it's being done here, as there isn't one or it's gone wrong twice)
  const take = async (at, len) => { if (over) throw new Error('finished with');
    for (let go = 0; go < 2 && !own; go++) try { const w = worker(), b = told === w ? null : blob, had = buf && buf.byteLength >= len ? buf : null; told = w; buf = null; buf = await ask([b, id, at, len, had], had ? [had] : []); return new Uint8Array(buf, 0, len); } catch (e) { told = null; }
    if (!own || at < own.at) own = start(blob); if (at > own.at) await fill(own, null, at - own.at); if (!buf || buf.byteLength < len) buf = new ArrayBuffer(len); return fill(own, new Uint8Array(buf, 0, len), len); };
  const end = () => { if (over) return; over = true; buf = null; flows--; if (W && told === W) W.postMessage([0, null, id]); if (own) own.r.cancel().catch(() => {}); idler(); };
  try { const h = await take(0, 4), n = new DataView(h.buffer, h.byteOffset, 4).getUint32(0, true), list = JSON.parse(new TextDecoder().decode(await take(4, n))); return { list, get: (o, l) => take(4 + n + o, l), end }; } catch (e) { end(); throw e; }
}
"""
open(H, 'w', encoding='utf8').write(t)
T='js/things.js'
sub(T, "import { sharper, unzip } from './sharper.js';", "import { sharper, unzip, bits } from './sharper.js';")
sub(T, "const levels = (F, k) => F.list[k].levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) }));", "const levels = (F, k) => F.list[k].levels.map(([width, height, o, l]) => (F.get ? { width, height, o, l } : { width, height, data: new Uint8Array(F.buf, F.at + o, l) }));      // (F.get: it's being opened a bit at a time, and this is where they are in it)")
sub(T, "S.sharp = true; try { let F = await unpack(await (S.hi === 'later' ? get(at(S.name + '.hi.tex')) : S.hi), true); S.hi = null; if (SETS.get(S.name) !== S) continue; if (pace) await pace();",
"S.sharp = true; let F = null; try { const b = await (S.hi === 'later' ? get(at(S.name + '.hi.tex')) : S.hi); S.hi = null; F = PHONE && b.size > 4e6 ? await bits(b) : await unpack(b, true); if (SETS.get(S.name) !== S) continue; if (pace) await pace();      // (a phone's big ones, a bit at a time as they're sent: the house's own are 41 MB opened)")
sub(T, "{ block: F.list[k].block, pace, alive: () => SETS.get(S.name) === S })) break; } S.lo = F = null; } catch (e) { console.warn('things', S.name, e); } }", "{ block: F.list[k].block, pace, alive: () => SETS.get(S.name) === S, from: F.get ? F : null })) break; } S.lo = null; } catch (e) { console.warn('things', S.name, e); } finally { if (F && F.end) F.end(); F = null; } }")
U='js/surfaces.js'
sub(U, "import { unzip, spent } from './sharper.js';", "import { unzip, spent, bits } from './sharper.js';")
sub(U, "S.sharp = true; try { let F = await unpack(await (S.hi === 'later' ? get(at(S.name + '.hi.tex')) : S.hi), true); S.hi = null;\n  for (const [n, k, t] of S.pics) { if (SETS.get(S.name) !== S) break; const hi = levels(F, n, k); if (!hi.length) continue;",
"""S.sharp = true; let F = null; try { const b = await (S.hi === 'later' ? get(at(S.name + '.hi.tex')) : S.hi); S.hi = null; F = PHONE && b.size > 4e6 ? await bits(b) : await unpack(b, true);
  // (a phone's big ones, a picture at a time as they're sent, so they're gone through in the order they're in the file)
  const where = ([n, k]) => { const q = F.list[n] && F.list[n][k]; return q && q.l ? q.l[0][2] : -1; }, one = async (n, k) => { if (!F.get) return levels(F, n, k); const L = F.list[n] && F.list[n][k] && F.list[n][k].l || []; if (!L.length) return []; const o = L[0][2], d = await F.get(o, L.reduce((s, q) => Math.max(s, q[2] + q[3]), 0) - o); return L.map(([width, height, q, l]) => ({ width, height, data: d.subarray(q - o, q - o + l) })); };
  for (const [n, k, t] of F.get ? S.pics.slice().sort((a, b) => where(a) - where(b)) : S.pics) { if (SETS.get(S.name) !== S) break; const hi = await one(n, k); if (!hi.length) continue;""")
sub(U, "renderer.initTexture(t); t.mipmaps = []; } spent(F.buf); S.lo = F = null; } catch (e) { console.warn('surfaces', S.name, e); } } }", "renderer.initTexture(t); t.mipmaps = []; } spent(F.buf); S.lo = null; } catch (e) { console.warn('surfaces', S.name, e); } finally { if (F && F.end) F.end(); F = null; } } }")
P='js/levels/park_mat.js'
sub(P, "import { unzip, spent } from '../sharper.js';", "import { unzip, spent, bits } from '../sharper.js';")
sub(P, "const levels = (F, k) => F.list[k].levels.map(([width, height, o, l]) => ({ width, height, data: new Uint8Array(F.buf, F.at + o, l) }));", "const levels = (F, k) => F.list[k].levels.map(([width, height, o, l]) => (F.get ? { width, height, o, l } : { width, height, data: new Uint8Array(F.buf, F.at + o, l) }));")
sub(P, "state = 'sharpening'; const a = small(), made = [];\n", "state = 'sharpening'; const a = small(), made = []; let F = null;\n")
sub(P, "const F = await open(await fetched[1], a, true); if (g !== gen) return; fetched = [null, null];", "{ const b = await fetched[1]; F = a && PHONE && b.size > 4e6 ? await bits(b) : await open(b, a, true); } if (g !== gen) return; fetched = [null, null];")
sub(P, "      for (let i = 0; i < d; i++) { const b = a ? null : await picture(F, L.pics[i]); await pace();", """      // (a phone: 27 MB opened, so it's a bit at a time, in the order it's in the file. All of one level's layers, a few at a time, then the next's; nobody sees it till it's all there)
      if (F.get) { for (const [j, m] of lv.entries()) { const one = (m.data ? m.data.length : m.l) / d, many = Math.max(1, Math.min(d, Math.floor(655360 / one))); for (let i = 0; i < d; i += many) { const c = Math.min(many, d - i), b = m.data ? m.data.subarray(i * one, (i + c) * one) : await F.get(m.o + i * one, c * one); await pace(); if (g !== gen) return; on(); gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, j, 0, 0, i, m.width, m.height, c, fmt, b); } } }
      else for (let i = 0; i < d; i++) { const b = a ? null : await picture(F, L.pics[i]); await pace();""")
sub(P, "for (const t of old) t.dispose(); if (a) spent(F.buf); }\n", "for (const t of old) t.dispose(); if (a && F.buf) spent(F.buf); }\n")
sub(P, "  finally { for (const t of made) t.dispose(); }", "  finally { for (const t of made) t.dispose(); if (F && F.end) F.end(); }")
