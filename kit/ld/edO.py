exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/xmas/vrwait.js'); i=s.index("  // (once the last card's been pressed there's only the bulbs coming on"); j=s.index("\n",s.index("  spare(hz = 72)"))
s=s[:i]+"  spare(hz = 72) { return THREE.MathUtils.clamp(1000 / hz - this.own - 3, 2.5, 9); }"+s[j:]; save('js/xmas/vrwait.js',s)
s=load('js/xmas/main.js'); i=s.index("// (a headset, building a house: something it needs from the internet.")
s=s[:i]+"""// (so many ms, or till that house isn't wanted any more: whichever comes first)
const orOver = (W, ms) => new Promise(r => { const t0 = performance.now(), end = setInterval(() => { if (!W.dead && performance.now() - t0 < ms) return; clearInterval(end); r(); }, 50); });
"""+s[i:]; save('js/xmas/main.js',s)
reps('js/xmas/main.js',[
("COMING = { sh: 4, mb: 10 }","COMING = { sh: 2, mb: 6 }"),
("await Promise.race([renderer.compileAsync(scene, camera), new Promise(r => setTimeout(r, 12000))]);","await Promise.race([renderer.compileAsync(scene, camera), orOver(W, 12000)]);"),
("if (lit.near()) await Promise.race([LIGHTIN, sleep(2500)]);","if (lit.near()) await Promise.race([LIGHTIN, orOver(W, 2500)]);"),
("  await built; stage.remove(c.rag.group);","  await Promise.race([built, orOver(W, 20000)]); stage.remove(c.rag.group);"),
("await Promise.race([Promise.all(sharps), sleep(W.early ? 4000 : 600)]);","await Promise.race([Promise.all(sharps), orOver(W, W.early ? 4000 : 600)]);"),
# the door's own time limit, for the last wait before it too
("async function letIn(w) {\n  let t = 0, k = 0, at = 0, end, r = null, what = 'people'; const all = (async () => { try { await w.peopleIn; }","async function letIn(w, only = false) {      // (only: just the people)\n  let t = 0, k = 0, at = 0, end, r = null, what = 'people'; const all = (async () => { try { await w.peopleIn; }"),
("console.warn('people', e); } what = 'getting ready';","console.warn('people', e); } if (only) return true; what = 'getting ready';"),
("await world.peopleIn; await world.settle(want());","await letIn(world, true); await world.settle(want());"),
# the title page: nothing to keep moving but a flat page
("bit = () => (waiting() ? SLICE() : 14);","bit = () => (waiting() ? SLICE() : APP.hallUp ? 45 : 14);"),
("(with the hallway up round somebody, less at a time)","(with the hallway up round somebody, less at a time. On the title page, once the hallway's ready for you, nearly all the time there is: it's a flat page, and what's done here isn't left to do in there)"),
])
