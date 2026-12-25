import re
def edit(p, L):
    s = open(p).read()
    for a, b in L:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, 'w').write(s)
W = 'js/xmas/extras/wardrobe.js'
edit(W, [
("// Open it, and it's behind the clothes, with a draught coming from it and now and then a flake of snow. Push through and you're in a snowy\n",
 "// Open it, and it's behind the clothes, with a draught coming from it and now and then a flake of snow. Walk in between them and you're in a snowy\n"),
("//   in the headset: a hand pushed in through the coats, or walk into them (the stick)      anywhere else: walk into them, or tap them\n",
 "// You just walk in, and just walk out again: on the stick, on your own two feet in the headset, on a phone or with the keys. Nothing to press or grab (walkIn, through). The coats brush past, it's dark for\n"
 "// a moment, and there's snow under your feet: you never stop, and you come out going the way you were going. (A tap on the coats does it too, for anyone who tries that)\n"),
("export default class Wardrobe {\n  constructor(E) { ", "export default class Wardrobe {\n  constructor(E) { this.let = this.slowed = this.brushed = false; this.w = { n: 9, s: 0, v: 0, u: 0, in: 0, t: -9 }; this.rx = this.rz = 0; this.from = null; "),
# the opening
("f, door: d }); }\n  }", "f, door: d }); }\n"
 "    // (the opening you walk in at: this door's, and its other half's, if it's one of a pair)\n"
 "    for (const c of L) { if (c.g) continue; const D = L.filter(q => q.nx === c.nx && q.nz === c.nz && Math.hypot(q.x - c.x, q.z - c.z) < (q.w + c.w) / 2 + 0.1), t = D.map(q => (q.x - c.x) * c.nz - (q.z - c.z) * c.nx), a = Math.min(...D.map((q, i) => t[i] - q.w / 2)), b = Math.max(...D.map((q, i) => t[i] + q.w / 2)), g = { x: c.x + c.nz * (a + b) / 2, z: c.z - c.nx * (a + b) / 2, half: (b - a) / 2, doors: D.map(q => q.door), box: null }; for (const q of D) q.g = g; }\n  }"),
# update
("const n = dx * c.nx + dz * c.nz, s = Math.abs(dx * c.nz - dz * c.nx); if (n < -0.3 || s > c.w / 2 + 0.7", "const n = dx * c.nx + dz * c.nz, s = Math.abs(dx * c.nz - dz * c.nx); if (n < (this.let ? -0.9 : -0.3) || s > c.w / 2 + 0.7"),
("if (!at) { this.armed = true; this.push = 0; return; }", "if (!at) { this.armed = true; this.shutIn(); return; }"),
("if (bd > 1.1) this.armed = true; if (!can) return;", "if (bd > 1.1) this.armed = true; const go = this.walkIn(dt, h, at, can); if (!can) return; if (go) { this.go(true); return; }"),
("at.door ? 'It\\'s coming from the back of the wardrobe. Push through!' : 'It\\'s coming from behind the coats. Push through them!'", "'It\\'s coming from right at the back of the wardrobe, behind the coats'"),
])
s = open(W).read()
a = s.index("    if (!this.armed) return; let go = false; const xr"); b = s.index("  // ---------------------------------------------------------------- through you go")
s = s[:a] + '''  }
  // WALKING IN. While it's open and you're in front of it, the wardrobe lets you in (you, and nobody else: `park`), its doors stay open round you, and you're kept between its sides. You go slower in amongst the coats.
  // True: you've walked in
  walkIn(dt, h, c, can) {
    const G = c.g, dx = h.x - G.x, dz = h.z - G.z, n = dx * c.nx + dz * c.nz, s = dx * c.nz - dz * c.nx, p = this.g.player, r = p.rig.position, moved = Math.hypot(r.x - this.rx, r.z - this.rz), was = this.let, on = (was && n < 0.24) || (can && this.armed && n < 1 && Math.abs(s) < G.half && !this.small());
    const go = this.through(dt, n, s, G.half); if (on !== was) { if (on) this.part(c); else this.shutIn(); } this.rx = r.x; this.rz = r.z; if (!on) return false;
    if (n < 0.7) for (const q of G.doors) { if ('openT' in q) q.openT = 0; else q.openFor = 0; if (!q.drag && (n < 0.22 || this.w.v > 0.3)) q.open(); }      // (the other half of a pair too)
    // (between its sides, a little more so the further in you are; and no further in than the coats. In the headset it's only ever the stick that's stopped)
    const lim = Math.max(0.05, G.half - 0.2 * clamp((0.25 - n) / 0.25, 0, 1)), most = this.g.renderer.xr.isPresenting ? moved * 1.5 : 9, a = n < 0.25 ? clamp(Math.abs(s) - lim, 0, most) * Math.sign(s) : 0, b = clamp(-DEEP - n, 0, most);
    if ((a || b) && moved < 0.5) { r.x += -c.nz * a + c.nx * b; r.z += c.nx * a + c.nz * b; this.rx = r.x; this.rz = r.z; }
    this.slow(0.5 + 0.5 * clamp((n - 0.05) / 0.45, 0, 1)); if (n < 0.26 && !this.brushed && this.w.v > 0.15) { this.brushed = true; _v.set(c.x, c.f + 1.3, c.z); sfx('rustle', _v, 0.6); for (const q of p.hands) q.pulse && q.pulse(0.4, 60); } else if (n > 0.45) this.brushed = false;
    return go && can && this.armed;
  }
  // have you gone in? n: how far in front of the opening your head is (under nought: past it), s: to one side of the middle of it. You've to be going in, not past, and between its sides. At a walk it's as you cross
  // the front of it, so the dark's there before you've run out of wardrobe; a slow step in, or a real one, and it's once your head's in amongst the coats. A hand in, or a look in from in front of it, is only that
  through(dt, n, s, half) {
    const w = this.w; if (this.t - w.t > 0.2 || Math.hypot(n - w.n, s - w.s) > 0.4) { w.v = w.u = w.in = 0; } else if (dt > 0) { const k = Math.min(1, dt * 16); w.v += ((w.n - n) / dt - w.v) * k; w.u += ((s - w.s) / dt - w.u) * k; } w.n = n; w.s = s; w.t = this.t; if (Math.abs(s) > half || n > 0.16) { w.in = 0; return false; }
    w.in = n < -0.1 ? w.in + dt : 0; return w.in > 0.3 || (w.v > Math.abs(w.u) * 0.9 && (w.v > 0.9 || (n < -0.05 && w.v > 0.12)));
  }
  // the size you are: nobody walks through as big as a mince pie, or as tall as the house
  small() { for (const s of this.E.on.values()) if (s.kind === 'size') return true; return false; }
  slow(k) { if (k === 1 ? !this.slowed : this.small()) return; this.g.player.stride = k; this.slowed = k !== 1; }
  part(c) { const G = c.g; if (!G.box) { const x = G.x - c.nx * 0.2, z = G.z - c.nz * 0.2; G.box = (this.g.room.blockers || []).filter(b => !b.park && (b.y1 || 0) > 1.9 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1); } for (const b of G.box) b.park = true; this.let = G; }
  shutIn() { this.slow(1); const G = this.let; if (!G) return; this.let = false; for (const b of G.box) b.park = false; }

''' + s[b:]
open(W, 'w').write(s)
edit(W, [
("still = () => {}, NEAR = 2.3,", "still = () => {}, FRONT = DOOR[1] - 0.31, DEEP = 0.3, WALK = { out: 0.22, hold: 0.04, back: 0.6 }, NEAR = 2.3,"),
("(NEAR: how close", "(FRONT: where the wardrobe in the wood opens. DEEP: how far in you can go. WALK: how quickly it's dark and light again when you walk. NEAR: how close"),
("  go() { const c = this.at; if (!c || !this.can()) return; this.begin();", "  // (walk: you're walking. You come out amongst the fur coats on the other side, going the way you were going)\n  go(walk = false) {\n    const c = this.at; if (!c || !this.can()) return; const G = c.g; this.from = c; this.begin();"),
("if (!this.A.go(null, { wait: () => { if (this.P && this.sent === false) this.send(); return this.place(); } })) return;", "\n    if (!this.A.go(null, { ...(walk ? WALK : null), at: walk ? () => ({ x: clamp(this.w.s, -0.1, 0.1), z: FRONT + 0.42, turn: -Math.atan2(c.nx, c.nz) }) : null, wait: () => { if (this.P && this.sent === false) this.send(); return this.place(); } })) return;"),
("this.armed = false; this.push = this.in[0] = this.in[1] = 0; _v.set(c.x, c.f + 1.3, c.z);", "this.armed = false; _v.set(c.x, c.f + 1.3, c.z);"),
("  here() { const A = this.A; this.alone();", "  here() { const A = this.A, c = this.from, G = c.g; this.shutIn(); this.w.t = -9; if (A.was) { A.was.x = G.x + c.nx * 0.5; A.was.z = G.z + c.nz * 0.5; } this.alone();"),
("'You pushed through the coats, and there\\'s a WOOD. Home is back through the wardrobe behind you.'", "'You walked in between the coats, and there\\'s a WOOD. Home is back through the wardrobe behind you.'"),
("this.gust = 2; this.back = 0;", "this.gust = 2;"),
("  left() { this.F.leave(); this.armed = false; }", "  left() { this.F.leave(); this.armed = false; this.slow(1); this.w.t = -9; }"),
("  home() { if (!this.A.on || this.A.on !== this.P || this.A.busy) return; sfx('rustle', null, 0.7); this.A.home({ done: () => { this.armed = false;", "  // back out of the wardrobe you went in at, stood in front of it with your back to it\n  home(walk = false) {\n    if (!this.A.on || this.A.on !== this.P || this.A.busy) return; const c = this.from, G = c.g, a = Math.atan2(c.nx, c.nz); for (const q of G.doors) q.open(); sfx('rustle', null, 0.7); for (const q of this.g.player.hands) q.pulse && q.pulse(0.5, 70);\n    this.A.home({ ...(walk ? WALK : null), to: () => { const m = Math.max(0, G.half - 0.25), s = walk ? clamp(this.w.s, -m, m) : 0; return { x: G.x + c.nx * 0.36 + c.nz * s, z: G.z + c.nz * 0.36 - c.nx * s, ...(walk ? { turn: a } : { yaw: a + Math.PI }) }; }, done: () => { this.armed = false;"),
("snd('creak', null, 0.4); } }); }", "snd('creak', null, 0.4); } });\n  }"),
])
s = open(W).read()
a = s.index("    if (A.busy) return; const xr = this.g.renderer.xr.isPresenting;\n    // home: walk into"); b = s.index("      if (this.F.feel(_d.set(x, y, z)))")
s = s[:a] + '''    if (A.busy) return; const xr = this.g.renderer.xr.isPresenting;
    // home: walk back into the wardrobe (once you've been away from it)
    { const n = FRONT - h.z; if (n > 0.85) this.armed = true; this.slow(n < 0.5 && Math.abs(h.x) < 0.9 ? 0.5 + 0.5 * clamp((n + 0.05) / 0.45, 0, 1) : 1); if (this.through(dt, n, h.x, 0.62) && this.armed) { this.home(true); return; } }
    if (xr) for (let i = 0; i < 2; i++) { const q = p.hands[i]; if (!q || !q.pos || !q.source) continue; const x = q.pos.x - A.x, y = q.pos.y, z = q.pos.z - A.z;
''' + s[b:]
s = s.replace("this.push = this.in[0] = this.in[1] = 0; this.armed = false; this.k = 0; if (this.glow)", "this.outOf(); this.armed = false; this.k = 0; if (this.glow)")
s = s.replace("  off() { this.reset(); }\n", "  // (everything stopped while you're stood in it: out in front of it first, or its sides would push you out of the far end)\n  outOf() { const G = this.let, c = this.ways.find(q => q.g === G); if (G && c) { const p = this.g.player, r = p.rig.position, n = (p.head.x - G.x) * c.nx + (p.head.z - G.z) * c.nz; if (n < 0.25 && n > -1) { r.x += c.nx * (0.3 - n); r.z += c.nz * (0.3 - n); } } this.shutIn(); }\n  off() { this.reset(); }\n")
s = s.replace(" this.push = 0; this.told = -1e9;", " this.told = -1e9;").replace("this.armed = true; this.in = [0, 0]; this.leaks", "this.armed = true; this.leaks")
open(W, 'w').write(s)
A = 'js/xmas/extras/away.js'
edit(A, [
("//   A.go(place, { done, wait })   true if", "//   A.go(place, { done, wait, at, out, hold, back })   true if"),
("//   A.home({ now, done })         back again", "//                                 (at: () => { x, z, yaw } or { x, z, turn }: come in here instead of at its start, facing yaw, or turned by so much from the way you're facing. out, hold, back: the seconds it takes to go dark, stays dark and is light again)\n//   A.home({ now, done, to, out, hold, back })   back again (to: the same as at, in the house. Or it's where you were stood)"),
("  go(P, { done, wait } = {}) {", "  go(P, { done, wait, at, out, hold, back } = {}) {"),
("try { this.leave(P); } catch", "try { this.leave(P, at ? at() : P.start); } catch"),
("wait && (() => wait() === null)); return true;\n  }", "wait && (() => wait() === null), { out, hold, back }); return true;\n  }"),
("  leave(P) {\n", "  leave(P, at = P.start) {\n"),
("this.on = P; this.stand1(X + P.start.x, Z + P.start.z, P.start.yaw);", "this.on = P; this.stand1(X + at.x, Z + at.z, at.yaw, null, at.turn);"),
("  home({ now = false, done } = {}) {", "  home({ now = false, done, to, out, hold, back } = {}) {"),
("this.cover(() => { this.busy = false; if (this.on) this.back(); if (done) done(); }); return true;", "this.cover(() => { this.busy = false; if (this.on) this.back(to && to()); if (done) done(); }, null, { out, hold, back }); return true;"),
("  back() {\n", "  back(to = null) {\n"),
("this.stand1(W.x, W.z, null, W);", "if (to) this.stand1(to.x, to.z, to.yaw, null, to.turn); else this.stand1(W.x, W.z, null, W);"),
("  // you: stood at (x, z) facing yaw (null: whichever way you were facing at home)\n  stand1(x, z, yaw, W = null) {", "  // you: stood at (x, z) facing yaw (null: whichever way you were facing at home), or turned by so much, looking up or down as you were\n  stand1(x, z, yaw, W = null, turn = null) {"),
("    else if (this.xr) r.rotation.y +=", "    else if (turn !== null) { if (this.xr) r.rotation.y += turn; else p.flatYaw += turn; }\n    else if (this.xr) r.rotation.y +="),
("  cover(fn, hold = null) {      // (hold(): true, and it stays dark)", "  cover(fn, hold = null, { out = OUT, hold: h = HOLD, back = BACK } = {}) {      // (hold(): true, and it stays dark)"),
("fn(); }, { out: OUT, hold: HOLD, back: BACK }); return; }", "fn(); }, { out, hold: h, back }); return; }"),
("const T = this.todo = { fn, hold, s: 0 };", "const T = this.todo = { fn, hold, s: 0, h, back };"),
("this.todo = { fn, hold, s: 0, t: 0 };", "this.todo = { fn, hold, s: 0, t: 0, out, h, back };"),
("comfort.cut({ hold: T.hold() ? 0.3 : HOLD, back: BACK });", "comfort.cut({ hold: T.hold() ? 0.3 : T.h, back: T.back });"),
])
s = open(A).read(); a = s.index("    if (T && T.t !== undefined) {"); b = s.index("\n", a); q = s[a:b]; q = q.replace("OUT + HOLD", "T.out + T.h").replace("- OUT - HOLD) / BACK", "- T.out - T.h) / T.back").replace("OUT", "T.out"); s = s[:a] + q + s[b:]; open(A, 'w').write(s); print(q)
edit('js/xmas/extras/wood_look.js', [
("EDGE = { x0: -9.4, x1: 9.4, z0: -13.2, z1: 3.05 };", "EDGE = { x0: -9.4, x1: 9.4, z0: -13.2, z1: 4.5 }, SIDE = 3.05;      // (EDGE: how far you can walk. SIDE: that way it's only between the wardrobe's own sides that you can go past here)"),
])
edit('js/xmas/book.js', [("push through the coats. Sandy Bay", "walk in between the coats. Sandy Bay")])
