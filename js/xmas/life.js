// THEIR OWN LIVES: the family don't all just trail round after you. Each of them, while nobody (a game mode, Teddy, Michael's
// sit-down) has them, gets on with things:
//   wanders somewhere (the lounge, the kitchen, out on the deck, the garden: never out the front or down the road)
//   sits down (any seat the level has: sofas, chairs, stools, the deck sofa) for a while, then gets up
//   goes over to someone and has a chat, facing each other (others can join: a little group), laughing now and then
//   hugs the people they'd hug (sisters, Nan and the grandkids, mums and their kids)
//   Tommy goes and helps Nan with her phone (she holds it out, he points at it)
//   and only now and then follows you about for a bit (one or two at most)
// Michael sometimes has his stick and sometimes leaves it stood somewhere and goes back for it later (stick.js).
// Their everyday habits (a cuppa, a selfie, a chocolate...) are in habits.js; this starts the paired ones.
//
// HOW: it takes over the built-in "pick a spot near the player" (Character.pickSpot) and adds an idleTick; both only run
// while the person is `active`, so a game mode setting active = false takes them straight back. Paths use the nav grid.
import * as THREE from 'three';
import { Habits } from './habits.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const _v2 = new THREE.Vector2();
// who'd hug whom (both ways)
const HUGS = [['lisa', 'karen'], ['joan', 'tommy'], ['joan', 'charli'], ['joan', 'sophie'], ['joan', 'jimmy'], ['joan', 'karen'], ['joan', 'lisa'], ['karen', 'charli'], ['karen', 'tommy'], ['lisa', 'sophie'], ['lisa', 'jimmy']];
// the parts of a house nobody wanders off to on their own (the road, the front, the drive, the bathroom, the bedrooms...)
const OFF = /road|street|green|drive|front|pavement|bath|ensuite|bed|shed|side|pool|creek|prom|beach|club/i;

