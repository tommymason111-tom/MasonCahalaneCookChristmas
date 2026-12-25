// PLAYING WITH TEDDY: what you can do with him, and what he makes of it (teddy.js is what he does by himself)
//
// In the headset, with your own hands:
//   STROKE HIM     anywhere. He leans in to it, his eyes half close, his tail goes. Behind the ear or on his side and his back leg starts up;
//                  keep it up along his back and he sits, then rolls over for a tummy rub
//   HIS PAW        hold a hand out low in front of him, still: he puts his paw in it. Higher up: a high five
//   A TREAT        hold food to his mouth: he takes it ever so gently (up on his back legs if it's high). Never chocolate, or anything with
//                  raisins or onions in: he turns his nose up at it
//   HIS BALL       throw it and he brings it back to your feet
//   WATCH ME       point at him and press, like a door: he comes over and watches whatever you pick up, and fetches it when you throw it (teddyfetch.js)
//   CALL HIM       clap, or hold an empty hand down low and squeeze: he comes running
//   A CUDDLE       keep hold of him (either grip, or both hands) and he's in your arms. Let go and he's put down on his feet, wherever you were:
//                  he can't be dropped, and he can't be thrown
// On a phone or a computer: tap him to stroke him, keep tapping for his paw, then his tummy; tap him with food in your hand to give it to him;
// tap him from across the room (or look at him and click) and he comes, and watches what you pick up; GRAB picks him up, and puts him down
import * as THREE from 'three';
import { FOODS } from '../config.js';
import { later } from '../pace.js';
import { Fetch, NEVER } from './teddyfetch.js';

const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), _c = new V3(), _l = new V3(), { sin, cos, abs, min, max, hypot, atan2, exp, PI } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a);
const wrap = (a) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
// where you can feel him: the bone, where on him (stood still, in metres; his left is +x), how big, and what he thinks of it: how far his eyes
// close, how his head goes (up into your hand, or chin up)
const SPOTS = [['head', 0, 0.468, 0.235, 0.075, 'head', 0.55, -0.10], ['ear1L', 0.074, 0.42, 0.236, 0.055, 'ear', 0.75, 0.06], ['ear1R', -0.074, 0.42, 0.236, 0.055, 'ear', 0.75, 0.06], ['head', 0, 0.325, 0.312, 0.05, 'chin', 0.8, -0.34],
  ['chest', 0, 0.25, 0.165, 0.075, 'chest', 0.45, -0.12], ['neck1', 0, 0.355, 0.165, 0.07, 'neck', 0.5, 0], ['sp2', 0, 0.335, -0.01, 0.085, 'back', 0.35, 0], ['hips', 0, 0.32, -0.13, 0.085, 'rump', 0.3, 0], ['sp2', 0.07, 0.265, 0, 0.075, 'side', 0.5, 0], ['sp2', -0.07, 0.265, 0, 0.075, 'side', 0.5, 0], ['sp1', 0, 0.205, -0.03, 0.075, 'tummy', 0.6, 0]].map(([bone, x, y, z, r, name, lids, up]) => ({ bone, x, y, z, r, name, lids, up }));
// (what a dog mustn't have: chocolate, raisins, onions. teddy.js has the Christmas ones)
const FREE = new Set(['follow', 'wander', 'beg', 'begYou', 'food', 'play']);      // (what he can be called away from: not a job of Lisa's, or his game in Nan's Hangry)
const TOLD = 'xm_teddy_told';

export class Play {
  constructor(td) {
    this.td = td; this.g = td.g; this.B = td.body; this.t = 0;
    // what his body's told (teddy.js pose())
    this.pose = null; this.look = null; this.lids = 0; this.lean = 0; this.leanY = 0; this.mouthful = false; this.busy = false;
    this.lk = new V3(); this.doing = null; this.T = 0; this.since = 9;
    // stroking
    this.spot = null; this.side = 0; this.rub = 0; this.off = 9; this.k = 0; this.fuss = 0; this.rolled = 0; this.heartT = 0; this.kickT = 0; this.hand = [0, 1].map(() => ({ on: null, d: 0, moved: 0, still: 0, held: 0, was: false, ak: null, at: new V3(), sent: 0, clap: 9 }));
    this.palm = new V3(); this.rollT = 0; this.nearT = 0; this.pawT = 0; this.pawing = 0; this.touched = false; this.apart = 9;
    // in your arms
    this.holding = false; this.hold = { teddy: true, hands: [null, null], flat: false, k: 0, from: new V3(), yaw0: 0, side: 1, p: new V3(), v: 0, t: 0, down: 0, dur: 0.6, x: 0, y: 0, z: 0, yaw: 0, lick: 2, to: new V3() };
    this.grip = { teddy: true, heldBy: null };
    this.ball = null; this.ballWas = null; this.throws = 0; this.bringT = rnd(35, 60); this.feedT = 0; this.noT = 0; this.sayT = 0; this.taps = 0; this.tapT = 9;
    this.F = new Fetch(this);
    try { this.told = new Set(JSON.parse(localStorage.getItem(TOLD) || '[]')); } catch (e) { this.told = new Set(); }
  }
  get free() { const td = this.td; return !td.carriedBy && !this.holding && FREE.has(td.mode) && !td.searching && !(this.g.G && this.g.G.over); }
  get roam() { return this.g.modeId === 'roam'; }
  // a word about what you can do, each once and never two together
  tell(key, text, secs = 5) { if (this.g.hud && this.g.hud.held || this.told.has(key) || this.sayT > 0 || !this.free && !this.holding) return; this.told.add(key); this.sayT = 9; try { localStorage.setItem(TOLD, JSON.stringify([...this.told])); } catch (e) {} this.g.hud && this.g.hud.tip('teddy', { title: 'Teddy', line: text }, secs); }
  floor(x, z) { return this.td.floorAt(x, z); }

