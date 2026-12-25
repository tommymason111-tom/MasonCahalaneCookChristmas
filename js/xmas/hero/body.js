// JIMMY OFF THE GROUND (hero.js H.body: what you can ask of it is written there). On his feet on an ordinary floor it's the game's own walking (player.js), only quicker. The moment he's off it, or stood on a roof, it's this: it moves the player's
// room about (rig), stops him at whatever's solid, and gives him back to the ordinary walking when he's down.
// Worked out before the player's own update, so the hands you see, and what's in them, are always where you've got to.
//   In the headset only the room moves: never the way you're looking, never a tilt, and speeding up and slowing down are eased. Really leaning and stepping still work in the air
import * as THREE from 'three';
import { Tops } from './tops.js'; import { Street, FLY as ALONG } from './street.js';
const V = () => new THREE.Vector3(), _h = V(), _d = V(), _a = V(), _b = V(), _e = V(), _x = V(), _o = { d: 0, nx: 0, ny: 0, nz: 0 }, _at = { x: 0, z: 0 }, _r = {}, clamp = THREE.MathUtils.clamp, STILL = () => {}, NONE = 1e-9;
const G = 9.8, HEAD = 0.14, WIDE = 0.24, STEP = 0.2, QUICK = 1.55, LEAP = 7.6, LEAP_VR = 6.4, STRIDE = 0.45, SKY = 17, LOW = 1, ROOF = 4.4, swell = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));      // (WIDE: how far off a wall he's kept. QUICK: how much faster he walks. LEAP: how hard he pushes off, m/s: about 3 m up, 2 in the headset. STRIDE: up a step or a slope without stopping. SKY: nothing's as high as this. LOW: this near the ground it's the game's own walls that stop him)
export const FLY = { easy: 14, fast: 46, flat: 100 };      // (m/s: setting off, one fist, both: flight.js. Over the park; along Tewkes Road: street.js. body.FLY is whichever it is)

