// TEDDY: the Cahalanes' poodle (Lisa's baby). In both houses, in every mode.
//
// What he looks like and how he moves is teddybody.js (Tommy's own model of him); how you play with him is teddyplay.js. This is what he
// thinks, where he goes, and which pose goes with it.
//
// WHAT HE DOES (think()): follows Lisa about (just behind her, to one side); now and then wanders off round the house
// or out into the garden to sniff about (Lisa: "Where's Teddy? TEDDY!", and she goes looking; finding him she gives him
// a kiss); goes for food on the floor and eats it (never chocolate or anything with raisins in: Lisa shouts); begs at
// the dinner table or the kitchen (Lisa gives him some of hers); begs at you if you're holding food; comes to Lisa for
// a kiss (she bends down, he stands up, a heart pops); fetches Michael's stick if it's landed a long way from him.
// He follows the level's nav grid round the furniture and is pushed out of it (room.blockers); he never blocks you:
// he steps out of your way. You can't hit him or throw him: a tap on him (or a VR hand on him) is a pet.
import * as THREE from 'three';
import { later } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import { FLOOR } from '../ragdoll.js';
import { nearBlockers } from '../perf.js';
import { FOODS } from '../config.js';
import { blobTex } from '../textures.js';
import { Body, startTeddy } from './teddybody.js';
import { Play } from './teddyplay.js';
import { Voice } from './teddyvoice.js';
startTeddy();      // (on his way as soon as the page is)

const TAU = Math.PI * 2;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const floorAt = (x, z) => (FLOOR.at ? FLOOR.at(x, z) : 0);
const rnd = (a, b) => a + Math.random() * (b - a);
// what a dog mustn't have (chocolate, and anything with raisins in), and what isn't food at all
const NOT_FOR_DOGS = new Set(['qstreet', 'celebration', 'choc', 'selectbox', 'minihero', 'nantub', 'celebtub', 'mincepie', 'pudding']);

