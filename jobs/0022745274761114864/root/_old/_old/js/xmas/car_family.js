// THE FAMILY, AND THE CAR YOU'RE IN: in front of it and it's moving, over the bonnet they go like anybody else (npc.js cars(), bonnet.js), shouting what they shout when they're thrown. Down they come, and they're up again after with
// something to say about it: nobody's ever hurt, and nobody's ever under it. Barely rolling, they're only shoved out of the way.
//
//   k = new CarFamily(driving)     driving: drive.js. (Not Teddy: he's never in the way of it)
//   k.update(dt)                   every picture, once the car's been moved (and while there's nobody in one: they might still be in the air)
//
// They live inside Nan's fence (their walking about, and the walls of the physics), and a car can send them forty metres up the road. So from when they're hit till they're back inside it: those walls are nothing to do with them, the
// park keeps them out of the homes and hedges, and they walk back. If that's no good, they're home by the time you next look
import * as THREE from 'three';
import { FLOOR } from '../ragdoll.js';
import { scoop, ride } from './bonnet.js';

const V = () => new THREE.Vector3(), _a = V(), clamp = THREE.MathUtils.clamp, pick = (L) => L[Math.floor(Math.random() * L.length)], rnd = (a, b) => a + (b - a) * Math.random(), DUST = ['#8d8371', '#a89c86', '#6f6757'];
const own = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); return () => { if (d) Object.defineProperty(o, k, d); else delete o[k]; }; };
const AFTER = {
  joan: ["Ooh! That woke me up, darling!", "I'm all right, my love. Is the car all right?", "Wheee! Not again though, darling."], lisa: ["I've got work in the morning!", "You're meant to STOP for people!", "Has anybody seen my other shoe?"], karen: ["I've only just washed this!", "Look at the state of me! Where's my cloth?", "TOMMY! ...Who's driving that?"],
  paul: ["Never mind me, is the bumper all right?", "That'll polish out. Me, I mean.", "Lovely bonnet, that. Very smooth."], michael: ["Special delivery!", "Return to sender!", "First class, that was!"], tommy: ["AGAIN! I wasn't ready!", "Ten out of ten for the landing.", "Did anyone film that?"],
  charli: ["I work in insurance. We're having WORDS.", "You are NOT covered for that.", "I've been on worse rides abroad."], sophie: ["My HAIR!", "I'm getting the train next time.", "Did my phone survive? It did. Fine."], jimmy: ["Respawned!", "Ragdoll physics: ten out of ten.", "That's going in the highlights."] };

