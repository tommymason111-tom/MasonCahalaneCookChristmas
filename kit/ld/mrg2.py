import re
exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
for p in ['js/xmas/main.js','js/xmas/vrwait.js']:
    s=load(p); s=re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",lambda m:m.group(1),s,flags=re.S); save(p,s)
reps('js/xmas/main.js',[
("await rest(); if (W.dead) return; t0 = performance.now(); } } } catch (e) { console.warn('warm: batches', e); }","await rest(); if (W.dead || W.enough) return; t0 = performance.now(); } } } catch (e) { console.warn('warm: batches', e); }"),
("  while (!W.dead && face()) await calmly();","  for (let i = 0; i < 240 && !W.dead && !W.enough && face(); i++) await calmly();"),
("R.todo.length && !W.dead;) {","R.todo.length && !W.dead && !W.enough;) {"),
("sleep(W.early ? 4000 : 600)]);","orOver(W, W.early ? 4000 : 600)]);"),
("Object.assign(HALLWAY, { mb: APP.wait.steady.mb, apart: APP.wait.steady.apart })","Object.assign(HALLWAY, { mb: APP.wait.steady.mb, apart: APP.wait.steady.apart, no: APP.wait.steady.none })"),
])
# nothing for the chip while you're moving
reps('js/xmas/steady.js',[
("//   apart         how many pictures","//   none          nothing at all for the chip in this one: you're moving (after six seconds of that together, a very little now and then, or it'd never be done)\n//   apart         how many pictures"),
("  get mb() { return this.moving ? LEAST : this.mbs; }","  get none() { return this.moving && !(this.held && performance.now() - this.held > 6000 && this.since > 40); }\n  get mb() { return this.moving ? LEAST / 4 : this.mbs; }"),
])
reps('js/chipload.js',[
("return !c || !c.apart || (!out.length && since >= c.apart); }","return !c || !c.apart || (!c.no && !out.length && since >= c.apart); }"),
])
