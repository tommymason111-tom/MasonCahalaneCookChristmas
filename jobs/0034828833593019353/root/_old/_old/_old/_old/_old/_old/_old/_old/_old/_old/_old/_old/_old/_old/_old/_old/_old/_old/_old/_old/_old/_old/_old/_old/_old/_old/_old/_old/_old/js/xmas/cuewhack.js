// HITTING SOMEBODY WITH THE POOL CUE, whenever you like: in the middle of a game too. It's never a shot, the game carries on, and whoever you're playing has something to say about it (poolgame.js whacked()).
//
// IN A HEADSET (poolhands.js): just swing it. Its whole length counts, all the way from the last picture to this one. What makes it a swing and not you getting on with your game: the front of it's really going, and going ACROSS
// itself (pulling back and pushing through go along it), and it's been going for a bit; your own walking and turning round are taken off, as clout.js does. Somebody it was already resting against isn't hit till it's come away.
// ON A SCREEN (poolview.js): a WHACK button when somebody's by the table. You go over to them, swing it, see them go, and you're back down on your shot with the aim where you'd left it.
//
//   w = new Swing(g); w.update(dt, h, dir, key) every picture the cue's in your hand -> true while it's being swung      h: the hand that's got it; dir: which way the cue goes from it, in your own room; key: changes when how it's held does
//   k = new Button(view); k.look(dt); k.go(); k.on; k.step(dt); k.see(p, l); k.stop()
//
// Every hit goes through clout.js's own (main.js), so they take it the way they take anything else. Nan's never hit: it stops short of her. And never Michael's head.
import * as THREE from 'three';
import { POOL } from '../levels/clubspec.js';
import { nearest } from './clout.js';
import { KEYS } from './hud.js';

const V = () => new THREE.Vector3(), _p = V(), _q = V(), _v = V(), _w = V(), _o = V(), _r = V(), _f = V(), _u = V(), UP = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, LONG = 1.45, GRIP = 0.3, OUT = LONG - GRIP - 0.02;
const FAST = 2.6, WIDE = 0.25, ROUND = 2.8, ARM = 1.4, FAT = 0.035, N = 6;      // (metres a second, for the tip; how far the tip's got to have come; how quickly it's being turned, or else the hand's going, for it to be a swing; how near is touching)

// is it all right to hit them?
const fair = (g, c) => { const K = g.player.clout; return !!(c && c.rag && c.rag.mesh && c.id !== 'joan' && !(c.faded < 1) && K && !(K.o.leave && K.o.leave(c))); };
const folk = (g) => (g.player.clout ? g.player.clout.o.everyone() : g.cast);
// it's landed: vel in the game's metres a second
function land(g, c, part, at, vel, h = null) {
  const M = g.pool; if (c.id === 'michael' && part.name === 'head') part = c.rag.parts.chest; if (M && M.rival && g.npc) g.npc.oiT = g.npc.t;      // (whoever you're playing says something, so the nearest neighbour needn't as well)
  if (!g.player.clout.o.hit(c, part, at, vel, vel.length(), h, 'pool cue')) return false; if (M && M.whacked) M.whacked(c); return true; }