// a heart that pops up (a petting, a kiss)
let heartTex = null;
function makeHeartTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.translate(64, 70); g.scale(1, 1);
  const path = () => { g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-58, -2, -36, -56, 0, -26); g.bezierCurveTo(36, -56, 58, -2, 0, 38); g.closePath(); };
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 8; path(); g.fillStyle = '#ff2d55'; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 6; g.strokeStyle = '#ffffff'; path(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-18, -18, 10, 6, -0.6, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------------------
// Teddy
// ---------------------------------------------------------------------------
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
export class Teddy {
  constructor(g) {
    this.g = g; const { scene, room } = g; this.room = room; this.scene = scene;
    const body = this.body = new Body(); this.root = body.root; scene.add(this.root);
    const blob = this.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.75 }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006; blob.scale.set(0.8, 1.3, 1); this.root.add(blob);
    // hearts
    heartTex = heartTex || makeHeartTex();
    this.hearts = []; for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 13; s.visible = false; s.userData.t = 9; scene.add(s); this.hearts.push(s); }
    // where he is, which way he's facing, how fast he's going
    this.x = 0; this.z = 0; this.yaw = 0; this.vx = 0; this.vz = 0; this.speed = 0; this.ph = 0; this.t = Math.random() * 10;
    this.at = { x: 0, y: 0, z: 0, yaw: 0, speed: 0, lean: 0, held: false, eye: null, floor: (x, z) => { const a = this.at, s = Math.sin(a.yaw) * 0.035, c = Math.cos(a.yaw) * 0.035; return clamp(Math.max(floorAt(x, z), floorAt(x + s, z + c), floorAt(x - s * 0.5, z - c * 0.5)), a.y - 0.17, a.y + 0.17); } };      // (what his body's told: where he is, and what's under each paw: the higher of its heel and toe, so half on a step it's on top of it, not in it)
    this.look = new THREE.Vector3(); this.lookT = 0; this.lookAt = null; this.actT = rnd(4, 9); this.lieT = 0; this.wagPh = 0;
    this.mode = 'follow'; this.modeT = 0; this.idle = 'stand'; this.idleT = 3; this.stillT = 0;
    this.goal = null; this.back = false; this.spin = 0; this.goalV = new THREE.Vector2();      // (back: going backwards; spin: round and round on the spot)
    this.path = null; this.pathGoal = new THREE.Vector2(1e9, 1e9); this.repathT = 0; this.wantSpeed = 0; this.arriveR = 0.3;
    this.face = null; this.faceV = new THREE.Vector2();
    this.kissT = rnd(25, 45); this.wanderT = rnd(55, 90); this.begT = rnd(70, 110); this.foodT = 0; this.petCool = 0; this.lineCool = 0; this.wagK = 0.5; this.happyT = 0; this.petT = 0;
    this.probe = { t: 0, x: 0, z: 0 };
    this.ignored = [null, null, null, null, null, null, null, null]; this.ignoreI = 0;
    // places to wander off to: spread-out spots round the house and garden
    this.spots = room.nav ? room.nav.sampleSpots(70, 1.6) : (room.tommySpots || []).slice();
    const lisa = this.lisa(); const p0 = lisa ? this.ownerPos(_v) : _v.set(room.start.x, 0, room.start.z);
    this.place(p0.x + 0.6, p0.z + 0.4);
    // (his mouth goes with his bark, whoever it was that made him bark)
    // (and it's a real dog's bark, once it's been fetched: teddyvoice.js)
    const say = g.sfx; this.voice = new Voice(this, say); g.sfx = (n, at, v) => { if (at && (n === 'bark' || n === 'munch') && Math.abs(at.x - this.x) < 0.6 && Math.abs(at.z - this.z) < 0.6) { if (n === 'bark') return this.voice.say('bark', Math.min(1.1, (v ?? 1) * 2.2)); if (body.name !== 'eat') body.act('chew', { dur: 0.6, again: true }); } return say(n, at, v); };
    this.play = new Play(this);
    this.pose(0, true);
  }
  // Lisa (or you, if you're Lisa)
  lisa() { return this.g.who('lisa'); }
  get meLisa() { return this.g.me === 'lisa'; }
  ownerPos(out) { const l = this.lisa(); if (l) { const r = l.rag; if (r.mode === 'ragdoll') return l.rag.pos('pelvis', out).setY(0); return out.set(r.root.x, 0, r.root.z); } const h = this.g.player.head; return out.set(h.x, 0, h.z); }
  ownerYaw() { const l = this.lisa(); if (l) return l.rag.yaw; const f = this.g.player.fwd; return Math.atan2(f.x, f.z); }
  place(x, z) {
    const nav = this.room.nav; if (nav) { const k = nav.nearestFree(x, z); if (k >= 0) { const c = nav.center(k); if (Math.hypot(c.x - x, c.y - z) > 0.2) { x = c.x; z = c.y; } } }
    this.x = x; this.z = z; this.path = null;
  }
  get pos() { return _u.set(this.x, floorAt(this.x, this.z), this.z); }
  // his head (world), for hearts, petting, eating
  headPos(out) { return this.body.at('head', 0, 0.425, 0.245, out); }
  mouthPos(out) { this.mouthT = this.t; return this.body.at('head', 0, 0.338, 0.352, out); }      // (asked for every picture while he's got something in it: he holds it a bit open)

  // ---------------- what he's up to ----------------
  floorAt(x, z) { return floorAt(x, z); }
  setMode(m) { if (m !== 'play' && this.play && this.mode === 'play') { this.mode = m; this.play.stop(); } else if (this.play && m === 'nhPlay') this.play.lose(); this.mode = m; this.modeT = 0; this.goal = null; this.face = null; this.path = null; this.pathGoal.set(1e9, 1e9); }
  goTo(x, z, speed, arrive = 0.3) { if (!this.goal) this.goal = this.goalV; this.goal.set(x, z); this.wantSpeed = speed; this.arriveR = arrive; }
  stop() { this.goal = null; this.wantSpeed = 0; }
  distTo(x, z) { return Math.hypot(x - this.x, z - this.z); }
  lisaSay(bank, pri = 3) {
    if (this.meLisa) return false; const l = this.lisa(); if (!l || l.down || this.lineCool > 0) return false;
    if (l.headPos(_w).distanceTo(this.g.player.head) > 13) return false;
    const ok = l.say(bank, pri); if (ok) this.lineCool = 6; return ok;
  }
  // can he use Lisa for a kiss / a search? (stood about, not sat, not in someone else's game: Fling has everyone queued)
  lisaFree(l) { return l && !this.meLisa && this.g.modeId !== 'fling' && l.active && l.state === 'idle' && !l.seated && !l.down && !l.talkIn && l.rag.mode === 'anim'; }
  claimLisa(l) { if (this.claimed) return; this.claimed = { c: l, active: l.active }; l.active = false; }
  freeLisa() { const cl = this.claimed; if (!cl) return; const l = cl.c; l.active = cl.active; l.faceYaw = null; l.stoopK = 0; l.lookOverride = null; l.nextMove = rnd(2, 5); this.claimed = null; }

  think(dt) {
    const g = this.g, l = this.lisa(), O = this.ownerPos(_v), oyaw = this.ownerYaw(), dO = this.distTo(O.x, O.z);
    this.modeT += dt; this.lineCool -= dt; this.petCool -= dt;
    if (this.claimed && (this.claimed.c.down || this.claimed.c.seated)) { this.freeLisa(); if (this.mode === 'kiss' || this.mode === 'found') this.setMode('follow'); }
    // a stick on the floor a long way from Michael: he fetches it
    const mi = g.who('michael'), st = mi && mi.stick;
    if (st && st.mode === 'waitFetch' && this.mode !== 'fetch' && this.mode !== 'kiss' && st.waitT > 0.8) { this.setMode('fetch'); this.fetchState = 'go'; this.fetchLimit = 10 + this.distTo(st.mesh.position.x, st.mesh.position.z) / 1.3; }
    // food on the floor nearby (every half a second, a look round)
    if ((this.foodT -= dt) <= 0 && (this.mode === 'follow' || this.mode === 'wander' || this.mode === 'beg')) { this.foodT = 0.5; const it = this.floorFood(); if (it) { this.setMode('food'); this.food = it; this.sniffedNo = null; } }
    switch (this.mode) {
      case 'follow': {
        // a spot just behind her, to one side
        const s = Math.sin(oyaw), c = Math.cos(oyaw), side = this.sideK ?? (this.sideK = Math.random() < 0.5 ? 1 : -1);
        const fx = O.x - s * 0.55 + c * 0.45 * side, fz = O.z - c * 0.55 - s * 0.45 * side;
        const df = this.distTo(fx, fz);
        if (this.goal) { if (df < 0.25 || (dO < 0.9 && df < 0.7)) this.stop(); else this.goTo(fx, fz, df > 3 ? 1.7 : df > 1.4 ? 1.05 : 0.6, 0.22); }
        else if (df > 1.0 && dO > 1.1) this.goTo(fx, fz, df > 3 ? 1.7 : 1.0, 0.22);
        if (!this.goal) { this.face = this.faceV.set(O.x, O.z); this.idleTick(dt); }
        // now and then: off for a sniff about, to beg, to Lisa for a kiss, to you if you've got food
        const held = this.heldFood();
        const ph = g.player.head;
        if (held && !held.dead && FOODS[held.type] && !held.def.prop && Math.hypot(ph.x - this.x, ph.z - this.z) < 2.6) { this.setMode('begYou'); break; }
        this.kissT -= dt; this.wanderT -= dt; this.begT -= dt;
        if (this.kissT <= 0 && dO < 3) { if (this.meLisa || this.lisaFree(l)) { this.kissT = rnd(45, 80); this.setMode('kiss'); this.kissState = 'go'; break; } this.kissT = rnd(4, 8); }
        if (this.wanderT <= 0) { this.wanderT = rnd(60, 110); const sp = this.pickWander(O); if (sp) { this.setMode('wander'); this.wspot = sp; this.atSpot = false; this.sniffT = 0; this.lostT = 0; this.wleft = Math.random() < 0.5 ? 2 : 1; break; } }
        if (this.begT <= 0) { this.begT = rnd(70, 120); const b = this.begSpot(); if (b) { this.setMode('beg'); this.bspot = b; break; } }
        break; }
      case 'wander': {
        const sp = this.wspot;
        if (this.atSpot) { this.stop(); this.idle = 'sniff'; this.sniffT = (this.sniffT || 0) + dt;
          if (this.sniffT > this.sniffFor) { this.atSpot = false; this.sniffT = 0; if (--this.wleft > 0) { const n = this.pickWander(O); if (n) this.wspot = n; } else this.setMode('follow'); } }
        else { this.goTo(sp.x, sp.y, 0.75, 0.35); if (this.distTo(sp.x, sp.y) < 0.45 || this.modeT > 40) { this.atSpot = true; this.sniffFor = rnd(4, 9); } }
        // Lisa notices he's gone (a long way off, or in the garden while she's in the house)
        this.lostT = (this.lostT || 0) + ((dO > 7 || (this.room.indoors && !!this.room.indoors(O.x, O.z) !== !!this.room.indoors(this.x, this.z) && dO > 3)) ? dt : 0);
        if (this.lostT > 3 && !this.searching && l && !this.meLisa) { this.lostT = -999; if (this.lisaFree(l)) { this.claimLisa(l); this.searching = { t: 0, walkT: 0 }; } this.lisaSay('teddyLost', 4); }
        break; }
      case 'food': {
        const it = this.food;
        if (!it || it.dead || it.heldBy || !it.resting) { this.food = null; this.setMode('follow'); break; }
        const no = NOT_FOR_DOGS.has(it.type), d = this.distTo(it.pos.x, it.pos.z);
        if (this.eatT == null) {
          if (d > 0.36 && !(this.modeT > 5 && d < 0.6)) { this.goTo(it.pos.x - Math.sin(this.yaw) * 0.24, it.pos.z - Math.cos(this.yaw) * 0.24, d > 2 ? 1.5 : 0.8, 0.08); if (this.modeT > 10) { this.skip(it); this.setMode('follow'); } }
          else { this.stop(); this.face = this.faceV.set(it.pos.x, it.pos.z); this.eatT = 0; if (no) { this.lisaSay('teddyNo', 4); } }
        } else {
          this.eatT += dt; this.idle = no ? 'sniff' : 'eat';
          if (no) { if (this.eatT > 1.6) { this.skip(it); this.eatT = null; this.setMode('follow'); } break; }
          if (this.eatT > 0.3 && ((this.eatT * 3.2) | 0) !== this.chompN) { this.chompN = (this.eatT * 3.2) | 0; g.sfx('munch', it.pos, 0.45); this.mouthPos(_w); g.crumbs && g.crumbs.burst(_w.clone(), ['#d9a05b', '#8a5a2a', '#f2d8a0'], 5, 0.5); }
          if (this.eatT > 2.2) { this.foodT = rnd(20, 35); g.items.remove(it); g.items.queueRespawn(it.type); g.sfx('gulp', it.pos, 0.5); this.happyT = 2; this.eatT = null; this.food = null;
            if (l && l.pos.distanceTo(_w.set(this.x, 0.8, this.z)) < 9) this.lisaSay('teddyAte', 3);
            this.setMode('follow'); }
        }
        break; }
      case 'beg': {     // at the dinner table or the kitchen: sat up, eyes on the food
        const b = this.bspot;
        if (this.distTo(b.x, b.z) > 0.4 && this.modeT < 15) { this.goTo(b.x, b.z, 1.0, 0.3); break; }
        this.stop(); this.idle = 'beg'; this.face = this.faceV.set(b.fx, b.fz);
        if (l && !this.fedHere && l.pos.distanceTo(_w.set(this.x, l.pos.y, this.z)) < 3.5 && this.modeT > 2) { this.fedHere = true; this.lisaSay('teddyFed', 3); this.feedT = 1.2; }
        if (this.feedT != null && (this.feedT -= dt) <= 0) { this.feedT = null; this.happyT = 2.5; g.sfx('munch', this.pos, 0.5); this.mouthPos(_w); g.crumbs && g.crumbs.burst(_w.clone(), ['#c88a4a', '#f2d8a0', '#7a4a22'], 8, 0.6); }
        if (this.modeT > 12) { this.fedHere = false; this.setMode('follow'); }
        break; }
      case 'begYou': {   // you've got food: sat at your feet, looking up at you
        const ph = g.player.head, held = this.heldFood(), d = this.distTo(ph.x, ph.z);
        if (!held || held.dead || d > 4 || this.modeT > 20) { this.setMode('follow'); break; }
        const low = this.play.eyeing > 0 && this.play.roam && this.distTo(held.pos.x, held.pos.z) > 0.42; if (low) this.goTo(held.pos.x, held.pos.z, 0.7, 0.38); else if (d > 0.75) this.goTo(ph.x, ph.z, 1.0, 0.7); else { this.stop(); this.idle = 'beg'; this.face = this.faceV.set(ph.x, ph.z); }
        break; }
      case 'kiss': {
        if (!this.meLisa && (!l || l.down)) { this.freeLisa(); this.setMode('follow'); break; }
        if (!this.meLisa && !this.claimed) { if (this.lisaFree(l)) this.claimLisa(l); else { this.setMode('follow'); break; } }
        const s = Math.sin(oyaw), c = Math.cos(oyaw), kx = O.x + s * 0.36, kz = O.z + c * 0.36;
        if (this.kissState === 'go') {
          if (!this.meLisa) l.faceYaw = Math.atan2(this.x - O.x, this.z - O.z);
          if (this.distTo(kx, kz) > 0.12 && this.modeT < 7) this.goTo(kx, kz, 1.0, 0.08);
          else { this.stop(); this.kissState = 'kiss'; this.kissK = 0; this.kissed = false; }
        } else {
          this.kissK += dt; this.face = this.faceV.set(O.x, O.z); this.idle = 'up';
          if (!this.meLisa) { l.faceYaw = Math.atan2(this.x - O.x, this.z - O.z); l.lookOverride = 0;
            const want = this.kissK < 1.9 ? 1 : 0; l.stoopK = (l.stoopK || 0) + (want - (l.stoopK || 0)) * Math.min(1, dt * 4); }
          if (!this.kissed && this.kissK > 0.85) { this.kissed = true; this.headPos(_w); _w.y += 0.12; this.heart(_w); g.sfx('kiss', _w, 0.8); this.happyT = 3;
            if (this.searchFound) { this.searchFound = false; this.lisaSay('teddyFound', 4); later(() => this.lisaSay('teddyKiss', 4), 2600); } else this.lisaSay('teddyKiss', 4); this.lineCool = 0; }
          if (this.kissK > 1.9) this.idle = 'wiggle';
          if (this.kissK > 2.8) { this.freeLisa(); this.setMode('follow'); }
        }
        break; }
      case 'fetch': {
        if (!mi || !st) { this.setMode('follow'); break; }
        if (this.fetchState === 'go') {
          if (st.mode !== 'waitFetch') { this.setMode('follow'); break; }
          const sp = st.mesh.position;
          // the nearest bit of the stick (the middle, either end)
          let bd = 1e9; for (const k of STICK_BITS) { _s.set(0, -st.shaftL * k, -0.04).applyQuaternion(st.mesh.quaternion).add(sp); const dd = this.distTo(_s.x, _s.z); if (dd < bd) { bd = dd; _w.copy(_s); } }
          if (this.distTo(_w.x, _w.z) > 0.42 && this.modeT < this.fetchLimit) this.goTo(_w.x, _w.z, 1.6, 0.3);
          else if (this.modeT >= this.fetchLimit) { this.setMode('follow'); }
          else { this.stop(); st.mode = 'teddy'; this.fetchState = 'bring'; this.modeT = 0; { const mp = mi.rag.root; this.bringLimit = 12 + this.distTo(mp.x, mp.z); } g.sfx('bell', this.pos, 0.25); }
        } else {
          const mp = mi.rag.mode === 'ragdoll' ? mi.pos : mi.rag.root, d = this.distTo(mp.x, mp.z);
          if (d > 0.7 && this.modeT < this.bringLimit) this.goTo(mp.x, mp.z, 1.3, 0.6);
          else if (!mi.down && mi.state !== 'walk') { this.stop(); this.face = this.faceV.set(mp.x, mp.z); this.happyT = 2; st.fromTeddy();
            if (mi.banks && mi.banks.stickFetch && mi.headPos(_w).distanceTo(g.player.head) < 13) mi.say('stickFetch', 4); this.setMode('follow'); }
          else if (this.modeT >= this.bringLimit) { st.mode = 'fall'; st.vel.set(0, 0, 0); st.spin.set(0, 0, 0); st.t = 0; st.landed = null; this.setMode('follow'); }
        }
        break; }
      case 'pet': break;
      case 'play': this.play.think(dt); break;
    }
    // Lisa looking for him
    if (this.searching) { const s = this.searching; s.t += dt; s.walkT -= dt;
      if (!this.claimed || l.down) { this.searching = null; }
      else if (this.distTo(O.x, O.z) < 1.7) { this.searching = null; this.searchFound = true; this.lostT = 0; this.setMode('kiss'); this.kissState = 'go'; }
      else if (s.t > 35) { this.searching = null; this.freeLisa(); }
      else if (s.walkT <= 0 && l.state === 'idle') { s.walkT = 1.5; l.goTo(this.x, this.z, 1.2); } }
    // back by himself after a wander: she spots him
    if (this.mode === 'follow' && this.lostT < 0 && dO < 2.5) { this.lostT = 0; if (!this.searchFound) this.lisaSay('teddyFound', 3); }
  }
  // what you've got in your hand (phone/computer: the one you're holding; VR: either hand)
  heldFood() { const p = this.g.player; if (p.flatMode && p.flatHolder) return p.flatHolder.held; for (const h of p.hands) if (h.held) return h.held; return null; }
  skip(it) { this.ignored[this.ignoreI++ % this.ignored.length] = it; }      // (food he's given up on: chocolate, out of reach)
  idleTick(dt) {
    this.idleT -= dt; this.stillT += dt;
    if (this.idleT <= 0) { const r = Math.random();
      this.idle = this.stillT > 25 && r < 0.45 ? 'lie' : r < 0.3 ? 'sniff' : r < 0.62 ? 'sit' : 'stand';
      this.idleT = this.idle === 'lie' ? rnd(10, 20) : rnd(3.5, 8); }
  }
  pickWander(O) {
    const sp = this.spots; if (!sp.length) return null;
    const ind = this.room.indoors, garden = ind && Math.random() < 0.45;
    let best = null, bs = -1e9;
    for (let i = 0; i < 14; i++) { const s = sp[(Math.random() * sp.length) | 0], d = Math.hypot(s.x - O.x, s.y - O.z);
      let sc = Math.min(d, 12) + Math.random() * 3; if (d < 4.5) sc -= 20; if (ind && !!ind(s.x, s.y) === !garden) sc += 6;
      if (sc > bs) { bs = sc; best = s; } }
    return best;
  }
  begSpot() {
    const r = this.room, opts = [];
    const tb = r.dinner && r.dinner.table; if (tb) { const w = (tb.w || 1.4) / 2, d = (tb.d || 0.9) / 2; for (const [ox, oz] of [[w + 0.35, 0], [-w - 0.35, 0], [0, d + 0.35], [0, -d - 0.35]]) opts.push({ x: tb.x + ox, z: tb.z + oz, fx: tb.x, fz: tb.z }); }
    const k = r.kitchen && (r.kitchen.counter || r.kitchen.island); if (k) opts.push({ x: k.x, z: k.z, fx: k.x, fz: k.z, snap: true });
    if (!opts.length) return null;
    const o = opts[(Math.random() * opts.length) | 0];
    if (r.nav) { const n = r.nav.nearestFree(o.x, o.z); if (n < 0) return null; const c = r.nav.center(n); o.x = c.x; o.z = c.y; }
    return o;
  }
  floorFood() {
    const its = this.g.items.items; let best = null, bd = 7;
    for (const it of its) { if (it.dead || it.heldBy || !it.resting || this.ignored.includes(it) || !it.def || it.def.prop || it.def.drink || it.def.cracker) continue;
      const p = it.pos; if (p.y - floorAt(p.x, p.z) > 0.12) continue;
      const d = this.distTo(p.x, p.z); if (d < bd) { bd = d; best = it; } }
    return best;
  }

  // ---------------- moving: along the nav grid, out of the furniture, out of your way ----------------
  move(dt) {
    if (this.spin) { this.yaw = wrap(this.yaw + this.spin * dt); this.speed += (0.7 - this.speed) * Math.min(1, dt * 9); this.x += Math.sin(this.yaw) * this.speed * dt; this.z += Math.cos(this.yaw) * this.speed * dt; this.stillT = 0; this.constrain(); return; }
    const nav = this.room.nav, turn = this.back ? Math.PI : 0; let tx = 0, tz = 0, want = 0;
    if (this.goal && this.petT <= 0) {
      const G = this.goal, dG = this.distTo(G.x, G.y);
      if (dG <= this.arriveR) this.stop();
      else {
        this.repathT -= dt;
        if (nav && (!this.path || (this.repathT <= 0 && Math.hypot(G.x - this.pathGoal.x, G.y - this.pathGoal.y) > 0.6)) && !nav.busy) {
          this.repathT = 0.7; this.pathGoal.copy(G);
          this.path = nav.clear(_v2a.set(this.x, this.z), G) ? null : nav.path(this.x, this.z, G.x, G.y); this.pathI = 0;
          if (!this.path) this.path = [G.clone()];
        }
        let wp = G;
        if (this.path && this.path.length) { while (this.pathI < this.path.length - 1 && Math.hypot(this.path[this.pathI].x - this.x, this.path[this.pathI].y - this.z) < 0.22) this.pathI++; wp = this.path[Math.min(this.pathI, this.path.length - 1)]; if (this.pathI >= this.path.length - 1) wp = G; }
        tx = wp.x - this.x; tz = wp.y - this.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        want = Math.min(this.wantSpeed, Math.max(0.35, dG * 1.6));
        // (turning a long way: slow, turn, then go)
        const dy = Math.abs(wrap(Math.atan2(tx, tz) + turn - this.yaw)); if (dy > 1.3) want *= 0.35;
        // stuck? a nudge and a fresh route
        this.probe.t += dt; if (this.probe.t > 1.4) { if (Math.hypot(this.x - this.probe.x, this.z - this.probe.z) < 0.12) { this.path = null; this.x += rnd(-0.06, 0.06); this.z += rnd(-0.06, 0.06); this.stuckN = (this.stuckN || 0) + 1; if (this.stuckN > 4) { this.stuckN = 0; this.stop(); if (this.play.doing === 'game') this.play.F.jam = true; else if (this.mode !== 'follow') this.setMode('follow'); } } else this.stuckN = 0; this.probe.t = 0; this.probe.x = this.x; this.probe.z = this.z; }
      }
    }
    // speed eased (a dog gets going quickly and stops quickly)
    const k = 1 - Math.exp(-dt * (want > this.speed ? 5 : 7));
    this.speed += (want - this.speed) * k;
    if (want > 0) { const ty = Math.atan2(tx, tz) + turn; this.yaw += wrap(ty - this.yaw) * Math.min(1, dt * 7); }
    else if (this.face) { const ty = Math.atan2(this.face.x - this.x, this.face.y - this.z), dy = wrap(ty - this.yaw); if (Math.abs(dy) > 0.15) this.yaw += dy * Math.min(1, dt * 3.5); }
    let sp = this.speed; if (sp < 0.01) sp = 0;
    if (turn) sp = -sp; this.vx = Math.sin(this.yaw) * sp; this.vz = Math.cos(this.yaw) * sp;
    this.x += this.vx * dt; this.z += this.vz * dt;
    if (want > 0 || this.speed > 0.05) this.stillT = 0;
    // out of your way, and out of everyone else's (he steps aside; you never bump into him)
    const ph = this.g.player.head; this.shove(ph.x, ph.z, 0.42, dt);
    for (const c of this.g.cast) { if (c.rag.mode === 'ragdoll') continue; const rt = c.rag.root; this.shove(rt.x, rt.z, c === this.claimed?.c ? 0.3 : 0.34, dt); }
    this.constrain();
  }
  shove(x, z, r, dt) { const dx = this.x - x, dz = this.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { const p = Math.min(r - d, dt * 2.5 + (r - d) * 0.3); this.x += dx / d * p; this.z += dz / d * p; } }
  constrain() {
    const b = this.room.bounds; if (b) { this.x = clamp(this.x, b.x0 + 0.2, b.x1 - 0.2); this.z = clamp(this.z, b.z0 + 0.2, b.z1 - 0.2); }
    const pad = 0.13;
    for (const k of nearBlockers(this.room, this.x, this.z)) {
      if (this.x > k.x0 - pad && this.x < k.x1 + pad && this.z > k.z0 - pad && this.z < k.z1 + pad) {
        const dl = this.x - (k.x0 - pad), dr = (k.x1 + pad) - this.x, dn = this.z - (k.z0 - pad), df = (k.z1 + pad) - this.z, mn = Math.min(dl, dr, dn, df);
        if (mn > 0.4) continue;      // (deep inside something: a flat blocker he walks over, or a bad spot: let the nav grid sort it)
        if (mn === dl) this.x = k.x0 - pad; else if (mn === dr) this.x = k.x1 + pad; else if (mn === dn) this.z = k.z0 - pad; else this.z = k.z1 + pad;
      }
    }
  }

  // ---------------- the pose ----------------
  // which pose goes with what he's up to, what he's looking at and how he's feeling: his body does the rest
  pose(dt, snap = false) {
    const B = this.body, W = B.want, sp = this.speed, t = this.t, held = !!this.carriedBy || this.play.holding;
    this.happyT -= dt; this.petT -= dt; const happy = this.happyT > 0 || this.petT > 0;
    let idle = this.goal && sp > 0.05 ? 'move' : this.petT > 0 && this.idle !== 'sit' && this.idle !== 'lie' ? 'wiggle' : this.idle; if (sp > 0.12) idle = 'move';
    // (lying down turns into flat out, then curled up asleep, if nobody disturbs him; getting up again he has a stretch or a shake)
    this.lieT = idle === 'lie' ? this.lieT + dt : 0; if (idle !== 'lie' && this.curPose === 'lie' && !held) { this.up = this.lieWas > 8 ? 1 : 0; } this.lieWas = this.lieT || this.lieWas;
    if (this.up && idle === 'stand' && sp < 0.05) { this.up = 0; B.act(Math.random() < 0.6 ? 'stretch' : 'shake'); }
    this.curPose = idle; const P = this.play.pose; W.pose = P || (idle === 'wiggle' || idle === 'move' ? 'stand' : idle === 'lie' ? (this.lieT > 16 ? 'curl' : this.lieT > 7 ? 'rest' : 'lie') : idle);
    // the tail: up and wagging, faster when he's happy
    this.wagK += ((happy ? 1 : idle === 'lie' ? 0.1 : idle === 'move' ? 0.42 : idle === 'beg' || idle === 'up' ? 0.7 : 0.3) - this.wagK) * Math.min(1, dt * 3); W.happy = clamp(this.wagK, 0, 1); W.wag = null;
    // his mouth: open a bit round whatever's in it; tongue out when he's been running about, or he's pleased
    const full = this.t - (this.mouthT ?? -9) < 0.12 && this.mode !== 'food' && this.mode !== 'follow' || this.play.mouthful || this.play.F.has; this.puff = clamp((this.puff || 0) + dt * (sp > 1.4 ? 0.3 : sp > 0.7 ? 0.05 : -0.12), 0, 1);
    W.mouth = full ? 0.32 : 0; W.pant = full || this.play.F.shutUp || idle === 'sniff' || idle === 'eat' || W.pose === 'curl' || W.pose === 'rest' ? 0 : clamp(Math.max(this.puff * 1.6 - 0.25, happy ? 0.7 : 0, idle === 'beg' ? 0.35 : 0), 0, 1);
    W.ears = this.play.F.on ? (this.play.F.w.x ? 0.75 : 0.5) : idle === 'beg' || idle === 'up' ? 0.5 : happy ? -0.1 : 0; W.sniff = (this.mode === 'wander' && sp < 1 || this.nose && sp < 1.6) && idle === 'move' ? 0.5 : 0; W.lids = this.play.lids; W.lean = this.play.lean; W.leanY = this.play.leanY;
    this.lookAbout(dt, idle); this.fidget(dt, idle, held, happy);
    // where he stands: halfway between what's under his front paws and what's under his back ones, tipped to match (over a kerb or up a step his
    // front end goes first, and each paw's on its own bit of floor). A bigger drop than he could stand across isn't a step
    const A = this.at, f0 = floorAt(this.x, this.z), hx = Math.sin(this.yaw) * 0.17, hz = Math.cos(this.yaw) * 0.17, near = (f) => Math.abs(f - f0) < 0.2 ? f : f0, ff = near(floorAt(this.x + hx, this.z + hz)), fb = near(floorAt(this.x - hx, this.z - hz)); let fy = (ff + fb) / 2 - Math.abs(ff - fb) * 0.2;      // (a little lower across a step, so the back ones reach)
    const flat = idle !== 'move' && idle !== 'stand' && idle !== 'wiggle' && idle !== 'sniff' && idle !== 'eat' || !!P, lean = flat ? 0 : -Math.atan2(ff - fb, 0.34); if (flat) fy = Math.max(f0, ff, fb); this.slope = snap ? lean : (this.slope || 0) + (lean - (this.slope || 0)) * (1 - Math.exp(-dt * 12));
    const was = this.root.position; if (!snap && was.y > fy && Math.hypot(was.x - this.x, was.z - this.z) < 0.5) fy = clamp(fy, was.y - dt * 1.6, was.y + dt * 2.2);
    A.x = this.x; A.y = fy; A.z = this.z; A.yaw = this.yaw; A.speed = this.back ? -sp : sp; A.lean = this.slope; A.held = held; A.eye = this.g.player.head; if (snap) B.snap = true; if (this.play.holding) this.play.where(A); else if (held) A.y = this.inArms; this.blob.visible = !held; B.step(dt, A);
    const u = B.name === 'situp' ? 1 : 0, bk = this.blobK || 0; if (bk !== u) { this.blobK = Math.abs(u - bk) < 0.01 ? u : bk + (u - bk) * Math.min(1, dt * 7); this.blob.position.z = -0.17 * this.blobK; this.blob.scale.y = 1.3 - 0.6 * this.blobK; }      // (sat up on his haunches: his shadow's under them)
  }
  // who or what he's got his eye on: whoever's got the food, you when you're close, Lisa, or nobody in particular
  lookAbout(dt, idle) {
    const W = this.body.want, L = this.look, ph = this.g.player.head; if (this.play.look || this.nose) { W.look = this.play.look || this.nose; W.lookK = 1; return; }      // (nose: something on the ground he's following: extras/dig.js)
    if ((this.lookT -= dt) <= 0) { this.lookT = rnd(1.6, 4.5); const d = Math.hypot(ph.x - this.x, ph.z - this.z), l = this.lisa(), r = Math.random(); this.eyes = d < 2.4 && r < 0.62 ? 'you' : l && !l.down && r < 0.85 && Math.hypot(l.rag.root.x - this.x, l.rag.root.z - this.z) < 3.5 ? 'lisa' : null; }
    let e = this.eyes; if (this.face && this.distTo(ph.x, ph.z) < 3 && Math.hypot(this.face.x - ph.x, this.face.y - ph.z) < 0.4) e = 'you'; if (this.mode === 'kiss' && !this.meLisa) e = 'lisa'; if (this.petT > 0) e = 'you'; if (idle === 'move' && this.mode !== 'nhRun') e = null;
    if (e === 'you') { const h = this.heldFood(); if (h && !h.dead && h.obj && (this.mode === 'begYou' || this.mode === 'nhPlay')) L.copy(h.pos); else L.copy(ph); } else if (e === 'lisa') { const l = this.lisa(); if (l && !l.down) l.headPos(L); else e = null; } W.look = e ? L : null; W.lookK = e === 'lisa' ? 0.8 : 1;
  }
  // the little things dogs do when nothing's going on
  fidget(dt, idle, held, happy) {
    if (idle === 'move' || held || this.play.busy || this.mode === 'nhPlay' || this.mode === 'nhRun' || this.mode === 'kiss' || this.mode === 'food') { this.actT = Math.max(this.actT, 1.5); return; } if ((this.actT -= dt) > 0) return;
    this.actT = rnd(5, 13); const B = this.body, r = Math.random(), you = this.eyes === 'you', p = B.want.pose;
    if (p === 'curl' || p === 'rest') return; if (p === 'lie') { B.act(r < 0.4 ? 'yawn' : r < 0.8 ? 'lick' : 'sneeze'); return; } if (p === 'sit') { B.act(you && r < 0.45 ? 'tilt' : r < 0.6 ? 'scratch' : r < 0.8 ? 'lick' : 'yawn'); return; }
    if (p === 'beg') { B.act(r < 0.6 ? 'tilt' : 'lick'); return; } if (p === 'stand' && !happy) B.act(you && r < 0.4 ? 'tilt' : r < 0.6 ? 'shake' : r < 0.78 ? 'stretch' : r < 0.9 ? 'lick' : 'sneeze'); else if (p === 'sniff' && r < 0.3) B.act('sneeze');
  }

  // ---------------- you and him ----------------
  // a tap on the screen: how far along the ray he is (Infinity if it misses him)
  rayHit(ray) {
    let best = Infinity;
    const test = (c, r) => { const along = _w.subVectors(c, ray.origin).dot(ray.direction); if (along > 0 && along < best && ray.distanceSqToPoint(c) < r * r) best = along; };
    test(this.body.at('sp2', 0, 0.29, -0.08, _v), 0.16); test(this.body.at('chest', 0, 0.27, 0.10, _v), 0.15);
    test(this.headPos(_v), 0.13);
    return best;
  }
  // a pet: a heart, a happy wiggle, his tongue out, and Lisa's pleased
  pet(from = 'tap') {
    if (this.petCool > 0) return false;
    this.petCool = 1.4; this.petT = 1.5; this.happyT = 3; this.stillT = 0;
    this.headPos(_w); _w.y += 0.12; this.heart(_w);
    this.g.sfx('aww', _w, 0.35); later(() => this.g.sfx('bark', this.pos, 0.18), 350);
    if (!this.petLine || this.t - this.petLine > 14) { this.petLine = this.t; later(() => this.lisaSay('teddyPet', 3), 700); }
    return true;
  }
  heart(at) { const h = this.hearts.find(s => s.userData.t > 1.3) || this.hearts[0]; h.position.copy(at); h.userData.t = 0; h.userData.x = at.x; h.userData.y = at.y; h.userData.z = at.z; h.visible = true; }
  updateHearts(dt) {
    for (const h of this.hearts) { const u = h.userData; if (!h.visible) continue; u.t += dt; const k = u.t / 1.3;
      if (k >= 1) { h.visible = false; continue; }
      const s = (k < 0.15 ? k / 0.15 * 1.2 : 1.2 - 0.2 * Math.min(1, (k - 0.15) * 4)) * 0.13; h.scale.set(s, s, 1);
      h.position.set(u.x + Math.sin(u.t * 5) * 0.02, u.y + k * 0.35, u.z); h.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; }
  }
  // your hands on him, in the headset: teddyplay.js
  vrPet(hands) { this.play.hands(hands); }

  update(dt) {
    this.t += dt; this.play.update(dt); if (this.play.holding) { this.stop(); this.speed = 0; this.pose(dt); this.updateHearts(dt); return; }      // (in your arms)
    // picked up for a cuddle (Lisa: js/xmas/habits.js): held against her chest, facing her, legs tucked; no thinking or walking
    if (this.carriedBy) { const l = this.carriedBy, r = l.rag;
      if (l.down || r.mode !== 'anim') { this.carriedBy = null; this.setMode('follow'); }
      else { this.carryK = Math.min(1, (this.carryK || 0) + dt / 0.5); const s = Math.sin(r.yaw), c = Math.cos(r.yaw);
        r.pos('chest', _w); _w.y -= 0.42 * r.height / 1.68; _w.x += s * 0.2; _w.z += c * 0.2;      // (in her arms, held low against her chest: her face over him)
        const fx = r.root.x + s * 0.45, fz = r.root.z + c * 0.45, fy = floorAt(fx, fz), k = this.carryK * this.carryK * (3 - 2 * this.carryK);
        this.x = fx + (_w.x + s * 0.1 - fx) * k; this.z = fz + (_w.z + c * 0.1 - fz) * k; this.yaw = r.yaw + Math.PI;
        this.stop(); this.speed = 0; this.idle = 'sit'; this.inArms = fy + (_w.y - fy) * k; this.pose(dt);
        this.updateHearts(dt); return; } }
    this.think(dt);
    this.move(dt);
    this.pose(dt);
    if (this.mode === 'fetch' && this.fetchState === 'bring') this.carryStick(); if (this.play.F.mouth.x) this.play.F.carry(dt); this.voice.update(dt);
    this.updateHearts(dt);
  }
  dispose() { this.gone = true; this.play.dispose(); this.body.dispose(); this.blob.geometry.dispose(); this.blob.material.dispose(); for (const h of this.hearts) h.material.dispose(); }
  // Michael's stick in his mouth, sideways, held by the middle
  carryStick() {
    const mi = this.g.who('michael'), st = mi && mi.stick; if (!st || st.mode !== 'teddy') return;
    this.mouthPos(_w); const m = st.mesh, s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    _v.set(c, 0, -s);      // (his left, the stick lies across his mouth)
    // stick's own axes: -Y along the shaft (to his right), +Z up (the crook's hook up), X = Y x Z
    const y = _u.copy(_v), z = _Z2.set(0, 1, 0), x = _X2.crossVectors(y, z);
    _m.makeBasis(x, y, z); m.quaternion.setFromRotationMatrix(_m);
    m.position.copy(_w).addScaledVector(_v, st.shaftL * 0.5).addScaledVector(z, 0.035);
  }
}
const _v2a = new THREE.Vector2(), _Z2 = new THREE.Vector3(), _X2 = new THREE.Vector3();
const _s = new THREE.Vector3(), STICK_BITS = [0.5, 0.12, 0.88];
