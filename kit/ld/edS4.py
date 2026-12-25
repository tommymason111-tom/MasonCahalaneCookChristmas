exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/line.js'); i=s.index("// (a headset: one that's gone quiet for ten seconds"); j=s.index("export const fetch = (url, how) =>")
s=s[:i]+"""// (a headset: one that's gone quiet for seven seconds, before it answers or half way through, is given up on, and whoever wanted it asks again. It used to be waited for for ever, with you stood in
// the hallway. The seconds are counted one by one, so a moment when the page itself was busy isn't held against it. came(): how much has come down so far, in pieces: is anything still moving?)
const WATCH = /OculusBrowser|Quest/i.test((globalThis.navigator || {}).userAgent || '') && typeof TransformStream !== 'undefined'; let pieces = 0; export const came = () => pieces;
export const now = async (url, how) => {
  if (!WATCH) { const r = await web(url, how); if (!r.ok) return r; return new Response(await r.blob(), { status: r.status, headers: r.headers }); }
  const c = new AbortController(); let quiet = 0, end; const more = () => { quiet = 0; pieces++; }, stop = new Promise((_, no) => { end = setInterval(() => { if (document.hidden || ++quiet < 7) return; console.warn('gave up on ' + String(url).split('/').pop()); no(new Error('gone quiet: ' + url)); c.abort(); }, 1000); });
  const all = (async () => { const r = await web(url, { ...how, signal: c.signal }); more(); if (!r.ok || !r.body) return r;
    const b = await new Response(r.body.pipeThrough(new TransformStream({ transform(x, o) { more(); o.enqueue(x); } })), { headers: r.headers }).blob(); return new Response(b, { status: r.status, headers: r.headers }); })();
  all.catch(() => {}); try { return await Promise.race([all, stop]); } finally { clearInterval(end); } };
"""+s[j:]
save('js/line.js',s)
s=load('js/xmas/main.js'); i=s.index("// (a headset, building a house: something it needs from the internet."); j=s.index("\n",s.index("const by = (what, W, p) =>")); j=s.index("\n",j+1)
s=s[:i]+"""// (a headset, building a house: something it needs from the internet. Waited for as long as anything's still coming down; eight seconds of nothing at all, or a minute altogether, or it's not wanted any more, and it's on without it)
const by = (what, W, p) => { if (!/OculusBrowser|Quest/i.test(navigator.userAgent)) return p; let end, t = 0, still = 0, was = line.came(); p = Promise.resolve(p).catch(e => { if (!W.dead) throw e; });
  return Promise.race([p, new Promise(r => { end = setInterval(() => { if (W.dead) { r(); return; } if (document.hidden) return; t += 200; still += 200; if (line.came() !== was) { was = line.came(); still = 0; } if (t < 60000 && still < 8000) return; console.warn('gave up waiting for ' + what); r(); }, 200); })]).finally(() => clearInterval(end)); };"""+s[j:]
save('js/xmas/main.js',s)
reps('sw.js',[("new Promise(r => setTimeout(r, 8000))","new Promise(r => setTimeout(r, 4000))")])
