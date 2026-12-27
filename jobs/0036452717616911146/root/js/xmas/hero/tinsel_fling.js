// SOMEBODY ON THE END OF THE LINE (tinsel.js): the family, the neighbours, anybody about in the park. The same as it is with a robot (raid_powers.js rope):
//   a tap                  ties them up (tinsel_parcel.js)
//   hold it, and swing     off their feet they come, round on the end of the line, and wherever your arm was going when you let go, that's where they go. On a screen: hold the button, look where you want them, let go
// Slapstick, and that's all it is: they yell, they land in a heap, they get up again with something to say, and they go back to where they were. Nobody's hurt. They never come down in the sea, on a roof or off the map.
// Nan, and Teddy, only ever get a gentle tug and somebody says "Jimmy!".
import * as THREE from 'three';
import { Folk } from './folk.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _d = V(), clamp = THREE.MathUtils.clamp, GR = 9.8, TURN = [0, 0.4, -0.4, 0.85, -0.85, 1.4, -1.4, 2.2, -2.2, 3.1];

export class Fling extends Folk {
  constructor(H, T) { super(H, 24); this.T = T; this.q = null; this.away = []; }
  get on() { return !!this.q; }
  chest(c, out) { const r = c.rag; if (r.mode === 'ragdoll') { const p = r.parts.chest.body.position; return out.set(p.x, p.y, p.z); } return out.set(r.root.x, this.ground(r.root.x, r.root.z) + (r.height || 1.7) * 0.72, r.root.z); }
  // got them: the line's on, and they stop and look at you
  rope(c, h) {
    if (this.q) this.unrope(this.q.h); const l = this.T.shoot(h, this.chest(c, V())); this.q = { c, h, l, t: 0, up: false, L: clamp(this.chest(c, _a).distanceTo(this.H.eye), 2.6, 7), v: V(), pv: V(), pt: 9, from: { x: c.rag.root.x, z: c.rag.root.z, yaw: c.rag.yaw } }; this.H.buzz(h, 0.5, 45); this.T.sound.reel(true, 1, 12); return true; }
  // Teddy: a line that just about reaches his collar
  teddy(h, from = h.palm, way = h.aim, wide = 0.08) { const D = this.H.g.teddy; if (!D || !D.pos || !D.lisa) return false; _a.set(D.pos.x, (D.pos.y || 0) + 0.3, D.pos.z).sub(from); const d = _a.length(), a = _a.dot(way); if (a < 0.5 || d > 14 || Math.sqrt(Math.max(0, d * d - a * a)) > 0.25 + d * wide) return false; const l = this.T.shoot(h, V().set(D.pos.x, (D.pos.y || 0) + 0.3, D.pos.z)); if (l) this.tugs = { l, t: 0.45 }; this.H.buzz(h, 0.25, 30); if (D.goTo && !D.play) D.goTo(D.pos.x - _a.x / d * 0.7, D.pos.z - _a.z / d * 0.7, 1); const L = D.lisa(); if (L && !L.down && L.say) L.say('Jimmy!', 5); return true; }
  update(dt) {
    if (this.tugs) { const g = this.tugs; if ((g.t -= dt) <= 0) { if (g.l.on) g.l.drop(); this.tugs = null; } } if (this.away.length) this.back(dt); const q = this.q; if (!q) return; const H = this.H, { c, h, l } = q; q.t += dt; q.pt += dt;
    if (!c.rag || !c.rag.group.parent || c.gone || (H.xr && !h.here) || (q.up ? c.state !== 'grabbed' : c.down)) { this.q = null; if (l && l.on && l.hand === h) l.drop(); if (q.took && !q.up) this.free(c); return; }
    this.chest(c, _b); if (l && l.on && l.hand === h) l.end.copy(_b); const s = H.xr ? h.vel.length() : 0; if (H.xr && (s > q.pv.length() || q.pt > 0.32)) { q.pv.copy(h.vel); q.pt = 0; }
    if (!q.up) {
      if (q.t > 0.16 && !q.took) { q.took = true; this.take(c); c.faceYaw = Math.atan2(H.eye.x - c.rag.root.x, H.eye.z - c.rag.root.z); } const gone = _a.subVectors(_b, H.eye).length() > q.L + 4; if (!gone && (H.xr ? s < 1.6 || q.t < 0.12 : q.t < 0.34)) return;
      // (Nan: a gentle tug, and that's all)
      if (c.id === 'joan') { this.q = null; if (l && l.on) l.drop(); if (q.took) this.free(c); _a.setY(0).normalize().multiplyScalar(-1); if (c.flinch) c.flinch(_a, 0.3); if (c.say) c.say('Jimmy!', 5); H.buzz(h, 0.25, 40); return; }
      // off their feet
      q.up = true; if (q.took) c.wrapped = false; c.grabbed(); q.v.set(0, 0, 0); H.noise('twang', _b, 0.8); H.noise('swipe', _b, 0.8); H.buzz(h, 0.8, 80); H.lit('parcel', true); }
    // (round on the end of the line, wherever your arm points, and they trail behind it: the middle of them's pulled, and the rest of them follows)
    const way = H.xr ? _d.copy(h.dir) : _d.copy(H.look); if (!H.xr) way.y = Math.max(way.y, -0.1) + 0.22; way.normalize(); q.L += (Math.min(q.L, 4.6) - q.L) * Math.min(1, dt * 1.6); _a.copy(H.eye).addScaledVector(way, q.L); _a.y = Math.max(_a.y, H.body.floor(_a.x, _a.z) + 1.15); _c.subVectors(_a, _b); q.v.addScaledVector(_c, 46 * dt).multiplyScalar(Math.exp(-dt * 7)); if (q.v.length() > 17) q.v.setLength(17);
    // (never through your own head)
    _c.subVectors(_b, H.eye); const d = _c.length() || 1; if (d < 1.9) { const n = q.v.dot(_c) / d; if (n < 2) q.v.addScaledVector(_c, (2 - n) / d); } const B = H.body.own ? H.body.vel : _c.set(0, 0, 0), r = c.rag; r.flung = true;
    for (const p of r.list) { const b = p.body.velocity, k = Math.min(1, dt * (p === r.parts.chest ? 26 : p === r.parts.pelvis ? 14 : 5)); b.x += (q.v.x + B.x - b.x) * k; b.y += (q.v.y + B.y - b.y) * k + GR * dt * (k > 0.1 ? 1 : 0.5); b.z += (q.v.z + B.z - b.z) * k; } if (Math.random() < dt * 5 * Math.min(1, q.v.length() / 8)) H.buzz(h, 0.25, 30); }
  // let go of: only a tap, and they're tied up. Otherwise away they go
  unrope(h) {
    const q = this.q; if (!q || q.h !== h) return false; this.q = null; const H = this.H, { c, l } = q; if (!q.up) { if (q.took) this.free(c, 0.5); if (l && l.on) l.drop(); if (this.ok(c)) this.T.parcels.wrap(c, h); return true; } if (l && l.on) l.drop(); H.lit('parcel', false); if (c.state !== 'grabbed') return true;
    this.chest(c, _b); const s = H.xr ? Math.max(q.pv.length(), h.vel.length()) : 4; if (H.xr) { _a.copy(q.pv.length() > h.vel.length() ? q.pv : h.vel); if (Math.hypot(_a.x, _a.z) < 0.5 * _a.length()) { _c.subVectors(_b, H.eye).setY(0).normalize(); _a.addScaledVector(_c, 0.8 * _a.length() + 0.01); } } else _a.copy(H.look);
    // (not back into your own face: round the side of you. And a flick's a good one)
    // (his hand's stopped, and they're still going: then it's their own way they go, as fast as they were)
    const own = q.v.length(), still = H.xr && s < 1.6; if (still && own > 1) _a.copy(q.v); const v = still ? clamp(own, 3, 14) : clamp(8.5 + s * 1.4, 10.5, 16.5); _c.subVectors(_b, H.eye).setY(0).normalize(); let x = _a.x, z = _a.z, n = Math.hypot(x, z) || 1; const y = clamp(_a.y / n, 0.45, 1.3); x /= n; z /= n; if (x * _c.x + z * _c.z < -0.45) { const w = _c.z * x - _c.x * z > 0 ? 1 : -1; x = _c.z * w; z = -_c.x * w; } n = Math.hypot(1, y); const ok = this.safe(_b, x, z, v / n, y / n * v);
    c.released(); c.rag.flung = true; for (const p of c.rag.list) p.body.velocity.set(ok.x, ok.y, ok.z); H.noise('twang', _b, 1); H.noise('whoosh', _b, 0.7); H.buzz(h, 1, 150); H.did('throw'); if (!this.away.some(a => a.c === c)) this.away.push({ c, ...q.from, t: 0, up: 0 }); return true; }
  // how hard, and which way, so that they come down somewhere they can get up from: on the ground, on the map, and dry. (Sooner round a bit to one side, or up in a lob, than a feeble one)
  safe(p, x, z, out, up) {
    const O = this.H.g.room.outer || this.H.g.room.bounds, B = this.H.body, W = this.T.world, o = this.hop || (this.hop = { x: 0, y: 0, z: 0 }); for (let pass = 0; pass < 3; pass++) for (const a of TURN) for (let k = pass < 2 ? 1 : 0.49; k > (pass < 2 ? 0.6 : 0.3); k -= 0.17) { if (!pass && Math.abs(a) > 0.9) break; const c = Math.cos(a), s = Math.sin(a), vx = (x * c - z * s) * out * k, vz = (x * s + z * c) * out * k, vy = up + (1 - k) * 5, f0 = B.floor(p.x, p.z), T = (vy + Math.sqrt(vy * vy + 2 * GR * Math.max(0.1, p.y - f0))) / GR; let good = true;
      for (let i = 1; i <= 10 && good; i++) { const t = T * i / 10, X = p.x + vx * t, Z = p.z + vz * t, Y = p.y + vy * t - GR * t * t / 2, f = B.floor(X, Z); if (O && (X < O.x0 + 5 || X > O.x1 - 5 || Z < O.z0 + 5 || Z > O.z1 - 5) || f < -0.35) good = false; else { const h = W.top(X, Z); if (h > f + 0.6 && (i > 8 || Y < h + 0.6)) good = false; } } if (good) { o.x = vx; o.y = vy; o.z = vz; return o; } }
    o.x = x * 1.5; o.y = 3; o.z = z * 1.5; return o; }
  // up again, with something to say; and once you're not looking, they're back where they were. (The neighbours walk home by themselves: npc.js)
  back(dt) {
    for (let i = this.away.length - 1; i >= 0; i--) { const a = this.away[i], c = a.c, r = c.rag; a.t += dt; if (!r || !r.group.parent || c.gone) { this.away.splice(i, 1); continue; } if (c.down || r.mode !== 'anim') { a.up = 0; if (a.t > 0.5 && c.pendingLine && !c.neighbour) c.pendingLine = null; continue; }
      if (!a.up) this.H.say('soft', { who: c }); a.up += dt; if (c.neighbour) { this.away.splice(i, 1); continue; } const far = Math.hypot(r.root.x - a.x, r.root.z - a.z); if (far < 3) { this.away.splice(i, 1); continue; } if (a.up < 3) continue; const e = this.H.eye, L = this.H.look, seen = (x, z) => { const X = x - e.x, Z = z - e.z, d = Math.hypot(X, Z) || 1; return d < 45 && (X * L.x + Z * L.z) / d / (Math.hypot(L.x, L.z) || 1) > 0.35; };
      if ((seen(r.root.x, r.root.z) || seen(a.x, a.z)) && a.up < 40) continue; this.home(a); this.away.splice(i, 1); } }
  home(a) { const c = a.c; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; } c.moveTarget = null; c.path = null; c.glide = null; c.rag.placeAt(a.x, a.z, a.yaw); this.free(c, 1); }
  // (the suit's off, or he's caught up in something else)
  stop() { const q = this.q; if (q) { this.q = null; if (q.l && q.l.on) q.l.drop(); if (q.up) { if (q.c.state === 'grabbed') q.c.released(); this.away.push({ c: q.c, ...q.from, t: 0, up: 0 }); } else if (q.took) this.free(q.c); } if (this.tugs) { if (this.tugs.l.on) this.tugs.l.drop(); this.tugs = null; } }
  off() { this.stop(); for (const a of this.away) if (a.c.rag && !a.c.down && a.c.rag.mode === 'anim' && !a.c.neighbour) this.home(a); this.away.length = 0; }
}
