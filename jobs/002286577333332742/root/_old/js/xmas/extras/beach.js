// AT THE BEACH: what's going on there (suitcase.js takes you, away.js is how, beach_shapes.js draws it). Paddling, a ball to boot about, a sandcastle that grows each time you pat it, ice creams on
// the bar, somewhere to lie down, a crab that would rather you didn't. Everybody comes, and has something to say about it. The suitcase stands open by where you came in: touch it to go home.
import * as THREE from 'three';
import { sfx, fxBus } from '../../audio.js';
import { snd } from '../details_sound.js';
import * as B from './beach_shapes.js';

const V = () => new THREE.Vector3(), _v = V(), _w = V(), _d = V(), pick = (l) => l[Math.floor(Math.random() * l.length)], clamp = THREE.MathUtils.clamp, SANDY = ['#f0d9a0', '#e2c082', '#fbeac0'], WET = ['#ffffff', '#d8f8f4', '#9fe6e0'];
// what they say there
const LINES = {
  charli: ["Surprise! THIS is where I really go!", "I knew I could smell sun cream on that case.", "Told you travelling was worth it!", "Everybody in! It's lovely once you're under.", "I only packed for a weekend. I've brought you ALL!"],
  joan: ["Ooh, now THIS is a Christmas!", "And they call OURS Sandy Bay!", "Somebody find me an ice cream, darling. A big one.", "I could stay here all day. Shall we?", "Have you got sun cream on, my love?"],
  lisa: ["Don't you roll in that wet sand, Teddy!", "I'm ringing work. I'm NEVER coming back.", "Michael! Mind your slippers!", "Sun, sea and nobody asking me where the eggs are."],
  michael: ["It's lovely once you're in!", "Imagine the postcards you'd send from here!", "I saw a crab! He waved at me!", "Beats a wet Monday on the round, this!"],
  sophie: ["The girls are NOT going to believe this.", "This is going straight in the group chat.", "Nobody tell me what the weather's like at home.", "Does anyone know if the crab's single?"],
  jimmy: ["The graphics are UNREAL out here.", "I've caught the sun already. The top gets it first!", "Kick it here! On my head!", "I can see Canvey from up here!"],
  karen: ["Shake your feet BEFORE you go home! All of you!", "There's sand EVERYWHERE. Oh, go on then. It's gorgeous.", "Come here, I'll do the back of your neck.", "I've nearly got this bit swept."],
  paul: ["How much was this? NOTHING? Best holiday I've ever had!", "Free sun AND free ice cream? I'm not leaving.", "Don't buy a lounger, we've got ours!", "I could mend that roof for a fiver."],
  tommy: ["Last one in the sea's a sprout!", "Can we stay till New Year?", "Kick it here!"],
};
// where they are, in the beach's metres, and the way they face (0 is away from the sea). sit: [which lounger]
const WHERE = { joan: { sit: 0 }, lisa: { sit: 1 }, charli: [0.75, 1.0, 0.3], karen: [-2.5, 2.0, 1.0], paul: [5.6, 4.0, -1.0], michael: [-2.6, B.shore(-2.6) - 1.0, 0.25], jimmy: [-1.7, -4.3, 0.5], tommy: [1.5, -4.7, -0.5], sophie: [4.9, -3.9, -0.4] };
const DO = { michael: ['wave'], sophie: ['selfie', 'photo', 'wave'], charli: ['wave', 'bigStretch'], jimmy: ['clap', 'stretch'], tommy: ['clap', 'cheers'], karen: ['stretch'], paul: ['thumbUp', 'stretch'], joan: ['wave'], lisa: ['wave'] };

