exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/xmas/steady.js')
i=s.index("    // (never put off for good:"); j=s.index("  }\n",i)
s=s[:i]+"""    // (moving: sums still get their two thousandths of a second, or somebody who won't keep still would be in here for ever. What's known to take longer in one go waits till you're still, and so does
    // everything for the chip: still(), none)
    if (this.moving) { if (!this.held) this.held = t; this.free = 0; this.n.held++; } else if (++this.free > 30) this.held = 0; return false;
"""+s[j:]
s=s.replace("//   rest(t)       true: leave this picture alone altogether","//   rest(t)       true: leave this picture alone altogether\n//   still         you're stood still enough for a job that can't be cut up (after three seconds of moving about it has to be done anyway)")
s=s.replace("  get none() {","  get still() { return !this.moving || (this.held > 0 && performance.now() - this.held > HOLD); }\n  get none() {")
s=s.replace("MOST = 1.25, HOLD = 4000;","MOST = 1.25, HOLD = 3000;").replace("this.held = 0; this.free = 0; this.go = 0;","this.held = 0; this.free = 0;")
save('js/xmas/steady.js',s)
reps('js/pace.js',[
("//   callOff(true)  ","//   await still()     before a job that's long and can't be cut up: when whoever's in the headset's hallway isn't turning their head (steady.js), and at the start of a picture's slice. Any other time, straight on\n//   whenStill(fn)     fn() says if they are\n//   callOff(true)  "),
("export async function step() {","let calmNow = null; export const whenStill = (fn) => { calmNow = fn; };\nexport async function still() { if (!next || !calmNow) return step(); do await turn(); while (!calmNow()); }\nexport async function step() {"),
])
reps('js/xmas/main.js',[
("import { step, another, setPace,","import { step, still, whenStill, another, setPace,"),
("calmly = () => (waiting() && renderer.xr.isPresenting ? calm() : nextFrame());","calmly = async () => { if (!waiting() || !renderer.xr.isPresenting) return nextFrame(); do await calm(); while (waiting() && renderer.xr.isPresenting && !APP.wait.steady.still); }; whenStill(() => !waiting() || !renderer.xr.isPresenting || APP.wait.steady.still);"),
])
