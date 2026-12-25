// VANISHING. (hero.js says how a hero's made; the smoke and the snowflake are in snow_look.js, the top hat in snow_hat.js, where you'd end up in spot.js, who you're pointing at in folk.js)
//
//   VANISH   point where you want to be and hold the trigger: there's a snowflake on the ground where you'll come out. Let go: gone in a big thick puff of smoke and snow, and there in another. On top of a roof will do.
//            Three in a row, one straight after the other, and it's a HAT TRICK
//   SKIP     jump, in the air: a little vanish, on and up the way you're going, three of them before you've to land. He's quicker on his feet as well
//   SWAP     point at somebody and squeeze the grip: they're where you were and you're where they were
//   HAT      reach up to your head and squeeze: snow_hat.js
// In a headset it's one clean change of view: no rush, nothing goes dark, and you're still facing the same way.
import * as THREE from 'three';
import { Smoke, spotMat, trailGeo, trailMat } from './snow_look.js'; import { Hat } from './snow_hat.js'; import { Folk } from './folk.js'; import { spot } from './spot.js';
import { fxBus } from '../../audio.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), clamp = THREE.MathUtils.clamp, pick = (L) => L[Math.floor(Math.random() * L.length)];
const FAR = 60, ROW = 2.6, SKIPS = 3, QUICK = 1.3;
const SWAPPED = { joan: ['Ooh! That tickled! Do it again!', 'Well I never! I was just over there!'], paul: ['Did that just save me the walk?', 'How much would that be on the train?'], karen: ['Jimmy! There\'s SNOW on my floor!', 'A bit of warning, please!'], lisa: ['Jimmy Cahalane! Put me BACK!', 'I\'d only just got comfy!'], michael: ['Wish I\'d had that on my round!', 'Special delivery! It\'s me!'], sophie: ['Can you do that to Oxford Circus?', 'My HAIR, Jimmy!'], charli: ['Cheaper than the train, that.', 'Is that covered on my insurance?'], tommy: ['Wait. WHAT?', 'Do that when I\'m losing at pool!'], _: ['Hang on. Where am I?', 'Was I over THERE?', 'I\'ve gone all tingly.', 'I\'d better sit down.'] };

// (a soft whumph, and glass bells running up or down)
function poof(k = 1, up = true) { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(140, t + 0.42); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.75 * k, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + 0.52);
  for (let i = 0; i < 6; i++) { const o = ctx.createOscillator(), q = ctx.createGain(), s = t + 0.04 + i * 0.045, j = up ? i : 5 - i; o.type = 'sine'; o.frequency.value = 1180 * Math.pow(2, [0, 3, 7, 10, 12, 15][j] / 12); q.gain.setValueAtTime(0, s); q.gain.linearRampToValueAtTime(0.045 * k, s + 0.006); q.gain.exponentialRampToValueAtTime(0.0005, s + 0.5); o.connect(q); q.connect(out); o.start(s); o.stop(s + 0.52); } }

export default class Snow {
  static info = { id: 'snow', moves: [
    { id: 'vanish', name: 'VANISH', big: true, hold: true, how: { vr: 'Point where you want to be, hold the trigger, and let go', phone: 'Hold VANISH, look where you want to be, and let go', pc: 'Hold it, look where you want to be, and let go' } },
    { id: 'swap', name: 'SWAP', big: true, secs: 1, how: { vr: 'Point at somebody and squeeze the grip', phone: 'Look at somebody and tap SWAP', pc: 'Look at somebody and press it' } },
    { id: 'hat', name: 'HAT', big: true, secs: 1, how: { vr: 'Reach up to your head and squeeze the grip. Then put your other hand in the hat, squeeze, and pull', phone: 'Tap HAT and see what comes out', pc: 'Press it and see what comes out' } },
    { id: 'skip', name: 'SKIP', press: false, how: { vr: 'Press jump when you\'re in the air', phone: 'Tap JUMP when you\'re in the air', pc: 'Press Space when you\'re in the air' } }] };

