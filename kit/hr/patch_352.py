R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/hero/'
def ed(p,L):
    s=open(R+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:120]); s=s.replace(a,b)
    open(R+p,'w',encoding='utf8').write(s)
ed('screen.js',[("n ? n + ' LEFT' : 'POWER'","n ? n + (R.round && R.round.leads ? ' ABOUT' : ' LEFT') : 'POWER'")])
ed('round_who.js',[
 ("L.push({ x: X, z: Z, y: y + 0.35, at: V().set(X, 0, Z), c, see: false, by: null }); break; } };",
  "L.push({ x: X, z: Z, y: y + 0.35, at: V().set(X, 0, Z), c, see: false, by: null }); break; }\n      for (const d of [3.7, 4.4]) { const X = x + nx * d, Z = z + nz * d; if (!R.open(X, Z)) continue; L.push({ x: X, z: Z, y: y + 0.6, at: V().set(X, 0, Z), c, see: false, by: null }); break; } };      // (and one more behind them)"),
 ("// every window and door it's got, and a spot or two outside each.","// every window and door it's got, and two or three spots outside each."),
])
ed('raid_mind.js',[("this.high = clamp(d * 0.24, 2.2, 6.5); this.set('leap');","this.high = clamp(d * 0.24, 2.2, 6.5); if (this.over_()) this.high = Math.max(this.high, 8); this.set('leap');"),
 ("  leap(to = null) {","  // (is the house in between? Then it's right over the top of it)\n  over_() { const g = this.H.g.room, a = this.f.pos, b = this.to; if (!g.indoors) return false; for (let i = 1; i < 8; i++) if (g.indoors(a.x + (b.x - a.x) * i / 8, a.z + (b.z - a.z) * i / 8)) return true; return false; }\n  leap(to = null) {")])
ed('army_mind.js',[("if (y) { this.high = clamp(this.high * 0.42, 1.1, 2.3);","if (y) { if (this.high < 8) this.high = clamp(this.high * 0.42, 1.1, 2.3);")])
ed('army_air_boom.js',[
 ("FOAM = 6, STREAK = 7;","FOAM = 6, STREAK = 7, CONE = 8;"),
 ("  else { float x = 1.0 - abs( vP.x ), y = 1.0 - abs( vP.y ); o.rgb =","  else if ( k > 7.5 ) { float t = vP.y * 0.5 + 0.5, c = smoothstep( 1.0, 0.25, abs( vP.x ) / mix( 0.07, 1.0, t ) ); o.rgb = vC.rgb * vC.a * c * mix( 1.0, 0.3, t ) * smoothstep( 1.0, 0.9, t ); }\n  else { float x = 1.0 - abs( vP.x ), y = 1.0 - abs( vP.y ); o.rgb ="),
 ("  lamp(p, s, r, g, b, a = 1) {","  // (a searchlight, from p along d: how long, how wide at the far end)\n  cone(p, d, len, wide, a, r = 1, g = 0.97, b = 0.86) { this.put(CONE, p.x, p.y, p.z, wide, r, g, b, a, d.x, d.y, d.z, len); }\n  lamp(p, s, r, g, b, a = 1) {"),
])
ed('army_air.js',[("      // (the wind off its blades, out along the ground)","""      // (he's indoors, in a round: its searchlight goes round the house, and over the windows)
      if (this.H.raid.inside && this.H.raid.round && this.H.raid.round.leads && !f.doomed && near) { const e = this.H.eye, B = this.H.body, a = this.t * 0.55, r = 6 + 2.5 * Math.sin(this.t * 0.83); _c.set(e.x + Math.cos(a) * r, 0, e.z + Math.sin(a) * r); _c.y = B.top(_c.x, _c.z); this.at(f, _t.set(0, -0.85, 1.3), _b); X.lamp(_c, 1.7, 1, 0.97, 0.86, 0.55); X.lamp(_b, 0.5, 1, 0.97, 0.86, 1); const l = _c.sub(_b).length(); if (l > 1) X.cone(_b, _c.divideScalar(l), l, 1.5, 0.34); }
      // (the wind off its blades, out along the ground)""")])
