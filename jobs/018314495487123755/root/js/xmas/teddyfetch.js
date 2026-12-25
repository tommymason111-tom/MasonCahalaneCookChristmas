// TEDDY, FETCH! Point at him like you would at a door and press (in the headset); tap him, or look at him and click (a phone or a computer), and
// you've got his attention: over he comes, and he waits. Pick anything up, even one of the family, and his eyes, his head and then all of him follow
// it. Take too long and he'll tell you so. Throw it, and he's off: small things come back in his mouth, big ones are dragged back by an edge, and people
// by a sleeve or a trouser leg (ever so gently, and never by the face or neck). It ends after a while of nothing, or when you point and press again.
//   on / off     start(), end(), toggle()
//   update()     only while he's paying attention: what's in your hands, and whether it's just been thrown
//   think()      what he does about it (teddyplay.js calls it while doing === 'game')
//   carry()      what he's fetching, kept in his mouth (after his body's moved: teddy.js)
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { FOODS } from '../config.js';
import { foodSize } from '../foods.js';
import { later } from '../pace.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, min, max, hypot, atan2, asin, exp, PI } = Math, TAU = PI * 2;
const _a = new V3(), _b = new V3(), _t = new V3(), _m = new V3(), _q = new Q4(), _q2 = new Q4(), _bx = new THREE.Box3(), _ray = new THREE.Ray(), _mx = new THREE.Matrix4(), UP = new V3(0, 1, 0), AX = [new V3(), new V3(), new V3()];
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a), any = (l) => l[(Math.random() * l.length) | 0];
const wrap = (a) => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };

// what isn't safe for a dog: chocolate, raisins, onion (js/xmas/xfood.js, js/config.js)
const NOT = /cake|pudding|choc|mince|grape|onion|raisin|sultana|stollen|truffle|yule/i;      // (and the same among the loose things: the slices on the plates)
export const NEVER = new Set(['qstreet', 'celebration', 'choc', 'selectbox', 'minihero', 'nantub', 'celebtub', 'mincepie', 'pudding', 'muffin', 'painchoc', 'cookie', 'doughnut', 'cupcake', 'onionrings', 'pasty', 'burger', 'kebab', 'burrito', 'taco', 'poop']);

// getting tired of waiting (never one of the last three again)
const ANTICS = {
  bark: { dur: 1.7, go: (F) => F.say(Math.random() < 0.5 ? 'barks' : 'barks2') },
  growl: { dur: 1.7, go: (F) => { F.say('growl'); F.B.act('growl', { again: true }); } },
  bow: { dur: 2.5, pose: 'bow', go: (F) => { F.B.act('wiggle', { again: true, dur: 2.3 }); }, at: [1.1, (F) => F.say('bark')] },
  spin: { dur: 1.05, go: (F) => { F.td.spin = (Math.random() < 0.5 ? 1 : -1) * TAU / 1.0; }, end: (F) => { F.td.spin = 0; }, at: [0.75, (F) => F.say('yip')] },
  beg: { dur: 3.0, pose: 'situp', at: [0.9, (F) => F.say('whine')] },
  tilt: { dur: 2.5, go: (F) => { F.B.act('tilt', { again: true, side: Math.random() < 0.5 ? 1 : -1 }); }, at: [0.35, (F) => F.say('whine')] },
  hop: { dur: 1.6, stand: true, go: (F) => F.B.act('hop', { again: true }), at: [0.5, (F) => F.say('bark')] },
  leg: { dur: 9 },      // (over to you, and a paw on your leg: st 'leg')
};
const WHICH = Object.keys(ANTICS);
// one of the family, being fetched, and once they've been delivered
const TUGGED = { arm: ["Ha! He's got my sleeve!", "I'm being fetched!", 'Where are we going, Teddy?'], leg: ["Ooh! He's got me by the ankle!", "I'm being fetched!", "All right, Teddy, I'm coming!"] };
const BROUGHT = {
  tommy: ['Good boy, Teddy! Best lift I\'ve had all day.', 'Ha! Fetched by a poodle. Brilliant.'], charli: ['Aww, thanks for the lift, Teddy!', "I've been on holidays with worse transport. Good boy!"],
  karen: ['Good boy, Teddy! Such a helper.', 'He only wanted to help, bless him.'], paul: ["Free delivery! You can't argue with that.", 'Good lad, Teddy. Cheaper than a cab.'],
  lisa: ["That's my clever baby!", 'Who\'s a strong boy? You are, Teddy!'], michael: ['Special delivery! Good lad, Teddy.', 'Good boy! You\'d have made a fine postman.'],
  sophie: ['Teddy, you\'re my hero!', 'Now that\'s what I call a gentleman. Good boy!'], jimmy: ['It took a poodle to move me. Respect.', 'Good game, Teddy. Good boy.'],
  joan: ['Ooh, what a kind boy you are, Teddy.', 'Thank you, darling. Such lovely manners!'] };
