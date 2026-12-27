// THE SWIMMING POOL: in and out of it, anywhere you like. The pool itself (its tiles, the four steps down in its corner, the water) is drawn by park_builds.js;
// this is being in it. Walk off the side (or down the steps) and you go in with a splash, up to your chest, and wade a bit slower; walk at any side, or up the
// steps, and you come up out of it again. Nothing stops you and nothing jolts: your eyes go up and down as smoothly as a lift, in a headset above all.
//
//   new Pool()             its shape comes from BUILDS (park_builds.js)
//   floor(x, z)            how high you'd be stood there: its floor, its steps, the stone edge round it. null: not the pool
//   near(x, z, m)          are you in it, or within m of its edge?
//   foot(f0, fy)           player.js: your feet are at f0 and the floor's at fy. Where they are next picture (null: it's nothing to do with the pool)
//   join(game)             main.js's game: whose splashes they are, what's been thrown, who's fallen in
//   update(dt, x, z)       every picture (park.js)
//
// What's thrown in floats about till somebody picks it out (an item that's afloat is the pool's to move: `remoteOwner`, so nothing else drops it or tidies it
// away). Anybody who's flung in floats up to the top, then stands up on the bottom.
import * as THREE from 'three';
import { BUILDS } from './park_builds.js';
import { sfx } from '../audio.js';
import { GROUP } from '../physics.js';

const B = BUILDS.find(b => b.water), C = Math.cos(B.ry), N = Math.sin(B.ry), HX = B.water.x, HZ = B.water.z;
export const WET = B.water.y, DEEP = -1.3, RY = B.ry;      // (the top of the water, and the bottom: builds_club.py's WL and DP)
const EDGE = 0.045, RIM = 0.5, STEPS = { x1: -HX + 3.2, n: 4, tread: 0.34, top: -0.32, rise: 0.245 };      // (the stone edge; the steps, in the corner nearest the way in)
const DROPS = ['#ffffff', '#cfeeff', '#9fdcff'], RINGS = 14, WADE = 0.45, UP = 1.9, DOWN = 2.2;      // (WADE: how much slower, up to your chest. UP, DOWN: the quickest you ever go up or down, metres a second)
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, _p = new THREE.Vector3(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), _l = [0, 0];

// (the ladders' handrails were solid for a metre and a half back from the edge: you'd walk at a ladder to get out and be stopped by it. They're thin things you can see
//  through, and the way out: they don't stop anybody now)
B.solids = B.solids.filter(s => { const dx = s.x - B.x, dz = s.z - B.z, a = Math.abs(dx * C - dz * N), b = Math.abs(dx * N + dz * C); return !(a < HX + 1 && b < HZ + 1); });

export class Pool {
  constructor() { this.v = 0; this.dt = 0; this.wet = false; this.g = null; this.afloat = new Set(); this.rings = null; this.list = []; this.t = 0; this.stepT = 0; this.sank = new WeakSet(); this.level = WET; }
  // how high the water is (somebody can pull the plug: xmas/extras/plug.js). null: as it always is
  keeps(x, z) { return this.level !== WET && this.near(x, z); }      // (the plug's out: what's lying on the tiles stays there till the water's back)
  fill(y = null) { this.level = y === null ? WET : clamp(y, DEEP, WET); this.lower(); }
  lower() { const g = this.g; if (!g) return; let w = this.sheet; if (!w || !w.parent || !w.parent.parent) w = this.sheet = g.scene.getObjectByName('park: pool water') || null; if (!w || w.position.y === this.level) return; w.position.y = this.level; w.visible = this.level > DEEP + 0.012; w.updateMatrix(); w.matrixWorld.multiplyMatrices(w.parent.matrixWorld, w.matrix); }
  local(x, z) { x -= B.x; z -= B.z; _l[0] = x * C - z * N; _l[1] = x * N + z * C; return _l; }
  world(a, b, out) { out.x = B.x + a * C + b * N; out.z = B.z - a * N + b * C; return out; }
  near(x, z, m = 0) { const [a, b] = this.local(x, z); return Math.abs(a) < HX + m && Math.abs(b) < HZ + m; }
  floor(x, z) { const dx = x - B.x, dz = z - B.z; if (dx * dx + dz * dz > 230) return null; const [a, b] = this.local(x, z), o = Math.max(Math.abs(a) - HX, Math.abs(b) - HZ); if (o > RIM) return null; if (o > 0) return EDGE;
    if (a < STEPS.x1 && b < -HZ + STEPS.n * STEPS.tread) return STEPS.top - STEPS.rise * Math.floor((b + HZ) / STEPS.tread); return DEEP; }
  // your feet: down as you would into water (a drop that's soon slowed), up as you'd haul yourself out, always starting and stopping gently
  foot(f0, fy) {
    if (!this.close && !this.v && f0 > -0.1 && fy > -0.1) return null; if (!this.fresh) return f0; if (f0 === fy) { this.v = 0; return fy; } this.fresh = false; const d = fy - f0, dt = this.dt, want = clamp(d * 5, -DOWN, UP), more = Math.abs(want) > Math.abs(this.v) || want * this.v < 0 ? 9 : 40; this.v += clamp(want - this.v, -more * dt, more * dt);
    const f = f0 + this.v * dt; if (Math.abs(fy - f) < 0.004 || (fy - f) * d < 0) { this.v = 0; return fy; } return f; }
  join(game) { this.g = game; }