export class Beach {
  constructor(E, back) { this.E = E; this.g = E.g; this.back = back; this.t = 0; }      // (back: take them home)
  async load(A, words, home, M = null) {
    const E = this.E, D = this.D = await B.beach(words, M), P = this.P = { root: D.root, ground: B.ground, bounds: { x0: -17, x1: 17, z0: B.LIMIT, z1: 11.6 }, blocks: [], flats: [[-26, 26, -5.2, 26, B.SAND]], start: { x: B.AT.start[0], z: B.AT.start[1], yaw: 0 }, light: { ...B.LIGHT, dir: B.SUN.toArray(), at: [0, -1.5], haze: 0xc6e6ee }, seats: [],
      update: (dt, A) => this.update(dt, A), tap: (ray, far) => this.tap(ray, far), here: (A) => this.here(A), left: () => this.left() };
    // (the bottom shelves away under the water: a stair of flat bits is near enough for anybody who's been knocked over)
    for (let z = -5.2; z > B.LIMIT - 1; z -= 0.8) P.flats.push([-26, 26, z - 0.8, z, Math.max(0.06, Math.min(B.ground(-8, z - 0.4), B.ground(6, z - 0.4)))]);
    const K = P.blocks, at = (x, z, r, y1) => K.push({ x0: x - r, x1: x + r, z0: z - r, z1: z + r, y1 }), run = (x, z, a, X0, X1, Z, r, y1) => { const s = Math.sin(a), c = Math.cos(a), n = Math.max(1, Math.round((X1 - X0) / (r * 1.7))); for (let i = 0; i <= n; i++) { const X = X0 + (X1 - X0) * i / n; at(x + X * c + Z * s, z - X * s + Z * c, r, y1); } };
    for (const [x, z] of B.PALMS) at(x, z, 0.24, B.SAND + 5); { const [x, z, a] = B.AT.bar; run(x, z, a, -1.4, 1.4, 0.3, 0.3, B.SAND + 1.07); run(x, z, a, -1.4, 1.4, -1.0, 0.24, B.SAND + 1.8); for (const X of [-1.05, 0, 1.05]) { const q = [x + X * Math.cos(a) + 1.12 * Math.sin(a), z - X * Math.sin(a) + 1.12 * Math.cos(a)]; at(...q, 0.17, B.SAND + 0.72); P.seats.push({ x: q[0], z: q[1], yaw: a + Math.PI, h: 0.72 }); } }
    B.AT.loungers.forEach(([x, z, a]) => { at(x, z, 0.36, B.SAND + 0.37); at(x + Math.sin(a) * 0.5, z + Math.cos(a) * 0.5, 0.33, B.SAND + 0.6); P.seats.push({ x: x - Math.sin(a) * 0.62, z: z - Math.cos(a) * 0.62, yaw: a + Math.PI, h: 0.375 }); }); for (const [x, z] of B.AT.shades) at(x, z, 0.05, B.SAND + 2.2); { const [x, z, a] = B.AT.boat; run(x, z, a - Math.PI / 2, -2.4, 2.4, 0, 0.6, B.SEA + 0.6); } { const [x, z] = B.AT.surf; for (let i = 0; i < 3; i++) at(x + i * 0.75, z + i * 0.2, 0.22, B.SAND + 2); } at(B.AT.home[0], B.AT.home[1], 0.33, B.SAND + 0.7);
    // the way home: her case, stood open on the sand, and a sign
    home.position.set(B.AT.home[0], B.SAND, B.AT.home[1]); home.rotation.y = -0.42; D.root.add(home); { const s = D.sign('home', 0.94, 0.427); s.position.set(B.AT.home[0] + 0.28, B.SAND + 1.62, B.AT.home[1] - 0.62); s.rotation.y = -0.42; }
    this.ballV = V(); this.crab = { x: 1.4, z: -4.4, tx: 1.4, tz: -4.4, wait: 1, a: 0 }; this.step = 0; this.stages(1); await A.prepare(P); return this;
  }
  stages(n) { this.built = n; this.D.fort.geometry.setDrawRange(0, this.D.stages[n - 1]); }