  // ---------------- his own time with you ----------------
  enter(what) { const td = this.td; if (td.mode !== 'play') { td.food = null; td.eatT = null; td.setMode('play'); } this.doing = what; this.T = 0; this.since = 0; td.goal = null; td.path = null; }
  leave() { const td = this.td; this.doing = null; this.pose = null; this.rolled = 0; this.spit(false); if (td.mode === 'play') td.setMode('follow'); }
  // (he's wanted for something else: teddy.js setMode)
  stop() { if (this.F.on) this.F.off(); this.doing = null; this.pose = null; this.rolled = 0; if (this.holding) { this.empty(); this.holding = false; } this.spit(false); if (this.ball && !this.free) this.lose(); }
  // here, boy!
  call() { const td = this.td; if (!this.free) return false; const p = this.g.player.head; if (hypot(td.x - p.x, td.z - p.z) < 1.0 && this.doing) { this.since = 0; return true; } if (this.roam && !this.ball && this.throws < 6) this.fetchBall(); this.enter('come'); td.idle = 'stand'; later(() => this.g.sfx('bark', td.pos, 0.4), 250); return true; }
  // in front of you, where there's room for him
  front(out, w = 0.72) { const p = this.g.player, f = p.fwd, n = hypot(f.x, f.z) || 1; out.set(p.head.x + f.x / n * w, 0, p.head.z + f.z / n * w); const nav = this.td.room.nav; if (nav) { const i = nav.nearestFree(out.x, out.z); if (i >= 0) { const c = nav.center(i); if (hypot(c.x - out.x, c.y - out.z) > 0.25) { out.x = c.x; out.z = c.y; } } } return out; }
  think(dt) {
    const td = this.td, p = this.g.player.head, dp = td.distTo(p.x, p.z), b = this.ball; this.T += dt; this.since += dt;
    if (this.F.on && this.doing === 'here' && this.T > 1.5 && this.off > 1.2 && this.pawing <= 0 && !this.rolled && !(this.eyeing > 0)) { this.doing = 'game'; this.F.set('ready'); } if (this.doing === 'game') { this.F.think(dt); return; }      // (watching what you've got: teddyfetch.js)
    td.face = td.faceV.set(p.x, p.z); if (dp > 9 && this.doing !== 'come' && this.doing !== 'fetch' && this.doing !== 'bring') { this.leave(); return; }
    switch (this.doing) {
      case 'come': case 'bring': { this.front(_a, this.g.player.flatMode ? 1.05 : 0.68); const d = td.distTo(_a.x, _a.z);
        this.nearT = dp < 1.5 && td.speed < 0.3 && this.T > 0.8 ? (this.nearT || 0) + dt : 0;      // (near enough, and something's in his way: he sits down there)
        if (dp < 0.62 || d < 0.3 || this.nearT > 0.6 || this.T > (this.mouthful ? 25 : 12)) { td.stop(); if (td.speed < 0.25) { if (this.mouthful) this.spit(true); td.happyT = 3; this.doing = 'here'; this.T = 0; this.since = 0; td.idle = 'sit'; if (!this.g.player.flatMode) this.tell('do', "Stroke Teddy, or hold a hand out low for his paw. He'll fetch his ball too!", 6); else this.tell('tap', "Tap Teddy to stroke him, and keep tapping for his paw. GRAB picks him up!", 6); } }
        else td.goTo(_a.x, _a.z, d > 1.5 ? 2.5 : 1.2, 0.22); break; }
      case 'here': { td.stop(); const eyeing = b && b.heldBy; td.idle = this.fuss > 0 || this.off < 1.5 ? td.idle : eyeing ? (Math.floor(this.T / 2.4) % 2 ? 'bow' : 'wiggle') : 'sit'; if (eyeing) { this.since = 0; td.happyT = max(td.happyT, 0.5); if (Math.random() < dt * 0.35) this.g.sfx('bark', td.pos, 0.35); }
        if (dp > 2.2 && !eyeing) { this.since > 1 && this.enter('come'); break; }
        // (nobody's thrown it: he picks it up himself and has another go)
        if (b && !b.heldBy && b.resting && this.since > 6 && this.since < 7 && td.distTo(b.pos.x, b.pos.z) > 1.2) { this.enter('fetch'); break; }
        if (this.since > (this.throws ? 16 : 11)) this.leave(); break; }
      case 'fetch': { if (!b || b.dead || b.heldBy) { this.doing = 'here'; this.T = 0; break; } const d = td.distTo(b.pos.x, b.pos.z), up = b.pos.y - this.floor(b.pos.x, b.pos.z); td.face = td.faceV.set(b.pos.x, b.pos.z);
        if (d < 0.40 && (up < 0.35 || this.T > 3) && this.T > 0.25 || d < 1 && this.T > 7) { this.B.act('nip', { again: true }); this.g.sfx('munch', td.pos, 0.3); this.mouthful = true; this.throws++; td.happyT = 2; this.enter('bring'); this.mouthful = true; }
        else if (this.T > 22) { this.lose(); this.enter('come'); }      // (somewhere he can't get to: he comes back without it)
        else if (d > 0.34) td.goTo(b.pos.x, b.pos.z, d > 0.8 ? 3.1 : 1.4, 0.3); else td.stop(); break; }
      case 'roll': td.stop(); td.idle = 'sit'; if (this.off > 3.6) { this.pose = null; this.rolled = 0; this.doing = 'here'; this.T = 0; this.since = 0; this.fuss = 0; later(() => this.free && this.B.act('shake'), 700); } break;
      default: this.leave();
    }
  }

