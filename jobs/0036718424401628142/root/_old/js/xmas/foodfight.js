// THE FOOD FIGHT: throw a few too many bits of food about (four or five in 25 seconds, sooner if they land on somebody) and someone shouts FOOD FIGHT!
// Three or four of the family near you join in for half a minute or so: they get in behind a sofa or a table, grab what's near, wind up and throw it, at you and at each
// other, well enough to hit you if you stand still. The rest keep out of the way; Karen's horrified, and gets the cloth out after; nobody ever throws at Nan, who's
// enjoying it, and eats what lands by her. Then it dies down by itself, there's a word on who got whom, and it can't start again for a couple of minutes.
//
//   threw(it, sp)     you've thrown something (player.onRelease)          landed(c, it)    it hit somebody (main.js hits())
//   update(dt)        once a picture, after the people                    stop(true)       all of it away at once (played again, leaving, a car, the other games)
//   on                there's one going on (anybody it's got has active = false and life.k = 'fight', the same as a game taking them)
//
// HOW: what's in their hands and in the air is the game's own food (foods.js), so it's drawn with the rest of it, lands where it should, and you can pick it up and
// throw it back. The throw is a habit (habits.js) laid over whatever their body's doing. Nothing's made while it's going on but the food itself, from the same pool
import * as THREE from 'three';
import { FOODS } from '../config.js';
import { HABITS, aimMix, chestTurn } from './habits.js';
import { ballistic } from '../character.js';
import { sweep } from '../sweep.js';
import { hitWord, showHit } from './hitwords.js';
import { fingersTo } from './handto.js';
import { Splats, measure } from './splats.js';
import { Space } from './fightspace.js';
import { SAY } from './foodfight_say.js';
import { FAMILY } from './family.js';

const v3 = () => new THREE.Vector3(), _a = v3(), _b = v3(), _c = v3(), _d = v3(), _mid = v3(), _zero = v3(), _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0), _s2 = new THREE.Vector2(), _sw = {};
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (x, to, dt, rate) => x + (to - x) * (1 - Math.exp(-dt * rate));

export const TUNE = { window: 25, need: 4.3, hit: 0.35, len: [32, 43], cool: [130, 160], near: 10, far: 16, most: 8, gap: [0.42, 0.75] };
// who can throw: how straight (the smaller the straighter), and how quick they are about it. (Not Nan, not Karen, and Michael's happier watching)
const ARM = { tommy: [0.8, 1], jimmy: [0.6, 1.1], charli: [1, 1.05], sophie: [1.15, 0.95], paul: [1.3, 0.95], lisa: [0.9, 1] };
// what they throw, and the colours it leaves behind
const COL = { roastie: ['#d89a3a', '#f0cd7a', '#8a5a20'], sprout: ['#5c9a34', '#8fc45a', '#3c6a20'], mincepie: ['#d99a4e', '#5a1e10', '#f2cf8a'], pigblanket: ['#b0603a', '#e08a6a', '#7a3a20'], sausageroll: ['#d9a05b', '#b0603a', '#f2d8a0'], pudding: ['#3a1e10', '#f6efe2', '#7a2a1a'], turkeyleg: ['#b8763a', '#f0e6d2', '#8a5a2a'], celebration: ['#7a4020', '#d4a21a', '#c81e2a'], qstreet: ['#7a2a9a', '#d4a21a', '#6a3a1a'] };
// ...and what it leaves on their clothes, and at the edge of your view: mustard, custard, gravy and sprout. (Nothing pink or red: that would look like skin, or worse)
const STAIN = { sprout: ['#5c9a34', '#8fc45a', '#3c6a20'], pudding: ['#4a2a14', '#ffe680', '#ffe680'], celebration: ['#5a3418', '#7a4a24', '#ffe680'], qstreet: ['#5a3418', '#7a4a24', '#ffe680'] }, MUSTARD = ['#e6bd1e', '#ffe680', '#6a4420'];
const THROWS = ['roastie', 'roastie', 'mincepie', 'sprout', 'pigblanket', 'sausageroll', 'pudding', 'turkeyleg', 'mincepie'];
const BIG = [['FOOD FIGHT!', '#ffd400'], ['SPLAT!', '#ffd27a'], ['BOP!', '#ffd27a'], ['TAP!', '#ffd27a'], ['OOF!', '#ffd27a'], ['POW!', '#ffd27a'], ['BIFF!', '#ffd27a']];      // (the words that'll be wanted)
const FLOORS = []; for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) if (i * i + j * j <= 100) FLOORS.push([i, j]); FLOORS.sort((a, b) => a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]);
const SURE = ['roastie', 'mincepie'];
const HELD = { npc: true };      // (whose hand it's in, as far as the food's concerned: not yours, so nothing you do picks it out of their hand)

