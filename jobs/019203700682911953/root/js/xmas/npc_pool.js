// THE NEIGHBOURS' GAME OF POOL (npc.js): Clive and Norman, turn and turn about, on the clubhouse's own table (js/levels/clubpool.js: its balls really roll).
//
//   game = new PoolGame(N)       N: the neighbours
//   game.update(dt, pool)        every picture you're in the clubhouse; pool: the table (none: nobody plays)
//   c.shot                       whoever's turn it is: { stage: 'walk' | 'aim', u, ... } (npc.js bends them over it: pose() and cue() below)
//
// Whoever's go it is picks a ball they can get behind, walks round the table to it, gets down, has a couple of tries at it and plays it, then gets out of the other one's way.
// It waits for you: if you've got the cue, or you're stood at the table, it's your game.
import * as THREE from 'three';
import { clubWorld, clubLocal, CLUB, POOL } from '../levels/clubspec.js';

const V = () => new THREE.Vector3(), HA = POOL.play[0] / 2, HB = POOL.play[1] / 2, OA = POOL.size[0] / 2, OB = POOL.size[1] / 2, LONG = 1.45, UP = new THREE.Vector3(0, 1, 0), X1 = new THREE.Vector3(1, 0, 0);
const _s = V(), _d = V(), _t = V(), _e = V(), _p = V(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, ease = (k) => k * k * (3 - 2 * k);
const DOWN = 0.8, HIT = 3.1, OVER = 4.5;      // (seconds: down over it; the hit; stood up again)
// from the white backwards: how far it is to the edge of a box this big round the table
const edge = (x, z, nx, nz, a, b) => { let e = 9; if (nx) e = Math.min(e, (a + Math.sign(nx) * x) / Math.abs(nx)); if (nz) e = Math.min(e, (b + Math.sign(nz) * z) / Math.abs(nz)); return e; };
// round the table, not over it: the corners to go by, if any (the table's own metres)
const ROUND = 0.4, CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * (OA + ROUND), z * (OB + ROUND)]);
function across(a, b) { const m = 0.26, X = OA + m, Z = OB + m; for (let i = 1; i < 12; i++) { const t = i / 12; if (Math.abs(a[0] + (b[0] - a[0]) * t) < X && Math.abs(a[1] + (b[1] - a[1]) * t) < Z) return true; } return false; }
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// (stood right up at it: a step back from it first, or the last step in)
const off = (p) => Math.max(Math.abs(p[0]) - OA, Math.abs(p[1]) - OB), clear = (p) => (off(p) > 0.27 ? null : Math.abs(p[0]) - OA > Math.abs(p[1]) - OB ? [Math.sign(p[0]) * (OA + ROUND), p[1]] : [p[0], Math.sign(p[1]) * (OB + ROUND)]);
export function round(a, b) { const a1 = clear(a), b1 = clear(b), L = way(a1 || a, b1 || b); if (a1) L.unshift(a1); if (b1) L.push(b); return L; }
function way(a, b) { if (!across(a, b)) return [b]; let best = null, l = 1e9; for (let i = 0; i < 4; i++) { const p = CORNERS[i]; if (across(a, p)) continue; if (!across(p, b)) { const d = far(a, p) + far(p, b); if (d < l) { l = d; best = [p, b]; } continue; } for (const j of [(i + 1) % 4, (i + 3) % 4]) { const q = CORNERS[j]; if (across(q, b)) continue; const d = far(a, p) + far(p, q) + far(q, b); if (d < l) { l = d; best = [p, q, b]; } } } return best || [b]; }

