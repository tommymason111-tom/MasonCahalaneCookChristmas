R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('xmas/poolview.js',[
("#pool-top{position:absolute;left:calc(max(14px,env(safe-area-inset-left)) + 112px);top:max(14px,calc(env(safe-area-inset-top) + 8px))}@media (orientation:landscape){#pool-top{left:max(14px,env(safe-area-inset-left));top:max(70px,calc(env(safe-area-inset-top) + 64px))}",
 "#pool-top{position:absolute;left:max(14px,env(safe-area-inset-left));bottom:max(32px,calc(env(safe-area-inset-bottom) + 24px))}@media (orientation:landscape){#pool-top{bottom:auto;top:max(70px,calc(env(safe-area-inset-top) + 64px))}"),
("transition:opacity .4s}#pool-say.off{opacity:0}`;","transition:opacity .4s}#pool-say.off{opacity:0}@media (orientation:portrait){#pool-say{bottom:max(100px,calc(env(safe-area-inset-bottom) + 92px))}}`;"),
("L = tall ? 8 : 132, R = W - 86, A = tall ? 70 : 10, B = Q - 12,","L = tall ? 8 : 132, R = W - 86, A = tall ? 104 : T.game ? 92 : 10, B = Q - (tall ? 88 : 12),"),
("_a.set(-S.nx * (1.25 + 0.5 / wf * 0.4), BED + 0.86, -S.nz * (1.25 + 0.5 / wf * 0.4));","const far = 1.25 + 0.5 / wf * 0.4; if (w > 0) this.side(tall); _a.set(this.wx * far, BED + 0.86, this.wz * far);"),
("  camera(dt) {\n","""  // where to watch from: behind the shot just played, or, if it's somebody else's go, whichever end or side they aren't stood at (and it stays there unless they come round to it)
  side(tall) {
    const T = this.T, S = this.S, at = !T.mayI('me') && T.who ? T.who() : null; if (!at) { if (S.nx !== this.sx || S.nz !== this.sz || !this.wx && !this.wz) { this.sx = this.wx = -S.nx; this.sz = this.wz = -S.nz; this.sx = S.nx; this.sz = S.nz; } return; }
    const l = Math.hypot(at[0], at[1]) || 1, near = (x, z) => (x * at[0] + z * at[1]) / l; if (near(this.wx, this.wz) < 0.2) return; let best = -9; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.sin(a), z = Math.cos(a), s = -near(x, z) + (tall ? 0.45 : 0.1) * Math.abs(z) + 0.25 * (x * this.wx + z * this.wz); if (s > best) { best = s; this.wx = x; this.wz = z; } } }
  camera(dt) {
"""),
("this.was = null; this.sayT = 0;","this.sayT = 0; this.wx = this.wz = this.sx = this.sz = 0;"),
])
s=open(R+'xmas/poolview.js').read()
s=s.replace("{ this.sx = this.wx = -S.nx; this.sz = this.wz = -S.nz; this.sx = S.nx; this.sz = S.nz; }","{ this.wx = -S.nx; this.wz = -S.nz; this.sx = S.nx; this.sz = S.nz; }").replace("x = Math.sin(a), z = Math.cos(a), s = -near(x, z) + (tall ? 0.45 : 0.1) * Math.abs(z) + 0.25 * (x * this.wx + z * this.wz); if (s > best) { best = s; this.wx = x; this.wz = z; } }","x = Math.sin(a), z = Math.cos(a), s = -near(x, z) + (tall ? 0.45 : 0.1) * Math.abs(z) + 0.25 * (x * this.wx + z * this.wz); if (s > best) { best = s; bx = x; bz = z; } } this.wx = bx; this.wz = bz;").replace("let best = -9; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4","let best = -9, bx = 0, bz = 1; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4")
open(R+'xmas/poolview.js','w').write(s)