  // ---------------- his ball ----------------
  fetchBall() { const g = this.g, td = this.td; if (this.ball || !FOODS.fvball) return; let it = null; g.items.__nhNoGuard = true; try { it = g.items.spawn('fvball', td.mouthPos(_a)); } catch (e) { return; } finally { g.items.__nhNoGuard = false; } it.temp = false; it.stick = false; it.onPlace = null; it.resting = true; this.ball = it; this.mouthful = true; this.inMouth(); }
  inMouth() { const it = this.ball; if (!it || it.dead) { this.ball = null; this.mouthful = false; return; } if (it.heldBy) { this.mouthful = false; return; } this.td.mouthPos(it.pos); it.prev.copy(it.pos); it.vel.set(0, 0, 0); it.resting = true; it.obj.position.copy(it.pos); }
  // (out it comes: rolled to your feet, or just dropped)
  spit(toYou) { if (!this.mouthful) return; this.mouthful = false; const it = this.ball, td = this.td; if (!it || it.dead || it.heldBy) return; const p = this.g.player.head; it.resting = false; it.vel.set(toYou ? (p.x - td.x) * 0.35 : 0, 0.2, toYou ? (p.z - td.z) * 0.35 : 0); it.spin.set(3, 0, 2); this.rollT = toYou ? 2 : 0; if (toYou) { this.g.sfx('bounce', td.pos, 0.4); this.g.sfx('bark', td.pos, 0.4); this.tell('ball', this.g.player.flatMode ? "That's Teddy's ball: pick it up and throw it for him!" : "That's Teddy's ball: pick it up and throw it for him!", 5); } }
  lose() { const it = this.ball; this.ball = null; this.mouthful = false; if (it && !it.dead && !it.heldBy) this.g.items.remove(it); }
  mind(dt) {
    const it = this.ball, td = this.td; if (it && (it.dead || !this.g.items.items.includes(it))) { this.ball = null; this.mouthful = false; }
    if (this.rollT > 0) { this.rollT -= dt; const p = this.g.player.head; if (this.ball && !it.heldBy && hypot(it.pos.x - p.x, it.pos.z - p.z) < 0.55) { it.vel.x *= 0.7; it.vel.z *= 0.7; } }      // (it stops at your feet, where you can see it)
    if (this.F.on) this.ballWas = null;      // (he's watching everything you pick up, his ball and all)
    else if (this.ball) { const h = it.heldBy; if (h && !this.ballWas) { this.mouthful = false; if (this.free && td.distTo(it.pos.x, it.pos.z) < 6) this.enter('here'); } if (!h && this.ballWas && this.free) { if (it.vel.length() > 0.7) { this.g.sfx('bark', td.pos, 0.5); this.enter('fetch'); } else this.since = 0; } this.ballWas = h;
      if (!this.doing && !h && this.free && (this.ballT = (this.ballT || 0) + dt) > 90) { this.lose(); this.ballT = 0; } else if (this.doing || h) this.ballT = 0; }
    // now and then, when it's quiet, he brings it to you himself
    else if (this.roam && td.mode === 'follow' && !this.g.player.flatHolder?.held && (this.bringT -= dt) < 0) { this.bringT = rnd(80, 130); const p = this.g.player.head; if (td.distTo(p.x, p.z) < 7 && abs(this.floor(p.x, p.z) - this.floor(td.x, td.z)) < 0.5) { this.throws = 0; this.fetchBall(); this.enter('come'); } }
  }

