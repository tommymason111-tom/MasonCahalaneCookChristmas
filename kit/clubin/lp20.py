R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/'
def ed(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('levels/clubballs.js',[
("    if (!going) { this.moving = false; return; }\n","    if (!going) { this.moving = false; return; } if (this.pack && this.shot && this.shot.first && up[WHITE] === 2) this.spare();\n"),
("  // two balls: along the line between their middles","""  // the break's kind to you: coming back off the pack, the white bends a hair away from a pocket it'd have dropped in (it was going in off nearly every other break)
  spare() {
    const { x, z, vx, vz, wx, wz } = this, i = WHITE, v = Math.hypot(vx[i], vz[i]); if (v < 0.05) return; for (const h of HOLES) { const dx = h[0] - x[i], dz = h[1] - z[i], l = (dx * vx[i] + dz * vz[i]) / v; if (l < 0.02 || l > 0.55) continue; const s = (dx * vz[i] - dz * vx[i]) / v; if (Math.abs(s) > 0.075) continue;
      const a = (s > 0 ? -1 : 1) * v * H * 0.7, c = Math.cos(a), n = Math.sin(a), X = vx[i], W = wx[i]; vx[i] = X * c + vz[i] * n; vz[i] = vz[i] * c - X * n; wx[i] = W * c + wz[i] * n; wz[i] = wz[i] * c - W * n; return; } }
  // two balls: along the line between their middles"""),
])
