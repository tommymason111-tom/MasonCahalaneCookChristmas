B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/'
p=B+'js/levels/clubpool.js'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("""    const off = (nx, nz, m) => { x[i] += nx * m; z[i] += nz * m; const w = vx[i] * nx + vz[i] * nz; if (w < 0) { vx[i] -= nx * w * 1.74; vz[i] -= nz * w * 1.74; this.click('hit_soft', -w * 0.6, x[i], z[i]); } };
""","")
r("off(-sx, 0, Math.abs(x[i]) - HA + r)","this.off(i, -sx, 0, Math.abs(x[i]) - HA + r)"); r("off(0, -sz, az - HB + r)","this.off(i, 0, -sz, az - HB + r)")
r("for (const [jx, jz] of JAWS) { const dx = x[i] - jx, dz = z[i] - jz,","for (let k = 0; k < JAWS.length; k++) { const dx = x[i] - JAWS[k][0], dz = z[i] - JAWS[k][1],"); r("off(dx / l, dz / l, JAW + r - l)","this.off(i, dx / l, dz / l, JAW + r - l)")
r("  edges(i) {\n","  off(i, nx, nz, m) { const { x, z, vx, vz } = this; x[i] += nx * m; z[i] += nz * m; const w = vx[i] * nx + vz[i] * nz; if (w < 0) { vx[i] -= nx * w * 1.74; vz[i] -= nz * w * 1.74; this.click('hit_soft', -w * 0.6, x[i], z[i]); } }      // (back off a cushion)\n  edges(i) {\n")
r("for (const H of HOLES) if (Math.hypot(this.x[i] - H[0], this.z[i] - H[1]) < H[2] * 0.86 * much) return H; return null;","for (let k = 0; k < HOLES.length; k++) if (Math.hypot(this.x[i] - HOLES[k][0], this.z[i] - HOLES[k][1]) < HOLES[k][2] * 0.86 * much) return HOLES[k]; return null;")
open(p,'w').write(s)
