exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
def line(start,new):
    global s
    i=s.index(start); j=s.index("\n",i); s=s[:i]+new+s[j:]
s=load('js/xmas/steady.js')
line("  get mb() {","  get mb() { if (this.choosing) return this.moving ? clamp(this.mbs / 4, 0.5, 1) : clamp(this.mbs, 2, MOST); return this.moving ? clamp(this.mbs / 2, 2, 3) : clamp(this.mbs, 4, MOST); }")
line("  // (sums fit in","  // (sums fit in what's left of a picture once the hallway's drawn, whatever your head's doing. Less just after one that was late, if you're moving and there are still cards to pick)")
line("  ms(own, hz) {","  ms(own, hz) { const m = clamp(1000 / Math.min(hz, 1000 / Math.max(1, this.usual)) - own - 3, 2.5, 9); return this.choosing && this.moving && performance.now() - this.lateAt < 50 ? Math.max(2, m / 2) : m; }")
save('js/xmas/steady.js',s)
s=load('js/chipload.js')
one("  on('linkProgram', (a) => { sh++; since = 0; if (cap) out.push({ p: a[0], n: 0 }); if (begun) begun(); });","  { const real = gl.linkProgram; gl.linkProgram = function (p) { n++; real.call(gl, p); if (!p.xmAs) chipBegun(p); }; }      // (one that was made ahead costs nothing: shaderahead.js)")
save('js/chipload.js',s)
s=load('js/xmas/main.js')
one("much = piece(1.2e6), few = much < 1.2e6; let n = 0;","much = piece(1.2e6), few = waiting() && renderer.xr.isPresenting; let n = 0;")
save('js/xmas/main.js',s)
