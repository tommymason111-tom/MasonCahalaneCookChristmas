// STUCK TO YOU BY THE HAND (glue.js): whoever the gluey hand's touched. They're not carried or thrown: they're walking, on their own two feet, wherever that hand goes, with their own hand
// stuck fast to it (favhands.js), stumbling to keep up and saying so. Anybody one of them bumps into is stuck on to them as well, up to four of them in a row.
// What keeps it right: they only ever move by walking (never pulled through anything: the house pushes them out of the furniture as it does when they're off on their own), their arm only
// goes as far as an arm does, and if they can't keep up, or there's a wall between you, they come off with a pop and a stagger.
//   F = new Folk(glue)     F.can(c)  F.stick(c, up)  F.update(dt)  F.tap(ray) -> somebody  F.off(now)  F.list [{ c, up: who they're stuck to (null: you), sd: which hand }]
import * as THREE from 'three';
import { TheirHands } from '../favhands.js';
import { SAY } from './glue_say.js';
const V = () => new THREE.Vector3(), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)], clamp = THREE.MathUtils.clamp, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
const _a = V(), _b = V(), _c = V(), _d = V(), _t = V(), _q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0);
export const MOST = 4;
const other = (sd) => sd === 'L' ? 'R' : 'L';

export class Folk {
  constructor(G) { this.G = G; this.E = G.E; this.g = G.g; this.list = []; this.going = []; this.cool = new Map(); this.t = 0; this.talk = 0; this.said = new Map(); this.stand = 0; }
  everyone() { const n = this.g.npc; return n && n.all.length ? n.all : this.g.cast; }
  has(c) { return this.list.some(r => r.c === c); }
  can(c) { const g = this.g, m = g.mode, dz = m && m.dz, r = c.rag; return !!(r && r.mesh) && r.group.visible && r.mode === 'anim' && !c.down && !c.hidden && !c.isMe && !c.wrapped && !c.slip && !c.stayPut && !c.birdPair && !c.emote && !c.have && !c.shot && !(c.faded < 1) && c.state !== 'act' && c.state !== 'grabbed' && !(c.life && /^(fight|party)$/.test(c.life.k)) && !(g.carrier && g.carrier.who === c) && !(dz && dz.busy && dz.busy(c)) && !(this.cool.get(c) > this.t) && !this.has(c); }
  // ---- stuck
  stick(c, up = null) {
    if (this.list.length >= MOST || !this.can(c)) return false; const g = this.g, L = g.life, was = c.active !== false;
    if (L) { if (L.habits && c.habit) L.habits.stop(c); L.release(c); } if (c.seated) c.unseat(); if (c.lost) c.lost(); if (g.teddy && g.teddy.claimed && g.teddy.claimed.c === c) g.teddy.claimed = null;
    c.active = false; c.wrapped = true; c.life = { k: 'none', until: 1e12 }; c.nextMove = 1e9; c.path = null; c.moveTarget = null; c.walkGoal = null; c.afterWalk = null; c.faceYaw = null; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; }
    // whichever of their hands is nearer (never the one with a stick, a cup or a cue in it)
    const full = (c.stick && c.stick.mode === 'hand') || c.prop || c.cue ? 'R' : ''; let sd = 'L'; if (!full) { if (up) up.c.rag.pos('chest', _a); else this.G.palm(_a); sd = c.rag.grip('lArmL', _b).distanceTo(_a) <= c.rag.grip('lArmR', _c).distanceTo(_a) ? 'L' : 'R'; }
    const r = { c, up, sd, full, was, t: 0, k: 0, vx: 0, vz: 0, sp: 0, still: 0, gap: 0, far: 0, lost: 0, look: rnd(0, 0.4), trip: rnd(1.2, 2.6), pull: rnd(2, 4), tug: 0, next: null, go: false, J: V(), hands: null }; if (up) up.next = r; this.list.push(r);
    r.hands = new TheirHands(c, (dt) => this.hold(r, dt)); r.act = (dt) => this.drag(r, dt);
    c.say(pick((SAY[c.id] || SAY._).stuck), 5); this.talk = rnd(3.6, 5); if (up) { this.talkUp = { c: up.c, t: 1.7 }; } return true; }
  // their own again. act: what we had them doing; if something else has taken them over since (a slip on the soapy floor), it keeps them
  give(c, act) { if (act && c.actUpdate !== act && Object.hasOwn(c, 'actUpdate')) { c.wrapped = false; c.active = true; return; } delete c.actUpdate; c.wrapped = false; c.faceYaw = null; c.crouchK = 0; if (c.state === 'act') { c.state = 'idle'; c.stateT = 0; } c.active = true; c.life = { k: 'none', until: 0 }; c.nextMove = rnd(1.5, 4); c.path = null; }
  // off with a pop. now: no fuss (the house is closing, or the secret mode's starting)
  free(r, now = false) {
    const i = this.list.indexOf(r); if (i < 0) return; this.list.splice(i, 1); const c = r.c; if (r.up && r.up.next === r) r.up.next = null; if (r.next) r.next.lost = 9; this.cool.set(c, this.t + 3); if (r.hands) { if (now) r.hands.gone(); else r.hands.off(); }
    if (c.gone || c.disposed) { c.wrapped = false; return; } const mine = c.state === 'act' && c.actUpdate === r.act; if (now || !mine) { const st = c.state; this.give(c, r.act); if (!mine) c.state = st; return; }
    // (staggering back from whatever they were stuck to, arms going round like a windmill)
    const p = c.rag.root, A = r.up ? r.up.c.rag.root : this.g.player.head, dx = p.x - A.x, dz = p.z - A.z, l = Math.hypot(dx, dz) || 1; this.back(c, dx / l, dz / l); }
  // (lean: which way they're off balance)
  back(c, x, z, lean = -0.34) { const S = { c, t: 0, x, z, lean }; this.going.push(S); S.act = c.actUpdate = (dt) => this.stagger(S, dt); c.stateT = 0;
    if (c.speakT < 0.8 || Math.random() < 0.5) c.say(pick((SAY[c.id] || SAY._).free), 5); }
  stagger(S, dt) {
    const c = S.c, r = c.rag; S.t += dt; const u = S.t / 0.95, v = 1.9 * (1 - u) ** 1.4; if (u >= 1) { this.done(S); return; } r.moveVel.set(S.x * v, 0, S.z * v); c.walkPose(dt, v); this.mill(c, S.t * 13, ['L', 'R'], Math.min(1, S.t * 8) * (1 - u * u), S);
    r.pose.chest.premultiply(_q.setFromAxisAngle(X, S.lean * Math.sin(Math.min(1, u * 1.5) * Math.PI))); }
  done(S) { const i = this.going.indexOf(S); if (i < 0) return; this.going.splice(i, 1); if (S.c.actUpdate === S.act) this.give(S.c); else { S.c.wrapped = false; if (S.c.active === false) S.c.active = true; } }
  mill(c, a, sides, k, r) { const R = c.rag; for (const sd of sides) { if (sd === 'R' && (r.full || c.stick && c.stick.mode === 'hand')) continue; const s = sd === 'L' ? 1 : -1, o = sd === 'L' ? 0 : 2.4, u = R.pose['uArm' + sd], f = R.pose['lArm' + sd]; _qa.copy(u); _qb.copy(f); R.aim('uArm' + sd, s * 0.66, Math.sin(a + o) * 0.95 + 0.1, Math.cos(a + o) * 0.8); R.aim('lArm' + sd, s * 0.45, Math.sin(a + o - 0.6), Math.cos(a + o - 0.6)); u.copy(_qa.slerp(u, k)); f.copy(_qb.slerp(f, k)); } }

  // ---- where the hands meet: at your palm, or halfway along to whoever they're stuck to
  meet(r, out) { if (!r.up) return this.G.web(out); const a = r.up.c.rag, b = r.c.rag; if (r.up.full) { a.pos('uArmR', out); return out; } const h = Math.min(a.height, b.height); out.set((a.root.x + b.root.x) / 2, (a.pos('pelvis', _d).y + b.pos('pelvis', _t).y) / 2 + h * 0.09, (a.root.z + b.root.z) / 2); return out; }
  point(T, r, at, from, k) { T.at.copy(at); T.along.subVectors(at, from); T.along.y *= 0.5; if (T.along.lengthSq() < 1e-5) T.along.set(0, 0, 1); T.along.normalize(); T.thumb.copy(UP); const y = r.c.rag.yaw; T.pole.set(Math.cos(y) * 0.35 * (T === r.hands.L ? 1 : -1), -1, Math.sin(y) * -0.35 * (T === r.hands.L ? 1 : -1)).normalize(); T.w = k; }
  // (called as their body's being put together, with the last word on their arms)
  hold(r, dt) {
    r.k = Math.min(1, r.k + dt / 0.22); const k = r.k * r.k * (3 - 2 * r.k), H = r.hands; if (!H) return; this.meet(r, r.J); H.shoulder(r.sd, _a); this.point(H[r.sd], r, r.J, _a, k); H.fingers(r.sd, dt, 0.42, 0.48, 0.5, 0.52, 0.35);
    const n = r.next, o = other(r.sd); if (n && !r.full) { r.k2 = Math.min(1, (r.k2 || 0) + dt / 0.22); H.shoulder(o, _a); this.point(H[o], r, this.meet(n, _b), _a, r.k2); H.fingers(o, dt, 0.42, 0.48, 0.5, 0.52, 0.35); } else if (r.k2 > 0) { r.k2 = Math.max(0, r.k2 - dt * 4); H[o].w = r.k2; } }

  // ---- keeping up (in place of whatever they'd be doing: character.js calls it)
  drag(r, dt) {
    if (dt <= 0) return; const c = r.c, R = c.rag, p = R.root, P = this.g.player, h = P.head; r.t += dt; let ax, az, near, far;
    if (r.up) { const q = r.up.c.rag.root; ax = q.x; az = q.z; near = 0.62; far = 0.88; } else { this.G.palm(_a); ax = _a.x; az = _a.z; near = 0.26; far = 0.5 * Math.min(1.1, R.height / 1.68); }
    // where to stand: as near as that arm needs, and no nearer than's polite
    let dx = p.x - ax, dz = p.z - az, d = Math.hypot(dx, dz) || 1e-3; const q = clamp(d, near, far) / d; let tx = ax + dx * q, tz = az + dz * q;
    if (!r.up) {
      // (on a screen, round where you can see them, however narrow it is: to the right of you, or alongside when you're off somewhere)
      if (P.flatMode) { const cam = P.camera, w = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), go = this.pace > 0.6, f = Math.atan2(P.fwd.x, P.fwd.z), a = f - Math.min(go ? 0.78 : 0.44, w * (go ? 1.15 : 0.62)), D = go ? 0.88 : 1.02, x = h.x + Math.sin(a) * D, z = h.z + Math.cos(a) * D; if (this.clear(x, z)) { tx = x; tz = z; } }
      const ex = tx - h.x, ez = tz - h.z, e = Math.hypot(ex, ez) || 1e-3, min = P.flatMode ? 0.72 : 0.52; if (e < min) { tx = h.x + ex / e * min; tz = h.z + ez / e * min; } }
    dx = tx - p.x; dz = tz - p.z; d = Math.hypot(dx, dz); r.gap = r.up ? Math.max(0, Math.hypot(p.x - ax, p.z - az) - far) : P.flatMode ? d : Math.max(0, Math.hypot(p.x - ax, p.z - az) - far);
    if (!r.go && d > 0.09) r.go = true; else if (r.go && d < 0.025 && r.sp < 0.25) r.go = false;
    const top = d > 0.7 ? 5.2 : d > 0.35 ? 3.4 : 2.0, want = r.go ? Math.min(top, d / 0.17) : 0, k = Math.min(1, dt * 11); r.vx += ((d > 1e-3 ? dx / d * want : 0) - r.vx) * k; r.vz += ((d > 1e-3 ? dz / d * want : 0) - r.vz) * k; r.sp = Math.hypot(r.vx, r.vz);
    if (!r.go && r.sp < 0.05) { r.vx = r.vz = r.sp = 0; } R.moveVel.set(r.vx, 0, r.vz);
    // facing whoever's got hold of them, or the way they're being towed
    const to = r.up ? Math.atan2(r.up.c.rag.root.x - p.x, r.up.c.rag.root.z - p.z) + (r.sd === 'L' ? -0.75 : 0.75) : Math.atan2(h.x - p.x, h.z - p.z); c.turnTo(r.sp > 0.7 ? Math.atan2(r.vx, r.vz) + clamp(turn(to - Math.atan2(r.vx, r.vz)), -0.6, 0.6) : to, dt, r.sp > 0.7 ? 8 : 5);
    r.still = r.sp > 0.15 ? 0 : r.still + dt; if (r.sp > 0.06) c.walkPose(dt, r.sp); else c.setIdlePose(c.t);
    // stumbling along behind: leaning into it, the other arm out for balance, and every so often a proper trip over their own feet
    const s = clamp((r.sp - 0.8) / 1.8, 0, 1); r.lean = (r.lean || 0) + (s - (r.lean || 0)) * Math.min(1, dt * 6); if (r.lean > 0.02) { R.pose.chest.premultiply(_q.setFromAxisAngle(X, 0.20 * r.lean + 0.05 * Math.sin(r.t * 9) * r.lean)); if (!r.next) this.mill(c, r.t * 10, [other(r.sd)], r.lean * 0.9, r); }
    if (r.sp > 0.9 && (r.trip -= dt) < 0) { r.trip = rnd(1.8, 4); const G = c.gait; if (G && !(G.nf > 0)) { G.nf = 1e-3; G.nfSide = Math.random() < 0.5 ? -1 : 1; } }
    // stood still: a good heave, leaning right back on it. It doesn't budge
    if (r.still > 0.5) { if (r.tug <= 0 && (r.pull -= dt) < 0) { r.tug = 0.85; r.pull = rnd(3.5, 7); this.G.sound('stretch', this.meet(r, _a), 0.6); } } else r.tug = 0;
    if (r.tug > 0) { r.tug -= dt; const u = 1 - Math.max(0, r.tug) / 0.85, e = Math.sin(Math.min(1, u * 1.25) * Math.PI) * (1 + 0.25 * Math.sin(u * 40)); R.pose.chest.premultiply(_q.setFromAxisAngle(X, -0.26 * e)); R.pose.pelvis.premultiply(_q.setFromAxisAngle(X, -0.07 * e)); c.crouchK = 0.35 * Math.max(0, e); } else if (c.crouchK) c.crouchK = 0;
  }
  clear(x, z) { const nv = this.g.room.nav, h = this.g.player.head; if (nv) { const k = nv.idx(x, z); if (k >= 0) return !!nv.free[k]; if (this.g.room.indoors && this.g.room.indoors(h.x, h.z)) return false; } return true; }

  // ---- every picture
  update(dt) {
    this.t += dt; const g = this.g, P = g.player, h = P.head; if (this.hx !== undefined && dt > 0) { const v = Math.min(6, Math.hypot(h.x - this.hx, h.z - this.hz) / dt); this.pace = (this.pace || 0) + (v - (this.pace || 0)) * Math.min(1, dt * 6); } this.hx = h.x; this.hz = h.z;
    for (const S of [...this.going]) if (S.c.actUpdate !== S.act || S.c.state !== 'act' || S.c.gone || (S.life = (S.life || 0) + dt) > 3) this.done(S);
    if (!this.list.length) return; let pop = null;
    for (const r of this.list) { const c = r.c, R = c.rag;
      // (getting up out of a chair first: then they're coming with you)
      if (c.state === 'idle' && !c.down && !c.gone) { r.wait = (r.wait || 0) + dt; if ((!c.glide && !c.seated) || r.wait > 1.6) { c.glide = null; c.state = 'act'; c.stateT = 0; c.actUpdate = r.act; } c.nextMove = 1e9; continue; }
      if (c.state !== 'act' || c.actUpdate !== r.act || c.gone || R.mode !== 'anim' || (g.carrier && g.carrier.who === c)) { pop = pop || r; r.quiet = true; continue; }
      // left behind, or something in between: that's them off
      r.far = r.gap > 0.75 ? r.far + dt : Math.max(0, r.far - dt * 2); if (r.far > 0.9 || r.gap > 2.4 || r.lost > 3) { pop = pop || r; continue; }
      if (!r.up && (r.look -= dt) < 0) { r.look = 0.4; r.lost = P.canReach && !P.canReach(R.pos('chest', _a)) ? r.lost + 1 : 0; }
      // somebody they've bumped into
      if (!r.next && r.t > 0.9 && this.list.length < MOST) for (const o of this.everyone()) { if (o === c || !o.rag || Math.abs(o.rag.root.x - R.root.x) > 0.72 || Math.abs(o.rag.root.z - R.root.z) > 0.72) continue; if (Math.hypot(o.rag.root.x - R.root.x, o.rag.root.z - R.root.z) < (o.seated ? 0.6 : 0.7) && this.can(o) && this.stick(o, r)) { this.G.stuck(this.meet(r.next, _a), 'BONK! STUCK!'); break; } } }
    if (pop) { if (!pop.quiet) this.G.thwuck(this.meet(pop, _a), 'THWUCK!'); this.free(pop); }
    // one of them's got something to say about it
    if (this.talkUp && (this.talkUp.t -= dt) < 0) { const c = this.talkUp.c; this.talkUp = null; if (this.has(c)) c.say(pick((SAY[c.id] || SAY._).more), 5); }
    if ((this.talk -= dt) < 0 && this.list.length) { this.talk = rnd(4.5, 7.5); const r = pick(this.list), S = SAY[r.c.id] || SAY._, L = this.pace > 2.6 ? S.fast : S.tug; let l = pick(L); if (l === this.said.get(r.c)) l = pick(L); this.said.set(r.c, l); r.c.say(l, 4); }
  }
  // somebody your finger's on: { c, d }
  tap(ray, most) { let b = null, bd = most; for (const c of this.everyone()) { if (!c.rag || !c.rag.mesh || c.faded < 1) continue; const R = c.rag.root; if (Math.hypot(R.x - ray.origin.x, R.z - ray.origin.z) > most + 0.6) continue; for (const q of c.rag.list) { const p = q.body.position, al = _a.set(p.x, p.y, p.z).sub(ray.origin).dot(ray.direction); if (al > 0 && al < bd && ray.distanceSqToPoint(_a.set(p.x, p.y, p.z)) < (q.radius + 0.05) ** 2) { bd = al; b = c; } } } return b ? { c: b, d: bd } : null; }
  off(now) { for (const r of [...this.list]) this.free(r, now); if (now) for (const S of [...this.going]) this.done(S); this.talkUp = null; if (now) { this.cool.clear(); this.said.clear(); } }
}
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