export class Life {
  constructor(g) {
    this.g = g; this.habits = new Habits(g); this.t = 0; this.on = true;      // (in Fling the Family the queue has everyone: it sets them inactive, which takes them off us)
    const room = g.room, zones = room.zones || {};
    // where they may go: the level's own roaming area if it has one (rects: Nan's plot, no road), else its named zones minus the off-limits ones
    const ra = Array.isArray(room.roamArea) ? room.roamArea.filter(z => z && isFinite(z.x0) && isFinite(z.x1) && isFinite(z.z0) && isFinite(z.z1)) : null;
    this.zones = ra && ra.length ? ra.map(z => ({ x0: Math.min(z.x0, z.x1), x1: Math.max(z.x0, z.x1), z0: Math.min(z.z0, z.z1), z1: Math.max(z.z0, z.z1) })) : Object.entries(zones).filter(([k]) => !OFF.test(k)).map(([, z]) => z);
    const ok = (x, z) => this.allowed(x, z);
    const nav = room.nav;
    this.spots = nav ? nav.sampleSpots(80, 1.3).filter(s => ok(s.x, s.y)) : [];
    if (this.spots.length < 6) this.spots = (room.tommySpots || []).filter(s => ok(s.x, s.y));
    this.seats = (room.seats || []).filter(s => ok(s.x, s.z)); for (const s of this.seats) s.who = null;      // (the level's own seat objects: one that moves (the swing) carries whoever's on it)
    for (const c of g.cast) this.attach(c);
  }
  allowed(x, z) { if (!this.zones.length) return true; for (const z0 of this.zones) if (x > z0.x0 && x < z0.x1 && z > z0.z0 && z < z0.z1) return true; return false; }
  attach(c) {
    this.habits.attach(c);
    if (!this.on) return;
    c.life = { k: 'start', until: 0 };
    c.pickSpot0 = c.pickSpot.bind(c);
    c.pickSpot = (head, fwd) => this.choose(c, head, fwd);
    c.idleTick = (dt) => this.tick(c, dt);
    c.nextMove = rnd(2, 10);
    if (c.id === 'michael') { c.onNearFall = () => { if (Math.random() < 0.5) c.say('wobble', 3); }; c.stickT = rnd(25, 60); c.stickStart = Math.random() < 0.5; }
  }
  who(id) { return this.g.cast.find(c => c.id === id) || null; }
  // can they be asked to do something (stood about, theirs to move)?
  ready(c) { return c.active && c.state === 'idle' && !c.down && c.rag.mode === 'anim' && !c.glide && !c.habit && !(c.stoopK > 0.05) && c.rag.mesh; }
  release(c) {      // whatever they were doing's over: a seat freed, a group left
    const L = c.life; if (!L) return;
    if (L.seat && L.seat.who === c) L.seat.who = null;
    if (c.seated && L.k === 'sit') this.standUp(c);
    c.faceYaw = null; c.life = { k: 'none', until: 0 };
  }
  standUp(c) {
    const L = c.life, s = L && L.seat; if (!s) { c.seated = false; return; }
    let x = s.x + Math.sin(s.yaw) * 0.7, z = s.z + Math.cos(s.yaw) * 0.7; const nav = this.g.room.nav;
    if (nav) { const k = nav.nearestFree(x, z); if (k >= 0) { const p = nav.center(k, _v2); x = p.x; z = p.y; } }
    c.seated = false; c.faceYaw = null; c.glide = { x0: c.rag.root.x, z0: c.rag.root.z, x, z, y0: c.rag.yaw, yaw: s.yaw, t: 0, dur: 0.9 };
    if (s.who === c) s.who = null;
  }
  // what next? (called when their last thing's run its time, or you've been stood on them a while)
  choose(c, head, fwd) {
    const L = c.life || {};
    // still in the middle of something (a walk's end resets their timer): carry on
    if (L.until && this.t < L.until && ['sit', 'chat', 'hug', 'hugged', 'helpNan', 'phone', 'getStick'].includes(L.k)) { c.nextMove = Math.min(6, L.until - this.t); return; }
    if (L.k === 'follow' && this.t < L.until) { this.follow(c, head, fwd); return; }
    if (L.k === 'sit' && c.seated) { this.release(c); c.nextMove = rnd(2, 4); return; }
    this.release(c);
    const followers = this.g.cast.filter(o => o.life && o.life.k === 'follow').length;
    const opts = [['wander', 3], ['sit', c.id === 'joan' || c.id === 'michael' ? 4 : 2.2], ['chat', 3.2], ['follow', followers < 2 ? 0.7 : 0]];
    if (HUGS.some(p => p.includes(c.id))) opts.push(['hug', 0.6]);
    if (c.id === 'tommy') opts.push(['helpNan', 1.2]);
    let tot = 0; for (const [, w] of opts) tot += w; let x = Math.random() * tot, k = 'wander'; for (const [kk, w] of opts) if ((x -= w) <= 0) { k = kk; break; }
    if (k === 'sit' && this.goSit(c)) return;
    if (k === 'chat' && this.goChat(c)) return;
    if (k === 'hug' && this.goHug(c)) return;
    if (k === 'helpNan' && this.goHelpNan(c)) return;
    if (k === 'follow') { c.life = { k: 'follow', until: this.t + rnd(20, 40) }; if (this.follow(c, head, fwd)) return; }
    this.goWander(c);
  }
  // after you for a bit (the old "a spot near the player"), but never off Nan's plot: if you've gone out there, they don't
  follow(c, head, fwd) {
    c.pickSpot0(head, fwd); c.nextMove = rnd(5, 9);
    if (c.state === 'walk' && c.walkGoal && !this.allowed(c.walkGoal.x, c.walkGoal.z)) { c.state = 'idle'; c.stateT = 0; c.path = null; c.life = { k: 'none' }; this.goWander(c); return false; }
    return true;
  }
  goWander(c) {
    if (!this.spots.length) { c.nextMove = rnd(8, 15); return; }
    const p = c.rag.root; let best = null;
    for (let i = 0; i < 6; i++) { const s = pick(this.spots), d = Math.hypot(s.x - p.x, s.y - p.z); if (d > 1.5 && d < 14 && !this.g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - s.x, o.rag.root.z - s.y) < 0.9)) { best = s; break; } }
    if (!best) { c.nextMove = rnd(4, 8); return; }
    c.life = { k: 'wander', x: best.x, z: best.y }; c.goTo(best.x, best.y, 0.85); c.nextMove = rnd(10, 22);
  }
  goSit(c) {
    const p = c.rag.root, free = this.seats.filter(s => !s.who && !this.g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - s.x, o.rag.root.z - s.z) < 0.45) && !(this.g.room.quiz && this.g.room.quiz.host && c.id !== 'joan' && Math.hypot(s.x - this.g.room.quiz.host.x, s.z - this.g.room.quiz.host.z) < 0.2));
    if (!free.length) return false;
    free.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
    const s = free[Math.min(free.length - 1, Math.floor(Math.random() * Math.min(4, free.length)))];
    s.who = c; c.life = { k: 'sit', seat: s, go: 0, sat: false, until: this.t + rnd(35, 75) }; c.nextMove = 6;
    return true;
  }
  goChat(c) {
    const p = c.rag.root, cand = this.g.cast.filter(o => o !== c && o.active && !o.down && o.rag.mode === 'anim' && Math.hypot(o.rag.root.x - p.x, o.rag.root.z - p.z) < 9 && (!o.life || ['chat', 'wander', 'none', 'start'].includes(o.life.k)) && !(o.life && o.life.k === 'sit'));
    if (!cand.length) return false;
    const o = pick(cand), op = o.rag.root;
    const grp = o.life && o.life.k === 'chat' && o.life.grp ? o.life.grp : { id: Math.random(), members: [o] };
    if (grp.members.length >= 4) return false;
    if (!grp.members.includes(o)) grp.members.push(o);
    // a spot round them (the far side of the group from where they are now, a bit apart)
    let cx = 0, cz = 0; for (const m of grp.members) { cx += m.rag.root.x; cz += m.rag.root.z; } cx /= grp.members.length; cz /= grp.members.length;
    let a = Math.atan2(p.x - cx, p.z - cz) + rnd(-0.6, 0.6), x = cx + Math.sin(a) * 0.95, z = cz + Math.cos(a) * 0.95;
    const nav = this.g.room.nav; if (nav) { const k = nav.idx(x, z); if (k < 0 || !nav.free[k]) { const kk = nav.nearestFree(x, z); if (kk < 0) return false; const q = nav.center(kk, _v2); x = q.x; z = q.y; } }
    if (!this.allowed(x, z)) return false;
    grp.members.push(c); c.life = { k: 'chat', grp, until: this.t + rnd(25, 45) }; c.goTo(x, z, 0.85); c.nextMove = 6;
    if (!o.life || o.life.k !== 'chat') { if (o.life && o.life.k !== 'chat') this.release(o); o.life = { k: 'chat', grp, until: this.t + rnd(25, 45) }; o.nextMove = 6; }
    return true;
  }
  goHug(c) {
    const mates = HUGS.filter(p => p.includes(c.id)).map(p => p[0] === c.id ? p[1] : p[0]).map(id => this.who(id)).filter(o => o && this.ready(o) && !o.seated && Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z) < 8);
    if (!mates.length) return false;
    const o = pick(mates); this.release(o);
    c.life = { k: 'hug', o, t0: this.t, until: this.t + 20 }; o.life = { k: 'hugged', o: c, t0: this.t, until: this.t + 20 }; o.nextMove = 30; c.nextMove = 30;
    const op = o.rag.root, a = Math.atan2(c.rag.root.x - op.x, c.rag.root.z - op.z);
    c.goTo(op.x + Math.sin(a) * 0.5, op.z + Math.cos(a) * 0.5, 0.9);
    return true;
  }
  goHelpNan(c) {
    const n = this.who('joan'); if (!n || n.down || n.rag.mode !== 'anim' || n.habit || (n.state !== 'idle')) return false;
    if (n.active) this.release(n);
    const nr = n.rag.root, y = n.rag.yaw, s = Math.sin(y), co = Math.cos(y);
    // beside her, a little in front, on her right (his left hand to her phone)
    const side = n.seated ? 0.62 : 0.5, x = nr.x - co * side + s * 0.22, z = nr.z + s * side + co * 0.22;
    c.life = { k: 'helpNan', n, t0: this.t, x, z, until: this.t + 30 }; c.goTo(x, z, 0.9); c.nextMove = 40;
    if (n.active) { n.life = { k: 'phone', t0: this.t, until: this.t + 30 }; n.nextMove = 6; }
    return true;
  }
  // every frame, for each active person stood about
  tick(c, dt) {
    const L = c.life || (c.life = { k: 'none' }), H = this.habits;
    H.tick(c, dt);
    switch (L.k) {
      case 'sit': {
        const s = L.seat;
        if (!L.sat) { L.go += dt; if (c.seated && !c.glide) { L.sat = true; if (c.id === 'joan') H.start(c, 'sigh'); }
          else if (c.state === 'idle') { c.backTo(s.x, s.z, s.yaw, true); if (L.go > 25) { s.who = null; c.life = { k: 'none' }; c.nextMove = 2; } } }
        else { c.faceYaw = s.yaw; if (!c.seated) { s.who = null; c.life = { k: 'none' }; } }
        break; }
      case 'chat': {      // face the others in the group; a laugh when someone's saying something
        const g = L.grp, others = g.members.filter(m => m !== c && !m.down && m.life && m.life.grp === g && Math.hypot(m.rag.root.x - c.rag.root.x, m.rag.root.z - c.rag.root.z) < 2.4);
        if (!others.length) { if (c.state === 'idle' && (c.stateT || 0) > 6) c.faceYaw = null; break; }
        let x = 0, z = 0; for (const m of others) { x += m.rag.root.x; z += m.rag.root.z; } x /= others.length; z /= others.length;
        c.faceYaw = Math.atan2(x - c.rag.root.x, z - c.rag.root.z);
        if (!c.habit && others.some(m => m.speakT > 0) && Math.random() < dt * 0.25) H.start(c, Math.random() < 0.8 ? 'laugh' : 'clap');
        if (c.speakT <= 0 && c.quietT > 7 && Math.random() < dt * 0.15) c.say('chatter', 1);
        break; }
      case 'hug': case 'hugged': {
        const o = L.o; if (!o || o.down || !o.life || o.life.o !== c) { c.life = { k: 'none' }; c.faceYaw = null; break; }
        const d = Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z);
        c.faceYaw = Math.atan2(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z);
        if (!L.done && L.k === 'hug' && c.state === 'idle' && d < 0.8 && o.state === 'idle') {
          L.done = o.life.done = true; this.habits.stop(c); this.habits.stop(o);
          // close in: the last bit, both at once
          const mx = (c.rag.root.x + o.rag.root.x) / 2, mz = (c.rag.root.z + o.rag.root.z) / 2, ux = (c.rag.root.x - o.rag.root.x) / (d || 1), uz = (c.rag.root.z - o.rag.root.z) / (d || 1);
          c.glide = { x0: c.rag.root.x, z0: c.rag.root.z, x: mx + ux * 0.21, z: mz + uz * 0.21, y0: c.rag.yaw, yaw: Math.atan2(-ux, -uz), t: 0, dur: 0.5 };
          o.glide = { x0: o.rag.root.x, z0: o.rag.root.z, x: mx - ux * 0.21, z: mz - uz * 0.21, y0: o.rag.yaw, yaw: Math.atan2(ux, uz), t: 0, dur: 0.5 };
          L.hugAt = o.life.hugAt = this.t + 0.5;
        }
        if (L.hugAt && this.t > L.hugAt && !L.hugging) { L.hugging = true; c.glide = null; H.start(c, 'hug'); if (L.k === 'hug' && Math.random() < 0.5) c.say(pick(['Come here, you.', 'Aww. Merry Christmas.', 'Love you.', 'Give us a cuddle.']), 2); }
        if (L.hugging && !c.habit) { c.life = { k: 'none' }; c.faceYaw = null; c.nextMove = rnd(3, 8); }
        if (this.t - L.t0 > 20) { c.life = { k: 'none' }; c.faceYaw = null; }
        break; }
      case 'helpNan': {
        const n = L.n; if (!n || n.down || this.t - L.t0 > 30) { c.life = { k: 'none' }; c.faceYaw = null; break; }
        const d = Math.hypot(L.x - c.rag.root.x, L.z - c.rag.root.z);
        if (!L.on && c.state === 'idle' && d < 0.6 && n.state === 'idle' && !n.down) {
          L.on = true; H.stop(n); H.stop(c); H.start(n, 'nanPhone'); H.start(c, 'helpNan', { look: 0 });
          if (Math.random() < 0.6) c.say('nanPhone', 3);
        }
        if (L.on) { n.headPos(_h); c.faceYaw = Math.atan2(_h.x - c.rag.root.x, _h.z - c.rag.root.z) - 0.5; if (n.life && n.life.k === 'phone') n.faceYaw = n.seated ? n.faceYaw : Math.atan2(c.rag.root.x - n.rag.root.x, c.rag.root.z - n.rag.root.z) + 1.0;
          if (!c.habit) { c.life = { k: 'none' }; c.faceYaw = null; if (n.life && n.life.k === 'phone') { n.life = { k: 'none' }; n.faceYaw = null; } } }
        break; }
      case 'phone': if (this.t - (L.t0 || 0) > 30) { c.life = { k: 'none' }; c.faceYaw = null; } break;
      case 'follow': if (this.t > L.until) { c.life = { k: 'none' }; c.nextMove = 0; } break;
      case 'wander': if (c.state === 'idle' && !L.faced) { L.faced = true;      // there: look at someone near, or out into the room
        const near = this.g.cast.filter(o => o !== c && Math.hypot(o.rag.root.x - c.rag.root.x, o.rag.root.z - c.rag.root.z) < 3.5);
        c.faceYaw = near.length ? Math.atan2(near[0].rag.root.x - c.rag.root.x, near[0].rag.root.z - c.rag.root.z) : c.rag.yaw + rnd(-0.8, 0.8); } break;
    }
    // Michael and his stick: sometimes he leaves it stood somewhere, then goes back for it
    if (c.stick) this.stick(c, dt);
  }
  stick(c, dt) {
    const st = c.stick, L = c.life;
    if (c.stickStart && st.mode === 'hand' && c.state === 'idle' && !c.seated && c.rag.mesh) { c.stickStart = false; st.park(); }
    if (L.k === 'getStick') {
      if (st.mode !== 'parked') { c.life = { k: 'none' }; return; }
      const p = st.parkedAt, d = Math.hypot(p.x - c.rag.root.x, p.z - c.rag.root.z);
      if (d < 0.85 && c.state === 'idle') { st.collect(); c.life = { k: 'none' }; if (Math.random() < 0.5) c.say('stickGet', 2); }
      else if (c.state === 'idle' && this.t - (L.t0 || 0) > 2) { L.t0 = this.t; c.goTo(p.x, p.z, 0.8); }
      return;
    }
    if ((c.stickT -= dt) > 0 || c.state !== 'idle' || c.seated || c.habit) return;
    c.stickT = rnd(70, 140);
    if (st.mode === 'hand' && Math.random() < 0.6) { if (st.park() && Math.random() < 0.4) c.say('stickLeave', 2); }
    else if (st.mode === 'parked') { this.release(c); c.life = { k: 'getStick', t0: this.t, until: this.t + 30 }; c.goTo(st.parkedAt.x, st.parkedAt.z, 0.8); c.nextMove = 30; }
  }
  // every frame (main.js): the habits run for everyone, active or not (a game mode's people still sip their tea)
  update(dt) {
    this.t += dt;
    for (const c of this.g.cast) if (!c.active || !this.on) this.habits.tick(c, dt);
  }
}
const _h = new THREE.Vector3();
