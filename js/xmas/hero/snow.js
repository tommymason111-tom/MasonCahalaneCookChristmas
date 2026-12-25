// VANISHING. (hero.js says how a hero's made; the smoke's in snow_look.js, the top hat in snow_hat.js, where you'd end up in spot.js, who you're pointing at in folk.js)
//
//   VANISH   point where you want to be and hold the trigger: there's a ring of smoke turning on the ground where you'll come out. Let go: gone in a big thick puff of it, and there in another. On top of a roof will do.
//            Three in a row, one straight after the other, and it's a HAT TRICK
//   SKIP     jump, in the air: a little vanish, on and up the way you're going, three of them before you've to land. He's quicker on his feet as well
//   SWAP     point at somebody and squeeze the grip: they're where you were and you're where they were
//   STEAL    point at something to eat, or anything lying about, and squeeze the grip: gone from there, and in your hand (snow_more.js, and the whirlwind)
//   WHIRL    both hands up in the air and both triggers: smoke all round the room, and everything's back where it lives
//   HAT      reach up to your head and squeeze: snow_hat.js
// In a headset it's one clean change of view: no rush, nothing goes dark, and you're still facing the same way.
import * as THREE from 'three'; import { picture } from '../../pace.js';
import { Smoke, billows, spotMat, trailGeo, trailMat } from './snow_look.js'; import { Hat } from './snow_hat.js'; import { Folk, thing } from './folk.js'; import { More } from './snow_more.js'; import { spot } from './spot.js';
import { fxBus } from '../../audio.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _go = V(), clamp = THREE.MathUtils.clamp;
const FAR = 60, ROW = 2.6, SKIPS = 3, QUICK = 1.3;

// (a deep whoomph you feel as much as hear: a big low drop, the air going out after it, and a bit of a rumble. up: he's just come out, so there's a breath in first)
function poof(k = 1, up = true) { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, wind = (type, f0, f1, at, secs, vol, q = 0.7) => { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), s = t + at; n.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, s); f.frequency.exponentialRampToValueAtTime(f1, s + secs); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol * k, s + 0.025); g.gain.exponentialRampToValueAtTime(0.001, s + secs); n.connect(f); f.connect(g); g.connect(out); n.start(s, Math.random() * 0.5); n.stop(s + secs + 0.02); };
  for (const [f0, f1, secs, vol] of [[92, 31, 0.62, 0.95], [148, 47, 0.3, 0.45]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + secs * 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * k, t + 0.018); g.gain.exponentialRampToValueAtTime(0.001, t + secs); o.connect(g); g.connect(out); o.start(t); o.stop(t + secs + 0.02); }
  wind('lowpass', 1100, 90, 0, 0.7, 0.85); wind('bandpass', up ? 260 : 900, up ? 900 : 200, 0.03, 0.5, 0.22, 0.9); }

export default class Snow {
  static info = { id: 'snow', moves: [
    { id: 'vanish', key: 'X', name: 'VANISH', big: true, hold: true, how: { vr: 'Point where you want to be, hold the trigger, and let go', phone: 'Hold VANISH, look where you want to be, and let go', pc: 'Hold X, look where you want to be, and let go' } },
    { id: 'swap', key: 'C', name: 'SWAP', big: true, secs: 1, how: { vr: 'Point at somebody and squeeze the grip', phone: 'Look at somebody and tap SWAP', pc: 'Look at somebody and press it' } },
    { id: 'hat', key: 'V', name: 'HAT', big: true, secs: 1, how: { vr: 'Reach up to your head and squeeze the grip. Then put your other hand in the hat, squeeze, and pull', phone: 'Tap HAT and see what comes out', pc: 'Press it and see what comes out' } },
    { id: 'steal', name: 'STEAL', key: 'B', how: { vr: 'Point at food, or anything lying about, and squeeze the grip', phone: 'Look at food, or anything lying about, and tap', pc: 'Look at food, or anything lying about, and press B' } },
    { id: 'storm', name: 'WHIRLWIND', key: 'G', secs: 3.5, how: { vr: 'Both hands up in the air and both triggers: everything goes back where it lives', phone: 'Tap, and everything goes back where it lives', pc: 'Press G, and everything goes back where it lives' } },
    { id: 'skip', press: false, name: 'SKIP', how: { vr: 'Press jump when you\'re in the air', phone: 'Tap JUMP when you\'re in the air', pc: 'Press Space when you\'re in the air' } }] };