// ---------------------------------------------------------------- the headset
export class Swing {
  constructor(g) { this.g = g; this.L = Array.from({ length: N }, () => ({ a: V(), d: V(), t: -9 })); this.i = 0; this.n = 0; this.t = 0; this.key = null; this.far = 0; this.slow = 0; this.on = false; this.had = []; this.mind = 0; }
  stop() { this.n = 0; this.far = 0; this.on = false; this.had.length = 0; }
  update(dt, h, dir, key) {
    const g = this.g, p = g.player, K = p.clout; this.t += dt; if (!K || !(dt > 0)) return false; const j = h.isHand && h.hand ? h.hand.joints : null, at = (j ? j['middle-finger-metacarpal'] || j.wrist : h.grip).position, L = this.L, was = L[(this.i + N - 1) % N];
    if (key !== this.key || this.n && (at.distanceToSquared(was.a) > 0.09 || dir.distanceTo(was.d) > Math.max(0.5, dt * 40) || this.t - was.t > 0.2)) { this.key = key; this.stop(); }      // (held another way now, or it was out of sight for a moment: start again)
    const e = L[this.i]; e.a.copy(at); e.d.copy(dir); e.t = this.t; this.i = (this.i + 1) % N; if (++this.n < 4) return false; const o = L[(this.i + N - 4) % N], s = this.t - o.t, M = K.me, cam = p.camera.position; if (!(s > 0.005)) return false;
    // how fast the hand's going, and the front of the cue, across itself and in your own room; you walking and turning round taken off
    const own = (v, x, z) => { v.x -= M.vx + M.w * (z - cam.z); v.z -= M.vz - M.w * (x - cam.x); return v.addScaledVector(e.d, -v.dot(e.d)); };
    const hand = own(_v.subVectors(e.a, o.a).divideScalar(s), e.a.x, e.a.z), tip = own(_w.copy(e.d).sub(o.d).multiplyScalar(OUT).add(e.a).sub(o.a).divideScalar(s), e.a.x + e.d.x * OUT, e.a.z + e.d.z * OUT), v = tip.length(), arm = hand.length(), round = _p.subVectors(tip, hand).length() / OUT;
    if (v < FAST * 0.6) { this.far = 0; if ((this.slow += dt) > 0.12) { this.on = false; this.had.length = 0; } return this.on; } this.slow = 0; this.far += v * dt; const go = v > FAST && (round > ROUND || arm > ARM); if (go && this.far > WIDE * 0.6) this.on = true; if (!go || this.far < WIDE) return this.on;
    this.sweep(h, was, e, hand, tip, v, p.rig.matrixWorld, Math.max(0.3, p.scale || 1)); return true; }
  // has it met anybody on its way from the last picture to this one?
  sweep(h, a, b, hand, tip, v, rig, k) {
    const g = this.g, steps = clamp(Math.ceil(v * (b.t - a.t) / 0.07), 1, 6); _o.copy(b.a).applyMatrix4(rig);
    for (const c of folk(g)) {
      if (!c.rag || this.had.includes(c)) continue; const r = c.rag.parts.pelvis.body.position; if (Math.abs(r.x - _o.x) > 2 * k || Math.abs(r.z - _o.z) > 2 * k || Math.abs(r.y - _o.y) > 2 * k) continue; const nan = c.id === 'joan'; if (!nan && !fair(g, c)) continue;
      let best = FAT + (nan ? 0.12 : 0), part = null, S = 0, first = 9; for (let l = 0.22; l <= OUT + 0.001; l += 0.115) for (let i = 0; i <= steps; i++) { const f = i / steps; _p.copy(a.a).lerp(b.a, f).addScaledVector(_q.copy(a.d).lerp(b.d, f).normalize(), l).applyMatrix4(rig); const n = nearest(c, _p, k); if (i === 0) { first = Math.min(first, n.g); continue; } if (n.g < best) { best = n.g; part = n.p; S = l; _r.copy(_p); } }
      if (!part || first < 0.02 && this.far < 0.45) continue; _u.copy(hand).lerp(tip, S / OUT); const u = _u.length() * 0.85; if (u < 1.7) continue; this.had.push(c);      // (it was up against them when it set off: only once it's really got going)
      if (nan) { const M = g.pool; if (this.t > this.mind && M && M.careful && M.careful(c)) this.mind = this.t + 9; continue; }
      if (!land(g, c, part, _r, _u.transformDirection(rig).multiplyScalar(Math.min(8, u)), h)) this.had.pop(); } }
}

