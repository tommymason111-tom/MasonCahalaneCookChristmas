def ed(p, L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1, (p, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('js/xmas/main.js',[("extras.by.mincepie.small ?","extras.by.mincepie.phase === 'small' ?")])
ed('js/xmas/hud.js',[("""▶ Back to Nan's</button>\n""","""▶ Back to Nan's</button>\n        <button data-p="big" hidden>🥧 Go back to normal size</button>\n""")])
P='js/xmas/extras/mincepie.js'
s=open(P).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("RING = 0.02, TAU","RING = 0.02, DOWN = 1.5, UP = 1.5, TAU")
r("extras: main.js)" if "extras: main.js)" in s else "down there: main.js)","down there: main.js. DOWN, UP: how long it takes)")
r("import { plate, note, dust, lost, sacking, PLATE, DUST }","import { plate, note, dust, edge, lost, sacking, PLATE, DUST }")
# load: edge + strip
r("    await this.E.ready(G); g.scene.add(G); G.updateMatrixWorld(true); this.scan = this.look(); }",
"""    this.dish = P.clone(); this.dish.visible = false; G.add(this.dish); const U = this.E.o.app && this.E.o.app.ui; this.rim = U ? edge() : null; if (this.rim) G.add(this.rim);      // (dish: the plate under the massive one. rim: a headset's, round the edge of what you see while you change)
    await this.E.ready(G); if (this.E.dead) return; g.scene.add(G); if (this.rim) this.E.o.camera.add(this.rim); G.updateMatrixWorld(true); this.scan = this.look();
    if (U && U.made) { if (!U.more) { const c = U.strip('Go back to normal size', 'again', '#7a2a5a', () => U.wee && U.wee.normal(), () => U.wee && U.wee.phase === 'small'); U.warm(); await this.E.ready(U.pause.root); } if (!this.E.dead) U.wee = this; } }""")
# floor: dish
r("  floor(x, z) { const R = this.E.g.room; return (R.floorTop ? R.floorTop(x, z) : R.floorAt ? R.floorAt(x, z) : 0) || 0; }",
"  floor(x, z) { const R = this.E.g.room, S = this.big && this.spot, d = S ? Math.hypot(x - S.x, z - S.z) : 9; return d < PLATE.r ? S.y + 0.0135 * clamp((PLATE.r - d) / 0.022, 0, 1) - (d < PLATE.r - 0.028 ? 0.004 : 0) : (R.floorTop ? R.floorTop(x, z) : R.floorAt ? R.floorAt(x, z) : 0) || 0; }")
r("top: S.y }); this.big = it; }","top: S.y + PLATE.top }); this.big = it; this.dish.position.set(S.x, S.y, S.z); this.dish.updateMatrixWorld(true); this.dish.visible = true; }")
r("noBig() { const it = this.big; this.big = null;","noBig() { const it = this.big; this.big = null; if (this.dish) this.dish.visible = false;")
r("if (it === this.big) this.big = null; this.normal(); }","this.normal(); }")
# normal
r("""  normal() { if (this.phase) this.E.stop(this); }
""","""  normal() {
    if (this.phase === 'wait' || this.phase === 'going') return this.E.stop(this); if (this.phase !== 'small') return; const P = this.P, xr = this.was, s = this.safe, S = this.E.g.solid, f = this.fy, far = Math.hypot(s.x - this.x, s.z - this.z);
    this.hands.back(); P.noGrab = true; this.phase = 'up'; this.v0 = this.v; this.st = 0; this.ceil = 0; this.from = { x: this.x, z: this.z, y: f }; this.shift = { x: 0, z: 0 }; P.stride = 0; P.jumpY = P.jumpV = P.hopY = 0; this.glow = 1;
    // (under the sofa, or somewhere a full-size person couldn't stand: out to the nearest place they could, first. In a headset that's a soft blink)
    _a.set(this.x, f + 0.03, this.z); _b.set(this.x, f + 3, this.z); let shut = far > 0.7 || S.hits(_a, _b, 1.9); if (!shut && far > 0.02) { _b.set(s.x, f + 0.03, s.z); shut = S.hits(_a, _b, far); } this.out = false;
    if (shut) { const go = () => { if (this.phase === 'up' && !this.out) { this.out = true; this.move(s.x - this.x, s.z - this.z); this.from = { x: s.x, z: s.z, y: this.fy = this.floor(s.x, s.z) }; this.size(this.v); } }; if (xr) { this.st = -0.32; this.go2 = go; this.E.o.app.comfort.blink(go, { out: 0.14, hold: 0.08, back: 0.3 }); } else go(); }
    sfx('magic_up', null, 0.6); for (const h of P.hands || []) if (h.pulse && h.tracked) h.pulse(0.4, 200); }
  move(dx, dz) { const r = this.P.rig; r.position.x += dx; r.position.z += dz; this.x += dx; this.z += dz; r.updateMatrixWorld(true); }
""")
r("""{ far: 0 }""","") if "{ far: 0 }" in s else None
# shrink
r("this.keep = { near: cam.near, camLift: P.camLift || 0 };","this.keep = { near: cam.near, camLift: P.camLift || 0, noGrab: P.noGrab }; P.noGrab = true;")
r("P.ring = RING; P.clampHead = () => this.walk(); rush.giant = 0.72; this.doorT = 0;","P.clampHead = () => this.walk(); this.doorT = 0; this.ringT = 0;")
r("this.ceil = 0; this.size(xr ? this.small : 1); this.puff = 1.1; this.ui(); this.about(); this.hands.start(); this.putBig(); }","this.ceil = 0; this.glow = 1; this.size(1); this.about(); this.putBig(); for (const h of P.hands || []) if (h.pulse && h.tracked) h.pulse(0.4, 200); }")
r("""    const P = this.P, cam = this.E.o.camera; this.v = v; P.setScale(v);""","""    const P = this.P, cam = this.E.o.camera; this.v = v; P.setScale(v); rush.giant = 1 - 0.28 * clamp(Math.log(v) / Math.log(this.small), 0, 1);""")
r("n = Math.max(NEAR, this.keep.near * v);","n = Math.max(NEAR, this.keep.near * Math.pow(2, Math.ceil(Math.log2(v) - 1e-6)) * (v < 1 ? 0.5 : 1));")
r("P.stride = v * (1 + (this.was ? 1.2 : 1.8) * (1 - v));","if (this.phase === 'small') P.stride = v * (1 + (this.was ? 1.2 : 1.8) * (1 - v));")
# grow
r("this.hands.back(); this.noBig(); this.ringT = 1; delete P.clampHead;","this.hands.back(); this.noBig(); P.noGrab = this.keep.noGrab; this.ringT = 1; P.ring = P.ring ?? RING; delete P.clampHead;")
r("  grow() {\n    const E = this.E,","  // (soft: you've just grown, a bit at a time, and you're stood where you ought to be already)\n  grow(soft) {\n    const E = this.E,")
r("P.rig.position.x += s.x - _a.x; P.rig.position.z += s.z - _a.z; P.rig.position.y = f + lift;","if (!soft) { P.rig.position.x += s.x - _a.x; P.rig.position.z += s.z - _a.z; } P.rig.position.y = f + lift;")
r("P.resetHandHistory(); this.ui(); return v; }","P.resetHandHistory(); this.ui(); }")
a=s.index("  off() {\n"); b=s.index("  reset() {")
s=s[:a]+"""  off() {
    const was = this.phase === 'small' || this.phase === 'up', soft = this.phase === 'up' && this.st >= UP, E = this.E; this.phase = null; this.go2 = null; this.hem(0); this.glow = 0; if (this.dust) this.dust.visible = false; if (!was) return; this.grow(soft); if (E.dead || E.calm) return;
    this.homeT = 1.4; if (soft) { this.tail = 0.6; return; } if (this.xr) E.o.app.comfort.cut({ hold: 0.1, back: 0.4 }); sfx('magic_up', null, 0.6); }
"""+s[b:]
r("this.t = 0; this.puff = 0; this.homeT = 0; if (this.grew) { this.grew = null; this.P.camLift = 0; } if","this.t = 0; this.tail = 0; this.homeT = 0; if")
r("dispose() { this.off(); this.reset(); const G = this.group;","dispose() { this.off(); this.reset(); const G = this.group, U = this.E.o.app && this.E.o.app.ui; if (U && U.wee === this) U.wee = null; if (this.rim) { this.rim.removeFromParent(); this.rim.geometry.dispose(); this.rim.material.dispose(); this.rim = null; }")
r("this.grew = null; this.puff = 0; this.scan = null;","this.tail = 0; this.glow = 0; this.rim = null; this.scan = null;")
r("this.said_n = 0; this.grew = null; if (P.seated)","this.words = 0; if (P.seated)")
# walk: not while 'up'
# update
a=s.index("    if (this.grew) {"); b=s.index("    if (this.pound && Math.hypot")
s=s[:a]+"""    if (this.ringT > 0 && !this.phase) { this.ringT -= dt; if (this.ringT <= 0) delete P.ring; else P.ring = RING + (0.45 - RING) * (1 - this.ringT); }      // (whoever's stood where you've come back up steps aside: they aren't shoved)
    if (!this.phase) { if (this.tail > 0) { this.tail -= dt; this.sprinkle(dt, Math.max(0, this.tail / 0.6), 0); } else if (this.dust.visible) this.dust.visible = false; return; }
    if (this.phase === 'wait') { if (P.seat || P.seatAnim) return; this.phase = 'going'; this.shrink(); return; }
    if (this.phase === 'going') return; if (this.xr !== this.was) { E.stop(this); return; }      // (the headset's just gone on, or come off)
    const xr = this.was; this.st += dt; if (this.phase === 'up') { this.rise(dt); return; }
    const u = Math.min(1, this.st / DOWN), going = u < 1 || this.v !== this.small; if (going) { this.size(u < 1 ? Math.exp(Math.log(this.small) * u * u * (3 - 2 * u)) : this.small); this.hem(u); this.sprinkle(dt, Math.min(1, u * 5, (1 - u) * 4 + 0.25), -1); if (u >= 1) { P.ring = RING; P.noGrab = this.keep.noGrab; P.resetHandHistory(); this.hands.start(); this.tail = 0.6; this.ui(); } else return; }
    if (this.tail > 0) { this.tail -= dt; this.sprinkle(dt, Math.max(0, this.tail / 0.6) * 0.25, -1); } else if (this.dust.visible) this.dust.visible = false;
    this.hands.update(dt); for (const c of this.hands.near) c.closeT = 0;      // (they don't get fed up of you being stood by them and walk off: they can hardly see you)
    if ((this.doorT -= dt) <= 0) { this.doorT = 0.4; this.about(); }
    if (this.big && !this.big.dead && !this.big.heldBy) { const p = this.big.pos, k = Math.max(0, Math.sin((this.t % 1.9) / 0.9 * Math.PI)) * (this.t % 1.9 < 0.9 ? 1 : 0), d = p.distanceTo(P.head); this.glint.visible = k > 0.01 && d > 0.25; if (this.glint.visible) { this.glint.position.set(p.x, p.y + 0.045, p.z); this.glint.material.opacity = k; this.glint.material.rotation = this.t * 0.8; this.glint.scale.setScalar(clamp(d * 0.06, 0.03, 0.16) * (0.6 + 0.4 * k)); } }      // (the massive one catches the light, so you can see it from the other side of the room)
    if ((this.sayT -= dt) < 0) { const n = ++this.words; this.sayT = n < 3 ? 6 + Math.random() * 2 : 16 + Math.random() * 10; this.chat(n > 2 && n % 2 ? CLUE : null); }
"""+s[b:]
a=s.index("  // golden dust:"); b=s.index("  chat(of) {")
s=s[:a]+"""  // back up you come: the same again backwards, over to where there's room for all of you as you go
  rise(dt) {
    const E = this.E, P = this.P, s = this.safe; if (this.st < 0) return; if (this.go2) { const g = this.go2; this.go2 = null; g(); } const u = Math.min(1, this.st / UP), v = Math.exp(Math.log(this.v0) * (1 - u * u * (3 - 2 * u))), k = (v - this.v0) / (1 - this.v0), x = (s.x - this.from.x) * k, z = (s.z - this.from.z) * k;
    this.move(x - this.shift.x, z - this.shift.z); this.shift.x = x; this.shift.z = z; const f1 = this.floor(s.x, s.z); this.fy = this.from.y + (f1 - this.from.y) * k; P.camLift = (P.camLift || 0) + (this.keep.camLift - (P.camLift || 0)) * Math.min(1, dt * 6); this.size(v); this.hem(u); this.sprinkle(dt, Math.min(1, u * 5, (1 - u) * 4 + 0.25), 1); if (u >= 1) E.stop(this); }
  // (a headset: the edge of what you can see goes softly dark while everything's growing round you, and comes back)
  hem(u) { const R = this.rim; if (!R) return; const k = this.was && this.phase ? Math.min(1, u * 4, (1 - u) * 4) : 0; R.visible = k > 0.01; R.material.opacity = k * 0.96; }
  // golden dust round and round you as you change: down with you, or up. k: how much of it there is. The last few go round your hands
  sprinkle(dt, k, way) {
    const P = this.P, D = this.dust; if (k <= 0.01) { D.visible = false; return; } D.visible = true; const v = P.scale, h = P.head, a = D.geometry.attributes.position, tall = Math.max(0.03, h.y - ((this.phase ? this.fy : P.floorY) || 0)) * 1.25; this.ph = (this.ph || 0) + dt * 3.2; const t = this.ph; D.material.size = 0.05 * v * (this.xr ? 1.7 : 1); D.material.opacity = k;
    const H = this.xr ? (P.hands || []).filter(q => q.tracked) : [], n = H.length ? DUST - 16 : DUST; for (let i = 0; i < DUST; i++) { const s = (i * 0.618034) % 1; if (i >= n) { const q = H[i % H.length].pos, w = i * 1.7 + t * (2.2 + (i % 3)); a.setXYZ(i, q.x + Math.cos(w) * 0.11 * v, q.y + Math.sin(w * 1.3 + i) * 0.09 * v, q.z + Math.sin(w) * 0.11 * v); continue; }
      const up = (((s + way * t * (0.16 + 0.05 * (i % 3))) % 1) + 1) % 1, g = i * 2.39996 + t * (1 + 0.25 * (i % 4)), r = (0.62 + 0.25 * Math.sin(i * 1.7 + t)) * v; a.setXYZ(i, h.x + Math.cos(g) * r, h.y - tall * 0.8 + up * tall, h.z + Math.sin(g) * r); } a.needsUpdate = true; }
"""+s[b:]
# spot for the massive pie
r("    this.lost.updateMatrixWorld(true); this.found = n; }","    this.lost.updateMatrixWorld(true); this.found = n; yield* this.place(); }\n"
"""  // where the massive one goes: on the floor by the tree, somewhere you can walk to, with room all round it, and not right by where you ate the other one
  * place() {
    const g = this.E.g, R = g.room, N = R.nav, S = g.solid, T = R.tree || this.at, A = this.at; if (!N) return; const L = [];
    for (let k = 0; k < N.free.length; k++) { if (!N.free[k]) continue; const c = N.center(k), d = Math.hypot(c.x - T.x, c.y - T.z), a = Math.hypot(c.x - A.x, c.y - A.z); if (d < 3.2 && d > 0.3) L.push([d + Math.max(0, 1.3 - a) * 4 + Math.max(0, a - 3) * 0.6, c.x, c.y]); } L.sort((a, b) => a[0] - b[0]); yield;
    const wide = (x, z) => { const f = this.floor(x, z); for (let i = 0; i < 10; i++) { const c = Math.cos(i * 0.6283), s = Math.sin(i * 0.6283); for (const y of [0.012, 0.05]) { _a.set(x, f + y, z); _b.set(x + c, f + y, z + s); if (S.hits(_a, _b, 0.15)) return false; } if (Math.abs(this.floor(x + c * 0.11, z + s * 0.11) - f) > 0.004) return false; } return !(R.loose || []).some(e => { const p = e.mesh && e.mesh.position; return p && Math.hypot(p.x - x, p.z - z) < (e.size || 0.2) * 0.6 + 0.12 && p.y < f + 0.6; }); };
    for (const [, x, z] of L.slice(0, 160)) { yield; if (!wide(x, z)) continue; const p = N.path(A.x, A.z, x, z); yield; if (!p || !p.length) continue; this.spot = { x, z, y: this.floor(x, z) }; return; } }""")
r("tiny: it isn't tidied up off the floor","tiny: it isn't tidied away off the floor")
s=s.replace(", HICS = [4.7, 3.8, 2.95, 2.15, 1.4, 0.7];",";")
open(P,'w').write(s)
H='js/xmas/extras/mincepie_shapes.js'; s=open(H).read()
r("""// the bottom of a sofa, as you'd""","""// the edge of what you can see in the headset, softly dark (your own camera carries it): clear in the middle, darker the further round. Only while you're changing size
export function edge() {
  const A = [24, 32, 42, 56, 80, 110], K = [0, 0.18, 0.62, 0.92, 1, 1], n = 40, p = [], c = [], t = []; for (let j = 0; j < A.length; j++) for (let i = 0; i <= n; i++) { const a = A[j] * Math.PI / 180, b = i / n * Math.PI * 2; p.push(Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), -Math.cos(a)); c.push(0.05, 0.03, 0.045, K[j]); if (j && i < n) { const q = j * (n + 1) + i, o = q - n - 1; t.push(o, q, o + 1, o + 1, q, q + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(t); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false; m.renderOrder = 8900; m.visible = false; m.name = 'pie edge'; return m; }

// the bottom of a sofa, as you'd""")
open(H,'w').write(s)