const LIMBS = ['lArmL', 'lArmR', 'lLegL', 'lLegR'];

export class Fetch {
  constructor(play) {
    this.p = play; this.td = play.td; this.g = play.g; this.B = play.B; this.on = false; this.st = null; this.T = 0; this.left = 0; this.bored = 4; this.ant = null; this.last = []; this.n = 0; this.turning = false; this.jam = false; this.nearT = 0; this.sulk = false; this.doorT = 0; this.sit = true; this.fails = 0;
    this.slot = [0, 1, 2].map(() => ({ k: null, x: null })); this.gone = { k: null, x: null }; this.w = { k: null, x: null }; this.at = new V3(); this.see = new V3(); this.paw = new V3();
    this.go = { k: null, x: null, best: 9, stall: 0, d0: 0, upT: 0, high: 0, again: 0, limb: null, limbT: 0 };
    this.mouth = { k: null, x: null, t: 0, big: false, q0: new Q4(), qr: new Q4(), p0: new V3(), off: new V3(), dir: 0, dir0: 0, L: 0, limb: null, joint: null, far: 0 }; this.body = null; this.mark = null; this.door = null; this.toy = null; this.dray = new THREE.Ray();
  }
  say(name, vol) { return this.td.voice.say(name, vol); }
  get fling() { return this.g.modeId === 'fling'; }
  get has() { return !!this.mouth.x; }
  // (no tongue out: he's got his mouth full, or he's busy growling)
  get shutUp() { return !!this.mouth.x || !!(this.ant && this.ant.k === 'growl'); }

  // ---------------- his attention ----------------
  start(h, secs = 40) {
    const p = this.p, td = this.td; if (!p.free) return false; if (p.pawing > 0) p.noPaw(); p.pose = null; p.rolled = 0; p.spit(false); this.off(); p.enter('game'); this.on = true; this.left = secs; this.bored = 4; this.fails = 0; this.set('come'); td.idle = 'stand'; td.happyT = max(td.happyT, 1.5);
    for (const s of this.slot) s.k = s.x = null; this.w.k = this.w.x = null; this.say(Math.random() < 0.4 ? 'barks2' : 'bark'); h && h.pulse && h.pulse(0.6, 50); p.tell('game', "Teddy's watching! Pick something up and throw it for him", 6); return true;
  }
  end() { if (!this.on) return; const td = this.td; this.off(); td.happyT = max(td.happyT, 1); this.p.leave(); }
  toggle(h) { if (this.on) { this.end(); h && h.pulse && h.pulse(0.3, 40); return true; } return this.start(h); }
  // (finished, or he's wanted for something else: whatever he had, he puts down)
  // (what he's after, carrying or has just brought you isn't tidied away by the game)
  keeps(it) { return this.on && (this.go.x === it || this.mouth.x === it || this.toy === it); }
  off() { if (this.mouth.x) this.putDown(false); this.quit(); this.on = false; this.st = null; this.go.x = null; this.toy = null; this.w.x = this.w.k = null; this.td.back = false; if (this.p.doing === 'game') this.p.pose = null; }
  quit() { const a = this.ant; if (a) { this.ant = null; if (ANTICS[a.k].end) ANTICS[a.k].end(this); if (ANTICS[a.k].pose) this.p.pose = null; } this.td.spin = 0; }
  set(st) { this.quit(); this.st = st; this.T = 0; this.nearT = 0; this.jam = false; if (this.p.pose === 'up' || this.p.pose === 'sniff') this.p.pose = null; if (st !== 'bring') this.td.back = false; }