  constructor(H) { this.H = H; this.B = H.body; this.t = 0; this.by = null; this.to = V(); this.good = false; this.row = 0; this.rowT = 0; this.skips = 0; this.look = 0; this.seen = null; this.smoke = null; this.hat = new Hat(H, this); this.folk = new Folk(H, 40); this.more = new More(H, this); this.up = [false, false]; this.held = []; this.trailT = 0; }
  async load() {
    await billows(); await picture(); if (this.H.dead) return; const S = this.H.g.scene, K = this.smoke = new Smoke(this.H.g); K.puff2 = (p) => K.billows(p, 13, 0.85, 1.15); S.add(K.mesh);
    this.mark = new THREE.Mesh(this.mg = new THREE.CircleGeometry(1, 48), this.mm = spotMat()); this.string = new THREE.Mesh(this.sg = trailGeo(), this.sm = trailMat()); for (const [m, n] of [[this.mark, 'the spot'], [this.string, 'the string']]) { m.name = 'vanishing: ' + n; m.visible = false; m.userData.live = true; m.raycast = () => {}; m.renderOrder = 10; S.add(m); } this.string.frustumCulled = false; this.mark.rotation.x = -Math.PI / 2;
    // (and one for whoever's about to be swapped)
    this.who = this.mark.clone(); this.who.scale.setScalar(0.55); this.who.visible = false; S.add(this.who);
    await picture(); await this.hat.build(); await picture(); const all = new THREE.Group(); for (const m of [K.mesh, this.mark, this.string]) { const q = new THREE.Mesh(m.geometry, m.material); q.frustumCulled = false; all.add(q); } await this.H.ready(all); all.clear(); }
  rest() { return this.hat.ready(); }      // (the smoke he goes in first; rest: what's in his hat, after it)
  on() { this.live = true; this.pace = this.H.g.player.speedMul; this.H.g.player.speedMul = QUICK; this.smoke.puff(this.B.pos, 1, true); poof(0.7); }
  off() { this.live = false; if (this.H.g.player.speedMul === QUICK) this.H.g.player.speedMul = this.pace || 1; this.by = null; for (const [c, t] of this.held) this.folk.free(c); this.held = []; this.hat.off(); this.more.off(); for (const m of [this.mark, this.string, this.who]) if (m) m.visible = false; if (this.smoke) { this.smoke.till = 0; this.smoke.mesh.visible = false; } }
  dispose() { this.hat.dispose(); for (const m of [this.mark, this.string, this.who]) if (m) m.removeFromParent(); for (const o of [this.mg, this.mm, this.sg, this.sm]) o && o.dispose(); if (this.smoke) this.smoke.dispose(); }

  press(h, k) {
    if (k === 'trigger') { const high = (q) => q.here && q.palm.y > this.H.eye.y + 0.12; if (high(h) && high(this.H.hands[1 - h.i]) && !this.hat.by) { this.up[h.i] = true; if (this.up[1 - h.i]) { this.up[0] = this.up[1] = false; this.more.storm(); } return true; } this.by = h; this.look = 0; this.find(); return true; } if (this.hat.dips(h)) return this.hat.pull(h); if (this.hat.reach(h)) return this.hat.doff(h); if (this.H.raid.now && this.H.raid.now.grip(h, h.palm, h.aim)) return true; const c = this.folk.aimed(h); if (c) return this.swap(c, h); const q = thing(this.H, h.palm, h.aim); return q ? this.more.steal(q, h) : false; }
  release(h, k) { if (k === 'trigger') this.up[h.i] = false; if (k === 'trigger') { if (this.by === h) { this.find(); this.by = null; if (this.good) this.vanish(this.to, h); else this.H.buzz(h, 0.15, 20); } } else { if (this.hat.by === h && this.H.raid.now && this.H.raid.now.hatOn(h, h.palm, h.aim, 0.25)) this.hat.put(true); this.hat.release(h); } }
  button(id, down) { const H = this.H, h = H.hands[1]; if (id === 'vanish') { if (down) { this.by = h; this.look = 0; this.find(); } else this.release(h, 'trigger'); return true; } if (id === 'skip') return down ? this.skip() : true; if (!down) return true; const Q = H.raid.now; if (Q && ((id === 'swap' && Q.swap(h, H.eye, H.look, 0.2)) || (id === 'steal' && Q.steal(h, H.eye, H.look, 0.2)) || (id === 'hat' && Q.hatOn(h, H.eye, H.look, 0.2)))) return true; if (id === 'swap') { const c = this.folk.aimed(h, H.eye, H.look, 0.3); return c ? this.swap(c, h) : false; } if (id === 'hat') return this.hat.tap(); if (id === 'steal') { const q = thing(H, H.eye, H.look, 14); return q ? this.more.steal(q, h) : !!(H.folk && H.folk.snatch(this.folk.aimed(h, H.eye, H.look, 0.3))); } if (id === 'storm') return this.more.storm(); return false; }

