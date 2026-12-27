// THE NEIGHBOURS WHO ARE OUT AND ABOUT AT SANDY BAY: on their decks with a cuppa, up to their elbows in fairy lights, telling a barbecue what they think of it, having a word over the fence; and going
// round the roads with a dog, arm in arm, in a Santa jumper, or on a scooter covered in tinsel; and the carol singers. (Who, where and what they say: out_people.js. How so many can be drawn: crowd.js.)
//   O = new Out(N)       N: the neighbours (npc.js), who own it.   O.update(dt, head)   O.bang(at)   O.hurt(c)   O.dispose()
// They wave and shout as you come by, on foot or in a car; they get out of the way of cars; whoever you go right up to, or hit, or pick up, is a full neighbour by the time you're there.
// It's all made a bit to a picture once you've been out of doors a few seconds. Only who's near enough to see is worked out, and only who's in front of you is drawn.
import * as THREE from 'three';
import { step as pace, onLeave } from '../../pace.js';
import { early } from '../../early.js';
import { sfx } from '../../audio.js';
import { Crowd } from '../crowd.js';
import { THINGS } from '../crowd_things.js';
import { hushCarols, heroTune } from '../carols.js';
import { add } from './out_hold.js';
import { OUT, ROUND, place } from './out_people.js';
import { Things } from './out_things.js';
import { Dog } from './dogs.js';
import { Choir, Buzz } from './out_sound.js';
add(THINGS);
const { sin, cos, atan2, hypot, min, max, abs, PI } = Math, V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)], clamp = THREE.MathUtils.clamp, wrap = (a) => atan2(sin(a), cos(a)), BONE_R = 12;
const SONGS = ['Silent Night', 'Deck the Halls', 'We Wish You a Merry Christmas'];
const OFF = /^(ernie|flo|margot)$/;      // (not out for now: there are couples and scooters enough from round/round.js)
let LIVE = null; onLeave(() => { if (LIVE) LIVE.dispose(); });

export class Out {
  constructor(N) { this.N = N; this.g = N.g; this.C = null; this.t = 0; this.due = 5; this.state = 'off'; this.sorry = 0; this.gone = false; this.shout = 0; LIVE = this; }
  get far() { return this.C && this.C.lite ? 62 : 105; }
  has(id) { return !!(this.C && this.C.by.has(id)); }