  here(A) {
    const D = this.D, g = this.g, X = (this.A = A).x, Z = A.z; this.t = this.D.U.t.value; this.stages(1); this.chat = 2.2; this.last = ''; this.cones = []; this.coneT = 0; this.px = this.pz = null; this.wetT = 0; this.gullT = 3; this.kicked = 0; D.ball.position.set(B.AT.ball[0], B.SAND + 0.21, B.AT.ball[1]); D.ball.quaternion.identity(); this.ballV.set(0, 0, 0); void X; void Z;
    for (const { c } of A.folk) { const w = WHERE[c.id]; if (!w) continue; if (w.sit !== undefined) { const s = this.P.seats[3 + w.sit]; A.sit(c, s.x, s.z, s.yaw, s.h); } else A.stand(c, ...w); } for (let i = 0; i < 3; i++) this.cone(i); this.waves(true);
  }
  left() { this.waves(false); this.cones = []; const H = this.g.life && this.g.life.habits; if (H) for (const c of this.g.cast) if (c.habit) H.stop(c); }
  // an ice cream, stood on the bar
  cone(i) { const I = this.g.items; if (!I || !this.A) return; const [x, z, a] = B.AT.bar, X = 0.12 + i * 0.2, Q = 0.36; try { const it = I.spawn('icecream', new THREE.Vector3(this.A.x + x + X * Math.cos(a) + Q * Math.sin(a), B.SAND + 1.24, this.A.z + z - X * Math.sin(a) + Q * Math.cos(a))); if (it) this.cones[i] = it; } catch (e) { console.warn('cone', e); } }

  // ---------------------------------------------------------------- pointing at things (a tap, a click)
  tap(ray, far) { const hit = (x, y, z, r, reach) => { _v.set(this.A.x + x, y, this.A.z + z); const d = _w.subVectors(_v, ray.origin).dot(ray.direction); return d > 0 && d < reach && ray.distanceSqToPoint(_v) < r * r; };
    if (hit(B.AT.home[0], B.SAND + 0.8, B.AT.home[1], 0.62, 6) || hit(B.AT.home[0] + 0.28, B.SAND + 1.6, B.AT.home[1] - 0.6, 0.45, 6)) { this.back(); return true; }
    const b = this.D.ball.position; if (hit(b.x, b.y, b.z, 0.34, 4.5)) { this.boot(ray.direction.x, ray.direction.z, 5.2, 2.6); return true; }
    if (hit(B.AT.castle[0], B.SAND + 0.3, B.AT.castle[1], 0.8, 4) || hit(B.AT.castle[0] + 0.95, B.SAND + 0.2, B.AT.castle[1] + 0.45, 0.4, 4)) { this.pat(); return true; } return false; }
  // ...or a hand at them, or a controller pointed, in the headset
  press(h) { if (!h.pos || h.held || h.extra || h.heldPart) return false; const p = _d.set(h.pos.x - this.A.x, h.pos.y, h.pos.z - this.A.z), H = B.AT.home, c = B.AT.castle; if (Math.hypot(p.x - H[0], p.z - H[1]) < 0.7 && p.y < B.SAND + 1.6) { h.pulse && h.pulse(0.8, 60); this.back(); return true; }
    if ((Math.hypot(p.x - c[0], p.z - c[1]) < 0.85 || Math.hypot(p.x - c[0] - 0.95, p.z - c[1] - 0.45) < 0.4) && p.y < B.SAND + 1.3) { h.pulse && h.pulse(0.6, 50); this.pat(); return true; }
    if (h.ctrl) { h.ctrl.getWorldPosition(_v); _w.set(0, 0, -1).transformDirection(h.ctrl.matrixWorld); const at = (x, y, z, r) => { const dx = this.A.x + x - _v.x, dy = B.SAND + y - _v.y, dz = this.A.z + z - _v.z, d = dx * _w.x + dy * _w.y + dz * _w.z; return d > 0 && d < 7 && dx * dx + dy * dy + dz * dz - d * d < r * r; }; if (at(H[0], 0.75, H[1], 0.45) || at(H[0] + 0.28, 1.6, H[1] - 0.6, 0.42)) {      // (the case, or its sign)
      h.pulse && h.pulse(0.8, 60); this.back(); return true; } } return false; }
  // the castle: up a bit more
  pat() { if (this.patT > 0) return; this.patT = 0.35; const n = this.built, at = _v.set(this.A.x + B.AT.castle[0], B.SAND + 0.25, this.A.z + B.AT.castle[1]); sfx('hit_soft', at, 0.7); if (n >= B.CASTLE) { this.g.crumbs.burst(at, SANDY, 8, 0.8); return; } this.stages(n + 1); this.g.crumbs.burst(at, SANDY, 26, 1.3); snd('rustle', at, 0.8); if (n + 1 === B.CASTLE) { sfx('stageup', at, 0.6); this.E.tell('🏰', "WHAT A CASTLE!", 'Fit for a king. Or a crab.', 3.5); } }
  boot(x, z, v, up) { const l = Math.hypot(x, z) || 1; this.ballV.set(x / l * v, up, z / l * v); this.kicked = 0.6; sfx('bounce', _v.copy(this.D.ball.position).add(this.D.root.position), 0.8); }

