// THEIR CARS, SHOT AT (dream/guns.js): through the windows, and the tyres out from under them.
//
//   WINDOWS   glass doesn't stop a bullet. It's starred, with a hole in it, and the third one brings that window out altogether; and it goes on to whoever's sat behind it, or straight out of the other side
//             and on. Enough of that and they're slumped in their seat, out of it, with stars round their head (cops_foot.js: shotAt, flop), and they roll out of the door once it's stopped. No driver: the horn
//             goes, and it runs on to a stop by itself, straight or off to one side, as it happens
//   TYRES     a good bit bigger to hit than they look, and more so further off, so it can be done from a moving car. BANG: bits of rubber, and it's down on that corner on what's left of it. Doing any speed, round it goes,
//             smoking and sparking, till it stops: mind out if you're behind. With one gone it limps after you on its rim; with two it's done for, and whoever's in it carries on on foot
//             The armoured van's take a good few hits, and it only slews about
//
//   tyre(A, o, d, max, wide)       guns_hits.js: is it one of their tyres that's being pointed at? Then A's that
//   shot(A, o, d, kind, power, see)  guns.js: one bullet (or pellet) that's come to one of their cars. True: it's all seen to here. False: it's bodywork
//   burst(c, i)                    a tyre gone (0, 1 the front ones, 2, 3 the back; -x first), for anybody who wants one
//   follow()                       the very last thing before it's drawn: down on whichever corner it is
//
// What's happened to each car is kept here, not on it, and goes when it's sent off or put away (its clock's gone back). While one's spinning, or nobody's driving it, its drive() is ours.
import * as THREE from 'three';
import { PC } from './cops_car.js';
import { noise } from './cops_sound.js';
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, rnd = (a = 1, b = 0) => b + Math.random() * (a - b), UP = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const _v = V(), _o = V(), _d = V(), _p = V(), _s = V(), _w = V(), _back = V(), _dir = V(), _one = new THREE.Vector3(1, 1, 1), _i = new THREE.Matrix4(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), AWAY = new THREE.Matrix4().makeTranslation(0, -60, 0);
const SAG = 0.075, RIM = 0.245, SLOW = 6.4, MOST = 16, GOES = 3, SIT = [0.82, 1.02, 1.24], WIDE2 = 0.31 * 0.31;      // (SIT: how high up in the car the middle, the chest and the head of somebody sat in it are)
const PANES = new WeakMap();      // (which window each three-cornered bit of a car's glass belongs to: by its list of corners)

export class Police {
  constructor(G) { this.G = G; this.d = G.d; this.S = new Map(); this.rub = null; this.n = 0; this.glass = null; this.each = (S, c) => this.tend(c, S); this.lie = (S, c) => this.sit(c, S); this.dt = 0; }
  get C() { return this.d.cops; }
  of(c) { let S = this.S.get(c); if (S && c.t < S.t - 1e-6) { this.mend(c, S); S = null; } if (!S) { S = { t: c.t, flat: [0, 0, 0, 0], left: [0, 0, 0, 0], sag: [0, 0, 0, 0], n: 0, skid: false, e: 1, w: 0, daze: 0, still: 0, gone: false, veer: 0, pull: 0, mine: false, flapT: 0, bitT: 0, hits: null, out: null, cut: null }; this.S.set(c, S); } return S; }
  // as good as new (it's been sent off, or put away)
  mend(c, S) { if (S.mine) delete c.drive; c.spun = false; c.body.position.y = 0; if (c.rims) for (const b of c.rims) b.scale.setScalar(1); if (c.shell) c.shell.position.y = 0; if (S.gone) for (const o of c.crew) if (o.seat && c.crew.length === 1) o.seat = 0; if (S.cut) for (const [m, q] of S.cut) { const E = this.bent(c, m); if (E) { E.was = q.was; E.geo.setIndex(q.was.index); } else m.geometry = q.was; if (q.g) this.scrap(q.g); } this.S.delete(c); }
  // (a car that's been knocked about wears a bent copy of its own, crash_fx.js: that's what to cut then, not what it's a copy of)
  bent(c, m) { const D = this.d.o.driving, B = D && D.crash && D.crash.dents, R = B && B.of.get(c); return R && R.list.find(s => s.mesh === m && s.geo === m.geometry) || null; }
  scrap(g) { for (const k in g.attributes) g.deleteAttribute(k); g.dispose(); }      // (only its own list of corners: the rest of it's everybody's)
  take(c, S) { if (S.mine) return; S.mine = true; c.drive = (dt, g) => this.drive(c, S, dt, g); }
  // (what'll be wanted, made as you drive off, so nothing is with the first shot)
  start() { this.stop(); const K = this.C && this.C.kit; if (!K || !K.wheel) return; if (!this.rub) this.rags(); this.panes(K.shutGlass); this.panes(K.open[1][0]); for (const q of K.doors) if (q[1]) this.panes(q[1][0]); }
  stop() { for (const [c, S] of [...this.S]) this.mend(c, S); this.S.clear(); if (this.rub) { this.rub.count = 0; this.rub.visible = false; } }
  dispose() { this.stop(); if (this.rub) { this.rub.removeFromParent(); this.scrap(this.rub.geometry); this.rub.dispose(); this.rub = null; } this.glass = null; }

