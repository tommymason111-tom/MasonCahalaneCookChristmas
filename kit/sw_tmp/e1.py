p='js/xmas/hero/tinsel.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
a=s.index("// SWINGING: a reel"); b=s.index("import * as THREE")
s=s[:a]+"""// SWINGING: a reel of cord on each wrist, with a grab hook on the end of it. (hero.js says how a hero's made; the sums of the swinging are in tinsel_rope.js, what it looks like in tinsel_look.js, tying people up in tinsel_parcel.js)
//
//   SWING    point up and ahead and hold the trigger (hold SWING on a screen): the hook shoots out and catches, and you're swinging on it. Let go on the way up (your hand buzzes: now!) and on you fly; catch the next with
//            either hand. Squeeze the grip as well and you pull yourself in, and go quicker
//            What it catches: the nearest tall thing to where you're pointing (a tree, a lamp post, a roof). If there's nothing up there, a steel ring pops out of the sky and it catches on that. Either way the
//            swing's worked out from a good high point (tinsel_rope.js plan), so that it takes you over the roofs; a low thing's let go of, and the hook jumps up to a ring, as you come up to it
//   ZIP      point at any spot, near or far, and squeeze the grip: straight there, up and over whatever's between, and stood on top of it
//   CLIMB    hands on a wall and squeeze: tinsel_climb.js
//   FLIP     jump, in the air: up he goes again, head over heels with the cord whirling round him. (In a headset you never go over yourself, only the cord does; on a screen you see the whole world go round)
//   YANK     point at something to eat or drink, or lying about, and pull the trigger: it's whipped into your hand
//   GLUE     point anywhere downwards and pull the trigger: a ball of glue. Whoever's near when it bursts is stuck there a while (tinsel_more.js, and the yank, and roping a car)
//   ROPE     both arms straight out to the sides, and both triggers: cord all round the room, or round the car you're looking at
//   TIE UP   point at somebody and pull the trigger: round and round them it goes, and it's knotted at the front
// In the headset you're moved through the air smoothly and never turned or tipped.
"""+s[b:]
r("import { tinselGeo, ropeMat, coilMat, baubleGeo, baubleTex } from './tinsel_look.js';","import { cordGeo, ropeMat, coilMat, hookGeo, ringGeo, steelMat } from './tinsel_look.js'; import { Arms } from './arms.js'; import { POSES } from '../grips.js';")
r("(how fast the tinsel flies out, m/s;","(how fast the hook flies out, m/s;")
a=s.index("// one rope to look at:"); b=s.index("// the wind in your ears")
s=s[:a]+"""// one rope to look at: from the middle of a hand to wherever its hook's stuck, with a steel ring of its own for when that's the sky. Let go of, it stays stuck where it was shot: it swings there from its top end for a few
// seconds, then runs up into it and is gone. (One that's only been for a zip or to tie somebody up is wound back in to the wrist)
const HANG = 5, MANY = 5, FWD = V().set(0, 0, 1);
class Line {
  constructor(T) { const L = T.look; this.mat = ropeMat(); this.mesh = new THREE.Mesh(L.cord, this.mat); this.mesh.name = 'cord'; this.hook = new THREE.Mesh(L.hook, L.steel); this.hook.name = 'cord: hook'; this.ring = new THREE.Mesh(L.ring, L.steel); this.ring.name = 'cord: ring'; for (const m of this.all = [this.mesh, this.hook, this.ring]) { m.visible = false; m.userData.live = true; m.raycast = () => {}; } this.mesh.frustumCulled = false;
    this.out = this.wave = this.sag = 0; this.end = V(); this.tail = V(); this.v = V(); this.mode = ''; this.t = 0; this.hand = null; this.k = this.kv = 0; this.sky = false; this.caught = false; this.seed = Math.random() * 9; }
  get on() { return this.mode === 'held'; }
  get free() { return !this.mode && !this.ring.visible; }
  shoot(hand, to) { this.hand = hand; this.end.copy(to); this.out = 0.4; this.wave = 0.16; this.sag = 0; this.mode = 'held'; this.t = 0; this.mesh.visible = true; this.sky = this.caught = false; }
  // wound back in to the wrist
  drop() { if (this.mode === 'held') { this.mode = 'in'; this.t = 0.45; this.sky = false; } }
  // left where it's stuck
  leave(v, floor) { if (this.mode !== 'held') return; const U = this.mat.uniforms; this.tail.copy(U.uA.value); this.v.copy(v).multiplyScalar(0.5); this.mode = 'left'; this.t = HANG; this.L = Math.min(this.tail.distanceTo(this.end), Math.max(1, this.end.y - floor - 0.4)); }
  hide() { this.mode = ''; this.mesh.visible = this.hook.visible = false; this.sky = false; }
  gone() { this.hide(); this.ring.visible = false; this.k = 0; }
  // the ring pops out, or it's gone in again. (It faces you, and the hook's round the bottom of it)
  pop(at) { this.sky = true; this.kv = 9; this.ring.position.copy(at).y += RING * 0.93; this.ring.visible = true; if (this.hand) this.turn = Math.atan2(this.hand.palm.x - at.x, this.hand.palm.z - at.z); }
  update(dt, t, taut) { this.hang(dt, t); if (!this.mesh.visible) return; const U = this.mat.uniforms, h = this.hand; U.uT.value = t; if (this.mode !== 'left' && h) this.tail.copy(h.palm); let L = this.tail.distanceTo(this.end);
    if (this.mode === 'held') { if (this.out < L) this.out += SHOOT * dt; else { this.out = L + 1; if (!this.caught) { this.caught = true; if (this.onCatch) this.onCatch(this); } } this.wave *= Math.exp(-dt * (this.out < L ? 1 : 9)); this.sag += ((1 - taut) * Math.min(0.9, L * 0.05) - this.sag) * Math.min(1, dt * 8); }
    else if (this.mode === 'in') { this.t -= dt; this.out = Math.min(this.out, L) - Math.max(L * 2.4, 14) * dt; this.sag += dt * 5; if (this.t <= 0 || this.out < 0.3) { this.hide(); return; } }
    else { this.t -= dt; const v = this.v; v.y -= 15 * dt; v.multiplyScalar(Math.exp(-dt * 0.5)); this.tail.addScaledVector(v, dt); if (this.t < 0.7) this.L *= Math.exp(-dt * 7); _a.subVectors(this.tail, this.end); L = _a.length() || 1; if (L > this.L) { _a.divideScalar(L); this.tail.copy(this.end).addScaledVector(_a, this.L); const o = v.dot(_a); if (o > 0) v.addScaledVector(_a, -o); L = this.L; } this.out = L + 1; this.wave += (0.05 - this.wave) * Math.min(1, dt * 3); this.sag *= Math.exp(-dt * 6); if (this.t <= 0 || L < 0.12) { this.hide(); return; } }
    U.uA.value.copy(this.tail); U.uB.value.copy(this.end); U.uOut.value = this.out; U.uWave.value = this.wave < 0.002 ? 0 : this.wave; U.uSag.value = this.sag < 0.004 ? 0 : this.sag; this.claws(L, t, h); }
  // the hook, on the end of however much is out, pointing the way it went. (A little bigger a long way off, so that you can see it's caught)
  claws(L, t, h) { const k = this.hook, s = Math.min(this.out, L), u = s / Math.max(L, 0.05), w = this.mat.uniforms.uWave.value * Math.min(1, s * 0.4) * Math.min(1, (L - s) * 0.8); _a.subVectors(this.end, this.tail).normalize(); k.quaternion.setFromUnitVectors(FWD, _a); k.position.lerpVectors(this.tail, this.end, u); k.position.y -= this.sag * 4 * u * (1 - u); if (w > 0.001) { _b.set(0, 1, 0); if (Math.abs(_a.y) > 0.94) _b.set(1, 0, 0); _b.crossVectors(_a, _b).normalize(); _c.crossVectors(_b, _a); k.position.addScaledVector(_b, w * Math.sin(s * 1.7 - t * 38)).addScaledVector(_c, w * Math.cos(s * 1.35 - t * 31)); }
    const far = h ? k.position.distanceTo(h.palm) : 12; k.scale.setScalar(clamp(far * 0.14, 1, 2.6) * (this.mode === 'left' ? clamp(this.t / 0.5, 0.01, 1) : 1)); if (this.mode === 'held' && !this.caught) k.rotateZ(t * 21); k.position.addScaledVector(_a, -0.03 * k.scale.x); k.visible = true; }
  hang(dt, t) { const b = this.ring; if (!b.visible) return; if (this.sky) { this.kv += ((1 - this.k) * 190 - this.kv * 13) * dt; this.k = Math.max(0.01, this.k + this.kv * dt); } else { this.k -= dt * 4.5; if (this.k <= 0.02) { this.k = 0; b.visible = false; return; } } b.scale.setScalar(RING * this.k); b.rotation.set(Math.sin(t * 2.3 + this.seed) * 0.05, this.turn || 0, Math.sin(t * 1.9) * 0.06); }
}
const RING = 0.42;
"""+s[b:]
# the sounds
a=s.index("  bells(up = true"); b=s.index("  stop() { const A = this.on;")
s=s[:a]+"""  // the cord running out off the reel, or back on to it: a hiss, and the ratchet clicking
  reel(up = true, k = 1, n = 9) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t0 = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = B.noise; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(up ? 900 : 3200, t0); f.frequency.exponentialRampToValueAtTime(up ? 4200 : 800, t0 + 0.2); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.34 * k, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.26); src.connect(f); f.connect(g); g.connect(out); src.start(t0, Math.random() * 0.5); src.stop(t0 + 0.28);
    for (let i = 0; i < n; i++) { const e = i / n, t = t0 + (up ? e * e : e * (2 - e)) * 0.24, o = ctx.createOscillator(), q = ctx.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.012); q.gain.setValueAtTime(0.05 * k, t); q.gain.exponentialRampToValueAtTime(0.0004, t + 0.022); o.connect(q); q.connect(out); o.start(t); o.stop(t + 0.025); } }
  // the hook's bitten: a clank, further off the quieter
  clank(k = 1) { const B = fxBus(); if (!B) return; const { ctx, out } = B, t = ctx.currentTime; for (const [hz, a, d] of [[523, 0.16, 0.16], [1187, 0.13, 0.22], [2210, 0.09, 0.14], [3470, 0.05, 0.08]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz * 1.02, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.03); g.gain.setValueAtTime(a * k, t); g.gain.exponentialRampToValueAtTime(0.0004, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); } }
"""+s[b:]
s=s.replace("; and a run of little bells as the tinsel goes out","; the reel as the cord goes out; and the hook biting")
r("{ id: 'parcel', key: 'V', name: 'PARCEL', big: true, secs: 1.2, how: { vr: 'Point at somebody and pull the trigger', phone: 'Look at somebody and tap PARCEL'","{ id: 'parcel', key: 'V', name: 'TIE UP', big: true, secs: 1.2, how: { vr: 'Point at somebody and pull the trigger', phone: 'Look at somebody and tap TIE UP'")
r("name: 'BAUBLE BOMB'","name: 'GLUE BALL'")
r("{ id: 'dress', name: 'DRESS IT UP', key: 'H', secs: 2, how: { vr: 'Arms straight out to the sides, and both triggers: the room, or the car in front of you', phone: 'In a room, or looking at a parked car', pc: 'In a room, or looking at a parked car' } }","{ id: 'dress', name: 'ROPE IT', key: 'H', secs: 2, how: { vr: 'Arms straight out to the sides, and both triggers: cord all round the car in front of you, or the room', phone: 'Look at a parked car, or do it in a room', pc: 'Look at a parked car, or do it in a room' } }")
r("this.sound = new Sound();","this.sound = new Sound(); this.arms = new Arms(H); this.poses = { left: null, right: null };")
r("""this.geo = tinselGeo(2600, 90, 46); this.bg = baubleGeo(); this.bm = new THREE.MeshStandardMaterial({ map: this.bt = baubleTex(), roughness: 0.28, metalness: 0.35 }); this.lines = []; for (let i = 0; i < MANY; i++) { const l = new Line(this.geo, this.bg, this.bm); this.lines.push(l); S.add(l.mesh, l.bauble); }""","""this.look = { cord: cordGeo(130, 46), hook: hookGeo(), ring: ringGeo(), steel: steelMat() }; this.lines = []; for (let i = 0; i < MANY; i++) { const l = new Line(this); l.onCatch = (q) => { const d = q.end.distanceTo(H.eye); this.sound.clank(clamp(9 / (6 + d), 0.2, 1)); if (q.hand) H.buzz(q.hand, 0.7, 30); }; this.lines.push(l); S.add(...l.all); }""")
r("// where it'd go: a small ring of foil on the spot","// where it'd go: a small ring on the spot")
r("color: 0xdff7e8,","color: 0xf2f5f8,")
r("c.name = 'tinsel: the spot'","c.name = 'cord: the spot'"); r("m.name = 'tinsel: a flip'","m.name = 'cord: a flip'")
r("new THREE.Mesh(this.parcels.geo, this.hm = coilMat()); this.hm.uniforms.uTurns.value = 2.2;","new THREE.Mesh(this.parcels.geo, this.hm = coilMat()); this.hm.uniforms.uTurns.value = 2.2; this.hm.uniforms.uLong.value = 17; { const p = this.hm.uniforms.uP.value; for (let i = 0; i < p.length; i++) p[i] = 1.2; }")
r("all.add(...[this.lines[0].mesh, this.lines[0].bauble, this.mark, this.hoop]","all.add(...[...this.lines[0].all, this.mark, this.hoop]")
r("  on() { this.live = true; }","  on() { this.live = true; this.arms.on(); }")
r("for (const l of this.lines) { l.gone(); l.mesh.removeFromParent(); l.bauble.removeFromParent(); }","for (const l of this.lines) { l.gone(); for (const m of l.all) m.removeFromParent(); }")
r("  off() { this.live = false; this.let(true);","  off() { this.live = false; this.let(true); this.arms.off(); this.hold(null, null);")
r("for (const o of [this.geo, this.bg, this.bm, this.bt, this.mm, this.hm,","for (const o of [...Object.values(this.look || {}), this.mm, this.hm,")
r("this.sound.bells(true, 0.8, 7); for","this.sound.reel(true, 0.8); for")
r("U.uR.value.set(1.15, 1.35 + e * 0.5);","U.uGrow.value = e * 0.45;")
r("this.sound.bells(true); H.did('swing');","this.sound.reel(true); H.did('swing');")
r("this.sound.bells(false, 0.7);","this.sound.reel(false, 0.5);")
r("this.sound.bells(true, 1.2, 7);","this.sound.reel(true, 1.2, 14);")
r("it's low, or","it's low, or",0) if False else None
s=s.replace("the tinsel whips on up to a bauble)","the hook jumps on up to a ring)").replace("(both arms straight out to the sides is dressing the place:","(both arms straight out to the sides is roping the place:")
r("const it = this.more.thing(h.palm, h.aim); if (it) return this.more.yank(it, h);","const it = h.aim.y < 0.3 && this.more.thing(h.palm, h.aim); if (it) return this.more.yank(it, h);")
r("this.whirl(dt); this.aiming(dt);","this.whirl(dt); { const c = this.cur; this.hold(c[0] && c[0].on, c[1] && c[1].on); } this.aiming(dt);")
r("  // where a squeeze would zip you to,","""  // his hand's shut round the cord while it's out: on a screen it's up in front of you as well (arms.js), in a headset it's your own hand
  hold(l, r) { const P = this.H.g.player, Q = this.poses; if (!this.H.xr) this.arms.want(l ? 'rope' : null, r ? 'rope' : null); else this.arms.want(null, null); Q.left = l ? POSES.handle : null; Q.right = r ? POSES.handle : null; if (l || r) { if (!P.handPose) P.handPose = Q; } else if (P.handPose === Q) P.handPose = null; }
  // where a squeeze would zip you to,""")
import re
print([m.group(0) for m in re.finditer(r".{30}(?:tinsel|bauble|Tinsel|glitter|foil|bow\b).{20}",s) if '_' not in m.group(0)])
open(p,'w').write(s)
p='js/xmas/hero/arms.js'; s=open(p).read()
r("  sky: { at:","  rope: { at: V(0.115, -0.045, -0.44), arm: V(0.16, -0.95, 0.22), back: V(0.96, 0.1, 0.28), curl: POSES.handle },      // (a rope held overhead: swinging)\n  sky: { at:")
r("'fist' | 'palm' | 'sky' | null","'fist' | 'palm' | 'sky' | 'rope' | null")
open(p,'w').write(s)
