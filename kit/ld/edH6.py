exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
# ---- the rule
p='js/xmas/steady.js'; s=load(p)
def cut(a,new):
    global s
    i=s.index(a); j=s.index("\n",i); s=s[:i]+new+s[j:]
cut("  get still() {","""  // (one at a time: whoever's told yes says so with took(). Moving about the whole time: one every so often, or it'd never be done. Often once you've picked your last card, and oftener the longer that is)
  get still() { if (!this.moving) return true; const t = performance.now(), w = this.waited(t); return t - Math.max(this.held || t, this.tookAt) > (this.choosing ? HOLD : w < 3000 ? 500 : 120); }
  took() { this.tookAt = performance.now(); }""")
cut("  get none() {","""  get none() { if (!this.moving) return false; const t = performance.now(), m = this.held ? t - this.held : 0; if (this.choosing) return !(m > PATIENT && this.since > 40); const w = this.waited(t); return w < 3000 && (m < WAITING || this.n.pictures % 2 > 0); }""")
cut("  ms(own, hz) {","""  // (sums fit in what's left of a picture once the hallway's drawn, whatever your head's doing: only the picture after one that was late gets less. Still choosing and moving about: half)
  ms(own, hz) { const m = Math.min(8, Math.max(2.5, 1000 / Math.min(hz, 1000 / Math.max(1, this.usual)) - own - 4)); return performance.now() - this.lateAt < 100 || (this.moving && this.choosing) ? Math.max(2, m / 2) : m; }""")
assert s.count("this.pickedAt = 0; this.usual = 0;")==1; s=s.replace("this.pickedAt = 0; this.usual = 0;","this.pickedAt = 0; this.tookAt = 0; this.usual = 0;")
s=s.replace("PATIENT = 6000, WAITING = 500;","PATIENT = 6000, WAITING = 300;")
i=s.index("    // (moving: sums still get"); j=s.index("    if (this.moving) { if (!this.held)"); s=s[:i]+s[j:]
save(p,s)
# ---- pace: still
reps('js/pace.js',[
("  do await turn(); while (!calmNow()); }","  do await turn(); while (!calmNow()); t0 = performance.now(); }") if "  do await turn(); while (!calmNow()); }" in load('js/pace.js') else ("do await turn(); while (!calmNow()); }","do await turn(); while (!calmNow()); }"),
])
# ---- main
reps('js/xmas/main.js',[
("import * as THREE from 'three';\nimport { Bar } from './bar.js';","import '../cheapcopy.js';      // (and this: every shape copied after it is copied the quick way)\nimport * as THREE from 'three';\nimport { Bar } from './bar.js';"),
("whenStill(() => !waiting() || !renderer.xr.isPresenting || APP.wait.steady.still);","whenStill(() => { if (!waiting() || !renderer.xr.isPresenting) return true; const s = APP.wait.steady, ok = s.still; if (ok) s.took(); return ok; });"),
("if (SEL.mode === 'hangry') { await shapesAhead(step); }","if (SEL.mode === 'hangry') { await shapesAhead(still); }"),
("const had = new Set(scene.children); await shapesAhead(step); mode = new Hangry(game);","const had = new Set(scene.children); await shapesAhead(still); mode = new Hangry(game);"),
("await step(); let life = null;","await still(); let life = null;"),
("await step(); let loose = null;","await still(); let loose = null;"),
("await step(); if (loose && room.doors && room.doors.length)","await still(); if (loose && room.doors && room.doors.length)"),
("await step(); let driving = null;","await still(); let driving = null;"),
("  for (;;) { if (W.dead || !on()) return; let more = false;\n","  for (;;) { if (W.dead || !on()) return; let more = false; if (details) { details.D.calm = waiting(); if (details.D.calm && details.big) { await still(); if (W.dead || !on()) return; } }      // (one of the long ones: when you're stood still, and on its own)\n"),
])
# ---- details: the long ones on their own
reps('js/xmas/details.js',[
("J.big = 1 + BIG.indexOf(id) || 99; jobs.push(J); };","J.big = 1 + BIG.indexOf(id) || 99; J.long = LONG.has(id); jobs.push(J); };"),
("      most = Math.max(most, jobs.length); if (!cur) { const j = jobs.shift();","      most = Math.max(most, jobs.length); if (!cur) { if (D.calm && any && jobs[0] && jobs[0].long) return true; any = true; const j = jobs.shift();"),
("  const work2 = (end) => {\n","  const work2 = (end) => { let any = false;\n"),
("    workMs: () => D.workMs, build:","    get big() { return !cur && !!jobs[0] && !!jobs[0].long; },      // (is what's next one of the long ones? D.calm: then it's left for a slice of its own)\n    workMs: () => D.workMs, build:"),
])
