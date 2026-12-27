// ONE LINE TO THE INTERNET, AND WHO GOES FIRST. Everything the game fetches (the house, the family, the park, the full-size pictures) comes
// down the same wifi. Asked for all at once it all comes at once, a bit of each: on a first visit the full-size pictures (150 MB, and nobody
// needs one to walk in) were sharing the line with the people you were waiting for, and they were the last to arrive. So what the front
// door needs comes first, in the order it's needed, a few at a time; the full-size pictures only when nothing else is wanted.
//
//   fetch(url)        the browser's own, waiting its turn (import it and it's used in place of that one). The answer comes once it's all here
//   job(fn, rank)     anything else to be done when it's that sort of thing's turn (the family's full-size pictures, 8.9: famtex.js says whose is next)
//   now(url)          the same fetch, not waiting: for inside a job
//   order(ids)        who comes in first (main.js): each one's files together, in that order
//   hurry(on)         somebody's pressed LET'S GO, or changed house: nothing that can wait is started till they're in
//   guess(urls)       (a phone, never played here: ahead.js) the likeliest house is begun before anybody's said which, and these are its own files: the few it's begun with (its shapes, its floors and walls, the park round it) after those of either house, and the rest once everything either house needs is here. null: it's known now
//   instead(yes, no)  it's this house, not that one: nothing more of that one's own comes down, not even what's half here, unless it's wanted again (whoever asked for it is left waiting)
//   farPark()         somebody's on their way to where a far square of the park's wanted: those come now, ahead of everything
//   holdOff(fn)       nothing that can wait is started while fn() says so: what's come already is still waiting to go to the chip, and a phone hasn't the room to hold a pile of it (never for longer than fifteen seconds after the last)
//   keepAll()         what this page fetched before sw.js was there to keep it: kept now, so the next visit doesn't fetch it again
//   keepSoon(urls)    files that'll most likely be wanted in a moment (a phone, still on the menu): onto the device, none of it held in the page
//   keepAhead(urls)   files that'll be wanted another time (the other house): put straight away on the device, when there's nothing else to do
const RANKS = [      // (the first that fits. Up to 7 is needed at the door)
  [/\/ready\/hall\./, 0], [/\/hall\/[^?]*\.hi\./, 1.5], [/\/hall\//, 0], [/\/surfaces\/[^?]*\.hi\./, 9], [/\/family\/[^?]*\.hi\./, 9.1], [/\/teddy\/[^?]*\.hi\./, 9.2], [/\/things\/[^?]*\.hi\./, 9.3], [/\.hi\./, 9.4],
  [/\/(builds\.|clubin)/, 6], [/\/ready\/house/, 0.5], [/\/ready\/photos/, 2.4], [/\/things\/[^?]*\.lo\./, 2.5], [/\/(surfaces|things)\//, 1], [/\/park\/(near|park\.lo|homes|shade|far|wear|clouds)/, 2], [/joan/, 3], [/\/park\/trees/, 2.9], [/\/teddy\//, 4], [/\/park\//, 4.5], [/\/ready\/map-|\/parked\//, 5.9], [/\/suits\//, 5.8]];      // (the things' shapes first, then the park, then the things' pictures: that's the order the house wants them in, things.js. And the park's trees before anybody: they used to come up in the windows five seconds after you were in)
// (somebody's model, pictures and ready-made skin one after another, so they can be on their way in while the next one's are coming down: the skins used to come after
//  everybody's models, and on a slow line they all stood waiting till the end. The first two ahead of Teddy and the odds and ends, the rest after)
// (UNTIL YOU'RE IN, NOTHING THAT CAN WAIT COMES DOWN AT ALL. They used to start in any quiet moment while you were choosing: on a first visit, or the first after an
//  update, two of them at 26 MB each were still coming when the last card was pressed, and the house stood in the hallway waiting behind 90 MB nobody needs to walk in.
//  What's kept on the device already doesn't touch the wifi, so that's still read in those moments, and it's sharp as you walk in)
let inside = false; const KEPT = (async () => { try { return new Set((await (await caches.open('xm-assets-1')).keys()).map(r => r.url)); } catch (e) { return new Set(); } })();
const kept = async (u) => { try { const a = new URL(u, location.href), h = a.searchParams.get('v'); if (!h) return false; return (await KEPT).has(new URL(a.pathname + '?h=' + h, a).href); } catch (e) { return false; } };
let ORDER = [], soon = false; const PERSON = /\/(?:family|ready)\/(?:astc\/)?([a-z]+)\.(?!hi)/;
// (the park's far squares, 5 MB: none of them's wanted till you're fifty metres from Nan's, and they were sharing the line with the last of what the door was waiting for. So they're not asked for till you're in, and then they're
//  first of all, whatever else is wanted: here long before anybody could have walked, driven or flown that far. If somebody does get there before that, farPark(). Kept on the device already: read in any quiet moment, as ever)
const FAR = /\/park\/rest\.sqs/; let farNow = false;
const place = (u) => { if (FAR.test(u)) return farNow || (inside && !held) ? 1 : LATE; const p = PERSON.exec(u), i = p ? ORDER.indexOf(p[1]) : -1; if (i >= 0) return (i < 2 ? 3 : 5) + i / 10; for (const [re, r] of RANKS) if (re.test(u)) return r; return 5; };
let MAYBE = null, AWAY = new Set(); const file = (u) => String(u).replace(/^.*\/assets\//, '').split('?')[0], filesOf = (L) => new Set(L.map(file)), BY = [], rankOf = (u) => { const r = place(u); return MAYBE && r < 7 && MAYBE.has(file(u)) ? (r <= 2 ? r + 0.6 : 6 + r / 10) : r; };      // (BY: put by)
const LATE = 8, AT_ONCE = 6, FEW = 4, HUSH = 300;      // (HUSH: how long it's been quiet, in thousandths of a second, before anything that can wait is started: a house asks for one thing after another)
const wait = []; let near = 0, far = 0, since = 0, tm = 0, held = 0, n = 0;
// (what comes down at once shares the wifi out between it, so a big file the house was stood waiting for took as long as the five nobody was waiting for that it was
//  sharing with. So: beside something still coming that matters more there's only ever one other (so the line's never idle); the family and the rest a few at a time, so there's room when
//  something's wanted in a hurry; and, going straight in, nothing but what the house is begun with till it's said what it wants)
const on = new Set(); let open = !/[?&]go=/.test(globalThis.location ? location.search : ''); if (!open) setTimeout(() => { open = true; next(); }, 3000);
const can = (w) => { if (w.rank >= LATE || on.size >= (w.rank < 3 ? AT_ONCE : FEW) || (!open && w.rank >= 2)) return false; let more = 0; for (const o of on) if (o.rank < w.rank) more++; return !more || on.size < 2; };
const sorted = () => { for (const w of wait) if (w.u) w.rank = rankOf(w.u); wait.sort((a, b) => a.rank - b.rank || a.n - b.n); next(); };
export function order(ids) { ORDER = ids; open = true; sorted(); }
export function farPark() { if (farNow) return; farNow = true; sorted(); }
export function guess(urls) { MAYBE = urls && filesOf(urls); sorted(); }
export function instead(yes, no) { const Y = filesOf(yes); AWAY = new Set([...filesOf(no)].filter(f => !Y.has(f))); const his = (w) => w.stop && (w.rank < LATE || FAR.test(w.u)) && AWAY.has(file(w.u)), move = (from, to, fn) => { for (const w of from.filter(fn)) { from.splice(from.indexOf(w), 1); to.push(w); } };
  move(BY, wait, w => !his(w)); move(wait, BY, his); for (const w of on) if (his(w)) { w.put = true; w.stop(); } sorted(); }
const next = () => {
  while (wait.length && can(wait[0])) { const w = wait.shift(); near++; on.add(w); w.go().finally(() => { near--; on.delete(w); since = performance.now(); next(); }); }
  if (!wait.length || near || far || tm || wait[0].rank < LATE) return; const k = inside ? 0 : wait.findIndex(w => w.here); if (k < 0) return;
  const t = performance.now(), left = Math.max(since + HUSH, held) - t; if (left > 0) { tm = setTimeout(() => { tm = 0; next(); }, left); return; }
  if (tooMany && t - lastFar < 15000 && tooMany()) { tm = setTimeout(() => { tm = 0; next(); }, 80); return; }
  const w = wait.splice(k, 1)[0]; far++; lastFar = t; w.go().finally(() => { far--; lastFar = performance.now(); next(); }); };
let tooMany = null, lastFar = 0; export const holdOff = (fn) => { tooMany = fn; };
export function job(fn, rank = 5, u = '', stop = null) { return new Promise((done, no) => { const w = { rank, u, n: n++, stop, go: () => Promise.resolve().then(fn).then(done, (e) => { if (!w.put) return no(e); w.put = false; (AWAY.has(file(u)) ? BY : wait).push(w); sorted(); }) }; let i = wait.length; while (i && (wait[i - 1].rank > rank)) i--; wait.splice(i, 0, w); if (rank >= LATE && u && !inside) kept(u).then(ok => { if (ok) { w.here = true; next(); } }); if (!soon) { soon = true; queueMicrotask(() => { soon = false; next(); }); } }); }      // (once everything asked for in the same breath has been: the first of them isn't always the one that matters)
const web = globalThis.fetch.bind(globalThis);
// (a headset: one that's gone quiet for seven seconds, before it answers or half way through, is given up on, and whoever wanted it asks again. It used to be waited for for ever, with you stood in
// the hallway. The seconds are counted one by one, so a moment when the page itself was busy isn't held against it. came(): how much has come down so far, in pieces: is anything still moving?)
const WATCH = /OculusBrowser|Quest/i.test((globalThis.navigator || {}).userAgent || '') && typeof TransformStream !== 'undefined'; let pieces = 0; export const came = () => pieces;
export const now = async (url, how) => {
  if (!WATCH) { const r = await web(url, how); if (!r.ok) return r; const b = await r.blob(), q = new Response(b, { status: r.status, headers: r.headers }); q.blob = async () => b; return q; }      // (asked for its file, it's this one: some browsers read it all through again and make another)
  const c = new AbortController(); if (how && how.signal) how.signal.addEventListener('abort', () => c.abort(), { once: true }); let quiet = 0, end; const more = () => { quiet = 0; pieces++; }, stop = new Promise((_, no) => { end = setInterval(() => { if (document.hidden || ++quiet < 7) return; console.warn('gave up on ' + String(url).split('/').pop()); no(new Error('gone quiet: ' + url)); c.abort(); }, 1000); });
  const all = (async () => { const r = await web(url, { ...how, signal: c.signal }); more(); if (!r.ok || !r.body) return r;
    const b = await new Response(r.body.pipeThrough(new TransformStream({ transform(x, o) { more(); o.enqueue(x); } })), { headers: r.headers }).blob(); return new Response(b, { status: r.status, headers: r.headers }); })();
  all.catch(() => {}); try { return await Promise.race([all, stop]); } finally { clearInterval(end); } };
export const fetch = (url, how) => { let c = null; return job(() => { c = new AbortController(); return now(url, { signal: c.signal, ...how }); }, rankOf(String(url)), String(url), () => c && c.abort()); };
export function hurry(on) { held = on ? performance.now() + 30000 : 0; if (on) farNow = false; else inside = true; if (tm) { clearTimeout(tm); tm = 0; } sorted(); }      // (never for longer than half a minute, whatever goes wrong)

// ---- kept on the device (sw.js), a lot at a time, each answered when it's done
const sw = () => { try { return navigator.serviceWorker && navigator.serviceWorker.controller; } catch (e) { return null; } };
const keep = (urls) => new Promise(r => { const c = sw(); if (!c || !urls.length) return r(); const ch = new MessageChannel(); ch.port1.onmessage = () => r(); setTimeout(r, 60000); c.postMessage({ keep: urls }, [ch.port2]); });
const told = new Set(), fresh = (L) => L.filter(u => !told.has(u) && told.add(u));
export const saving = () => { try { return !!(navigator.connection && navigator.connection.saveData); } catch (e) { return false; } };
export function keepAll() { return job(async () => { if (!sw()) return; const L = fresh(performance.getEntriesByType('resource').map(e => e.name).filter(u => /\/assets\/|\.js(\?|$)/.test(u) && !/version\.json|\/sw\.js|\/assets\/ready\//.test(u))); for (let i = 0; i < L.length; i += 24) await keep(L.slice(i, i + 24)); }, 8.5); }
try { if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', () => keepAll().catch(() => {})); performance.setResourceTimingBufferSize(1500); } catch (e) {}      // (the browser's own list of what's been fetched stops at 250)
let soonest = null;
export async function keepSoon(urls) { soonest = new Set(urls); if (saving() || !navigator.serviceWorker) return; for (let i = 0; i < 50 && !sw(); i++) await new Promise(r => setTimeout(r, 100)); if (!sw() || held) return;
  for (const u of urls) job(() => (held || !soonest.has(u) ? null : keep([new URL(u, location.href).href])), Math.max(6.5, rankOf(u))).catch(() => {}); }      // (another house picked since: not what's left of the last one's. LET'S GO: whatever's left is asked for by the house itself, in the order it wants it)
// (the headset, while you're still choosing: the OTHER house's, the moment nothing's wanted for the one it's got ready behind the cards. So whichever you pick, there's nothing left to come)
export async function keepNext(urls) { if (saving() || !navigator.serviceWorker) return; for (let i = 0; i < 80 && !sw(); i++) await new Promise(r => setTimeout(r, 100)); if (!sw() || inside) return; for (const u of urls) job(() => (inside || held ? null : keep([new URL(u, location.href).href])), 7.5).catch(() => {}); }
export function keepAhead(urls) { if (!sw() || saving()) return; for (const u of fresh(urls.map(u => new URL(u, location.href).href))) job(() => keep([u]), 10).catch(() => {}); }
