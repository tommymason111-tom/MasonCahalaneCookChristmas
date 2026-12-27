// ROOM ROUND YOU while there's a food fight on (foodfight.js). Somebody's face filling the view, in a headset most of all, is what puts people off, so while it lasts:
//   - anybody going anywhere goes round you, never past your nose (reroute: the way there's found as if you were a table; and steer: they bear off if you've moved since);
//   - anybody stood about keeps an arm's length and a half off, and steps off to whichever side there's room, out of your way, if you walk at them;
//   - backed into a corner with no way out they turn away and get right down with their arms over their head, out of your eye line, and they're off round the side of you as soon as you let them.
// It's the family's own walking and their own feet doing it (gait.js steps wherever they're moved to), never through the furniture. Nothing's kept once it's over: stop() gives
// everybody their own steering back.
const KEEP = 1.7, NEAR = 1.35, ROUND = 1.5, FAST = 2.3, LOOK = 1.7;      // (metres from the middle of your head to the middle of them: where they'd like to be, as near as they'll have it, how wide they go round you; how quick they'll shift; and how many seconds ahead they see you coming)
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), TRY = [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1], OWN = ['steer', 'goTo'];

export class Space {
  // on.off(c, x, z): somebody's been backed up and is on their way to x, z (whatever they were up to waits till they're there). on.low(c, down): there's no way out, down they get; or they're up again
  constructor(g, on) { this.g = g; this.on = on; this.L = []; this.cells = []; }
  start() { if (this.L.length) return; for (const c of this.g.cast) { const own = {}, q = { c, own, vx: 0, vz: 0, side: 0, sideT: 0, nearT: 0, outT: 0, low: false, lowT: 0, lowAll: 0, no: false, r: ROUND, px: 0, pz: 0 }, steer = c.steer, goTo = c.goTo; for (const k of OWN) if (Object.prototype.hasOwnProperty.call(c, k)) own[k] = c[k];
    c.steer = (dir, pos, extra) => this.round(q, steer.call(c, dir, pos, extra), pos); c.goTo = (...a) => { const r = goTo.apply(c, a); if (!(q.outT > c.t)) { this.reroute(q); if (q.no) { c.state = 'idle'; c.afterWalk = null; c.stateT = 0; c.nextMove = 1.5 + Math.random() * 2; c.path = null; c.walkGoal = null; c.walkProbe = null; c.walkT = 0; } } return r; };      // (no: only past your nose. Not now, then)
    this.L.push(q); } }
  stop() { for (const q of this.L) { if (q.low) this.up(q); for (const k of OWN) if (q.own[k]) q.c[k] = q.own[k]; else delete q.c[k]; } this.L.length = 0; }
  // (is it floor anybody can stand on? and how far is there that way, up to n steps of 0.3 m)
  free(x, z) { const nav = this.g.room.nav; if (!nav) return true; const k = nav.idx(x, z); return k >= 0 && !!nav.free[k]; }
  run(x, z, dx, dz, n) { let i = 0; while (i < n && this.free(x + dx * 0.3 * (i + 1), z + dz * 0.3 * (i + 1))) i++; return i * 0.3; }
  // off to x, z, if there's a way there that isn't by you. False: there isn't, and they've stayed where they are
  go(c, x, z, sp) { c.goTo(x, z, sp); const q = this.L.find(o => o.c === c); return !q || !q.no; }
  // (they've just set off: if it's by you, the way there as if you were a piece of furniture, if there is one)
  reroute(q) {
    const c = q.c, nav = this.g.room.nav, P = this.g.player.head, p = c.rag.root, m = c.moveTarget, G = c.walkGoal; q.no = false; q.r = ROUND; if (!nav || !c.path || c.pathLater || !m || !G || Math.abs(c.rag.rootFloor() - this.y()) > 1.2) return; const d = Math.hypot(P.x - p.x, P.z - p.z), e = Math.hypot(P.x - G.x, P.z - G.z); if (e < 1.1 && !(c.afterWalk && c.afterWalk !== 'idle')) { if (e < d) q.no = true; return; }
    let by = this.passes(p.x, p.z, m.x, m.y, d), ax = m.x, az = m.y; for (const w of c.path) { if (by) break; by = this.passes(ax, az, w.x, w.y, d); ax = w.x; az = w.y; } if (!by) return;
    const r = Math.min(ROUND, d - 0.1, e - 0.1); let way = this.way(p.x, p.z, G.x, G.z, q.r = Math.max(0.5, r)); if (!way && r > 1.2) way = this.way(p.x, p.z, G.x, G.z, q.r = 1.15); if (way) { c.moveTarget = way.shift(); c.path = way; c.walkLimit = (c.walkLimit || 8) + 6; } else q.no = true;
  }
  // (does the straight line from a to b go by you?)
  passes(ax, az, bx, bz, d) { const P = this.g.player.head, dx = bx - ax, dz = bz - az, k = clamp(((P.x - ax) * dx + (P.z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(ax + dx * k - P.x, az + dz * k - P.z) < Math.min(ROUND - 0.1, d - 0.12); }
  // (the way there on foot, no nearer to you than r)
  way(x0, z0, x1, z1, r) {
    const nav = this.g.room.nav, P = this.g.player.head, F = nav.free, here = nav.idx(x0, z0), L = this.cells, n = Math.ceil(r / nav.cell); L.length = 0; let way = null;
    try { for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const dx = i * nav.cell, dz = j * nav.cell; if (dx * dx + dz * dz > (r + 0.08) * (r + 0.08)) continue; const k = nav.idx(P.x + dx, P.z + dz); if (k >= 0 && k !== here && F[k] === 1) { F[k] = 0; L.push(k); } } way = nav.path(x0, z0, x1, z1); } finally { for (const k of L) F[k] = 1; L.length = 0; }
    return way && way.length ? way : null; }
  // BACKED UP, with nowhere to step to: off round the side of you, no nearer than they are already, to the nearest bit of floor with some room. False: there's no way by
  out(q, d, least = 0.8) {
    const g = this.g, nav = g.room.nav, P = g.player.head, c = q.c, p = c.rag.root, life = g.life, L = [], r0 = Math.min(1.3, d - 0.1); if (!nav || nav.busy || r0 < least) return false; const shut = life && life.allowed(p.x, p.z);
    for (const r of [2.4, 3.4]) for (let i = 0; i < 14; i++) { const a = i * 0.4488, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (!this.free(x, z) || (shut && !life.allowed(x, z)) || g.cast.some(o => o !== c && !o.down && Math.hypot(o.rag.root.x - x, o.rag.root.z - z) < 0.8)) continue; L.push([Math.hypot(x - p.x, z - p.z), x, z]); }
    L.sort((a, b) => a[0] - b[0]); for (let i = 0; i < 2 && i < L.length; i++) { const [, x, z] = L[i ? L.length >> 1 : 0], way = this.way(p.x, p.z, x, z, r0); if (!way) continue; let n = 0, ax = p.x, az = p.z; for (const w of way) { n += Math.hypot(w.x - ax, w.y - az); ax = w.x; az = w.y; } if (n > 9) continue;
      if (q.low) this.up(q); q.outT = c.t + 2 + n / 1.6; q.r = r0; q.px = P.x; q.pz = P.z; this.on.off(c, x, z); c.goTo(x, z, 2.1); c.moveTarget = way.shift(); c.path = way; c.pathLater = false; return true; }
    return false; }
  down(q) { const c = q.c; q.low = true; q.lowT = q.lowAll = 0; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.walkGoal = null; } this.on.low(c, true); }
  up(q) { q.low = false; q.nearT = 0; this.on.low(q.c, false); }
  y() { const R = this.g.room, P = this.g.player.head; return R.floorAt ? R.floorAt(P.x, P.z) || 0 : 0; }
  // somebody on their way: which way they're walking (dir, a unit vector), turned to go by outside the circle round you
  round(q, dir, pos) {
    if (q.outT > q.c.t) return dir; const P = this.g.player.head, dx = P.x - pos.x, dz = P.z - pos.z, d = Math.hypot(dx, dz); if (d > 3.2 || d < 0.05) return dir; const ux = dx / d, uz = dz / d, along = dir.x * ux + dir.z * uz; if (along <= 0) return dir;
    const R = q.r, m = q.c.moveTarget, last = !(q.c.path && q.c.path.length); if (last && m && Math.hypot(m.x - pos.x, m.y - pos.z) < d - R) return dir;      // (stopping well short of you)
    const off = dir.x * uz - dir.z * ux, need = d > R ? Math.asin(R / d) : Math.PI / 2 + (R - d) * 0.9; if (Math.atan2(Math.abs(off), along) >= need) return dir;
    let s = q.sideT > q.c.t && q.side ? q.side : off < 0 ? -1 : 1; const cs = Math.cos(need), sn = Math.sin(need), at = (k) => this.free(pos.x + (ux * cs + uz * sn * k) * 0.5, pos.z + (uz * cs - ux * sn * k) * 0.5); if (!at(s) && at(-s)) s = -s; q.side = s; q.sideT = q.c.t + 1.2;
    dir.x = ux * cs + uz * sn * s; dir.z = uz * cs - ux * sn * s; return dir;
  }
  // (anybody it leaves alone: down, being held, sat, or in the middle of something with somebody)
  leaves(c) { return c.down || !c.rag.mesh || c.rag.mode !== 'anim' || (c.state !== 'idle' && c.state !== 'walk') || c.seated || c.glide || c.birdPair || c.netDriven || c.stayPut || !!(c.habit && c.habit.kind === 'hug'); }
  // once a picture. vx, vz: how you're moving
  update(dt, vx, vz) {
    const g = this.g, P = g.player.head; let sp = Math.hypot(vx, vz); if (sp > 4.5) sp = 0; const wx = sp ? vx / sp : 0, wz = sp ? vz / sp : 0, y = this.y(); let asked = false;
    for (const q of this.L) {
      const c = q.c, p = c.rag.root, dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz); if (d > 4.5 || d < 1e-3 || this.leaves(c) || Math.abs(c.rag.rootFloor() - y) > 1.2) { if (q.low) this.up(q); q.vx = q.vz = q.nearT = 0; continue; }
      const at = sp > 0.35 && dx * wx + dz * wz > 0 && Math.abs(dx * wz - dz * wx) < 0.9;      // (you're coming at them)
      // (on the way out round you, unless you've gone after them)
      if (q.outT > c.t) { if (c.state === 'walk' && (d > NEAR || Math.hypot(P.x - q.px, P.z - q.pz) < (d > 1 ? 0.35 : 0.15))) { q.vx *= 0.8; q.vz *= 0.8; continue; } q.outT = 0; q.r = ROUND; if (d < 1.05 && c.state === 'walk') { this.down(q); continue; } }
      if (q.low) { q.lowT += dt; q.lowAll += dt; c.faceYaw = Math.atan2(dx, dz); let o = (c.faceYaw - c.rag.yaw) % (Math.PI * 2); if (o > Math.PI) o -= Math.PI * 2; else if (o < -Math.PI) o += Math.PI * 2; c.rag.yaw += clamp(o, -3.4 * dt, 3.4 * dt); c.ffTurn = Math.cos(o); if (c.state === 'walk' || d > NEAR + 0.2) this.up(q); else if (!at && !asked && q.lowT > 0.7) { asked = true; q.lowT = 0.2; if (this.out(q, d, q.lowAll > 6 ? 0.55 : 0.8)) continue; } }
      else { q.nearT = d < (at ? NEAR + 0.1 : NEAR) ? q.nearT + dt : Math.max(0, q.nearT - dt); if (q.nearT > 0.4 && !asked) { asked = true; if ((!at || d > 1.05) && this.out(q, d)) { q.nearT = 0; continue; } if (d < (at ? NEAR + 0.1 : 1.15)) this.down(q); else q.nearT = 0.2; } }
      // (a corner of the way they're going that's right by you: straight on to the next one)
      if (c.state === 'walk' && c.path && c.moveTarget) while (c.path.length && Math.hypot(c.moveTarget.x - P.x, c.moveTarget.y - P.z) < Math.min(q.r, d) - 0.25) c.moveTarget = c.path.shift();
      let ax = 0, az = 0; const less = c.state === 'walk' ? Math.max(0.3, ROUND + 0.05 - q.r) : 0; if (d < KEEP - less) { const s = 0.55 * clamp((KEEP - less - d) / 0.25, 0, 1) + (FAST - 0.55) * clamp((NEAR + 0.12 - less - d) / 0.25, 0, 1); ax = dx / d * s; az = dz / d * s; }
      // (you're walking at them: off to the side they can be clear of you soonest, if there's floor there)
      if (sp > 0.35) { const along = dx * wx + dz * wz, off = dx * wz - dz * wx, clear = KEEP - 0.15, t = (along - 1) / sp;
        if (along > 0 && Math.abs(off) < clear && t < LOOK) { const sc = (s) => { const need = clear - off * s; return Math.min(this.run(p.x, p.z, wz * s, -wx * s, 6), need) / need; }; let s = q.sideT > c.t && q.side ? q.side : 0; const a = sc(1), b = sc(-1); if (!s || (s > 0 ? a : b) < 0.25) s = Math.abs(a - b) < 0.1 ? (off < 0 ? -1 : 1) : a > b ? 1 : -1; q.side = s; q.sideT = c.t + 0.8;
          if ((s > 0 ? a : b) > 0.08) { const v = clamp((clear - off * s) / Math.max(0.35, t + 0.1), 0.7, FAST); ax += wz * s * v; az -= wx * s * v; } } }
      let v = Math.hypot(ax, az); if (v > FAST) { ax *= FAST / v; az *= FAST / v; v = FAST; } if (c.state === 'walk') { const m = c.rag.moveVel, t = Math.hypot(ax + m.x, az + m.z); if (t > 2.6) { const k = Math.max(0, 1 - (t - 2.6) / (v || 1)); ax *= k; az *= k; v *= k; } } if (q.low) { ax *= 0.35; az *= 0.35; v *= 0.35; }      // (on top of the walking they're doing: a hurry, never a skid)
      // (round the furniture, not into it: the nearest way to that there's floor for)
      if (v > 0.05 && this.free(p.x, p.z)) { let ok = false; for (const a of TRY) { const cs = Math.cos(a), sn = Math.sin(a), x = ax * cs - az * sn, z = ax * sn + az * cs; if (this.free(p.x + x / v * 0.3, p.z + z / v * 0.3)) { ax = x; az = z; ok = true; break; } } if (!ok) { ax = az = 0; if (at && d < NEAR + 0.1 && !q.low) q.nearT += dt * 5; } }
      const k = 1 - Math.exp(-dt * 11); q.vx += (ax - q.vx) * k; q.vz += (az - q.vz) * k; if (Math.abs(q.vx) + Math.abs(q.vz) < 0.02) continue; const x = p.x + q.vx * dt, z = p.z + q.vz * dt; if (this.free(x, z) || !this.free(p.x, p.z)) { p.x = x; p.z = z; } else q.vx = q.vz = 0;
    } }
}