  // ---------------------------------------------------------------- every picture, while you're there
  update(dt, A) {
    const D = this.D, g = this.g, p = g.player, t = this.t += dt; D.U.t.value = t; p.camera.getWorldPosition(D.U.eye.value).sub(D.root.position); if (this.patT > 0) this.patT -= dt; if (this.kicked > 0) this.kicked -= dt;
    const hx = p.head.x - A.x, hz = p.head.z - A.z, gone = this.px === null ? 0 : Math.hypot(hx - this.px, hz - this.pz) / Math.max(dt, 1e-3), go = gone > 9 ? 0 : gone, vx = this.px === null || !go ? 0 : (hx - this.px) / dt, vz = this.pz === null || !go ? 0 : (hz - this.pz) / dt; this.px = hx; this.pz = hz;
    // paddling
    const deep = B.SEA - B.ground(hx, hz); if (deep > 0.04 && go > 0.3 && (this.wetT -= dt * Math.min(2, go)) <= 0) { this.wetT = 0.55; sfx('wade', null, 0.14 + 0.1 * Math.random()); g.crumbs.burst(_v.set(p.head.x + vx * 0.16, B.SEA + 0.05, p.head.z + vz * 0.16), WET, 9, 0.7 + go * 0.25); }
    this.ball(dt, hx, hz, vx, vz, A); this.crabby(dt, hx, hz); for (let i = 0; i < 3; i++) { const a = t * (0.16 + i * 0.03) + i * 2.1, r = 9 + i * 4; D.gulls[i].position.set(-3 + i * 6 + Math.sin(a) * r, 7.5 + i * 1.6 + Math.sin(t * 0.5 + i) * 0.6, -13 - i * 3 + Math.cos(a) * r * 0.7); D.gulls[i].rotation.set(0, a + Math.PI / 2, Math.sin(t * 0.8 + i) * 0.12 - 0.25); }
    if ((this.gullT -= dt) < 0) { this.gullT = 9 + Math.random() * 12; const q = D.gulls[Math.floor(Math.random() * 3)].position; snd('gull', _v.copy(q).add(D.root.position), 0.7); }
    if ((this.coneT += dt) > 5) { this.coneT = 0; for (let i = 0; i < 3; i++) { const c = this.cones[i]; if (!c || c.dead || c.heldBy || c.pos.y < 1.5) { this.cone(i); break; } } }
    if ((this.chat -= dt) < 0) this.natter(hx, hz); if (this.wash) this.wash(clamp(1 - Math.abs(hz - B.shore(hx)) / 26, 0.25, 1));
  }
  // somebody near by says something, or does something (never the same one twice running)
  natter(hx, hz) { this.chat = 4 + Math.random() * 4; const L = this.g.cast.filter(c => c.id !== this.last && LINES[c.id] && c.rag.mode === 'anim' && !c.down && Math.hypot(c.rag.root.x - this.A.x - hx, c.rag.root.z - this.A.z - hz) < 11); if (!L.length) return; const c = pick(L), H = this.g.life && this.g.life.habits, l = LINES[c.id]; this.last = c.id; const n = this.said || (this.said = {}); n[c.id] = ((n[c.id] ?? -1) + 1) % l.length; c.say(l[n[c.id]], 4); if (H && !c.habit && Math.random() < 0.7) H.start(c, pick(DO[c.id] || ['wave'])); }
  ball(dt, hx, hz, vx, vz, A) {
    const o = this.D.ball, b = o.position, v = this.ballV, R = 0.21, f = B.ground(b.x, b.z), wet = f < B.SEA - 0.03, floor = wet ? B.SEA + 0.06 : f + R; v.y -= 7.5 * dt; b.addScaledVector(v, dt);
    if (b.y < floor) { b.y = floor; if (v.y < -1.1) { sfx(wet ? 'splash' : 'bounce', _v.copy(b).add(this.D.root.position), clamp(-v.y / 7, 0.1, 0.7)); if (wet) this.g.crumbs.burst(_v, WET, 12, 1); } v.y = v.y < -0.8 ? -v.y * (wet ? 0.25 : 0.62) : 0; const k = Math.exp(-dt * (wet ? 1.6 : 0.9)); v.x *= k; v.z *= k; if (wet) v.z += dt * 0.55; }
    for (const [k, lo, hi] of [['x', -16.6, 16.6], ['z', B.LIMIT + 0.4, 11.2]]) if (b[k] < lo) { b[k] = lo; v[k] = Math.abs(v[k]) * 0.6; } else if (b[k] > hi) { b[k] = hi; v[k] = -Math.abs(v[k]) * 0.6; }
    o.rotateOnWorldAxis(_v.set(v.z, 0, -v.x).normalize(), Math.hypot(v.x, v.z) * dt / R); const near = Math.hypot(b.x - hx, b.z - hz), sp = Math.hypot(vx, vz), h = this.g.player.head.y;
    if (near < 0.42 && b.y < h - 0.2 && this.kicked <= 0) { const s = Math.max(1.8, sp * 1.7); this.boot(b.x - hx + vx * 0.2, b.z - hz + vz * 0.2, Math.min(s, 7), 1.2 + Math.min(sp, 4) * 0.5); }
    if (this.g.renderer.xr.isPresenting) for (const q of this.g.player.hands) { if (!q.source || !q.pos) continue; if (_v.set(q.pos.x - A.x - b.x, q.pos.y - b.y, q.pos.z - A.z - b.z).length() < R + 0.09 && this.kicked <= 0) { const w = q.vel || _w.set(0, 0, 0), l = Math.min(7, w.length() * 1.3 + 0.8); _d.copy(_v).multiplyScalar(-1).normalize().multiplyScalar(0.6).addScaledVector(w, 0.6 / Math.max(0.4, w.length())).normalize(); v.copy(_d).multiplyScalar(l); v.y = Math.max(v.y, 1.4); this.kicked = 0.25; q.pulse && q.pulse(0.6, 40); sfx('bounce', q.pos, 0.7); } }
    // (anybody it rolls up to gives it a boot, back to you if you're about)
    if (this.kicked <= 0) for (const c of this.g.cast) { const r = c.rag.root; if (c.seated || c.down || c.rag.mode !== 'anim') continue; const dx = b.x - (r.x - A.x), dz = b.z - (r.z - A.z); if (dx * dx + dz * dz > 0.26 || b.y > B.SAND + 1.2) continue; const far = Math.hypot(hx - b.x, hz - b.z); if (far < 13 && far > 1) this.boot(hx - b.x + (Math.random() - 0.5) * 1.5, hz - b.z + (Math.random() - 0.5) * 1.5, Math.min(5.5, 1.8 + far * 0.5), 2.6); else this.boot(dx, dz, 2.4, 1.6); const H = this.g.life && this.g.life.habits; if (H && !c.habit && Math.random() < 0.5) H.start(c, 'clap'); break; }
  }
  crabby(dt, hx, hz) { const c = this.crab, o = this.D.crab, d = Math.hypot(c.x - hx, c.z - hz); if (d < 1.7 && c.wait > -1) { const a = Math.atan2(c.x - hx, c.z - hz) + (Math.random() - 0.5); c.tx = clamp(c.x + Math.sin(a) * 2.6, -9, 9); c.tz = clamp(c.z + Math.cos(a) * 2.6, -6.4, -3.2); c.fast = 2.3; c.wait = -2; if (!(c.hush > this.t)) { c.hush = this.t + 3; snd('click', _v.set(this.A.x + c.x, B.SAND, this.A.z + c.z), 0.8); } }
    const x = c.tx - c.x, z = c.tz - c.z, l = Math.hypot(x, z); if (l > 0.05) { const s = Math.min(l, (c.fast || 0.5) * dt); c.x += x / l * s; c.z += z / l * s; const want = Math.atan2(x, z) + Math.PI / 2; c.a += Math.atan2(Math.sin(want - c.a), Math.cos(want - c.a)) * Math.min(1, dt * 9); } else { c.fast = 0; if (c.wait < 0) c.wait = 1; if ((c.wait -= dt) <= 0) { c.wait = 1.5 + Math.random() * 4; c.tx = clamp(c.x + (Math.random() - 0.5) * 3, -9, 9); c.tz = clamp(c.z + (Math.random() - 0.5) * 1.6, -6.4, -3.2); } }
    o.position.set(c.x, B.ground(c.x, c.z) + (l > 0.05 ? Math.abs(Math.sin(this.t * 24)) * 0.008 : 0), c.z); o.rotation.set(0, c.a, l > 0.05 ? Math.sin(this.t * 24) * 0.06 : 0); }

