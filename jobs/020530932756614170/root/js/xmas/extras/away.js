// GOING SOMEWHERE ELSE, AND COMING HOME AGAIN (the beach in Charli's suitcase, the wood behind the wardrobe). One of these is shared by everything that takes you anywhere.
//
// You really go, and so does everybody who comes with you: the place stands on its own, a long way past the end of the park, so people can be slapped, picked up and talked to there just as
// they are at home. It happens in the dark (a quick soft fade: vrcomfort.js in the headset, a dark sheet over the page on a screen). While you're away the game's house is the place: what's
// solid, how high the ground is, the sun, the way about. The real one waits just as you left it, not drawn and not running; coming home puts every one of those back exactly as it was,
// and you and everybody where you were stood, facing the same way. The food in your hands goes there and back with you (took).
//
//   const A = Away.of(E)
//   await A.prepare(place, breath)  in your load(): ground, solid things and shaders all worked out ahead, so nothing stops when you go (breath: asked now and then, to stop for the next picture)
//   A.go(place, { done, wait, at, out, hold, back })   true if you're on your way. Then place.here(A) (put the people where you want them: A.stand, A.sit), and done()
//                                 (wait: it isn't quite made yet. Asked once it's dark, every picture: the place, null (not yet: it stays dark), or false (it's not coming: the light's back, and you've gone nowhere))
//                                 (at: () => { x, z, yaw } or { x, z, turn }: come in here instead of at its start, facing yaw, or turned by so much from the way you're facing. out, hold, back: the seconds it takes to go dark, stays dark and is light again)
//   A.home({ now, done, to, out, hold, back })   back again (to: the same as at, in the house. Or it's where you were stood) (now: this instant, no fade: a restart, the headset coming off). place.left(A) first
//   A.on                          the place you're at, or null           A.busy   on the way
//
//   a place is:
//     root                        everything drawn there, round its own middle (a Group). It's only in the house's scene while you're there
//     ground(x, z)                how high the ground is (anywhere, not only where you can walk). Keep it over 0.02: nobody can fall lower than that. 1 is a good height for flat ground
//     bounds { x0, x1, z0, z1 }   how far you can walk         blocks [{ x0, x1, z0, z1, y1 }]  what's solid (y1: its top. Over 1.6 it stops you in the headset too)
//     flats [[x0, x1, z0, z1, h]] ground that people who are knocked over lie on
//     start { x, z, yaw }         where you come in, and the way you face (0 looks towards -z)
//     light { sun: [r, g, b], dir: [x, y, z] (the way to the sun), sky: [r, g, b], under: [r, g, b], haze: hex }      (how bright, as light falling on a flat thing: 3.14 shows its own colour)
//     seats [{ x, z, yaw, h }]    where you can sit down       folk: false   leave the family at home (they're put back all the same)
//     update(dt, A)   tap(ray, reach) -> true if it was yours   here(A)   left(A)
// (all in the place's own metres. A.x, A.z: where its middle is in the house's)
import * as THREE from 'three';
import { FLOOR } from '../../ragdoll.js';
import { NavGrid } from '../../nav.js';
import { SUNNY } from '../../levels/outsun.js';

