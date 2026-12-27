// THE PICTURE CACHE (IndexedDB, on this device): pictures the game paints for itself at load that take real time to make
// (the floorboards' grain worked out pixel by pixel, the family photos on the walls, each one a little photo shoot of the
// family's own skinned bodies) are kept after the first time, as lossless PNGs, and simply drawn back the next time.
// The same idea as the skin cache in ragdoll.js. Each picture's key carries the fingerprint (the ?v= stamp.py gives it) of
// the code that paints it, so any change to that code paints it afresh; the copy it replaces is thrown away. Nothing is
// kept in a private window or wherever storage is blocked: everything's just painted as before.
//   await preload()             before the level's built (everything kept is read and unpacked, off the main thread)
//   await ahead(...)            another house's as well, one at a time, while the first one's still up
//   drawKept(key, canvas)       draw a kept one instead of painting it (false if there isn't one)
//   keep(key, group, canvas)    keep a freshly painted one (group: what it is, without the fingerprint, so the old one goes)
//   takeData / keepData         the same for plain data (typed arrays: a lighter copy of someone's shape, quality.js)
//   takeGeo / keepGeo           the same for a shape (Teddy's coat, the belly)
//   getData(key)                a big one read on its own when it's wanted (keys 'fin|...': a person's finished skin, ragdoll.js)
// READY-MADE (assets/ready/, listed in js/ready.js): the very same records, made beforehand by tools/ready.mjs and sent with the
// game, so the first time on a device is as quick as the next: nothing's painted, skinned or measured there. A pack's only fetched
// if something in it is wanted and isn't kept already, and what's in it goes into the store like anything else. Each record's found
// by its whole key (the fingerprint of the code that makes it and all), so a pack that's out of date is never used: it's just made here
import READY from './ready.js';
import { unzip } from './sharper.js'; import { step, slowly, straight } from './pace.js'; import { fetch } from './line.js';      // (each in its turn)
const DB = 'xm-pics' + (typeof location !== 'undefined' && /\/quest\//.test(location.pathname) ? '-test' : ''),      // (the test page (tools/questpage.sh) keeps its own: the real game's are never swapped for a test's)
   STORE = 'pics', DBV = 1;
const PHONE = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) && !/OculusBrowser|Quest/i.test(navigator.userAgent);      // (a phone: packs unzipped by a worker, not on the page)
const OFF = (() => { try { return /[?&]nopiccache/.test(location.search); } catch (e) { return false; } })();
const IMPORTS = (() => { try { return JSON.parse(document.querySelector('script[type="importmap"]').textContent).imports || {}; } catch (e) { return {}; } })();
// a short fingerprint of the files a picture is made by ('js/levels/sandybay_tex.js', ...): their stamp.py ?v= hashes
export const ver = (...files) => files.map(f => (IMPORTS['./' + f] || '').split('?v=')[1] || '-').join('.');
let dbP = null;
const open = () => dbP || (dbP = new Promise((res) => { try { if (OFF || !self.indexedDB) return res(null); const rq = indexedDB.open(DB, DBV);
  rq.onupgradeneeded = () => { try { rq.result.createObjectStore(STORE); } catch (e) {} }; rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); rq.onblocked = () => res(null); } catch (e) { res(null); } }));
