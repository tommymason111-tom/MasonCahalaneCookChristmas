p='js/xmas/steady.js'; s=open(p).read()
def one(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
one("//   shader()      one's been begun\n","""//   shader()      one's been begun
//   usual         how long a picture takes here with nothing at all going on behind it. Late means later than that: a headset that's a bit behind whatever we do isn't helped by holding back, and whoever's in it would wait for ever
//   waited(t)     how long it is since the last card (or 0). The longer that is, the more each picture's given: a door that opens beats a perfect hallway
""")
one("this.choosing = true; this.since = 99;","this.choosing = true; this.pickedAt = 0; this.usual = 0; this.idle = true; this.since = 99;")
one("  picture(t, gap, hz, head, hands = []) {\n","  picture(t, gap, hz, head, hands = [], idle = false) {\n")
one("this.late = t > this.quiet && gap > 1400 / hz;","""
    // (idle: nothing was handed to the chip and next to nothing worked out since the last one)
    if (idle && gap < 80) this.usual = this.usual ? this.usual + (gap - this.usual) * 0.08 : gap; this.late = t > this.quiet && gap > 1.4 * Math.max(1000 / hz, this.usual);
    if (this.choosing) this.pickedAt = 0; else if (!this.pickedAt) this.pickedAt = t;""")
i=s.index("  get none() {"); j=s.index("\n",i)
s=s[:i]+"""  waited(t = performance.now()) { return this.pickedAt ? t - this.pickedAt : 0; }
  get none() { if (!this.moving) return false; const t = performance.now(), m = this.held ? t - this.held : 0; if (this.choosing) return !(m > PATIENT && this.since > 40); const w = this.waited(t); return m < WAITING ? w < 3000 : this.n.pictures % (w < 3000 ? 3 : w < 6000 ? 2 : 1) > 0; }"""+s[j:]
i=s.index("  get mb() {"); j=s.index("\n",i)
s=s[:i]+"  get mb() { if (this.choosing) return this.moving ? LEAST / 4 : this.mbs; const w = this.waited(), least = LEAST * (w < 3000 ? 1 : w < 6000 ? 2 : 4); return Math.max(least, this.moving ? Math.min(1.5, this.mbs / 2) : this.mbs); }"+s[j:]
one("return this.dear > 0.5 ? 9 : this.moving ? 6 : 3; }","const w = this.waited(); return w > 6000 ? 1 : w > 3000 ? 3 : this.dear > 0.5 ? 9 : this.moving ? 6 : 3; }")
open(p,'w').write(s)
p='js/xmas/vrwait.js'; s=open(p).read()
i=s.index("if (xr) { const c = this.r.xr.getCamera()"); print(s[i-100:i+700])
