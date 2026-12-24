R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('xmas/poolshot.js',[
("y = Math.atan2(dx, dz), L = T.sums.look(dx / l, dz / l, 2, null, this.look); let s = -l * 0.3 - (L.hit === i ? 0 : 3); for","y = Math.atan2(dx, dz); let s = -l * 0.3; for"),
("s = Math.max(s, (L.hit === i ? 0 : -3) + (hx * dx","s = Math.max(s, (hx * dx"),
("if (s > best) { best = s; yaw = y; } } this.aim(yaw); }","if (s > best && T.sums.look(dx / l, dz / l, 2, null, this.look).hit !== i) s -= 3; if (s > best) { best = s; yaw = y; } } this.aim(yaw); }      // (something in the way: only if there's nothing better)"),
("this.hands(dt); if (this.h) this.cue(dt); else if","this.hands(dt); if (this.h) this.cue(dt); else if (this.heat < 60 && T.still) { this.aim(++this.heat * 0.21); T.sums.look(this.nx, this.nz, 2, null, this.look); } else if"),
("this.dead = false; const R = game.renderer;","this.dead = false; this.heat = 0; const R = game.renderer;"),
])