  constructor(H) { this.H = H; this.B = H.body; this.t = 0; this.by = null; this.to = V(); this.good = false; this.row = 0; this.rowT = 0; this.skips = 0; this.look = 0; this.seen = null; this.smoke = null; this.hat = new Hat(H, this); this.folk = new Folk(H, 40); this.held = []; this.trailT = 0; }
  async load() {
    const S = this.H.g.scene, K = this.smoke = new Smoke(); K.puff2 = (p) => { K.billows(p, 9, 0.8, 1.1); K.flakes(p, 16, 0.14, 0.5); }; S.add(K.mesh);
    this.mark = new THREE.Mesh(this.mg = new THREE.CircleGeometry(1, 48), this.mm = spotMat()); this.string = new THREE.Mesh(this.sg = trailGeo(), this.sm = trailMat()); for (const [m, n] of [[this.mark, 'the spot'], [this.string, 'the string']]) { m.name = 'vanishing: ' + n; m.visible = false; m.userData.live = true; m.raycast = () => {}; m.renderOrder = 10; S.add(m); } this.string.frustumCulled = false; this.mark.rotation.x = -Math.PI / 2;
    // (and one for whoever's about to be swapped)
    this.who = this.mark.clone(); this.who.scale.setScalar(0.55); this.who.visible = false; S.add(this.who);
    await this.hat.load(); const all = new THREE.Group(); for (const m of [K.mesh, this.mark, this.string]) { const q = new THREE.Mesh(m.geometry, m.material); q.frustumCulled = false; all.add(q); } await this.H.ready(all); all.clear(); }
  on() { this.live = true; this.pace = this.H.g.player.speedMul; this.H.g.player.speedMul = QUICK; this.smoke.puff(this.B.pos, 1, true); poof(0.7); }
  off() { this.live = false; if (this.H.g.player.speedMul === QUICK) this.H.g.player.speedMul = this.pace || 1; this.by = null; for (const [c, t] of this.held) this.folk.free(c); this.held = []; this.hat.off(); for (const m of [this.mark, this.string, this.who]) if (m) m.removeFromParent(); for (const o of [this.mg, this.mm, this.sg, this.sm]) o && o.dispose(); if (this.smoke) this.smoke.dispose(); }

  press(h, k) {
    if (k === 'trigger') { this.by = h; this.look = 0; this.find(); return true; } if (this.hat.dips(h)) return this.hat.pull(h); if (this.hat.reach(h)) return this.hat.doff(h); const c = this.folk.aimed(h); if (c) return this.swap(c, h); return false; }
  release(h, k) { if (k === 'trigger') { if (this.by === h) { this.find(); this.by = null; if (this.good) this.vanish(this.to, h); else this.H.buzz(h, 0.15, 20); } } else this.hat.release(h); }
  button(id, down) { const H = this.H, h = H.hands[1]; if (id === 'vanish') { if (down) { this.by = h; this.look = 0; this.find(); } else this.release(h, 'trigger'); return true; } if (id === 'skip') return down ? this.skip() : true; if (!down) return true; if (id === 'swap') { const c = this.folk.aimed(h, H.eye, H.look, 0.3); return c ? this.swap(c, h) : false; } if (id === 'hat') return this.hat.tap(); return false; }

  // where it'd be, from where that hand's pointing now
  find() { const H = this.H, h = this.by; if (!h) return; const q = H.xr ? spot(H, h.palm, h.aim, FAR, this.to) : spot(H, H.eye, H.look, FAR, this.to); this.good = false; if (!q) return; const B = this.B, f = B.floor(q.x, q.z); if (q.y - f < 1) { _b.set(q.x, 0, q.z); H.g.player.lean.stop(_b, null); if (Math.hypot(_b.x - q.x, _b.z - q.z) < 3) { q.x = _b.x; q.z = _b.z; } } this.good = Math.hypot(q.x - B.pos.x, q.y - B.pos.y, q.z - B.pos.z) > 0.5; }

  // ---------------------------------------------------------------- gone, and there
  vanish(to, h = null, small = false) {
    const H = this.H, B = this.B, from = _a.copy(B.pos), v = _b.copy(B.vel); if (small) { this.smoke.puff(from, 0.62); B.place(to.x, to.y, to.z); B.vel.copy(v); this.smoke.puff(B.pos, 0.6, true); poof(0.45, true); return true; }
    this.smoke.puff(from, 1.12); if (!B.jumpTo(to)) return false; this.smoke.puff(B.pos, 1, true); this.row = this.rowT > 0 ? this.row + 1 : 1; this.rowT = ROW; this.skips = 0; poof(1, this.row % 2 > 0); if (h) H.buzz(h, 0.7, 60); H.did('vanish');
    // (one, two, three)
    if (this.row === 3) { this.row = 0; this.rowT = 0; const l = Math.hypot(H.look.x, H.look.z) || 1; _a.set(H.eye.x + H.look.x / l * 2.4, H.eye.y + 0.35, H.eye.z + H.look.z / l * 2.4); if (H.g.words) H.g.words.show('HAT TRICK!', _a, '#efeaff', 0.5, 1.8); this.smoke.puff(_a.setY(_a.y - 1), 0.8); H.noise('chime', null, 1); for (const q of H.hands) H.buzz(q, 0.8, 120); H.say('trick'); } return true; }
  // on through the air
  jump(down) { if (!down || this.B.grounded || this.B.air === 'walk') return false; return this.skip(); }
  skip() {
    const H = this.H, B = this.B, P = B.pos; if (B.grounded || B.air === 'walk' || this.skips >= SKIPS) return false; const s = B.steer(V1), l = Math.hypot(H.look.x, H.look.z) || 1; if (s.length() < 0.3) s.set(H.look.x / l, 0, H.look.z / l); s.normalize(); let far = 4.6; _a.set(P.x, P.y + 1.2, P.z); const q = B.ray(_a, s, far + 0.4, HIT); if (q) far = Math.max(0, q.d - 0.5); let up = B.inside ? 0 : 1.5; if (up && B.ray(_a, UP, 2.4, HIT)) up = 0; to.set(P.x + s.x * far, P.y + up, P.z + s.z * far); const t = B.top(to.x, to.z); if (t > to.y) { if (t - to.y < 1.6) to.y = t + 0.05; else { to.x = P.x; to.z = P.z; } } this.skips++; this.vanish(to, null, true); B.mode('swing'); B.vel.set(s.x * 4.2, 3.4, s.z * 4.2); H.did('skip'); return true; }

