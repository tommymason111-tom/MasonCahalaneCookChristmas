import re,sys
p='js/xmas/dream/guns_look.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r("H.m = new THREE.Matrix4().makeBasis(H.a, H.n, H.f).setPosition(H.at); }",
  "H.m = new THREE.Matrix4().makeBasis(H.a, H.n, H.f).setPosition(H.at);\n  // (and the other way about, for whoever's got it in their left hand: the same grip in a mirror. at2: where the middle of the fist goes)\n  const flip = (v) => V(-v.x, v.y, v.z), a = flip(H.a), f = flip(H.f); H.at2 = flip(H.at); H.m2 = new THREE.Matrix4().makeBasis(a, s === 'left' ? V().crossVectors(f, a) : V().crossVectors(a, f), f).setPosition(H.at2); }")
r("// the drawn hand's own root,","// (as: which of HOLD's two that hand's doing: 'right' has hold of its grip, 'left' helps. Its own side, unless it's the left hand that's got the gun)\n// the drawn hand's own root,")
r("export function handOn(root, side, gun, k = 1) {\n  const H = HOLD[gun.id][side]; if (!H || !root) return false; _m.copy(gun.root.matrixWorld).multiply(H.m).multiply(INV[side]);",
  "export function handOn(root, side, gun, k = 1, as = side) {\n  const H = HOLD[gun.id][as]; if (!H || !root) return false; _m.copy(gun.root.matrixWorld).multiply(as === side ? H.m : H.m2).multiply(INV[side]);")
r("export function poseOf(id, side, pull = 0) { const H = HOLD[inner(id)][side], P = _pose[side]; Object.assign(P, H.curl); if (side === 'right')",
  "export function poseOf(id, side, pull = 0, as = side) { const H = HOLD[inner(id)][as], P = _pose[side]; Object.assign(P, H.curl); if (as === 'right')")
r("export function thumb(hand, side) {\n  const D = THUMB[side],","export function thumb(hand, side, as = side) {\n  const D = THUMB[as],")
open(p,'w').write(s)

p='js/xmas/dream/guns.js'; s=open(p).read()
r("//   always in your RIGHT hand, and the RIGHT trigger fires, whichever it is. Your left hand helps with the long ones when it's by them; the minigun needs it.",
  "//   it's in the hand you took it with, and that hand's trigger fires, whichever it is. Bring your other hand to its grip and squeeze, and it's in that one. The hand that hasn't got it helps with the long ones when it's by them;\n//   the minigun needs it. (Off the weapon wheel, they come to your RIGHT hand)")
r("this.said = this.said || {}; }\n  get p()","this.said = this.said || {}; this.main = 'right'; this.passing = false; this.byT = 0; }\n  // (main: the hand it's in. helper: the other one)\n  get helper() { return this.main === 'right' ? 'left' : 'right'; }\n  get p()")
r("give(id, h = null) { if (!RULES[id]) return; if (!this.isReady) { (this.want = this.want || []).push(id); return; } this.all(); if (this.can(id)) this.hold(id); else { this.away_ = id; this.change(); } }",
  "give(id, h = null, from = null) { if (!RULES[id]) return; if (!this.isReady) { (this.want = this.want || []).push(id); return; } this.all(); const s = h && h.handedness || 'right'; if (this.can(id)) this.hold(id, from, s); else { this.away_ = id; this.awayS = s; this.change(); } }      // (h: the hand that's taken it. from: { p, q } where it was, for it to come from)")
r("  hold(id, from = null) {\n    const p = this.p; if (this.holding === id) { this.sfx.play('take', null, 0.4); return; } if (this.holding) this.put(this.holding); this.empty();",
  "  // (side: which hand it's to go in. The one that's got one already, else your right)\n  hold(id, from = null, side = null) {\n    const p = this.p; side = this.xr ? side || (this.holding ? this.main : 'right') : 'right'; if (this.holding === id) { if (side !== this.main) this.pass(side); else this.sfx.play('take', null, 0.4); return; } if (this.holding) this.put(this.holding); if (side !== this.main) this.swap(side); this.passing = false; this.empty();")
