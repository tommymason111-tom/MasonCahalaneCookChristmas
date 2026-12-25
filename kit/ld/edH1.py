exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
import re
p='js/xmas/steady.js'; s=load(p)
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
one(s[s.index("//   none  "):s.index("//   apart  ")],"""//   none          nothing at all for the chip in this one: you're moving. While there are cards still to pick (choosing) there's no hurry, so that goes on for six seconds together. Once you've picked
//                 the last of them you're waiting for the door, and somebody who looks about the whole time would wait for ever: so after half a second of it, a little every few pictures
//   choosing      are there cards still to pick? (vrwait.js says)
""")
one("const LEAST = 0.25, MOST = 1.25, HOLD = 3000;","const LEAST = 0.25, MOST = 4, HOLD = 3000, PATIENT = 6000, WAITING = 500;")
one("this.held = 0; this.free = 0;","this.held = 0; this.free = 0; this.choosing = true;")
one("else { if (++this.fine % 8 === 0) this.mbs = Math.min(MOST, this.mbs + 0.05);","else { if (++this.fine % 6 === 0) this.mbs = Math.min(MOST, this.mbs * 1.25);")
i=s.index("  get none() {"); j=s.index("\n",i)
s=s[:i]+"""  get none() { if (!this.moving) return false; const t = this.held ? performance.now() - this.held : 0; return this.choosing ? !(t > PATIENT && this.since > 40) : t < WAITING || this.n.pictures % 3 > 0; }"""+s[j:]
one("return this.moving ? LEAST / 4 : this.mbs; }","return !this.moving ? this.mbs : this.choosing ? LEAST / 4 : Math.max(LEAST, Math.min(1.5, this.mbs / 2)); }")
i=s.index("  get apart() {"); j=s.index("\n",i)
s=s[:i]+"  get apart() { return this.dear > 0.5 ? 9 : this.moving ? 6 : 3; }"+s[j:]
save(p,s)
reps('js/xmas/vrwait.js',[
("  spare(hz = 72) { return this.steady.ms(this.own, hz); }","  spare(hz = 72) { this.steady.choosing = !!this.choosing; return this.steady.ms(this.own, hz); }"),
])
