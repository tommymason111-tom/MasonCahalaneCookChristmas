exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
s=load('js/xmas/steady.js')
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
def line(start,new):
    global s
    i=s.index(start); j=s.index("\n",i); s=s[:i]+new+s[j:]
one("const LEAST = 0.25, MOST = 6, HOLD = 3000, PATIENT = 6000, WAITING = 300;","const LEAST = 0.25, MOST = 6, clamp = (v, a, b) => Math.min(b, Math.max(a, v));")
line("//   none ","//   none          nothing at all for the chip in this one: there are cards still to pick, you're moving, and one's just been late. (It was nothing for as long as you were moving. Then all of it was left till after\n//                 the last card, for anybody who never stood still, and they waited half a minute for the door. A quarter of a megabyte in each picture is a fraction of a thousandth of a second: it's the big pieces that show)")
i=s.index("//                 the last of them you're waiting"); j=s.index("//   choosing      are there"); s=s[:i]+s[j:]
one("this.mbs = 1.5;","this.mbs = 2;")
line("  get still() {","  get still() { if (!this.moving) return true; const t = performance.now(), [first, then] = this.choosing ? [1500, 300] : [250, 60]; return this.held > 0 && t - this.held > first && t - this.tookAt > then; }")
line("  get none() {","  get none() { return this.choosing && this.moving && performance.now() - this.lateAt < 60; }")
line("  get mb() {","  get mb() { if (this.choosing) return this.moving ? clamp(this.mbs / 4, LEAST, 0.5) : clamp(this.mbs, 1, MOST); const more = this.waited() > 3000 ? 2 : 1; return this.moving ? clamp(this.mbs / 2, more, 3) : clamp(this.mbs, 2 * more, MOST); }")
line("  get apart() {","  get apart() { const dear = this.dear > 0.5; return this.choosing ? (dear ? 6 : this.moving ? 3 : 1) : dear && this.waited() < 6000 ? 2 : 1; }")
line("  // (and how many may be being made at once","  // (and how many may be being made at once: the browser's other half has more than one pair of hands. One, while you're picking cards and moving about; more once you're waiting for the door)")
line("  get out() {","  get out() { return !this.choosing ? 3 : this.moving ? 1 : 2; }")
line("  // (sums fit in","  // (sums fit in what's left of a picture once the hallway's drawn. Moving about: a little less, and less again just after one that was late)")
line("  ms(own, hz) {","  ms(own, hz) { const m = clamp(1000 / Math.min(hz, 1000 / Math.max(1, this.usual)) - own - (this.moving ? 4.5 : 3), 2.5, 9); return this.moving && performance.now() - this.lateAt < 100 ? Math.max(2, m / 2) : m; }")
line("  // (one at a time: whoever's told yes","  // (one at a time: whoever's told yes says so with took(). Moving about the whole time: one every so often, or it'd never be done. Often, once you've picked your last card)")
save('js/xmas/steady.js',s)