  // ---------------------------------------------------------------- you for them
  swap(c, h) {
    const H = this.H, B = this.B; if (!this.folk.ok(c)) return false; const R = c.rag.root, x = R.x, z = R.z; _a.copy(B.pos); const at = { x: _a.x, z: _a.z }; H.g.player.lean.stop(at, null); this.folk.take(c); this.smoke.puff(_a, 1.05); this.smoke.puff(_b.set(x, this.folk.ground(x, z), z), 1, true); if (!B.jumpTo(_b.set(x, this.folk.ground(x, z), z))) { this.folk.free(c); return false; } const y = Math.atan2(B.pos.x - at.x, B.pos.z - at.z); c.rag.placeAt(at.x, at.z, y); c.faceYaw = y; this.held.push([c, 3.2]); this.row = 0; poof(1, false); if (h) H.buzz(h, 0.7, 60);
    this.sayT = [c, 0.7]; H.did('swap'); H.say('swapped', { who: c }); return true; }

  update(dt) {
    const H = this.H, B = this.B; this.t += dt; this.rowT = Math.max(0, this.rowT - dt); if (B.grounded || !B.own) this.skips = 0; if (this.by && (!this.by.here)) this.by = null;
    if (this.by) { if ((this.look -= dt) <= 0) { this.look = 1 / 30; this.find(); } if (this.good && Math.random() < dt * 24) this.smoke.flakes(_a.copy(this.to).setY(this.to.y + 0.1), 1, 0.5, 0.7, 1.4); } const on = !!this.by && this.good, m = this.mark; m.visible = this.string.visible = on;
    if (on) { const d = this.to.distanceTo(H.eye), k = clamp(d * 0.085, 0.42, 2.2); m.position.set(this.to.x, this.to.y + 0.035, this.to.z); m.scale.setScalar(k); this.mm.uniforms.uT.value = this.sm.uniforms.uT.value = this.t; this.sm.uniforms.uA.value.copy(this.by.palm); if (!H.xr) this.sm.uniforms.uA.value.y -= 0.15; this.sm.uniforms.uB.value.copy(this.to); this.sm.uniforms.uUp.value = clamp(d * 0.09, 0.15, 2.5); }
    // (who a squeeze would swap: a snowflake at their feet)
    if ((this.whoT = (this.whoT || 0) - dt) <= 0) { this.whoT = 0.12; let c = null; if (!this.by) { if (H.xr) { for (const h of H.hands) if (!c && h.here && !h.full && h.out > 0.45 && !h.grip) c = this.folk.aimed(h); } else c = this.folk.aimed(H.hands[1], H.eye, H.look, 0.3); } this.seen = c; H.lit('swap', !!c); } const c = this.seen; this.who.visible = !!(c && c.rag && c.rag.mesh); if (this.who.visible) { this.who.position.set(c.rag.root.x, this.folk.ground(c.rag.root.x, c.rag.root.z) + 0.03, c.rag.root.z); this.mm.uniforms.uT.value = this.t; }
    for (let i = this.held.length - 1; i >= 0; i--) { const q = this.held[i], p = q[0]; q[1] -= dt; p.slapCool = 0.2; if (q[1] <= 0 || p.down || !p.rag || p.rag.mode !== 'anim' || p.state === 'grabbed') { this.held.splice(i, 1); this.folk.free(p); } else p.active = false; }
    if (this.sayT && (this.sayT[1] -= dt) <= 0) { const p = this.sayT[0]; this.sayT = null; if (p.rag) p.say(pick(SWAPPED[p.id] || SWAPPED._), 4); }
    // (a few flakes off his hands when they're quick, and off him when he is)
    if ((this.trailT -= dt) <= 0) { this.trailT = 0.05; for (const h of H.hands) if (H.xr && h.here && h.vel.length() > 1.3) this.smoke.flakes(h.palm, 1, 0.03, 0.05, 1.2); if (B.own && B.vel.length() > 4) this.smoke.flakes(_a.copy(B.pos).setY(B.pos.y + 0.6), 1, 0.3, 0.1, 1.6); }
    this.hat.update(dt); this.smoke.update(dt); }
}
const V1 = V(), to = V(), HIT = {}, UP = V().set(0, 1, 0);