  // ---------------------------------------------------------------- made, and let go of
  async open() {
    this.state = 'coming'; const run = this.run_ = {}, want = () => this.run_ === run && !this.gone, g = this.g, park = g.room.park;
    try {
      const C = this.C = new Crowd(g, { packs: ['core', 'park'], name: 'park', floor: (x, z) => park.height(x, z), max: 48, far: 60, hold: 20 }), lite = C.lite, things = [];
      for (const P of OUT) { if (P.pc && lite) continue; const [x, z, yaw] = place(P.at), y = P.at.y, p = C.add({ who: P, x, z, y, yaw, sit: P.sit || 0, move: P.move, group: P.with || '' }); p.fidget = rnd(4, 14); p.called = -99; p.yaw0 = yaw; for (const [k, a, b, ry, up] of P.things || []) { const [tx, tz, r] = place({ ...P.at, a, b, yaw: 0 }); if (k === 'rocker') p.rocker = things.filter(q => q[0] === 'rocker').length; things.push([k, tx, up || 0, tz, r + ry]); } }
      this.rounds = ROUND.filter(P => !OFF.test(P.id.slice(2))).map(P => { const w = P.side ? null : new Round(this, P), [x, z] = w ? w.where() : [0, 0], p = C.add({ who: P, x, z, yaw: 0, sit: P.sit || 0, move: P.move, at: undefined }); p.fidget = rnd(6, 16); p.called = -99; if (w) { w.p = p; p.w = w; } return w; }).filter(Boolean); for (const w of this.rounds) if (w.P.pair) { w.mate = C.by.get(w.P.pair); w.mate.w = w; }
      await pace(); if (!want()) return; this.T = new Things(g.scene, things, true); if (!await this.T.build(things, pace, want)) return; for (const w of this.rounds) if (w.P.dog !== undefined) { const d = await Dog.soon(g.scene, w.P.dog, pace, want); if (!d) return; w.dog = d; d.mesh.visible = false; await pace(); if (!want()) return; } this.lead();
      if (!await C.ready(pace, want)) return; for (const o of [this.T.root, ...this.rounds.filter(w => w.dog).map(w => w.dog.mesh), this.string]) { await early(o, [], want); await pace(); if (!want()) return; }
      this.solid(park, this.T.boxes); this.choir = new Choir(); this.buzz = new Buzz(); this.G = {}; for (const p of C.all) if (p.group && p.group !== 'choir') (this.G[p.group] || (this.G[p.group] = { who: [], t: rnd(1, 4), say: null })).who.push(p); this.singers = C.group('choir'); this.song = { t: 2, i: Math.floor(Math.random() * 3) }; this.pilot = C.all.find(p => p.P.flies); this.fly = { t: 0, x: 0, y: 3, z: 0, vx: 0, vz: 0, yaw: 0, dive: rnd(9, 16), d: 0 };
      // (and so the cars going round can see who's in the road: traffic.js)
      g.people = this.people = { all: C.all.filter(p => !p.sit && p.y < 0.3 && (p.w || p.group === 'road' || p.group === 'choir')).map(p => ({ get x() { return p.hidden || p.c ? NaN : p.x; }, get z() { return p.z; } })) };
      C.show(true); this.T.show(true); this.state = 'on';
    } catch (e) { this.sorry++; console.warn('the porches', e); if (this.run_ === run) this.close(); }
  }
  close() { this.run_ = null; this.state = 'off'; this.due = 3; const C = this.C, park = this.g.room && this.g.room.park; this.C = null; if (park) this.solid(park, null); if (this.g.people === this.people) this.g.people = null; if (this.choir) this.choir.stop(); if (this.buzz) this.buzz.stop(); this.choir = this.buzz = null; for (const w of this.rounds || []) if (w.dog) w.dog.dispose(); this.rounds = null; if (this.T) this.T.dispose(); this.T = null; if (this.string) { this.string.removeFromParent(); this.string.geometry.dispose(); this.string.material.dispose(); this.string = null; } if (C) C.dispose(); }
  // (you can't walk through a barbecue: park_near.js has the boxes that stop you, a patch of the park at a time)
  solid(park, L) { const Q = park.stops; if (!Q || !Q.gather) return; delete Q.gather; if (L) { const was = Q.gather; Q.gather = function (x, z) { const o = was.call(this, x, z); for (const b of L) if (hypot(b.x - x, b.z - z) < 8.5) o.push(b); return o; }; } if (Q.forget) Q.forget(); }
  dispose() { if (this.gone) return; this.gone = true; this.close(); if (LIVE === this) LIVE = null; }

