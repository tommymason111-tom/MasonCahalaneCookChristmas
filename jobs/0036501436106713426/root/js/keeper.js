// PUTTING THINGS AWAY FOR NEXT TIME, WITHOUT HOLDING ANYTHING UP (piccache.js). The browser copies whatever it's handed to keep there and then, on the game's own thread, all in one go: somebody's
// finished skin is several megabytes, and each was a picture 20 to 50 thousandths of a second late, half a minute into your very first visit. So it's copied here a little at a time between
// pictures, and the copy's given (not copied again) to a worker, which does the keeping.
//   await keepAway({ db, v, store, key, old, rec })   true: it's kept. false: it couldn't be done like this here, and whoever asked should do it as they always did
//     rec: plain things, lists of numbers, blobs. old: the one it takes the place of (or null)
//   await fetchAway({ db, v, store, key })            { rec }: what's kept under that name (undefined: nothing is). null: it couldn't be done like this here, and whoever asked should do it as they always did
//     (unpacking somebody's finished skin as it's read back was a picture ten to twenty thousandths late as well. The worker does that too now, and hands its lists over: they're not copied again)
//   wake()                                            the worker, started before it's wanted
import { slowly } from './pace.js';
const PIECE = 262144;      // (bytes copied before it may stop: about a tenth of a thousandth)
const KEEPS = `let P = null; const open = (n, v, s) => P || (P = new Promise((y, x) => { const q = indexedDB.open(n, v); q.onupgradeneeded = () => { try { q.result.createObjectStore(s); } catch (e) {} }; q.onsuccess = () => y(q.result); q.onerror = q.onblocked = () => x(new Error('no store')); }));
const lists = (v, L, seen) => { if (v === null || typeof v !== 'object' || seen.has(v)) return L; seen.add(v); if (v instanceof ArrayBuffer) L.add(v); else if (ArrayBuffer.isView(v)) L.add(v.buffer); else if (Array.isArray(v)) for (const x of v) lists(x, L, seen); else { const p = Object.getPrototypeOf(v); if (p === Object.prototype || p === null) for (const k of Object.keys(v)) lists(v[k], L, seen); } return L; };
onmessage = async (e) => { const { id, db, v, store, key, old, rec, read } = e.data; try { const d = await open(db, v, store);
  if (read) { const got = await new Promise((y, x) => { const q = d.transaction(store, 'readonly').objectStore(store).get(key); q.onsuccess = () => y(q.result); q.onerror = () => x(new Error('not read')); }); postMessage({ id, ok: { rec: got } }, [...lists(got, new Set(), new Set())]); return; }
  await new Promise((y, x) => { const t = d.transaction(store, 'readwrite'), s = t.objectStore(store); if (old) s.delete(old); s.put(rec, key); t.oncomplete = y; t.onerror = t.onabort = () => x(new Error('not kept')); }); postMessage({ id, ok: true }); } catch (er) { postMessage({ id, ok: false }); } };`;
let W, n = 0; const waits = new Map(), none = () => { W = null; for (const y of waits.values()) y(false); waits.clear(); };
const worker = () => { if (W !== undefined) return W; try { const u = URL.createObjectURL(new Blob([KEEPS], { type: 'text/javascript' })); W = new Worker(u); W.onmessage = (e) => { const y = waits.get(e.data.id); waits.delete(e.data.id); if (y) y(e.data.ok); }; W.onerror = none; } catch (e) { W = null; } return W; };
// (the same thing twice in it is the same thing twice in the copy, as it is when the browser does it)
function* copy(v, give, seen) { if (v === null || typeof v !== 'object') return v; if (seen.has(v)) return seen.get(v);
  if ((ArrayBuffer.isView(v) && !(v instanceof DataView)) || v instanceof ArrayBuffer) { const from = v instanceof ArrayBuffer ? new Uint8Array(v) : v, to = new from.constructor(from.length), k = Math.max(1, Math.floor(PIECE / from.BYTES_PER_ELEMENT)); give.push(to.buffer); for (let i = 0; i < from.length; i += k) { to.set(from.subarray(i, i + k), i); yield; } const c = from === v ? to : to.buffer; seen.set(v, c); return c; }
  if (Array.isArray(v)) { const L = []; seen.set(v, L); for (let i = 0; i < v.length; i++) L.push(yield* copy(v[i], give, seen)); return L; }
  const p = Object.getPrototypeOf(v); if (p !== Object.prototype && p !== null) return v; const o = {}; seen.set(v, o); for (const k of Object.keys(v)) o[k] = yield* copy(v[k], give, seen); return o; }
export async function keepAway(q) { if (!worker()) return false; try { const give = [], rec = await slowly(copy(q.rec, give, new Map())); if (!W) return false; return await new Promise((y) => { const id = ++n; waits.set(id, y); try { W.postMessage({ ...q, rec, id }, give); } catch (e) { waits.delete(id); y(false); } }); } catch (e) { return false; } }
export async function fetchAway(q) { if (!worker()) return null; return await new Promise((y) => { const id = ++n; waits.set(id, (r) => y(r || null)); setTimeout(() => { if (waits.delete(id)) y(null); }, 3000); try { W.postMessage({ ...q, read: true, id }); } catch (e) { waits.delete(id); y(null); } }); }
export const wake = () => { worker(); };