  // ---------------------------------------------------------------- the tyres
  tyre(A, o, d, max, wide) {
    const C = this.C; if (!C || !C.running || !C.cars) return; const who = A.who; if (who && !who.isCar) return;      // (it's one of them it's going to: never a tyre that's beside them)
    let best = Infinity, car = null, at = 0, side = 0;
    for (const c of C.cars) { if (!c.on || c.mode === 'dead') continue; _v.subVectors(c.pos, o); const al = _v.dot(d); if (al < -3 || al > max + 3 || _v.lengthSq() - al * al > 14) continue; const S = this.S.get(c), W = c.C || PC; c.group.updateMatrixWorld(); _i.copy(c.group.matrixWorld).invert(); _o.copy(o).applyMatrix4(_i); _d.copy(d).transformDirection(_i);
      for (let i = 0; i < 4; i++) { if (S && S.flat[i] && S.t <= c.t) continue; const s = i & 1 ? 1 : -1, z = i < 2 ? W.front : W.rear; if (_d.x * s > 0.45) continue;      // (the far side of it)
        const cx = s * W.track - _o.x, cy = W.r - _o.y, cz = z - _o.z, t = cx * _d.x + cy * _d.y + cz * _d.z; if (t < 0.3 || t > best || t > max) continue; const ex = _d.x * t - cx, ey = _d.y * t - cy, ez = _d.z * t - cz, pad = Math.min(0.36, 0.10 + t * (0.005 + wide * 0.16)), R = W.r + pad, h = ey > 0 ? W.r + pad * 0.25 : R; if ((ex * ex + ez * ez) / (R * R) + ey * ey / (h * h) > 1) continue;
        // (is there anything in front of it? The road just this side of it doesn't count: they're low down. Nor does the wing it's under, or the bumper it's seen beneath)
        if (!A.helped && A.d < t - 0.4) { if (who === c) { _p.copy(A.point).applyMatrix4(_i); if (_p.y > 0.42 && Math.hypot(_p.x - s * W.track, _p.y - W.r, _p.z - z) > R + 0.22) continue; } else if (who || A.what !== 'ground' || A.d < t - 5) continue; }
        best = t; car = c; at = i; side = s; } }
    if (!car) return; const W = car.C || PC; A.who = car; A.what = 'who'; A.tyre = at; A.wheel = true; A.glass = false; A.on = null; A.helped = false; A.dir.copy(d); A.d = Math.max(0.3, best - 0.2); car.group.localToWorld(A.point.set(side * (W.track + 0.10), W.r, at < 2 ? W.front : W.rear)); A.normal.copy(d).negate(); }
  hub(c, i, out, y = null) { const W = c.C || PC; return c.group.localToWorld(out.set((i & 1 ? 1 : -1) * W.track, y ?? W.r, i < 2 ? W.front : W.rear)); }
  prick(c, i, much, some) { const S = this.of(c), fx = this.G.fx; if (S.flat[i]) return; this.G.got(); S.left[i] += much; this.hub(c, i, _p); fx.bits(_p, UP, 3, 0.07, 0.07, 0.08); if (S.left[i] < (c.big ? 5 : 1)) { fx.puff(_p, 0.22, 0.3, 0.3, 0.3, 1); if (some) this.G.sfx.play('thud', _p, 0.7, 0.8, 0.1); return; } this.burst(c, i); }
  burst(c, i) { const S = this.of(c), G = this.G, fx = G.fx, d = this.d; if (S.flat[i] || !c.on || c.mode === 'dead') return false; S.flat[i] = 1; S.n++; S.pull = i & 1 ? 1 : -1; this.take(c, S); c.group.updateMatrixWorld(); this.hub(c, i, _p);
    G.sfx.play('burst', _p, 1.25, 1, 0.5); fx.puff(_p, 0.42, 0.62, 0.62, 0.62, 3); fx.sparks(_p, UP, 6); for (let k = 0; k < 11; k++) { const q = fx.one(7, _p, rnd(0.10, 0.03), rnd(1.1, 0.6)); q.v.set(rnd(3, -3), rnd(5, 1.6), rnd(3, -3)); q.v.x += Math.sin(c.ry) * c.v * 0.5; q.v.z += Math.cos(c.ry) * c.v * 0.5; q.fall = 11; q.spin = rnd(14, -14); fx.col(q, 0.10, 0.10, 0.11, 1); }
    c.hop = Math.max(c.hop, 0.5); c.up = Math.max(c.up, 0.002); G.say('tyre', "Tyre's gone!", 1e9); if (d.spotted) d.spotted(); if (d.on && d.story && d.story.add) d.story.add('Tyres', 50);
    // round it goes: all it was doing, it's now doing sideways
    const v = c.v; if (Math.abs(v) > 4 || S.skid) { const s = Math.sin(c.ry), k = Math.cos(c.ry); if (!S.skid) { c.px += s * v; c.pz += k * v; c.v = 0; S.e = 1; S.skid = true; c.spun = true; noise('screech', c.pos, 1); } const f = Math.hypot(c.px, c.pz); S.w = S.pull * Math.min(4.6, 1.7 + f * 0.19) * (c.big ? 0.36 : 1); c.pw += S.w; S.slow = Math.abs(c.pw) / Math.max(0.5, f / SLOW); } else S.daze = Math.max(S.daze, 1);
    return true; }