  // where it'd be, from where that hand's pointing now
  find() { const H = this.H, h = this.by; if (!h) return; const q = H.xr ? spot(H, h.palm, h.aim, FAR, this.to) : spot(H, H.eye, H.look, FAR, this.to); this.good = false; if (!q) return; const B = this.B, f = B.floor(q.x, q.z); if (q.y - f < 1) { _b.set(q.x, 0, q.z); H.g.player.lean.stop(_b, null); if (Math.hypot(_b.x - q.x, _b.z - q.z) < 3) { q.x = _b.x; q.z = _b.z; } } this.good = Math.hypot(q.x - B.pos.x, q.y - B.pos.y, q.z - B.pos.z) > 0.5; }

  // ---------------------------------------------------------------- gone, and there
  vanish(to, h = null, small = false) {
    const H = this.H, B = this.B, from = _a.copy(B.pos), v = _b.copy(B.vel); if (small) { this.smoke.puff(from, 0.62); B.place(to.x, to.y, to.z); B.vel.copy(v); this.smoke.puff(B.pos, 0.6, true); poof(0.45, true); return true; }
    const from0 = from.clone(); this.smoke.puff(from, 1.12); _go.copy(v); if (!B.jumpTo(to)) return false; if (B.own) { const h = Math.hypot(_go.x, _go.z), k = h > 3.2 ? 3.2 / h : 1; B.vel.set(_go.x * k, clamp(_go.y, -2, 3), _go.z * k); }      // (he comes out of it still going the way he was, a few steps' worth: not stood to attention)
    this.smoke.puff(B.pos, 1, true); this.row = this.rowT > 0 ? this.row + 1 : 1; this.rowT = ROW; this.skips = 0; poof(1, this.row % 2 > 0); if (h) H.buzz(h, 0.7, 60); H.did('vanish'); if (H.raid.now) H.raid.now.vanished(B.pos); if (H.cars) H.cars.bang(B.pos, 1.5, 0.5); if (H.folk) { H.folk.along(from0, B.pos); H.folk.hit(B.pos, null, 'kick', 1, { r: 1.25 }); }
    // (one, two, three)
    if (this.row === 3) { this.row = 0; this.rowT = 0; const l = Math.hypot(H.look.x, H.look.z) || 1; _a.set(H.eye.x + H.look.x / l * 2.4, H.eye.y + 0.35, H.eye.z + H.look.z / l * 2.4); if (H.g.words) H.g.words.show('HAT TRICK!', _a, '#efeaff', 0.5, 1.8); this.smoke.puff(_a.setY(_a.y - 1), 0.8); poof(0.6, true); for (const q of H.hands) H.buzz(q, 0.8, 120); H.say('combo'); } return true; }
  // on through the air
  jump(down) { if (!down || this.B.grounded || this.B.air === 'walk') return false; return this.skip(); }
  skip() {
    const H = this.H, B = this.B, P = B.pos; if (B.grounded || B.air === 'walk' || this.skips >= SKIPS) return false; const s = B.steer(V1), l = Math.hypot(H.look.x, H.look.z) || 1; if (s.length() < 0.3) s.set(H.look.x / l, 0, H.look.z / l); s.normalize(); let far = 4.6; _a.set(P.x, P.y + 1.2, P.z); const q = B.ray(_a, s, far + 0.4, HIT); if (q) far = Math.max(0, q.d - 0.5); let up = B.inside ? 0 : 1.5; if (up && B.ray(_a, UP, 2.4, HIT)) up = 0; to.set(P.x + s.x * far, P.y + up, P.z + s.z * far); const t = B.top(to.x, to.z); if (t > to.y) { if (t - to.y < 1.6) to.y = t + 0.05; else { to.x = P.x; to.z = P.z; } } this.skips++; const on = Math.min(14, Math.max(4.2, B.vel.x * s.x + B.vel.z * s.z)), rise = Math.max(3.4, Math.min(7, B.vel.y)); this.vanish(to, null, true); B.mode('swing'); B.vel.set(s.x * on, rise, s.z * on); H.did('skip'); return true; }

