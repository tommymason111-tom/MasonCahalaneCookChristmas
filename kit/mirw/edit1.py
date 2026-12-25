p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/mirror/js/xmas/me.js'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("import * as famtex from '../famtex.js';","import * as famtex from '../famtex.js';\nimport { seatInfo, sitLegs, seatArms } from '../seating.js';")
r("const TIPS = {","""const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SITS = ['uLegL', 'uLegR', 'lLegL', 'lLegR', 'uArmL', 'uArmR', 'lArmL', 'lArmR', 'pelvis', 'chest'], WAS = SITS.map(q4);
const TIPS = {""")
r("this.c = { rag, t: 0,","this.c = { id, rag, t: 0,")
r("this.up = 0; this.bob = 0;","this.up = 0; this.bob = 0; this.sway = 0; this.ground = 0; this.go = 0; this.come = 0; this.sat = 0;")
r("    rag.armLate = () => { if (rag.bob < this.bob) rag.bob = this.bob;","""    // (what they're stood on: the same as you, whose view goes up a step a bit at a time. On its own way up the front step it was behind you, then ahead of you: a jolt right through it)
    rag.easeFloor = () => {}; rag.rootFloor = () => this.ground / this.s;
    rag.armLate = () => { if (this.sat > 0) rag.swayX = this.sway; if (rag.bob < this.bob) rag.bob = this.bob;""")
i=s.index("    const f = this.g.room.floorAt ? this.g.room.floorAt(E.x, E.z)"); j=s.index("\n",s.index("this.high = (E.y - f - this.up)"))
s=s[:i]+"""    const f = this.g.room.floorAt ? this.g.room.floorAt(E.x, E.z) || 0 : 0, k = p.scale || 1, own = p.rig.position.y - (cams && p.comfort ? p.comfort.lift * k : 0) + (cams ? 0 : (p.jumpY || 0) * k), y = p.floorY || 0, on = Math.abs(y - f) < 0.35 && own - y < 0.3 ? y : f, a = own - on;
    this.ground = on + clamp(a, 0, 0.06); this.up = Math.max(0, a - 0.06); this.high = (E.y - this.ground - this.up) / k;"""+s[j:]
# hands on a screen
i=s.index("    else { const L = k === 'L', c = L ? p.flatHandL"); j=s.index("    const on = !!bones;")
s=s[:i]+"""    else { const c = k === 'L' ? p.flatHandL : p.flatHandModel; if (c && c.ready && this.drawn(c.root)) { bones = c.bones; curl = c.curl; } A.h = k === 'L' ? null : p.flatHolder; }      // (on a screen: whichever hand you can see, just where you see it. One that's not drawn hangs by their side)
"""+s[j:]
r("let bones = null, curl = null, low = 0;","let bones = null, curl = null;")
i=s.index("T.at.copy(A.raw); if (!this.xr && A.low"); j=s.index("\n",i)
s=s[:i]+"T.at.copy(A.raw);"+s[j:]
r("  // which hand's doing what:","  drawn(o) { for (const top = this.g.player.rig; o; o = o.parent) { if (!o.visible) return false; if (o === top) return true; } return false; }\n\n  // which hand's doing what:")
r("    this.real = this.g.room.floorAt || null; FLOOR.at = this.floor;","    const K = this.seat(s), at = this.at;\n    this.real = this.g.room.floorAt || null; FLOOR.at = this.floor;")
r("off = wrap(face - r.yaw);","off = wrap(face + (K ? wrap(at.yaw - face) * K : 0) - r.yaw);")
r("if (this.fresh) r.yaw = face;","if (this.fresh) r.yaw += off;")
r("      else { const v = Math.hypot(G.vx, G.vz) * s; this.turn = Math.abs(off) > 0.6 || (this.turn && Math.abs(off) > 0.12) || v > 0.35; r.yaw += off * ease(dt, this.turn ? 0.2 : 1.6); }",
  "      else { const v = Math.hypot(G.vx, G.vz) * s; this.turn = K > 0 || Math.abs(off) > 0.6 || (this.turn && Math.abs(off) > 0.12) || v > 0.35; this.come += ((this.turn ? 1 : 0) - this.come) * ease(dt, 0.12); r.yaw += off * ease(dt, 1 / (0.6 + 4.4 * this.come)); }")
r("const tx = N.x - _a.x, tz = N.z - _a.z;","let tx = N.x - _a.x, tz = N.z - _a.z; if (K) { tx += (at.x / s - tx) * K; tz += (at.z / s - tz) * K; }")
i=s.index("      else { const dx = tx - r.root.x"); j=s.index("\n",i)
s=s[:i]+"""      // (a little lean and they stay put; more of one, or a step, and they come with you: quicker the further you've gone and the faster you're going, never all of a sudden)
      else { const dx = tx - r.root.x, dz = tz - r.root.z, d = Math.hypot(dx, dz), most = 0.2, go = this.xr && !K ? Math.max(step(0.12, 0.5, Math.hypot(G.vx, G.vz)), step(0.05, 0.15, d)) : 1; this.go += (go - this.go) * ease(dt, 0.06); const kk = Math.max(d > most ? 1 - most / d : 0, ease(dt, 1 / (1.1 + 14 * this.go))); r.root.x += dx * kk; r.root.z += dz * kk; }"""+s[j:]