  // ---------------------------------------------------------------- one that's hurt: how it goes on
  drive(c, S, dt, g) {
    const own = Object.getPrototypeOf(c); if (S.skid) { this.round(c, S, dt); return; } if (c.mode !== 'drive' || !(dt > 0)) { own.drive.call(c, dt, null); return; }
    // (done for: it's not going anywhere. Up a shade, so nobody thinks it's one to get in: steal_police.js)
    if (S.n > 1) { this.roll(c, dt, 5, 0); if (Math.abs(c.v) < 0.5) c.up = Math.max(c.up, 0.021); return; }
    if (S.gone) { this.roll(c, dt, 3, S.veer); return; }
    if (S.daze > 0) { S.daze -= dt; own.drive.call(c, dt, null); return; }
    if (S.n && g) g.v = Math.min(g.v, c.big ? 9 : 7.5); own.drive.call(c, dt, g); if (S.n) { c.v = clamp(c.v, -3, 9); if (Math.abs(c.v) > 2) c.ry += S.pull * 0.05 * dt; } }
  // running on by itself: slowing by so much, coming round at so much
  roll(c, dt, less, turn) { c.t += dt; c.coolT -= dt; c.rev = 0; const v = Math.abs(c.v), W = c.C || PC, st = -Math.atan((W.front - W.rear) * turn / Math.max(3, v)); c.st += clamp(st - c.st, -1.2 * dt, 1.2 * dt); c.want = Math.sign(c.v) * Math.max(0, v - less * dt); c.move(dt); }
  // round and round. (cops_car.js's move() slides it, and slows it more the faster it's going: so it's given back what that takes, and slowed evenly instead. Whatever it's been knocked by since counts)
  round(c, S, dt) { if (!(dt > 0)) return; c.t += dt; c.coolT -= dt; const f = Math.hypot(c.px, c.pz) / S.e, v = Math.max(0, f - SLOW * dt), k = f > 1e-3 ? v / f / S.e : 0; c.px *= k; c.pz *= k; const w = c.pw / S.e; c.pw = Math.sign(w) * Math.max(0, Math.abs(w) - S.slow * dt); S.e = Math.exp(-(c.up > 0.05 ? 0.3 : 3.1) * dt);
    const s = Math.sin(c.ry), q = Math.cos(c.ry), on = c.px * s + c.pz * q, over = c.px * q - c.pz * s; c.spin += on * dt / (c.C || PC).r; c.st += (clamp(-S.pull * 0.55, -0.6, 0.6) - c.st) * Math.min(1, dt * 5); c.v = c.want = 0.5; c.move(dt);      // (0.5: only so they don't think it's stopped, and get out of it)
    c.roll += (clamp(over * 0.011, -0.10, 0.10) - c.roll) * Math.min(1, dt * 9); const fx = this.G.fx; if ((S.bitT -= dt) <= 0 && v > 2) { S.bitT = 0.045; const i = Math.floor(Math.random() * 4); this.hub(c, i, _p, 0.12); const m = fx.smoke(_p, 0.62, 0.80, 1.3); m.v.x += c.px * 0.25; m.v.z += c.pz * 0.25; this.scrape(c, S, v); }
    if (v < 0.7) { S.skid = c.spun = false; S.e = 1; c.px = c.pz = c.pw = 0; c.v = c.want = 0; S.daze = 1.3; } }
  // sparks off whichever rims are down on the road
  scrape(c, S, v) { for (let i = 0; i < 4; i++) if (S.flat[i]) { this.hub(c, i, _p, 0.05); const l = Math.hypot(c.px, c.pz); if (l > 1) _back.set(-c.px / l, 0.35, -c.pz / l); else _back.set(-Math.sin(c.ry), 0.35, -Math.cos(c.ry)); this.G.fx.sparks(_p, _back, v > 7 ? 4 : 2); } }

