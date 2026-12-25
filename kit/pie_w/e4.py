P='js/xmas/extras/mincepie_hands.js'; s=open(P).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("    if (L) { const drop = L.drop; this.swap(L, 'drop', (v = null) => drop.call(L, v && !P.hands.some(h => h.extra) && P.flatMode ? v.multiplyScalar(0.25) : v)); }",
"""    // (picked up: it comes from where it was)
    const ti = P.takeItem, fg = P.flatGrab; this.swap(P, 'takeItem', (h, it, far) => { T.got(it); ti.call(P, h, it, far); }); this.swap(P, 'flatGrab', (it) => { T.got(it); fg.call(P, it); });
    if (L) { const drop = L.drop, take = L.take; this.swap(L, 'drop', (v = null) => drop.call(L, v && P.flatMode ? v.multiplyScalar(0.25) : v)); this.swap(L, 'take', (e) => { T.got(e); take.call(L, e); }); }""")
r("for (const x of this.held.keys()) if (x.onPlace === this.sits) delete x.onPlace; this.held.clear();","this.held.clear();")
r("for (const [x] of H) if (!(x.heldBy || (L && L.held === x))) { if (x.onPlace === this.sits) delete x.onPlace; H.delete(x); }","for (const x of H.keys()) if (!(x.heldBy || (L && L.held === x))) H.delete(x);")
a=s.index("  got(x) {"); b=s.index("  yawNow()")
s=s[:a]+"""  got(x) { if (this.held.has(x)) return; if (x.obj) this.held.set(x, { t: 0, from: x.obj.position.clone() }); else this.held.set(x, { t: 0, from: this.L.centreOf(x, V()), q: x.mesh.getWorldQuaternion(new THREE.Quaternion()), yaw: this.yawNow() }); }
"""+s[b:]
r("Hands.prototype.sits = function () {};      // (food in your hand has its own way of sitting there, for now: the game leaves it be, and putItem() sees to it)\n","")
r(".multiply(e.restQ || q.q)",".multiply(q.q)")
r("C.k = { c, part: H.part, joint, joint2: null }; this.t = 0; P.reachFrom","C.k = { c, part: H.part, joint, joint2: null }; P.reachFrom")
r("this.grip = V(); this.t = 0; this.boxes","this.grip = V(); this.mineNow = null; this.boxes")
r("sfx('whoosh', c.pos, 0.6); }\n","sfx('whoosh', c.pos, 0.6); this.M.oi(c); }\n")
open(P,'w').write(s)
P='js/xmas/extras/mincepie.js'; s=open(P).read()
r("  chat(of) {","""  // (somebody's got you by the shoe. Nan's only ever nice about it)
  oi(c) { if ((this.oiT || 0) > this.t) return; this.oiT = this.t + 5; c.say(c.id === 'joan' ? 'Ooh! Is that you down there, darling?' : pick(OI), 5.5); }
  chat(of) {""")
# spot first
r(" yield* this.place(); }\n"," }\n")
r("* look() {\n    const g = this.E.g, R = g.room, S = g.solid; while (!S || !S.done) yield;","* look() {\n    const g = this.E.g, R = g.room, S = g.solid; while (!S || !S.done) yield; yield* this.place();")
r("  anywhere() { return { x: this.safe.x, z: this.safe.z, y: this.floor(this.safe.x, this.safe.z) }; }","""  // (you've eaten it before there's been time to find the best place: a couple of steps from you)
  anywhere() { const N = this.E.g.room.nav, s = this.safe; let b = null, bd = 9; for (let k = 0; N && k < N.free.length; k++) if (N.free[k]) { const c = N.center(k), d = Math.abs(Math.hypot(c.x - s.x, c.y - s.z) - 0.5); if (d < bd) { bd = d; b = c; } } const x = b ? b.x : s.x, z = b ? b.y : s.z; return this.spot = { x, z, y: this.floor(x, z) }; }""")
open(P,'w').write(s)