const mem = new Map();      // key -> ImageBitmap, unpacked and waiting to be drawn
const groups = new Map();   // group -> the key kept for it
export const stats = { hits: 0, kept: 0, loadMs: 0, n: 0 };
let pre = null;
// (53 bits of a key: enough to tell a few hundred apart, and short enough to list)
export const short = (k) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < k.length; i++) { const c = k.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const packs = new Map(), NOPACKS = OFF || (() => { try { return /[?&]noready/.test(location.search); } catch (e) { return false; } })() || typeof DecompressionStream === 'undefined';
const packOf = (key) => { if (NOPACKS) return null; const h = short(key); return READY.packs.find(p => p.keys.includes(h)) || null; };
// (a list of whole numbers sent as how far each is from the one before, a byte of each at a time: tools/ready.mjs)
function whole(b, A) { const w = A.BYTES_PER_ELEMENT, n = b.length / w, o = new A(n); if (w === 2) for (let i = 0, v = 0; i < n; i++) o[i] = v = v + (b[i] | b[n + i] << 8) & 65535; else for (let i = 0, v = 0, p = n * 2, q = n * 3; i < n; i++) o[i] = v = v + (b[i] | b[n + i] << 8 | b[p + i] << 16 | b[q + i] << 24) | 0; return o; }
// a pack, fetched and opened: key -> record. (once: whatever's not been taken out of it is still there for whoever wants it next)
// (some: opened a list of numbers at a time, for behind the headset's hallway. open: all of it now)
function openPack(P) { let p = packs.get(P.f); if (p) return p;
  p = (async () => { const t0 = performance.now(), res = await (raw.get(P.f) || fetch('./' + P.f)); raw.delete(P.f); if (!res.ok) throw new Error('ready-made ' + res.status);
    const buf = await (PHONE ? unzip(await res.blob()) : new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), from = 4 + n + ((4 - (n & 3)) & 3), T = { f32: Float32Array, u32: Uint32Array, u16: Uint16Array, u8: Uint8Array, i32: Int32Array, i16: Int16Array, i8: Int8Array, f64: Float64Array, u8c: Uint8ClampedArray };
    const un = function* (v) { if (v == null || typeof v !== 'object') return v; if (Array.isArray(v)) { const L = []; for (const x of v) L.push(yield* un(x)); return L; } if (v.s || v.$a) yield;
      if (v.s) return whole(new Uint8Array(buf, from + v.o, v.n), T[v.$a]); if (v.$a) return new T[v.$a](buf.slice(from + v.o, from + v.o + v.n)); if (v.$b) return new Blob([new Uint8Array(buf, from + v.o, v.n)], { type: v.$b }); const o = {}; for (const k in v) o[k] = yield* un(v[k]); return o; };
    const m = new Map(); for (const [k, group, v] of head) m.set(k, { group, v, open: () => straight(un(v)), some: () => slowly(un(v)) }); stats.packs = (stats.packs || 0) + 1; stats.packMs = Math.round((stats.packMs || 0) + performance.now() - t0); return m; })();
  packs.set(P.f, p); p.catch((e) => { console.warn('ready-made', P.f, e.message); }); return p; }
// (fetched early, and left packed till they're wanted: the family's, in the order they'll come in, and the map of the house the little details
//  are worked out from. Each fetched only as it was wanted, everybody waited for the internet as they came through the door)
const raw = new Map();
export async function fetchReady(who = [], place = null, phone = false) { if (NOPACKS) return; const kept = await keysP, L = who.map(w => READY.packs.find(P => P.who === w)); if (place) L.push(READY.packs.find(P => P.f.includes('/map-' + place + (phone ? '-phone.' : '.'))));
  for (const P of L) if (P && !packs.has(P.f) && !raw.has(P.f) && !P.keys.every(h => kept.has(h))) { const p = fetch('./' + P.f); raw.set(P.f, p); p.then(r => { if (!r.ok) raw.delete(P.f); }, () => { raw.delete(P.f); }); } }
// (what a house needs at its door: listed by tools/ready.mjs, for a phone and for a headset)
export const doorFiles = (place, phone) => ((READY.door || {})[place + (phone ? '-phone' : '')] || []);
let keysIn; const keysP = new Promise(r => { keysIn = r; });      // (what's kept already, by short key)
// (the headset's hallway has Nan's hall floor whichever house it is, and wants it first of all)
const HALL = /\|hall /; let hallIn; export const hallPics = new Promise(r => { hallIn = r; });
// (again: another house in the same page (the headset): its pictures read in too, and the same house's again)
//   tier: whose family photos to fetch, of the ready-made ones (they're taken at each device's own quality)
const keysOf = (db) => new Promise((res) => { try { const out = [], rq = db.transaction(STORE, 'readonly').objectStore(STORE).openKeyCursor();
  rq.onsuccess = () => { const c = rq.result; if (!c) return res(out); out.push(c.key); c.continue(); }; rq.onerror = () => res(out); } catch (e) { res([]); } });
// (one that's in already is left alone: another house wants most of the same ones again. coming: one that's on its way)
const coming = new Map(), readIn = (st, key, skip) => { if (mem.has(key)) return null; let p = coming.get(key); if (p) return p;
  p = new Promise((res) => { try { const rq = st.get(key); rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); } catch (e) { res(null); } }).then(async (v) => { if (!v || !(v.blob || v.data)) return; if (v.group) groups.set(v.group, key); if (skip.some(x => String(key).includes(x)) && !HALL.test(key)) return;
    if (v.data) { mem.set(key, v.data); stats.n++; return; } try { mem.set(key, await createImageBitmap(v.blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); stats.n++; } catch (e) {} }).finally(() => coming.delete(key)); coming.set(key, p); return p; };
// (the headset, while there are still cards to pick: turn() is waited for before each. False from it: it's not wanted any more)
const spare = new Set();      // (packs opened in case, let go of with the rest)
export async function ahead({ skip = [], tier = null, hall = true, turn }) { const db = await open(); if (!db || !(await turn())) return; const keys = await keysOf(db), have = new Set(keys.map(k => short(String(k))));
  for (const k of keys) { const s = String(k); if (s.startsWith('fin|') || mem.has(k) || (skip.some(x => s.includes(x)) && !HALL.test(s))) continue; if (!(await turn())) return; await readIn(db.transaction(STORE, 'readonly').objectStore(STORE), k, skip); }
  if (await turn()) for (const P of wanted(have, skip, tier, hall)) { spare.add(P.f); await openPack(P).catch(() => {}); if (!(await turn())) return; } }
export function preload({ skip = [], again = false, tier = null, hall = true } = {}) {      // (hall: Nan's hall floor, on Tewkes Road too: the headset's hallway wants it, a phone has no use for it there)
  if (again) pre = null;
  return pre || (pre = (async () => { const t0 = performance.now(); if (!OFF) import('./keeper.js').then(m => m.wake()).catch(() => {});
    try { const db = await open(); if (!db) { keysIn(new Set()); await fromPacks(new Set(), skip, tier, hall); return; }
      // (the keys first: big records read on their own when they're wanted (a finished skin: getData) are left where they are)
      const keys = await keysOf(db), have = new Set(keys.map(k => short(String(k)))); keysIn(have); const packed = fromPacks(have, skip, tier, hall);
      const st = db.transaction(STORE, 'readonly').objectStore(STORE);
      await Promise.all(keys.filter(k => !String(k).startsWith('fin|')).map(k => readIn(st, k, skip)));
      for (const k of keys) if (String(k).startsWith('fin|')) { const g = String(k).split('|').slice(0, 2).join('|'); groups.set(g, k); }
      if ([...keys].some(k => HALL.test(k))) hallIn(); await packed;
    } catch (e) { keysIn(new Set()); } hallIn();
    stats.loadMs = Math.round(performance.now() - t0); })());
}
// this house's ready-made pictures and small things, if any of them aren't kept here yet. (If they're slow to come, the house isn't
// held up for them: it's painted here, as it always was)
const wanted = (have, skip, tier, hall) => (NOPACKS ? [] : READY.packs.filter(P => P.house && (hall || P.house !== 'hall') && !skip.some(x => x.includes('/' + P.house)) && (!P.tier || P.tier === tier) && !P.keys.every(h => have.has(h))));
async function fromPacks(have, skip, tier, hall) { const want = wanted(have, skip, tier, hall); if (!want.length) return;
  const one = async (P) => { const m = await openPack(P); await Promise.all([...m].map(async ([key, q]) => { if (have.has(short(key)) || mem.has(key)) return; const r = q.open(); if (r.data) { mem.set(key, r.data); stats.n++; } else try { mem.set(key, await createImageBitmap(r.blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); stats.n++; } catch (e) {} put(key, q.group, { ...r, group: q.group, t: Date.now() }); })); if (P.house === 'hall') hallIn(); packs.delete(P.f); }, some = (L) => Promise.all(L.map(P => one(P).catch(() => {}))), photo = (P) => /\/photos-/.test(P.f);
  photosIn = some(want.filter(photo)); await Promise.race([some(want.filter(P => !photo(P))), new Promise(r => setTimeout(r, 6000))]); }
// (the family photos on the walls: the last thing to go up, so the house is begun without them. Wait for this before they're wanted)
let photosIn = null; export const photos = () => Promise.race([photosIn, new Promise(r => setTimeout(r, 6000))]);
// (a picture stays unpacked after it's drawn: the same one can be asked for twice (one carpet in two rooms); release() lets them all go)
export function take(key) { const b = mem.get(key); if (!b || !b.close) return null; stats.hits++; return b; }
export function takeData(key) { const b = mem.get(key); if (!b || b.close) return null; mem.delete(key); stats.hits++; return b; }
// (something small that's come ready-made some other way, put where takeData() will find it: xmas/npc.js, the neighbours' eyes)
export function giveData(key, data) { if (data && !mem.has(key)) mem.set(key, data); }
// draw a kept picture onto a canvas (the whole canvas): true if it was there
export function drawKept(key, canvas) { const b = take(key); if (!b) return false;
  try { const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(b, 0, 0, canvas.width, canvas.height); } catch (e) { return false; }
  return true; }
// (the PNG's made on a worker thread where the browser can (a copy of the picture's handed over, the loading screen's own
// thread carries on), otherwise by the canvas itself)
let worker, wid = 0; const waiting = new Map();
const encoder = () => { if (worker !== undefined) return worker; worker = null;
  try { if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') return null;
    const src = "onmessage = async (e) => { const { id, bmp } = e.data; try { const c = new OffscreenCanvas(bmp.width, bmp.height); c.getContext('2d').drawImage(bmp, 0, 0); bmp.close(); postMessage({ id, blob: await c.convertToBlob({ type: 'image/png' }) }); } catch (er) { postMessage({ id, blob: null }); } };";
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = (e) => { const w = waiting.get(e.data.id); waiting.delete(e.data.id); if (w && e.data.blob) put(w.key, w.group, { blob: e.data.blob, group: w.group, t: Date.now() }); };
    worker.onerror = () => { worker = null; };
  } catch (e) { worker = null; }
  return worker; };
export function keep(key, group, canvas) {
  if (OFF || !canvas) return;
  const w = encoder();
  if (w && typeof createImageBitmap === 'function') { createImageBitmap(canvas).then((bmp) => { const id = ++wid; waiting.set(id, { key, group }); w.postMessage({ id, bmp }, [bmp]); }).catch(() => {}); return; }
  try { canvas.toBlob((blob) => { if (blob) put(key, group, { blob, group, t: Date.now() }); }, 'image/png'); } catch (e) {}
}
// (handing the device something to keep holds everything up while it's copied: everybody's skins at once were a quarter of a second, in the headset's hallway. There, they wait till you've been in and
// playing a while, then one every half a second. quietNow(fn): fn() says whether now's a good time (false: no. true: one of them. 'all': the lot, there's nobody looking); nobody's said: straight away, as ever)
// (every: how long between them. A phone's go in quicker while it's only the menu that's up)
// (first: a few small ones go before all the rest: what lasttime.js keeps, which half a second at the next visit's door hangs on. Behind everybody's skins they weren't down after two and a half minutes. And when it isn't a good moment
//  for one of those, it's asked again in a tenth of a second, not a half)
let good = null, late = 0, gap = 500; const toKeep = []; export const quietNow = (fn, every = 500) => { good = fn; gap = every; };
const putSome = () => { late = 0; const g = good ? good() : 'all'; if (g === 'all') for (const q of toKeep.splice(0)) putNow(...q); else if (g) { const q = toKeep.shift(); if (q) putAway(...q); } if (toKeep.length) late = setTimeout(putSome, !g && toKeep[0][3] ? 100 : gap); };
function put(key, group, rec, first = false) { if (!good) { putAway(key, group, rec); return; } const i = first ? toKeep.findIndex(q => !q[3]) : -1; toKeep.splice(i < 0 ? toKeep.length : i, 0, [key, group, rec, first]); if (!late) late = setTimeout(putSome, gap); }
addEventListener('visibilitychange', () => { if (document.hidden && late) { clearTimeout(late); putSome(); } });
// (a little at a time, and one after another: keeper.js. If you've left the page with one still being copied, it's put away there and then)
const going = new Map(); let line = Promise.resolve(), nth = 0; addEventListener('visibilitychange', () => { if (document.hidden) for (const [i, q] of [...going]) { going.delete(i); putNow(...q); } });
function putAway(key, group, rec) { const i = ++nth; going.set(i, [key, group, rec]); line = line.then(async () => { if (!going.has(i)) return; const old = group && groups.get(group), ok = await open() && await (await import('./keeper.js')).keepAway({ db: DB, v: DBV, store: STORE, key, old: old && old !== key ? old : null, rec }); if (!going.delete(i)) return; if (ok) { if (group) groups.set(group, key); stats.kept++; } else putNow(key, group, rec); }).catch(() => { going.delete(i); }); }
function putNow(key, group, rec) { open().then((db) => { if (!db) return; try {
  const st = db.transaction(STORE, 'readwrite').objectStore(STORE); const old = group && groups.get(group);
  if (old && old !== key) st.delete(old); if (group) groups.set(group, key); st.put(rec, key); stats.kept++;
} catch (e) {} }); }
export function keepData(key, group, data, first = false) { if (!OFF) put(key, group, { data, group, t: Date.now() }, first); }
// one big record read when it's wanted (not unpacked by preload: keys starting 'fin|', a person's finished skin, ragdoll.js)
export async function getData(key) { try { const db = await open();
  const away = db ? await (await import('./keeper.js')).fetchAway({ db: DB, v: DBV, store: STORE, key }).catch(() => null) : null;      // (read and unpacked by the worker: keeper.js)
  const got = away ? (away.rec && away.rec.data) || null : db ? await new Promise((res) => { try { const rq = db.transaction(STORE, 'readonly').objectStore(STORE).get(key); rq.onsuccess = () => res(rq.result ? rq.result.data || null : null); rq.onerror = () => res(null); } catch (e) { res(null); } }) : null;
  if (got) return got; const P = packOf(key); if (!P) return null;
  // (ready-made: with it come the small things about the same person: their eyes, their grips, their lighter copies)
  const m = await openPack(P), q = m.get(key); if (!q) return null; for (const [k, x] of m) if (k !== key && !mem.has(k) && !x.out) { await step(); const r = await x.some(); if (x.out) continue; x.out = true; mem.set(k, r.data || null); put(k, x.group, { ...r, group: x.group, t: Date.now() }); }
  const r = await q.some(); stats.hits++; put(key, q.group, { data: r.data, group: q.group, t: Date.now() }); if (db) packs.delete(P.f); return r.data;
} catch (e) { if (e && e.message === 'called off') throw e; return null; } }      // (called off half way through: that's not "there isn't one". Whoever it was for made it all again from nothing, a second and more of somebody's skin, for a house that was on its way out: pace.js)
// a shape: only its lists of numbers (and which triangles)
export function keepGeo(key, group, g) { keepData(key, group, { at: Object.entries(g.attributes).map(([name, a]) => ({ name, array: a.array.slice(), size: a.itemSize, norm: a.normalized })), index: g.index ? g.index.array.slice() : null }); }
export function takeGeo(key, THREE) { const d = takeData(key); if (!d || !d.at) return null; const g = new THREE.BufferGeometry(); for (const a of d.at) g.setAttribute(a.name, new THREE.BufferAttribute(a.array, a.size, a.norm)); if (d.index) g.setIndex(new THREE.BufferAttribute(d.index, 1)); return g; }
// pictures unpacked but never asked for this time (another house's, an old one): let go of their memory once loading's done.
// (the plain data stays: it's small, and it's the family's shapes, who only come in once the house is up)
export function release() { for (const [k, b] of [...mem]) if (b.close) { try { b.close(); } catch (e) {} mem.delete(k); } for (const f of spare) packs.delete(f); spare.clear(); }