  // ---------------- something to eat ----------------
  // (food he's allowed, held by somebody's hand, near enough to stretch for)
  offer(it) { return it && !it.dead && FOODS[it.type] && it.def && !it.def.prop && !it.def.drink && !it.def.cracker && !it.stick; }
  wanted(it) { const m = this.g.modeNow && this.g.modeNow(); return !!(m && m.wantsItem && m.wantsItem(it)); }      // (Nan's asked for it: he leaves it for her)
  feed(dt, h, it) {
    const td = this.td; if (!this.offer(it) || this.feedT > 0 || !this.free) return false; const flat = !h.palm; td.headPos(_a); this.B.at('head', 0, 0.345, 0.365, _b); const d = _b.distanceTo(it.pos), y = it.pos.y - this.floor(td.x, td.z), near = hypot(it.pos.x - td.x, it.pos.z - td.z);
    if (near < 0.85 && y < 1.1 && !flat) { this.lk.copy(it.pos); this.look = this.lk; this.eyeing = 0.3; if (td.speed < 0.08 && this.doing !== 'roll') this.pose = y > 0.56 ? 'up' : 'beg'; if (td.mode === 'follow' || td.mode === 'wander' || td.mode === 'beg') td.setMode('begYou'); }
    const slow = !h.speed || h.speed < 0.35, close = d < (this.roam ? 0.19 : 0.14); this.nearT = close && slow ? (this.nearT || 0) + dt : 0; if (this.nearT < (this.roam ? 0.12 : 0.45)) return near < 0.85; this.nearT = 0; return this.eat(h, it);
  }
  eat(h, it) {
    const td = this.td, g = this.g; if (NEVER.has(it.type) || this.wanted(it)) { if (this.noT <= 0) { this.noT = 5; this.away = 1.6; this.awayS = Math.random() < 0.5 ? 1 : -1; if (NEVER.has(it.type)) { td.lisaSay('teddyNo', 4) || g.hud && g.hud.toast("Not that one: it isn't safe for dogs. Try him with something else!", 4); } else g.hud && g.hud.toast("That's for Nan! Teddy's leaving it for her.", 3); } return true; }
    // (taken ever so gently, out of your fingers)
    this.feedT = 1.4; const at = _c.copy(it.pos), type = it.type; it.heldBy = null; h.held = null; h.pulse && h.pulse(0.35, 60); this.B.act('nip', { again: true }); g.items.remove(it); g.items.queueRespawn(type); g.sfx('munch', at, 0.45); this.B.act('chew', { dur: 1.7, again: true }); g.crumbs && g.crumbs.burst(at.clone(), ['#d9a05b', '#8a5a2a', '#f2d8a0'], 6, 0.5);
    later(() => { if (!td.gone) { g.sfx('gulp', td.pos, 0.4); this.B.act('lick'); td.headPos(_a); _a.y += 0.12; td.heart(_a); } }, 1500); td.happyT = 4; this.pose = null; this.enter('here'); td.idle = 'sit'; if (Math.random() < 0.4) td.lisaSay('teddyFed', 3); return true;
  }