// ================= the throw =================
// a proper overarm one, for the right hand. Each row: when, the right upper arm and forearm, the left ones (which way they point: x to their left, y up, z ahead), the
// chest round (+ the right shoulder forward) and over, the weight ahead, and down. Up from the tummy; back behind the ear with the other arm out at who's getting it; the
// hips and chest first, then the elbow, then the hand; let go; and the arm carries on down across them
const KEYS = [
  [0.00, -0.25, -0.85, 0.45, 0.20, 0.45, 0.85, 0.30, -0.75, 0.50, -0.15, 0.25, 0.95, 0.00, 0.05, 0.00, 0.02],
  [0.28, -0.75, -0.20, 0.00, -0.20, 0.80, 0.35, 0.35, -0.10, 0.95, 0.10, 0.15, 1.00, -0.35, -0.05, -0.03, 0.03],
  [0.56, -0.85, 0.25, -0.50, -0.25, 0.80, -0.60, 0.30, 0.10, 1.00, 0.10, 0.25, 1.00, -0.60, -0.16, -0.06, 0.04],
  [0.68, -0.65, 0.45, 0.55, -0.30, 0.75, -0.50, 0.40, -0.30, 0.70, 0.10, 0.10, 1.00, -0.05, 0.05, 0.03, 0.04],
  [0.76, -0.35, 0.40, 0.95, 0.00, 0.45, 0.95, 0.50, -0.60, 0.25, 0.10, -0.10, 0.80, 0.35, 0.22, 0.07, 0.05],
  [0.92, 0.10, -0.35, 1.00, 0.45, -0.55, 0.75, 0.55, -0.70, -0.15, 0.20, -0.40, 0.50, 0.55, 0.34, 0.08, 0.05],
  [1.15, 0.05, -0.75, 0.70, 0.40, -0.55, 0.75, 0.40, -0.85, 0.00, 0.10, -0.50, 0.70, 0.35, 0.22, 0.05, 0.03],
  [1.50, -0.15, -0.95, 0.20, 0.05, -0.60, 0.80, 0.20, -0.95, 0.10, 0.05, -0.70, 0.60, 0.00, 0.04, 0.00, 0.00],
], GO = 0.765, OVER = 1.5, W = new Float32Array(16);
// (through every row and never stopping at one: a smooth curve, its speed at each row the slope from the one before to the one after)
function at(T) {
  let i = 0; while (i < KEYS.length - 2 && T > KEYS[i + 1][0]) i++; const A = KEYS[i], B = KEYS[i + 1], P = KEYS[Math.max(0, i - 1)], N = KEYS[Math.min(KEYS.length - 1, i + 2)], h = B[0] - A[0], u = clamp((T - A[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u;
  const h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2; for (let k = 1; k < 17; k++) { const ma = i ? (B[k] - P[k]) / (B[0] - P[0]) * h : 0, mb = i < KEYS.length - 2 ? (N[k] - A[k]) / (N[0] - A[0]) * h : 0; W[k - 1] = h0 * A[k] + h1 * ma + h2 * B[k] + h3 * mb; }
  return W; }
const heels = (c, l, r) => { const g = c.gait; if (g) { g.footUp[0] = l; g.footUp[1] = r; g.footF = c.rag.frameNo; } };
const fing = { curl: 0, thumb: 0 };

// ================= how they stand while it's going on =================
// (a habit like any other, for as long as they're in it. Everything eases: f's weights are moved along in FoodFight.update)
HABITS.foodfight = { dur: 1e5, hand: true, start(c, h) { h.dur = 1e5; }, end(c) { c.crouchK = 0; },
  pose(c, r, u, e, t, h) {
    const f = h.f, k = r.height / 1.68, lo = f.low * e, bo = Math.abs(Math.sin(t * 5.2 + f.ph)) * (1 - f.low) * (1 - f.wt) * e;
    // down behind the sofa, or on their toes out in the open: what they're about to throw in one hand, the other up ready
    aimMix(r, 'uArmR', -0.28, -0.82, 0.45 + 0.1 * lo, e); aimMix(r, 'lArmR', 0.22, 0.42 + 0.12 * bo, 0.85, e); aimMix(r, 'uArmL', 0.4, -0.6 + 0.1 * bo, 0.7, e); aimMix(r, 'lArmL', -0.25, 0.7, 0.6, e);
    let drop = 0.12 + 0.62 * f.low, lean = 0.1 + 0.3 * f.low, yaw = 0, pitch = -0.1 - 0.32 * f.low, roll = 0, turnH = 0, sh = 0;
    // reaching for something near
    if (f.reach > 0.001) { const w = f.reach * e; aimMix(r, 'uArmR', f.rx * 0.8 - 0.15, f.ry - 0.25, 0.9, w); aimMix(r, 'lArmR', f.rx, f.ry, 1, w); lean += 0.3 * f.reach * (f.ry < -0.3 ? 1.6 : 0.6); drop = Math.max(drop, f.ry < -0.5 ? 0.75 * f.reach : 0); pitch += 0.35 * f.reach; }
    // a throw
    if (f.wt > 0.001) { const K = at(f.T), w = f.wt * e; aimMix(r, 'uArmR', K[0], K[1], K[2], w); aimMix(r, 'lArmR', K[3], K[4], K[5], w); aimMix(r, 'uArmL', K[6], K[7], K[8], w); aimMix(r, 'lArmL', K[9], K[10], K[11], w);
      yaw += K[12] * f.wt; lean += (K[13] - lean) * f.wt; sh += K[14] * k * f.wt; r.bob -= K[15] * k * w; drop *= 1 - 0.85 * f.wt; pitch *= 1 - f.wt; turnH -= K[12] * 0.3 * f.wt; const up = sm(0.62, 0.8, f.T) * (1 - sm(1.05, 1.4, f.T)) * w; heels(c, 0.1 * sm(0.3, 0.55, f.T) * (1 - sm(0.6, 0.7, f.T)) * w, 0.55 * up); }
    // got one: both arms up, and a hop
    if (f.cheer > 0.001) { const w = f.cheer * e, j = Math.abs(Math.sin(t * 9)); aimMix(r, 'uArmR', -0.38, 1, 0.12, w); aimMix(r, 'lArmR', -0.12 + 0.15 * j, 1, 0.1, w); aimMix(r, 'uArmL', 0.42, 0.95, 0.15, w); aimMix(r, 'lArmL', 0.1 - 0.12 * j, 1, 0.12, w); drop *= 1 - f.cheer; lean *= 1 - 1.3 * f.cheer; pitch -= 0.15 * f.cheer; r.bob += 0.025 * j * w; heels(c, 0.35 * j * w, 0.35 * j * w); }
    // been got: arms out, look at the state of it, and a laugh
    if (f.got > 0.001) { const w = f.got * e, la = Math.sin(t * 21) * 0.045 * f.got; aimMix(r, 'uArmR', -0.62, -0.62, 0.35, w); aimMix(r, 'lArmR', -0.55, 0.1 + la, 0.8, w); aimMix(r, 'uArmL', 0.62, -0.62, 0.35, w); aimMix(r, 'lArmL', 0.55, 0.1 - la, 0.8, w); lean += (-0.06 - lean) * f.got + la; pitch += (0.42 - pitch) * f.got; drop *= 1 - 0.8 * f.got; roll += Math.sin(t * 6) * 0.08 * f.got; }
    // something coming: right down, arms over their head
    if (f.duck > 0.001) { const w = f.duck * e * (f.cower ? clamp(c.ffTurn * 1.6 - 0.3, 0, 1) : 1); aimMix(r, 'uArmR', -0.55, 0.35, 0.75, w); aimMix(r, 'lArmR', 0.75, 0.6, -0.1, w); aimMix(r, 'uArmL', 0.55, 0.35, 0.75, w); aimMix(r, 'lArmL', -0.75, 0.6, -0.1, w); drop += (1 - drop) * f.duck; lean += (0.6 * (f.cower ? clamp(c.ffTurn, -0.2, 1) : 1) - lean) * f.duck; pitch += (0.35 - pitch) * f.duck; }
    if (drop > f.deep) { lean += (drop - f.deep) * 0.35; drop = f.deep; } c.crouchK = drop * e; chestTurn(r, _X, lean * e); chestTurn(r, _Y, yaw * e); r.shiftZ = (r.shiftZ || 0) + sh * e; const x = f.head; x.yaw = turnH * e; x.pitch = pitch * e; x.roll = roll * e; c.headExtra = x;      // (deep: as far down as what they're wearing lets them)
    // the fingers round it, and open as it goes
    fing.curl = f.food ? 0.62 : f.T > GO && f.wt > 0.3 ? 0.06 : 0.25; fing.thumb = f.food ? 0.5 : 0.12; fingersTo(r, 'R', fing, 0.016, f.food ? 12 : 30); } };
// anybody you've walked right into a corner: the same as ducking
HABITS.ffCower = { dur: 1e5, start(c, h) { h.dur = 1e5; }, end(c) { c.crouchK = 0; }, pose(c, r, u, e, t) { const w = e * clamp(c.ffTurn * 1.6 - 0.3, 0, 1), s = Math.sin(t * 7) * 0.03;      // (the arms up once they've turned away, not past your nose on the way round)
    aimMix(r, 'uArmR', -0.55, 0.35, 0.75, w); aimMix(r, 'lArmR', 0.75, 0.6, -0.1, w); aimMix(r, 'uArmL', 0.55, 0.35, 0.75, w); aimMix(r, 'lArmL', -0.75, 0.6, -0.1, w); const d = c.id === 'sophie' ? 0.36 : 1; c.crouchK = d * e; chestTurn(r, _X, ((0.6 + (1 - d) * 0.35) * clamp(c.ffTurn, -0.2, 1) + s) * e);      // (ffTurn: 1 once they've turned away from you. Never leaning at you)
    c.headExtra = { yaw: 0, pitch: 0.35 * w }; } };
// Karen: hands on her head, watching it happen to a clean floor
HABITS.ffHorror = { dur: 3.4, pose(c, r, u, e, t) { const s = Math.sin(t * 5) * 0.12; aimMix(r, 'uArmL', 0.8, 0.42, 0.35, e); aimMix(r, 'lArmL', -0.72, 0.62, -0.12, e); aimMix(r, 'uArmR', -0.8, 0.42, 0.35, e); aimMix(r, 'lArmR', 0.72, 0.62, -0.12, e); chestTurn(r, _X, 0.08 * e); c.headExtra = { yaw: s * 2.2 * e, pitch: 0.06 * e }; } };
// ...and after, right down with the cloth (habits.js wipe, but it's the floor)
HABITS.ffWipe = { dur: 3.4, who: ['karen'], prop: 'cloth', end(c) { c.crouchK = 0; }, pose(c, r, u, e, t) { const a = t * 6.5; c.crouchK = 0.92 * e; chestTurn(r, _X, 0.62 * e); aimMix(r, 'uArmR', -0.22, -0.8, 0.6, e); aimMix(r, 'lArmR', -0.1 + 0.32 * Math.sin(a), -0.85, 0.5 + 0.2 * Math.cos(a), e); aimMix(r, 'uArmL', 0.45, -0.75, 0.5, e); aimMix(r, 'lArmL', -0.5, -0.35, 0.7, e); c.headExtra = { yaw: 0, pitch: 0.2 * e }; } };
// Nan, eating what's landed by her (the same as she eats anything she's given: habits.js nibble; the food itself is the bit that was thrown)
HABITS.ffNibble = { dur: 4.4, sit: true, start(c, h) { h.two = false; h.last = 0.5; }, pose(c, r, u, e, t, h, H) { HABITS.nibble.pose(c, r, u, e, t, h, H); } };

// ================= the fight =================
export class FoodFight {
  constructor(g) {
    this.g = g; this.t = 0; this.phase = null; this.cool = 0; this.log = []; this.F = []; this.air = []; this.yours = []; this.todo = []; this.score = new Map(); this.sayT = 0; this.busyT = 0; this.v = v3(); this.was = null; this.low = [];
    this.space = new Space(g, { off: (c, x, z) => this.outOf(c, x, z), low: (c, down) => this.cower(c, down) }); this.pre = null; this.floors = new Set(); this.bits = new Splats(g); const p = g.player, was = p.onRelease; p.onRelease = (it, h, sp) => { if (was) was(it, h, sp); this.threw(it, sp); };
  }
  get on() { return !!this.phase; }
  // (not while Nan's hungry, you're driving, or somebody's being flung)
  can() { const g = this.g, m = g.modeNow ? g.modeNow() : null; if (this.broken || !g.life || g.modeId === 'hangry' || (g.G && g.G.over) || g.player.drive || (g.dream && g.dream.on) || (g.carrier && g.carrier.who)) return false; return !(g.modeId === 'fling' && (!m || !m.started || m.carry || m.flying || m.vrHeld)); }
  // (and it carries on, whatever you do, short of driving off or playing something else)
  still() { const g = this.g, m = g.modeNow ? g.modeNow() : null; return !!g.life && g.modeId === this.game && !(g.G && g.G.over) && !g.player.drive && !(g.dream && g.dream.on) && !(this.fling && !(m && m.started && m.finishing == null)); }
  food(it) { const d = it && it.def; return !!d && !d.prop && !d.drink; }

  // ---------------- what sets it off ----------------
  threw(it, sp) { if (!this.food(it) || !(sp > 2)) return; if (this.on) { let real = true; const a = this.air.findIndex(q => q.it === it && it.thrower === q); if (a >= 0) { real = this.air[a].real; this.air.splice(a, 1); it.thrower = null; } if (!this.yours.some(y => y.it === it)) this.yours.push({ it, real, t: 0, seen: new Set() }); return; } this.count(1); }      // (real: it came off a table, so it goes back on one after)
  landed(c, it) { if (!this.food(it)) return; if (this.on) { this.point('me', c.id); const f = this.F.find(q => q.c === c); if (f) this.gotOne(f, 'me'); this.bits.on(c, it.pos, STAIN[it.type] || MUSTARD); return; } if (c.id !== 'joan') this.last = c; this.count(TUNE.hit); }
  count(w) { this.log.push([this.t, w]); while (this.log.length && this.t - this.log[0][0] > TUNE.window) this.log.shift(); let n = 0; for (const q of this.log) n += q[1]; if (n >= TUNE.need && !(this.cool > 0) && !this.on && !(this.brew > 0) && this.can()) this.brew = rnd(0.35, 0.7); }
  // GETTING READY, a bit a picture, from the moment you've got food in your hand. All of these are only slow the first time, and they all used to come in the same few
  // pictures, just as it started: how thick the floor is where food and crumbs come down (floortop.js), the shape of everybody for it to stick to, and the big words
  ready() {
    const g = this.g, P = g.player; if (!this.pre) { let has = this.on || this.log.length > 0 || this.food(P.flatHolder && P.flatHolder.held); if (!has) for (const h of P.hands) if (this.food(h.held)) has = true; if (!has || !g.life) return;
      const L = this.pre = []; for (const c of g.cast) if (c.id !== 'joan') L.push(() => !c.rag.mesh || measure(c.rag)); L.push(() => { this.stock(); return true; }, () => { this.lows(); return true; }, () => { const c = g.cast.find(q => ARM[q.id] && q.rag.mesh); if (c) this.spot({ c }); return true; });
      for (const [w, col] of BIG) L.push(() => { g.words.ready && g.words.ready(w, col); return true; }); this.preT = 0; }
    if (this.floorT > 0) this.floorT--; else if (!this.lay()) this.floorT = 30;
    if (this.pre.length && (this.preT = (this.preT || 0) + 1) % 3 === 0 && this.pre[0]()) this.pre.shift(); }
  // (the nearest half metre of floor to you that hasn't been looked at yet. False: there's none within five metres)
  lay() { const R = this.g.room, P = this.g.player.head; if (!R.floorUnder || !this.g.solid || !this.g.solid.done) return false; const i = Math.floor(P.x / 0.5), j = Math.floor(P.z / 0.5); for (const o of FLOORS) { const a = i + o[0], b = j + o[1], k = (a + 4096) * 8192 + b + 4096; if (this.floors.has(k)) continue; this.floors.add(k); R.floorUnder(a * 0.5 + 0.25, b * 0.5 + 0.25); return true; } return false; }
  // who's up for it: the nearest three or four who aren't in the middle of something else
  free(c) { const m = this.g.modeId === 'fling' ? this.g.modeNow() : null; return !!ARM[c.id] && !c.down && c.rag.mesh && c.rag.mode === 'anim' && (c.state === 'idle' || c.state === 'walk') && !c.birdPair && !c.emote && !c.netDriven && (m ? c !== m.cur && !(c.popAt > 0) && !!c.spot : c.active); }
  // (three or four of them near you; or, if everybody's all over the house, whoever can hear it from the next room or two)
  who(n = Math.random() < 0.55 ? 4 : 3) { const P = this.g.player.head, L = []; for (const c of this.g.cast) { if (!this.free(c) || this.F.some(f => f.c === c)) continue; const r = c.rag.root, d = Math.hypot(r.x - P.x, r.z - P.z); if (d < TUNE.far && Math.abs(c.rag.rootFloor() - this.floor(P.x, P.z)) < 1.2) L.push([d - (c === this.last ? 3 : 0), c]); } L.sort((a, b) => a[0] - b[0]); return L.filter((q, i) => i < n && (q[0] < TUNE.near || i < 3)).map(q => q[1]); }
  floor(x, z) { const R = this.g.room; return R.floorAt ? R.floorAt(x, z) || 0 : 0; }
  begin() {
    const g = this.g, L = this.who(); if (L.length < 2) { this.log.length = 0; this.count(2); return false; }      // (nobody about to have one with: one or two more and they might be)
    this.phase = 'on'; this.game = g.modeId; this.t0 = this.t; this.len = rnd(...TUNE.len); this.log.length = 0; this.score.clear(); this.farT = 0; this.joinT = 2; this.sayT = 0; this.busyT = 0; this.was = null; this.v.set(0, 0, 0); this.fling = g.modeId === 'fling'; this.nanT = rnd(2, 4); this.watchT = 2; this.kinds = SURE; this.flung = 0; if (!this.fling) this.space.start(); this.F = []; const s = L.includes(this.last) ? this.last : L[0]; this.last = null;
    // (a bit of it a picture, so nothing stops: the shout, the big words, the pop-up, then a look at the shape of each of them, for the food to stick to)
    L.forEach((c, i) => this.soon(() => { if (this.phase === 'on' && this.free(c) && !this.F.some(f => f.c === c)) this.F.push(this.take(c, i)); }));
    this.soon(() => { s.say('FOOD FIGHT!', 6); }); this.soon(() => { s.headPos(_a); const P = g.player.head; _b.subVectors(_a, P); _b.y *= 0.3; const d = _b.length(); if (d > 2.4) _b.multiplyScalar(2.4 / d); _b.add(P); _b.y = Math.max(_b.y, P.y) + 0.32; g.words.show('FOOD FIGHT!', _b, '#ffd400', 0.34, 2.2); });
    this.soon(() => { this.kinds = this.stock(); }); this.soon(() => this.lows()); this.soon(() => g.sfx('cheer', null, 0.55)); this.soon(() => { g.hud.tip('fight-how', { title: 'Food fight!', line: 'Grab some food and throw it back!', small: 'Squeeze to pick up, swing and let go', flat: '🥧 FOOD FIGHT! Grab some food and throw it back. Mind your head!' }, 4); if (!this.fling) g.hud.objective(g.vr ? 'FOOD FIGHT! · Grab food and throw it back' : '🥧 FOOD FIGHT!'); });
    for (const c of L) this.size(c); for (const c of g.cast) if (!L.includes(c) && c.id !== 'joan' && c.rag.mesh) this.size(c);
    this.K = null; this.soon(() => { const k = g.who('karen'); if (k && !k.down && k.rag.mesh && (k.active || this.fling) && !k.birdPair && !(this.fling && g.modeNow().cur === k)) { this.K = this.hold(k); this.K.t = 0.8; this.K.st = 'away'; } });
    this.soon(() => { const n = g.who('joan'), H = g.life.habits; if (!n || n.down || !n.rag.mesh || this.fling) return; if (n.seated && n.life && n.life.k === 'sit') n.life.until = Math.max(n.life.until || 0, g.life.t + this.len + 25); else if (n.active && n.state === 'idle') { H.stop(n); g.life.release(n); if (g.life.goSit(n)) n.life.until = g.life.t + this.len + 40; } });
    return true;
  }
  size(c) { if (c.rag.mesh && !measure(c.rag)) this.soon(() => this.size(c)); }      // (the shape of them, a slice at a time)
  // (one of these a picture, in turn)
  soon(fn) { this.todo.push(fn); }
  // what there is to throw: the kinds that are already lying about (nothing new to make), and one or two that always are
  stock() { const have = new Set(); for (const it of this.g.items.items) have.add(it.type); const L = THROWS.filter(t => FOODS[t] && have.has(t)); return L.length > 1 ? L : SURE; }
  // everything low and solid near you: what they can get down behind
  lows() { const R = this.g.room, P = this.g.player.head, y = this.floor(P.x, P.z); this.low = (R.blockers || []).filter(b => { if (b.soft || b.door || b.car) return false; const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, top = (b.y1 ?? 9) - y, w = b.x1 - b.x0, d = b.z1 - b.z0; return top > 0.42 && top < 1.25 && Math.max(w, d) > 0.7 && Math.min(w, d) > 0.3 && Math.hypot(x - P.x, z - P.z) < 10; }); }

  // ---------------- taking somebody over, and giving them back exactly as they were ----------------
  hold(c) { const H = this.g.life.habits, o = { c, active: c.active, face: c.faceYaw, t: 0 }; H.stop(c); this.g.life.release(c); c.mvNext = c.mvO = null; c.trip = null; c.waveTo = null; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.walkGoal = null; } c.active = false; c.life = { k: 'fight', until: 0 }; c.habitT = 1e4; return o; }
  take(c, i) { const f = this.hold(c), A = ARM[c.id]; Object.assign(f, { st: 'go', spot: null, food: null, wait: 0, T: 0, wt: 0, low: 0, reach: 0, rx: 0, ry: 0, cheer: 0, cheerT: 0, got: 0, gotT: 0, duck: 0, duckT: 0, ph: i * 1.7, head: { yaw: 0, pitch: 0, roll: 0 }, aim: v3(), to: null, throws: 0, hide: 0, deep: c.id === 'sophie' ? 0.36 : 1, skill: A[0], quick: A[1], joinT: 0.35 + i * rnd(0.25, 0.5), t: 0, blind: 0, lastTo: null, by: null, byT: 0 }); c.startleT = 1e9; return f; }
  give(o, hard) {
    const c = o.c, H = this.g.life && this.g.life.habits; if (o.food) this.drop(o, hard); c.startleT = 0; c.habitT = rnd(5, 12); c.crouchK = 0; c.lookAt = null; c.lookPri = 0; c.lookUntil = 0; c.waveCool = Math.max(c.waveCool || 0, c.t + 10);
    // (the pose let go of over half a second, not dropped)
    const h = c.habit; if (h && (h.d === HABITS.foodfight || h.d === HABITS.ffHorror || h.d === HABITS.ffCower)) { if (hard || h.d !== HABITS.foodfight) H.stop(c); else h.dur = Math.min(h.dur, c.t - h.t0 + 0.55); }
    if (c.life && c.life.k === 'fight') c.life = { k: 'none', until: 0 }; c.active = o.active; if (this.fling) { if (c.spot && c !== this.g.modeNow().cur) c.faceYaw = o.face; } else { c.faceYaw = null; c.nextMove = rnd(2, 6); } if (c.state === 'walk' && o.st === 'go') { c.state = 'idle'; c.stateT = 0; c.path = null; c.walkGoal = null; }
  }

  // ---------------- what they're holding ----------------
  spawn(type, at) { const it = this.g.items.spawn(type, at, _zero); it.heldBy = HELD; it.shelf = true; it.resting = false; it.nhSpot = null; it.nhFromY = null; return it; }
  grab(f) { const c = f.c, r = c.rag.root, y = c.rag.rootFloor(); let best = null, bd = 1.05;      // (something real within reach, or else out of a pocket, a plate, or from behind the sofa)
    for (const it of this.g.items.items) { if (it.dead || it.heldBy || !it.resting || !COL[it.type] || it.obj.parent !== this.g.scene || !it.obj.visible) continue; const dx = it.pos.x - r.x, dz = it.pos.z - r.z, d = Math.hypot(dx, dz), h = it.pos.y - y; if (d < bd && h > -0.1 && h < 1.4 && Math.abs(turn(Math.atan2(dx, dz) - c.rag.yaw)) < 1.5) { bd = d; best = it; } }
    if (best) { const a = turn(Math.atan2(best.pos.x - r.x, best.pos.z - r.z) - c.rag.yaw); f.rx = Math.sin(a); f.ry = clamp((best.pos.y - y - c.rag.height * 0.72) / Math.max(0.35, bd), -1.6, 0.4); } else { f.rx = -0.25; f.ry = f.hide ? -0.7 : -0.85; } f.near = best; f.reachT = 0; f.st = 'reach'; }
  inHand(f) { let it = f.near; f.near = null; if (it && !it.dead && !it.heldBy && it.resting) { const A = this.air.findIndex(q => q.it === it && it.thrower === q); if (A >= 0) { f.real = this.air[A].real; this.air.splice(A, 1); } else { const Y = this.yours.findIndex(q => q.it === it); f.real = Y < 0 || this.yours[Y].real; if (Y >= 0) this.yours.splice(Y, 1); } it.heldBy = HELD; it.shelf = true; it.resting = false; it.nhSpot = null; it.nhFromY = null; it.obj.scale.setScalar(1); }
    else { f.c.rag.grip('lArmR', _a); it = this.spawn(pick(this.kinds), _a); f.real = false; } f.food = it; f.snap = 0; (f.from || (f.from = v3())).copy(it.pos); this.g.sfx('pickup', it.pos, 0.25); }
  carry(f, dt) { const it = f.food; if (it.dead || it.heldBy !== HELD) { f.food = null; return; } const r = f.c.rag; f.snap = Math.min(1, f.snap + dt * 6); r.grip('lArmR', _a); const ax = r.handAxes && r.handAxes.lArmR; if (ax) _a.add(_b.copy(ax.palm).applyQuaternion(r.partQuat('lArmR', _q)).multiplyScalar(it.radius * 0.55)); it.prev.copy(it.pos); if (f.snap < 1) it.pos.lerpVectors(f.from, _a, f.snap * f.snap * (3 - 2 * f.snap)); else it.pos.copy(_a); }
  drop(f, gone) { const it = f.food; f.food = null; if (!it || it.dead || it.heldBy !== HELD) return; it.heldBy = null; if (gone) { this.g.items.remove(it); if (f.real) this.g.items.queueRespawn(it.type, 6); return; } it.vel.set(rnd(-0.4, 0.4), 0.3, rnd(-0.4, 0.4)); this.fly(it, f, true); }
  fly(it, f, dud) { const q = { it, f: f, by: f.c.id, t: 0, dud, hit: dud, real: f.real, seen: new Set(), fade: 0 }; it.thrower = q; it.thrownByPlayer = false; it.resting = false; this.air.push(q); return q; }

  // ---------------- where they go ----------------
  sees(x0, y0, z0, x1, y1, z1) { return !sweep(this.g.room, _c.set(x0, y0, z0), _d.set(x1, y1, z1), 0.05, _sw); }
  clear(x, z, not, gap = 0.75) { for (const q of this.F) if (q.c !== not) { const p = q.spot || q.c.rag.root; if (Math.hypot(p.x - x, p.z - z) < gap) return false; } for (const c of this.g.cast) if (c !== not && !this.F.some(q => q.c === c) && Math.hypot(c.rag.root.x - x, c.rag.root.z - z) < 0.7) return false; return true; }
  // behind something low, with you on the far side of it and nothing in the way of a throw over the top; or else out in the open, not too near
  spot(f) {
    const g = this.g, nav = g.room.nav, P = g.player.head, c = f.c, p = c.rag.root, y = this.floor(P.x, P.z), life = g.life, L = [], plot = life.allowed(p.x, p.z), far = Math.max(9, Math.hypot(P.x - p.x, P.z - p.z) + 3); if (!nav) return [{ x: p.x, z: p.z, hide: 0 }]; const ok = (x, z) => { const i = nav.idx(x, z); return i >= 0 && nav.free[i] && (!plot || life.allowed(x, z)); };
    const add = (x, z, hide, b) => { if (!ok(x, z)) return; const d = Math.hypot(P.x - x, P.z - z), w = Math.hypot(p.x - x, p.z - z); if (d < 2.1 || d > 7.8 || w > far || !this.clear(x, z, c, 1)) return; let row = 0; for (const q of this.F) if (q !== f && q.spot) { const o = Math.abs(turn(Math.atan2(x - P.x, z - P.z) - Math.atan2(q.spot.x - P.x, q.spot.z - P.z))); if (o < 0.38) row = Math.max(row, 1.3 * (1 - o / 0.38)); }      // (not one behind the other, from where you are)
      L.push({ x, z, hide, b, s: -row + hide * 2 - w * 0.22 - Math.abs(d - 3.8) * 0.2 + Math.random() * 0.9 - (f.old && Math.hypot(f.old.x - x, f.old.z - z) < 0.8 ? 1.2 : 0) }); };
    for (const b of this.low) for (let s = 0; s < 4; s++) { const nx = s === 0 ? -1 : s === 1 ? 1 : 0, nz = s === 2 ? -1 : s === 3 ? 1 : 0, mx = nx ? (nx < 0 ? b.x0 : b.x1) : 0, mz = nz ? (nz < 0 ? b.z0 : b.z1) : 0, len = nx ? b.z1 - b.z0 : b.x1 - b.x0; if (len < 0.6) continue;
      for (const o of [0, -0.3, 0.3]) { const x = nx ? mx + nx * 0.44 : (b.x0 + b.x1) / 2 + o * len, z = nz ? mz + nz * 0.44 : (b.z0 + b.z1) / 2 + o * len, dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz) || 1; if ((dx * nx + dz * nz) / d < -0.55) add(x, z, 1, b); } }
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, d = rnd(2.2, 4.8); add(P.x + Math.sin(a) * d, P.z + Math.cos(a) * d, 0, null); }
    if (life.allowed(p.x, p.z)) add(p.x, p.z, 0, null);
    L.sort((a, b) => b.s - a.s); let h = 0, o = 0; return L.filter(q => (q.hide ? h++ : o++) < 8); }
  // (two of them a picture: is there a clear throw from there? Undefined while it's still looking)
  look(f) { const L = f.try || (f.try = this.spot(f)), P = this.g.player.head, y = this.floor(P.x, P.z), h = f.c.rag.height * 0.9, r = f.c.rag.root; for (let n = 0; n < 2 && L.length; n++) { const s = L.shift(); if (this.sees(s.x, y + h, s.z, P.x, P.y - 0.15, P.z)) { f.try = null; return s; } } if (L.length) return undefined; f.try = null; return { x: r.x, z: r.z, hide: 0, bad: true, n: (this.bads = (this.bads || 0) + 1) }; }

  // ---------------- who they throw at ----------------
  // you, or one of the others in it (whoever got them last, more than likely): never Nan, never past her, and never anybody who isn't in it
  target(f) {
    const g = this.g, p = f.c.rag.root, y = f.c.rag.rootFloor() + f.c.rag.height * 0.98, P = g.player.head, nan = g.who('joan'), n = nan && nan.rag.root; let tot = 0; const L = TG; L.length = 0;
    const past = (x, z) => { if (!n) return false; const dx = x - p.x, dz = z - p.z, l = dx * dx + dz * dz || 1, k = clamp(((n.x - p.x) * dx + (n.z - p.z) * dz) / l, 0, 1.25); return Math.hypot(p.x + dx * k - n.x, p.z + dz * k - n.z) < 0.75; };
    const add = (who, x, h, z, w) => { const d = Math.hypot(x - p.x, z - p.z); if (d > 9.5 || d < 0.8 || past(x, z) || !this.sees(p.x, y, p.z, x, h, z)) return; if (d < 1.4) w *= 0.4; if (f.lastTo === who) w *= 0.55; if (f.by === who && f.byT > 0) w *= 2.4; tot += w; L.push([who, w]); };
    if (g.me !== 'joan') add('me', P.x, P.y - 0.2, P.z, this.t - (this.hitT || -9) < 2.5 ? 0.35 : 1.1);      // (a breather, when you've just had one)
    for (const q of this.F) { if (q === f || q.c.down || q.c.rag.mode !== 'anim' || q.gotT > 0.4) continue; const r = q.c.rag; add(q.c.id, r.root.x, r.rootFloor() + r.height * 0.85, r.root.z, 0.5); }
    let x = Math.random() * tot; for (const q of L) if ((x -= q[1]) <= 0) return q[0]; return null; }
  // where they are just now: about the chest
  where(who, out) { if (who === 'me') { out.copy(this.g.player.head); out.y -= 0.3; return out; } const f = this.F.find(q => q.c.id === who); if (!f) return null; return f.c.rag.pos('chest', out); }
  letGo(f) {
    const it = f.food, g = this.g; f.food = null; if (!it || it.dead) return; const to = this.where(f.to, _a); it.heldBy = null; it.prev.copy(it.pos); if (!to) { it.vel.set(0, 0.5, 0); this.fly(it, f, true); return; }
    const d = Math.hypot(to.x - it.pos.x, to.z - it.pos.z), sp = 6 + d * 0.35, T = clamp(d / sp, 0.45, 1.3), V = f.to === 'me' ? this.v : this.F.find(q => q.c.id === f.to).c.rag.moveVel; to.x += V.x * T * 0.85; to.z += V.z * T * 0.85;      // (where they'll be by the time it gets there)
    const wide = Math.random() < 0.22 ? 2.6 : 1, e = f.skill * (0.09 + 0.035 * d) * wide, a = Math.random() * 6.283; to.x += Math.cos(a) * e * Math.random(); to.z += Math.sin(a) * e * Math.random(); to.y += rnd(-0.8, 1) * e;
    const y = this.floor(it.pos.x, it.pos.z), inside = g.room.indoors && (g.room.indoors(it.pos.x, it.pos.z) || g.room.indoors(to.x, to.z)); it.vel.copy(ballistic(it.pos, to, sp, inside ? y + 2.35 : y + 9)); it.spin.set(rnd(-9, 9), rnd(-4, 4), rnd(-9, 9)); this.fly(it, f, false);
    g.sfx('throw', it.pos, 0.6); if (f.c.motion) f.c.motion.kick(0.15); f.throws++; this.flung++; f.lastTo = f.to; if (Math.random() < 0.3) this.soon(() => this.say(f.c, 'throw')); }

  // ---------------- being got ----------------
  point(by, on) { if (this.phase === 'tidy' || on === 'joan') return; let s = this.score.get(by); if (!s) this.score.set(by, s = { n: 0, on: {} }); s.n++; s.on[on] = (s.on[on] || 0) + 1; this.board(); }
  board() { if (this.g.vr || this.fling) return; const L = [...this.score].sort((a, b) => b[1].n - a[1].n).slice(0, 3).map(([k, s]) => (k === 'me' ? 'You' : this.name(k)) + ' ' + s.n); this.g.hud.objective('🥧 FOOD FIGHT! ' + L.join(' · ')); }
  name(id) { const f = FAMILY[id]; return id === 'joan' ? 'Nan' : f ? f.name : id; }
  say(c, k, pri = 3) { if (this.sayT > 0 || !c || c.down) return false; const S = SAY[k], L = Array.isArray(S) ? S : S[c.id] && (!S._ || Math.random() < 0.7) ? S[c.id] : S._; if (!L) return false; let l = pick(L); if (l === this.lastLine) l = pick(L); if (!c.say(l, pri)) return false; this.lastLine = l; this.sayT = rnd(1.4, 2.4); return true; }
  gotOne(f, by) { f.gotT = rnd(0.9, 1.3); f.by = by; f.byT = 9; f.duckT = 0; f.cheerT = 0; if (f.st === 'throw' && f.T < GO) { f.st = 'arm'; f.wt = Math.min(f.wt, 0.6); if (f.food && Math.random() < 0.6) this.drop(f); } this.soon(() => this.say(f.c, 'hit', 4)); }
  hitSomebody(q, c, part) {
    const it = q.it, g = this.g; q.hit = true; const f = this.F.find(x => x.c === c); _b.copy(it.vel); c.flinch && c.flinch(_b, part.name === 'head' ? 0.95 : 0.65); this.splash(it, c); this.bits.on(c, it.pos, STAIN[it.type] || MUSTARD); it.vel.multiplyScalar(-0.14); it.vel.y = 0.4; if (!f) { if (c.id === 'karen' || c.id === 'michael') this.say(c, 'hit', 4); return; }
    this.soon(() => this.point(q.by, c.id)); this.gotOne(f, q.by); if (q.f && this.F.includes(q.f) && q.f.st !== 'throw') { q.f.cheerT = rnd(0.7, 1); if (Math.random() < 0.5) this.soon(() => this.say(q.f.c, 'got')); } }
  splash(it, c) { const g = this.g; g.crumbs.burst(it.pos, COL[it.type] || COL.roastie, 16, 1.5); const w = hitWord('light', it.type); if (Math.random() < 0.5) { w.text = 'SPLAT!'; } g.sfx('splat', it.pos, 0.7); const at = it.pos.clone().add(_up); this.soon(() => showHit(g.words, w, at, c.id)); }
  // you: a splat, a buzz, and a bit of it at the edge of your view for a moment
  hitYou(q) {
    const it = q.it, g = this.g, p = g.player; q.hit = true; this.hitT = this.t; this.soon(() => this.point(q.by, 'me')); g.sfx('splat', null, 0.9); if (g.renderer.xr.isPresenting) for (const h of p.hands) h.pulse && h.pulse(0.55, 70); p.shake && p.shake(0.3);
    _b.copy(p.fwd); _b.y = 0; _b.normalize(); const s = (it.vel.x * _b.z - it.vel.z * _b.x) > 0 ? -1 : 1; this.bits.view(STAIN[it.type] || MUSTARD, s); it.vel.multiplyScalar(-0.25); it.vel.y = -1.6; if (q.f && this.F.includes(q.f) && q.f.st !== 'throw') { q.f.cheerT = rnd(0.8, 1.1); if (Math.random() < 0.6) this.soon(() => this.say(q.f.c, 'got')); } }

  // ---------------- a picture's worth ----------------
  update(dt) { if (this.broken) return; try { this.tick(dt); } catch (e) { console.warn('food fight', e); try { this.stop(true); } catch (x) {} this.broken = true; } }      // (it's a bit of fun: if it ever goes wrong, it packs up and the game carries on)
  tick(dt) {
    this.t += dt; if (this.cool > 0) this.cool -= dt; this.bits.update(dt);
    if (this.brew > 0 && (this.brew -= dt) <= 0) { this.brew = 0; if (this.can() && !this.on) this.begin(); }
    if (this.g.life && !(this.cool > 5)) this.ready();
    if (!this.on) return; if (this.todo.length) this.todo.shift()();
    const g = this.g, P = g.player.head; if (!this.still()) { this.stop(g.player.drive || (g.dream && g.dream.on)); return; }
    if (this.was && dt > 0) { const k = 1 - Math.exp(-dt * 8); this.v.x += (clamp((P.x - this.was.x) / dt, -6, 6) - this.v.x) * k; this.v.z += (clamp((P.z - this.was.z) / dt, -6, 6) - this.v.z) * k; } (this.was || (this.was = v3())).copy(P);
    if (!this.fling) this.space.update(dt, this.v.x, this.v.z);
    this.sayT -= dt; this.busyT -= dt; this.looked = false; const T = this.t - this.t0;
    if (this.phase === 'on') { let far = 1e9; for (const f of this.F) far = Math.min(far, Math.hypot(f.c.rag.root.x - P.x, f.c.rag.root.z - P.z)); this.farT = far > 11 ? this.farT + dt : 0; if (T > this.len || this.farT > 4 && T > 9 || T > 1 && !this.F.length || T > 14 && !this.flung) this.wind();      // (over, you've gone off, or there's nowhere for anybody to throw from)
     
      if (this.F.length < 3 && T < this.len - 12 && (this.joinT -= dt) <= 0) { this.joinT = 2; const c = this.who(1)[0]; if (c) { this.F.push(this.take(c, 0)); } } }      // (somebody else comes to see what the noise is, and joins in)
    for (let i = this.F.length - 1; i >= 0; i--) { const f = this.F[i]; if (this.fling && f.c === g.modeNow().cur) { this.give(f); this.F.splice(i, 1); continue; } this.one(f, dt); }
    this.flying(dt); if (this.K) this.karen(this.K, dt); if (this.phase === 'on') { this.nan(dt); this.watchers(dt); } this.nanFood(dt);
    if (this.phase === 'end' && T > this.endAt) this.over();
    if (this.phase === 'tidy' && !this.K && !this.nanIt && !this.todo.length) this.finish();
  }
  // you've backed somebody up, and they're off to x, z (fightspace.js): whatever they had in hand stays there, and they're back in it when they've got there
  outOf(c, x, z) { const H = this.g.life.habits, f = this.F.find(q => q.c === c); if (c.habit) H.stop(c); if (f) { f.old = f.spot; f.spot = { x, z, hide: 0 }; f.hide = 0; f.off = false; f.goT = 0; f.st = 'go'; f.to = null; return; } if (this.K && this.K.c === c) { if (this.K.st === 'wipe') this.K.st = 'clean'; return; } this.g.life.release(c); c.life = { k: 'wander', x, z }; c.nextMove = rnd(8, 14); }
  // ...or there's no way out: right down where they are, arms over their head, till you let them by
  cower(c, down) { const H = this.g.life.habits, f = this.F.find(q => q.c === c), k = this.K && this.K.c === c ? this.K : null, h = c.habit; if (f) { f.cower = down; if (down) { c.ffTurn = 0; f.old = f.spot; f.spot = { x: c.rag.root.x, z: c.rag.root.z, hide: 0 }; f.hide = 0; f.off = false; f.to = null; if (f.st !== 'done') { f.st = 'arm'; f.wait = 0.5; } this.say(c, 'corner', 4); } return; }
    if (k) k.low = down; if (!down) { if (h && h.d === HABITS.ffCower) h.dur = Math.min(h.dur, c.t - h.t0 + 0.4); if (!k) c.faceYaw = null; return; } if (h) H.stop(c); if (!k) { this.g.life.release(c); c.life = { k: 'wander', x: c.rag.root.x, z: c.rag.root.z }; c.nextMove = rnd(3, 5); } c.ffTurn = 0; H.start(c, 'ffCower'); this.say(c, 'corner', 4); }
  // (whatever they're doing, let go of over half a second instead of dropped. True once it has been)
  leave(c) { const h = c.habit; if (!h) return true; if (h.d.hand) h.dur = Math.min(h.dur, c.t - h.t0 + 0.5); else this.g.life.habits.stop(c); return !c.habit; }
  // each of them
  one(f, dt) {
    const g = this.g, c = f.c, r = c.rag, H = g.life.habits; f.t += dt; f.byT -= dt; f.gotT -= dt; f.duckT -= dt; f.cheerT -= dt; f.blind = Math.max(0, f.blind - dt);
    if (c.down || r.mode !== 'anim') { if (f.food) this.drop(f); f.st = 'down'; f.try = null; f.wt = f.low = f.duck = f.got = f.cheer = f.reach = 0; return; }      // (knocked over, or you've picked them up: when they're back on their feet they're back in it)
    if (f.st === 'down') { f.st = 'go'; f.spot = null; f.t = 0; f.joinT = 0; } if (c.glide || c.seated) { if (f.food) this.carry(f, dt); return; } if (f.t < f.joinT) return;
    c.habitT = 1e4; c.startleT = 1e9; const walking = c.state === 'walk', done = this.phase !== 'on';
    // which way to look: at whoever's getting it, or you
    const to = this.where(f.to || 'me', f.aim) || this.where('me', f.aim), yaw = Math.atan2(to.x - r.root.x, to.z - r.root.z); if (!walking && !f.cower) c.faceYaw = yaw; c.lookAt = f.aim; c.lookUntil = Math.max(c.t, g.life.t) + 1; c.lookPri = 3;
    if (!walking && f.st !== 'go' && f.st !== 'done' && !c.habit && c.state === 'idle') H.start(c, 'foodfight', { f });
    if (f.cower) f.duckT = Math.max(f.duckT, 0.35);
    // (you've walked at them and they've got out of your way: they'll do it from here, or somewhere else if that's still right by you)
    if (!this.fling && !done && !f.cower && f.spot && (f.st === 'arm' || f.st === 'hide') && Math.hypot(f.spot.x - r.root.x, f.spot.z - r.root.z) > 0.6) { const P = g.player.head, d = Math.hypot(P.x - r.root.x, P.z - r.root.z); f.old = f.spot; f.hide = 0; if (d > 1.55 && d < 6) f.spot = { x: r.root.x, z: r.root.z, hide: 0 }; else { f.spot = null; f.st = 'go'; } }
    switch (f.st) {
      case 'go': {
        if (done) break; if (!f.spot) { if (this.fling) { f.spot = { x: r.root.x, z: r.root.z, hide: 0 }; f.st = 'arm'; f.wait = rnd(0.1, 0.6); break; } if (this.looked) break; this.looked = true; f.spot = this.look(f) || null; if (!f.spot) break; f.goT = 0; f.hide = 0; if (Math.hypot(f.spot.x - r.root.x, f.spot.z - r.root.z) > 0.35) { f.off = true; } if (!f.shouted) { f.shouted = true; this.say(c, 'in', 3); } }
        if (f.off) { if (this.leave(c)) { f.off = false; if (!this.space.go(c, f.spot.x, f.spot.z, (Math.hypot(f.spot.x - r.root.x, f.spot.z - r.root.z) > 4 ? 2.5 : 2.1) * f.quick)) { f.old = f.spot; f.spot = { x: r.root.x, z: r.root.z, hide: 0 }; } } break; }      // (only by you? They'll do it from here, then)
       
        f.goT += dt; if (c.state === 'idle' || f.goT > 6 + Math.hypot(f.spot.x - r.root.x, f.spot.z - r.root.z) * 1.5) { if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.walkGoal = null; } f.hide = f.spot.hide && Math.hypot(f.spot.x - r.root.x, f.spot.z - r.root.z) < 0.5 ? 1 : 0; f.st = 'arm'; f.wait = rnd(0, 0.3); f.legs = 0; } break; }
      case 'arm': if (done) break; if (f.food) { f.st = 'hide'; f.wait = f.hide ? rnd(0.4, 1.2) : rnd(0.3, 0.9); break; } if ((f.wait -= dt) <= 0 && f.gotT <= 0 && f.duckT <= 0) this.grab(f); break;
      case 'reach': f.reachT += dt; if (!f.food && f.reachT > 0.34) this.inHand(f); if (f.reachT > 0.5) { f.st = 'hide'; const slow = 1 + 0.9 * clamp((this.t - this.t0) / this.len - 0.55, 0, 1) * 2; f.wait = (f.hide ? rnd(0.4, 1.4) : rnd(0.3, 0.95)) * slow / f.quick; } break;      // (slower and slower towards the end)
      case 'hide': if (done) { if (f.food) this.drop(f); f.st = 'done'; break; } if (!f.food) { f.st = 'arm'; f.wait = 0.3; break; } if ((f.wait -= dt) > 0 || f.gotT > 0.3 || f.duckT > 0 || this.busyT > 0) break;
        { let n = 0; for (const q of this.air) if (!q.fade) n++; if (n >= TUNE.most) break; const who = this.target(f); if (!who) { f.wait = 0.35; if ((f.legs = (f.legs || 0) + 1) > 3 && !this.fling) { f.old = f.spot; f.spot = null; f.st = 'go'; } break; } f.to = who; f.T = 0; f.st = 'throw'; this.busyT = rnd(...TUNE.gap); break; }
      case 'throw': { const off = Math.abs(turn(yaw - r.yaw)); if (!(off > 0.5 && f.T > 0.3 && f.T < 0.5) || f.t - (f.stuckT || 0) > 1e3) f.T += dt * f.quick; if (f.food && f.T >= GO) this.letGo(f); if (f.T >= OVER) { f.st = 'arm'; f.wait = f.hide ? rnd(0.2, 0.7) : rnd(0.1, 0.5); f.to = null; if (!this.fling && !done && (f.throws >= 4 && Math.random() < 0.35 || (f.hide && this.round(f)))) { f.throws = 0; f.old = f.spot; f.spot = null; f.st = 'go'; } } break; }
      case 'done': break;
    }
    if (done && f.st !== 'throw' && f.st !== 'done') { if (f.food) this.drop(f); f.st = 'done'; }
    // everything eases to where it's going
    const thr = f.st === 'throw' ? 1 : 0; f.wt = ease(f.wt, thr, dt, thr ? 14 : 7); f.low = ease(f.low, f.hide && f.st !== 'go' && !thr && !(f.gotT > 0) && !(f.cheerT > 0) && !done ? 1 : 0, dt, thr ? 9 : 6); f.reach = ease(f.reach, f.st === 'reach' && f.reachT < 0.36 ? 1 : 0, dt, 11); f.duck = ease(f.duck, f.duckT > 0 ? 1 : 0, dt, f.duckT > 0 ? 16 : 7); f.got = ease(f.got, f.gotT > 0 ? 1 : 0, dt, 9); f.cheer = ease(f.cheer, f.cheerT > 0 && !(f.gotT > 0) && !thr ? 1 : 0, dt, 10);
    if (f.food) this.carry(f, dt);
  }
  // (you've come round the side of it: it isn't cover any more)
  round(f) { const b = f.spot && f.spot.b, P = this.g.player.head, p = f.c.rag.root; if (!b) return false; let t0 = 0, t1 = 1; for (const [o, d, a, z] of [[p.x, P.x - p.x, b.x0, b.x1], [p.z, P.z - p.z, b.z0, b.z1]]) { if (Math.abs(d) < 1e-6) { if (o < a || o > z) return true; continue; } let u = (a - o) / d, v = (z - o) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } return t0 >= t1; }
  // everything of theirs that's in the air, or lying where it fell
  flying(dt) {
    const g = this.g, P = g.player.head, me = g.me !== 'joan', nan = g.who('joan'), I = g.items, D = dt; let lying = 0;
    for (let i = this.air.length - 1; i >= 0; i--) { const q = this.air[i], it = q.it; q.t += D; if (it.dead || it.thrower !== q) { this.air.splice(i, 1); continue; }
      if (it.heldBy) { if (it.heldBy !== HELD && !q.yours) { q.yours = true; if (!q.hit && q.t < 1.8) { g.words.show('CAUGHT IT!', _a.copy(it.pos).add(_up), '#7dff9a', 0.17, 1.1, 'me'); g.sfx('ding', null, 0.8); } } continue; } if (q.yours) { this.air.splice(i, 1); it.thrower = null; if (!it.dead) this.yours.push({ it, real: q.real, t: 0, seen: new Set() }); continue; }      // (caught, or picked up: it's yours now)
      if (it.resting) { lying++; q.hit = true; if (nan && !nan.down && !this.nanIt && !q.fade && it.restTime > 0.3 && Math.hypot(it.pos.x - nan.rag.root.x, it.pos.z - nan.rag.root.z) < 1.25) { this.feed(nan, q, i); continue; } if (!q.fade && it.restTime > (this.phase === 'on' ? 4.5 : 30)) q.fade = 0.001; if (q.fade && this.away(q, dt)) { this.air.splice(i, 1); } continue; }
      if (q.t > 6) { q.fade = q.fade || 0.001; if (this.away(q, dt)) this.air.splice(i, 1); continue; }
      if (q.hit || it.vel.lengthSq() < 1.5) continue; _mid.addVectors(it.prev, it.pos).multiplyScalar(0.5);
      this.coming(q, it); let stop = false;
      if (me) for (let k = 0; k < 2 && !stop; k++) { const s = k ? _mid : it.pos, y = s.y - P.y; if (y < 0.16 && y > -1.3 && Math.hypot(s.x - P.x, s.z - P.z) < 0.2 + it.radius) { this.hitYou(q); stop = true; } } if (stop) continue;
      for (const c of g.cast) { if ((q.f && c === q.f.c) || !c.rag.mesh) continue; const b = c.rag.parts.pelvis.body.position, dx = b.x - it.pos.x, dz = b.z - it.pos.z; if (dx * dx + dz * dz > 1.4) continue; if (c === nan) { if (dx * dx + dz * dz < 0.2 && !this.nanIt && !c.down) { this.feed(c, q, i); break; } continue; } const part = c.partAt(it.pos, it.radius + 0.03) || c.partAt(_mid, it.radius + 0.03); if (part) { this.hitSomebody(q, c, part); break; } } }
    // (the oldest goes first if there's a lot of it about)
    if (lying > TUNE.most - 3) for (const q of this.air) if (q.it.resting && !q.fade) { q.fade = 0.001; break; }
    for (let i = this.yours.length - 1; i >= 0; i--) { const y = this.yours[i], it = y.it; y.t += D; if (it.dead || (it.heldBy && y.t > 0.1)) { this.yours.splice(i, 1); continue; } if (!it.resting && it.thrownByPlayer && it.vel.lengthSq() > 4) this.coming(y, it); }
  }
  // (tidied away: it shrinks to nothing over half a second. Anything that came off a table turns up on one again in a bit)
  away(q, dt) { const it = q.it; q.fade += dt / 0.5; if (q.fade < 0.94) { it.obj.scale.setScalar(Math.max(0.06, 1 - q.fade * q.fade)); return false; } it.thrower = null; const t = it.type; this.g.items.remove(it); if (q.real) this.g.items.queueRespawn(t, rnd(3, 9)); return true; }
  // something on its way at one of them: do they see it in time?
  coming(q, it) { const V = it.vel, l = V.lengthSq(); for (const f of this.F) { if (f === q.f || f.st === 'down' || f.st === 'throw' || q.seen.has(f) || f.gotT > 0 || f.c.state !== 'idle') continue; f.c.headPos(_a).sub(it.pos); const t = _a.dot(V) / l; if (t < 0.06 || t > 0.5) continue; _a.addScaledVector(V, -t); if (_a.lengthSq() > 0.42) continue; q.seen.add(f); if (Math.random() < (f.hide ? 0.6 : 0.4)) { f.duckT = t + rnd(0.3, 0.55); if (Math.random() < 0.35) this.say(f.c, 'duck'); } } }

  // ---------------- the rest of them ----------------
  // somewhere out of the way, but still in sight of it
  aside(c) { const g = this.g, P = g.player.head, p = c.rag.root, F = this.F; let best = null, bs = -1e9; for (let i = 0; i < 40 && g.life.spots.length; i++) { const s = pick(g.life.spots), w = Math.hypot(s.x - p.x, s.y - p.z); if (w > 8 || Math.abs(this.floor(s.x, s.y) - c.rag.rootFloor()) > 1) continue; let d = Math.hypot(s.x - P.x, s.y - P.z); for (const f of F) { const q = f.spot || f.c.rag.root; d = Math.min(d, Math.hypot(q.x - s.x, q.z - s.y)); } if (d < 1.9 || !this.clear(s.x, s.y, c, 1.2)) continue; const v = Math.min(d, 4) - w * 0.35; if (v > bs) { bs = v; best = s; } } return best; }
  inTheWay(c) { const P = this.g.player.head, p = c.rag.root; if (Math.hypot(P.x - p.x, P.z - p.z) < 1.75) return true; for (const f of this.F) { const q = f.c.rag.root, dx = P.x - q.x, dz = P.z - q.z, l = dx * dx + dz * dz || 1, k = clamp(((p.x - q.x) * dx + (p.z - q.z) * dz) / l, 0, 1); if (Math.hypot(q.x + dx * k - p.x, q.z + dz * k - p.z) < 0.75) return true; } return false; }
  watchers(dt) { if ((this.watchT -= dt) > 0) return; this.watchT = rnd(1.2, 2.6); const g = this.g, L = TG; L.length = 0; if (this.fling) return; for (const c of g.cast) if (c.id !== 'joan' && c.active && !c.down && c.rag.mesh && c.state === 'idle' && !c.glide && !c.birdPair && Math.hypot(c.rag.root.x - g.player.head.x, c.rag.root.z - g.player.head.z) < 9) L.push(c); if (!L.length) return; const c = pick(L);
    if (!c.seated && this.inTheWay(c)) { const s = this.aside(c); if (s) { g.life.habits.stop(c); g.life.release(c); c.life = { k: 'wander', x: s.x, z: s.y }; this.space.go(c, s.x, s.y, 1.5); c.nextMove = rnd(14, 24); return; } }
    if (!g.life.habits.free(c) || c.habit) return; const f = pick(this.F); if (f) { c.lookAt = f.aim; c.lookUntil = Math.max(c.t, g.life.t) + 2.5; c.lookPri = 3; if (!c.seated && !(c.life && c.life.grp)) c.faceYaw = Math.atan2(f.aim.x - c.rag.root.x, f.aim.z - c.rag.root.z); } if (Math.random() < 0.55) g.life.habits.start(c, pick(['laugh', 'clap', 'laugh'])); else this.say(c, 'watch'); }
  nan(dt) { const n = this.g.who('joan'); if (!n || n.down || !n.rag.mesh || (this.nanT -= dt) > 0) return; this.nanT = rnd(5, 9); const f = pick(this.F); if (f) { n.lookAt = f.aim; n.lookUntil = Math.max(n.t, this.g.life.t) + 3; n.lookPri = 3; } this.say(n, 'nan'); if (!n.habit && n.state === 'idle' && !n.glide && !this.nanIt) this.g.life.habits.start(n, Math.random() < 0.6 ? 'clap' : 'laugh'); }
  // it's come down by Nan: she's not letting that go to waste
  feed(n, q, i) { const H = this.g.life.habits, it = q.it; if (n.state !== 'idle' || n.glide || n.rag.mode !== 'anim' || (n.habit && n.habit.kind === 'hug')) return; if (!H.start(n, 'ffNibble')) return; this.air.splice(i, 1); it.thrower = null; it.heldBy = HELD; it.resting = false; it.vel.set(0, 0, 0); this.nanIt = { food: it, c: n, snap: 0, from: it.pos.clone(), real: q.real, t: 0 }; if (!n.say(pick(SAY.nanEat), 4)) this.sayT = 0; }
  nanFood(dt) { const e = this.nanIt; if (!e) return; const h = e.c.habit, it = e.food; e.t += dt; if (!it || !h || h.d !== HABITS.ffNibble || e.c.down) { this.nanIt = null; if (it && !it.dead) this.drop(e); return; } this.carry(e, dt); if (h.hide) { this.g.sfx('munch', it.pos, 0.6); this.g.crumbs.burst(it.pos, COL[it.type] || COL.roastie, 5, 0.5); e.food = null; it.heldBy = null; this.g.items.remove(it); if (e.real) this.g.items.queueRespawn(it.type, rnd(6, 12)); this.nanIt = null; } }
  // Karen: well back, horrified; and when it's over, out with the cloth
  karen(k, dt) {
    const g = this.g, c = k.c, r = c.rag, H = g.life.habits, P = g.player.head; k.t -= dt; if (c.down || r.mode !== 'anim') { k.st = k.st === 'clean' || k.st === 'wipe' ? 'clean' : 'away'; k.t = 0.5; k.legs = 0; k.low = false; if (this.phase === 'tidy' && (k.lost = (k.lost || 0) + dt) > 12) { this.give(k); this.K = null; } return; } if (c.glide || c.seated) return; if (k.low) { if (this.phase === 'tidy' && (k.lost = (k.lost || 0) + dt) > 15) { this.give(k); this.K = null; } return; } c.habitT = 1e4;
    switch (k.st) {
      case 'away': if (k.t > 0) break; k.st = 'watch'; k.t = 1; if (!this.fling && this.inTheWay(c)) { const s = this.aside(c); if (s) { H.stop(c); this.space.go(c, s.x, s.y, 1.7); k.t = 0.2; } } this.say(c, 'karen', 4); break;
      case 'watch': if (c.state === 'walk') break; c.faceYaw = this.fling ? k.face : Math.atan2(P.x - r.root.x, P.z - r.root.z); if (this.phase === 'tidy') { if (this.fling) { this.give(k); this.K = null; break; } k.st = 'clean'; k.t = 0; k.n = 0; k.all = 0; this.sayT = 0; this.say(c, 'cloth', 5); break; } if (k.t > 0) break; k.t = rnd(3.8, 6); if (!this.fling && this.inTheWay(c)) { k.st = 'away'; k.t = 0; break; } if (!c.habit) H.start(c, 'ffHorror'); if (Math.random() < 0.7) this.say(c, 'karen'); break;
      // (over to the worst of it, down with the cloth, and it's gone)
      case 'clean': { k.all += dt; if (k.t > 0 || (c.habit && c.habit.d === HABITS.ffHorror) || c.state === 'walk' && (k.go = (k.go || 0) + dt) < 7) break; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; c.path = null; c.walkGoal = null; } k.go = 0; const L = this.mess(); if (!L.length || k.n >= 3 || k.all > 26 || !L.some(q => Math.hypot(q.it.pos.x - P.x, q.it.pos.z - P.z) >= 1.9)) { if (k.n) { this.sayT = 0; this.say(c, 'done', 4); } for (const q of L) this.sweepUp(q); this.give(k); this.K = null; break; }
        let b = null, bd = 1e9; for (const q of L) { if (Math.hypot(q.it.pos.x - P.x, q.it.pos.z - P.z) < 1.9) continue; const d = Math.hypot(q.it.pos.x - r.root.x, q.it.pos.z - r.root.z); if (d < bd) { bd = d; b = q; } } if (bd > 1.15 && (k.legs = (k.legs || 0) + 1) < 5) { if (c.habit) H.stop(c); const a = Math.atan2(r.root.x - b.it.pos.x, r.root.z - b.it.pos.z); this.space.go(c, b.it.pos.x + Math.sin(a) * 0.55, b.it.pos.z + Math.cos(a) * 0.55, 1.35); k.t = 0.1; break; }
        k.legs = 0; c.faceYaw = Math.atan2(b.it.pos.x - r.root.x, b.it.pos.z - r.root.z); if (c.habit) H.stop(c); H.start(c, 'ffWipe'); k.st = 'wipe'; k.t = 3.2; k.n++; k.next = 0.9; break; }
      case 'wipe': k.all += dt; if (!this.fling && Math.hypot(P.x - r.root.x, P.z - r.root.z) < 1.35) { if (c.habit) H.stop(c); k.st = 'clean'; k.t = 0.8; break; } if ((k.next -= dt) <= 0) { k.next = 0.45; let b = null, bd = 2.4; for (const q of this.mess()) { const d = Math.hypot(q.it.pos.x - r.root.x, q.it.pos.z - r.root.z); if (d < bd) { bd = d; b = q; } } if (b) this.sweepUp(b); } if (k.t <= 0) { k.st = 'clean'; k.t = 0; } break;
    } }
  // what's still lying about from it (yours and theirs)
  mess() { const L = []; for (const q of this.air) if (q.it.thrower === q && !q.it.dead && !q.fade && q.it.resting) L.push(q); for (const y of this.yours) if (!y.it.dead && !y.it.heldBy && y.it.resting) L.push(y); return L; }
  sweepUp(q) { const i = this.yours.indexOf(q); if (i >= 0) { this.yours.splice(i, 1); q.it.thrower = q; q.f = null; q.hit = true; this.air.push(q); } q.fade = 0.001; }

  // ---------------- and it dies down ----------------
  wind() { if (this.phase !== 'on') return; this.phase = 'end'; this.endAt = this.t - this.t0 + 3; this.sayT = 0; const L = this.F.filter(f => !f.c.down); if (L.length) this.say(pick(L).c, 'end', 5); this.soon(() => this.g.sfx('crowd_laugh', null, 0.4)); for (const f of this.F) if (!f.c.down && f.st !== 'throw') f.gotT = rnd(1.2, 2.2); }
  over() {
    const g = this.g, S = [...this.score].sort((a, b) => b[1].n - a[1].n), nm = (id) => (id === 'me' ? 'You' : this.name(id)); for (const f of this.F) this.give(f); this.F.length = 0; this.cool = rnd(...TUNE.cool); if (!this.fling) this.soon(() => g.hud.objective(''));
    // (who hit the most, and who had it in for whom)
    let top = null; for (const [by, s] of S) for (const on in s.on) if (!top || s.on[on] > top.n) top = { by, on, n: s.on[on] }; const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times');
    const line = !S.length ? 'Everybody missed!' : `Top shot: ${nm(S[0][0])}, ${S[0][1].n} hit${S[0][1].n > 1 ? 's' : ''}.` + (top && top.n > 1 ? ` ${nm(top.by)} got ${top.on === 'me' ? 'you' : this.name(top.on)} ${times(top.n)}!` : ''); this.result = line; this.soon(() => g.hud.toast((g.vr ? 'Food fight over! ' : '🏆 Food fight over! ') + line, 6)); this.soon(() => g.sfx('victory', null, 0.5)); this.phase = 'tidy'; this.bits.dry();
  }
  // (Karen's done, or there isn't a Karen: anything left goes by itself)
  finish() { for (const q of this.mess()) this.sweepUp(q); if (this.air.length) { return; } this.space.stop(); this.yours.length = TG.length = 0; this.phase = null; }
  // all of it away at once
  stop(hard) { this.brew = 0; this.log.length = 0; const g = this.g; if (this.nanIt) { const e = this.nanIt; this.nanIt = null; if (e.food && !e.food.dead) { e.food.heldBy = null; g.items.remove(e.food); } if (e.c.habit && e.c.habit.d === HABITS.ffNibble) g.life.habits.stop(e.c); }
    if (this.on) { for (const f of this.F) this.give(f, true); if (this.K) this.give(this.K, true); for (const q of this.air) if (!q.it.dead && q.it.thrower === q && (!q.it.heldBy || q.it.heldBy === HELD)) { q.it.thrower = null; g.items.remove(q.it); if (q.real) g.items.queueRespawn(q.it.type, rnd(3, 9)); } if (!this.fling && g.hud) g.hud.objective(''); }
    this.space.stop(); this.F.length = this.air.length = this.yours.length = this.todo.length = 0; this.K = null; this.last = null; TG.length = 0; this.phase = null; if (hard) this.bits.clear(); this.cool = Math.max(this.cool, 30); }
  dispose() { this.stop(true); this.bits.dispose(); this.broken = true; }
}
const TG = [], _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 0.22, 0);
