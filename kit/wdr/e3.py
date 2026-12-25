p='js/xmas/extras/wardrobe.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("import { Wood, breath, ground, EDGE, LAMP, DOOR, LODGE } from './wood_look.js';","import { Wood, breath, hurry, ground, EDGE, LAMP, DOOR, LODGE } from './wood_look.js';")
r("import { WoodSounds } from './wood_sounds.js';","import { WoodSounds } from './wood_sounds.js';\nimport { picture } from '../../pace.js';")
r("// Free Roam only (Nan's dinner won't wait).","""// Nobody's ever held up by it: only the light through the cracks is made as you come in, a few lines of its picture at a time. The wood's made in the background, a thousandth and a half of a second of each
// picture (wood_look.js breath), and not begun till you've been in for a while (LATER) or you're on your way to it (CLOSE). Get there first and you're in the dark among the coats for the moment it takes.
// Free Roam only (Nan's dinner won't wait).""")
r("NEAR = 2.3, SEEN = 7.5, BLOWN = 34,","NEAR = 2.3, SEEN = 7.5, CLOSE = 6, LATER = 20, BLOWN = 34,")
r("SEEN: how far off the light can be seen from)","SEEN: how far off the light can be seen from. CLOSE, LATER: when the wood's begun, metres and seconds)")
r("this.in = [0, 0]; this.leaks = []; this.peek = 0; }","this.in = [0, 0]; this.leaks = []; this.peek = 0; this.been = 0; this.goes = 0; this.begun = this.sent = false; }")
a=s.index("  async load() {"); b=s.index("  // what's behind the one wardrobe's doors, once they're open")
s=s[:a]+"""  async load() {
    const g = this.g, R = g.room; if (g.modeId !== 'roam') return; this.find(); if (!this.ways.length) return; this.S = new WoodSounds(); this.A = Away.of(this.E); await this.shine(); await this.crack();
    // a tap on the coats, when you're stood at them
    const base = this.base = R.doorTap; this.tapped = (ray, reach = 3) => { if (this.can() && this.at && this.d < 1.5) { const c = this.at, h = this.hits(c, ray); if (h < Math.min(reach, 2.2)) { let shut = false; for (const q of R.doors || []) if (q !== c.door && q.rayHit && q.group) { const t = q.rayHit(ray); if (t < h - 0.05 && box.setFromObject(q.group).expandByScalar(0.02).containsPoint(ray.at(t, _w))) shut = true; }      // (only if the hit's really on that door: some answer for one across the house)
      if (!shut) { this.go(); return true; } } } return base ? base.call(R, ray, reach) : false; }; R.doorTap = this.tapped;
  }
  // THE WOOD ITSELF, on the side
  begin() { if (this.begun) return; this.begun = true; this.lost = false; this.make().catch(e => { if (this.E.dead) return; console.warn('the wood', e); this.lost = true; this.P = null; if (this.W) this.W.dispose(); this.W = this.F = null; if (++this.goes < 3) { this.begun = false; this.been = 0; } }).finally(() => hurry(false)); }      // (it couldn't be had: another go in a while)
  async make() {
    const g = this.g, E = this.E, S = this.S; S.fetch();
    const ua = navigator.userAgent, phone = /iPhone|iPad|Android(?!.*(Quest|Oculus))/i.test(ua) && !/Quest|OculusBrowser/i.test(ua), small = phone || /Quest|OculusBrowser/i.test(ua), W = this.W = new Wood(small); await W.build(); if (E.dead) return; const F = this.F = new Folks(W, { snd: S, name: (FAMILY[g.me] || {}).name || 'friend', small: phone, get narrow() { return !g.renderer.xr.isPresenting && innerWidth < innerHeight; }, merry: () => E.tell('🦁', 'MERRY CHRISTMAS FROM THE WOOD!', 'Stay and chat, or throw some more snowballs. Home is back through the wardrobe', 6), ask: (what) => this.ask(what), buzz: (k, ms) => { if (g.renderer.xr.isPresenting) for (const q of g.player.hands) if (q.source && q.pulse) q.pulse(k, ms); } }); await F.build(breath); if (E.dead) return;
    const l = LODGE, solid = [...W.blocks, { x0: LAMP[0] - 0.26, x1: LAMP[0] + 0.26, z0: LAMP[1] - 0.26, z1: LAMP[1] + 0.26, y1: 4.3 }, { x0: l[0] - 1.9, x1: l[0] + 1.35, z0: l[1] - 1.7, z1: l[1] + 1.2, y1: 3 }];
    const P = { root: W.root, ground, bounds: EDGE, blocks: solid, flats: [[-30, 30, -34, 12, 1]], start: { x: 0, z: 2.45, yaw: 0 }, light: { sun: [1.05, 1.1, 1.4], dir: [-0.36, 0.7, -0.84], sky: [1.2, 1.32, 1.75], under: [0.85, 0.85, 1.05], haze: 0x2f4678 }, update: (dt) => this.there(dt), tap: (ray) => this.tap(ray), here: () => this.here(), left: () => this.left() };
    await this.A.prepare(P, breath); if (E.dead) return; { const B = P.room.outer; P.room.bounds = { ...B, x0: B.x0 - 60, x1: B.x1 + 60, z0: B.z0 - 60, z1: B.z1 + 60 }; } this.P = P;      // (the family can be stood further off than you can walk: alone())
  }
  // its shapes to the graphics chip, one to a picture, once you're near enough to be going (five megabytes: the first picture there had the lot to wait for, or they'd be there for nothing). By a stand-in with the same numbers in it, none of which is drawn (early.js)
  async send() {
    this.sent = null; const L = new Set(), S = this.g.scene; this.W.root.traverse(o => { if (o.geometry && !o.isSprite) L.add(o.geometry); });
    for (const g of L) { if (this.E.dead) return; const b = new THREE.BufferGeometry(), q = new THREE.Mesh(b, this.glow.material); b.attributes = g.attributes; b.index = g.index; b.boundingSphere = new THREE.Sphere(); b.setDrawRange(0, 0); q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {}; S.add(q); try { await picture(); } finally { q.removeFromParent(); b.attributes = {}; b.index = null; b.dispose(); } }
    this.sent = true;
  }
  // somewhere to go: the wood, null (it's not ready yet), or false (it's not coming)
  place() { return this.lost ? false : this.P && this.sent ? this.P : null; }
"""+s[b:]
# rows
r("for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const u = (x % 128 + 0.5) / 128,","for (let y = 0; y < 128; y++) { await breath(); for (let x = 0; x < 256; x++) { const u = (x % 128 + 0.5) / 128,")
r("D.data[o + 3] = Math.round(255 * Math.min(1, a)); } q.putImageData(D, 0, 0);","D.data[o + 3] = Math.round(255 * Math.min(1, a)); } } q.putImageData(D, 0, 0); await breath();")
r("    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const v = (y + 0.5) / 128, u = (x % 64 + 0.5) / 64,","    for (let y = 0; y < 128; y++) { await breath(); for (let x = 0; x < 128; x++) { const v = (y + 0.5) / 128, u = (x % 64 + 0.5) / 64,")
r("D.data[o + 3] = Math.round(255 * clamp(a, 0, 1)); } q.putImageData(D, 0, 0);","D.data[o + 3] = Math.round(255 * clamp(a, 0, 1)); } } q.putImageData(D, 0, 0); await breath();")
r("  can() { const A = this.A; return !!A && !!this.P && this.P.ready && !A.on && !A.busy && !this.E.calm && !this.g.G.over; }","  can() { const A = this.A; return !!A && !A.on && !A.busy && !this.E.calm && !this.g.G.over; }\n  near(h, r) { for (const c of this.ways) if (Math.hypot(h.x - c.x, h.z - c.z) < r && Math.abs(h.y - c.f - 1.4) < 1.3) return true; return false; }")
r("    if (!this.P) return; this.t += dt; const p = this.g.player, h = p.head, A = this.A; if (A.on","    if (!this.ways.length || !this.A) return; this.t += dt; const p = this.g.player, h = p.head, A = this.A; if (!this.begun ? !this.E.calm && ((this.been += dt) > LATER || this.near(h, CLOSE)) : this.sent === false && this.P && this.near(h, CLOSE)) { if (this.begun) this.send(); else this.begin(); }\n    if (A.on")
r("if (at && at !== this.at) this.S.ahead(this.F.done);","if (at && at !== this.at) this.S.ahead(!!this.F && this.F.done);")
r("  go() { const c = this.at; if (!c || !this.can()) return; if (!this.A.go(this.P)) return; this.F.snd.open(this.F.done);","  go() { const c = this.at; if (!c || !this.can()) return; this.begin(); if (this.P && this.sent === false) this.send(); if (!this.place()) hurry(true); if (!this.A.go(null, { wait: () => { if (this.P && this.sent === false) this.send(); return this.place(); } })) return; this.S.open(!!this.F && this.F.done);")
r("reset() { if (this.A && this.P && this.A.on === this.P) this.A.home({ now: true });","reset() { if (this.A && this.P && this.A.on === this.P) this.A.home({ now: true }); hurry(false);")
open(p,'w').write(s)
p='js/xmas/extras/away.js'; s=open(p).read()
r("//   A.go(place, { done })         true if you're on your way. Then place.here(A) (put the people where you want them: A.stand, A.sit), and done()",
"""//   A.go(place, { done, wait })   true if you're on your way. Then place.here(A) (put the people where you want them: A.stand, A.sit), and done()
//                                 (wait: it isn't quite made yet. Asked once it's dark, every picture: the place, null (not yet: it stays dark), or false (it's not coming: the light's back, and you've gone nowhere))""")
r("//   await A.prepare(place)        in your load(): ground, solid things and shaders all worked out ahead, so nothing stops when you go","//   await A.prepare(place, breath)  in your load(): ground, solid things and shaders all worked out ahead, so nothing stops when you go (breath: asked now and then, to stop for the next picture)")
r("HOLD = 0.12, BACK = 0.55;      // (seconds: down to dark, dark, and up again)","HOLD = 0.12, BACK = 0.55, LONG = 15;      // (seconds: down to dark, dark, and up again. LONG: as long as it'll ever wait in the dark)")
r("  async prepare(P) {","  async prepare(P, breath = () => {}) {")
r("    F.nav = new NavGrid({ bounds, blockers });","    await breath(); F.nav = new NavGrid({ bounds, blockers }); await breath();")
r("  go(P, { done } = {}) {\n    if (!P || !P.ready || this.on","  go(P, { done, wait } = {}) {\n    if ((!wait && !(P && P.ready)) || this.on")
r("this.cover(() => { this.busy = false; try { this.leave(P); }","this.cover(() => { this.busy = false; if (wait && !(P = wait())) return; try { this.leave(P); }")
r("if (done) done(); }); return true;\n  }\n  // (one thing","if (done) done(); }, wait && (() => wait() === null)); return true;\n  }\n  // (one thing")
r("""  cover(fn) {
    if (this.xr) { const T = this.todo = { fn }; this.E.o.app.comfort.blink(() => { if (this.todo !== T) return; this.todo = null; fn(); }, { out: OUT, hold: HOLD, back: BACK }); return; }
    this.todo = { fn, t: 0 };
  }""","""  cover(fn, hold = null) {      // (hold(): true, and it stays dark)
    if (this.xr) { const T = this.todo = { fn, hold, s: 0 }; this.E.o.app.comfort.blink(() => { if (this.todo !== T) return; if (hold && hold()) { T.dark = true; return; } this.todo = null; fn(); }, { out: OUT, hold: HOLD, back: BACK }); return; }
    this.todo = { fn, hold, s: 0, t: 0 };
  }""")
r("    const T = this.todo; if (T && T.t !== undefined) { T.t += dt; if (T.t < OUT) this.dim(T.t / OUT); else if (T.fn) { this.dim(1); const f","    const T = this.todo; if (T && T.dark) { this.E.o.app.comfort.cut({ hold: T.hold() ? 0.3 : HOLD, back: BACK }); if ((T.s += dt) > LONG || !T.hold()) { this.todo = null; T.fn(); } }\n    if (T && T.t !== undefined) { T.t += dt; if (T.t < OUT) this.dim(T.t / OUT); else if (T.fn && T.hold && T.hold() && (T.s += dt) < LONG) { this.dim(1); T.t = OUT; } else if (T.fn) { this.dim(1); const f")
open(p,'w').write(s)