  // ---------------- your hands on him (the headset) ----------------
  hands(hands) {
    const td = this.td, B = this.B, dt = this.dt || 0; let on = null, best = 9, hot = null; this.touched = false; const free = this.free, busy = td.carriedBy;
    // a clap: he comes (your hands needn't quite touch, with a controller in each)
    const [L, R] = hands; if (L && R && L.tracked && R.tracked && !L.held && !R.held && !this.holding) { const d = L.pos.distanceTo(R.pos), v = (this.apart - d) / max(dt, 1e-3); if (d < 0.17 && v > 0.55 && this.clapT <= 0 && this.apart < 0.6) { this.clapT = 0.28; _a.addVectors(L.pos, R.pos).multiplyScalar(0.5); this.g.sfx('clap', _a, 0.7); L.pulse(0.5, 30); R.pulse(0.5, 30); const p = this.g.player.head; if (free && td.distTo(p.x, p.z) > 1.1) this.call(); } this.apart = d; } else this.apart = 9;
    for (let i = 0; i < 2; i++) { const h = hands[i], S = this.hand[i]; if (!h) continue; h.teddy = false; const empty = h.tracked && !h.held && !h.heldPart && !h.remoteGrab && !h.door && (!h.extra || h.extra === this.grip); if (!empty) { S.on = null; S.still = 0; S.held = 0; S.was = h.grabbing; if (h.tracked && h.held && free) { if (this.feed(dt, h, h.held)) S.fed = true; } continue; }
      if (h.extra) continue; const dx = h.pos.x - td.x, dy = h.pos.y - B.root.position.y, dz = h.pos.z - td.z, close = dx * dx + dz * dz < 0.5 && dy > -0.2 && dy < 1; const squeeze = h.grabbing && !S.was; S.was = h.grabbing;
      // an empty hand held down low, and a squeeze: here, boy!
      if (squeeze && !S.ak && !close && free && this.g.player.head.y - h.pos.y > 0.62 && h.pos.y - this.floor(h.pos.x, h.pos.z) < 0.72) { this.g.sfx('kiss', h.pos, 0.6); h.pulse(0.3, 40); this.g.words && this.g.words.show('Here, Teddy!', _a.set(h.pos.x, h.pos.y + 0.25, h.pos.z), '#ffe08a', 0.1, 1.2); this.call(); }
      // pointed at from where you're stood, like a door (reach.js lights him up): a press and he's all yours, watching; again, and he's off duty. Keep the grip
      // squeezed and he's up in your arms
      if (squeeze && S.ak === 'teddy' && free) { S.point = S.ad || 0.1; S.pt = 0; S.was0 = this.F.on; if (!S.was0) this.F.start(h); } else if (S.point) { S.pt += dt; if (h.sq && S.pt > 0.45 && S.point < 2.6 && this.free) { S.point = 0; this.lift(h, hands); return; } if (!h.grabbing) { if (S.was0 && S.pt < 0.6 && this.F.on && !S.on) { this.F.end(); h.pulse(0.3, 40); } S.point = 0; } }
      S.ak = h.aim && h.aim.k; if (S.ak === 'teddy') S.ad = h.aim.d; if (!close) { S.on = null; S.still = 0; S.held = 0; continue; }
      // which bit of him's under your hand
      let s = null, sd = 0.055; for (const q of SPOTS) { const d = B.at(q.bone, q.x, q.y, q.z, _a).distanceTo(h.pos) - q.r; if (d < sd) { sd = d; s = q; } }
      const was = S.on; S.on = s; if (s) { h.teddy = true; this.touched = true; S.still = 0; if (sd < best) { best = sd; on = s; hot = h; }
        if (!was) h.pulse(0.18, 25); S.moved += h.speed * dt; if (S.moved > 0.055) { S.moved = 0; h.pulse(clamp(0.05 + h.speed * 0.12, 0.05, 0.16), 16); }
        // keep hold of him, and up he comes
        S.held = h.grabbing && free ? S.held + dt : 0; if (S.held > 0.38) { this.lift(h, hands); return; } }
      else { S.held = 0; if (free && td.speed < 0.08) this.askPaw(h, S, i, dt); } }
    if (on) this.stroke(on, hot, dt, free && !busy);
  }
  stroke(s, h, dt, free) {
    this.told.add('hello');
    const td = this.td, go = clamp(h.speed / 0.12, 0, 1), first = this.off > 1.2; this.spot = s; this.off = 0; const c = cos(td.yaw), n = sin(td.yaw), lx = (h.pos.x - td.x) * c - (h.pos.z - td.z) * n; this.side = clamp(lx / 0.07, -1, 1); this.rub += dt * go; if (first) { this.rub = 0; }
    if (!free) { if (go > 0.4 && td.pet('hand')) h.pulse(0.3, 50); return; }      // (he's busy: a pet, as he goes by)
    td.petT = max(td.petT, 0.35); td.happyT = max(td.happyT, 0.8); this.since = 0; if (this.doing === 'game' && this.F.st === 'ready') { this.doing = 'here'; this.T = 0; this.F.quit(); td.idle = td.idle === 'sit' ? 'sit' : 'stand'; } if (first) { if (td.mode !== 'play') { const lying = td.idle === 'lie' && td.lieT > 0; this.enter('here'); td.idle = lying ? 'lie' : 'stand'; } if (td.t - (this.petAt || -9) > 7) { this.petAt = td.t; td.petCool = 0; td.pet('hand'); td.petT = 0.35; } }
    if (go > 0.3) { this.fuss += dt; if ((this.heartT -= dt) < 0) { this.heartT = 2.4; td.headPos(_a); _a.y += 0.12; td.heart(_a); } }
    // the spot that makes his back leg go
    if ((s.name === 'ear' || s.name === 'side' || s.name === 'tummy') && this.rub > (this.rolled ? 0.35 : 1.3) && go > 0.3 && (this.kickT -= dt) < 0) { this.kickT = 1.15; this.B.act('kick', { side: this.rolled ? (this.kickS = -(this.kickS || 1)) : this.side > 0 ? 1 : -1, again: true, dur: 1.5 }); }
    // a good long stroke: he sits; longer, and over he goes for his tummy
    if (this.doing === 'here' && !this.rolled) { if (this.fuss > 2.6 && td.idle === 'stand') td.idle = 'sit'; if (this.fuss > 6.5 && s.name !== 'chin') { this.rolled = 1; this.pose = 'roll'; this.doing = 'roll'; this.T = 0; this.rub = 0; this.tell('tummy', 'He wants a tummy rub!', 3); } }
    if (this.fuss > 1.8) this.tell('cuddle', 'Keep hold of him with the grip to pick him up for a cuddle', 5);
  }
  // your hand held out in front of him, still: his paw, or a high five
  noPaw() { this.pawing = 0; this.pawGo = false; this.pawH = null; this.B.stopAct('paw'); }
  askPaw(h, S, i, dt) {
    const td = this.td, c = cos(td.yaw), n = sin(td.yaw), dx = h.pos.x - td.x, dz = h.pos.z - td.z, x = dx * c - dz * n, z = dx * n + dz * c, y = h.pos.y - this.B.root.position.y; const ok = z > 0.2 && z < 0.62 && abs(x) < 0.27 && y > 0.05 && y < 0.72 && h.speed < 0.16 && this.pawT <= 0 && !this.rolled && !this.mouthful;
    S.still = ok ? S.still + dt : 0; if (S.still < 0.42) return; S.still = 0; this.pawT = 3.6; const five = y > 0.36; if (td.mode !== 'play') this.enter('here'); this.since = 0; this.doing = 'here'; td.idle = 'sit'; this.pawing = 2.6; this.pawH = h; this.pawF = five; this.pawS = x > 0 ? 1 : -1; this.pawMet = false; this.palm.copy(h.pos); this.pawWait = td.body.name === 'sit' || td.body.name === 'beg' ? 0 : 0.45; this.fuss = min(this.fuss, 1);
  }
  paws(dt) {
    const h = this.pawH, B = this.B; if (this.pawing <= 0) return; if (this.pawWait > 0) { this.pawWait -= dt; return; } if (!this.pawGo) { this.pawGo = true; B.act('paw', { side: this.pawS, five: this.pawF, at: this.palm, dur: 2.4, again: true }); } this.pawing -= dt;
    if (h && h.pos) { this.palm.copy(h.pos); this.palm.y += 0.015; const t = B.joint(this.pawS > 0 ? 'ftoeL' : 'ftoeR', _a), d = t.distanceTo(h.pos); this.lk.copy(h.pos); if (!this.pawMet && this.pawing < 2.0 && (d < 0.12 || this.pawing < 1.7 && d < 0.2)) { this.pawMet = true; h.pulse && h.pulse(this.pawF ? 0.7 : 0.45, this.pawF ? 45 : 90); if (this.pawF) this.g.sfx('clap', h.pos, 0.35); const td = this.td; td.happyT = 3; td.headPos(_a); _a.y += 0.12; td.heart(_a); _a.y += 0.12; this.g.words && this.g.words.show(this.pawF ? 'High five!' : 'Good boy!', _a, '#ffe08a', 0.1, 1.1); this.tell('call', "Clap, or hold a hand down low and squeeze, and he'll come to you", 5); } if (d > 0.55) this.pawing = min(this.pawing, 0.3); }
    if (this.pawing <= 0) this.noPaw();
  }