  // ---------------- each picture
  update(dt, x, z) {
    this.dt = dt; this.fresh = true; this.t += dt; const g = this.g, p = g && g.player; if (!p) return; if (this.level !== WET) this.lower(); const WL = this.level, dx = x - B.x, dz = z - B.z, far = dx * dx + dz * dz > 45 * 45;
    if (far) { if (this.wet) this.dry(p); if (this.afloat.size && dx * dx + dz * dz > 90 * 90) this.clear(); if (this.list.length) this.ripple(dt); return; }
    // you
    this.close = this.near(x, z, 1.4);     const feet = p.floorY || 0, inIt = feet < WL - 0.05 && this.near(p.head.x, p.head.z, 0.8) && !p.drive;
    if (inIt) { const deep = clamp((WL - feet) / 1.2, 0, 1); p.puSpeed = 1 - WADE * deep;
      if (!this.wet && feet < WL - 0.3) { this.wet = true; this.splash(p.head.x + p.fwd.x * 0.35, p.head.z + p.fwd.z * 0.35, clamp(-this.v / 2.2, 0.35, 1)); if (p.hands) for (const h of p.hands) h.pulse && h.pulse(0.5, 90); this.lx = p.head.x; this.lz = p.head.z; }
      const go = Math.hypot(p.head.x - this.lx, p.head.z - this.lz) / Math.max(dt, 1e-3); this.lx = p.head.x; this.lz = p.head.z;
      if (this.wet && go > 0.35 && go < 6 && (this.stepT -= dt * Math.min(2, go)) <= 0) { this.stepT = 0.62; this.ring(p.head.x, p.head.z, 0.75, 1.5, 0.5); sfx('wade', null, 0.16 + 0.1 * Math.random()); }
      else if (this.wet && go <= 0.35 && (this.stepT -= dt * 0.35) <= 0) { this.stepT = 0.62; this.ring(p.head.x, p.head.z, 0.5, 2.2, 0.25); }
      // (your hands in the headset: slap the water)
      if (p.hands && !p.flatMode) for (const h of p.hands) { if (!h.tracked) continue; const y = h.pos.y, was = h._pool; h._pool = y; if (was != null && (was > WL) !== (y > WL) && h.speed > 0.7 && this.near(h.pos.x, h.pos.z, -0.05)) { this.splash(h.pos.x, h.pos.z, clamp(h.speed / 7, 0.08, 0.55)); h.pulse(0.3, 40); } }
    } else if (this.wet) this.dry(p); else if (p.puSpeed !== undefined && p._poolSlow) { p.puSpeed = undefined; } p._poolSlow = inIt;
    // whatever's been thrown in
    const I = g.items && g.items.items; if (I) for (const it of I) { if (it.dead || it.heldBy || this.afloat.has(it) || it.pos.y > WL + it.radius * 0.4 || !this.near(it.pos.x, it.pos.z, -0.04)) continue; const hard = Math.max(0.12, Math.min(0.7, (Math.abs(it.vel.y) * 0.12 + it.radius * 1.6))); this.splash(it.pos.x, it.pos.z, hard);
      this.afloat.add(it); it.remoteOwner = 'pool'; it.resting = false; it.thrownByPlayer = false; it.top = null; it.vel.y *= 0.35; it.vel.x *= 0.4; it.vel.z *= 0.4; it._bob = Math.random() * 6; }
    for (const it of this.afloat) this.float(it, dt);
    // whoever's been flung in: up they come (it's water, not the floor, that holds them), over to the nearest side as they float, and out
    for (const c of (g.npc && g.npc.all && g.npc.all.length ? g.npc.all : g.cast) || []) { const r = c.rag, S = this.sank; if (!r || !r.list) continue; const o = r.root, inn = this.near(o.x, o.z, 0.02); if (r.mode !== 'ragdoll') { if (S.has(c)) { S.delete(c); this.solid(r, true); } if (!c.netDriven) this.skirt(c, o, dt); continue; }
      const top = Math.max(WL, DEEP + 0.2); let under = false; for (const pt of r.list) { const b = pt.body, q = b.position; if (q.y > WET + 0.3 || !this.near(q.x, q.z, -0.05)) continue; under = true; const k = clamp((top + 0.04 - q.y) / 0.22, 0, 1), v = b.velocity; if (!k) continue; v.y += 14 * k * dt; const [la, lb] = this.local(q.x, q.z); this.out(la, lb, _v); v.x += _v.x * 1.6 * k * dt; v.z += _v.z * 1.6 * k * dt; const s = Math.exp(-dt * 1.6 * k); v.x *= s; v.y *= Math.exp(-dt * 3.2 * k); v.z *= s; b.angularVelocity.scale(s, b.angularVelocity); }
      if (under !== S.has(c)) { if (under) { S.add(c); this.splash(o.x, o.z, 1); } else S.delete(c); this.solid(r, !under); } }
    this.ripple(dt);
  }
  // somebody on their feet who's walked up to the edge (their place is over the other side): round it they go, along the side and past the corner, never in and straight out again
  skirt(c, o, dt) {
    const m = 0.46, [a, b] = this.local(o.x, o.z), da = HX + m - Math.abs(a), db = HZ + m - Math.abs(b); if (da <= 0 || db <= 0) { if (c._skirt && (da < -0.5 || db < -0.5)) c._skirt = 0; return; } const T = c.walkGoal || c.home, side = da < db; this.out(a, b, _v); let q = Math.min(Math.min(da, db), 1.7 * dt); o.x += _v.x * q; o.z += _v.z * q;
    if (Math.min(da, db) > m + 0.1 || !T) return; const [ta, tb] = this.local(T.x, T.z), go = side ? tb - b : ta - a, over = side ? ta * a < 0 || Math.abs(ta) < HX : tb * b < 0 || Math.abs(tb) < HZ; if (!over) { c._skirt = 0; return; }      // (theirs is on this side already)
    if (!c._skirt || c._skirtS !== side) { c._skirtS = side; const h = side ? tb : ta, e = side ? HZ : HX, me = side ? b : a; c._skirt = Math.abs(h) > e ? Math.sign(go) : Math.sign(me + h) || 1; }      // (whichever way round's the shorter)
    q = c._skirt * 1.1 * dt; if (side) { o.x += N * q; o.z += C * q; } else { o.x += C * q; o.z -= N * q; } }
  // which way the nearest side is
  out(a, b, v) { const da = HX - Math.abs(a), db = HZ - Math.abs(b); if (da < db) { const q = a < 0 ? -1 : 1; v.set(q * C, 0, -q * N); } else { const q = b < 0 ? -1 : 1; v.set(q * N, 0, q * C); } return v; }
  solid(r, on) { for (const pt of r.list) { const b = pt.body; b.collisionFilterMask = on ? b.collisionFilterMask | GROUP.STATIC : b.collisionFilterMask & ~GROUP.STATIC; } }
  dry(p) { this.wet = false; p.puSpeed = undefined; if (p.hands) for (const h of p.hands) h._pool = null; sfx('drips', null, 0.35); }
  // something bobbing about on the top: it drifts, turns, and never leaves the pool
  float(it, dt) {
    if (it.dead || it.heldBy) { this.afloat.delete(it); it.remoteOwner = null; return; } if (this.level < DEEP + it.radius + 0.01) { this.afloat.delete(it); it.remoteOwner = null; it.vel.set(0, 0, 0); return; } const P = it.pos, v = it.vel, y = this.level - it.radius * 0.15 + Math.sin(this.t * 1.7 + it._bob) * 0.012;
    v.y += (y - P.y) * 38 * dt; v.y *= Math.exp(-dt * 4.5); v.x *= Math.exp(-dt * 0.7); v.z *= Math.exp(-dt * 0.7); v.x += Math.sin(this.t * 0.31 + it._bob) * 0.02 * dt; v.z += Math.cos(this.t * 0.27 + it._bob * 2) * 0.02 * dt; P.addScaledVector(v, dt);
    const [a, b] = this.local(P.x, P.z), A = HX - it.radius - 0.02, Z = HZ - it.radius - 0.02; if (Math.abs(a) > A || Math.abs(b) > Z) { this.world(clamp(a, -A, A), clamp(b, -Z, Z), P); v.x *= -0.3; v.z *= -0.3; }
    it.prev.copy(P); const r = it.obj.rotation, k = Math.min(1, dt * 1.5); r.x += (Math.sin(this.t * 1.3 + it._bob) * 0.1 - r.x) * k; r.z += (Math.cos(this.t * 1.1 + it._bob) * 0.1 - r.z) * k; r.y += dt * 0.12; }
  clear() { const I = this.g && this.g.items; for (const it of this.afloat) { it.remoteOwner = null; if (I && !it.dead && !it.heldBy) { const t = it.type; I.remove(it); if (!it.def.prop && !it.def.hidden) I.queueRespawn(t); } } this.afloat.clear(); }