r("this.sfx.play('take', null, 0.55); const h = this.hand('right'); if (h && h.pulse) h.pulse(0.6, 70);","this.sfx.play('take', null, 0.55); const h = this.hand(this.main); if (h && h.pulse) h.pulse(0.6, 70);")
r("  // (whatever was in that hand: put down first)\n  empty() { const p = this.p, L = this.d.o.loose; if (this.xr) { const h = this.hand('right');",
"""  swap(side) { this.main = side; this.free('left'); this.free('right'); this.left = false; this.two = 0; this.pumpAt = null; }
  // ACROSS TO YOUR OTHER HAND. It's never let go of: it points where that hand points, and that hand's trigger fires it, from the very next picture. What you see of it slides over in a tenth of a second
  pass(side) {
    if (!this.holding || !this.xr || side === this.main) return; const r = this.G[this.holding].root, was = this.hand(this.main), F = this.from = this.from || { p: V(), q: new THREE.Quaternion() }; r.updateWorldMatrix(true, false); r.matrixWorld.decompose(F.p, F.q, _s);
    this.swap(side); this.empty(); this.fly = 0; this.draw = 1; this.passing = true; this.trig = false; this.wait = true; this.pull = 0; this.cool = Math.max(0, this.cool); this.sight.fresh = true; this.sfx.play('take', null, 0.4, 1.15); const h = this.hand(side); if (h && h.pulse) h.pulse(0.6, 60); if (was && was.pulse) was.pulse(0.25, 30); }
  // is that hand (the one that hasn't got it) by its grip, with nothing in it? (A short one, anywhere along it: there's nowhere else on those to have hold of)
  across(h) {
    if (!this.holding || !this.xr || !h || !h.tracked || h.handedness === this.main || h.held || h.heldPart || h.remoteGrab || h.door || (h.extra && !h.extra.gun)) return false; const G = this.G[this.holding], long = !!LOOK.HOLD[G.id].left; if (h.isHand) _f.copy(h.palm); else fist(h, _f);
    G.root.updateWorldMatrix(true, false); _e.copy(_f).applyMatrix4(_m.copy(G.root.matrixWorld).invert()); const z = _e.z - clamp(_e.z, long ? -0.04 : -0.20, 0.03), y = _e.y - clamp(_e.y, -0.03, 0.06); if (Math.hypot(_e.x, y, z) > PASS) return false; return !long || !this.left && _e.length() < this.near2(h); }
  // (whatever was in that hand: put down first)
  empty() { const p = this.p, L = this.d.o.loose; if (this.xr) { const h = this.hand(this.main);""")
r("const NEAR = 0.17, LET = 0.30, RANGE = 170;","const NEAR = 0.17, LET = 0.30, PASS = 0.155, RANGE = 170;")
r("(how near its place on a long gun your left hand helps from, and how far off it lets go again)","(how near its place on a long gun your other hand helps from, and how far off it lets go again. PASS: how near its grip that hand has it off you from)")
r("none() { if (!this.holding) return; this.put(this.holding); this.holding = null; this.trig = false; this.aim(false); this.free('right'); this.free('left'); this.left = false; this.two = 0; this.sight.none(); this.change(); }",
  "none() { if (!this.holding) return; this.put(this.holding); this.holding = null; this.trig = false; this.aim(false); this.free('right'); this.free('left'); this.left = this.passing = false; this.two = 0; this.main = 'right'; this.sight.none(); this.change(); }")
r("else if (id !== this.holding && this.can(id)) this.hold(id); }\n  buzz","else if (id !== this.holding && this.can(id)) this.hold(id, null, 'right'); }\n  buzz")
r("busy(h) { return !!(h && this.xr && ((this.holding && (h.handedness === 'right' || this.left)) || (h.handedness === 'right' && this.wheel && this.wheel.open))); }",
  "busy(h) { return !!(h && this.xr && ((this.holding && (h.handedness === this.main || this.left)) || this.wheels(h))); }\n  wheels(h) { return h.handedness === 'right' && !!this.wheel && this.wheel.open; }      // (the weapon wheel's always your right hand's: B's on that one)")
