// THE PICTURE CACHE (IndexedDB, on this device): pictures the game paints for itself at load that take real time to make
// (the floorboards' grain worked out pixel by pixel, the family photos on the walls, each one a little photo shoot of the
// family's own skinned bodies) are kept after the first time, as lossless PNGs, and simply drawn back the next time.
// The same idea as the skin cache in ragdoll.js. Each picture's key carries the fingerprint (the ?v= stamp.py gives it) of
// the code that paints it, so any change to that code paints it afresh; the copy it replaces is thrown away. Nothing is
// kept in a private window or wherever storage is blocked: everything's just painted as before.
//   await preload()             before the level's built (everything kept is read and unpacked, off the main thread)
//   drawKept(key, canvas)       draw a kept one instead of painting it (false if there isn't one)
//   keep(key, group, canvas)    keep a freshly painted one (group: what it is, without the fingerprint, so the old one goes)
//   takeData / keepData         the same for plain data (typed arrays: a lighter copy of someone's shape, quality.js)
//   getData(key)                a big one read on its own when it's wanted (keys 'fin|...': a person's finished skin, ragdoll.js)
const DB = 'xm-pics' + (typeof location !== 'undefined' && /\/quest\//.test(location.pathname) ? '-test' : ''),      // (the test page (tools/questpage.sh) keeps its own: the real game's are never swapped for a test's)
   STORE = 'pics', DBV = 1;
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
// (again: another house in the same page (the headset): its pictures read in too, and the same house's again)
export function preload({ skip = [], again = false } = {}) {
  if (again) pre = null;
  return pre || (pre = (async () => { const t0 = performance.now();
    try { const db = await open(); if (!db) return;
      // (the keys first: big records read on their own when they're wanted (a finished skin: getData) are left where they are)
      const keys = await new Promise((res) => { try { const out = [], rq = db.transaction(STORE, 'readonly').objectStore(STORE).openKeyCursor();
        rq.onsuccess = () => { const c = rq.result; if (!c) return res(out); out.push(c.key); c.continue(); }; rq.onerror = () => res(out); } catch (e) { res([]); } });
      const st = db.transaction(STORE, 'readonly').objectStore(STORE);
      const recs = await Promise.all(keys.filter(k => !String(k).startsWith('fin|')).map(k => new Promise((res) => { try { const rq = st.get(k); rq.onsuccess = () => res([k, rq.result]); rq.onerror = () => res([k, null]); } catch (e) { res([k, null]); } })));
      await Promise.all(recs.map(async ([key, v]) => { if (!v || !(v.blob || v.data)) return; if (v.group) groups.set(v.group, key); if (skip.some(x => String(key).includes(x))) return;
        if (v.data) { mem.set(key, v.data); stats.n++; return; }
        try { mem.set(key, await createImageBitmap(v.blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); stats.n++; } catch (e) {} }));
      for (const k of keys) if (String(k).startsWith('fin|')) { const g = String(k).split('|').slice(0, 2).join('|'); groups.set(g, k); }
    } catch (e) {}
    stats.loadMs = Math.round(performance.now() - t0); })());
}
// (a picture stays unpacked after it's drawn: the same one can be asked for twice (one carpet in two rooms); release() lets them all go)
export function take(key) { const b = mem.get(key); if (!b || !b.close) return null; stats.hits++; return b; }
export function takeData(key) { const b = mem.get(key); if (!b || b.close) return null; mem.delete(key); stats.hits++; return b; }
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
function put(key, group, rec) { open().then((db) => { if (!db) return; try {
  const st = db.transaction(STORE, 'readwrite').objectStore(STORE); const old = group && groups.get(group);
  if (old && old !== key) st.delete(old); if (group) groups.set(group, key); st.put(rec, key); stats.kept++;
} catch (e) {} }); }
export function keepData(key, group, data) { if (!OFF) put(key, group, { data, group, t: Date.now() }); }
// one big record read when it's wanted (not unpacked by preload: keys starting 'fin|', a person's finished skin, ragdoll.js)
export async function getData(key) { try { const db = await open(); if (!db) return null;
  return await new Promise((res) => { try { const rq = db.transaction(STORE, 'readonly').objectStore(STORE).get(key); rq.onsuccess = () => res(rq.result ? rq.result.data || null : null); rq.onerror = () => res(null); } catch (e) { res(null); } });
} catch (e) { return null; } }
// pictures unpacked but never asked for this time (another house's, an old one): let go of their memory once loading's done.
// (the plain data stays: it's small, and it's the family's shapes, who only come in once the house is up)
export function release() { for (const [k, b] of [...mem]) if (b.close) { try { b.close(); } catch (e) {} mem.delete(k); } }