  // ---------------------------------------------------------------- the windows
  shot(A, o, d, kind, power, see) {
    d = _dir.copy(d); const c = A.who, G = this.G, pel = kind === 'pellet', some = !pel || Math.random() < 0.6, T = G.hits.true; if (A.tyre >= 0) { this.prick(c, A.tyre, pel ? 0.4 : c.big ? Math.max(0.6, power * 1.6) : 1, some); return true; }
    if (c.big || c.mode === 'dead') return false;
    // (nothing at all there, or something inside it: its window's out, or its door's open. Whoever's sat there comes first, whatever there is in front of them: a steering wheel's no shield)
    if (!A.on || !A.glass) { if (!T.sorted(c)) return false; const inn = A.on && this.inside(c, A.point), post = A.on && !inn && _v.y > 1.04 && _v.y < 1.52, q = !A.on || inn || post ? this.sat(c, o, d, A.d - 0.8, A.d + (post ? 1.7 : 2.6)) : this.sat(c, o, d, 0, A.d - 0.15);      // (post: a door mirror or a strip between two windows. Not worth missing them for. And the far door, in at a window that's out: if they're this side of it, it's them)
      if (q) this.reach(c, q, o, d, power, some); else if (inn) this.lodged(A.point, some); return !!(q || inn); }
    let at = A.d, on = A.on, tri = A.tri; _p.copy(A.point); _w.copy(A.normal); const W = T.W;
    for (let k = 0; k < 5; k++) {
      this.star(c, on, tri, _p, _w, pel, some); _o.copy(o).addScaledVector(d, at + 0.03); W.d = 3.2; W.on = null; const more = T.car(c, _o, d, W), next = more ? W.d : 3.2, glass = more && W.glass; on = W.on; tri = W.tri; _w.copy(W.normal); W.on = null;
      const q = this.sat(c, o, d, at, glass ? at + 0.03 + next : at + 2.6); if (q) { this.reach(c, q, o, d, power, some); return true; }
      at += 0.03 + next; if (!more) break; _p.copy(o).addScaledVector(d, at); if (!glass) { this.lodged(_p, some); return true; } }
    // (right through it and out: whatever's beyond it's what's hit. It's not there itself, for that)
    if (this.deep) return true; const was = c.on; this.deep = true; c.on = false; try { G.land(_o.clone(), d.clone(), _p.clone(), kind, power, 0, see); } finally { c.on = was; this.deep = false; } return true; }
  // on its way to one of them that's stood beyond it, or half out of it: every window of theirs it goes through is starred as well
  through(o, d, l, pel, some) { const T = this.G.hits.true, W = T.W; for (const c of this.C.cars) { if (!c.on || c.big || c.mode === 'dead' || !T.by(c.x, (c.y || 0) + 0.8, c.z, 3.2, o, d, l) || !T.sorted(c)) continue; for (let k = 0, at = 0; k < 5 && at < l; k++) { W.d = l - at; W.on = null; if (!T.car(c, _o.copy(o).addScaledVector(d, at), d, W)) break; at += W.d; if (W.glass) this.star(c, W.on, W.tri, _p.copy(o).addScaledVector(d, at), _w.copy(W.normal), pel, some); at += 0.03; } W.on = null; } }
  // the ray gun, pointed at somebody sat in it: them as well as what they're sat in
  zap(A, o) { const c = A.who; if (c.big || c.mode === 'dead' || (A.on && !A.glass && !this.inside(c, A.point))) return; const d = _dir.copy(A.dir), q = this.sat(c, o, d, A.d - 0.8, A.d + 2.6); if (q) this.reach(c, q, o, d, 1, true); }
  lodged(p, some) { if (!some) return; this.G.fx.puff(p, 0.14, 0.35, 0.34, 0.33, 1); this.G.sfx.play('thud', p, 0.45, 1, 0.1); }      // (its seats, its dashboard)
  inside(c, p) { _v.copy(p); c.body.worldToLocal(_v); return Math.abs(_v.x) < 0.68 && _v.y > 0.5 && _v.y < 1.5 && _v.z > -1.85 && _v.z < 0.72; }
  // a window: starred where it went through, and the third time it's out
  star(c, m, tri, p, n, pel, some) { const G = this.G, T = G.hits.true, S = this.of(c), L = this.panes(m.geometry), id = L && tri >= 0 ? L[tri / 3 | 0] : -1; G.fx.bits(p, n, 3, 0.75, 0.85, 0.86); if (T.hole(G.fx, p, n, m, pel ? 0.19 : 0.30, 10, WHITE)) T.H[T.H.length - 1].pane = id; if (some) G.sfx.play('ping', p, 0.5, 1.25, 0.1); if (id < 0) return; S.hits = S.hits || {}; if ((S.hits[id] = (S.hits[id] || 0) + (pel ? 0.4 : 1)) >= GOES) this.smash(c, id, p, n); }
  smash(c, id, p, n) { const G = this.G, fx = G.fx, S = this.of(c); if (S.out && S.out.has(id)) return; (S.out = S.out || new Set()).add(id); S.cut = S.cut || new Map(); const H = G.hits.true.H;
    for (const m of this.sheets(c)) { const g = m.geometry, L = this.panes(g); if (!L || !L.includes(id)) continue; const I = g.index.array, keep = [], kp = []; for (let i = 0; i < L.length; i++) if (L[i] !== id) { keep.push(I[i * 3], I[i * 3 + 1], I[i * 3 + 2]); kp.push(L[i]); } if (!kp.length) { keep.push(0, 0, 0); kp.push(255); } const ix = new THREE.BufferAttribute(new I.constructor(keep), 1), E = this.bent(c, m); PANES.set(ix, Uint8Array.from(kp)); let q = S.cut.get(m); if (!q) S.cut.set(m, q = { g: null, was: m === c.shutG ? this.C.kit.shutGlass : g }); if (E) { E.geo.setIndex(ix); continue; }
      const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(ix); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; o.userData.keep = true; m.geometry = o; if (q.g) this.scrap(q.g); q.g = o; if (m === c.shutG) continue;      // (no holes on that one: they're kept on the three)
      for (const h of H) if (h.on === m) { if (h.pane === id) h.t = 0; else { h.geo = o; h.v = o.attributes.position.version; } } G.hits.true.tree(o, 0, Infinity, true); }
    const P = this.glass[id]; for (let k = 0; k < 22; k++) { c.body.localToWorld(_v.set(P.x + rnd(P.w, -P.w), P.y + rnd(P.h, -P.h), P.z + rnd(P.l, -P.l))); const q = fx.one(7, _v, rnd(0.030, 0.012), rnd(0.8, 0.45)); q.v.copy(n).multiplyScalar(rnd(1.6, 0.2)); q.v.x += rnd(0.7, -0.7) + Math.sin(c.ry) * c.v; q.v.z += rnd(0.7, -0.7) + Math.cos(c.ry) * c.v; q.v.y += rnd(1.2, -0.2); q.fall = 9; fx.col(q, 0.80, 0.90, 0.91, 0.9); } G.sfx.play('smash', p, 0.9, 1, 0.25); }
  // its glass, however its doors are: in one piece when they're shut, in three when they're not (and it's those three the holes are kept on). Known by being see-through: the picture's own settings may have changed what it's made of
  sheets(c) { const L = c.shutG ? [c.shutG] : []; if (c.apart.traverse) c.apart.traverse((o) => { if (o.isMesh && o.material.transparent && o.geometry.index) L.push(o); }); return L; }
  // which window's which: bits that share a corner are the same one, and the same one in another of its shapes is whichever's in the same place
  panes(g) { if (!g.index) return null; const have = PANES.get(g.index); if (have) return have; const I = g.index.array, p = g.attributes.position, n = I.length / 3, N = p.count, up = new Int32Array(N), find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, at = new Map(); for (let i = 0; i < N; i++) { const k = `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`, q = at.get(k); if (q === undefined) at.set(k, i); up[i] = q === undefined ? i : q; } for (let i = 0; i < n; i++) { const a = find(I[i * 3]); up[find(I[i * 3 + 1])] = a; up[find(I[i * 3 + 2])] = a; }
    const all = new Map(), out = new Uint8Array(n); for (let i = 0; i < n; i++) { const r = find(I[i * 3]); let b = all.get(r); if (!b) all.set(r, b = { b: new THREE.Box3(), L: [] }); b.L.push(i); for (let e = 0; e < 3; e++) b.b.expandByPoint(_v.fromBufferAttribute(p, I[i * 3 + e])); } this.glass = this.glass || [];
    for (const { b, L } of all.values()) { b.getCenter(_v); b.getSize(_s); let id = this.glass.findIndex(q => Math.hypot(q.x - _v.x, q.y - _v.y, q.z - _v.z) < 0.14 && Math.abs(q.w * 2 - _s.x) + Math.abs(q.h * 2 - _s.y) + Math.abs(q.l * 2 - _s.z) < 0.3); if (id < 0) { id = Math.min(254, this.glass.length); this.glass.push({ x: _v.x, y: _v.y, z: _v.z, w: _s.x / 2, h: _s.y / 2, l: _s.z / 2, n: L.length }); } for (const i of L) out[i] = id; } PANES.set(g.index, out); return out; }

