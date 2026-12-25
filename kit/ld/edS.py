exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
# ---- a download that's stopped coming
reps('js/line.js',[
("export const now = async (url, how) => { const r = await web(url, how); if (!r.ok) return r; return new Response(await r.blob(), { status: r.status, headers: r.headers }); };",
"""// (a headset: one that's gone quiet for ten seconds, before it answers or half way through, is given up on, and whoever wanted it asks again. It used to be waited for for ever, with you stood in
// the hallway. heard(): how long since anything came down at all, in ms)
const WATCH = /OculusBrowser|Quest/i.test((globalThis.navigator || {}).userAgent || '') && typeof TransformStream !== 'undefined', QUIET = 10000; let got = 0; export const heard = () => performance.now() - got;
export const now = async (url, how) => {
  if (!WATCH) { const r = await web(url, how); if (!r.ok) return r; return new Response(await r.blob(), { status: r.status, headers: r.headers }); }
  const c = new AbortController(); let at = got = performance.now(), end; const stop = new Promise((_, no) => { end = setInterval(() => { if (performance.now() - at < QUIET || document.hidden) return; console.warn('gave up on', String(url).split('/').pop()); no(new Error('gone quiet: ' + url)); c.abort(); }, 1000); });
  const all = (async () => { const r = await web(url, { ...how, signal: c.signal }); at = got = performance.now(); if (!r.ok) return r; if (!r.body) return new Response(await r.blob(), { status: r.status, headers: r.headers });
    const b = await new Response(r.body.pipeThrough(new TransformStream({ transform(x, o) { at = got = performance.now(); o.enqueue(x); } })), { headers: r.headers }).blob(); return new Response(b, { status: r.status, headers: r.headers }); })();
  all.catch(() => {}); try { return await Promise.race([all, stop]); } finally { clearInterval(end); } };"""),
])
reps('sw.js',[
("if (coming.has(k.key)) await coming.get(k.key).catch(() => {});","if (coming.has(k.key)) await Promise.race([coming.get(k.key).catch(() => {}), new Promise(r => setTimeout(r, 8000))]);      // (not for ever: if that one's stuck, it's fetched)"),
])
p='js/xmas/main.js'
reps(p,[
# the wait for shaders
("const renderer = new THREE.WebGLRenderer({ antialias: quality.antialias(), powerPreference: 'high-performance' });",
"""const renderer = new THREE.WebGLRenderer({ antialias: quality.antialias(), powerPreference: 'high-performance' });
// NOTHING'S WAITED FOR FOR EVER. three.js's own wait for shaders never ends if one never says it's ready, or if what it's for is put away while it waits. This is the same wait, but it passes over
// whatever's gone, and after twelve seconds it carries on without the rest (a headset leaves out anything whose shader isn't ready yet: stereo.js)
renderer.compileAsync = (top, cam, into = null) => new Promise((done) => { const L = renderer.compile(top, cam, into), t0 = performance.now(), look = () => {
  for (const m of L) { let r = true; try { const q = renderer.properties.get(m).currentProgram; r = !q || !q.program || q.isReady(); } catch (e) { console.warn('shaders', e); } if (r) L.delete(m); }
  if (L.size && performance.now() - t0 < 12000) { setTimeout(look, 10); return; } if (L.size) console.warn(`gave up waiting for ${L.size} shaders`); done(top); }; if (renderer.extensions.get('KHR_parallel_shader_compile') !== null) look(); else setTimeout(look, 10); });
// (a headset, building a house: something it needs from the internet. Waited for as long as anything's still coming down; twelve seconds of nothing at all, or a minute altogether, or it's not wanted any more, and it's on without it)
const by = (what, W, p) => { if (!/OculusBrowser|Quest/i.test(navigator.userAgent)) return p; let end; const t0 = performance.now(), dull = (e) => { if (!W.dead) throw e; }; p = Promise.resolve(p).catch(dull);
  return Promise.race([p, new Promise(r => { end = setInterval(() => { const t = performance.now() - t0; if (W.dead) { r(); return; } if (document.hidden || !(t > 60000 || (t > 12000 && heard() > 12000))) return; console.warn('gave up waiting for ' + what); r(); }, 200); })]).finally(() => clearInterval(end)); };"""),
("await Promise.all([first && !W.again ? PICS : piccache.preload({ skip: [otherHouse(SEL.place)], again: true, tier: PHOTOS }), things.load(SEL.place), surfaces.load(SEL.place)]); dressFood();",
 "await by('what the house is made of', W, Promise.all([first && !W.again ? PICS : piccache.preload({ skip: [otherHouse(SEL.place)], again: true, tier: PHOTOS }), things.load(SEL.place), surfaces.load(SEL.place)])); await step(); dressFood();"),
("await things.pictures();","await by('the pictures of things', W, things.pictures());"),
# somebody whose model never came
("!c.rag.mesh && performance.now() - t < 40000;","!c.rag.mesh && !W.enough && performance.now() - t < 40000;"),
# in the last of it
("while (!w.done && !W.dead) { w.work(scene,","while (!w.done && !W.dead && !W.enough) { w.work(scene,"),
("await bringing; await getOn(() => true, SLICE); PM('left-done');","await bringing; await getOn(() => !W.enough, SLICE); PM('left-done');"),
("await rest(); if (W.dead) return; t0 = performance.now(); } } } catch (e) { console.warn('warm: batches', e); }","await rest(); if (W.dead || W.enough) return; t0 = performance.now(); } } } catch (e) { console.warn('warm: batches', e); }"),
("for (let k = 0; k < REHEARSE && !W.dead; k++) {","for (let k = 0; k < REHEARSE && !W.dead && !W.enough; k++) {"),
("while (!W.dead && face()) await nextFrame();","for (let i = 0; i < 240 && !W.dead && !W.enough && face(); i++) await nextFrame();"),
("R.todo.length && !W.dead;) {","R.todo.length && !W.dead && !W.enough;) {"),
("else { await world.peopleIn; await world.ready(); } lap('people');","else await letIn(world); lap('people');"),
("try { await nextFrame(); await w.peopleIn; await w.ready(); w.W.waited = true; } finally {","try { await nextFrame(); await letIn(w); w.W.waited = true; } finally {"),
("// in: straight into the house if everyone's there, or the hallway till they are\n",
"""// THE DOOR OPENS WHATEVER HAPPENS: everybody in and everything ready first, as ever, but nobody's left stood in the hallway by one thing that never comes. Once there's a house to go into it's twenty
// seconds at the most (not counting any with the headset off): then in you go, whoever's still on their way comes in after you, and what wasn't got ready is done as it's first seen
async function letIn(w) {
  let t = 0, end, r = null, what = 'people'; const all = (async () => { try { await w.peopleIn; } catch (e) { console.warn('people', e); } what = 'getting ready'; try { await (r = w.ready()); } catch (e) { console.warn('ready', e); } return true; })();
  const ok = await Promise.race([all, new Promise(go => { end = setInterval(() => { if (!APP.away && !document.hidden) t += 250; if (t >= 20000) go(false); }, 250); })]); clearInterval(end); if (ok) return;
  console.warn('the door: open without waiting any longer for ' + what); blackbox.step('late: ' + what); w.W.enough = true; if (r) await Promise.race([r.catch(() => {}), sleep(2000)]);
}
// in: straight into the house if everyone's there, or the hallway till they are
"""),
# the house could not be built, twice
("if (wrong && same(want(), pick) && ++failed > 1) throw wrong;      // (it went wrong by itself, twice: that's not a change of mind)",
"""if (wrong && same(want(), pick) && ++failed > 1) {      // (it went wrong by itself, twice: that's not a change of mind)
      // (it used to stop there, with somebody stood in the hallway for good. So the page is loaded again with the same picks, once, as it is if a change of house goes wrong; if that's no good either, the title page)
      console.error('built', wrong); blackbox.step('could not build'); if (AHEAD && went) { let n = 0; try { n = +sessionStorage.getItem('xm_rebuilt') || 0; sessionStorage.setItem('xm_rebuilt', n + 1); } catch (e) { n = 1; } location.href = n ? location.pathname : addressOf(pick); await new Promise(() => {}); } throw wrong; }"""),
])