  // ---------------------------------------------------------------- every picture
  update(dt, h) {
    this.t += dt; const N = this.N, g = this.g, room = g.room; if (this.state === 'off') { if ((this.due -= dt) < 0) { this.due = 0.7; if (this.sorry < 2 && !N.busy && N.o.mode() === 'roam' && room.park && !(room.indoors && room.indoors(h.x, h.z))) this.open(); } return; } if (this.state !== 'on') return; if (N.o.mode() !== 'roam') { this.close(); return; }
    // (indoors: only the ones just outside, for looking out of the window at)
    const C = this.C, inn = !!(room.indoors && room.indoors(h.x, h.z)) || !!(room.park.club && room.park.club.near && room.park.club.inside(h.x, h.z)); this.reach = C.o.far = inn ? min(38, this.far) : this.far; if (!C.on) C.show(true); const T = this.T; T.show(true);
    for (const w of this.rounds) w.step(dt, h); C.update(dt, h); this.rocking(); T.update(dt, this.t, h, min(this.reach, 80)); this.flying(dt, h); this.dogs(dt, h); if ((this.due -= dt) < 0) { const s = 0.2 - this.due; this.due = 0.2; this.run(s, h); } }
  // the chairs, each with whoever's in it
  rocking() { const T = this.T; for (const p of this.C.all) { if (p.rocker === undefined || p.off > 45) continue; const M = p.k > 0.5 && p.B.M ? p.B : p.A, on = M.M && M.M.name === 'rock' && !p.c, a = on ? 0.085 * sin(M.t / M.M.s * PI * 2) * (p.k > 0 && p.B.M ? abs(p.k * 2 - 1) : 1) : 0; p.rk = (p.rk || 0) + (a - (p.rk || 0)) * 0.25; T.rock(p.rocker, p.rk); } }
  dogs(dt, h) { let n = 0; for (const w of this.rounds) { const p = w.p, D = w.dog; if (w.P.scooter) { const near = p.off < this.reach; this.T.scoot.visible = near; if (near) this.T.scooter(w.x, w.y, w.z, w.yaw, 0); continue; } if (!D) continue; const near = p.off < min(48, this.reach); D.mesh.visible = near; if (!near) { D.first = true; continue; } const y = p.c ? p.c.rag.yaw : p.yaw, x = p.c ? p.c.pos.x : p.x, z = p.c ? p.c.pos.z : p.z, go = w.v > 0.1, ah = go ? 1.15 : 0.85, si = -0.42, d = hypot(D.pos.x - h.x, D.pos.z - h.z); D.step(dt, { x: x + sin(y) * ah + cos(y) * si, z: z + cos(y) * ah - sin(y) * si, y: w.y, yaw: y + (go ? 0 : 0.5) }, { v: w.v, sit: !go, near: d, head: h }); if (d < 3.2 && (w.woof = (w.woof || 0) - dt) < 0) { w.woof = rnd(9, 20); sfx('bark', D.pos, w.P.dog ? 0.4 : 0.3); } this.leash(n++, w); } this.string.geometry.setDrawRange(0, n * 9 * 18); this.string.visible = n > 0; if (n) this.string.geometry.attributes.position.needsUpdate = true; }
  // the leads: a strap from their hand to the collar, hanging
  lead() { const n = 2, k = 10, g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * k * 3 * 3), 3).setUsage(THREE.DynamicDrawUsage)); for (let q = 0; q < n; q++) for (let i = 0; i < k - 1; i++) for (let j = 0; j < 3; j++) { const a = (q * k + i) * 3 + j, b = (q * k + i) * 3 + (j + 1) % 3; I.push(a, a + 3, b, b, a + 3, b + 3); } g.setIndex(I); const m = this.string = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x3a1f24, side: THREE.DoubleSide })); m.name = 'leads'; m.frustumCulled = false; m.raycast = () => {}; m.userData.live = m.userData.details = true; m.matrixAutoUpdate = false; m.visible = false; this.g.scene.add(m); }
  leash(q, w) { const p = w.p, A = this.string.geometry.attributes.position.array, k = 10; if (p.c) { const r = p.c.rag, b = r.bones[r.handBone.lArmR]; _a.copy(b.position); } else if (p.T && p.T.keep) this.C.bone(p, 12, _a, _q); else _a.set(p.x, p.y + 0.8, p.z); w.dog.collar(_b); const L = _a.distanceTo(_b), sag = max(0, 1.75 - L) * 0.42; for (let i = 0; i < k; i++) { const u = i / (k - 1), o = (q * k + i) * 9, y = _a.y + (_b.y - _a.y) * u - sag * 4 * u * (1 - u), x = _a.x + (_b.x - _a.x) * u, z = _a.z + (_b.z - _a.z) * u, r = 0.007; A[o] = x; A[o + 1] = max(w.y + 0.012, y + r); A[o + 2] = z; A[o + 3] = x + r; A[o + 4] = max(w.y + 0.004, y - r); A[o + 5] = z + r; A[o + 6] = x - r; A[o + 7] = max(w.y + 0.004, y - r); A[o + 8] = z - r; } }

  // the drone: round and about over the garden, and every so often it comes back for them
  flying(dt, h) {
    const p = this.pilot, F = this.fly; if (!p) return; const near = p.off < min(60, this.reach); this.T.fly.visible = near; if (!near) { if (this.buzz) this.buzz.at(0, 0, 0, 0); return; } F.t += dt; const t = F.t, s = sin(p.yaw0), c = cos(p.yaw0), at = (a, b) => [p.home.x + a * c + b * s, p.home.z - a * s + b * c]; let tx, tz, ty;
    if ((F.dive -= dt) < 0) { F.d += dt / 2.6; const u = F.d, a = -5 + 10 * u, [x, z] = at(a, 0.2 + 1.4 * cos(u * PI)); tx = x; tz = z; ty = 2.0 + 2.4 * pow2(2 * u - 1); if (u > 0.22 && !F.did) { F.did = true; if (!p.c && !p.hidden) { p.do('pilotDuck', 0.12); if (p.off < 9) p.speak('duck', 5); } } if (u >= 1) { F.d = 0; F.did = false; F.dive = rnd(16, 28); } }
    else { const [x, z] = at(3.4 * sin(t * 0.52), 2.6 + 2.0 * sin(t * 0.83 + 1)); tx = x; tz = z; ty = 3.3 + 0.9 * sin(t * 0.61) + 0.12 * sin(t * 3.1); }
    if (F.y0 === undefined || hypot(tx - F.x, tz - F.z) > 14) { F.x = tx; F.z = tz; F.y = ty; F.y0 = 1; } const k = 1 - Math.exp(-dt * 4.5), vx = (tx - F.x) * 4.5, vz = (tz - F.z) * 4.5; F.x += (tx - F.x) * k; F.z += (tz - F.z) * k; F.y += (ty - F.y) * k; F.vx += (vx - F.vx) * k; F.vz += (vz - F.vz) * k; if (hypot(F.vx, F.vz) > 0.4) F.yaw += wrap(atan2(F.vx, F.vz) - F.yaw) * (1 - Math.exp(-dt * 2.5)); const f = F.vx * sin(F.yaw) + F.vz * cos(F.yaw), r = F.vx * cos(F.yaw) - F.vz * sin(F.yaw);
    this.T.drone(F.x, F.y, F.z, F.yaw, clamp(f * 0.07, -0.5, 0.5), clamp(-r * 0.09, -0.5, 0.5) + 0.03 * sin(t * 9)); if (this.buzz) this.buzz.at(F.x, F.y, F.z, hypot(F.x - h.x, F.z - h.z) < 26 ? 0.7 + min(0.3, hypot(F.vx, F.vz) * 0.06) : 0); if (!p.c && p.eyeT <= 0.3) p.look({ x: F.x, y: F.y, z: F.z }, 0.6); }

  // ---------------------------------------------------------------- five times a second: who's got something to say or do
  run(dt, h) {
    const C = this.C, N = this.N, car = N.o.car && N.o.car(); this.shout -= dt; this.T.robins(this.t, dt, h); let best = null, bd = 16;
    for (const p of C.all) { const P = p.P; if (p.c || p.hidden || p.off > 46) continue; const w = p.w;
      // something else they do now and then
      if ((p.fidget -= dt) < 0) { p.fidget = rnd(9, 20); const L = P.once && P.once.filter(m => !/Wave$/.test(m)); if (L && L.length && !w && p.move === p.base) p.do(pick(L), 0.4); }
      // you're coming by: who's nearest that hasn't said hello lately?
      if (this.shout <= 0 && this.t - p.called > 70 && p.off < bd && P.lines.call.length && !p.path && (p.off > 2.4 || car) && abs(p.y - h.y + 1.4) < 3 && P.with !== 'choir') { bd = p.off; best = p; } }
    if (best && bd < (car ? 15 : 12)) { const p = best, m = (p.P.once || []).find(q => /Wave$/.test(q)) || (!p.sit && !p.w && !/bbq|fence|tangle/.test(p.base) ? 'wave' : null); p.called = this.t; this.shout = rnd(3.2, 5.5); p.look(h, 4); if (m && p.move === p.base) p.do(m, 0.3); if (!(N.quiet > 0) && p.speak(car ? 'wave' : 'call', 3)) N.quiet = max(N.quiet || 0, 1.6); if (p.P.scooter && bd < 12) sfx('horn', _a.set(p.x, 1, p.z), 0.18); }
    this.talks(dt, h); this.carols(dt, h); this.road(dt, h, car); }
  // the ones who are out together: one tells the other something, there's a nod, a laugh, and it's the other one's turn
  talks(dt, h) { for (const k in this.G) { const G = this.G[k], L = G.who.filter(p => !p.c && !p.hidden && !p.path), near = min(...G.who.map(p => p.off)); if (near > 30 || L.length < 2) { continue; } if ((G.t -= dt) > 0) continue; const say = G.last = L[(L.indexOf(G.last) + 1) % L.length], rest = L.filter(p => p !== say); const m = say.P.talk; G.t = rnd(4.5, 8); if (m && say.move === say.base) { say.do(m, 0.5); C_later(this.C, G.t - 0.8, () => { if (say.C && !say.c && say.move === m) say.do(say.base, 0.6); }); } say.look(rest[0], G.t); for (const p of rest) { p.look(say, G.t); if (Math.random() < 0.3 && !p.sit && p.has('laugh')) C_later(this.C, G.t * 0.7, () => { if (!p.c && p.move === p.base) { p.do('laugh', 0.4); C_later(this.C, 2.4, () => { if (!p.c && p.move === 'laugh') p.do(p.base, 0.5); }); } }); } if (near < 8 && !(this.N.quiet > 0) && say.speak('chat', 2)) this.N.quiet = 2.5; } }
  // the carol singers: a verse, a breath and a bit of an argument, and the next one
  carols(dt, h) { const L = this.singers, S = this.song; if (!L || !L.length) return; const near = min(...L.map(p => p.off)), free = L.filter(p => !p.c && !p.hidden); if (S.on) { S.on -= dt; if (near < 20) hushCarols(1.2); const out = near > 48 || free.length < 3 || S.on <= 0 || heroTune.on; for (const p of L) p.singing = !out && !p.c; if (out) { if (S.on > 0) this.choir.stop(); S.on = 0; S.t = rnd(5, 9); S.said = false; for (const p of free) if (p.P.move === 'conduct') p.do('folded', 0.5); } return; }
    if (near > 38) return; S.t -= dt; if (!S.said && S.t < 4 && near < 9 && free.length) { S.said = true; pick(free).speak('chat', 3); } if (S.t <= 0 && free.length >= 3 && !heroTune.on && !(this.N.scare > 0)) { const n = SONGS[S.i++ % SONGS.length], s = this.choir.sing(n, { x: L[0].x, y: 1.5, z: L[0].z + 0.4 }); S.on = s || 26; for (const p of free) { p.singing = true; if (p.move !== p.P.move) p.do(p.P.move, 0.5); } } }
  // the two stood talking in the road: over to the side for a car, and back again when it's gone
  cars(h, car) { const L = this.cars_ || (this.cars_ = []), A = this.N.o.cars && this.N.o.cars(); L.length = 0; if (car) L.push(car); if (A) for (const c of A) if (c !== car && abs(c.v || 0) > 0.8 && hypot(c.x - h.x, c.z - h.z) < 60) L.push(c); return L; }
  road(dt, h, car) { const L = this.near = this.cars(h, car), W = this.G.road; if (!W) return; const x = W.who[0].home.x, z = W.who[0].home.z; let come = null; for (const c of L) { const v = abs(c.v || 0); if (v < 0.8) continue; const g = Math.sign(c.v || 1), fx = sin(c.ry) * g, fz = cos(c.ry) * g, dx = x - c.x, dz = z - c.z, a = dx * fx + dz * fz, o = abs(dx * fz - dz * fx); if (a > -2 && a < 8 + v * 2.4 && o < 3.4) come = c; }
    if (come) { if (!W.aside) { W.aside = true; const s = sin(come.ry), k = cos(come.ry), side = this.verge(x, z, k, -s, (x - come.x) * k - (z - come.z) * s); W.who.forEach((p, i) => { if (p.c || p.hidden) return; const a = p.home.x + k * side, b = p.home.z - s * side; p.go([[a, b]], 1.5, { yaw: atan2(come.x - a, come.z - b), move: p.P.move }); }); const t = W.who.find(p => !p.c && p.off < 10); if (t) C_later(this.C, 0.5, () => t.speak('over', 4)); } W.back = 2.2; } else if (W.aside && (W.back -= dt) < 0) { W.aside = false; for (const p of W.who) if (!p.c && !p.hidden) p.go([[p.home.x, p.home.z]], 0.8, { yaw: p.home.yaw, move: p.P.move }); } }
  // how far to one side (+ or -) it is to somewhere off the road and well out of its way. off: how far to that side of the car they are already
  verge(x, z, ux, uz, off) { const P = this.g.room.park; for (let d = 0.8; d < 6; d += 0.4) for (const s of off < 0 ? [-1, 1] : [1, -1]) if (abs(off + d * s) > 2.1 && P.road(x + ux * d * s, z + uz * d * s) < 0.4 && P.clear(x + ux * d * s, z + uz * d * s) > 0.25) return d * s; return (off < 0 ? -1 : 1) * max(0.8, 2.3 - abs(off)); }

  bang(at) { if (this.state !== 'on') return; this.C.bang(at || this.g.player.head, 24); if (this.song && this.song.on) { this.song.on = 0; this.song.t = 6; this.choir.stop(); for (const p of this.singers) p.singing = false; } }
  hurt(c) { const p = c && c.who; if (!p || p.C !== this.C) return; for (const q of this.C.near(p.x, p.z, 9)) if (q !== p && !q.c) q.look({ x: p.x, y: 1.3, z: p.z }, 3); }
}
const pow2 = (x) => x * x, C_later = (C, s, f) => { if (C) C.later(s, () => { if (!C.gone) f(); }); };