  // ---------------- a cuddle ----------------
  lift(h, hands) {
    const td = this.td, H = this.hold, P = this.g.player; if (!this.free || P.scale < 0.5) return; if (this.F.on) this.F.off(); this.enter('held'); this.noPaw(); this.pose = null; this.rolled = 0; this.holding = true; this.spit(false); H.flat = !hands; H.hands[0] = H.hands[1] = null; H.k = 0; H.t = 0; H.down = 0; H.lick = 2.2; H.from.set(td.x, this.B.root.position.y, td.z); H.yaw0 = td.yaw; H.x = td.x; H.y = H.from.y; H.z = td.z; H.yaw = td.yaw;
    if (hands) { this.take(h); for (const o of hands) if (o !== h) { const S = this.hand[hands.indexOf(o)]; if (S.on && o.grabbing && !o.held && !o.extra) this.take(o); } }
    // (across you, whichever way round he was already, with his face towards you)
    const f = P.fwd, yaw = atan2(f.x, f.z); H.side = wrap(td.yaw - yaw) > 0 ? 1 : -1; this.mid(H.p); this.g.sfx('aww', td.pos, 0.3); td.happyT = 4; for (const S of this.hand) S.held = 0; this.tell('down', 'Let go and Teddy goes back down on his feet', 4);
  }
  take(h) { const H = this.hold, i = H.hands[0] ? 1 : 0; H.hands[i] = h; h.extra = this.grip; h.extraCurl = 0.35; h.extraPose = null; h.pulse(0.6, 80); }
  // (a hand lets go: main.js releaseExtra)
  letGo(h) { h.extra = null; h.extraCurl = null; h.extraPose = null; const H = this.hold.hands; if (H[1] === h) H[1] = null; if (H[0] === h) { H[0] = H[1]; H[1] = null; } if (this.holding && !H[0] && !this.hold.flat) this.putDown(); }
  empty() { const H = this.hold; for (let i = 0; i < 2; i++) { const h = H.hands[i]; if (h && h.extra === this.grip) { h.extra = null; h.extraCurl = null; } H.hands[i] = null; } H.flat = false; }
  // where his middle is: between your hands, in to your chest, never up in your face
  mid(out) {
    const H = this.hold, P = this.g.player, e = P.head, f = P.fwd, n = hypot(f.x, f.z) || 1, fx = f.x / n, fz = f.z / n, a = H.hands[0], b = H.hands[1];
    if (H.flat || !a) out.set(e.x + fx * 0.62, e.y - 0.40, e.z + fz * 0.62); else if (b) out.addVectors(a.pos, b.pos).multiplyScalar(0.5); else out.copy(a.pos);
    if (!H.flat && a) { out.y += 0.03; let dx = out.x - e.x, dz = out.z - e.z, ahead = dx * fx + dz * fz; if (ahead < 0.30) { out.x += fx * (0.30 - ahead); out.z += fz * (0.30 - ahead); } out.y = min(out.y, e.y - 0.20); }
    return out;
  }
  putDown() { const H = this.hold, td = this.td, nav = td.room.nav; if (!this.holding || H.down) return; this.empty(); let x = H.x, z = H.z; if (nav) { const i = nav.nearestFree(x, z); if (i >= 0) { const c = nav.center(i); if (hypot(c.x - x, c.y - z) > 0.16) { x = c.x; z = c.y; } } } const e = this.g.player.head; if (hypot(x - e.x, z - e.z) > 1.3) { this.front(_a, 0.6); x = _a.x; z = _a.z; }
    H.to.set(x, this.floor(x, z), z); H.from.set(H.x, H.y, H.z); H.yaw0 = H.yaw; H.down = 1e-4; H.dur = clamp(0.4 + (H.y - H.to.y) * 0.45, 0.4, 0.95); }
  carry(dt) {
    const H = this.hold, td = this.td, P = this.g.player; H.t += dt;
    if (H.down) { H.down += dt / H.dur; const u = min(1, H.down), k = ease(u); H.x = H.from.x + (H.to.x - H.from.x) * k; H.z = H.from.z + (H.to.z - H.from.z) * k; H.y = H.from.y + (H.to.y - H.from.y) * k; td.x = H.x; td.z = H.z; td.yaw = H.yaw; this.landing = u > 0.72; this.pose = this.landing ? 'land' : null;
      if (u >= 1) { this.holding = false; this.landing = false; H.down = 0; this.enter('here'); this.landT = 0.35; this.pawT = 2.5; td.idle = 'stand'; td.happyT = 3; td.probe.x = td.x; td.probe.z = td.z; this.g.sfx('bell', td.pos, 0.25); later(() => { if (this.free && this.off > 0.5) this.B.act('shake'); }, 600); } return; }
    for (let i = 1; i >= 0; i--) { const h = H.hands[i]; if (h && (!h.tracked && (h.lostT = (h.lostT || 0) + dt) > 0.6 || h.extra !== this.grip)) this.letGo(h); else if (h && h.tracked) h.lostT = 0; } if (H.down) return;
    this.mid(_a); H.p.lerp(_a, 1 - exp(-dt * 16)); H.k = min(1, H.k + dt / 0.55); const k = ease(H.k), f = P.fwd, yaw = wrap(atan2(f.x, f.z) + H.side * 1.75), c = cos(H.yaw), n = sin(H.yaw), x = H.p.x - n * 0.02, z = H.p.z - c * 0.02; H.yaw = H.k < 1 ? H.yaw0 + wrap(yaw - H.yaw0) * k : H.yaw + wrap(yaw - H.yaw) * (1 - exp(-dt * 7));
    H.x = H.from.x + (x - H.from.x) * k; H.z = H.from.z + (z - H.from.z) * k; H.y = H.from.y + (H.p.y - 0.27 - H.from.y) * k; td.x = H.x; td.z = H.z; td.yaw = H.yaw; td.happyT = max(td.happyT, 0.5);
    // eyes half shut, and a lick if your face is close
    this.k = min(1, this.k + dt); this.B.at('head', 0, 0.36, 0.36, _b); if (H.k >= 1 && (H.lick -= dt) < 0) { H.lick = rnd(3, 6); this.B.act('lick', { again: true }); if (_b.distanceTo(P.head) < 0.38) { this.g.sfx('kiss', _b, 0.5); td.headPos(_a); _a.y += 0.1; td.heart(_a); } }
  }
  // (what his body's told while he's in your arms)
  where(A) { const H = this.hold; A.x = H.x; A.y = H.y; A.z = H.z; A.yaw = H.yaw; A.speed = 0; A.lean = 0; A.held = !this.landing; }