  // ---------------- what's in your hands (every picture, while he's watching) ----------------
  update(dt) {
    const td = this.td, p = this.p; if (p.holding || td.mode !== 'play') { this.off(); return; } this.left -= dt; const P = this.g.player, S = this.slot;
    if (P.flatMode) { const m = this.g.modeNow && this.g.modeNow(), C = this.g.carrier || (m && m.carrier); this.put(0, 'item', P.flatHolder && P.flatHolder.held); this.put(1, 'loose', this.g.loose && this.g.loose.held); this.put(2, 'person', C && C.who); }
    else { for (let i = 0; i < 2; i++) { const h = P.hands[i]; if (!h) continue; if (h.heldWho) this.put(i, 'person', h.heldWho); else if (h.held) this.put(i, 'item', h.held); else if (h.extra && h.extra.mesh) this.put(i, 'loose', h.extra); else this.put(i, null, null); } this.put(2, null, null); }
    const W = this.w; if (W.x && !this.inHand(W.x)) { W.k = W.x = null; for (const s of S) if (s.x) { W.k = s.k; W.x = s.x; } }
    const G = this.go.x || this.toy; if (G && this.go.k !== 'person' && G.restTime) G.restTime = 0;      // (what you've just thrown, or he's just brought you, isn't tidied away while he's playing)
    if (W.x) { this.where(W.k, W.x, this.at); this.left = max(this.left, 40); }
  }
  inHand(x) { for (const s of this.slot) if (s.x === x) return true; return false; }
  put(i, k, x) {
    const s = this.slot[i]; x = x || null; if (s.x === x) return; const k0 = s.k, x0 = s.x; s.k = x ? k : null; s.x = x;
    if (x) { const W = this.w; W.k = k; W.x = x; this.bored = min(max(this.bored, 3.2), 4); this.sit = false; if (this.st === 'ready') { this.quit(); this.td.happyT = max(this.td.happyT, 1); } }
    if (x0 && !this.inHand(x0)) this.letGo(k0, x0);
  }
  // out of your hand: thrown, or only put down?
  fast(k, x) { if (k === 'person') { let v = 0; for (const q of x.rag.list) { const u = q.body.velocity; v = max(v, hypot(u.x, u.y, u.z)); } return v; } return x.vel ? x.vel.length() : 0; }
  letGo(k, x) {
    if (!this.p.free || this.mouth.x) return; if (k === 'item' && (x.dead || x.heldBy) || k === 'loose' && x.heldBy || k === 'person' && x.state !== 'ko') return; if (this.fast(k, x) < 1.2) return;
    if (k === 'person' && (this.fling || this.g.modeId === 'hangry' && x.id === 'joan')) { this.say('barks2'); this.td.happyT = 2; if (this.st === 'ready') this.antic('hop'); return; }      // (Fling the Family: it's how far they go that counts, so he only cheers; and Nan's busy being hungry in hers)
    this.chase(k, x);
  }
  chase(k, x) { const G = this.go, p = this.p, td = this.td; if (p.rolled || p.pawing > 0) { p.noPaw(); p.rolled = 0; } p.enter('game'); p.pose = null; G.k = k; G.x = x; G.stall = 0; G.upT = G.high = 0; G.again = 0; G.limb = null; G.limbT = 0; this.where(k, x, this.see); G.best = G.d0 = td.distTo(this.see.x, this.see.z); this.set('go'); this.left = max(this.left, 60); td.happyT = 2; this.say('bark'); }
  // where a thing is: the middle of it (or of them)
  where(k, x, out) { if (k === 'item') return out.copy(x.pos); if (k === 'loose') return this.g.loose.centreOf(x, out); return x.rag.pos('chest', out); }
  // (what he's looking at: his body does the rest: eyes, head, neck. Too far round for that and he turns: think())
  lookAt() { if (this.ant && this.ant.k === 'spin') return null; if (this.st === 'go' || this.st === 'stuck' || this.st === 'no') return this.see; if (this.st === 'bring' && this.mouth.big) return this.see; return this.w.x ? this.at : this.g.player.head; }