// ---------------------------------------------------------------- SOMEBODY GOING ROUND: along their way at their own speed, round the corners, in to the side for a car, and stopping for a word
class Round {
  constructor(O, P) { this.O = O; this.P = P; const W = P.loop ? [...P.way, P.way[0]] : P.way, cum = this.cum = [0]; this.W = W; for (let i = 1; i < W.length; i++) cum.push(cum[i - 1] + hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1])); this.len = cum[cum.length - 1]; this.s = Math.random() * this.len; this.dir = P.back && Math.random() < 0.5 ? -1 : 1; this.v = P.speed; this.off = this.offTo = 0; this.hold = 0; this.x = this.z = this.yaw = this.y = 0; this.rest = rnd(35, 55); this.first = true; }
  on(s, o) { const C = this.cum, n = this.len; if (this.P.loop) s = ((s % n) + n) % n; else s = clamp(s, 0, n); let i = 1; while (i < C.length - 1 && C[i] < s) i++; const A = this.W[i - 1], B = this.W[i], l = C[i] - C[i - 1] || 1, k = (s - C[i - 1]) / l; o[0] = A[0] + (B[0] - A[0]) * k; o[1] = A[1] + (B[1] - A[1]) * k; o[2] = (B[0] - A[0]) / l * this.dir; o[3] = (B[1] - A[1]) / l * this.dir; return o; }
  where() { return this.on(this.s, _w); }
  // back where they left off (they've been picked up, or knocked flying): the nearest bit of their way to where they are now
  find(x, z) { let b = 1e9, at = this.s; for (let s = 0; s < this.len; s += 1) { const [a, c] = this.on(s, _w), d = hypot(a - x, c - z); if (d < b) { b = d; at = s; } } this.s = at; this.x = x; this.z = z; }
  step(dt, h) {
    const p = this.p, P = this.P, m = this.mate, O = this.O; if (!p.T) return; const full = p.c || p.hidden || m && (m.c || m.hidden); if (full) { this.v = 0; this.was = true; for (const q of m ? [p, m] : [p]) if (!q.c && !q.hidden && q.base !== q.P.move) { q.base = q.P.move; q.do(q.base, 0.4); } if (P.scooter && p.c && p.c.seated) { p.home.x = this.x; p.home.z = this.z; } return; }
    if (this.was) { this.was = false; this.hold = 1.2; if (!P.scooter) this.find(p.x, p.z); p.path = null; p.faceTo = null; }
    // (a long way off: only every so often, with the time saved up)
    if (p.off > 70) { this.late = (this.late || 0) + dt; if (this.late < 0.5) return; dt = this.late; this.late = 0; }
    let go = P.speed; this.hold -= dt; if (this.hold > 0) go = 0; const _o = this.on(this.s, _w), ux = _o[2], uz = _o[3];
    // a car: in to the side it's not on, and wait
    let to = 0; for (const c of O.near || []) { const v = abs(c.v || 0), dx = this.x - c.x, dz = this.z - c.z, d = hypot(dx, dz); if (v < 0.8 || d > 9 + v * 1.8) continue; const g = Math.sign(c.v || 1), fx = sin(c.ry) * g, fz = cos(c.ry) * g, a = dx * fx + dz * fz, o = dx * fz - dz * fx; if (a < -2.5 || abs(o) > 3) continue; const side = (o >= 0 ? 1 : -1) * Math.sign(fz * uz + fx * ux || 1); to = side * 1.9; if (O.g.room.park.clear(_o[0] + _o[3] * to, _o[1] - _o[2] * to) < 0.2) to = side * 1.1; if (!P.scooter) go = 0; if (!this.told && p.off < 9 && d < 12) { this.told = 12; p.speak('car', 4); } } this.told = max(0, (this.told || 0) - dt); this.offTo = to; this.off += clamp(this.offTo - this.off, -dt * 1.6, dt * 1.6); if (to && !P.scooter && this.step1(dt, _o, to, m)) return;
    // the jogger: every so often it all gets a bit much
    if (P.walk === 'jog') { if ((this.rest -= dt) < 0) { if (!this.puffing) { this.puffing = true; this.hold = 7; this.rest = 7; if (p.off < 9) p.speak('chat', 3); } else { this.puffing = false; this.rest = rnd(35, 60); } } } if (this.hold > 0) go = 0;
    // you're stood right in the way: they stop, sooner than walk through you
    { const dx = h.x - this.x, dz = h.z - this.z, d = hypot(dx, dz); if (d < (P.scooter ? 3 : 1.9) && dx * sin(this.yaw) + dz * cos(this.yaw) > 0) { go = 0; this.v *= 1 - min(1, dt * 6); } }
    this.v += clamp(go - this.v, -dt * (P.scooter ? 3 : 2.4), dt * 1.5); if (this.v < 0.03 && !go) this.v = 0; this.s += this.v * dt * this.dir; if (P.loop) this.s = ((this.s % this.len) + this.len) % this.len; else if (this.dir < 0 ? this.s <= 0 : this.s >= this.len) { this.s = clamp(this.s, 0, this.len); this.dir *= -1; this.hold = 2.5; }
    const A = this.on(this.s + this.dir * 0.9, _w), tx = A[0] + A[3] * this.off, tz = A[1] - A[2] * this.off, dx = tx - this.x, dz = tz - this.z, d = hypot(dx, dz); if (this.first || d > 6) { this.first = false; this.x = _w[0]; this.z = _w[1]; this.yaw = atan2(_w[2], _w[3]); } else if (this.v > 0) { const want = atan2(dx, dz); this.yaw += clamp(wrap(want - this.yaw), -dt * 2.6, dt * 2.6); const q = min(this.v * dt * (0.7 + min(0.7, d * 0.35)), d); this.x += dx / (d || 1) * q; this.z += dz / (d || 1) * q; } else if (this.hold > 0 && !P.scooter && P.back) this.yaw += clamp(wrap(atan2(_o[2], _o[3]) - this.yaw), -dt * 1.6, dt * 1.6);
    this.y = O.g.room.park.height(this.x, this.z); this.set(p, this.x, this.z); if (m) { const s = 0.46; this.set(m, this.x + cos(this.yaw) * s, this.z - sin(this.yaw) * s); } }
  // (straight over to the side, whatever else they were at)
  step1(dt, o, to, m) { const dx = o[0] + o[3] * to - this.x, dz = o[1] - o[2] * to - this.z, d = hypot(dx, dz); if (d < 0.2) return false; const s = min(d, 1.35 * dt); this.v = 1.0; this.off = to; this.yaw += clamp(wrap(atan2(dx, dz) - this.yaw), -dt * 5, dt * 5); this.x += dx / d * s; this.z += dz / d * s; this.y = this.O.g.room.park.height(this.x, this.z); this.set(this.p, this.x, this.z); if (m) this.set(m, this.x + cos(this.yaw) * 0.46, this.z - sin(this.yaw) * 0.46); return true; }
  set(p, x, z) { const W = p.P.walk, go = this.v > 0.12; p.x = x; p.z = z; p.y = this.y; p.yaw = this.yaw; p.home.x = x; p.home.z = z; p.home.y = this.y; p.home.yaw = this.yaw; const b = go ? W : p.P.move; if (p.base !== b) { p.base = b; if (p.has(b)) p.do(b, 0.35); } const G = p.B.M && p.B.M.speed ? p.B : p.A; if (G.M && G.M.speed) G.r = max(0.3, this.v / (G.M.speed * p.big)); }
}
const _w = [0, 0, 0, 0];