export class CarFamily {
  constructor(D) { this.D = D; this.g = D.g; this.t = 0; this.L = new Map(); this.w = 0; this.dir = 1; }
  // everybody who's stood about (not sat in the car with you, nor in your hands)
  can(c) { return !!(c.rag && c.rag.mesh && c.rag.root) && (c.active !== false || c.sandy) && c.state !== 'grabbed' && c.state !== 'clinging'; }
  update(dt) {
    this.t += dt; const me = this.D.now; for (const s of this.L.values()) this.after(s, dt, me); if (!me || me.ride) { this.w = 0; return; }
    // (w: how fast it was going, even if it's just been stopped dead by something. far: how far it's come since the last picture, so nobody's ever jumped over)
    const s = Math.sin(me.ry), k = Math.cos(me.ry), C = me.C, w = this.w = Math.max(Math.abs(me.v), this.w - 12 * dt), g = this.dir = Math.sign(me.v) || this.dir, far = w * Math.min(dt, 0.12), hw = C.W / 2 + 0.28, hl = C.L / 2 + 0.3;
    for (const c of this.g.cast) { if (!this.can(c)) continue; const r = c.rag, p = r.mode === 'ragdoll' ? r.parts.pelvis.body.position : r.root, dx = p.x - me.x, dz = p.z - me.z; if (dx * dx + dz * dz > 25 + far * 9) continue;
      const lx = dx * k - dz * s, lz = dx * s + dz * k, inside = Math.abs(lx) < hw && Math.abs(lz) < hl, met = inside ? lz * g > 0 : Math.abs(lx) < hw && lz * g <= -C.L / 2 && lz * g > -hl - far, S = this.L.get(c), up = r.parts.pelvis.body.position.y - (me.y || 0);
      if (met && w > 0.9 && up < 1.6 && !(r.mode === 'ragdoll' && (w < 3.2 || S && S.rideT > 0 || up > 0.6)) && !(S && this.t - S.hitT < 0.7)) this.hit(c, me, w, g, Math.sign(lx) || 1, s, k);
      else if (r.mode === 'ragdoll') { const S = this.L.get(c); if (S) ride(S, r, me, dt, () => { this.g.sfx('body_fall', c.pos, 0.8); this.g.sfx('hit_metal', c.pos, 0.35); }); }
      else if (inside && !c.seated && !c.glide) { const m = Math.sign(lx) || 1, n = (hw + 0.02 - Math.abs(lx)) * m, z = Math.abs(lz) > C.L / 2 - 0.35 && w < 0.5 ? (hl - Math.abs(lz)) * Math.sign(lz) : 0, q = Math.min(1, dt * 12); if (z) { r.root.x += s * z * q; r.root.z += k * z * q; } else { r.root.x += k * n * q; r.root.z -= s * n * q; } } }
  }
  hit(c, me, w, g, m, s, k) {
    const G = this.g, r = c.rag, soft = w < 1.8, first = c.state !== 'ko', H = G.life; if (H && c.habit) H.habits.stop(c); if (first) c.knockOut('hit'); else if (r.mode !== 'ragdoll') r.setMode('ragdoll', 0); c.state = 'ko'; c.stateT = 0; r.flung = true;
    let S = this.L.get(c); if (!S) { S = { c, back: [] }; this.L.set(c, S); if (!c.sandy) this.free(S); } S.hitT = this.t; S.air = 0.01; S.rideT = 0; S.rideK = m; S.up = 0;
    if (soft) { const p = 1.4 + w * 0.7, e = m * (0.12 + 0.3 * Math.random()); r.shove((s * g + k * e) * p, 0.7 + w * 0.35, (k * g - s * e) * p); const q = r.parts.chest, a = q.body.position; r.hit(q, _a.set(a.x, a.y, a.z), new THREE.Vector3(s * g * 5, 3, k * g * 5)); } else scoop(r, me, w, g, m);
    me.v *= 0.93; this.D.bump(soft ? 0.7 : Math.min(2.6, 1.3 + w * 0.08)); G.sfx(soft ? 'tackle' : 'bonk', c.pos, soft ? 0.5 : 0.9); G.words.show(pick(soft ? ['OOF!', 'WHOOPS!', 'OOPS!'] : ['BONK!', 'BOSH!', 'WALLOP!', 'WHOOPS!', 'BOINK!']), c.headPos(V()).add({ x: 0, y: 0.35, z: 0 }), '#ffd400', 0.26, 1.1);
    if (first) { if (!soft) c.say(c.banks.launched ? 'launched' : 'Waaaaaah!', 6); c.pendingLine = pick(AFTER[c.id] || ["I'm all right!"]); }
  }
  // thrown clear of a car that's gone up (dream/guns_cars.js), from (x, z), this fast. Up again in a minute, and none the worse
  fling(c, x, z, vx, vy, vz) {
    const G = this.g, r = c.rag, H = G.life; if (H && c.habit) H.habits.stop(c); let S = this.L.get(c); if (!S) { S = { c, back: [] }; this.L.set(c, S); if (!c.sandy) this.free(S); } S.hitT = this.t; S.air = 0.01; S.rideT = 0; S.up = 0; r.placeAt(x, z, Math.atan2(vx, vz));
    if (c.state !== 'ko') c.knockOut('hit'); else if (r.mode !== 'ragdoll') r.setMode('ragdoll', 0); c.state = 'ko'; c.stateT = 0; r.flung = true; r.shove(vx, vy, vz); G.sfx('tackle', c.pos, 0.6); c.say(c.banks.launched ? 'launched' : 'Waaaaaah!', 6); c.pendingLine = pick(AFTER[c.id] || ["I'm all right!"]);
  }
  // out of Nan's fence for a bit
  free(S) {
    const c = S.c, r = c.rag, room = this.g.room, P = room.park; if (!P || !P.push) return; const near = r.constrain, me = { x: r.root.x, z: r.root.z }; S.back.push(own(c, 'room'), own(r, 'constrain'));
    const O = P.outer || room.bounds, R = c.room = Object.create(room); R.nav = null; R.bounds = { ...room.bounds, x0: O.x0, x1: O.x1, z0: O.z0, z1: O.z1 }; S.R = R;
    r.constrain = (root) => { if (c.seated || c.glide) return; if (this.inn(root.x, root.z)) near(root); const g = P.good; P.good = me; P.push(root, 0.22); P.good = g; };
    for (const q of r.list) { const b = q.body, was = b.local; b.local = true; S.back.push(() => { b.local = was; }); }
  }
  inn(x, z, e = 0) { const b = this.g.room.bounds; return x > b.x0 + e && x < b.x1 - e && z > b.z0 + e && z < b.z1 - e; }
  done(S) { for (const f of S.back) f(); S.back.length = 0; if (S.c.bubble) S.c.bubble.material.opacity = 1; if (S.held) { S.c.stayPut = false; } this.L.delete(S.c); }
  // flying, coming down (a thud, and whatever's on the ground flying up), getting up; and the way back
  after(S, dt, car) {
    const c = S.c, r = c.rag, P = this.g.room.park, F = FLOOR.at, q = r.parts.pelvis.body; if (c.active === false && !c.sandy || c.state === 'grabbed') { if (this.inn(r.root.x, r.root.z) || c.active === false) this.done(S); return; }
    if (c.bubble) c.bubble.material.opacity = S.rideT > 0 && r.mode === 'ragdoll' && car ? 0 : 1;      // (on your bonnet: what they're saying isn't stuck over them)
    if (r.mode === 'ragdoll') { if (P && !c.sandy && P.bounce) for (const b of r.list) P.bounce(b.body.position, b.body.velocity, Math.min(0.14, (b.radius || 0.08) * 0.8));
      if (c.state === 'ko' && r.speed() > 1.6) c.stateT = Math.min(c.stateT, 0.9);
      if (S.air > 0) { S.air += dt; const y = q.position.y - (F ? F(q.position.x, q.position.z) || 0 : 0), v = r.speed(); if (S.air > 0.22 && (y < 0.34 || y < 0.6 && v < 2)) { const hard = Math.min(1, 0.35 + v / 9); S.air = 0; this.g.sfx('body_fall', c.pos, hard); this.g.crumbs.burst(_a.set(q.position.x, q.position.y - 0.15, q.position.z), DUST, Math.round(6 + 12 * hard), 0.8 + hard); } } return; }
    if (c.sandy || !S.R) { this.done(S); return; } if (c.down) return; S.up += dt; const x = r.root.x, z = r.root.z; if (this.inn(x, z, 0.4)) { this.done(S); return; }
    // (up again, outside: the family being fetched see to themselves, riders.js. Otherwise a moment to get their breath back, a look at you, and off home)
    const Y = this.g.dream && this.g.dream.story && this.g.dream.story.riders, L = this.g.life; if (Y && Y.on) { S.up = 0; return; } S.held = c.stayPut = true; c.nextMove = 1e9; c.life = { k: 'none', until: (L ? L.t : 0) + 5 }; if (c.habit && L) L.habits.stop(c);
    const h = this.g.player.head, b = this.g.room.bounds; if (S.up < 2.2) { c.faceYaw = Math.atan2(h.x - x, h.z - z); return; }
    if (c.state === 'idle' && !((S.goT || 0) > this.t)) { S.goT = this.t + 1.5; c.faceYaw = null; c.goTo(clamp(x, b.x0 + 1.4, b.x1 - 1.4), clamp(z, b.z0 + 1.4, b.z1 - 1.4), c.id === 'joan' || c.id === 'michael' ? 1.2 : 1.6); }
    if (S.up > 5 && !this.seen(x, z)) this.home(S);
  }
  seen(x, z) { const p = this.g.player, dx = x - p.head.x, dz = z - p.head.z, d = Math.hypot(dx, dz) || 1; return d < 4 || d < 70 && (dx * p.fwd.x + dz * p.fwd.z) / d > 0.2; }
  home(S) { const n = this.g.room.nav, c = S.c; this.done(S); const k = n ? n.nearestFree(rnd(-1.5, 1.5), 7.2) : -1; if (k >= 0) { const p = n.center(k, new THREE.Vector2()); this.g.onFeet(c, p.x, p.y, Math.PI); } else this.g.onFeet(c, c.rag.root.x, c.rag.root.z, 0); }
  dispose() { for (const S of [...this.L.values()]) this.done(S); }
}