// ---------------------------------------------------------------- a phone or a computer
const BEFORE = 0.34, THRU = 0.5, AFTER = 1.15, FULL = 1.35, BACK = -2.05, ON = 1.0;      // (seconds: over to them with the cue drawn back, swung through, seen them go, done. How far round it's drawn back, and how far it goes on)
export class Button {
  constructor(view) {
    this.V = view; this.g = view.S.g; this.c = null; this.on = false; this.t = 0; this.wait = 0; this.at = V(); this.to = V(); const b = this.el = document.createElement('button'); b.id = 'pool-whack'; b.hidden = true; b.innerHTML = '💥 WHACK<small></small>'; this.name = b.lastChild; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.go(); }); }
  // the nearest to you of whoever's by the table
  look(dt) {
    if (this.on || (this.wait -= dt) > 0) return; this.wait = 0.2; const W = this.V, S = W.S; let b = null, bd = 9; for (const c of folk(this.g)) { if (!fair(this.g, c) || c.down) continue; const q = c.rag.parts.pelvis.body.position; S.local(_p.set(q.x, q.y, q.z), _p); if (Math.hypot(Math.max(0, Math.abs(_p.x) - POOL.size[0] / 2), Math.max(0, Math.abs(_p.z) - POOL.size[1] / 2)) > 1.9) continue; const d = Math.hypot(_p.x + POOL.x - W.at.x, _p.z + POOL.z - W.at.z) - (c === this.c ? 0.6 : 0); if (d < bd) { bd = d; b = c; } }
    if (b !== this.c) { this.c = b; if (b) this.name.textContent = b.name + (KEYS ? ' (F)' : ''); } const off = !b || W.fire >= 0 || W.T.cue.mode !== 'hand'; if (this.el.hidden !== off) this.el.hidden = off; }
  // where to stand for it: a good arm's length off them, on the side you're looking from, or as near to that as there's room for
  go() {
    const W = this.V, S = W.S, c = this.c; if (this.on || !W.on || W.fire >= 0 || !c || !c.rag || c.down || !fair(this.g, c) || W.T.cue.mode !== 'hand') return; const q = c.rag.parts.pelvis.body.position; S.local(_p.set(q.x, q.y, q.z), _p); this.to.copy(_p); const a0 = Math.atan2(W.at.x - POOL.x - _p.x, W.at.z - POOL.z - _p.z); let bs = 9;
    for (let i = 0; i < 12; i++) { const a = a0 + i * Math.PI / 6, x = clamp(_p.x + Math.sin(a) * 1.4, W.R.x0 - POOL.x, W.R.x1 - POOL.x), z = clamp(_p.z + Math.cos(a) * 1.4, W.R.z0 - POOL.z, W.R.z1 - POOL.z); let s = Math.min(i, 12 - i) * 0.1 + Math.abs(Math.hypot(x - _p.x, z - _p.z) - 1.4) * 2; for (const o of folk(this.g)) if (o !== c && o.rag) { const r = o.rag.parts.pelvis.body.position; S.local(_q.set(r.x, r.y, r.z), _q); const d = Math.hypot(_q.x - x, _q.z - z); if (d < 0.6) s += 2 * (0.6 - d); } if (s < bs) { bs = s; this.at.set(x, 1.55, z); } }
    this.on = true; this.t = 0; this.done = false; this.el.hidden = true; W.setPow(0); W.space = false; W.ptr = null; W.E.shade.hidden = true; this.g.sfx('whoosh', null, 0.25); }
  stop() { this.on = false; this.el.hidden = true; this.c = null; this.wait = 0; }
  // where you're watching from meanwhile (the table's own metres)
  see(p, l) { const c = this.c; if (c && c.rag && this.done) { const q = c.rag.parts.chest.body.position; this.V.S.local(_p.set(q.x, q.y, q.z), _p); this.to.lerp(_p, 0.06); } p.copy(this.at); l.copy(this.to); l.y = Math.max(0.55, Math.min(1.2, this.done ? this.to.y : 1.2)); }
  // the cue, held out to the right, round and through
  step(dt) {
    const W = this.V, T = W.T, S = W.S, c = this.c, was = this.t; this.t += dt; if (this.t > FULL || !c || c.disposed || c.gone) { this.on = false; T.cue.t = 0; W.hitT = 0.5; this.wait = 0.3; return; }
    const t = this.t, k = t < BEFORE ? 0 : Math.min(1, (t - BEFORE) / (THRU - BEFORE)), e = k * k * (3 - 2 * k), back = Math.min(1, t / (BEFORE * 0.8)), turn = (BACK * back * (2 - back)) * (1 - e) + ON * e; _f.subVectors(W.to, W.at); _f.y = 0; _f.normalize(); _w.crossVectors(_f, UP);      // (_f: ahead of you, _w: to your right)
    const C = T.cue; _u.copy(_f).multiplyScalar(Math.cos(turn)).addScaledVector(_w, -Math.sin(turn)); _u.y = 0.32 * (1 - e) - 0.1 * e; _u.normalize(); _p.copy(W.at).addScaledVector(_f, 0.3).addScaledVector(_w, 0.26 * (1 - e)); _p.x -= POOL.x; _p.z -= POOL.z; _p.y -= 0.36; C.dir.lerp(_u, t < 0.2 ? 1 - Math.exp(-dt * 22) : 1).normalize(); _p.addScaledVector(C.dir, -GRIP); C.at.lerp(_p, t < 0.2 ? 1 - Math.exp(-dt * 22) : 1); C.len = 1; T.setCue();
    const at = BEFORE + (THRU - BEFORE) * 0.62; if (was < BEFORE && t >= BEFORE) this.g.sfx('whoosh', null, 0.6); if (was < at && t >= at && !this.done) { this.done = true; if (!fair(this.g, c)) return; const P = c.rag.parts, part = c.down ? P.pelvis : P.chest, b = part.body.position; _r.set(b.x, b.y + 0.05, b.z); _v.copy(_w).multiplyScalar(-5.4).addScaledVector(_f, 3).setLength(6.2).transformDirection(T.group.matrixWorld).multiplyScalar(6.2); land(this.g, c, part, _r, _v); } }
}
