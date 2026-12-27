import re,sys
def sub(f, a, b, n=1):
    t = open(f, encoding='utf8').read(); assert t.count(a) == n, (f, a[:60], t.count(a)); open(f, 'w', encoding='utf8').write(t.replace(a, b))
M='js/xmas/main.js'
sub(M, "  const faces = famtex.sharpenAll(renderer, ORDER.map(id => FAMILY[id].model), pause, fetchModel, nearest); const shapes =",
"""  // (their files, 54 MB of them, were held for as long as the page was there, long after the chip had them. So each is let go of once it has; and on a phone, where they all came in as fast as they could and
  //  then stood waiting for one another, the next isn't fetched till the last one's been begun: one being sent, one waiting)
  if (PHONE) line.holdOff(() => !W.dead && ORDER.some(id => { const S = famtex.setOf(FAMILY[id].model); return S && S.hiIn && !S.full; }));
  const faces = Promise.all(ORDER.map(id => famtex.sharpenAll(renderer, [FAMILY[id].model], pause, fetchModel, nearest).then(() => { filesGone(FAMILY[id].model); }))); const shapes =""")
sub(M, "const bringing = (async () => {\n  await pause();",
"""// somebody's picture files, once they're on the chip: let go of. famtex.js keeps them with whose they are, and would for good (its own way of forgetting somebody is for when they've gone: their pictures go too, so they're held back
// from it here). Nobody asks for them again: if the chip's taken away and given back, everybody's forgotten and read afresh, from what the device keeps
async function filesGone(url) {
  for (let n = 0; n < 60 && !W.dead; n++) { const S = famtex.setOf(url); if (!S) return; if (S.full) S.hi = null; if (S.full === 'no') { S.hiIn = null; return; }
    if (S.full && !S.lo) { const { map, nrm } = S; S.map = S.nrm = null; famtex.forgetOne(url); S.map = map; S.nrm = nrm; S.got = null; return; } await sleep(1000); }      // (S.lo: it's still being sent, by whoever brought them in)
}
const bringing = (async () => {
  await pause();""")
L='js/line.js'
sub(L, "return new Response(await r.blob(), { status: r.status, headers: r.headers }); }",
 "const b = await r.blob(), q = new Response(b, { status: r.status, headers: r.headers }); q.blob = async () => b; return q; }      // (asked for its file, it's this one: some browsers read it all through again and make another)")
sub(L, "  const w = wait.splice(k, 1)[0]; far++; w.go().finally(() => { far--; next(); }); };",
"""  if (tooMany && t - lastFar < 15000 && tooMany()) { tm = setTimeout(() => { tm = 0; next(); }, 80); return; }
  const w = wait.splice(k, 1)[0]; far++; lastFar = t; w.go().finally(() => { far--; lastFar = performance.now(); next(); }); };
let tooMany = null, lastFar = 0; export const holdOff = (fn) => { tooMany = fn; };""")
sub(L, "//   keepAll()         what this page",
"""//   holdOff(fn)       nothing that can wait is started while fn() says so: what's come already is still waiting to go to the chip, and a phone hasn't the room to hold a pile of it (never for longer than fifteen seconds after the last)
//   keepAll()         what this page""")
T='js/xmas/teddybody.js'
sub(T, "KIT = { ...shape(F), mat: coat(map, nrm), map, nrm, lo }; return KIT;", "KIT = { ...shape(F), mat: coat(map, nrm), map, nrm, lo }; if (fetched) fetched = []; return KIT;")
sub(T, "try { const F = await open(await hiP, true); if (K !== KIT) return; for", "try { const F = await open(await hiP, true); if (K !== KIT) return; hiP = true; for")
sub(T, "// (the graphics chip was taken away and given back: he's fetched again by the next house)",
 "// (the graphics chip was taken away and given back: he's fetched again by the next house. That's the only time his files are wanted twice, so they're let go of as soon as they're opened: fetched, and hiP, only say it's been done)")
N='js/xmas/npc.js'
sub(N, "famtex.settle(url, g.renderer, pace).catch(() => {}); return c;", "famtex.settle(url, g.renderer, pace).catch(() => {}).then(() => { const S = famtex.setOf(url); if (S && S.full) S.hi = null; }); return c;      // (S.hi: the file it came in, not wanted once it's sent)")
F='js/xmas/dream/folk.js'
sub(F, "if (gone()) return; await famtex.settle(url(P), g.renderer, pace); } },", "if (gone()) return; await famtex.settle(url(P), g.renderer, pace); if (S.full) S.hi = null; } },      // (the file it came in: not wanted once it's sent)")