  // the sea: two waves' worth of hush, one coming in as the other goes out, louder the nearer it you are
  waves(on) {
    if (!on) { if (this.wash) this.wash.stop(); this.wash = null; return; } if (this.wash) return; const F = fxBus(); if (!F || !F.noise) return; const { ctx, out, noise } = F, all = ctx.createGain(), T = [], t0 = ctx.currentTime; all.gain.value = 0; all.connect(out);
    for (const [hz, q, depth, rate, off] of [[420, 0.4, 0.16, 0.105, 0], [1500, 0.5, 0.055, 0.105, 1.3], [700, 0.5, 0.09, 0.071, 2.6]]) { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = 0.8 + rate; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; const a = ctx.createGain(); a.gain.value = depth * 0.55; const o = ctx.createOscillator(); o.frequency.value = rate; const og = ctx.createGain(); og.gain.value = depth * 0.45; o.connect(og).connect(a.gain); s.connect(f).connect(a).connect(all); s.start(t0, off); o.start(t0 + off * 0.5); T.push(s, o); }
    this.wash = (k) => all.gain.setTargetAtTime(k, ctx.currentTime, 0.5); this.wash.stop = () => { try { all.gain.cancelScheduledValues(ctx.currentTime); all.gain.setTargetAtTime(0, ctx.currentTime, 0.12); for (const n of T) n.stop(ctx.currentTime + 0.8); setTimeout(() => all.disconnect(), 1200); } catch (e) {} };
  }
  dispose() { this.waves(false); const D = this.D; if (!D) return; D.root.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map']) if (m[k]) m[k].dispose(); if (m.uniforms && m.uniforms.pic) m.uniforms.pic.value.dispose(); m.dispose(); } }); }
}