  // ---------------- what he does about it ----------------
  think(dt) {
    const td = this.td, p = this.p, P = this.g.player.head, dp = td.distTo(P.x, P.z), G = this.go, M = this.mouth, flat = this.g.player.flatMode; this.T += dt; td.face = null; p.since = 0;
    if ((this.left <= 0 || dp > 18) && (this.st === 'come' || this.st === 'ready')) { this.end(); return; }
    switch (this.st) {
      case 'come': case 'bring': { const who = M.k === 'person', w = who ? 0.72 : M.big ? 0.78 : flat ? 1.15 : 0.85; p.front(_a, w); const d = td.distTo(_a.x, _a.z), lim = M.x ? (who ? 16 : 28) : 14; if (M.big) td.back = true;
        this.nearT = dp < 1.7 && td.speed < 0.3 && this.T > 0.8 ? this.nearT + dt : 0;
        if (d < 0.3 || dp < w * 0.75 || this.nearT > 0.6 || this.T > lim || this.jam) { td.stop(); if (td.speed < 0.3) this.here(dp); break; }
        if (M.big && !this.pulling(dt)) break;
        td.goTo(_a.x, _a.z, M.big ? (who ? 0.85 : 1.0) * (M.far > 0.4 ? 0.4 : 1) : M.x ? (d > 1.2 ? 2.4 : 1.2) : d > 1.5 ? 2.5 : 1.2, 0.22); if (!M.x && this.w.x && dp < 3) this.sit = false; break; }
      case 'ready': this.ready(dt, dp, P); break;
      case 'leg': {      // (a paw on your leg: over here!)
        const ux = (td.x - P.x) / max(dp, 0.01), uz = (td.z - P.z) / max(dp, 0.01); td.face = td.faceV.set(P.x, P.z); if (!this.pawed && dp > 0.56 && this.T < 2.6) { td.goTo(P.x + ux * 0.47, P.z + uz * 0.47, 1.1, 0.08); break; } td.stop(); td.idle = 'stand';
        if (!this.pawed) { this.pawed = 1; this.T = 3; this.say(Math.random() < 0.5 ? 'whine' : 'yip'); this.paws = 0; }
        const s = this.paws & 1 ? -1 : 1, n = ((this.T - 3) / 0.75) | 0; this.paw.set(P.x + ux * 0.13 + uz * 0.05 * s, p.floor(P.x, P.z) + 0.30, P.z + uz * 0.13 - ux * 0.05 * s);
        if (dp < 0.75 && n < 3 && n >= this.paws) { this.paws = n + 1; this.B.act('paw', { side: s, at: this.paw, dur: 0.85, again: true }); if (!flat) for (const h of this.g.player.hands) h.pulse && h.pulse(0.12, 30); }
        if (this.T > 5.4) { this.set('come'); this.bored = rnd(1.5, 4); } break; }
      case 'go': this.goFor(dt); break;
      case 'take': td.stop(); if (this.T > 0.12) { this.set('bring'); } break;
      case 'eat': { const it = G.x; td.stop(); if (!it || it.dead || it.heldBy) { this.set('come'); break; } td.face = td.faceV.set(it.pos.x, it.pos.z); td.idle = 'eat'; const n = (this.T * 3.2) | 0; if (this.T > 0.3 && n !== this.chomp) { this.chomp = n; this.g.sfx('munch', it.pos, 0.4); td.mouthPos(_a); this.g.crumbs && this.g.crumbs.burst(_a.clone(), ['#d9a05b', '#8a5a2a', '#f2d8a0'], 5, 0.5); }
        if (this.T > 2.1) { this.g.items.remove(it); this.g.items.queueRespawn(it.type); G.x = null; this.g.sfx('gulp', td.pos, 0.4); td.idle = 'stand'; td.happyT = 3; this.B.act('lick'); this.n++; td.lisaSay('teddyAte', 3); this.set('come'); } break; }
      case 'no': {      // (chocolate, or something with raisins or onion in: a sniff, and he leaves it)
        td.stop(); td.face = td.faceV.set(this.see.x, this.see.z); if (this.T < 1.4) p.pose = 'sniff'; else if (p.pose === 'sniff') { p.pose = null; this.B.act('sneeze', { again: true }); td.lisaSay('teddyNo', 4) || p.tell('never', "That's not safe for dogs, so Teddy's left it. Clever boy!", 4); } if (this.T > 2.3) { this.sulk = true; this.set('come'); } break; }
      case 'stuck': {      // (behind a door, or up out of reach: he tells it off, gives it a moment, and comes back)
        td.stop(); td.face = td.faceV.set(this.see.x, this.see.z); td.idle = 'stand'; const up = this.see.y - p.floor(td.x, td.z), d = td.distTo(this.see.x, this.see.z); if (up > 0.45 && up < 2 && d < 1.1 && !this.shut) p.pose = 'up'; const n = this.T < 0.15 ? 0 : this.T < 1.7 ? 1 : 2; if (n > this.barked) { this.barked = n; this.say(n === 1 ? 'barks' : 'barks2', 1.1); }
        if (this.shut && this.T > 0.5 && (this.doorT -= dt) < 0) { this.doorT = 0.25; if (!(this.door.rayHit(this.dray) < 1)) { this.shut = false; if (G.again++ < 3) { G.stall = 0; G.best = 9; this.set('go'); break; } } }      // (you've opened it for him)
        if (this.T > (this.shut ? 5 : 3.4)) { if (G.k !== 'person' || this.shut) p.tell(this.shut ? 'shut' : 'high', this.shut ? 'Teddy can\'t get past that door. Open it for him!' : "Teddy can't reach that one", 4); if (G.k === 'item') td.skip(G.x); G.x = null; this.sulk = true; this.set('come'); } break; }
      default: this.set('come');
    }
  }
  // back in front of you
  here(dp) {
    const td = this.td, had = this.mouth.x, k = this.mouth.k; if (had) { this.putDown(true); this.n++; this.fails = 0; td.happyT = 3; if (k !== 'person') this.say('bark'); else later(() => this.on && this.say('barks2'), 500); if (td.puff > 0.35) later(() => this.on && !this.mouth.x && this.say('pant'), 1300); this.bored = 5; if (this.n > 1 && !this.g.player.flatMode) this.p.tell('game2', 'Point at Teddy and press again when you\'ve finished playing', 5); }
    else if (this.sulk) { this.B.act('tilt', { again: true }); this.say('whine'); } this.sulk = false; this.set('ready'); this.sit = !this.w.x || Math.random() < 0.3; if (had) this.left = max(this.left, 40); this.waitT = dp > 2.4 ? 4 : 0.8;
  }
  ready(dt, dp, P) {
    const td = this.td, p = this.p, W = this.w, L = W.x ? this.at : P, dx = L.x - td.x, dz = L.z - td.z; td.stop(); td.idle = this.sit ? 'sit' : 'stand'; if (W.x) td.happyT = max(td.happyT, 0.2);
    // his neck only goes so far: past that, he turns round
    if (hypot(dx, dz) > 0.22 && !(this.ant && ANTICS[this.ant.k].pose === 'situp')) { const a = abs(wrap(atan2(dx, dz) - td.yaw)); if (a > (W.x ? 0.9 : 0.5)) this.turning = true; else if (a < 0.28) this.turning = false; if (this.turning && !td.spin) td.face = td.faceV.set(L.x, L.z); }
    if (dp > 2.4 && this.T > this.waitT) { this.set('come'); return; }
    const a = this.ant; if (a) { const A = ANTICS[a.k]; a.t += dt; if (A.stand) td.idle = 'stand'; if (A.pose) p.pose = A.pose; if (A.at && !a.did && a.t > A.at[0]) { a.did = true; A.at[1](this); } if (a.t > A.dur) { this.quit(); this.bored = max(1.5, (W.x ? rnd(4, 7) : rnd(7, 12)) - A.dur); this.sit = Math.random() < (W.x ? 0.35 : 0.7); } return; }
    if (p.off < 1.5 || p.pawing > 0 || p.eyeing > 0) { this.bored = max(this.bored, 2.5); return; }      // (being stroked, or offered something)
    if ((this.bored -= dt) < 0) { let k; do k = any(WHICH); while (this.last.includes(k)); this.antic(k); }
  }
  antic(k) { this.quit(); this.last.push(k); if (this.last.length > 3) this.last.shift(); if (k === 'leg') { this.pawed = 0; this.set('leg'); return; } this.ant = { k, t: 0, did: false }; if (ANTICS[k].go) ANTICS[k].go(this); }