  // ---------------------------------------------------------------- you for them
  swap(c, h) {
    const H = this.H, B = this.B; if (!this.folk.ok(c)) return false; const R = c.rag.root, x = R.x, z = R.z; _a.copy(B.pos); const at = { x: _a.x, z: _a.z }; H.g.player.lean.stop(at, null); this.folk.take(c); this.smoke.puff(_a, 1.05); this.smoke.puff(_b.set(x, this.folk.ground(x, z), z), 1, true); if (!B.jumpTo(_b.set(x, this.folk.ground(x, z), z))) { this.folk.free(c); return false; } const y = Math.atan2(B.pos.x - at.x, B.pos.z - at.z); c.rag.placeAt(at.x, at.z, y); c.faceYaw = y; this.held.push([c, 3.2]); this.row = 0; poof(1, false); if (h) H.buzz(h, 0.7, 60);
    H.say('swap', { who: c }); H.did('swap'); return true; }

  update(dt) {
    const H = this.H, B = this.B; this.t += dt; this.rowT = Math.max(0, this.rowT - dt); if (B.grounded || !B.own) this.skips = 0; if (this.by && (!this.by.here)) this.by = null;
    if (this.by) { if ((this.look -= dt) <= 0) { this.look = 1 / 30; this.find(); } if (this.good && Math.random() < dt * 12) this.smoke.wisps(_a.copy(this.to).setY(this.to.y + 0.1), 1, 0.45, 0.5, 1); } const on = !!this.by && this.good, m = this.mark; m.visible = this.string.visible = on;
    if (on) { const d = this.to.distanceTo(H.eye), k = clamp(d * 0.085, 0.42, 2.2); m.position.set(this.to.x, this.to.y + 0.035, this.to.z); m.scale.setScalar(k); this.mm.uniforms.uT.value = this.sm.uniforms.uT.value = this.t; this.sm.uniforms.uA.value.copy(this.by.palm); if (!H.xr) this.sm.uniforms.uA.value.y -= 0.15; this.sm.uniforms.uB.value.copy(this.to); this.sm.uniforms.uUp.value = clamp(d * 0.09, 0.15, 2.5); }
    // (who a squeeze would swap: a ring of it at their feet)
    if ((this.whoT = (this.whoT || 0) - dt) <= 0) { this.whoT = 0.12; let c = null; if (!this.by) { if (H.xr) { for (const h of H.hands) if (!c && h.here && !h.full && h.out > 0.45 && !h.grip) c = this.folk.aimed(h); } else c = this.folk.aimed(H.hands[1], H.eye, H.look, 0.3); } this.seen = c; H.lit('swap', !!c); } const c = this.seen; this.who.visible = !!(c && c.rag && c.rag.mesh); if (this.who.visible) { this.who.position.set(c.rag.root.x, this.folk.ground(c.rag.root.x, c.rag.root.z) + 0.03, c.rag.root.z); this.mm.uniforms.uT.value = this.t; }
    for (let i = this.held.length - 1; i >= 0; i--) { const q = this.held[i], p = q[0]; q[1] -= dt; p.slapCool = 0.2; if (q[1] <= 0 || p.down || !p.rag || p.rag.mode !== 'anim' || p.state === 'grabbed') { this.held.splice(i, 1); this.folk.free(p); } else p.active = false; }
    // (a wisp or two off his hands when they're quick, and off him when he is)
    if ((this.trailT -= dt) <= 0) { this.trailT = 0.05; for (const h of H.hands) if (H.xr && h.here && h.vel.length() > 1.3) this.smoke.wisps(h.palm, 1, 0.03, 0.05, 0.8); if (B.own && B.vel.length() > 4) this.smoke.wisps(_a.copy(B.pos).setY(B.pos.y + 0.6), 1, 0.3, 0.1, 1.1); }
    // (about to go: a wisp of smoke off the fingers of the hand that's pointing)
    if (this.by && this.by.here && (this.wispT = (this.wispT || 0) - dt) <= 0) { this.wispT = 0.07; const p = _a.copy(this.by.palm).addScaledVector(this.by.aim, 0.1); for (let i = 0; i < 2; i++) this.smoke.one(p.x + rnd(-0.03, 0.03), p.y, p.z + rnd(-0.03, 0.03), rnd(-0.08, 0.08), rnd(0.15, 0.4), rnd(-0.08, 0.08), rnd(0.5, 0.9), 0.02, rnd(0.06, 0.13)); }
    this.hat.update(dt); this.more.update(dt); this.smoke.update(dt); }
}
const rnd = (a, b) => a + Math.random() * (b - a), V1 = V(), to = V(), HIT = {}, UP = V().set(0, 1, 0);