r("  grab(q) { const id = q.id;","  grab(q, h = null) { const id = q.id, side = h && h.handedness || null;")
r("if (this.holding === id) { this.sfx.play('take', null, 0.55); return; } this.hold(id, FROM); }","if (this.holding === id && (!side || side === this.main)) { this.sfx.play('take', null, 0.55); return; } this.hold(id, FROM, side); }")
r("if (!this.live || !this.xr || this.p.menuLock || !h) return false; const mine = this.busy(h) && h.handedness === 'right'; if (h.ctrl && !(mine && k === 'sel')) { const q = this.pointed(this.ray(h)); if (q) { this.grab(q); return true; } } if (mine) return true;\n    if (h.handedness === 'left' && this.holding) {",
  "if (!this.live || !this.xr || this.p.menuLock || !h) return false; const mine = this.wheels(h) || (!!this.holding && h.handedness === this.main); if (!mine && (k === 'sq' || h.isHand) && this.across(h)) { this.pass(h.handedness); return true; } if (h.ctrl && !(mine && k === 'sel')) { const q = this.pointed(this.ray(h)); if (q) { this.grab(q, h); return true; } } if (mine) return true;\n    if (this.holding) {")
r("if (inn && this.holding) { const id = this.holding; this.none(); this.away_ = id; this.no(); }","if (inn && this.holding) { const id = this.holding, s = this.main; this.none(); this.away_ = id; this.awayS = s; this.no(); }")
r("xr ? (h && h.isHand ? 'Pinch with your left hand to change guns'","xr ? (h && h.isHand ? `Pinch with your ${this.helper} hand to change guns`")
r("const h = xr && this.hand('right'); this.say('wheel'","const h = xr && this.hand(this.main); this.say('wheel'")
r("const id = this.holding; this.none(); const o = this.have.find(q => this.can(q)); if (o && live) this.hold(o); this.away_ = id; }","const id = this.holding, s = this.main; this.none(); const o = this.have.find(q => this.can(q)); if (o && live) this.hold(o, null, s); this.away_ = id; this.awayS = s; }")
r("const id = this.away_; if (this.have.includes(id) && id !== this.holding) this.hold(id); this.away_ = null; }","const id = this.away_; if (this.have.includes(id) && id !== this.holding) this.hold(id, null, this.holding ? null : this.awayS); this.away_ = this.awayS = null; }")
r("h = xr ? this.hand('right') : null, choosing = this.wheel.open && xr, seen","h = xr ? this.hand(this.main) : null, choosing = this.wheel.open && xr && this.main === 'right', seen")
r("if (xr) this.pad(h, dt, lock); else if (lock)","if (xr) { this.pad(h, dt, lock); if (this.main !== 'right') this.idle(this.hand('right')); this.offer(dt, lock || this.wheel.open); } else if (lock)")
r("  // the headset's right hand: the trigger, B (the weapon wheel), the stick up and down (the next one, and the one before)\n","  // your other hand's by its grip: a tick in it, and (the once) what that's for\n  offer(dt, lock) { const h = this.hand(this.helper), on = !lock && this.fly >= 1 && this.across(h); if (!on) { this.byT = 0; return; } if (!this.byT && h.pulse) h.pulse(0.2, 25); this.byT += dt; if (this.byT > 0.5) this.say('pass', h.isHand ? 'Pinch here to have it in this hand' : 'Squeeze the grip here to have it in this hand', 1e9); }\n  // the hand it's in: the trigger; and your right hand's B (the weapon wheel), and its stick up and down (the next one, and the one before). (In your left, that stick's what you walk with)\n")
r("if (this.round(h, b, v)) { this.trig","const right = this.main === 'right'; if (right && this.round(h, b, v)) { this.trig")
r("if (!b) return; const ax = g.axes","if (!b || !right) return; const ax = g.axes")
r("if (this.xr && W && W.manual) this.say('pedals', 'Right trigger fires now: the left stick is go and stop', 600); }","if (this.xr && W && W.manual) this.say('pedals', `${this.main === 'right' ? 'Right' : 'Left'} trigger fires now: the left stick is go and stop`, 600); }")
r("return _f.distanceTo(_e.copy(H.at).setZ(H.at.z + (G.id","return _f.distanceTo(_e.copy(this.main === 'right' ? H.at : H.at2).setZ(H.at.z + (G.id")
r("this.fly = Math.min(1, this.fly + dt / 0.26);","this.fly = Math.min(1, this.fly + dt / (this.passing ? 0.12 : 0.26)); if (this.fly >= 1) this.passing = false;")
r("// the left hand, by where it goes: it helps, and the thing points along the line from one to the other\n      const H = LOOK.HOLD[G.id].left, L = H && this.hand('left'), ok","// the other hand, by where it goes: it helps, and the thing points along the line from one to the other\n      const H = LOOK.HOLD[G.id].left, at = H && (this.main === 'right' ? H.at : H.at2), L = H && this.hand(this.helper), ok")
r("!this.driving; if (!ok && this.left) this.free('left'), this.left = false;","!this.driving; if (!ok && this.left) this.left = false, this.free(this.helper);")
r("_e.copy(H.at).applyMatrix4(root.matrixWorld); const d = _f.distanceTo(_e); _b.copy(H.at).applyQuaternion(_q)","_e.copy(at).applyMatrix4(root.matrixWorld); const d = _f.distanceTo(_e); _b.copy(at).applyQuaternion(_q)")
r("far > H.at.length() + LET || far < 0.08) { this.left = false; this.free('left'); }","far > at.length() + LET || far < 0.08) { this.left = false; this.free(this.helper); }")
r("on = this.trig && !lock && this.fly >= 1 && !(xr && this.wheel.open);","up = this.wheel.open && !(xr && this.main !== 'right'), there = this.fly >= 1 || this.passing, on = this.trig && !lock && there && !(xr && up);")
r("this.say('both', 'Both hands! Hold its top handle with your left', 5);","this.say('both', `Both hands! Hold its top handle with your ${this.helper}`, 5);")
r("for (const q of [h, this.left && this.hand('left')])","for (const q of [h, this.left && this.hand(this.helper)])")
r("const up = on && both; this.w = clamp(this.w + (up ? dt / 0.55 : -dt / 1.1), 0, 1);","const turn = on && both; this.w = clamp(this.w + (turn ? dt / 0.55 : -dt / 1.1), 0, 1);")
r("if (up && this.w > 0.86 && this.cool <= 0) this.shoot(G, h);","if (turn && this.w > 0.86 && this.cool <= 0) this.shoot(G, h);")
r("if (lock || this.fly < 1 || this.stowed || this.wheel.open) this.sight.none();","if (lock || !there || this.stowed || up) this.sight.none();")
r("if (this.left) { const L = this.hand('left'); if (L && L.pulse) L.pulse(R.buzz[0] * 0.7, R.buzz[1]); }","if (this.left) { const L = this.hand(this.helper); if (L && L.pulse) L.pulse(R.buzz[0] * 0.7, R.buzz[1]); }")
r("const h = this.xr && this.hand('right'); if (h && h.pulse) h.pulse(0.35, 25);","const h = this.xr && this.hand(this.main); if (h && h.pulse) h.pulse(0.35, 25);")
r("if (this.xr) { const h = this.hand('right'); if (h && h.pulse) h.pulse(0.4, 35); }","if (this.xr) { const h = this.hand(this.main); if (h && h.pulse) h.pulse(0.4, 35); }")
r("the shotgun's pump: your own left hand, if","the shotgun's pump: your own other hand, if")
r("const L = this.xr && this.left ? this.hand('left') : null, open","const L = this.xr && this.left ? this.hand(this.helper) : null, open")
r("if (h.ctrlHand && !h.isHand) this.wrap(h.ctrlHand, 'right', G, dt); const L = this.left && this.hand('left'); if (L && L.ctrlHand && !L.isHand) this.wrap(L.ctrlHand, 'left', G, dt); else if (!this.left) this.free('left'); return; }",
  "const o = this.helper; if (h.ctrlHand && !h.isHand) this.wrap(h.ctrlHand, this.main, G, dt); const L = this.left && this.hand(o); if (L && L.ctrlHand && !L.isHand) this.wrap(L.ctrlHand, o, G, dt); else if (!this.left) this.free(o); return; }")
r("const P = LOOK.poseOf(G.id, side, G.trig),","const as = side === this.main ? 'right' : 'left', P = LOOK.poseOf(G.id, side, G.trig, as),")
r("if (G.id === 'shotgun' && side === 'left' && G.slide > 0)","if (G.id === 'shotgun' && as === 'left' && G.slide > 0)")
r("LOOK.handOn(m.root, side, G, ease(S.k)); r.matrixWorld.copy(_m); } else LOOK.handOn(m.root, side, G, ease(S.k)); LOOK.thumb(m, side); }","LOOK.handOn(m.root, side, G, ease(S.k), as); r.matrixWorld.copy(_m); } else LOOK.handOn(m.root, side, G, ease(S.k), as); LOOK.thumb(m, side, as); }")
r("!(side === 'right' && this.holding && this.xr","!(side === this.main && this.holding && this.xr")
open(p,'w').write(s)