  // ---------------- after it! ----------------
  goFor(dt) {
    const td = this.td, p = this.p, G = this.go, x = G.x, who = G.k === 'person'; if (!x || G.k === 'item' && (x.dead || x.heldBy) || G.k === 'loose' && x.heldBy || who && x.state === 'grabbed') { G.x = null; this.set('come'); return; }      // (smashed, or you've got it back)
    if (who && x.state !== 'ko') { G.x = null; if (this.T > 0.5) { this.say('barks2'); x.say(any(['Beat you to it, Teddy!', "I'm up, I'm up!", 'Too slow, Teddy! Good boy, though.']), 4); } this.set('come'); return; }      // (up already)
    if (who) { if (this.T < 9 && x.stateT > 1.1) x.stateT = 1.1; if ((G.limbT -= dt) < 0) { G.limbT = 0.4; G.limb = this.limbOf(x); } x.rag.tip(G.limb, _t); } else this.where(G.k, x, _t);      // (they lie there and wait for him)
    if (G.k === 'item' && this.T > 0.1 && _t.distanceToSquared(this.see) > 2.2) { G.x = null; this.sulk = true; this.set('come'); return; }      // (tidied away)
    this.see.copy(_t); td.face = td.faceV.set(_t.x, _t.z); const d = td.distTo(_t.x, _t.z), fl = p.floor(td.x, td.z), v = this.fast(G.k, x), up = (G.k === 'loose' ? _t.y - min(x.halfY || 0.05, 0.6) : _t.y) - fl, reach = G.k === 'loose' ? 0.32 + min(0.45, x.size * 0.4) : 0.42;
    if (v > 0.5 && this.T < 6 || d < G.best - 0.08) { G.best = d; G.stall = 0; } else G.stall += dt;      // (how near he's got to where it's come to rest: it may have flown right over him)
    if ((this.doorT -= dt) < 0) { this.doorT = 0.12; if (d > 0.5 && this.shutDoor(_t)) { this.jammed(true); return; } }
    const close = d < reach || (G.stall > 0.7 && d < reach + 0.38);
    if (close && v < 2.2 && this.T > 0.25) { td.stop(); if (up < 0.36) this.take(); else if (up < 0.72) { p.pose = 'up'; if ((G.upT += dt) > 0.6) this.take(); } else if (v > 0.4) G.high = 0; else if ((G.high += dt) > 0.4) this.jammed(false); return; }      // (up on the sofa: he hops up for it; still in the air: he waits for it to come down)
    if (G.stall > 2.4 || this.jam || this.T > 9 + G.d0 / 1.4) { this.jammed(false); return; }
    if (d > reach * 0.8) td.goTo(_t.x, _t.z, d > 0.9 ? 3.1 : 1.5, reach * 0.75); else td.stop();
  }
  jammed(door) { this.shut = door; this.barked = 0; this.td.stop(); this.fails++; this.set('stuck'); }
  // a shut door between him and where he's off to next
  shutDoor(to) {
    const td = this.td, D = td.room.doors; if (!D || !D.length) return false; let x = to.x, z = to.z; const wp = td.path && td.path[min(td.pathI, td.path.length - 1)]; if (wp && this.st === 'go') { x = wp.x; z = wp.y; } const d = min(0.75, td.distTo(x, z)); if (d < 0.05) return false; const y = this.p.floor(td.x, td.z) + 0.3;
    _ray.origin.set(td.x, y, td.z); _ray.direction.set(x - td.x, 0, z - td.z).normalize(); for (const q of D) { if (!q.group || !q.rayHit) continue; const t = q.rayHit(_ray); if (!(t < d)) continue; _bx.setFromObject(q.group); if (_bx.max.y - _bx.min.y < 1.4) continue; _bx.expandByScalar(0.12); if (_bx.containsPoint(_ray.at(t, _b))) { this.door = q; this.dray.copy(_ray); return true; } } return false;
  }
  // which of their sleeves or trouser legs: the handiest that's on your side of them, and nowhere near their head
  limbOf(c) { const td = this.td, P = this.g.player.head; let b = 'lLegR', bd = 1e9; c.rag.pos('head', _b); for (const n of LIMBS) { if (!c.rag.parts[n]) continue; c.rag.tip(n, _a); const d = td.distTo(_a.x, _a.z) + 0.5 * hypot(_a.x - P.x, _a.z - P.z) + max(0, _a.y - this.p.floor(_a.x, _a.z) - 0.3) * 4 + (_a.distanceTo(_b) < 0.5 ? 5 : 0) + (n[1] === 'A' ? 0.6 : 0); if (d < bd) { bd = d; b = n; } } return b; }

