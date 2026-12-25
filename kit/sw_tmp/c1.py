p='js/xmas/hero/tinsel_climb.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
r("this.hop = null; this.hit = {}; this.lastY = 0; }","this.hop = null; this.hit = {}; this.hit2 = {}; this.lastY = 0; }")
r("  // is that hand on something?","""  // how high the roof is right over that spot, if it's under the eaves of one of the park's homes (else 0)
  eaves(x, y, z) { const T = this.B.tops; if (!T || !T.P) return 0; const h = T.at(x, z); return T.what === 'home' && h > y + 0.05 ? h : 0; }
  // the wall that way. (Out in the park a home's known by how high it is from above, and its roof sticks out past its walls: so stood at the wall you'd be inside it, as far as that goes, with nothing to hold. Its real walls are the ones that stop you walking: park_near.js)
  wall(from, dir, far) {
    const T = this.B.tops, P = T && T.P, o = this.hit; if (!P) return this.B.ray(from, dir, far, o); const under = this.eaves(from.x, from.y, from.z); let q = under ? null : this.B.ray(from, dir, far, o), best = q ? q.d : far; if (q && q.what === 'home' && Math.abs(q.ny) < 0.3 && this.eaves(q.x + dir.x * 0.1, q.y + 0.4, q.z + dir.z * 0.1)) { q = null; best = far; }
    for (const b of P.stops.at(from.x, from.z)) { if (b.floor || b.steps || b.car) continue; const dx = from.x - b.x, dz = from.z - b.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c, du = dir.x * b.c - dir.z * b.s, dv = dir.x * b.s + dir.z * b.c;
      const ua = Math.abs(du) < 1e-5 ? (u > b.x0 && u < b.x1 ? -1e9 : 1e9) : ((du > 0 ? b.x0 : b.x1) - u) / du, ub = Math.abs(du) < 1e-5 ? 1e9 : ((du > 0 ? b.x1 : b.x0) - u) / du, va = Math.abs(dv) < 1e-5 ? (v > b.z0 && v < b.z1 ? -1e9 : 1e9) : ((dv > 0 ? b.z0 : b.z1) - v) / dv, vb = Math.abs(dv) < 1e-5 ? 1e9 : ((dv > 0 ? b.z1 : b.z0) - v) / dv, d = Math.max(ua, va); if (d < -0.25 || d > best || d > Math.min(ub, vb)) continue;
      const x = from.x + dir.x * d, y = from.y + dir.y * d, z = from.z + dir.z * d; if (y < b.base || (y > b.y1 && !(b.home && b.y1 > 1.9 && this.eaves(x + dir.x * 0.1, y + 0.1, z + dir.z * 0.1)))) continue; best = d; q = o; o.d = Math.max(0, d); o.x = x; o.y = y; o.z = z; o.ny = 0; o.tree = null; o.what = b.home ? 'home' : 'wall'; if (ua > va) { const k = du > 0 ? -1 : 1; o.nx = k * b.c; o.nz = -k * b.s; } else { const k = dv > 0 ? -1 : 1; o.nx = k * b.s; o.nz = k * b.c; } }
    return q; }

  // is that hand on something?""")
r("let q = this.B.ray(e, _d.divideScalar(l), l + REACH, this.hit); if (!this.good(q)) { _a.copy(h.palm).addScaledVector(h.face, -0.12); q = this.B.ray(_a, h.face, 0.12 + REACH, this.hit); } if (!this.good(q)) return false;",
"""let q = this.wall(e, _d.divideScalar(l), l + REACH); if (!this.good(q)) { _a.copy(h.palm).addScaledVector(h.face, -0.12); q = this.wall(_a, h.face, 0.12 + REACH); }
    if (!this.good(q)) { const p = h.palm, y = this.eaves(p.x, p.y - 0.3, p.z); if (!y || p.y < y - 0.45) return false; q = this.hit; q.nx = q.nz = 0; q.ny = 1; }      // (or up under the edge of the roof: he's got hold of the gutter)""")
# the hop, out round the gutter
r("this.hop = { x0: P.x, y0: P.y, z0: P.z, x1: x, y1: y, z1: z, t: 0, T: HOP + up * 0.12 };","let out = 0; if (this.eaves(P.x, P.y + 0.5, P.z)) for (out = 0.1; out < 1.4 && this.eaves(P.x + n.x * out, P.y + 0.5, P.z + n.z * out);) out += 0.1; this.hop = { x0: P.x, y0: P.y, z0: P.z, x1: x, y1: y, z1: z, t: 0, o: out ? out + 0.25 : 0, T: HOP + up * 0.12 + out * 0.4 };      // (out: he's under the eaves, so it's out past the gutter first)\n     ")
r("const e = clamp(Z.t / Z.T, 0, 1), u = ease(e * 1.45), k = ease((e - 0.32) / 0.68), o = Math.sin(Math.min(1, e * 1.6) * Math.PI) * 0.22;","const e = clamp(Z.t / Z.T, 0, 1), W = Z.o, u = W ? ease((e - 0.14) / 0.56) : ease(e * 1.45), k = W ? ease((e - 0.56) / 0.44) : ease((e - 0.32) / 0.68), o = W ? ease(e / 0.34) * (1 - k) * W : Math.sin(Math.min(1, e * 1.6) * Math.PI) * 0.22;")
r("const q = B.ray(_a, _b.set(sx / m, 0, sz / m), 0.62, this.hit);","const q = this.wall(_a, _b.set(sx / m, 0, sz / m), 0.62);")
r("!B.ray(_a, _b, 0.9, this.hit)","!this.wall(_a, _b, 0.9)")
r("B.ray(_a, _b, 0.9, this.hit); this.n.set","this.wall(_a, _b, 0.9); this.n.set")
r("const q = B.ray(_a, _b.set(-n.x, 0, -n.z), 0.75, this.hit);","const q = this.wall(_a, _b.set(-n.x, 0, -n.z), 0.75);")
s=s.replace("this.hit = {}; this.hit2 = {};","this.hit = {};")
open(p,'w').write(s)
# test: stand him at the real wall
p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/sw_vr.js'; s=open(p).read()
r("await J.run(0.5); say('at the wall'","await J.run(0.3); { const w = TI.climb.wall(new V(P.head.x, 1.4, P.head.z), new V(-q.nx, 0, -q.nz), 3); if (w) { say('real wall', w.what, w.d.toFixed(2), 'off, eaves', f1(TI.climb.eaves(P.head.x, 1.4, P.head.z))); q.nx = w.nx; q.nz = w.nz; J.at(w.x + w.nx * 0.42, w.z + w.nz * 0.42, Math.atan2(w.nx, w.nz)); await J.run(0.3); } } say('at the wall'")
r("let last = P.head.clone(), jump = 0;","let last = P.head.clone(), jump = 0; const watch = () => { hold(); jump = Math.max(jump, P.head.distanceTo(last)); last.copy(P.head); };")
s=s.replace("await J.run(0.15, hold, {","await J.run(0.15, watch, {").replace("await J.run(0.06, hold, {","await J.run(0.06, watch, {")
r("(got ? '' : 'no grip ') + f1(B.pos.y)","(got ? '' : 'no grip ') + f1(B.pos.y) + (B.air ? ' ' + B.air : '')")
open(p,'w').write(s)