r("const twist = this.xr ? clamp(wrap(face - r.yaw), -1, 1) * 0.35 : 0;","const twist = this.xr || K ? clamp(wrap(face - r.yaw), -1, 1) * (0.35 + 0.1 * K) : 0;")
r("      _a.subVectors(ch.a, pl.a).applyQuaternion(r.pose.pelvis);","      const hips = K ? this.sit(K, twist, over) : 0;\n      _a.subVectors(ch.a, pl.a).applyQuaternion(r.pose.pelvis);")
r("r.bob = this.bob = clamp(_c.y, low - pl.a.y, Math.max(bob, 0) + 0.03); r.swayX = _c.x;","const lo = low - pl.a.y; r.bob = this.bob = clamp(_c.y, lo + (hips - 0.05 - lo) * K, Math.max(bob, 0) + 0.1); r.swayX = this.sway = _c.x;")
r("  // a suit on (Jimmy's)","""  // SAT DOWN: how far they are into (or out of) the seat, and which one, as it is to somebody their size
  seat(s) {
    const p = this.g.player, A = p.seatAnim, k = A ? clamp(A.t / A.dur, 0, 1) : 1, e = k * k * (3 - 2 * k), q = p.seat; let K = q ? e : A && A.up ? 1 - e : 0; if (!this.g.renderer || (p.scale || 1) !== 1) K = 0;
    if (q && (this.on !== q || this.size !== s)) { this.on = q; this.size = s; const I = seatInfo(this.g.room, q.x, q.z, q.yaw), n = (v) => (v || 0) / s; this.at = { x: q.x, z: q.z, yaw: q.yaw, info: { h: n(I.h), table: n(I.table), desk: n(I.desk), lift: n(I.lift), front: n(I.front), edge: n(I.edge), lip: n(I.lip), rung: I.rung ? I.rung.map(n) : null, seat: I.seat } }; }
    if (!this.at || this.fresh && !q) K = 0; this.c.seated = K > 0; return this.sat = K; }
  // the pose of it (seating.js, the same as the family's): thighs along the seat, shins down to the floor, their other hand in their lap or on the table; and the back between there and wherever your
  // head is: straight up if it's high enough, or else sat back in it, and then slumped. Back: how high the hips are for that seat
  sit(K, twist, over) {
    const r = this.rag, P = r.parts, c = this.c, Q = r.pose, pl = P.pelvis.def, ch = P.chest.def, hd = P.head.def, info = this.at.info; SITS.forEach((n, i) => WAS[i].copy(Q[n])); const L = sitLegs(c, info, 0); seatArms(c, info, L.bob + P.uLegL.def.a.y + 0.02);
    const ay = ch.a.y - pl.a.y, az = ch.a.z - pl.a.z, by = hd.a.y - ch.a.y, bz = hd.a.z - ch.a.z, la = Math.hypot(ay, az), lb = Math.hypot(by, bz), fa = Math.atan2(az, ay), fb = Math.atan2(bz, by), oy = P.uLegL.def.a.y - pl.a.y, oz = P.uLegL.def.a.z - pl.a.z; let p = 0, q = 0, bob = L.bob;
    for (let i = 0; i < 4; i++) { const co = Math.cos(p), si = Math.sin(p); bob = L.bob + oy - (oy * co - oz * si); const y = _n.y - pl.a.y - bob; let z = _n.z - pl.a.z - L.back - oz + (oy * si + oz * co); const short = la + lb - Math.hypot(y, z); if (short > 0) z -= Math.min(0.1, short * 1.5);
      const d = clamp(Math.hypot(y, z), Math.abs(la - lb) + 0.02, la + lb - 1e-4), t = Math.atan2(z, y); p = clamp(t - Math.acos(clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1)) - fa, -0.6, 0.7); q = clamp(t + Math.acos(clamp((lb * lb + d * d - la * la) / (2 * lb * d), -1, 1)) - fb, -0.5, 0.75); }
    Q.pelvis.setFromAxisAngle(X, p); Q.chest.setFromAxisAngle(X, q).premultiply(_q.setFromAxisAngle(Z, over)).premultiply(_q.setFromAxisAngle(Y, twist));
    if (K < 1) SITS.forEach((n, i) => { _q.copy(Q[n]); Q[n].copy(WAS[i]).slerp(_q, K); }); this.slump = [p, q, _n.y - pl.a.y - bob, la + lb]; return bob; }

  // a suit on (Jimmy's)""")
open(p,'w').write(s)
