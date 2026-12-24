B='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/levels/clubpool.js'
s=open(B).read()
a=s.index("// THE BALLS AND THE CUE"); b=s.index("import * as THREE")
s='''// THE POOL TABLE at the clubhouse: its balls, its cue and whose go it is (clubin.js draws the table itself; clubballs.js does the sums; your own shot's in xmas/poolshot.js). A pub's set: seven reds, seven yellows, the black, the white.
//
//   new ClubPool(group, uniforms, room)   group: the clubhouse's; room: the piece of shader that shows the room in what shines
//   update(dt, a, b)      every picture you're in the clubhouse for, with where you are (the building's metres): rolls them, and shows them if you're near enough to see
//   play(dt, game, hint)  you at the table: hands, cue, the view over the white (poolshot.js, fetched when you first come near)
//   tap(ray, reach)       phone and mouse: a tap on the table gets you down to it. True if it was the table
//   still, d, over        nothing's rolling; how far off you are; it's about to be set up again
//   x, z, vx, vz, up      every ball's (the table's own metres, from its middle: x across, z along; up: 2 on the table, 1 dropping, 0 gone). 0-6 red, 7 the black, 8-14 yellow, 15 the white. sums: the lot (clubballs.js)
//
// A PROPER GAME (xmas/poolgame.js). Till game's set the table looks after itself: the white comes back, it racks up again when it's over, and anybody can have a go
//   game = anything       it does nothing by itself from now on: onShot is told once everything's stopped, and that's it
//   can(by)               whose go it is: 'me' is whoever's in the headset or on the screen; anybody else's hit doesn't count. null: anybody's
//   onShot(s)             { by, first: 'red' | 'yellow' | 'black' | null, potted: ['red', ...] in order, ids, white: it went in, cushion: how many balls touched one after the first hit, off: [], time }
//   onPot(kind, i)        the moment one goes down
//   rack(), place(x, z), hand(on)      set up; the white put down there (the table's own metres), or as near as it fits; the white's yours to put down behind the line till you hit it
//   shoot(x, z, v, spin, by)           a shot from the white towards x, z (the BUILDING's metres), v metres a second (0.8 soft, 2, 4 hard, 6.5 to break), spin { side, top } -1 to 1. The cue comes off the rails and plays it. False if it can't
//   strike(nx, nz, v, spin, by)        the same, now, with no cue shown: for somebody who's got their own in their hands
//   view(on), onPlay(), onBack(), onCue()      down over the white, or stood up again; PLAY POOL and BACK were pressed (if you've set them: otherwise they just happen); you've picked the cue up
//   aiming                you're lining one up
//   dispose()
//
// Nothing's worked out while they're still, and none of it's in the physics.
'''+s[b:]
s=s.replace("import { sfx } from '../audio.js';\n","import { sfx } from '../audio.js';\nimport { Balls, N, WHITE, BLACK, H, HA, HB, HEAD, HOLES, TOP, kindOf } from './clubballs.js';\n")
a=s.index("const N = 16, WHITE = 15"); b=s.index("const LAMPS = ["); s=s[:a]+"const BED = POOL.bed, RAIL = POOL.rail, LONG = 1.45;\n"+s[b:]
a=s.index("const TINT = "); b=s.index("const VERT = `")
s=s[:a]+'''const TINT = { red: [0.62, 0.02, 0.018], yellow: [0.86, 0.5, 0.02], black: [0.012, 0.012, 0.014], white: [0.86, 0.82, 0.7] };
const V = () => new THREE.Vector3(), _a = V(), _c = V(), _d = V(), _p = V(), _s = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _one = V().setScalar(1), UP = new THREE.Vector3(0, 1, 0), num = (v) => (+v).toFixed(4);

'''+s[b:]
a=s.index("    this.x = new Float32Array(N);"); b=s.index("  // lying across the end they break from")
s=s[:a]+'''    const t = this.sums = new Balls(); for (const k of ['x', 'z', 'y', 'vx', 'vz', 'up']) this[k] = t[k]; t.hear = (what, w, i) => this.heard(what, w, i); this.q = Array.from({ length: N }, () => new THREE.Quaternion()); this.white = { x: 0, z: 0 }; this.acc = 0;
    this.game = null; this.turn = null; this.by = null; this.live = false; this.inHand = false; this.onShot = this.onPot = this.onPlay = this.onBack = this.onCue = null; this.me = null; this.asked = false; this.over = 0;
    this.cue = { at: V(), dir: V(), to: V(), tod: V(), mode: 'rest', t: 0, hand: null }; this.t = 0; this.d = 99; this.rack(); this.restCue(true); this.draw();
  }
  get still() { return !this.sums.moving; }
  get moving() { return this.sums.moving; }
  get aiming() { return !!(this.me && this.me.aiming); }
  // ---- whose go it is, and what happened
  can(by) { this.turn = by == null ? null : by; if (this.me) this.me.turned(); }
  mayI(by = 'me') { return this.turn === null || this.turn === by; }
  // set up for a new game: the triangle with its black on the spot, the white just behind the line
  rack() { this.sums.rack(); for (let b = 0; b < N; b++) this.q[b].setFromEuler(new THREE.Euler(b === BLACK ? -1.1 : b * 2.1, b * 1.3, b === BLACK ? 0.3 : b)); this.over = 0; this.live = false; this.acc = 0; this.dirty = true; }
  place(x, z) { const p = this.sums.place(x, z, this.inHand ? HEAD : HB); this.dirty = true; return p; }
  hand(on = true) { this.inHand = !!on; if (on) this.place(0, HEAD - 0.03); }
  strike(nx, nz, v, spin, by) { if (!this.still || this.over || this.up[WHITE] !== 2 || by !== undefined && !this.mayI(by)) return false; this.by = by !== undefined ? by : this.turn; this.inHand = false; this.live = true; this.acc = 0; this.sums.strike(nx, nz, v, spin); this.say('poolball', Math.min(1, 0.25 + v * 0.2), this.x[WHITE], this.z[WHITE]); return true; }
  knock(i, vx, vz) { const v = Math.hypot(vx, vz); if (i === WHITE && this.still && v > 0.05) this.strike(vx / v, vz / v, v, null); else this.sums.push(i, vx, vz); }
  // they've all stopped. In a proper game that's for whoever's running it; otherwise the white comes back if it went down, and it's set up again once the black's gone (or everything else has)
  settle() {
    this.dirty = true; const s = this.sums.shot; if (this.live && s) { this.live = false; if (this.onShot) this.onShot({ by: this.by, ...s }); } if (this.game) return;
    let left = 0; for (let i = 0; i < WHITE; i++) if (this.up[i] && i !== BLACK) left++; if (!this.up[BLACK] || (!left && !this.up[WHITE])) { this.over = 2.5; return; } if (!this.up[WHITE]) { this.hand(true); this.say('clack', 0.3, this.x[WHITE], this.z[WHITE]); } }
  heard(what, w, i) { if (what === 'ball') this.click('poolball', w, i); else if (what === 'cushion') this.click('hit_soft', w * 0.6, i); else if (what === 'pot') { this.say('hit_soft', Math.min(0.8, 0.3 + w * 0.15), this.x[i], this.z[i]); if (this.onPot && this.live) this.onPot(kindOf(i), i); } else this.say('thud', 0.35, this.x[i], this.z[i]); }
  click(name, v, i) { if (v < 0.03 || this.t - (this.clicked || 0) < 0.03 && v < (this.hard || 0)) return; this.clicked = this.t; this.hard = v; this.say(name, Math.min(1, 0.12 + v * 0.35), this.x[i], this.z[i]); }

'''+s[b:]
s=s.replace("  letGo() { const h = this.cue.hand; if (h && h.extra === TAG) { h.extra = null; h.extraCurl = null; } this.cue.lost = 0; this.restCue(); }\n","")
a=s.index("  draw() { this.dirty"); b=s.index("  say(name, vol, x, z)")
s=s[:a]+'''  draw() { this.dirty = false; const e = this.acc; for (let i = 0; i < N; i++) { const s = i === WHITE ? POOL.white / POOL.ball : 1; if (this.up[i]) _m.compose(_p.set(POOL.x + this.x[i] + this.vx[i] * e, BED + POOL.ball * s + this.y[i], POOL.z + this.z[i] + this.vz[i] * e), this.q[i], _a.setScalar(s)); else _m.makeScale(0, 0, 0).setPosition(POOL.x, 0.3, POOL.z); this.balls.setMatrixAt(i, _m); } this.balls.instanceMatrix.needsUpdate = true; this.white.x = POOL.x + this.x[WHITE]; this.white.z = POOL.z + this.z[WHITE]; }
'''+s[b:]
a=s.index("on = d < 10; this.d = d;"); b=s.index("  // ---- a shot without holding the cue")
s=s[:a]+'''on = d < 10; this.d = d; if (this.balls.visible !== on) this.balls.visible = this.stick.visible = on; if (!on) { if (!this.game && (!this.still || this.over)) this.rack(); if (this.me) this.me.away(); return; }
    this.t += dt; if (!this.still) this.roll(Math.min(dt, 0.05)); else if (this.over && (this.over -= dt) <= 0) { this.over = 0; this.rack(); } if (this.dirty) this.draw(); this.cueing(dt);
  }
  // ---- the balls rolling: so many small steps, the same ones however fast the pictures come
  roll(dt) {
    const t = this.sums; this.acc += dt; while (this.acc >= H && t.moving) { this.acc -= H; t.step(); } if (!t.moving) this.acc = 0;
    for (let i = 0; i < N; i++) { const w = Math.hypot(t.wx[i], t.wy[i], t.wz[i]); if (this.up[i] && w > 0.05) this.q[i].premultiply(_q.setFromAxisAngle(_a.set(t.wx[i] / w, t.wy[i] / w, t.wz[i] / w), w * dt)); }
    this.dirty = true; if (!t.moving) this.settle();
  }

'''+s[b:]
a=s.index("  // ---- a shot without holding the cue"); b=s.index("  // (a direction in the game's metres, as the building has it)")
s=s[:a]+'''  // ---- how the cue lies for a shot along nx, nz: up over the cushion (or a ball) that's behind the white, its tip where the spin wants it. back: how far off the white it is. (Into out.at and out.dir, the table's own metres)
  lie(nx, nz, back, spin, out) {
    const x = this.x[WHITE], z = this.z[WHITE], r = POOL.white, a = spin ? spin.side * 0.5 * r : 0, b = spin ? spin.top * 0.5 * r : 0; let e = 9; if (nx) e = Math.min(e, (HA + (nx > 0 ? x : -x)) / Math.abs(nx)); if (nz) e = Math.min(e, (HB + (nz > 0 ? z : -z)) / Math.abs(nz)); let t = Math.max(0.05, Math.atan2(RAIL + 0.022 - BED - r - b, Math.max(0.03, e)));
    for (let i = 0; i < WHITE; i++) { if (this.up[i] !== 2) continue; const dx = this.x[i] - x, dz = this.z[i] - z, l = -(dx * nx + dz * nz); if (l > 0.02 && l < 1.3 && Math.abs(dx * nz - dz * nx) < POOL.ball + 0.012) t = Math.max(t, Math.atan2(POOL.ball * 2 + 0.014 - r - b, l)); }
    t = Math.min(0.62, t); const c = Math.cos(t), s = Math.sin(t), f = Math.sqrt(Math.max(0, r * r - a * a - b * b)) + back + LONG; out.dir.set(nx * c, -s, nz * c); out.at.set(x - nz * a + nx * s * b, BED + r + c * b, z + nx * a + nz * s * b).addScaledVector(out.dir, -f); return out; }
  // ---- a shot by somebody who's not holding it: the cue comes off the rails, draws back and plays it
  shoot(x, z, v = 2, spin = null, by = undefined) { const c = this.cue; if (!this.still || this.over || this.up[WHITE] !== 2 || c.mode === 'hand' || c.mode === 'shot' && c.t < 0.75 || by !== undefined && !this.mayI(by)) return false; const dx = x - POOL.x - this.x[WHITE], dz = z - POOL.z - this.z[WHITE], l = Math.hypot(dx, dz); if (l < 0.012) return false;
    c.mode = 'shot'; c.t = 0; c.v = Math.min(TOP, v); c.nx = dx / l; c.nz = dz / l; c.spin = spin; c.by = by; c.hit = false; return true; }
  tap(ray, reach) {
    this.group.worldToLocal(_c.copy(ray.origin)); this.turnIn(_d.copy(ray.direction)); if (!this.balls.visible || _d.y > -0.02) return false; const t = (BED + POOL.ball - _c.y) / _d.y; if (t < 0 || t > reach || this.d > 1.3) return false; if (Math.abs(_c.x + _d.x * t - POOL.x) > HA + 0.12 || Math.abs(_c.z + _d.z * t - POOL.z) > HB + 0.12) return false; if (this.me) this.me.start(); return true; }
  view(on) { if (this.me) this.me.view(on); }
  cueing(dt) {
    const c = this.cue;
    if (c.mode === 'shot') { c.t += dt; const T = c.t, back = T < 0.42 ? 0.05 + 0.17 * Math.sin(Math.min(1, T / 0.42) * Math.PI / 2) : T < 0.5 ? 0.22 - 0.22 * ((T - 0.42) / 0.08) ** 2 : -0.05 * Math.min(1, (T - 0.5) / 0.08);
      if (!c.hit) { this.lie(c.nx, c.nz, Math.max(0, back), c.spin, SHOT); c.to.copy(SHOT.at); c.tod.copy(SHOT.dir); } else c.to.copy(SHOT.at).addScaledVector(SHOT.dir, -back); const k = T < 0.42 ? 1 - Math.exp(-dt * 14) : 1; c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); this.setCue();
      if (!c.hit && T >= 0.5) { this.lie(c.nx, c.nz, 0, c.spin, SHOT); c.hit = true; this.strike(c.nx, c.nz, c.v, c.spin, c.by); } if (T > 0.75 && (this.still || T > 1.6)) this.restCue(); return; }
    if (c.mode === 'rest' && c.t < 1) { c.t += dt; const k = c.t >= 1 ? 1 : 1 - Math.exp(-dt * 7); c.at.lerp(c.to, k); c.dir.lerp(c.tod, k).normalize(); if (c.t < 0.5) c.at.y += dt * 0.5; this.setCue(); }
  }
  // ---- you: fetched when you first come near
  play(dt, game, hint) { if (this.me) { this.me.update(dt); return; } if (this.asked || !(this.d < 6) || !this.balls.visible) return; this.asked = true; import('../xmas/poolshot.js').then(m => { if (!this.gone) this.me = new m.PoolShot(this, game, hint); }).catch(e => console.warn('the pool table', e)); }
'''+s[b:]
s=s.replace("  turn(v) { const e = this.group.matrixWorld.elements,","  turnIn(v) { const e = this.group.matrixWorld.elements,")
s=s.replace("  dispose() { this.letGo(); for","  dispose() { this.gone = true; if (this.me) this.me.dispose(); this.me = null; for")
s=s.replace("export class ClubPool {","const SHOT = { at: V(), dir: V() };\nexport class ClubPool {")
open(B,'w').write(s)
M='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/js/xmas/main.js'
m=open(M).read(); a="room.park.club.pool.play(dt, player, touch.hint);"; assert m.count(a)==1; m=m.replace(a,"room.park.club.pool.play(dt, game, touch.hint);"); open(M,'w').write(m)