  // ---------------------------------------------------------------- whoever's sat in it
  // the one of them nearest that line, between here and there. (Close to, where every bit of them's drawn, any of it: a hand on the wheel or a knee as much as the middle of them)
  sat(c, o, d, t0, t1) { let who = null, bt = t1, up = 0, near = WIDE2; const C = this.C; c.group.updateMatrixWorld(); for (const q of C.cops) { if (!q.on || q.car !== c || q.mode !== 'car' || q.limp) continue; const s = PC.seats[q.seat]; let least = WIDE2, h = 0, t = 0; for (let j = 0; j < 3; j++) { c.group.localToWorld(_v.set(s[0], SIT[j], s[1] - 0.05)).sub(o); const a = _v.dot(d), off = _v.lengthSq() - a * a; if (a > t0 - 0.15 && a < t1 + 0.1 && off < least) { least = off; h = j; t = a; } } if (q.shown) for (const p of q.c.rag.list) { const L = C.limb(p, o, d), r = L.r + 0.05; if (L.m > t0 - 0.15 && L.m < t1 + 0.1 && L.e < r * r) { const e = L.e * 0.2; if (e < least) { least = e; t = L.m; h = p.name === 'head' ? 2 : /Leg|foot|pelvis/i.test(p.name) ? 0 : 1; } } }
     if (t > 0 && least < near) { near = least; bt = t; who = q; up = h; } } this.up = up; this.far = bt; return who; }
  reach(c, q, o, d, power, some) { const G = this.G, fx = G.fx; _v.copy(o).addScaledVector(d, this.far - 0.12); fx.puff(_v, 0.15, 0.95, 0.93, 0.88, 1); if (some) G.sfx.play('thud', _v, 0.8, 1.2, 0); G.got(); const S = this.of(c); if (!q.shotAt({ x: d.x, y: d.y, z: d.z }, power * (this.up === 2 ? 1.9 : 1))) { if (!q.seat && c.v > 5) c.pw += rnd(0.5, -0.5); return; }
    fx.stars(_v, 6, 0.08); if (q.seat && c.crew.some(p => p.mode === 'car')) return; S.gone = true; S.veer = (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.65 ? rnd(0.62, 0.24) : 0.05); this.take(c, S); if (Math.abs(c.v) > 2) G.sfx.play('horn', c.pos, 0.6, 1, 0.3); }

