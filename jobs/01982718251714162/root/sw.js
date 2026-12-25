// A FASTER START, the second time: the game's scripts kept on the phone (or headset) for good.
// Every script is loaded as js/x.js?v=<a fingerprint of that file> (tools/stamp.py), and three.js and cannon-es come from
// the CDN at a fixed version, so a file at one of those addresses never changes: once it's here it's used straight from
// here, with no trip to the internet at all. After an update only the files that changed have new addresses, so only they
// are downloaded. The page itself and version.json (the update check) always go to the network.
// THE MODELS AND PICTURES TOO (assets/: the family, the hands, Grandad's photo, the faces): version.json lists a fingerprint
// of each (tools/stamp.py), so once one's here it's used straight from here until that fingerprint changes (then only that
// one's downloaded again). The list comes in with each update check; until it has, everything goes to the network as before.
const CACHE = 'xm-scripts-1', ASSETS = 'xm-assets-1', KEEP = [CACHE, ASSETS];
let MAN = null, line = Promise.resolve(); const CHECK = '&new';      // (CHECK: beside a big file that's still to be looked at. If that never got done, it's fetched again)
const manP = caches.open(ASSETS).then(c => c.match('./__manifest')).then(r => r ? r.json() : null).then(m => { if (!MAN && m) MAN = m; }).catch(() => {});

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('xm-') && !KEEP.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const SCOPE = () => new URL(self.registration.scope), BIG = 1e6;
// (where a model or picture's kept: its address with its fingerprint. None if it isn't known yet)
// (a ready-made pack has its fingerprint in its name. The page keeps what's in one itself (js/piccache.js), so they're only ever here till they're used)
const PACK = /(assets\/ready\/[\w-]+)\.([0-9a-f]{10})\.bin$/;
const keyOf = (u) => { const S = SCOPE(), rel = u.pathname.slice(S.pathname.length), h = u.searchParams.get('v') || (MAN && MAN[rel]) || (PACK.exec(rel) || [])[2]; return h ? { h, key: new URL(S.pathname + rel + '?h=' + h, S).href } : null; };      // (?v=: the very file it wants, whatever the list says)
// (is it the very file that fingerprint names? Most are written with ten letters of its SHA-1; the park's with eight, some of them of its SHA-256.
// Held to the first kind only, the park, 20 MB of it, was never kept, and came down again on every visit)
const same = async (buf, h) => { if (h.length < 8) return false; for (const w of ['SHA-1', 'SHA-256']) if (hex(await crypto.subtle.digest(w, buf)).startsWith(h)) return true; return false; };
const have = async (c, key) => { const hit = await c.match(key); return hit && !(+(hit.headers.get('content-length') || 0) > BIG && await c.match(key + CHECK)) ? hit : null; };
// a big one, a few megabytes or more: saved as it comes in, and looked at once it's down, one at a time. Read whole while it's downloading, as the
// small ones are, there were three copies of each of them at once: on a phone's first visit that was more than it had to give
async function store(c, u, { h, key }, res, all = null) {      // (all: what's there already, if that's known: a long list to ask for again with every file)
  if (+(res.headers.get('content-length') || 0) > BIG) {
    await c.put(key + CHECK, new Response('')); await c.put(key, res); await (line = line.catch(() => {}).then(async () => { const r = await c.match(key), ok = r && await same(await r.arrayBuffer(), h); if (!ok) await c.delete(key); await c.delete(key + CHECK);
      if (ok) for (const old of all || await c.keys()) { const o = new URL(old.url); if (o.pathname === u.pathname && old.url !== key && !old.url.endsWith(CHECK)) await c.delete(old); } })); return; }
  const body = await res.clone().arrayBuffer(); if (!await same(body, h)) return;      // (only the file that fingerprint names)
  for (const old of all || await c.keys()) { const o = new URL(old.url); if (o.pathname === u.pathname && old.url !== key) await c.delete(old); }
  await c.put(key, res);
}
const isScript = (u) => ({ own: u.origin === self.location.origin && /\.js$/.test(u.pathname) && /^[0-9a-f]{10}$/.test(u.searchParams.get('v') || ''), cdn: u.hostname === 'cdn.jsdelivr.net' && /@\d+\.\d+\.\d+\//.test(u.pathname) });
async function storeScript(c, req, u, own, res, all = null) {
  if (own) {      // (only kept if it really is the file that address names: a half-finished deploy never gets stuck here)
    const body = await res.clone().arrayBuffer(); if (hex(await crypto.subtle.digest('SHA-1', body)).slice(0, 10) !== u.searchParams.get('v')) return;
    for (const old of all || await c.keys()) { const o = new URL(old.url); if (o.origin === u.origin && o.pathname === u.pathname && o.search !== u.search) await c.delete(old); }      // (that file's older copies go)
  }
  await c.put(req, res);
}

// KEEP THESE (js/line.js): on a first visit most of what the game fetches is on its way before this is even running, so none of it was kept and the
// second visit fetched it all again. The page says what it had: each is kept from the browser's own short-lived copy, with no trip to the
// internet if that's still there. It asks for the other house's files the same way, ahead of time. (coming: what's on its way, so the page never fetches it twice)
const coming = new Map();
async function keepOne(url, had) {
  const u = new URL(url), S = SCOPE();
  if (u.origin === S.origin && u.pathname.startsWith(S.pathname + 'assets/')) { await manP; const k = keyOf(u); if (!k || coming.has(k.key)) return; const c = await caches.open(ASSETS); if (await have(c, k.key)) return;
    const q = PACK.exec(u.pathname); if (q) for (const old of await c.keys()) { const o = PACK.exec(new URL(old.url).pathname); if (o && o[1] === q[1]) await c.delete(old); }      // (an older one, never used)
    const p = (async () => { const res = await fetch(url, { cache: 'force-cache' }); if (res.ok && res.type === 'basic') await store(c, u, k, res, had[0]); })(); coming.set(k.key, p); try { await p; } finally { coming.delete(k.key); } return; }
  const { own, cdn } = isScript(u); if (!own && !cdn) return; const c = await caches.open(CACHE); if (await c.match(url)) return;
  const res = await fetch(url, { cache: 'force-cache', mode: 'cors' }); if (res.ok && (res.type === 'basic' || res.type === 'cors')) await storeScript(c, url, u, own, res, had[1]);
}
self.addEventListener('message', (e) => { const L = e.data && e.data.keep; if (!Array.isArray(L)) return; const q = L.slice(), had = Promise.all([ASSETS, CACHE].map(async (n) => (await caches.open(n)).keys())), work = async () => { const H = await had; for (let u; (u = q.shift());) try { await keepOne(u, H); } catch (er) {} };
  e.waitUntil(Promise.all([work(), work(), work()]).then(() => { if (e.ports[0]) e.ports[0].postMessage('kept'); })); });

self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || req.mode === 'navigate') return;
  let u; try { u = new URL(req.url); } catch (er) { return; }
  const scope = SCOPE();
  if (u.origin === scope.origin && u.pathname.startsWith(scope.pathname)) {
    const rel = u.pathname.slice(scope.pathname.length);
    if (rel === 'version.json') {      // (the update check: passed straight through, its list of the assets' fingerprints kept)
      e.respondWith(fetch(req).then((res) => { const c = res.clone(); e.waitUntil(c.json().then(async (j) => { if (j && j.assets) { MAN = j.assets; const ca = await caches.open(ASSETS); await ca.put('./__manifest', new Response(JSON.stringify(j.assets), { headers: { 'content-type': 'application/json' } })); } }).catch(() => {})); return res; }));
      return;
    }
    if (rel.startsWith('assets/') && !req.headers.has('range')) {
      e.respondWith((async () => {
        await manP; const k = keyOf(u); if (!k) return fetch(req);
        if (coming.has(k.key)) await Promise.race([coming.get(k.key).catch(() => {}), new Promise(r => setTimeout(r, 8000))]);      // (not for ever: if that one's stuck, it's fetched)
        const c = await caches.open(ASSETS), hit = await have(c, k.key), pack = PACK.test(rel); if (hit) { if (pack) e.waitUntil(c.delete(k.key)); return hit; }
        const res = await fetch(req);
        if (!pack && res.ok && res.type === 'basic') { const copy = res.clone(), p = store(c, u, k, copy).catch(() => {}).then(() => { if (coming.get(k.key) === p) coming.delete(k.key); }); coming.set(k.key, p); e.waitUntil(p); }
        return res;
      })());
      return;
    }
  }
  const { own, cdn } = isScript(u);
  if (!own && !cdn) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req); if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && (res.type === 'basic' || res.type === 'cors')) { const copy = res.clone(); e.waitUntil(storeScript(c, req, u, own, copy).catch(() => {})); }
    return res;
  })());
});
