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
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || req.mode === 'navigate') return;
  let u; try { u = new URL(req.url); } catch (er) { return; }
  const scope = new URL(self.registration.scope);
  if (u.origin === scope.origin && u.pathname.startsWith(scope.pathname)) {
    const rel = u.pathname.slice(scope.pathname.length);
    if (rel === 'version.json') {      // (the update check: passed straight through, its list of the assets' fingerprints kept)
      e.respondWith(fetch(req).then((res) => { const c = res.clone(); e.waitUntil(c.json().then(async (j) => { if (j && j.assets) { MAN = j.assets; const ca = await caches.open(ASSETS); await ca.put('./__manifest', new Response(JSON.stringify(j.assets), { headers: { 'content-type': 'application/json' } })); } }).catch(() => {})); return res; }));
      return;
    }
    if (rel.startsWith('assets/') && !req.headers.has('range')) {
      e.respondWith((async () => {
        await manP; const v = u.searchParams.get('v'), h = v || (MAN && MAN[rel]); if (!h) return fetch(req);      // (?v=: the very file it wants, whatever the list says)
        const c = await caches.open(ASSETS), key = new URL(scope.pathname + rel + '?h=' + h, scope).href;
        const hit = await c.match(key); if (hit && !(+(hit.headers.get('content-length') || 0) > 1e6 && await c.match(key + CHECK))) return hit;
        const res = await fetch(req);
        // (a big one, a few megabytes or more: saved as it comes in, and looked at once it's down, one at a time. Read whole while it's downloading, as the
        //  small ones are, there were three copies of each of them at once: on a phone's first visit that was more than it had to give)
        if (res.ok && res.type === 'basic' && +(res.headers.get('content-length') || 0) > 1e6) { const keep = res.clone();
          e.waitUntil((async () => { await c.put(key + CHECK, new Response('')); await c.put(key, keep); await (line = line.catch(() => {}).then(async () => { const r = await c.match(key), ok = r && hex(await crypto.subtle.digest('SHA-1', await r.arrayBuffer())).slice(0, 10) === h; if (!ok) await c.delete(key); await c.delete(key + CHECK);
            if (ok) for (const old of await c.keys()) { const o = new URL(old.url); if (o.pathname === u.pathname && old.url !== key && !old.url.endsWith(CHECK)) await c.delete(old); } })); })().catch(() => {})); }
        else if (res.ok && res.type === 'basic') { const keep = res.clone();
          e.waitUntil((async () => { const body = await keep.clone().arrayBuffer(); if (hex(await crypto.subtle.digest('SHA-1', body)).slice(0, 10) !== h) return;      // (only the file that fingerprint names)
            for (const old of await c.keys()) { const o = new URL(old.url); if (o.pathname === u.pathname && old.url !== key) await c.delete(old); }
            await c.put(key, keep); })().catch(() => {})); }
        return res;
      })());
      return;
    }
  }
  const own = u.origin === self.location.origin && /\.js$/.test(u.pathname) && /^[0-9a-f]{10}$/.test(u.searchParams.get('v') || '');
  const cdn = u.hostname === 'cdn.jsdelivr.net' && /@\d+\.\d+\.\d+\//.test(u.pathname);
  if (!own && !cdn) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req); if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
      const keep = res.clone();
      e.waitUntil((async () => {
        if (own) {      // (only kept if it really is the file that address names: a half-finished deploy never gets stuck here)
          const body = await keep.clone().arrayBuffer(); if (hex(await crypto.subtle.digest('SHA-1', body)).slice(0, 10) !== u.searchParams.get('v')) return;
          for (const old of await c.keys()) { const o = new URL(old.url); if (o.origin === u.origin && o.pathname === u.pathname && o.search !== u.search) await c.delete(old); }      // (that file's older copies go)
        }
        await c.put(req, keep);
      })().catch(() => {}));
    }
    return res;
  })());
});