  // ---------------------------------------------------------------- each picture
  update(dt) { this.dt = dt; if (this.S.size && dt > 0) this.S.forEach(this.each); }
  tend(c, S) { if (!c.on || c.t < S.t - 1e-6) { this.mend(c, S); return; } S.t = c.t; const dt = this.dt, C = this.C; for (let i = 0; i < 4; i++) if (S.flat[i] && S.sag[i] < 1) S.sag[i] = Math.min(1, S.sag[i] + dt * 7);
    const v = Math.abs(c.v); S.still = !S.skid && v + Math.hypot(c.px, c.pz) < 0.4 ? S.still + dt : 0; if (S.n && !S.skid && c.mode !== 'dead' && v > 1.2) { if ((S.flapT -= dt * v) <= 0) { S.flapT = 2.2; this.hub(c, S.flat[0] ? 0 : S.flat[1] ? 1 : S.flat[2] ? 2 : 3, _p, 0.1); this.G.sfx.play('flap', _p, 0.8, 1, 0.05); } if ((S.bitT -= dt) <= 0) { S.bitT = v > 5 ? 0.09 : 0.2; if (c.isNear || c.big) this.scrape(c, S, v); } }
    // out of it: they roll out once it's stopped (or they're thrown clear with everybody else, if it's going up). The rest of them get out, and if it's done for it's no good going back to
    for (const o of C.cops) { if (!o.on || o.car !== c) continue; if (o.limp && o.mode === 'car') { if (c.mode !== 'drive') { if (!c.crew.includes(o)) c.crew.push(o); } else if (S.still > 0.9 && o.limp >= 1) o.tumble(); } else if (S.still > 0.6 && (S.gone || S.n > 1)) { if (o.mode === 'car') o.getOut(); else if (o.mode === 'foot' && S.n > 1) { const i = c.crew.indexOf(o); if (i >= 0) c.crew.splice(i, 1); o.car = null; if (o.job === 'back') o.job = 'chase'; } } }
    if (S.gone && S.still > 0.7) S.gone = false; }      // (it's stopped: whoever gets back in it can drive it)