  // ---------------- a tap (a phone or a computer) ----------------
  tap(far) {
    const td = this.td, P = this.g.player; if (!this.free) { if (far) return false; td.pet('tap'); return true; }
    const f = P.flatHolder && P.flatHolder.held; if (far) { const on = this.F.on; if (!this.F.toggle()) return false; this.g.touch && this.g.touch.hint(on ? 'Good boy, Teddy!' : 'Here, Teddy!'); return true; }
    if (f && f !== this.ball && this.offer(f)) { this.eat(P.flatHolder, f); return true; }
    this.taps = this.tapT < 5 ? this.taps + 1 : 1; this.tapT = 0; if (td.mode !== 'play') { this.enter('here'); td.idle = 'stand'; } this.since = 0; this.off = 0; this.spot = SPOTS[0]; this.side = Math.random() < 0.5 ? 0.6 : -0.6; td.petCool = 0; const n = this.taps;
    if (this.rolled) { td.pet('tap'); this.B.act('kick', { side: this.kickS = -(this.kickS || 1), again: true }); this.off = 0; return true; }
    if (n % 5 === 3) { this.pawing = 2.6; this.pawGo = false; this.pawWait = td.body.name === 'sit' ? 0 : 0.45; this.pawS = Math.random() < 0.5 ? 1 : -1; this.pawF = Math.random() < 0.4; this.pawH = this.flatHand(); this.pawMet = false; this.palm.copy(this.pawH.pos); td.idle = 'sit'; this.doing = 'here'; return true; }
    if (n % 5 === 0) { this.rolled = 1; this.pose = 'roll'; this.doing = 'roll'; this.T = 0; td.pet('tap'); this.g.touch && this.g.touch.hint('Tap him for a tummy rub'); return true; }
    td.pet('tap'); if (n === 1) this.tell('tap', 'Keep tapping Teddy for his paw. GRAB picks him up!', 5); if (!this.F.on) this.F.start(null, 22); this.doing = 'here'; this.T = 0; return true;      // (and now he's watching you)
  }
  // (a hand that isn't there, for his paw: just in front of him, your side)
  flatHand() { const td = this.td, s = this.pawS, y = this.pawF ? 0.42 : 0.26, f = this.fh || (this.fh = { pos: new V3() }); f.pos.set(td.x + sin(td.yaw) * 0.30 + cos(td.yaw) * 0.05 * s, this.B.root.position.y + y, td.z + cos(td.yaw) * 0.30 - sin(td.yaw) * 0.05 * s); return f; }
  // GRAB, looking at him: up he comes; again, and he's down
  aimed(cam, strict, reach = 2.5) { if (!this.free) return false; const td = this.td; RAY.near = 0; RAY.far = 10; cam.getWorldPosition(RAY.ray.origin); cam.getWorldDirection(RAY.ray.direction); if (td.rayHit(RAY.ray) < reach) return true; if (strict) return false; this.B.at('sp2', 0, 0.26, 0, _a).sub(RAY.ray.origin); const d = _a.length(); return d < reach && _a.dot(RAY.ray.direction) > d * 0.955; }      // (or just about: he does wriggle)
  grab(cam, strict) { if (this.holding) { if (this.hold.flat) this.putDown(); return true; } if (!this.aimed(cam, strict)) return false; this.lift(null, null); return true; }