export class PoolGame {
  constructor(N) { this.N = N; this.next = 0; this.wait = 3; this.who = null; this.left = 0; }
  // (somebody's place, in the table's own metres)
  at(p) { const [x, z] = clubLocal(p.x, p.z); return [x - POOL.x, z - POOL.z]; }
  go(c, to, speed = 0.8) { const L = round(this.at(c.pos), to).map(p => { const [x, z] = clubWorld(p[0] + POOL.x, p[1] + POOL.z); return new THREE.Vector2(x, z); }), e = L[L.length - 1]; c.faceYaw = null; c.goTo(e.x, e.y, speed); c.path = L; c.moveTarget = L.shift(); c.walkLimit = 14; }
  stop() { const c = this.who; this.who = null; if (c) { c.shot = null; c.crouchK = 0; } this.wait = 2.5; }
  yours(pool) { return pool.cue.mode === 'hand' || pool.d < 0.75; }
  update(dt, pool) {
    const c = this.who; if (!pool || !pool.balls.visible || this.off) { if (c) this.stop(); return; }      // (off: you're having a proper game: poolgame.js)
    if (c) { const s = c.shot; if (c.gone || c.down || c.have || !s || c.faded < 1 || (s.stage !== 'back' && s.u < HIT && this.yours(pool)) || (s.t += dt) > 22) { this.stop(); return; }
      if (s.stage === 'walk') { if (c.state === 'walk') return; const p = this.at(c.pos); if (far(p, s.stand) > 0.22) { if (++s.tries > 2) { this.stop(); return; } this.go(c, s.stand); return; } s.stage = 'aim'; s.u = 0; }
      if (s.stage === 'aim') { c.faceYaw = s.yaw; c.nextMove = 9; if (Math.abs(Math.atan2(Math.sin(s.yaw - c.rag.yaw), Math.cos(s.yaw - c.rag.yaw))) > 0.2 && s.u < 0.05) return; const was = s.u; s.u += dt;
        if (was < HIT && s.u >= HIT) { if (!pool.still) { this.stop(); return; } this.left = this.count(pool); const v = s.v; pool.knock(pool.up.length - 1, s.n[0] * v, s.n[1] * v); pool.say('poolball', Math.min(1, 0.25 + v * 0.2), pool.x[pool.up.length - 1], pool.z[pool.up.length - 1]); }
        if (s.u > OVER) { s.stage = 'back'; c.crouchK = 0; c.faceYaw = null; s.tries = 0; s.home = this.at(c.home); this.go(c, s.home); } return; }
      if (s.stage === 'back') { if (c.state === 'walk') return; if (!c.atHome && ++s.tries < 3) { this.go(c, s.home); return; } const got = this.left - this.count(pool); this.stop(); this.wait = 1.5 + Math.random() * 3.5; if (this.N.quiet <= 0 && c.off < 7 && Math.random() < 0.7) { if (c.speak(got > 0 ? 'pot' : 'miss', 2)) this.N.quiet = 2.5; } }
      return; }
    if (!pool.still || pool.over || pool.cue.mode !== 'rest' || this.yours(pool)) { this.wait = Math.max(this.wait, 2.2); return; } if ((this.wait -= dt) > 0) return; this.wait = 1;
    const L = this.N.on.filter(q => q.P.does === 'pool' && q.faded === 1 && !q.down && !q.have && q.state === 'idle' && q.atHome); if (!L.length) return; const p = L.find(q => q.P.turn === this.next) || L[0]; if (this.N.scene2 && this.N.scene2.who.includes(p)) return; const s = this.pick(pool, p); if (!s) return;
    this.next = 1 - p.P.turn; this.who = p; p.shot = s; p.waveT = 0; this.go(p, s.stand); }
  count(pool) { let n = 0; for (let i = 0; i < pool.up.length - 1; i++) if (pool.up[i] === 2) n++; return n; }
  // which ball, and where they'd have to stand for it
  pick(pool, c) {
    const W = pool.up.length - 1; if (pool.up[W] !== 2) return null; const wx = pool.x[W], wz = pool.z[W], me = this.at(c.pos), club = this.N.g.room.park.club; let best = null, bs = 1e9; const left = this.count(pool);
    for (let i = 0; i < W + 12; i++) { let nx, nz, k = 0; if (i < W) { if (pool.up[i] !== 2 || (i === 7 && left > 1)) continue; nx = pool.x[i] - wx; nz = pool.z[i] - wz; } else { const a = (i - W) / 12 * Math.PI * 2; nx = Math.sin(a); nz = Math.cos(a); k = 3; }
      const l = Math.hypot(nx, nz); if (l < 0.04) continue; nx /= l; nz /= l; const e = edge(wx, wz, nx, nz, OA, OB); if (e > 0.98) continue; const b = e + 0.34, st = [wx - nx * b + nz * 0.13, wz - nz * b - nx * 0.13], q = clubWorld(st[0] + POOL.x, st[1] + POOL.z), at = { x: q[0], z: q[1] }; if (off(st) < 0.18) continue; club.push(at, 0.2); if (Math.hypot(at.x - q[0], at.z - q[1]) > 0.1) continue;
      const s = k + far(me, st) * 0.6 + Math.max(0, e - 0.5) * 3 + Math.random() * 1.2; if (s < bs) { bs = s; best = { nx, nz, l, st }; } }
    if (!best) return null; const miss = (Math.random() - 0.5) * (c.P.turn ? 0.09 : 0.035), C = Math.cos(miss), S = Math.sin(miss), nx = best.nx * C - best.nz * S, nz = best.nx * S + best.nz * C, e = edge(wx, wz, nx, nz, HA, HB), tilt = clamp(Math.atan2(POOL.rail + 0.02 - POOL.bed - POOL.white, Math.max(0.03, e)), 0.05, 0.6), yaw = Math.atan2(nx, nz) + CLUB.ry, w = clubWorld(wx + POOL.x, wz + POOL.z);
    return { stage: 'walk', t: 0, u: 0, tries: 0, n: [nx, nz], stand: best.st, yaw, v: left > 14 ? 3.6 : 1.3 + Math.min(1, best.l) * 1.1 + Math.random() * 0.5, w: new THREE.Vector3(w[0], POOL.bed + POOL.white, w[1]), dir: new THREE.Vector3(Math.sin(yaw) * Math.cos(tilt), -Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)) };
  }
}
// how far they're down over it (0 to 1), and how far back the cue's drawn
export const down = (s) => (s && s.stage === 'aim' && s.u > 0 ? ease(clamp(Math.min(s.u / DOWN, (OVER - s.u) / 0.7), 0, 1)) : 0);
const drawn = (u) => (u < 1 ? 0.05 : u < HIT - 0.55 ? 0.05 + 0.05 * (1 - Math.cos((u - 1) / (HIT - 1.55) * Math.PI * 4)) : u < HIT - 0.12 ? 0.05 + 0.15 * ease((u - HIT + 0.55) / 0.43) : u < HIT ? 0.2 * (HIT - u) / 0.12 : -Math.min(0.09, (u - HIT) * 0.9));
// the cue along the shot, its tip just behind the white
export function cue(s, mesh) { mesh.quaternion.setFromUnitVectors(UP, s.dir); mesh.position.copy(s.w).addScaledVector(s.dir, -LONG - POOL.white - drawn(s.u)); }
// bent over it: the left hand on the cloth with the cue over it, the right one on the butt
function arm(r, side, T, k, px, py, dir) {
  const u = r.parts['uArm' + side], l = r.parts['lArm' + side], ud = u.def, b = u.body, A = ud.a.distanceTo(ud.b), B = l.def.a.distanceTo(l.def.b) * 0.8; _q.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); _s.copy(ud.center).sub(ud.a).applyQuaternion(_q); _s.set(b.position.x - _s.x, b.position.y - _s.y, b.position.z - _s.z);      // (the shoulder, where it was a moment ago)
  if (dir) for (let i = 0; i < 12 && T.distanceTo(_s) > (A + B) * 0.97; i++) T.addScaledVector(dir, -0.04);      // (too far to stretch: further back along the cue)
  _d.subVectors(T, _s).applyQuaternion(_r.setFromAxisAngle(UP, -r.yaw)); const d = Math.min((A + B) * 0.995, Math.max(0.12, _d.length())); _d.normalize(); const c = clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1); _p.set(px, py, 0).addScaledVector(_d, -(_d.x * px + _d.y * py)).normalize(); _e.copy(_d).multiplyScalar(A * c).addScaledVector(_p, A * Math.sqrt(1 - c * c));
  _t.copy(_d).multiplyScalar(d).sub(_e); for (const [n, v] of [['uArm' + side, _e], ['lArm' + side, _t]]) { _q.copy(r.pose[n]); r.aim(n, v.x, v.y, v.z); if (k < 1) r.pose[n].copy(_q.slerp(r.pose[n], k)); }
}
const _T = V();
export function pose(c, s) { const r = c.rag, k = down(s); if (!(k > 0)) { c.crouchK = 0; return; } c.crouchK = 0.1 * k; r.pose.chest.premultiply(_q.setFromAxisAngle(X1, 0.98 * k)); const back = drawn(s.u);
  arm(r, 'L', _T.copy(s.w).addScaledVector(s.dir, -0.27).setY(Math.max(POOL.bed + 0.045, s.w.y - s.dir.y * 0.27 - 0.012)), k, 0.5, -1, s.dir); arm(r, 'R', _T.copy(s.w).addScaledVector(s.dir, -1.08 - back), k, -0.35, 1); }