  // a tyre with nothing in it: what's left of the rubber, all anyhow round the rim
  rags() { const K = this.C.kit, g = K.wheel, o = new THREE.BufferGeometry(); for (const k in g.attributes) if (k !== 'position') o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.userData.keep = true; const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(y, z); if (r > RIM) { const t = Math.atan2(z, y), w = 0.5 + 0.26 * Math.sin(t * 3 + 1) + 0.16 * Math.sin(t * 7 + 2) + 0.08 * Math.sin(t * 17), k = (r - RIM) / (PC.r - RIM), q = RIM + (r - RIM) * (0.10 + 0.55 * w); y *= q / r; z *= q / r; x *= 1 + k * (0.15 + 0.35 * w); x += k * 0.02 * Math.sin(t * 5); } a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; } o.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const m = this.rub = new THREE.InstancedMesh(o, K.mat, MOST); m.name = 'dream flat tyres'; m.userData.live = true; m.frustumCulled = false; m.raycast = () => {}; m.count = 0; m.visible = false; this.d.g.scene.add(m); return m; }
  follow() { if (!this.S.size && !this.n) return; const was = this.n; this.n = 0; if (this.S.size) this.S.forEach(this.lie); if (!this.rub || (!this.n && !was)) return; this.rub.count = this.n; this.rub.visible = this.n > 0; if (this.n) this.rub.instanceMatrix.needsUpdate = true; }
  sit(c, S) { if (!S.n || !c.on) return; const a = S.sag, W = c.C || PC, h = c.big ? 0.10 : SAG, f = (a[0] + a[1]) / 2 * h, r = (a[2] + a[3]) / 2 * h, l = (a[0] + a[2]) / 2 * h, e = (a[1] + a[3]) / 2 * h, B = c.body; B.position.y = -(f + r) / 2; B.rotation.set(-c.dive + (f - r) / (W.front - W.rear), 0, -c.roll + (l - e) / (2 * W.track));
    if (c.big) { if (c.shell) { c.shell.rotation.copy(B.rotation); c.shell.position.y = B.position.y; } for (let i = 0; i < 4; i++) if (S.flat[i] && c.rims) { const b = c.rims[i], k = 1 - a[i] * h / W.r; b.scale.set(1.1, k, k); b.position.y = W.r * k; } return; }
    c.group.updateMatrixWorld(true); if (!c.isNear || c.mode === 'dead') return; const R = this.rub || this.rags();
    for (let i = 0; i < 4; i++) if (S.flat[i] && this.n < MOST) { const s = i & 1 ? 1 : -1, z = i < 2 ? W.front : W.rear; c.wheels.setMatrixAt(i, AWAY); _q.setFromEuler(_e.set(0, (s > 0 ? Math.PI : 0) + (i < 2 ? -c.st : 0), 0, 'YXZ')).multiply(_q2.setFromAxisAngle(X, s > 0 ? -c.spin : c.spin)); _m.compose(_v.set(s * W.track, W.r - a[i] * h, z), _q, _one).premultiply(c.group.matrixWorld); R.setMatrixAt(this.n++, _m); } c.wheels.instanceMatrix.needsUpdate = true; }
}
const WHITE = [1, 1, 1, 1];
