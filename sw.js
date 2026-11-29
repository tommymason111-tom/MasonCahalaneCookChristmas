// A FASTER START, the second time: the game's scripts kept on the phone (or headset) for good.
// Every script is loaded as js/x.js?v=<a fingerprint of that file> (tools/stamp.py), and three.js and cannon-es come from
// the CDN at a fixed version, so a file at one of those addresses never changes: once it's here it's used straight from
// here, with no trip to the internet at all. After an update only the files that changed have new addresses, so only they
// are downloaded. Nothing else is touched: the page itself, version.json (the update check) and the models and pictures
// go to the network as always.
const CACHE = 'xm-scripts-1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('xm-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || req.mode === 'navigate') return;
  let u; try { u = new URL(req.url); } catch (er) { return; }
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
