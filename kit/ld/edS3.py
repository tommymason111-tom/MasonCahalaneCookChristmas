exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
reps('js/xmas/main.js',[
("async function make(id) {\n  const s0 = room.start;","async function make(id, again = false) {\n  const s0 = room.start; let gone = false;"),
("  for (const t = performance.now(); !c.rag.mesh && !W.enough && performance.now() - t < 40000;) {","  fetchModel(FAMILY[id].model).catch(() => { gone = true; });      // (it couldn't be fetched? Then it's asked for once more, and if that's no good everybody else comes in without them. They all used to stand waiting forty seconds for the one)\n  for (const t = performance.now(); !c.rag.mesh && performance.now() - t < 40000;) { if (gone && AHEAD) { c.dispose(); if (again) throw new Error('no model: ' + id); return make(id, true); }"),
])