  // ---------------- splashes, and the rings that go out over the water
  splash(x, z, k = 1) { const g = this.g; _p.set(x, this.level + 0.03, z); if (g.crumbs) { g.crumbs.burst(_p, DROPS, Math.round(8 + 46 * k), 0.9 + 2.0 * k, _v.set(0, 0.55 + 0.9 * k, 0)); if (k > 0.6) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.crumbs.burst(_v.set(x + Math.cos(a) * 0.4, this.level + 0.02, z + Math.sin(a) * 0.4), DROPS, 7, 1.7); } }
    sfx(k > 0.5 ? 'splash' : 'pool_plop', _p, 0.35 + 0.65 * k); this.ring(x, z, 0.1, 1.2 + 1.6 * k, 0.9); if (k > 0.3) this.ring(x, z, 0.05, 0.9 + 1.1 * k, 0.6, 0.16); if (k > 0.6) this.ring(x, z, 0.05, 1.8, 0.5, 0.36); }
  ring(x, z, r0, r1, k, wait = 0) { if (!this.rings) this.make(); if (this.list.length >= RINGS) this.list.shift(); this.list.push({ x, z, r0, r1, k, t: -wait }); }
  make() { const G = new THREE.RingGeometry(0.9, 1, 48, 1).rotateX(-Math.PI / 2), m = this.rings = new THREE.InstancedMesh(G, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), RINGS); m.name = 'pool rings'; m.renderOrder = 4; m.frustumCulled = false; m.raycast = () => {}; m.userData.live = true; for (let i = 0; i < RINGS; i++) m.setColorAt(i, _c.setRGB(0, 0, 0)); m.count = 0; m.visible = false; this.g.scene.add(m); }
  ripple(dt) { const m = this.rings, L = this.list; if (!m) return; let n = 0; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; if (q.t > 1.7) { L.splice(i, 1); continue; } if (q.t < 0) continue; const u = q.t / 1.7, r = q.r0 + (q.r1 - q.r0) * (1 - (1 - u) * (1 - u)), f = q.k * (1 - u) * Math.min(1, u * 8) * 0.55;
      // (a ring that's come to the side is cut off there: it's shrunk to what fits, near enough)
      const [a, b] = this.local(q.x, q.z), fit = Math.max(0.05, Math.min(r, HX - Math.abs(a) + 0.25, HZ - Math.abs(b) + 0.25)), g = f * (fit < r ? Math.max(0, 1 - (r - fit) * 1.5) : 1); _m.compose(_v.set(q.x, this.level + 0.012, q.z), _q, _s.set(fit, 1, fit)); m.setMatrixAt(n, _m); m.setColorAt(n++, _c.setRGB(g * 0.8, g * 0.95, g)); }
    m.count = n; if (m.visible !== n > 0) m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  dispose() { this.clear(); const p = this.g && this.g.player; if (p && this.wet) p.puSpeed = undefined; if (this.rings) { this.rings.removeFromParent(); this.rings.geometry.dispose(); this.rings.material.dispose(); this.rings.dispose(); this.rings = null; } this.g = null; this.list.length = 0; }
}