export class Body {
  constructor(H) { this.H = H; this.FLY = FLY; this.street = null; this.pos = V(); this.vel = V(); this.grounded = true; this.air = 'walk'; this.rise = 0; this.under = 0; this.own = false; this.live = false; this.want = V(); this.asked = false; this.k = 14; this.rope = null; this.last = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, hard: 0, t: 99 }; this.was = V(); this.fresh = true; this.eyeUp = 1.6; this.tops = null; this.loose = 0; this.rustle = 0; this.guide = this.led = false; this.easy = 0; this.easyG = 14.7;      // (easy: one of the great jumps, and how fast the stick carries him: quick up, a moment at the top, softly down. flight.js bound)
    this.sh = V(); this.shU = 1; this.shN = 0.12; this.ek = 0.9; this.ran = 0;      // (sh: a shove that's still coming on, how far through it he is and how long it takes)
    this.climb = this.capped = this.hitN = this.rose = this.round = 0; this.turned = false; }
  get p() { return this.H.g.player; }
  get room() { return this.H.g.room; }
  get inside() { const R = this.room, C = R.park && R.park.club; return this.pos.y < 2.2 && (!!(R.indoors && R.indoors(this.pos.x, this.pos.z)) || !!(C && C.near && C.inside(this.pos.x, this.pos.z))); }
  // the fastest he may go just here
  get most() { if (this.inside) return 4; const flat = this.room.park ? FLY.flat : 16; return this.under > 14 ? flat : Math.min(flat, 14 + 16 * clamp(this.under / 6, 0, 1) + (flat - 30) * clamp((this.under - 6) / 8, 0, 1)); }
  // the fastest he may FLY just here. (By how far up he is off the land, not off whatever's under him: a roof going by isn't a reason to slow down)
  get swift() { if (this.inside) return 5; const h = this.pos.y - this.floor(this.pos.x, this.pos.z), k = clamp(h / (this.room.park ? 14 : 10), 0, 1), s = k * k * (3 - 2 * k), low = this.room.park ? 26 : 15; return low + (this.FLY.flat * 1.15 - low) * s; }
  get ceiling() { return this.room.park ? 130 : 45; }

  // ---------------------------------------------------------------- a suit's on, or it's off
  on() { if (this.live) return; this.live = true; if (!this.street) { this.street = new Street(this.H); if (!this.room.park) this.FLY = ALONG; } this.street.on(); if (!this.tops) this.tops = new Tops(this.room); this.fresh = true; this.own = false; this.air = 'walk'; this.vel.set(0, 0, 0); const p = this.p; p.stride = QUICK; p.jump = () => this.H.jump(); this.stood(); }
  // (how high everything is, worked out before anybody's looking for somewhere to come down)
  async known() { if (!this.tops) this.tops = new Tops(this.room); await this.tops.ahead(async () => { await this.H.room(0); return !this.H.dead; }); }
  // (up in the air when it comes off: he's put down on the ground under him, and never left on a roof. quick: he's into another one, and he stays where he is)
  off(quick = false) { this.unsuit(); if (!quick && this.street) this.street.off(); }
  done() { if (this.street) this.street.dispose(); }
  unsuit() { if (!this.live) return; this.live = false; const p = this.p; delete p.jump; if (this.own) { this.stood(); if (this.rise > 0.4) this.place(this.pos.x, this.floor(this.pos.x, this.pos.z), this.pos.z); this.give(); } p.stride = 1; this.rope = null; }
  stood() { const p = this.p; p.rig.updateMatrixWorld(true); this.H.o.camera.getWorldPosition(_h); this.eyeUp = Math.max(0.6, _h.y - (p.floorY || 0) - this.rise); this.pos.set(_h.x, (p.floorY || 0) + this.rise, _h.z); }

  // ---------------------------------------------------------------- whose feet they are
  take() { if (this.own) return; const p = this.p; if (p.seated) p.standUp(); this.own = true; this.shU = 1; this.ran = 0; this.vel.y = p.jumpY > 0 ? clamp(p.jumpV || 0, -9, 9) : 0; this.climb = this.capped = this.easy = 0; p.clampHead = STILL; p.stride = NONE; p.leap.drop(); this.rise = 0;
    if (p.flatMode) { this.rise = p.jumpY || 0; p.rig.position.y += this.rise; } else this.rise = p.hopY || 0; p.jumpY = p.jumpV = p.hopY = 0; }      // (in the middle of a jump: it's carried on from there)
  give() { if (!this.own) return; const p = this.p; this.own = false; this.air = 'walk'; delete p.clampHead; p.stride = this.live ? QUICK : 1; p.floorY = (p.floorY || 0) + this.rise; this.rise = 0; this.asked = false; this.vel.y = 0; p.lean.forget(); this.fresh = true; const K = this.room.park; if (K && K.ahead) K.ahead.x = K.ahead.z = 0; }
  mode(m) { this.take(); this.air = m === 'fly' ? 'fly' : 'swing'; }      // (walk: let go, and he'll be on his feet when he's down)
  push(v) { this.take(); if (this.air === 'walk') this.air = 'swing'; this.vel.add(v); if (v.y > 0) this.grounded = false; }
  // (the same, but it comes on over a few pictures and eases off, as a real push does, rather than being there all at once: the great jump, setting off, a burst of speed. What was left of the last one's carried into it)
  shove(v, over = 0.12) { this.take(); if (this.air === 'walk') this.air = 'swing'; this.sh.multiplyScalar(1 - swell(this.shU)).add(v); this.shU = 0; this.shN = over; if (v.y > 0) this.grounded = false; }
  set(v, k = 14) { this.easy = 0; if (this.air === 'swing' && this.rope) { this.vel.copy(v); return; } if (this.air !== 'fly') this.mode('fly'); this.want.copy(v); this.k = k; this.asked = true; }
  // is it open above him? (not indoors, nor under the porch or the eaves)
  sky() { const P = this.pos, S = this.H.g.solid; if (this.inside) return false; if (!S || !S.done || P.y > SKY) return true; _a.set(P.x, P.y + this.eyeUp - 0.15, P.z); _d.set(P.x, _a.y + 1, P.z); return !S.hits(_a, _d, 7, _o); }
  // the big leap: up, and the way you're walking
  leap() {
    const p = this.p; if (p.seat || p.seatAnim || p.drive || p.menuLock || p.stunned || !this.grounded || this.air === 'fly' || p.jumpY > 0) return false; this.stood(); this.steer(_d); const up = this.inside ? 3.6 : this.H.xr ? LEAP_VR : LEAP, on = this.inside ? 2 : 6.5;
    this.shove(this.onto(_d, on, _a).setY(up), 0.09); this.H.did('leap'); return true; }
  // (what it takes to be going `on` m/s the way the stick's pushed: nothing, if he's going quicker than that already. His own speed's never thrown away)
  onto(s, on, out) { const n = s.length(); if (n < 0.05) return out.set(0, 0, 0); return out.copy(s).setY(0).multiplyScalar(Math.max(0, on * n - (this.vel.x * s.x + this.vel.z * s.z) / n) / n); }
  // the way the stick says, across the floor (nought to one long)
  steer(out) {
    const p = this.p; let x = 0, z = 0; if (this.H.xr) { const h = p.handByHandedness('left'), g = h && h.source && h.source.gamepad; if (g && !h.isHand && !p.menuLock) { x = g.axes.length >= 4 ? g.axes[2] : g.axes[0] || 0; z = g.axes.length >= 4 ? g.axes[3] : g.axes[1] || 0; } if (Math.hypot(x, z) < 0.15) x = z = 0; } else if (p.flatMove && !p.menuLock) { x = p.flatMove.x; z = p.flatMove.z; }
    this.H.stick.x = x; this.H.stick.z = z; const l = Math.hypot(p.fwd.x, p.fwd.z) || 1, fx = p.fwd.x / l, fz = p.fwd.z / l; out.set(fx * -z - fz * x, 0, fz * -z + fx * x); const n = out.length(); return n > 1 ? out.divideScalar(n) : out; }

  // ---------------------------------------------------------------- once a picture
  move(dt) {
    const p = this.p; this.last.t += dt; if (!(dt > 0)) return; dt = Math.min(dt, 0.06);
    if (p.drive || p.knock || p.throwAnim || ((p.seat || p.seatAnim) && !this.own)) { if (this.own) this.give(); this.fresh = true; this.vel.set(0, 0, 0); return; }
    this.stood(); if (this.street) this.street.see(this.pos.y);
    if (!this.own) { if (!this.fresh) { _d.subVectors(this.pos, this.was).divideScalar(dt); if (_d.length() < 12) this.vel.lerp(_d, Math.min(1, dt * 14)); else this.vel.set(0, 0, 0); } this.was.copy(this.pos); this.fresh = false; this.grounded = !(p.jumpY > 0); this.under = p.jumpY || 0; this.air = 'walk'; if (!(p.stride === QUICK)) p.stride = QUICK; return; }
    const v = this.vel; let shoved = false; if (this.shU < 1) { const u = swell(this.shU); this.shU = Math.min(1, this.shU + dt / this.shN); v.addScaledVector(this.sh, swell(this.shU) - u); shoved = this.sh.y > 0; }
    this.under = Math.max(0, this.pos.y - this.ground(this.pos.x, this.pos.z, this.pos.y, 14)); this.ahead();
    if (this.air === 'fly') {
      const led = this.asked && this.guide, most = led ? this.swift : this.most; if (this.asked) { _d.copy(this.want); if (led) this.lead(_d, most, dt); const l = _d.length(); if (l > most) _d.multiplyScalar(most / l); } else { this.steer(_d).multiplyScalar(Math.min(4, most)); _d.y = -Math.min(8, 1.1 + this.under * 0.42); }      // (nobody's said: he drifts down, and the stick still moves him)
      if (led) this.swing(_d, dt); else { _d.sub(v); const m = (this.asked ? this.k : 14) * dt, l = _d.length(); if (l > m) _d.multiplyScalar(m / l); v.add(_d); } }
    else { const E = this.easy; if (!shoved) v.y -= (E ? (v.y > 5 ? this.easyG : v.y > -4 ? 5.5 : G) : G) * dt; const s = this.steer(_d); if (E && !this.grounded && !this.rope) { const f = Math.min(1, dt * 1.8); if (s.lengthSq() > 0.02) { const e = Math.max(E, Math.hypot(v.x, v.z) * (1 - 0.35 * dt / f)); v.x += (s.x * e - v.x) * f; v.z += (s.z * e - v.z) * f; } else { const q = Math.exp(-dt * 0.35); v.x *= q; v.z *= q; } const soft = -Math.max(3.4, Math.min(13, 2.6 + this.under * 0.9)); if (v.y < soft) v.y += (soft - v.y) * Math.min(1, dt * 10); } else if (this.grounded) { const x = s.x * ROOF - v.x, z = s.z * ROOF - v.z, l = Math.hypot(x, z), m = l > 1e-4 ? Math.min(1, (7 + l * 4) * dt / l) : 1; v.x += x * m; v.z += z * m; this.ran += dt; } else { v.x += s.x * 5 * dt; v.z += s.z * 5 * dt; if (!this.rope) { const h = Math.hypot(v.x, v.z), q = Math.exp(-dt * (h > 25 ? 0.5 : 0.08)); v.x *= q; v.z *= q; const soft = -Math.max(6, Math.min(22, 5 + this.under * 1.6)); if (v.y < soft) v.y += (soft - v.y) * Math.min(1, dt * 9); } } const l = v.length(), most = Math.max(this.most, 12) * 1.2; if (l > most && !E) v.multiplyScalar(Math.max(most / l, 1 - 3.5 * dt)); }
    const led = this.led = this.asked && this.guide && this.air === 'fly'; this.guide = false; this.hitN = 0; this.ek = led ? 5 : this.ek + (0.9 - this.ek) * Math.min(1, dt * 1.6); this.edges(v, this.ek); const n = Math.min(60, Math.max(1, Math.ceil(v.length() * dt / STEP))), h = dt / n, flying = this.asked && (led ? this.want.y > -0.3 * this.want.length() : this.want.y > 0.3); this.asked = false; _b.copy(this.pos); this.grounded = false; for (let i = 0; i < n; i++) this.step(h);
    if (led && this.hitN > 0.5 && !this.inside) { this.climb = 0.45; this.cx = this.hx; this.cz = this.hz; }
    // (what's moved is the room: you, and wherever you really are in it)
    const R = p.rig.position; R.x += this.pos.x - _b.x; R.z += this.pos.z - _b.z; R.y += this.pos.y - _b.y; this.rise = this.pos.y - (p.floorY || 0); p.rig.updateMatrixWorld(true);
    if (this.grounded) this.loose = 0; else if ((this.loose += dt) > 0.12 && this.air === 'walk') this.air = 'swing'; if (this.grounded && !flying) this.down(); this.brush(dt); }
  // (through the leaves: slower, unless he's flying, and they rustle)
  brush(dt) { const T = this.tops, P = this.pos; this.rustle -= dt; if (!T.P || P.y > SKY || P.y < 0.8) return; const k = T.leaves(P.x, P.y + this.eyeUp * 0.7, P.z); if (!k) return; if (this.rustle <= 0 && this.vel.length() > 3) { this.rustle = 0.35; this.H.noise('rustle', null, 0.6); this.H.say('tree'); } if (!this.led) this.vel.multiplyScalar(Math.exp(-dt * 1.2 * k)); }
  down() { const hard = this.fell || 0; this.fell = 0; this.easy = 0; if (this.air !== 'walk') { this.air = 'walk'; this.ran = 0; this.shU = 1; if (this.p.flatMode && !this.H.xr && hard > 2) this.p.landK = clamp(hard / 11, 0.2, 1); if (hard > 3) { this.H.say('land'); this.H.noise('thump', null, clamp(hard / 14, 0.15, 1)); for (const h of this.H.hands) this.H.buzz(h, clamp(hard / 14, 0.15, 0.7), 50); if (this.H.who && this.H.who.landed) this.H.who.landed(hard); } } const f = this.room.floorAt ? this.room.floorAt(this.pos.x, this.pos.z) || 0 : 0; if (Math.abs(this.pos.y - f) >= 0.06) return;
    // (down at a run: he runs it off, a few steps, and then it's ordinary walking. His speed isn't gone the moment his feet touch)
    if (this.ran < 1.4) { this.steer(_d); if (Math.hypot(_d.x * ROOF - this.vel.x, _d.z * ROOF - this.vel.z) > 1) return; } this.give(); }
  // slower and slower towards the edge of the map, and up at the top of the sky
  edges(v, k = 0.9) { const B = this.room.outer || this.room.bounds, P = this.pos, lim = (d) => Math.max(0, (d - 0.6) * k); if (B) { if (v.x > 0) v.x = Math.min(v.x, lim(B.x1 - P.x)); else v.x = Math.max(v.x, -lim(P.x - B.x0)); if (v.z > 0) v.z = Math.min(v.z, lim(B.z1 - P.z)); else v.z = Math.max(v.z, -lim(P.z - B.z0)); } if (v.y > 0) v.y = Math.min(v.y, Math.max(0, (this.ceiling - P.y) * k)); }

  // ---------------------------------------------------------------- flying: the way he's asked to go, made the way he can (flight.js: guide)
  lead(d, most, dt) {
    this.capped -= dt; this.climb -= dt; const l = d.length(); if (l < 2) return; if (!this.inside) { this.lift(d, l, most, dt); this.turn(d); }
    // (stopped by something all the same: up it, and if there's an eave over him, out from under that first)
    if (this.climb > 0 && !this.inside) { if (this.capped > 0.2) { d.set(this.cx * 6, -0.5, this.cz * 6); this.climb = 0.45; } else { d.x *= 0.3; d.z *= 0.3; d.y = Math.max(d.y, Math.min(18, l)); } } }
  // over the top of what's in front: a roof, a wall, a tree. Where it is and how high's looked at a few places a picture, further ahead the faster he's going, and he starts up in good time, his speed kept
  lift(d, l, most, dt) {
    const P = this.pos, v = this.vel, h = Math.hypot(d.x, d.z), up = d.y / (h || 1), S = this.ups || (this.ups = Array.from({ length: 9 }, () => ({ x: 0, z: 0, h: 0, t: 9 }))); for (const s of S) s.t += dt; if (h < 1) { this.rose = 0; return; } const hx = d.x / h, hz = d.z / h, f = this.floor(P.x, P.z), y = P.y; let need = -9;
    if (l > most + 2 && up > -0.14 && y - f < (this.room.park ? 14 : 8)) need = 0.17;      // (too low to go as fast as that: up a bit)
    if (y < SKY + 1 && up > -0.55) {
      const far = 3 + Math.min(most * 1.1, Math.max(h, Math.hypot(v.x, v.z))) * 1.4; this.upN = ((this.upN || 0) + 1) % 4; for (const i of [0, 1 + this.upN * 2, 2 + this.upN * 2]) { const s = S[i], q = i ? far * Math.pow(i / 8, 1.3) : 1.6; s.x = P.x + hx * q; s.z = P.z + hz * q; s.h = this.roof(s.x, s.z); s.t = 0; }
      if (this.capped <= 0) for (const s of S) { if (s.t > 0.4) continue; const x = s.x - P.x, z = s.z - P.z, q = x * hx + z * hz; if (q < 0.7 || Math.abs(x * hz - z * hx) > 1.5 + q * 0.08) continue; const n = (s.h + 1.2 - y) / Math.max(0.9, q - 2.5); if (n > need && s.h > f + 0.7) need = n; } }
    const w = need > up ? Math.min(2.6, need) - up : 0; this.rose = (this.rose || 0) + (w - (this.rose || 0)) * Math.min(1, dt * (w > this.rose ? 16 : 4)); if (this.rose > 0.01) { d.y = h * (up + this.rose); d.multiplyScalar(l / d.length()); } }
  // the top of whatever's there: ground, roofs, trees with their leaves on, Nan's own house
  roof(x, z) { const S = this.H.g.solid, T = this.tops; let h = this.floor(x, z); if (T && T.P) { h = Math.max(h, T.at(x, z)); for (const t of T.near(x, z)) if ((t.x - x) ** 2 + (t.z - z) ** 2 < (t.r + 0.4) ** 2 && t.y + t.h > h) h = t.y + t.h; } if (S && S.done && Math.abs(x) < 45 && Math.abs(z) < 45 && h < 8.3) { _a.set(x, 8.4, z); _e.set(x, 0, z); if (S.hits(_a, _e, 8.4 - h, _o)) h = Math.max(h, 8.4 - _o.d); } return h; }
  // round he comes at the edge of the map, and level at the top of the sky: turned, never stopped. (Which way he's going, not which way you're looking)
  turn(d) {
    const B = this.room.outer || this.room.bounds, P = this.pos, v = this.vel, sm = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, l = d.length();
    if (d.y > 0) { const k = sm(1 - (this.ceiling - P.y - 1) / (10 + d.y * 0.7)); if (k > 0) { d.y *= 1 - k; let h = Math.hypot(d.x, d.z); if (h < 0.2 * l) { d.x = this.H.look.x; d.z = this.H.look.z; h = Math.hypot(d.x, d.z) || 1; } const q = Math.sqrt(Math.max(0, l * l - d.y * d.y)) / h; d.x *= q; d.z *= q; } }
    // (the edge is a big rounded square, so there's always a way along it and no corner to be caught in: the nearer it, the more he's turned along it, whichever way round he's already going)
    const h = Math.hypot(d.x, d.z); if (!B || h < 1) return; const W = (B.x1 - B.x0) / 2 - 2, D = (B.z1 - B.z0) / 2 - 2, r = Math.min(W, D) * (this.room.park ? 0.75 : 0.92), m = Math.min(r, 8 + Math.max(h, Math.hypot(v.x, v.z))), px = P.x - (B.x0 + B.x1) / 2, pz = P.z - (B.z0 + B.z1) / 2, qx = Math.max(0, Math.abs(px) - W + r) * Math.sign(px), qz = Math.max(0, Math.abs(pz) - D + r) * Math.sign(pz), q = Math.hypot(qx, qz), k = q > 0 ? sm(1 - (r - q) / m) : 0;
    if (k <= 0) { this.round = 0; this.turned = false; return; } const nx = this.ox = qx / q, nz = this.oz = qz / q, most = k > 0.94 ? -0.2 * h : h * (1 - k), o = d.x * nx + d.z * nz; if (o <= most) return; const a = d.z * nx - d.x * nz, c = v.z * nx - v.x * nz; if (!this.round || a * this.round < -0.5 * h) this.round = Math.abs(a) > 0.15 * h ? Math.sign(a) : Math.sign(c) || 1; const g = this.round * Math.sqrt(h * h - most * most); d.x = nx * most - nz * g; d.z = nz * most + nx * g; if (!this.turned && k > 0.3) { this.turned = true; this.H.say('edge'); } }
  // he's swung round to it, his speed kept, rather than stopped and set off again; quicker the slower he's going
  swing(d, dt) {
    const v = this.vel, s = v.length(), w = d.length(); if (s < 5 || w < 2) { d.sub(v); const m = this.k * dt, l = d.length(); if (l > m) d.multiplyScalar(m / l); v.add(d); return; }
    _a.copy(v).divideScalar(s); _b.copy(d).divideScalar(w); const c = clamp(_a.dot(_b), -1, 1), a = Math.acos(c), e = this.round ? (this.room.park ? 1.7 : 2) : 1, t = Math.min(a * (1 - Math.exp(-dt * 10 * e)), clamp(100 / s, 1.4, 4.5) * e * dt);      // (e: brisker where he's being turned at the edge, and more so along Tewkes Road, where there's less room to do it in)
     if (a > 1e-3) { _x.crossVectors(_a, _b); if (_x.lengthSq() < 1e-4) _x.set(0, 1, 0); if (this.round && a > 1.6) _x.set(0, v.x * this.oz - v.z * this.ox < 0 ? -1 : 1, 0);      // (right round at the edge: by way of the middle of the map, never by way of the edge)
      _a.applyAxisAngle(_x.normalize(), t); } v.copy(_a).multiplyScalar(s + clamp(w - s, -this.k * 1.4 * dt, this.k * dt)); }
  // (round a lamp post or a tree trunk, not stopped by it)
  slip(x, z, r) { const P = this.pos, v = this.vel, R = r + WIDE; let dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz); if (d >= R) return; const h = Math.hypot(v.x, v.z); if (d < 0.02) { dx = -v.z; dz = v.x; d = h || 1; } dx /= d; dz /= d; P.x = x + dx * R; P.z = z + dz * R; const n = v.x * dx + v.z * dz; if (n >= 0 || h < 0.1) return; let a = v.x - dx * n, b = v.z - dz * n, t = Math.hypot(a, b); if (t < 0.15 * h) { a = -dz; b = dx; t = 1; } v.x = a / t * h; v.z = b / t * h; }

  // a little way: the falling's done, then what he's hanging from, then what's solid
  step(dt) {
    const P = this.pos, v = this.vel; if (this.rope) this.rope(P, v, dt, this); const x0 = P.x, z0 = P.z, y0 = P.y; P.x += v.x * dt; P.z += v.z * dt; P.y += v.y * dt; if (y0 > SKY && P.y > SKY) return;
    P.y = y0; this.across(x0, z0, y0); P.y += v.y * dt; if (v.y > 0) this.over(y0);
    const g = this.ground(P.x, P.z, y0, Math.max(0, y0 - P.y) + 0.02); if (P.y <= g + 1e-4) { if (v.y < 0) { this.fell = Math.max(this.fell || 0, -v.y); v.y = 0; } P.y = g; if (!(v.y > 0 && this.shU < 1 && this.sh.y > 0)) this.grounded = true; } }      // (pushing off: the grass, or the doorstep, is a bit higher than the floor under it, and he's not down on it)
  // sideways: near the ground it's what stops anybody on foot; higher up, the walls and roofs themselves
  across(x0, z0, y0) {
    const P = this.pos, S = this.H.g.solid, low = y0 - this.floor(P.x, P.z) < LOW; if (P.x === x0 && P.z === z0) return;
    if (low && !(this.led && this.room.park && this.room.park.field('walk', P.x, P.z) === null)) { _at.x = P.x; _at.z = P.z; this.p.lean.stop(_at, null); const dx = _at.x - P.x, dz = _at.z - P.z, d = Math.hypot(dx, dz); if (d > 1e-5) { this.bump(dx / d, 0, dz / d); P.x = _at.x; P.z = _at.z; } }
    if (S && S.done) for (let go = 0; go < 2; go++) { let dx = P.x - x0, dz = P.z - z0; const l = Math.hypot(dx, dz); if (l < 1e-6) return; dx /= l; dz /= l; let best = 1e9, nx = 0, nz = 0;
      for (const h of [STRIDE + 0.05, this.eyeUp * 0.62, this.eyeUp]) { _a.set(x0, y0 + h, z0); _d.set(x0 + dx, y0 + h, z0 + dz); if (S.hits(_a, _d, l + WIDE, _o) && _o.d < best) { const q = Math.hypot(_o.nx, _o.nz); if (q < 0.3 * Math.abs(_o.ny)) continue; best = _o.d; nx = _o.nx / q; nz = _o.nz / q; } }
      if (best > 1e8) break; const back = (l + WIDE - best) * Math.max(0.2, -(dx * nx + dz * nz)); P.x += nx * back; P.z += nz * back; this.bump(nx, 0, nz); }
    if (!low && this.tops.P) { const T = this.tops, bad = (x, z) => { const l = Math.hypot(x - x0, z - z0) || 1; return T.at(x + (x - x0) / l * WIDE * 0.8, z + (z - z0) / l * WIDE * 0.8) > y0 + STRIDE && T.what !== 'ground'; }; if (bad(P.x, P.z)) { const thin = this.led && (T.what === 'tree' ? T.tree : T.what === 'post' ? T.post : null); if (thin) { this.slip(thin.x, thin.z, thin.trunk || Math.max(thin.w, thin.d) / 2 || 0.1); return; } const nx = P.x, nz = P.z; if (T.at(x0, z0) > y0 + STRIDE && T.what !== 'ground') return this.free(x0, z0, y0); if (!bad(nx, z0)) { P.z = z0; this.bump(0, 0, nz > z0 ? -1 : 1); } else if (!bad(x0, nz)) { P.x = x0; this.bump(nx > x0 ? -1 : 1, 0, 0); } else { P.x = x0; P.z = z0; const h = Math.hypot(this.vel.x, this.vel.z) || 1; this.bump(-this.vel.x / h, 0, -this.vel.z / h); } } } }
  // (in the side of something already, under its eaves: out the nearest way)
  free(x, z, y) { const P = this.pos, T = this.tops; P.x = x; P.z = z; for (let r = 0.25; r < 6; r += 0.25) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, c = Math.cos(a), s = Math.sin(a); if (T.at(x + c * r, z + s * r) <= y + STRIDE) { P.x = x + c * Math.min(r, 0.12); P.z = z + s * Math.min(r, 0.12); this.bump(c, 0, s); return; } } }
  // up: a ceiling, a beam, the underside of a roof
  over(y0) { const P = this.pos, S = this.H.g.solid, C = this.room.park && this.room.park.club; let top = 1e9; if (S && S.done) { _a.set(P.x, y0 + this.eyeUp - 0.15, P.z); _d.set(P.x, _a.y + 1, P.z); if (S.hits(_a, _d, 0.15 + HEAD + (P.y - y0), _o)) top = _a.y + _o.d; } if (C && C.near && y0 < 2.4 && C.inside(P.x, P.z)) top = Math.min(top, C.roof(P.x, P.z)); top -= HEAD + this.eyeUp; if (P.y > top) { P.y = Math.max(Math.min(y0, P.y), top); this.capped = 0.5; this.bump(0, -1, 0); } }
  bump(nx, ny, nz) { const v = this.vel, n = v.x * nx + v.y * ny + v.z * nz, L = this.last; if (n < 0) { if (ny === 0 && -n > this.hitN) { this.hitN = -n; this.hx = nx; this.hz = nz; } v.x -= nx * n; v.y -= ny * n; v.z -= nz * n; if (-n > 1.5) { L.x = this.pos.x; L.y = this.pos.y; L.z = this.pos.z; L.nx = nx; L.ny = ny; L.nz = nz; L.hard = -n; L.t = 0; } } }

  // ---------------------------------------------------------------- what's there
  floor(x, z) { const R = this.room; return (R.floorAt ? R.floorAt(x, z) : 0) || 0; }
  // what's under his feet: the floor, or a roof, a car, a table... (deep: how far down to look for it)
  ground(x, z, y, deep) { let g = this.floor(x, z); const S = this.H.g.solid; if (y - g < 0.03) { if (y < g) return g; } if (S && S.done && Math.abs(x) < 46 && Math.abs(z) < 46) { _a.set(x, y + STRIDE, z); _d.set(x, y - 1, z); if (S.hits(_a, _d, STRIDE + deep, _o) && Math.abs(_o.ny) > 0.35 * Math.hypot(_o.nx, _o.ny, _o.nz)) g = Math.max(g, _a.y - _o.d); } if (this.tops && this.tops.P && y - g > LOW - 0.4) { const t = this.tops.at(x, z); if (t <= y + STRIDE && t > g) g = t; } return g; }
  top(x, z) { return this.tops && this.tops.P ? this.tops.at(x, z) : this.floor(x, z); }
  ray(from, dir, far, out) {
    const S = this.H.g.solid; let d = far, hit = false; out.what = 'house'; out.tree = null; _a.copy(from).add(dir); if (S && S.done && S.hits(from, _a, far, _o)) { d = _o.d; hit = true; const l = Math.hypot(_o.nx, _o.ny, _o.nz) || 1; out.nx = _o.nx / l; out.ny = _o.ny / l; out.nz = _o.nz / l; }
    if (dir.y < 0) { const g = (from.y - this.floor(from.x, from.z)) / -dir.y; if (g >= 0 && g < d) { d = g; hit = true; out.nx = 0; out.ny = 1; out.nz = 0; out.what = 'ground'; } }
    if (this.tops && this.tops.P && this.tops.ray(from, dir, d, _r)) { Object.assign(out, _r); return out; }
    if (!hit) return null; out.d = d; out.x = from.x + dir.x * d; out.y = from.y + dir.y * d; out.z = from.z + dir.z * d; return out; }
  // (the park's told where you're off to, so it's there when you arrive: levels/park.js)
  ahead() { const K = this.room.park; if (!K) return; const A = K.ahead || (K.ahead = { x: 0, z: 0 }), v = this.vel, k = Math.hypot(v.x, v.z) > 9 ? 1.1 : 0; A.x = v.x * k; A.z = v.z * k; }

  // ---------------------------------------------------------------- somewhere else, at once
  place(x, y, z) { const p = this.p, R = p.rig.position; this.stood(); R.x += x - this.pos.x; R.z += z - this.pos.z; R.y += y - this.pos.y; this.rise += y - this.pos.y; p.rig.updateMatrixWorld(true); this.pos.set(x, y, z); p.resetHandHistory && p.resetHandHistory(); }
  jumpTo(to, yaw = null) {
    const p = this.p; if (p.drive) return null; this.take(); _at.x = to.x; _at.z = to.z; const g = this.floor(to.x, to.z); if (to.y - g < LOW) p.lean.stop(_at, null); const y = Math.max(to.y, this.ground(_at.x, _at.z, to.y + 0.6, 1.4)); this.place(_at.x, y, _at.z); if (yaw != null) { const have = Math.atan2(-p.fwd.x, -p.fwd.z); if (this.H.xr) p.rotateAroundHead(Math.atan2(Math.sin(yaw - have), Math.cos(yaw - have))); else p.flatYaw = yaw - p.rig.rotation.y; } this.vel.set(0, 0, 0); this.air = 'swing'; return this.pos; }
}