const V = () => new THREE.Vector3(), _v = V(), _w = V(), OUT = 0.32, HOLD = 0.12, BACK = 0.55, LONG = 15;      // (seconds: down to dark, dark, and up again. LONG: as long as it'll ever wait in the dark)
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Away {
  static of(E) { return E.away || (E.away = new Away(E)); }
  constructor(E) { this.E = E; this.g = E.g; this.on = null; this.busy = false; this.n = 0; this.x = this.z = 0; this.log = null; this.folk = []; this.hid = []; this.keep = new Set(); this.before = new Set(); this.house = []; this.todo = null; this.k = 0; this.sheet = null; this.places = []; this.took = new Set(); }
  get xr() { return this.g.renderer.xr.isPresenting; }

  // ---------------------------------------------------------------- ahead of time
  async prepare(P, breath = () => {}) {
    const R = this.g.room, B = R.outer || R.bounds, X = P.x = Math.round(B.x1) + 700 + 500 * this.n++, Z = P.z = Math.round((B.z0 + B.z1) / 2) + 40; P.root.position.set(X, 0, Z); P.root.userData.live = true; P.root.updateMatrixWorld(true);
    const mv = (b) => ({ ...b, x0: b.x0 + X, x1: b.x1 + X, z0: b.z0 + Z, z1: b.z1 + Z }), at = (x, z) => P.ground(x - X, z - Z), bounds = { ...mv(P.bounds), y1: 60 }, blockers = (P.blocks || []).map(mv);
    // (what's true of the house while you're there: anything the game asks its room about)
    const F = P.room = { bounds, outer: bounds, blockers, colliders: blockers.map(b => ({ min: new THREE.Vector3(b.x0, at((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2) - 0.05, b.z0), max: new THREE.Vector3(b.x1, b.y1, b.z1) })), nav: null, floorAt: at, floorTop: at, floorUnder: at, drawnOn: (x, z, y, deep = 6) => { const f = at(x, z); return f <= y && f >= y - deep ? f : -Infinity; },
      spawns: [], fixedSpawns: [], doors: [], indoors: () => false, start: { x: P.start.x + X, z: P.start.z + Z, yaw: P.start.yaw }, update: (dt) => { if (P.update) P.update(dt, this); }, doorTap: (ray, reach) => !!(P.tap && P.tap(ray, reach || 3)), doorHands: () => {}, __bgrid: undefined, __sweep: undefined, __nhReach: undefined, floorSeen: false };
    await breath(); F.nav = new NavGrid({ bounds, blockers }); await breath();
    if (R.park) F.park = Object.create(R.park, { push: { value: () => false }, bounce: { value: () => {} }, pool: { value: R.park.pool ? Object.create(R.park.pool, { foot: { value: () => null }, floor: { value: () => null }, near: { value: () => false } }) : null }, club: { value: R.park.club ? Object.create(R.park.club, { near: { value: false }, inside: { value: () => false } }) : null }, clear: { value: () => 9 }, grassy: { value: () => false } });      // (the park's own edges and water aren't here)
    P.seat = (P.seats || []).map(s => ({ ...s, x: s.x + X, z: s.z + Z })); this.places.push(P);
    await this.E.ready(P.root); P.ready = true;
  }
  local(x, z, out = _w) { return out.set(x - this.x, 0, z - this.z); }

  // ---------------------------------------------------------------- there
  go(P, { done, wait, at, out, hold, back } = {}) {
    if ((!wait && !(P && P.ready)) || this.on || this.busy || this.E.calm) return false; this.busy = true; for (const [o, s] of [...this.E.on]) if (s.kind === 'size') this.E.stop(o);      // (your own size first: nobody goes through the wardrobe as big as a mince pie)
    this.cover(() => { this.busy = false; if (wait && !(P = wait())) return; try { this.leave(P, at ? at() : P.start); } catch (e) { console.warn('away', e); if (this.log) this.back(); return; } if (done) done(); }, wait && (() => wait() === null), { out, hold, back }); return true;
  }
  // (one thing changed, and how to change it back)
  put(o, k, v) { if (!o) return; const d = Object.getOwnPropertyDescriptor(o, k); this.log.push(() => { if (d) Object.defineProperty(o, k, d); else delete o[k]; }); Object.defineProperty(o, k, { value: v, writable: true, configurable: true, enumerable: true }); }
  undo(fn) { this.log.push(fn); }
  leave(P, at = P.start) {
    const g = this.g, p = g.player, R = g.room, S = g.scene, I = g.items, L = g.loose, X = this.x = P.x, Z = this.z = P.z, T = this.took; T.clear(); for (const h of [...p.hands, p.flatHolder]) if (h && h.held && !h.held.dead && !h.held.stick && !h.held.bar && !h.held.tiny) T.add(h.held); this.empty(T); this.log = [];      // (T: the food in your hands comes with you)
    // (whatever they were all in the middle of at home is over first: a food fight, a party, squeezing in for a picture, being wrapped up)
    if (g.fight) g.fight.stop(true); for (const n of ['party', 'selfie']) { const it = this.E.by[n]; if (it && this.E.on.has(it)) this.E.stop(it); } { const w = this.E.by.wrap; if (w && w.held) { w.letGo(true); for (const p of [...w.on]) w.unbox(p, true); } }
    this.was = { x: p.head.x, z: p.head.z, rot: p.rig.rotation.y, yaw: p.flatYaw, pitch: p.flatPitch };
    this.folk = g.cast.map(c => { const q = c.rag.mode === 'anim' ? c.rag.root : c.pos, L = c.life, s = c.seated && !c.down && c.rag.mode === 'anim' ? (L && L.seat) || c.glide || q : null; return s ? { c, x: s.x, z: s.z, yaw: s.yaw ?? c.rag.yaw, sat: true, life: L, left: L && g.life ? L.until - g.life.t : 0, active: c.active, next: c.nextMove, on: c._seat } : { c, x: q.x, z: q.z, yaw: c.rag.yaw }; });      // (sat down: which seat, and how much longer they'd have stopped there)
    const td = g.teddy; this.dog = td ? { x: td.x, z: td.z, yaw: td.yaw } : null; this.hides();
    // the ground, what's solid, the way about
    for (const k in P.room) this.put(R, k, P.room[k]); this.put(FLOOR, 'at', P.room.floorAt); if (g.crumbs) this.put(g.crumbs, 'floor', P.room.floorAt); this.put(S.userData, 'home', undefined);
    // the food and the loose things wait where they are (even something half way through the air)
    if (I) { this.put(I, 'items', [...T]); this.put(I, 'respawnQueue', []); this.put(I, 'minFood', 0); this.put(I, 'queueRespawn', () => {}); } if (L) this.put(L, 'flying', new Set());
    if (g.tubs) this.put(g.tubs, 'update', () => {});      // (or it'd find Nan's chocolates gone, and put another tub out every time you go)
    // the physics: its walls and its ceiling are taken well out of the way, and there's ground to land on
    const phys = g.physics; if (phys) { for (const b of phys.world.bodies) { const s = b.shapes[0]; if (!s || s.type !== 2 || b.type !== 2) continue; const n = b.quaternion.vmult({ x: 0, y: 0, z: 1 }); if (n.y > 0.5) continue; const { x, y, z } = b.position; b.position.set(x - n.x * 1e5, y - n.y * 1e5, z - n.z * 1e5); b._pl = undefined; b.aabbNeedsUpdate = true; this.undo(() => { b.position.set(x, y, z); b._pl = undefined; b.aabbNeedsUpdate = true; }); }
      for (const [a, b, c, d, h] of P.flats || []) { phys.addBox(a + X, b + X, c + Z, d + Z, h); this.undo(() => phys.removeBox(a + X, b + X, c + Z, d + Z)); }
      for (const b of P.room.blockers) { phys.addBox(b.x0, b.x1, b.z0, b.z1, b.y1); this.undo(() => phys.removeBox(b.x0, b.x1, b.z0, b.z1)); } }
    this.light(P.light);
    if (g.seats) { const had = g.seats.list.splice(0); g.seats.list.push(...P.seat); this.undo(() => { g.seats.list.length = 0; g.seats.list.push(...had); }); }
    if (td) { if (td.freeLisa) td.freeLisa(); td.carriedBy = null; td.stop && td.stop(); this.put(td, 'spots', P.room.nav.sampleSpots(20, 1.6)); }
    // what's drawn, and you
    S.add(P.root); P.root.visible = true; this.undo(() => S.remove(P.root)); this.on = P; this.stand1(X + at.x, Z + at.z, at.yaw, null, at.turn);
    if (P.folk === false) this.folk.length = 0; let i = 0; for (const f of this.folk) { const a = i++ / Math.max(1, this.folk.length) * 6.283; this.stand(f.c, P.start.x + Math.sin(a) * 2.2, P.start.z + Math.cos(a) * 2.2, a + Math.PI); }      // (round about you, unless the place knows better)
    if (P.here) P.here(this);
    if (td && this.folk.length) { const l = g.cast.find(c => c.id === 'lisa'); td.place((l ? l.rag.root.x : X + P.start.x) + 0.8, (l ? l.rag.root.z : Z + P.start.z) - 0.6); td.setMode('follow'); }
  }
  // ---------------------------------------------------------------- and home
  home({ now = false, done, to, out, hold, back } = {}) {
    if (now) { this.todo = null; this.busy = false; this.dim(0); if (this.on) this.back(); if (done) done(); return true; }
    if (!this.on || this.busy) return false; this.busy = true; this.cover(() => { this.busy = false; if (this.on) this.back(to && to()); if (done) done(); }, null, { out, hold, back }); return true;
  }
  back(to = null) {
    const P = this.on, g = this.g, I = g.items, W = this.was, log = this.log || [], T = this.took; try { this.empty(T); } catch (e) { console.warn('away', e); } this.unhide(); try { if (P && P.left) P.left(this); } catch (e) { console.warn('away', e); }
    if (P && I) for (const it of I.items.slice()) if (!T.has(it)) I.remove(it);      // (anything of the place's own; the house's is all still waiting)
    this.log = null; this.on = null; for (let i = log.length - 1; i >= 0; i--) try { log[i](); } catch (e) { console.warn('away', e); }
    this.keep.clear(); this.before.clear(); this.house = []; if (!W) return; this.was = null;
    if (to) this.stand1(to.x, to.z, to.yaw, null, to.turn); else this.stand1(W.x, W.z, null, W);
    if (I) for (const it of T) if (it.dead) { const i = I.items.indexOf(it); if (i >= 0) I.items.splice(i, 1); I.queueRespawn(it.type); } else if (!it.heldBy) { const h = g.player.head; it.obj.position.set(h.x, h.y - 0.6, h.z); it.prev.copy(it.obj.position); it.vel.set(0, 0, 0); it.resting = false; } T.clear();      // (eaten while you were there: there'll be another one along. Put down there: it's at your feet)
    for (const f of this.folk) { delete f.c.stayPut; f.c._seat = null; g.onFeet(f.c, f.x, f.z, f.yaw); if (f.sat) this.sitBack(f); } this.folk = [];
    const td = g.teddy; if (td && this.dog) { td.carriedBy = null; td.place(this.dog.x, this.dog.z); td.yaw = this.dog.yaw; td.setMode('follow'); } this.dog = null;
  }

  // ---------------------------------------------------------------- people
  // somebody stood at a spot there (the place's own metres), with nothing on their mind till you tell them otherwise
  stand(c, x, z, yaw = 0) { this.g.onFeet(c, x + this.x, z + this.z, yaw); this.idle(c); c.faceYaw = yaw; }
  idle(c) { c.active = false; c.life = { k: 'none', until: 1e12 }; c.nextMove = 1e9; c.stayPut = true; }
  // home again, and back in the seat they had: already sat in it, not seen getting down into it
  sitBack(f) { const c = f.c, L = f.life, s = L && L.seat, l = this.g.life; c.seated = true; c.faceYaw = f.yaw; c._seat = f.on; c.active = f.active; c.nextMove = f.next; if (L) c.life = L; if (s) { s.who = c; if (l) L.until = l.t + Math.max(5, f.left || 0); } c._spr = c._smooth = null; c._wasSat = true; c.sitT = -9; c.rag.placeAt(f.x, f.z, f.yaw); }      // (put there again now they're sat: stood up, they're pushed out of the sofa)
  // sat down: h is how high the seat is off the ground there
  sit(c, x, z, yaw, h) { this.stand(c, x, z, yaw); x += this.x; z += this.z; c.rag.placeAt(x, z, yaw); c.seated = true; c.life = { k: 'sit', seat: { x, z, yaw, h, who: c }, sat: true, go: 0, until: 1e12 }; c._seat = { x, z, info: { h, table: 0, seat: null, front: 0 } }; }

  // you: stood at (x, z) facing yaw (null: whichever way you were facing at home), or turned by so much, looking up or down as you were
  stand1(x, z, yaw, W = null, turn = null) {
    const p = this.g.player, r = p.rig, f = this.g.room.floorAt ? this.g.room.floorAt(x, z) || 0 : 0;
    { const s = p.seat; if (s || p.seatAnim || p.sitY) { p.seat = p.seatAnim = null; r.position.y += p.sitY || 0; p.sitY = 0; if (s && p.onStand) p.onStand(s); } } if (p.hopY) { r.position.y -= p.hopY; p.hopY = 0; } p.jumpY = p.jumpV = 0;
    if (W) { r.rotation.y = W.rot; if (!this.xr) { p.flatYaw = W.yaw; p.flatPitch = W.pitch; } }
    else if (turn !== null) { if (this.xr) r.rotation.y += turn; else p.flatYaw += turn; }
    else if (this.xr) r.rotation.y += wrap(yaw - Math.atan2(-p.fwd.x, -p.fwd.z)); else { p.flatYaw = yaw - r.rotation.y; p.flatPitch = -0.08; }
    if (p.flatMode) p.camera.rotation.set(p.flatPitch, p.flatYaw, 0, 'YXZ'); r.position.y += f - (p.floorY || 0); p.floorY = f;
    r.updateMatrixWorld(true); p.camera.getWorldPosition(_v); r.position.x += x - _v.x; r.position.z += z - _v.z; r.updateMatrixWorld(true); p.camera.getWorldPosition(p.head); p.camera.getWorldDirection(p.fwd); if (p.resetHandHistory) p.resetHandHistory(); p.puSpeed = undefined;
  }
  // nothing and nobody in your hands (but for what's to be kept)
  empty(keep = null) {
    const g = this.g, p = g.player, L = g.loose;
    for (const h of p.hands) { if (h.heldPart || h.remoteGrab || h.joint) p.releaseTommy(h); if (h.held && !(keep && keep.has(h.held))) p.release(h, true); if (h.extra && !h.extra.gun) { if (p.releaseExtra) p.releaseExtra(h); h.extra = null; } h.door = null; }
    if (p.flatDrop && !(keep && p.flatHolder && keep.has(p.flatHolder.held))) p.flatDrop(); if (g.carrier && g.carrier.who) g.carrier.drop(); if (L && L.held) L.drop();
  }

  // ---------------------------------------------------------------- the light. (Sandy Bay's sun is stronger out of doors than its lamp says, and its shade has a light of its own: levels/outsun.js. So the place looks the same whichever house you've come from)
  light(l) {
    if (!l) return; const S = this.g.scene, sun = this.g.room.sun, L = []; for (const o of this.before) o.traverse(q => { if (q.isHemisphereLight || q.isAmbientLight) L.push(q); }); const hemis = L.filter(o => o.isHemisphereLight), two = hemis.length === 2, to = (o, v) => { if (o.parent) { o.parent.updateWorldMatrix(true, false); o.parent.worldToLocal(v); } o.position.copy(v); o.updateMatrixWorld(); }, col = (c, a) => { const r = c.r, g = c.g, b = c.b; this.undo(() => c.setRGB(r, g, b)); c.setRGB(...a); };
    for (const o of L) if (o.isAmbientLight) this.put(o, 'intensity', 0); for (const h of hemis) { this.put(h, 'intensity', 1); col(h.color, l.sky); col(h.groundColor, l.under); }
    if (sun) { const a = sun.position.clone(), b = sun.target.position.clone(); this.undo(() => { sun.position.copy(a); sun.target.position.copy(b); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); }); this.put(sun, 'intensity', 1); col(sun.color, two ? l.sun.map((v, i) => v / SUNNY[i]) : l.sun);
      const c = l.at || [0, 0]; to(sun.target, _w.set(this.x + c[0], 1, this.z + c[1])); _v.set(...l.dir).normalize(); to(sun, _w.set(this.x + c[0], 1, this.z + c[1]).addScaledVector(_v, 34)); }      // (Tewkes Road's sun is inside the street, which is made bigger: `to`)
    if (S.fog) { const h = _c.set(l.haze ?? 0xdfeef6); col(S.fog.color, [h.r, h.g, h.b]); this.put(S.fog, 'near', 400); this.put(S.fog, 'far', 9000); } if (S.background && S.background.isColor) { const h = _c.set(l.haze ?? 0xdfeef6); col(S.background, [h.r, h.g, h.b]); }
  }

  // ---------------------------------------------------------------- the house isn't drawn. (Only while the picture's being made: the game itself never sees anything hidden)
  hides() {
    const g = this.g, S = g.scene, K = this.keep, me = this; K.clear(); this.before.clear(); const street = new Set(); for (const o of S.children) { this.before.add(o); if (!o.isLight && o !== g.player.rig) o.traverse(q => { if (q.isLight) street.add(o); }); }
    const mine = (x, deep = 1) => { if (!x || typeof x !== 'object') return; if (x.isObject3D) { let o = x; while (o.parent && o.parent !== S) o = o.parent; if (o.parent === S) K.add(street.has(o) ? x : o); return; } if (deep < 0 || x === g || x === S || x.scene === S && deep < 1) return; const list = Array.isArray(x) || x instanceof Map || x instanceof Set ? [...x.values()] : Object.values(x); if (list.length > 400) return; for (const v of list) if (v && typeof v === 'object') { if (v.isObject3D) mine(v); else if (Array.isArray(v) || v instanceof Map || v instanceof Set) mine(v, deep - 1); } };
    for (const o of S.children) if (o.isLight || o.isCamera || /^food batch$|^headset|^comfort|pop-up|^item halos|contact/.test(o.name)) K.add(o); K.add(g.player.rig); if (g.room.sun) K.add(g.room.sun.target);
    for (const c of g.cast) { mine(c); mine(c.rag); mine(c.stick); mine(c.props); mine(c.motion); } for (const x of [g.words, g.crumbs, g.tint, g.items, g.carrier, g.teddy, g.teddy && g.teddy.body, g.teddy && g.teddy.play, g.player, g.player.reach, g.hud, this.E.pop, this.E.o.app && this.E.o.app.ui, this.E.o.zoom, g.life, g.life && g.life.habits, ...(this.E.keeps || [])]) mine(x); for (const it of this.took) K.add(it.obj); this.sort();
    const b0 = S.onBeforeRender, a0 = S.onAfterRender; this.put(S, 'onBeforeRender', function (...a) { b0.apply(S, a); me.hide(); }); this.put(S, 'onAfterRender', function (...a) { me.unhide(); a0.apply(S, a); });
  }
  // (Tewkes Road's lights are inside the street itself, so it's the rest of the street that's hidden, thing by thing: the lights stay, the same number of them, or every shader in the game would be built again)
  sort() { const H = this.house = [], lit = (o) => { let y = false; o.traverse(q => { if (q.isLight || this.keep.has(q)) y = true; }); return y; }, one = (o) => { if (o.isLight || this.keep.has(o)) return; if (o.children.length && lit(o)) for (const q of o.children) one(q); else H.push(o); }; for (const o of this.before) one(o); }
  hide() { const H = this.hid; if (H.length) this.unhide(); if (!this.on) return; for (const o of this.house) if (o.visible) { o.visible = false; H.push(o); } }
  unhide() { const H = this.hid; for (const o of H) o.visible = true; H.length = 0; }

  // ---------------------------------------------------------------- the dark
  cover(fn, hold = null, { out = OUT, hold: h = HOLD, back = BACK } = {}) {      // (hold(): true, and it stays dark)
    if (this.xr) { const T = this.todo = { fn, hold, s: 0, h, back }; this.E.o.app.comfort.blink(() => { if (this.todo !== T) return; if (hold && hold()) { T.dark = true; return; } this.todo = null; fn(); }, { out, hold: h, back }); return; }
    this.todo = { fn, hold, s: 0, t: 0, out, h, back };
  }
  dim(k) { this.k = k; if (!this.sheet) { if (!k) return; const d = this.sheet = document.createElement('div'); d.id = 'away-dark'; d.style.cssText = 'position:fixed;inset:0;background:#0b0a10;pointer-events:none;z-index:6;opacity:0;visibility:hidden'; document.body.appendChild(d); } this.sheet.style.visibility = k > 0 ? 'visible' : 'hidden'; this.sheet.style.opacity = k.toFixed(3); }
  update(dt) {
    const T = this.todo; if (T && T.dark) { this.E.o.app.comfort.cut({ hold: T.hold() ? 0.3 : T.h, back: T.back }); if ((T.s += dt) > LONG || !T.hold()) { this.todo = null; T.fn(); } }
    if (T && T.t !== undefined) { T.t += dt; if (T.t < T.out) this.dim(T.t / T.out); else if (T.fn && T.hold && T.hold() && (T.s += dt) < LONG) { this.dim(1); T.t = T.out; } else if (T.fn) { this.dim(1); const f = T.fn; T.fn = null; T.t = T.out; f(); } else if (T.t > T.out + T.h) { const k = 1 - (T.t - T.out - T.h) / T.back; this.dim(Math.max(0, k)); if (k <= 0) this.todo = null; } }
    if (this.on && this.E.calm) this.home({ now: true });
  }
  dispose() { this.home({ now: true }); if (this.sheet) { this.sheet.remove(); this.sheet = null; } this.places.length = 0; this.keep.clear(); this.before.clear(); this.house = []; }
}
const _c = new THREE.Color();
