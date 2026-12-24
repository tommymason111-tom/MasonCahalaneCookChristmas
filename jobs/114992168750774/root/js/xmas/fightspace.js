// ROOM ROUND YOU while there's a food fight on (foodfight.js). Somebody's face filling the view, in a headset most of all, is what puts people off, so while it lasts:
//   - anybody walking goes round you, never past your nose (go: the way there's found as if you were a table; and steer: they bear off if you've moved since);
//   - anybody stood about keeps an arm's length and a half off, and steps off to one side, out of your way, if you walk at them.
// It's the family's own walking and their own feet doing it (gait.js steps wherever they're moved to), a gentle push at most, and never through the furniture. Backed
// right into a corner they let you by. Nothing's kept once it's over: stop() gives everybody their own steering back.
const KEEP = 1.6, NEAR = 1.3, ROUND = 1.5, FAST = 2.3;      // (metres from the middle of your head to the middle of them: where they'd like to be, as near as they'll have it, how wide they go round you, and how quick they'll shift)
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), TRY = [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1];

export class Space {
  constructor(g) { this.g = g; this.L = []; this.cells = []; this.vx = 0; this.vz = 0; }
  start() { if (this.L.length) return; for (const c of this.g.cast) { const own = Object.prototype.hasOwnProperty.call(c, 'steer') ? c.steer : null, usual = c.steer, q = { c, own, vx: 0, vz: 0, side: 0, sideT: 0, near: false }; c.steer = (dir, pos, extra) => this.round(q, usual.call(c, dir, pos, extra), pos); this.L.push(q); } }
  stop() { for (const q of this.L) { if (q.own) q.c.steer = q.own; else delete q.c.steer; } this.L.length = 0; }
  // (is it floor anybody can stand on?)
  free(x, z) { const nav = this.g.room.nav; if (!nav) return true; const k = nav.idx(x, z); return k >= 0 && !!nav.free[k]; }
  // off somewhere: the usual way, unless that's by you; then the way there as if you were a piece of furniture (if there is one)
  go(c, x, z, sp) {
    c.goTo(x, z, sp); const nav = this.g.room.nav, P = this.g.player.head, p = c.rag.root; if (!nav || !c.path || c.pathLater || Math.hypot(P.x - p.x, P.z - p.z) < ROUND || Math.hypot(P.x - x, P.z - z) < ROUND) return;
    let ax = p.x, az = p.z, by = this.passes(ax, az, c.moveTarget.x, c.moveTarget.y); ax = c.moveTarget.x; az = c.moveTarget.y; for (const w of c.path) { if (by) break; by = this.passes(ax, az, w.x, w.y); ax = w.x; az = w.y; } if (!by) return;
    const F = nav.free, L = this.cells, n = Math.ceil(ROUND / nav.cell); L.length = 0; let way = null;
    try { for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const dx = i * nav.cell, dz = j * nav.cell; if (dx * dx + dz * dz > ROUND * ROUND) continue; const k = nav.idx(P.x + dx, P.z + dz); if (k >= 0 && F[k] === 1) { F[k] = 0; L.push(k); } } way = nav.path(p.x, p.z, x, z); } finally { for (const k of L) F[k] = 1; L.length = 0; }
    if (way && way.length) { c.moveTarget = way.shift(); c.path = way; c.walkLimit = (c.walkLimit || 8) + 6; }
  }
  // (does the straight line from a to b go by you?)
  passes(ax, az, bx, bz) { const P = this.g.player.head, dx = bx - ax, dz = bz - az, k = clamp(((P.x - ax) * dx + (P.z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(ax + dx * k - P.x, az + dz * k - P.z) < ROUND - 0.1; }
  // somebody on their way: which way they're walking (dir, a unit vector), turned to go by outside the circle round you
  round(q, dir, pos) {
    const P = this.g.player.head, dx = P.x - pos.x, dz = P.z - pos.z, d = Math.hypot(dx, dz); if (d > 3.2 || d < 0.05) return dir; const ux = dx / d, uz = dz / d, along = dir.x * ux + dir.z * uz; if (along <= 0) return dir;
    const m = q.c.moveTarget, last = !(q.c.path && q.c.path.length); if (last && m && Math.hypot(m.x - pos.x, m.y - pos.z) < d - ROUND) return dir;      // (stopping well short of you)
    const off = dir.x * uz - dir.z * ux, need = d > ROUND ? Math.asin(ROUND / d) : Math.PI / 2 + (ROUND - d) * 0.9; if (Math.atan2(Math.abs(off), along) >= need) return dir;
    let s = q.sideT > q.c.t && q.side ? q.side : off < 0 ? -1 : 1; const cs = Math.cos(need), sn = Math.sin(need), at = (k) => this.free(pos.x + (ux * cs + uz * sn * k) * 0.5, pos.z + (uz * cs - ux * sn * k) * 0.5); if (!at(s) && at(-s)) s = -s; q.side = s; q.sideT = q.c.t + 1.2;
    dir.x = ux * cs + uz * sn * s; dir.z = uz * cs - ux * sn * s; return dir;
  }
  // (anybody it leaves alone: down, being held, sat, or in the middle of something with somebody)
  leaves(c) { return c.down || !c.rag.mesh || c.rag.mode !== 'anim' || (c.state !== 'idle' && c.state !== 'walk') || c.seated || c.glide || c.birdPair || c.netDriven || c.stayPut; }
  // once a picture. vx, vz: how you're moving
  update(dt, vx, vz) {
    const g = this.g, P = g.player.head; let sp = Math.hypot(vx, vz); if (sp > 4.5) sp = 0; const wx = sp ? vx / sp : 0, wz = sp ? vz / sp : 0, y = g.room.floorAt ? g.room.floorAt(P.x, P.z) || 0 : 0;
    for (const q of this.L) {
      const c = q.c, p = c.rag.root, dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz); q.near = false; if (d > 4 || d < 1e-3 || this.leaves(c) || Math.abs(c.rag.rootFloor() - y) > 1.2) { q.vx = q.vz = 0; continue; }
      // (a corner of the way they're going that's right by you: straight on to the next one)
      if (c.state === 'walk' && c.path && c.moveTarget) while (c.path.length && Math.hypot(c.moveTarget.x - P.x, c.moveTarget.y - P.z) < ROUND) c.moveTarget = c.path.shift();
      let ax = 0, az = 0; if (d < KEEP) { const s = 0.55 * clamp((KEEP - d) / 0.25, 0, 1) + (FAST - 0.55) * clamp((NEAR + 0.12 - d) / 0.25, 0, 1); ax = dx / d * s; az = dz / d * s; q.near = d < NEAR; }
      if (sp > 0.35) { const along = dx * wx + dz * wz, off = dx * wz - dz * wx, miss = Math.abs(off), t = (along - 1) / sp;
        if (along > 0 && miss < KEEP - 0.15 && t < 1.15) { let s = q.sideT > c.t && q.side ? q.side : off < 0 ? -1 : 1; if (!this.free(p.x + wz * s * 0.5, p.z - wx * s * 0.5) && this.free(p.x - wz * s * 0.5, p.z + wx * s * 0.5)) s = -s; q.side = s; q.sideT = c.t + 0.8; const v = clamp((KEEP - 0.15 - miss * (off * s < 0 ? -1 : 1)) / Math.max(0.35, t + 0.2), 0.8, FAST); ax += wz * s * v; az -= wx * s * v; q.near = true; } }
      let v = Math.hypot(ax, az); if (v > FAST) { ax *= FAST / v; az *= FAST / v; v = FAST; }
      // (round the furniture, not into it: the nearest way to that there's floor for)
      if (v > 0.05 && this.free(p.x, p.z)) { let ok = false; for (const a of TRY) { const cs = Math.cos(a), sn = Math.sin(a), x = ax * cs - az * sn, z = ax * sn + az * cs; if (this.free(p.x + x / v * 0.3, p.z + z / v * 0.3)) { ax = x; az = z; ok = true; break; } } if (!ok) ax = az = 0; }
      const k = 1 - Math.exp(-dt * 11); q.vx += (ax - q.vx) * k; q.vz += (az - q.vz) * k; if (Math.abs(q.vx) + Math.abs(q.vz) < 0.02) continue; const x = p.x + q.vx * dt, z = p.z + q.vz * dt; if (this.free(x, z) || !this.free(p.x, p.z)) { p.x = x; p.z = z; } else q.vx = q.vz = 0;
    } }
}