  // ---------------- every picture ----------------
  update(dt) {
    const td = this.td; this.dt = dt; this.t += dt; this.sayT -= dt; this.pawT -= dt; this.feedT -= dt; this.noT -= dt; this.clapT = (this.clapT || 0) - dt; this.off += dt; this.tapT += dt; if (this.landT > 0 && (this.landT -= dt) <= 0 && this.pose === 'land') this.pose = null;
    if (this.holding && (td.carriedBy || td.mode !== 'play')) { this.empty(); this.holding = false; }
    if (this.holding) this.carry(dt); if (this.mouthful) this.inMouth(); if (!this.holding) { this.mind(dt); this.paws(dt); }
    if (this.F.on) this.F.update(dt); this.F.marked(dt);
    if (this.off > 0.6) this.fuss = max(0, this.fuss - dt * 0.7);
    // (what he's looking at: your hand, what's in it, or away from something he shouldn't have)
    this.eyeing = (this.eyeing || 0) - dt; if (this.eyeing <= 0 && (this.pose === 'up' || this.pose === 'beg')) this.pose = null; if (this.away > 0) { this.away -= dt; const a = td.yaw + this.awayS * 1.2; this.lk.set(td.x + sin(a), this.B.root.position.y + 0.3, td.z + cos(a)); this.look = this.lk; this.pose = null; } else if (this.holding) this.look = this.g.player.head; else if (this.doing === 'game') this.look = this.F.lookAt(); else if (this.pawing > 0 && this.pawH) this.look = this.lk; else if (this.doing === 'fetch' && this.ball) this.look = this.ball.pos; else if (this.ball && this.ball.heldBy && this.doing === 'here') this.look = this.ball.pos; else if (this.eyeing <= 0) this.look = null;
    // how much he's enjoying it
    const on = this.off < 0.25, s = this.spot, r = 1 - exp(-dt * (on ? 4 : 2.2)), h = this.holding && !this.hold.down; this.lids += ((on && s ? s.lids : h ? 0.14 : 0) - this.lids) * r; this.lean += ((on ? this.side : 0) - this.lean) * r; this.leanY += ((on && s ? s.up : 0) - this.leanY) * r; this.busy = on || this.pawing > 0 || this.rolled > 0 || this.eyeing > 0;
    // the first time you're near him
    if (this.roam && !this.told.has('hello') && this.t > 6 && this.free && !this.g.player.flatMode) { const p = this.g.player.head; if (td.distTo(p.x, p.z) < 1.5 && td.speed < 0.1) this.tell('hello', 'You can stroke Teddy: put your hand on him', 4); }
  }
  dispose() { this.F.dispose(); this.empty(); this.holding = false; this.ball = null; }
}
const RAY = new THREE.Raycaster();