  // ---------------- got it ----------------
  take() {
    const G = this.go, k = G.k, x = G.x, M = this.mouth, td = this.td, p = this.p; p.pose = null;
    if (k === 'loose' && NOT.test(x.name || '')) { G.x = null; this.say('sniff'); this.set('no'); return; }
    if (k === 'item') { if (NEVER.has(x.type)) { td.skip(x); G.x = null; this.say('sniff'); this.set('no'); return; }
      if (p.roam && p.offer(x) && x !== p.ball && !p.wanted(x) && Math.random() < 0.45) { this.chomp = -1; this.set('eat'); return; } }      // (well, you did throw a sausage roll)
    M.k = k; M.x = x; M.t = 0; M.big = false; M.far = 0; G.x = null; this.B.act('nip', { again: true });
    if (k === 'item') { x.resting = true; x.thrownByPlayer = false; x.vel.set(0, 0, 0); M.p0.copy(x.pos); M.off.set(0, 0, 0); const c = x.obj.children[0], z = c && foodSize(x.type); if (z && x.up) M.off.y = (c.position.y + (z.low + z.high) / 2) * x.obj.scale.y; if (x === p.ball) p.mouthful = false; }
    else if (k === 'loose') this.takeLoose(x); else this.takePerson(x); this.g.sfx('pickup', td.pos, 0.3); this.set('take');
  }
  takeLoose(e) {
    const M = this.mouth, L = this.g.loose, s = e.shape ? e.shape.size : _a.set(e.size, e.size, e.size), o = [0, 1, 2].sort((a, b) => s.getComponent(b) - s.getComponent(a)), l = s.getComponent(o[0]), m = s.getComponent(o[1]), n = s.getComponent(o[2]), kg = e.mass || 0.3; L.take(e); L.centreOf(e, M.p0); e.mesh.getWorldQuaternion(M.q0);
    M.big = !(l < 0.36 && kg <= 1 && m < 0.30 || l < 0.95 && m < 0.09 && kg <= 1.2);
    if (!M.big) {      // across his mouth, the longest way sideways and its thinnest way up
      AX[o[0]].set(1, 0, 0); AX[o[1]].set(0, 0, 1); AX[o[2]].set(0, 1, 0); if (_a.crossVectors(AX[0], AX[1]).dot(AX[2]) < 0) AX[o[1]].multiplyScalar(-1); _mx.set(AX[0].x, AX[1].x, AX[2].x, 0, AX[0].y, AX[1].y, AX[2].y, 0, AX[0].z, AX[1].z, AX[2].z, 0, 0, 0, 0, 1); M.qr.setFromRotationMatrix(_mx); M.off.set(0, -n * 0.3, 0.012 + min(0.06, m * 0.3)); return; }
    // by an edge, along the floor
    const td = this.td; M.dir = M.dir0 = atan2(M.p0.x - td.x, M.p0.z - td.z); _a.set(sin(M.dir), 0, cos(M.dir)); _q.copy(M.q0).invert(); _a.applyQuaternion(_q); M.L = min(0.75, abs(_a.x) * s.x / 2 + abs(_a.y) * s.y / 2 + abs(_a.z) * s.z / 2); this.B.act('tug', { again: true }).dur = 1e9; this.say('growl', 0.7);
  }
  // (nobody gets hurt: a sleeve or a trouser leg, a slow pull, and it gives if they're caught on something)
  takePerson(c) {
    const M = this.mouth, w = this.g.physics.world, part = c.rag.parts[this.go.limb || this.limbOf(c)]; M.big = true; M.limb = part.def.name; if (!this.body) { this.body = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, collisionFilterGroup: 0, collisionFilterMask: 0 }); this.body.addShape(new CANNON.Sphere(0.03)); }
    if (!this.body.world) w.addBody(this.body); c.unseat && c.unseat(); c.grabbedBy++; c.state = 'grabbed'; c.stateT = 0; c.rag.flung = false; c.rag.setMode('ragdoll', 0.12); c.pendingLine = null;
    c.rag.tip(M.limb, _a); this.td.mouthPos(_m); const b = part.body, p = this.body.position; p.set(_m.x, _m.y, _m.z); this.body.velocity.setZero(); const l = b.pointToLocalFrame(new CANNON.Vec3(_a.x, _a.y, _a.z)); M.joint = new CANNON.PointToPointConstraint(this.body, new CANNON.Vec3(0, 0, 0), b, l, 60); w.addConstraint(M.joint); for (const q of c.rag.list) q.body.wakeUp();
    this.B.act('tug', { again: true }).dur = 1e9; this.say('growl', 0.7); c.say(any(M.limb[1] === 'A' ? TUGGED.arm : TUGGED.leg), 5);
  }
  // still coming? (a big thing or a person: they can get caught on the furniture)
  pulling(dt) { const M = this.mouth; if (M.far > 0.85) { if ((this.caught = (this.caught || 0) + dt) > 1.3) { this.caught = 0; this.putDown(false); this.sulk = false; this.set('come'); return false; } } else this.caught = 0; return true; }
  // every picture, once he's moved: it goes where his mouth goes
  carry(dt) {
    const M = this.mouth, x = M.x, td = this.td; if (!x) return; M.t += dt; const k = ease(M.t / 0.16); td.mouthPos(_m);
    if (M.k === 'item') { if (x.dead || x.heldBy) { this.lost(); return; } _a.copy(_m).sub(M.off); x.pos.lerpVectors(M.p0, _a, k); x.prev.copy(x.pos); x.vel.set(0, 0, 0); x.resting = true; x.restTime = 0; x.obj.position.copy(x.pos); return; }
    const L = this.g.loose; if (M.k === 'loose') { if (x.heldBy || L.held === x) { this.lost(); return; }
      if (!M.big) { this.B.turn('head', _q); _a.copy(M.off).applyQuaternion(_q).add(_m); _q.multiply(M.qr); L.place(x, _b.lerpVectors(M.p0, _a, k), _q2.copy(M.q0).slerp(_q, k)); return; }
      // (towed: it follows round behind like something on a string, the near edge up in his mouth, the rest on the floor)
      L.centreOf(x, _b); let dx = _b.x - _m.x, dz = _b.z - _m.z, d = hypot(dx, dz) || 0.01; const R = M.L * 0.82; if (d > R) { const f = 1 - (R + (d - R) * exp(-dt * 14)) / d; _b.x -= dx * f; _b.z -= dz * f; dx *= 1 - f; dz *= 1 - f; } M.dir += wrap(atan2(dx, dz) - M.dir) * min(1, dt * 8);
      const fl = L.floorBy(x, _b.x, _b.z), tip = asin(clamp((_m.y - fl) / max(0.3, M.L * 2), 0, 0.5)) * k * 0.9; _q.setFromAxisAngle(UP, M.dir - M.dir0).multiply(M.q0); _a.set(-cos(M.dir), 0, sin(M.dir)); _q2.setFromAxisAngle(_a, -tip).multiply(_q); _b.y = fl + L.below(x, _q2); this.see.copy(_b); L.place(x, _b, _q2); M.far = 0; return; }
    if (x.state !== 'grabbed' || x.grabbedBy > 1 || !this.body) { this.lost(); return; } const b = this.body, i = 1 / max(dt, 1e-3); b.velocity.set((_m.x - b.position.x) * i, (_m.y - b.position.y) * i, (_m.z - b.position.z) * i); b.position.set(_m.x, _m.y, _m.z); x.stateT = 0; x.rag.tip(M.limb, this.see); M.far = this.see.distanceTo(_m);
  }
  // you've taken it off him
  lost() { const M = this.mouth; if (M.k === 'person') this.unhold(M.x, null); M.x = M.k = null; M.big = false; this.B.stopAct('tug'); this.td.back = false; if (this.st === 'bring' || this.st === 'take') this.set('come'); }
  putDown(toYou) {
    const M = this.mouth, x = M.x, k = M.k, td = this.td, p = this.p, P = this.g.player.head; if (!x) return; M.x = M.k = null; M.big = false; this.B.stopAct('tug'); td.back = false; this.B.act('nip', { again: true });
    this.toy = k === 'item' ? x : null; if (k === 'item') { x.resting = false; x.vel.set(toYou ? (P.x - td.x) * 0.35 : 0, 0.2, toYou ? (P.z - td.z) * 0.35 : 0); x.spin.set(1, 0, 1); x.thrownByPlayer = false; td.skip(x); if (x === p.ball) { p.mouthful = false; p.ballWas = null; p.rollT = toYou ? 2 : 0; this.g.sfx('bounce', td.pos, 0.35); } }
    else if (k === 'loose') { x.vel = new V3(0, 0, 0); x.spin = new V3(0, 0, 0); this.g.loose.flying.add(x); }
    else this.unhold(x, any(BROUGHT[x.id] || ['Good boy, Teddy!']));
  }
  unhold(c, line) { const M = this.mouth, w = this.g.physics.world; if (M.joint) { w.removeConstraint(M.joint); M.joint = null; } if (this.body && this.body.world) w.removeBody(this.body); c.grabbedBy = max(0, c.grabbedBy - 1); if (c.grabbedBy > 0 || c.state !== 'grabbed') return; c.state = 'ko'; c.stateT = 1.4; c.rag.setMode('ragdoll', 0); c.pendingLine = line; }
  dispose() { if (this.mouth.x && this.mouth.k === 'person') { try { this.unhold(this.mouth.x, null); } catch (e) {} } this.mouth.x = this.go.x = this.w.x = this.door = this.toy = null; this.on = false; if (this.body && this.body.world) this.g.physics.world.removeBody(this.body); this.body = null; if (this.mark) { this.mark.removeFromParent(); for (const o of this.mark.children) { if (o.geometry && o.isMesh) o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } this.mark = null; } }

  // ---------------- looked at (a phone or a computer): the same ring and glow as pointing at him in the headset ----------------
  marked(dt) {
    const g = this.g, P = g.player, p = this.p; let on = P.flatMode && !this.on && p.free && !p.holding && !(P.flatHolder && P.flatHolder.held) && !g.renderer.xr.isPresenting && p.off > 1.5;
    if (on) { if ((this.markT = (this.markT || 0) - dt) < 0) { this.markT = 0.12; this.markOn = p.aimed(g.camera, true, 8) && (!P.canReach || P.canReach(this.td.headPos(_a)) || P.canReach(this.B.at('sp2', 0, 0.3, 0, _a))); } on = this.markOn; } else this.markOn = false; const k = this.markK = clamp((this.markK || 0) + (on ? dt : -dt) * 7, 0, 1); if (!k) { if (this.mark) this.mark.visible = false; return; }
    if (!this.mark) { const G = this.mark = new THREE.Group(), cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.3, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: 0x56d98c, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })), ring = new THREE.Mesh(new THREE.RingGeometry(0.235, 0.247, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, side: THREE.DoubleSide, fog: false })); glow.scale.setScalar(0.62); G.add(glow, ring); G.renderOrder = 30; for (const o of G.children) { o.renderOrder = 30; o.frustumCulled = false; o.raycast = () => {}; o.userData.live = true; } this.td.scene.add(G); }
    const M = this.mark; M.visible = true; this.B.at('chest', 0, 0.28, 0.04, M.position); g.camera.getWorldPosition(_a); M.children[1].lookAt(_a); M.children[1].scale.setScalar(clamp(_a.distanceTo(M.position) * 0.35, 0.9, 1.5)); M.children[0].material.opacity = 0.14 * k; M.children[1].material.opacity = 0.85 * k;
  }
}
