// NAN'S HANGRY (the mode's id is still 'hangry', so old links keep working).
//
// Nan's Hangry-o-Meter runs right across the top of the screen (her face riding it, green → amber → red). Fill her up
// (get the meter down to nothing) to WIN; let it max out and stay maxed for a few seconds and she has to have a sit down
// (you lose). The clock just counts how quick you were.
//   - She asks for something (a Baileys, the Quality Street, a J2O from the shed fridge...). A pop-up says where it is
//     ("It's in the drinks fridge in the shed"), and the GPS under the meter takes you there, turn by turn along the
//     house's nav grid, then back to Nan once it's in your hand.
//   - Give it to her (tap her, GIVE, hold it to her face in VR) or THROW it at her: she catches it. The wrong thing makes
//     her crosser (the meter goes UP) and she says so. You can't eat anything yourself in this game, and you can't
//     grab, slap or fling Nan.
//   - Nan gets visibly crosser and crosser: four stages (happy, peckish, hangry, meltdown), each with its own set of
//     moves (habits laid over her pose, like habits.js), steam when she's really cross, and what she wants in a thought
//     bubble over her head.
//   - LENDING A HAND (favours.js): every half a minute or so one of the family turns up in front of you, holding something out,
//     and there's something to do with your hands (mop up, take a picture, pull a cracker, throw Teddy his ball...). Nothing ever
//     holds you still. Do it and they hand you what Nan's asked for.
//
// Also here: cleanSpawns(room) (every food spot checked: on a floor or a top you can reach, never under Sandy Bay's
// raised floor or inside anything) and rescueFood(game) (anything that ends up somewhere you can't get to is put back).
import * as THREE from 'three';
import { later, step } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import { Ways } from './ways.js';      // (the way to everything, only ever where you can walk)
import { NanGlow } from './nanglow.js';      // (the gold light on what she wants)
import { FOODS } from '../config.js';
import { foodSize } from '../foods.js';
import SPOTS from './foodspots.js';      // (every clear place for food, measured beforehand)
import { FAMILY } from './family.js';
import { mine } from './hud.js';      // (tap, or click)
import { SWEETS } from './xfood.js';
import { HABITS } from './habits.js';
import { Character } from '../character.js';
import { Favour, FavourKit, FAVOURS, TASKS, whose, nextOf, didOne } from './favours.js';      // (lending a hand: what used to be the distractions)

// ---------------------------------------------------------------- the numbers
// The meter runs 0 (full and happy: you win) .. 1 (full hangry). She starts properly hungry (0.75); each right thing
// knocks off 0.18, so it takes about 8-10 of them, over 3-4 minutes at a good pace (one every 20 s or so). Slower than
// one every half a minute or so and she gets the better of you. With nothing fed she's at meltdown in about a minute.
// (2.22: it was three things and done. Too easy.)
export const HANGRY_TUNING = {
  start: 0.75,           // where the meter starts
  graceStart: 6,         // seconds before it starts to rise
  // (all of these at two thirds of what they were, up and down alike: just as easy, half as long again, so there's time for everybody to turn up)
  secsToFill0: 370,      // at the start, an empty meter would fill in this many seconds...
  secsToFill1: 277,      // ...and after rampSecs, in this many
  rampSecs: 270,
  dzRate: 0.7,           // while you're lending someone a hand, it rises this much slower (they hand you her treat when you're done)
  perDz: 0,              // (every distraction adding to the rate for good: off, it snowballed)
  dzOften: 1,            // HOW OFTEN PEOPLE ASK: over all the timings below. 2: twice as often, 0.5: half as often, 0: never. (The test room tries others out: testroom.js. The one that's liked goes here)
  dropWanted: 0.12,      // what she asked for knocks this much off
  dropGift: 0.08,        // ...or this much, when somebody you helped found it for you (there's a lot more helping now: it'd be over in two minutes)
  wrongUp: 0.055,         // anything else puts it UP this much
  meltdown: 8,           // at full hangry: this many seconds to get her what she wants before she has to have a sit down
  minWanted: 1,          // (what she wants is put out fresh when she asks for it: feednan.js pickWant)
  // (the owner, on the Quest: not enough people asking. It was 13, then every 13 down to 9)
  dzFirst: 7,            // the first of the family wants a hand this many seconds in...
  dzEvery0: 5,           // ...then someone else, this long after the last one was done...
  dzEvery1: 3.5,         // ...a touch sooner late on
  dzRampSecs: 150,
  // (NanHunger in games.js, the old background hunger, reads these too)
  dropSweet: 0.19, dropOther: 0.1,
};
const T = HANGRY_TUNING;

const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qc = new THREE.Quaternion();
const _X = new THREE.Vector3(1, 0, 0), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1), _V2 = new THREE.Vector2(), _V2b = new THREE.Vector2();
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const wrapA = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const band = (u, a, b, f = 0.08) => sm(a - f, a, u) * (1 - sm(b, b + f, u));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------------------------------------------------------------- what she wants, and what to call it
export const WANTS = { qstreet: 1, celebration: 1, mincepie: 1, choc: 1, baileys: 1, selectbox: 0.8, pigblanket: 0.8, roastie: 0.7, pudding: 0.7, prosecco: 0.8, sausageroll: 0.6, turkeyleg: 0.5, sherry: 0.6,
  cokezero: 0.7, j20: 0.7, lemonade: 0.7 };      // (the last three: from the drinks fridge outside, in the shed or the garden room)
export const EMOJI = { qstreet: '🍬', celebration: '🍫', mincepie: '🥧', choc: '🍫', baileys: '🥛', selectbox: '🎁', sherry: '🍷', pigblanket: '🌭', roastie: '🥔', pudding: '🍮', prosecco: '🥂',
  sausageroll: '🥐', turkeyleg: '🍗', cokezero: '🥤', j20: '🧃', lemonade: '🍋', beer: '🍺', beercan: '🍺', sprout: '🥬', cracker: '🎉' };
const NAME = { qstreet: 'Quality Street', celebration: 'Celebrations', mincepie: 'mince pie', choc: 'chocolate bar', baileys: 'Baileys', selectbox: 'tub of Heroes', pigblanket: 'pig in blanket',
  roastie: 'roast potato', pudding: 'Christmas pudding', prosecco: 'glass of Prosecco', sausageroll: 'sausage roll', turkeyleg: 'turkey leg', sherry: 'sherry', cokezero: 'Coke Zero',
  j20: 'J2O', lemonade: 'lemonade', beer: 'bottle of lager', beercan: 'can of lager', sprout: 'sprout', cracker: 'cracker' };
export const NO_PIC = new Set(['baileys', 'prosecco', 'sherry', 'beer', 'beercan', 'sprout', 'cracker']);      // (no picture of their own in assets/food, for the headset's sign: tools/foodpics.mjs)
export const nm = (t) => NAME[t] || ((FOODS[t] && FOODS[t].label) || t).toLowerCase();
export const aName = (t) => { const n = nm(t); if (/^(Quality Street|Celebrations|lemonade|sherry)$/.test(n)) return 'some ' + n; return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n; };
const nice = (t) => `${EMOJI[t] || '🍫'} ${nm(t)[0].toUpperCase()}${nm(t).slice(1)}`;

// ---------------------------------------------------------------- the house: rooms, where things are
const ZONE_NAME = { lounge: 'the lounge', kitchen: 'the kitchen', hall: 'the hall', corridor: 'the hallway', bathroom: 'the bathroom', bath: 'the bathroom', redBedroom: 'the red bedroom',
  yellowBedroom: 'the yellow bedroom', ensuite: 'the en-suite', bed: "Nan's bedroom", bed2: 'the back bedroom', deck: 'the deck', garden: 'the garden', lawn: 'the lawn', sheds: 'the shed',
  drive: 'the drive', front: 'the front garden', dining: 'the dining room', study: "Grandad's office", utility: 'the utility room', gardenroom: 'the garden room', side: 'the side path',
  road: 'the road', green: 'the green', pool: 'the pool', promenade: 'the prom' };
const SKIP_ZONES = new Set(['bedrooms']);
const ZONE_IN = { deck: 'on the deck', lawn: 'on the lawn', drive: 'on the drive', green: 'on the green', road: 'on the road', promenade: 'on the prom', side: 'on the side path' };
const inZone = (k) => ZONE_IN[k] || 'in ' + zoneName(k);
const zoneName = (k) => ZONE_NAME[k] || (k ? 'the ' + k.replace(/([A-Z])/g, ' $1').toLowerCase() : 'the house');
export function zoneAt(room, x, z) {
  const Z = room.zones || {}; let best = null, ba = Infinity;
  for (const k in Z) { if (SKIP_ZONES.has(k)) continue; const q = Z[k]; if (!q || x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) continue; const a = (q.x1 - q.x0) * (q.z1 - q.z0); if (a < ba) { ba = a; best = k; } }
  return best;
}
export const floorY = (room, x, z) => (room.floorAt ? room.floorAt(x, z) || 0 : 0);
const indoorsAt = (room, x, z) => !!(room.indoors && room.indoors(x, z));

// ---------------------------------------------------------------- food spots: reachable, never under or inside anything
// which nav cells you can walk to from the start (worked out once per house)
// (a bit at a time beforehand, reachBit(): the first look for food that's gone astray was two seconds after you came in, and it did the whole house there and then)
const reaching = (room) => room.__nhReaching || (room.__nhReaching = reachSteps(room));
function reachMap(room) { if (room.__nhReach === undefined) for (const J = reaching(room); !J.next().done;); return room.__nhReach; }
function reachBit(room) { if (room.__nhReach !== undefined) return false; const J = reaching(room), end = performance.now() + 0.5; do if (J.next().done) break; while (performance.now() < end); return true; }
function* reachSteps(room) {
  const nav = room.nav; if (!nav || !nav.free) return (room.__nhReach = null);
  const R = new Uint8Array(nav.free.length), st = room.start || { x: 0, z: 0 }, s = nav.nearestFree(st.x, st.z);
  yield; if (s < 0) return (room.__nhReach = null);
  const q = [s]; R[s] = 1;
  for (let h = 0; h < q.length; h++) { if (h % 60 === 59) yield; const k = q[h], ki = k % nav.nx, kj = Math.floor(k / nav.nx);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i = ki + di, j = kj + dj; if (i < 0 || j < 0 || i >= nav.nx || j >= nav.nz) continue;
      const m = j * nav.nx + i; if (R[m] || !nav.free[m]) continue; if (di && dj && (!nav.free[kj * nav.nx + i] || !nav.free[j * nav.nx + ki])) continue; R[m] = 1; q.push(m); } }
  return (room.__nhReach = R);
}
// is there somewhere you can stand within rad of (x, z)?
export function reachableNear(room, x, z, rad = 0.6) {
  const nav = room.nav, R = reachMap(room); if (!R) return true;
  const c = nav.cell, n = Math.ceil(rad / c) + 1, ci = Math.floor((x - nav.x0) / c), cj = Math.floor((z - nav.z0) / c);
  for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nav.nx || j >= nav.nz) continue; const k = j * nav.nx + i; if (!R[k]) continue;
    const cx = nav.x0 + (i + 0.5) * c, cz = nav.z0 + (j + 0.5) * c; if (Math.hypot(cx - x, cz - z) <= rad + c * 0.5) return true; }
  return false;
}
// what a thing put down at (x, y, z) would come to rest on: the highest collision box under it (or the ground, y = 0)
function restTop(room, x, y, z) {
  let top = 0;
  for (const c of room.colliders || []) if (x >= c.min.x && x <= c.max.x && z >= c.min.z && z <= c.max.z && c.max.y <= y + 0.03 && c.max.y > top) top = c.max.y;
  return top;
}
// is a thing of radius r at (x, y, z) inside something (a box it isn't sitting on top of, a wall, a unit)?
function insideAt(room, x, y, z, r = 0.035) {
  for (const c of room.colliders || []) if (x > c.min.x - r && x < c.max.x + r && z > c.min.z - r && z < c.max.z + r && y + r + 0.04 > c.min.y && y - r < c.max.y - 0.012) return true;
  for (const b of room.blockers || []) { if (b.soft) continue; const top = b.y1 == null ? 9 : b.y1, bot = b.y0 == null ? -1 : b.y0;
    if (x > b.x0 + 0.005 && x < b.x1 - 0.005 && z > b.z0 + 0.005 && z < b.z1 - 0.005 && y - r < top - 0.03 && y + r > bot) return true; }
  return false;
}
// where food belongs: the kitchen, the dining room, the living room, the garden room, the deck (its table), the fridges
// (inside and out) and Nan's tin. Never the bathrooms, the bedrooms, the hall or out on the lawn
const FOOD_ZONES = /^(kitchen|dining|lounge|living|livingroom|gardenroom|conservatory|deck|diner)$/i;
function nearFridge(room, p) { for (const d of room.doors || []) { if (!/fridge/i.test(d.name || '') || !d.handle) continue; const h = d.handle(); if (Math.hypot(h.x - p.x, h.z - p.z) < 1.15 && Math.abs(h.y - p.y) < 1.2) return true; } return false; }
// which room something's in: the zone it's actually in. Only where the plan has no room there (Sandy Bay's open-plan
// kitchen: its units run past the kitchen's zone into the hall / deck rectangles) does the worktop, island or fridge
// close by make it the kitchen. A point inside any other named room (the utility, a bedroom) keeps that room
const OPEN_EDGE = /^(deck|hall|corridor)$/;
export function roomAt(room, x, z) {
  const zone = zoneAt(room, x, z);
  if (!zone || OPEN_EDGE.test(zone)) { const k = room.kitchen || {}; for (const o of [k.counter, k.island, k.fridge]) if (o && Math.hypot(o.x - x, o.z - z) < 1.6) return 'kitchen'; }
  return zone;
}
export function sensibleSpot(room, p) {
  if (FOOD_ZONES.test(roomAt(room, p.x, p.z) || '')) return true;
  const s = room.stash; if (s && Math.hypot(s.x - p.x, s.z - p.z) < 0.4) return true;
  return nearFridge(room, p);
}
// ---------------------------------------------------------------- cupboards, drawers, fridges: which one, in words
// Every door that opens is looked at once (shut): its front's box, which way it faces (toward the floor you'd stand on),
// what kind it is. Something inside one is described by where that one is: which drawer of a stack, which door of a
// row, and its place beside the landmarks (the oven, the fridge, the sink, the hob, the kettle...)
const LANDMARK = /oven|fridge|freezer|dishwasher|microwave|washer|dryer|sink|hob|kettle/i;
class Containers {
  constructor(room) {
    this.room = room; this.list = [];
    for (const d of room.doors || []) {
      if (!d.name || /shed|gate|radiator|^(the )?grandad$/i.test(d.name) || (/\bdoors?\b/i.test(d.name) && !/'s door$/i.test(d.name))) continue;      // (cupboards, drawers, fridges: not the house's own doors)
      const o = d.group || d.pivot; if (!o) continue; o.updateMatrixWorld(true);
      const box = d.box ? d.box.clone().applyMatrix4(o.matrixWorld) : new THREE.Box3().setFromObject(o);      // (an opener's box is its own, round its pivot)
      if (box.isEmpty()) continue;
      const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
      // facing: across its thinnest side, toward somewhere you can stand
      const ax = sz.x < sz.z ? 'x' : 'z'; let out = null;
      for (const sg of [1, -1]) { const nx = ax === 'x' ? sg : 0, nz = ax === 'z' ? sg : 0; if (reachableNear(room, c.x + nx * 0.6, c.z + nz * 0.6, 0.35)) { out = { x: nx, z: nz }; break; } }
      if (!out) { const sg = 1; out = { x: ax === 'x' ? sg : 0, z: ax === 'z' ? sg : 0 }; }
      const right = { x: -(-out.z), z: -out.x };      // (stood facing it: your right)
      const name = d.name.replace(/^(the|a|an) /i, '').replace(/'s door$/i, '');
      if (!/cupboard|drawer|fridge|freezer|oven|microwave|dishwasher|washer|dryer|sideboard|cabinet|wardrobe|toolbox|chest|unit|larder|box/i.test(name)) continue;      // (only things you'd keep something in)
      const kind = /drawer/i.test(name) ? 'drawer' : /fridge|freezer/i.test(name) ? 'fridge' : /oven|microwave|dishwasher|washer|dryer/i.test(name) ? 'appliance' : 'cupboard';
      this.list.push({ d, box, c, sz, out, right, name, kind, w: ax === 'x' ? sz.z : sz.x, fl: floorY(room, c.x, c.z), rm: roomAt(room, c.x - out.x * 0.2, c.z - out.z * 0.2) });      // (the room by the same rule as the label: just inside it, so Sandy Bay's open-plan kitchen units all count as the kitchen)
    }
    const k = room.kitchen || {}; this.marks = this.list.filter(e => LANDMARK.test(e.name)).map(e => ({ name: e.name, c: e.c, e }));
    if (k.kettle && !this.marks.some(m => /kettle/.test(m.name))) this.marks.push({ name: 'kettle', c: new THREE.Vector3(k.kettle.x, k.kettle.y || 1, k.kettle.z) });
    for (const key of ['sink', 'hob', 'oven', 'window']) { const o = k[key]; if (o && isFinite(o.x)) this.marks.push({ name: key, c: new THREE.Vector3(o.x, o.y || 1, o.z) }); }
    if (k.fridge && !this.marks.some(m => /fridge/.test(m.name))) this.marks.push({ name: 'fridge', c: new THREE.Vector3(k.fridge.x, 1, k.fridge.z) });
    // the level's own anchors: the sink, the windows, the fridge's front (the hob isn't marked: skipped)
    const A = room.anchors || {};
    if (A.sinkTap && isFinite(A.sinkTap.cx)) this.marks.push({ name: 'sink', c: new THREE.Vector3(A.sinkTap.cx, A.sinkTap.top ?? A.sinkTap.y ?? 1, A.sinkTap.cz), w: Math.abs((A.sinkTap.x1 ?? 0) - (A.sinkTap.x0 ?? 0)) || 0.5 });
    if (A.fridgeFront && isFinite(A.fridgeFront.cx ?? A.fridgeFront.x) && !this.marks.some(m => /^fridge$/.test(m.name))) this.marks.push({ name: 'fridge', c: new THREE.Vector3(A.fridgeFront.cx ?? A.fridgeFront.x, A.fridgeFront.cy ?? 0.9, A.fridgeFront.cz ?? A.fridgeFront.z) });
    for (const wn of A.windows || []) if (wn && wn.c && isFinite(wn.c.x)) this.marks.push({ name: 'window', c: new THREE.Vector3(wn.c.x, wn.c.y ?? 1.4, wn.c.z), w: wn.w || 1, pen: 0.5 });
  }
  // the one a point is inside (behind its front, within its width and height), or null
  at(p) {
    let best = null, bd = Infinity;
    for (const e of this.list) {
      const dx = p.x - e.c.x, dz = p.z - e.c.z, s = dx * e.out.x + dz * e.out.z, lat = dx * e.right.x + dz * e.right.z;
      const deep = e.kind === 'drawer' ? 0.62 : e.kind === 'fridge' ? 0.8 : 0.7;
      if (s > 0.06 || s < -deep || Math.abs(lat) > e.w / 2 + 0.06 || p.y < e.box.min.y - 0.08 || p.y > e.box.max.y + 0.08) continue;
      const d = Math.abs(lat) + Math.abs(s) * 0.3; if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  describe(e) {
    let what = e.name;
    // a stack of drawers: which one
    if (e.kind === 'drawer') { const stack = this.list.filter(o => o.kind === 'drawer' && Math.abs((o.c.x - e.c.x) * e.right.x + (o.c.z - e.c.z) * e.right.z) < 0.15 && Math.abs((o.c.x - e.c.x) * e.out.x + (o.c.z - e.c.z) * e.out.z) < 0.15).sort((a, b) => b.c.y - a.c.y);
      const i = stack.indexOf(e), n = stack.length; what = n <= 1 ? 'drawer' : (i === 0 ? 'top' : i === n - 1 ? 'bottom' : n === 3 ? 'middle' : ['second', 'third', 'fourth'][i - 1] || 'middle') + ' drawer'; }
    // a row of the same thing side by side (the sideboard's doors): which one, from your left
    else { const row = this.list.filter(o => o.name === e.name && Math.abs(o.c.y - e.c.y) < 0.25 && Math.abs((o.c.x - e.c.x) * e.out.x + (o.c.z - e.c.z) * e.out.z) < 0.2 && o.c.distanceTo(e.c) < 2.2)
        .sort((a, b) => ((a.c.x - e.c.x) * e.right.x + (a.c.z - e.c.z) * e.right.z) - ((b.c.x - e.c.x) * e.right.x + (b.c.z - e.c.z) * e.right.z));
      if (row.length > 1) { const i = row.indexOf(e), n = row.length, pos = i === 0 ? 'left' : i === n - 1 ? 'right' : n === 3 ? 'middle' : null, nth = ['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][i - 1] || `${i + 1}th`;
        const dp = pos ? `${pos} door` : `${nth} door from the left`, own = /'s /.test(e.name);
        what = /cupboard$/i.test(e.name) && !/^(oak|tall|airing|vanity)/i.test(e.name) ? (pos ? `${pos} cupboard door` : `${nth} cupboard door from the left`) : own || / /.test(e.name) ? `${dp} of ${own ? '' : 'the '}${e.name}` : `${e.name}'s ${dp}`; }
      else if (e.kind === 'cupboard' && /^(kitchen )?cupboard$/i.test(e.name)) what = e.c.y - e.fl > 1.25 ? 'wall cupboard' : e.sz.y > 1.2 ? 'tall cupboard' : 'cupboard'; }
    // beside what: the nearest landmark (not itself)
    let mk = null, md = 1.9; for (const m of this.marks) { if (m.e === e || m.name === e.name) continue; if ((m.e ? m.e.rm : roomAt(this.room, m.c.x, m.c.z)) !== e.rm) continue;      // (only things in the same room)
      const d = Math.hypot(m.c.x - e.c.x, m.c.z - e.c.z) + (m.pen || 0); if (d < md) { md = d; mk = m; } }      // (a window only if nothing better's close)
    let rel = '';
    if (mk) { const lat = (mk.c.x - e.c.x) * e.right.x + (mk.c.z - e.c.z) * e.right.z, mn = mk.name.replace(/'s door$/i, '');
      if (Math.abs(lat) < Math.max(0.35, (mk.w || 0) / 2)) rel = e.c.y > mk.c.y + 0.25 ? `above the ${mn}` : e.c.y < mk.c.y - 0.25 ? `under the ${mn}` : `by the ${mn}`;
      else rel = lat > 0 ? `left of the ${mn}` : `right of the ${mn}`; }
    else if (e.c.y - e.fl > 1.25 && !/wall/.test(what)) rel = 'up high';
    return `${/\bdoor\b/.test(what) && !/'s door$/.test(e.d.name || '') ? 'behind' : 'in'} the ${what}${rel ? ' ' + rel : ''}`;
  }
}
// a spot for food: ok, or where to move it to (null if there's nowhere good near)
export function checkSpot(room, p, r = 0.04, why = null) {
  const good = (x, y, z) => {
    const fl = floorY(room, x, z), top = restTop(room, x, y, z);
    if (y < fl - 0.05 || top < fl - 0.05) { why && (why.r = 'under'); return false; }                         // under the floor (Sandy Bay's home is up on a chassis): it'd fall under the house
    if (insideAt(room, x, Math.max(y, top + r), z, r)) { why && (why.r = 'inside'); return false; }            // inside a cupboard, a unit, a wall
    const raised = top - fl > 0.2;
    if (raised && top - fl > 1.7) { why && (why.r = 'high'); return false; }                                 // up on top of a wardrobe
    if (!reachableNear(room, x, z, raised ? 1.5 : 0.75)) { why && (why.r = 'unreachable'); return false; }   // somewhere you can stand next to it
    return true;
  };
  if (good(p.x, p.y, p.z)) return p;
  const top0 = restTop(room, p.x, p.y, p.z);
  for (const d of [0.06, 0.12, 0.2, 0.3, 0.42]) for (let a = 0; a < 12; a++) {
    const x = p.x + Math.cos(a / 12 * Math.PI * 2) * d, z = p.z + Math.sin(a / 12 * Math.PI * 2) * d;
    if (Math.abs(restTop(room, x, p.y, z) - top0) > 0.03) continue;               // (the same surface, not off the edge on to the floor)
    if (good(x, p.y, z)) return new THREE.Vector3(x, p.y, z);
  }
  return null;
}
// every food spot in the house checked once: kept, nudged to clear space on the same top, or dropped
export async function cleanSpawns(room, place = null) {
  const sp = room.spawns; if (!sp || !sp.length || room.__nhClean) return { kept: sp ? sp.length : 0, moved: 0, dropped: 0 };
  const made = !/[?&]spots=raw/.test(location.search) && SPOTS[place]; if (made) { sp.length = 0; room.foodMarks = made.was.map(([x, z]) => ({ x, z })); room.tinTop = made.tin; (room.fixedSpawns || []).forEach((f, i) => { if (made.fixed.length === room.fixedSpawns.length && made.fixed[i] !== null) f.top = made.fixed[i]; }); for (const [x, y, z, a, b, c] of made.at) sp.push(Object.assign(new THREE.Vector3(x, y + 0.06, z), { top: y, room: [a, b, c] })); return room.__nhClean = { kept: sp.length, moved: 0, dropped: 0, log: [] }; }      // (measured beforehand: tools/foodspots.mjs)
  let moved = 0, dropped = 0; const out = [], log = [];
  for (const p of sp) { await step(); if (room.stash && Math.hypot(room.stash.x - p.x, room.stash.z - p.z) < 0.4) { dropped++; log.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), "Nan's tin: Quality Street only"]); continue; }
    if (inKeepClear(room, p, 0.03)) { dropped++; log.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), 'keep-clear box']); continue; }
    if (!sensibleSpot(room, p)) { dropped++; log.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), 'not a food place', zoneAt(room, p.x, p.z)]); continue; }
    const why = {}, q = checkSpot(room, p, 0.04, why); if (!q) { dropped++; log.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), why.r, zoneAt(room, p.x, p.z)]); continue; } if (q !== p) { moved++; log.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), 'moved:' + why.r]); p.copy(q); } out.push(p); }
  if (out.length >= 6) { sp.length = 0; sp.push(...out); } else dropped = 0;      // (never leave a house with nowhere for food at all)
  room.__nhClean = { kept: out.length, moved, dropped, log };
  return room.__nhClean;
}
// ---------------------------------------------------------------- food never in or on anything else
// Every bit of food put down has its own room: its ball (radius) plus 2.5 cm clear of every other bit of food, every
// loose prop (a mug, a frame, a chocolate box...) and every little detail (details.js). Any spawn that would land in one
// is nudged across the same surface to a clear spot, or else put on another free spawn spot. Thrown things aren't touched.
const GAP = 0.025, _bb = new THREE.Box3(), _q3 = new THREE.Vector3(); let keepSpawn = false;      // (keepSpawn: this one stays even if it's crowded: its spot was cleared for it)
function looseBox(e) { if (!e.mesh) return null; if (!e.heldBy && e._nhBox && e._nhAt && e.mesh.position.equals(e._nhAt)) return e._nhBox; e.mesh.updateMatrixWorld(true); e._nhBox = (e._nhBox || new THREE.Box3()).setFromObject(e.mesh); e._nhAt = (e._nhAt || new THREE.Vector3()).copy(e.mesh.position); return e._nhBox; }
// the level's keep-clear boxes (room.anchors.noDetail: the memorial frames, the fly screen, the fridges' insides, the
// doorways): no food is put or nudged into them, except food meant to be in a fridge (its own fixed spot)
export function inKeepClear(room, p, r = 0) {
  const nd = room.anchors && room.anchors.noDetail; if (!nd) return false;
  for (const b of nd) if (b && p.x > b.x0 - r && p.x < b.x1 + r && p.z > b.z0 - r && p.z < b.z1 + r && p.y > (b.y0 ?? -9) - r && p.y < (b.y1 ?? 9) + r) return true;
  return false;
}
const nearFixedSpot = (room, p) => (room.fixedSpawns || []).some(f => f.pos.distanceTo(p) < 0.18);      // (a fridge's drinks settle a little)
const atFixedSpot = (room, p) => (room.fixedSpawns || []).some(f => Math.abs(f.pos.x - p.x) < 0.03 && Math.abs(f.pos.z - p.z) < 0.03 && Math.abs(f.pos.y - p.y) < 0.06);
export function spotBlocked(game, p, r, self = null, food = true, made = false) {      // (made: one of the measured places, already clear of the house and its little details)
  if (!made && !game.__fixedOK && inKeepClear(game.room, p, r)) return 'keep-clear';
  if (food) for (const it of game.items.items) { if (it === self || it.dead || it.heldBy) continue; const d = r + it.radius + GAP; if (it.pos.distanceToSquared(p) < d * d) return 'food'; }
  if (made) return null;
  // (a box under it counts too: dropped on to a remote or a chopping board, it'd land on it)
  const near = (b) => { _q3.copy(p); if (p.y > b.max.y && p.y - b.max.y < 0.35) _q3.y = b.max.y; return b.distanceToPoint(_q3) < r + GAP; };
  for (const e of (game.loose && game.loose.list) || game.room.loose || []) { if (e.heldBy || (game.loose && game.loose.held === e)) continue; const b = looseBox(e); if (b && !b.isEmpty() && near(b)) return 'prop'; }
  const D = globalThis.XM && globalThis.XM.details, st = D && (D.statics || (D.D && D.D.statics)), bx = st && st.boxes; if (bx) for (const b of bx) if (near(b)) return 'detail';
  return null;
}
// ---- the measured places (foodspots.js): room.spawns, each with its top (y) and .room, how far it's clear round it for
// something low, taller and tall. What goes there has to fit: its real shape, not the ball it's moved about as
const TALL = [0.09, 0.18, 0.27];
export function fitsSpot(type, s) { const z = foodSize(type); for (let i = 0; i < 3; i++) if (z.h <= TALL[i] + 0.002) return s.room[i] >= z.wide; return false; }
// is anything that moves in the way there now: other food, or something loose somebody's put down? (upright shapes: how wide, from where to where)
const _lp = new THREE.Vector3(), _lq = new THREE.Quaternion(), CLEAR = 0.012;
export function crowded(game, type, s, self = null, food = true) {
  const z = foodSize(type), y0 = s.top, y1 = y0 + z.h;
  if (food) for (const o of game.items.items) { if (o === self || o.dead || o.heldBy || o.def.hidden) continue; const w = foodSize(o.type), b = o.pos.y - o.radius; if (b > y1 || b + w.h < y0) continue; if (Math.hypot(o.pos.x - s.x, o.pos.z - s.z) < w.wide + z.wide + CLEAR) return o; }
  for (const e of (game.loose && game.loose.list) || []) { if (e.heldBy || game.loose.held === e) continue; const b = looseBox(e); if (!b || b.min.y > y1 || b.max.y < y0 + 0.004 || b.min.x > s.x + 0.5 || b.max.x < s.x - 0.5 || b.min.z > s.z + 0.5 || b.max.z < s.z - 0.5) continue;
    let d; const h = e.shape && e.shape.size; if (h) { game.loose.centreOf(e, _lp); _lq.copy(e.mesh.quaternion).invert(); _q3.set(s.x, Math.max(b.min.y, Math.min(b.max.y, (y0 + y1) / 2)), s.z).sub(_lp).applyQuaternion(_lq); d = Math.hypot(Math.max(0, Math.abs(_q3.x) - h.x / 2), Math.max(0, Math.abs(_q3.y) - h.y / 2), Math.max(0, Math.abs(_q3.z) - h.z / 2)); }
    else d = Math.hypot(Math.max(b.min.x - s.x, 0, s.x - b.max.x), Math.max(b.min.z - s.z, 0, s.z - b.max.z)); if (d < z.wide + CLEAR) return e; }
  return null;
}
// two bits of food, one inside the other?
function touching(a, b) { const p = foodSize(a.type), q = foodSize(b.type), y = a.pos.y - a.radius, t = b.pos.y - b.radius; return y < t + q.h && t < y + p.h && Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < p.wide + q.wide; }
// stood on a measured place, at rest, straight away
export function stand(it, s) { it.pos.set(s.x, s.top + it.radius, s.z); it.prev.copy(it.pos); it.vel.set(0, 0, 0); it.resting = true; it.up = true; it.upY = null; it.nhSpot = s; it.nhFromY = null; }
export function guardSpawns(game) {
  const items = game.items, room = game.room; if (items.__nhGuard) return; items.__nhGuard = true;
  const orig = items.spawn.bind(items);
  // anything that lives in a fridge (drinks, the pudding, the pigs in blankets...) comes back in its fridge (on one of its
  // own spots, once one's free), never on a table
  const fridgeSpots = (room.fixedSpawns || []).filter(f => nearFridge(room, f.pos)), fridgeIds = new Set(fridgeSpots.map(f => f.id)), origQ = items.queueRespawn.bind(items);
  items.__nhFridgeSpots = fridgeSpots;
  items.__nhFridgeQ = [];
  items.queueRespawn = (type, delay = items.respawnDelay) => { if (fridgeIds.has(type)) items.__nhFridgeQ.push({ type, t: delay ?? 6 }); else origQ(type, delay); };
  // a measured place this kind of thing fits, with nothing in the way: not right by a player if there's anywhere else
  const place = (type, self) => { const L = room.spawns.filter(s => s.room && fitsSpot(type, s) && !crowded(game, type, s, self)); if (!L.length) return null; const av = items.avoid ? items.avoid() : [], far = L.filter(s => !av.some(a => Math.hypot(a.x - s.x, a.z - s.z) < 4)); return pick(far.length ? far : L); };
  items.spawn = (type, pos, vel = null, v = null) => {
    const it = orig(type, pos, vel, v); if (vel || !it || items.__nhNoGuard) return it; it.up = true;
    if (pos.room) { const s = (keepSpawn || (fitsSpot(type, pos) && !crowded(game, type, pos, it))) ? pos : place(type, it); if (s) { stand(it, s); return it; }
      items.remove(it); if (!it.def.hidden) items.queueRespawn(type, 12); return it; }      // (nowhere it fits just now: it waits, rather than landing on something)
    it.nhSpot = room.spawns && room.spawns.includes(pos) ? pos : null; it.nhFromY = it.pos.y;      // (where it was put: if it ends up well below that, the spot's no good: rescueFood)
    const fx = (room.fixedSpawns || []).find(f => f.top != null && f.pos.distanceToSquared(it.pos) < 1e-4); if (fx) { stand(it, { x: fx.pos.x, z: fx.pos.z, top: fx.top }); it.nhSpot = null; return it; }      // (in a fridge: stood on its shelf)
    const r = it.radius; game.__fixedOK = atFixedSpot(room, it.pos); const at = game.__fixedOK, blocked = spotBlocked(game, it.pos, r, it); game.__fixedOK = false; if (!blocked || at) return it;
    const p0 = it.pos.clone(), top0 = restTop(room, p0.x, p0.y, p0.z);
    for (let d = 0.04; d <= 0.5; d += 0.04) for (let a = 0; a < 16; a++) {
      const x = p0.x + Math.cos((a + d * 7) / 16 * Math.PI * 2) * d, z = p0.z + Math.sin((a + d * 7) / 16 * Math.PI * 2) * d;
      if (Math.abs(restTop(room, x, p0.y, z) - top0) > 0.02) continue;                                     // (still on the same table / shelf)
      let edge = false; for (const [ox, oz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(restTop(room, x + ox, p0.y, z + oz) - top0) > 0.02) { edge = true; break; } if (edge) continue;
      _bb.min.set(x, p0.y, z); if (insideAt(room, x, Math.max(p0.y, top0 + r), z, r) || spotBlocked(game, _bb.min, r, it)) continue;
      it.pos.set(x, p0.y, z); it.prev.copy(it.pos); return it; }
    const s = room.spawns && room.spawns.length && (room.spawns[0].room ? place(type, it) : null); if (s) { stand(it, s); return it; }
    for (let k = 0; k < 16 && room.spawns && room.spawns.length && !room.spawns[0].room; k++) { const s = items.freeSpawn(); if (!spotBlocked(game, s, r, it)) { it.pos.copy(s); it.prev.copy(s); return it; } }
    // nowhere clear just now (every spot's taken): it waits and tries again later, rather than landing on something
    if (!keepSpawn) { items.remove(it); if (!it.def.hidden) items.queueRespawn(type, 12); }
    return it;
  };
}
// near one of the level's own fixed spots (the fridge's shelves, the chocolate tin): those are always fine
function atFixed(room, p) {
  for (const f of room.fixedSpawns || []) if (Math.abs(f.pos.x - p.x) < 0.3 && Math.abs(f.pos.z - p.z) < 0.3 && Math.abs(f.pos.y - p.y) < 0.4) return true;
  const s = room.stash; return !!(s && Math.hypot(s.x - p.x, s.z - p.z) < 0.35);
}
// can you get to this bit of food where it's lying?
export function itemReachable(room, it) {
  const p = it.pos, fl = floorY(room, p.x, p.z);
  if (p.y < fl - 0.08) return false;
  if (atFixed(room, p)) return true;
  const raised = p.y - fl > 0.25; if (raised && p.y - fl > 1.85) return false;
  return reachableNear(room, p.x, p.z, raised ? 1.6 : 0.8);
}
// every couple of seconds (main.js, every game): anything lying somewhere you can't get to (under the house, behind
// the units, on top of a wardrobe) goes back on a proper spot
// (how big each loose thing is, measured one to a picture beforehand: the first bit of food to look for a place used to measure every one of them there and then)
export function boxNext(game) { const L = game.loose && game.loose.list, k = game.__nhBoxes || 0; if (!L || k >= L.length) return false; game.__nhBoxes = k + 1; try { looseBox(L[k]); } catch (x) {} return true; }
export function rescueFood(game, dt) {
  // fridge drinks waiting to come back: on a free spot of their own fridge
  const fq = game.items.__nhFridgeQ;
  if (fq && fq.length) for (let i = fq.length - 1; i >= 0; i--) { const q = fq[i]; if ((q.t -= dt) > 0) continue;
    const spots = (game.items.__nhFridgeSpots || game.room.fixedSpawns || []).filter(f => f.id === q.type && !game.items.items.some(o => !o.dead && !o.heldBy && Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < 0.07 && Math.abs(o.pos.y - f.pos.y) < 0.16));
    if (!spots.length) { q.t = 3; continue; }      // (the fridge is full of them: it waits)
    fq.splice(i, 1); game.items.spawn(q.type, pick(spots).pos.clone()); }
  const s = game.__nhRescue || (game.__nhRescue = { t: 2, i: -1 });
  // (all of it's looked over every two seconds, a few bits to a picture)
  if (s.i < 0) { if ((s.t -= dt) > 0) { if (s.t > 1.5 || !reachBit(game.room)) boxNext(game); return 0; } s.t = 2; s.i = game.items.items.length - 1; }
  const items = game.items, room = game.room; if (!room.spawns || !room.spawns.length) { s.i = -1; return 0; }
  for (let i = Math.min(s.i, items.items.length - 1), to = Math.max(0, i - 5); (s.i = i) >= to; i--) { const it = items.items[i]; if (it.dead || it.heldBy || !it.resting || it.def.prop || it.tiny || game.teddy && game.teddy.play.F.keeps(it)) continue;      // (Teddy's fetching it)
    if (room.park && room.park.club && room.park.club.near && room.park.club.inside(it.pos.x, it.pos.z)) continue;      // (in the clubhouse, with you there: it stays where it landed till you've gone)
    if (room.park && room.park.pool && room.park.pool.keeps(it.pos.x, it.pos.z)) continue;      // (on the bottom of the pool with the plug out)
    // put on a spot that turned out not to hold anything (it fell through to the floor): that spot's dropped, and it's put elsewhere
    if (it.nhFromY != null && it.age < 10 && !it.thrownByPlayer && it.pos.y < it.nhFromY - 0.3) { const sp = room.spawns, k = it.nhSpot ? sp.indexOf(it.nhSpot) : -1; if (k >= 0 && sp.length > 6) sp.splice(k, 1); it.nhFromY = null;
      const type = it.type; items.remove(it); items.spawn(type, items.freeSpawn()); s.t = 0.12; s.i = -1; return 1; }      // (one to a picture: finding it a place is a good look round)
    if (itemReachable(room, it) && !(inKeepClear(room, it.pos, 0) && !nearFixedSpot(room, it.pos) && !it.thrownByPlayer)) continue;
    const type = it.type; items.remove(it); items.spawn(type, items.freeSpawn()); s.t = 0.12; s.i = -1; return 1; }
  return 0;
}

// ---------------------------------------------------------------- the ragdoll pose helpers (as habits.js)
export function aimMix(r, n, x, y, z, e) { if (e <= 0.001) return; const p = r.pose[n]; _q.copy(p); r.aim(n, x, y, z); if (e < 0.999) p.copy(_q.slerp(p, e)); }
function chestTurn(r, axis, a) { r.pose.chest.premultiply(_qc.setFromAxisAngle(axis, a)); }
function pelvisTurn(r, axis, a) { r.pose.pelvis.premultiply(_qc.setFromAxisAngle(axis, a)); }
const folded = (r, k, shake = 0) => { aimMix(r, 'uArmL', 0.25, -0.62, 0.5, k); aimMix(r, 'lArmL', -0.92, 0.12 + shake, 0.32, k); aimMix(r, 'uArmR', -0.25, -0.62, 0.5, k); aimMix(r, 'lArmR', 0.92, 0.22 - shake, 0.32, k); };
const clasped = (r, k, lift = 0) => { aimMix(r, 'uArmL', 0.1, -0.9, 0.36, k); aimMix(r, 'lArmL', -0.62, -0.22 + lift, 0.74, k); aimMix(r, 'uArmR', -0.1, -0.9, 0.36, k); aimMix(r, 'lArmR', 0.62, -0.22 + lift, 0.74, k); };      // (hands together low in front: content)
const onHips = (r, k) => { aimMix(r, 'uArmL', 0.62, -0.62, -0.12, k); aimMix(r, 'lArmL', -0.55, -0.35, 0.25, k); aimMix(r, 'uArmR', -0.62, -0.62, -0.12, k); aimMix(r, 'lArmR', 0.55, -0.35, 0.25, k); };
const head = (c, yaw, pitch, roll = 0) => { c.headExtra = { yaw, pitch, roll }; };

// ---------------------------------------------------------------- NAN'S MOVES (and a few for whoever's distracting you)
// Laid into habits.js's own list (HABITS), so they run exactly like everyone's everyday habits: a pose over the body,
// eased in and out, ended by walking, being knocked over or picked up. sit: can be done sat down; stand: false = sat only.
const MOVES = {
  // HAPPY
  nh_hum: { dur: 5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, s = Math.sin(t * 2.6);      // (humming along, hands clasped in front, swaying)
    chestTurn(r, _Z, s * 0.06 * k); clasped(r, k, 0.04 * s);
    head(c, s * 0.16 * k, -0.1 * k, s * 0.2 * k); } },
  nh_content: { dur: 4.5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, pat = Math.max(0, Math.sin(t * 6)) * 0.12;      // (content: hands folded on her tummy, one patting it)
    clasped(r, k); aimMix(r, 'lArmL', -0.62, -0.18 + pat, 0.74, k);
    chestTurn(r, _X, -0.06 * k); head(c, 0, -0.18 * k, 0.12 * k); } },
  // PECKISH
  nh_tap: { dur: 4.5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, tap = Math.max(0, Math.sin(t * 9));
    folded(r, k * 0.8); if (!c.seated) { aimMix(r, 'uLegR', -0.05, -1, 0.12, k); aimMix(r, 'lLegR', 0, -1, 0.02 + 0.32 * tap, k); }
    head(c, 0.15 * k, 0.12 * k, 0.15 * k); } },
  nh_watch: { dur: 4, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, tp = Math.max(0, Math.sin(t * 10)) * band(u, 0.35, 0.7);
    aimMix(r, 'uArmL', 0.25, -0.72, 0.6, k); aimMix(r, 'lArmL', -0.78, 0.35, 0.5, k); aimMix(r, 'uArmR', -0.1, -0.6, 0.7, k); aimMix(r, 'lArmR', 0.65, 0.3 + tp * 0.12, 0.6, k);
    head(c, 0.32 * k * (1 - band(u, 0.75, 1)), 0.45 * k * (1 - band(u, 0.75, 1)) - 0.15 * band(u, 0.75, 1) * e); } },
  nh_tummy: { dur: 4.5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, a = t * 5;      // (a hand going round on her rumbling tummy)
    aimMix(r, 'uArmR', -0.1, -0.9, 0.38, k); aimMix(r, 'lArmR', 0.55 + 0.16 * Math.cos(a), -0.3 + 0.13 * Math.sin(a), 0.75, k); aimMix(r, 'uArmL', 0.18, -0.95, 0.15, k); aimMix(r, 'lArmL', 0.05, -0.95, 0.3, k);
    chestTurn(r, _X, 0.1 * k); head(c, 0, 0.35 * k); } },
  nh_peer: { dur: 5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e;
    aimMix(r, 'uArmR', -0.4, 0.35, 0.8, k); aimMix(r, 'lArmR', 0.75, 0.55, 0.25, k); chestTurn(r, _X, 0.22 * k); chestTurn(r, _Y, Math.sin(t * 1.6) * 0.25 * k);
    aimMix(r, 'uArmL', 0.3, -0.9, 0.15, k); head(c, Math.sin(t * 1.6) * 0.55 * k, 0.15 * k); } },
  nh_lookround: { dur: 4, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, s = Math.sin(u * Math.PI * 2);
    chestTurn(r, _Y, s * 0.35 * k); aimMix(r, 'uArmL', 0.35, -0.85, 0.1, k); aimMix(r, 'uArmR', -0.35, -0.85, 0.1, k); head(c, s * 0.75 * k, 0.05 * k); } },
  // HANGRY
  nh_fold: { dur: 4.5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e; folded(r, k); chestTurn(r, _X, -0.06 * k); head(c, Math.sin(t * 5.5) * 0.28 * k, -0.18 * k); } },
  nh_huff: { dur: 3.6, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.06, 0.94) * e, br = Math.sin(u * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5;
    chestTurn(r, _X, (-0.16 * br + 0.12 * (1 - br)) * k); aimMix(r, 'uArmL', 0.45 + 0.15 * br, -0.8, 0.05, k); aimMix(r, 'uArmR', -0.45 - 0.15 * br, -0.8, 0.05, k);
    aimMix(r, 'lArmL', 0.3, -0.9, 0.2, k); aimMix(r, 'lArmR', -0.3, -0.9, 0.2, k); head(c, 0, (-0.3 * br + 0.2 * (1 - br)) * k); } },
  nh_finger: { dur: 3.6, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, w = Math.sin(t * 12);
    aimMix(r, 'uArmR', -0.3, 0.2, 1, k); aimMix(r, 'lArmR', -0.05 + w * 0.35, 0.8, 0.5, k); aimMix(r, 'uArmL', 0.62, -0.62, -0.12, k); aimMix(r, 'lArmL', -0.55, -0.35, 0.25, k);
    chestTurn(r, _X, 0.08 * k); head(c, w * 0.08 * k, 0.05 * k, -w * 0.05 * k); } },
  nh_stomp: { dur: 3.6, sit: true, pose(c, r, u, e, t, h) { const k = band(u, 0.06, 0.94) * e, ph = Math.sin(t * 8), L = Math.max(0, ph), R = Math.max(0, -ph);
    if (!c.seated) { aimMix(r, 'uLegL', 0.05, -0.85, 0.55 * L, k); aimMix(r, 'lLegL', 0, -1, -0.1 * L, k); aimMix(r, 'uLegR', -0.05, -0.85, 0.55 * R, k); aimMix(r, 'lLegR', 0, -1, -0.1 * R, k); }
    aimMix(r, 'uArmL', 0.3, -1, 0.05, k); aimMix(r, 'lArmL', 0.1, -1, 0.15 + 0.2 * L, k); aimMix(r, 'uArmR', -0.3, -1, 0.05, k); aimMix(r, 'lArmR', -0.1, -1, 0.15 + 0.2 * R, k);
    const s = ph > 0 ? 1 : -1; if (h.s !== s && u > 0.1 && u < 0.9) { h.s = s; h.stomps = (h.stomps || 0) + 1; c.nhStomp = (c.nhStomp || 0) + 1; }
    head(c, 0, 0.2 * k, Math.sin(t * 8) * 0.08 * k); } },
  nh_hips: { dur: 4, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e; onHips(r, k); chestTurn(r, _X, 0.12 * k); head(c, 0, 0.1 * k, 0.22 * k); } },
  nh_fan: { dur: 4, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, f = Math.sin(t * 15);
    aimMix(r, 'uArmR', -0.3, -0.15, 0.7, k); aimMix(r, 'lArmR', 0.25 + f * 0.45, 0.85, 0.25, k); aimMix(r, 'uArmL', 0.4, -0.85, 0.2, k);
    chestTurn(r, _X, -0.1 * k); head(c, -0.15 * k, -0.3 * k); } },
  nh_sulk: { dur: 6, sit: true, stand: false, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e; folded(r, k); chestTurn(r, _X, 0.14 * k); chestTurn(r, _Y, 0.25 * k); head(c, 0.95 * k, 0.22 * k, 0.1 * k); } },
  nh_bang: { dur: 3.6, sit: true, pose(c, r, u, e, t, h) { const k = band(u, 0.08, 0.92) * e, ph = (t * 2.6) % 1, hit = ph < 0.5 ? ph / 0.5 : 1 - (ph - 0.5) / 0.5;
    aimMix(r, 'uArmR', -0.2, -0.35, 0.9, k); aimMix(r, 'lArmR', 0, 0.55 - 1.3 * hit, 0.8, k); aimMix(r, 'uArmL', 0.62, -0.62, -0.12, k); aimMix(r, 'lArmL', -0.55, -0.35, 0.25, k);
    chestTurn(r, _X, 0.18 * k); const down = hit > 0.9 ? 1 : 0; if (down && !h.dn && u > 0.08 && u < 0.92) { c.nhBang = (c.nhBang || 0) + 1; } h.dn = down; head(c, 0, 0.3 * k); } },
  // MELTDOWN
  nh_wobble: { dur: 4.5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.06, 0.94) * e, s = Math.sin(t * 3.2);
    chestTurn(r, _Z, s * 0.26 * k); if (!c.seated) pelvisTurn(r, _Z, -s * 0.1 * k); aimMix(r, 'uArmL', 1, 0.15 + 0.3 * s, 0.1, k); aimMix(r, 'lArmL', 1, 0.3 - 0.4 * s, 0.2, k);
    aimMix(r, 'uArmR', -1, 0.15 - 0.3 * s, 0.1, k); aimMix(r, 'lArmR', -1, 0.3 + 0.4 * s, 0.2, k); head(c, 0, -0.1 * k, -s * 0.3 * k); } },
  nh_faint: { dur: 6, sit: true, stand: false, pose(c, r, u, e, t) { const k = band(u, 0.06, 0.94) * e, fl = band(u, 0.2, 0.9);
    aimMix(r, 'uArmR', -0.25, 0.55, 0.55, k); aimMix(r, 'lArmR', 0.7, 0.62, -0.2, k); aimMix(r, 'uArmL', 0.75, -0.55 - 0.2 * fl, 0.05, k); aimMix(r, 'lArmL', 0.6, -0.8, 0.1, k);
    chestTurn(r, _X, -0.38 * k * fl - 0.05 * k); chestTurn(r, _Z, -0.12 * k * fl); head(c, -0.2 * k, -0.45 * k * fl, 0.35 * k * fl); } },
  nh_fists: { dur: 4, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, sh = Math.sin(t * 17) * 0.16;
    aimMix(r, 'uArmL', 0.4, 1, 0.12, k); aimMix(r, 'lArmL', 0.2 + sh, 1, 0.25, k); aimMix(r, 'uArmR', -0.4, 1, 0.12, k); aimMix(r, 'lArmR', -0.2 - sh, 1, 0.25, k);
    chestTurn(r, _X, -0.15 * k); head(c, Math.sin(t * 9) * 0.06 * k, -0.55 * k); } },
  nh_drama: { dur: 4.5, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.06, 0.94) * e, wide = band(u, 0.05, 0.42), cheeks = band(u, 0.5, 0.95);
    aimMix(r, 'uArmL', 0.9 * wide + 0.25 * cheeks, 0.5 * wide - 0.3 * cheeks, 0.25 + 0.5 * cheeks, k); aimMix(r, 'lArmL', 0.8 * wide - 0.55 * cheeks, 0.6 * wide + 0.75 * cheeks, 0.3, k);
    aimMix(r, 'uArmR', -0.9 * wide - 0.25 * cheeks, 0.5 * wide - 0.3 * cheeks, 0.25 + 0.5 * cheeks, k); aimMix(r, 'lArmR', -0.8 * wide + 0.55 * cheeks, 0.6 * wide + 0.75 * cheeks, 0.3, k);
    chestTurn(r, _X, -0.2 * wide * k); head(c, Math.sin(t * 7) * 0.2 * cheeks * k, -0.35 * wide * k, Math.sin(t * 5) * 0.15 * k); } },
  // her reactions
  nh_wrong: { dur: 2.4, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.04, 0.95) * e, fl = band(u, 0.03, 0.4), hp = band(u, 0.45, 1);
    aimMix(r, 'uArmL', 0.55, -0.7 + 0.6 * fl, 0.25 * fl, k); aimMix(r, 'lArmL', 0.45 * fl - 0.55 * hp, -0.6 * fl - 0.35 * hp, 0.4 * fl + 0.25 * hp, k);
    aimMix(r, 'uArmR', -0.55, -0.7 + 0.6 * fl, 0.25 * fl, k); aimMix(r, 'lArmR', -0.45 * fl + 0.55 * hp, -0.6 * fl - 0.35 * hp, 0.4 * fl + 0.25 * hp, k);
    chestTurn(r, _X, 0.1 * k); head(c, Math.sin(t * 16) * 0.35 * k * band(u, 0.05, 0.6), 0.05 * k); } },
  nh_catch: { dur: 1.8, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.0, 0.95, 0.04) * e, out = band(u, 0, 0.3, 0.05), inn = sm(0.3, 0.6, u);
    aimMix(r, 'uArmL', 0.2, 0.15 * out - 0.6 * inn, 1 - 0.4 * inn, k); aimMix(r, 'lArmL', -0.2 - 0.6 * inn, 0.35 * out + 0.25 * inn, 1 - 0.4 * inn, k);
    aimMix(r, 'uArmR', -0.2, 0.15 * out - 0.6 * inn, 1 - 0.4 * inn, k); aimMix(r, 'lArmR', 0.2 + 0.6 * inn, 0.35 * out + 0.25 * inn, 1 - 0.4 * inn, k); head(c, 0, -0.1 * out * k + 0.2 * inn * k); } },
  nh_yum: { dur: 2.6, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.05, 0.93) * e, w = Math.sin(t * 9) * 0.05;      // (delighted: hands together up under her chin)
    aimMix(r, 'uArmL', 0.12, -0.62, 0.7, k); aimMix(r, 'lArmL', -0.4, 0.8, 0.42, k); aimMix(r, 'uArmR', -0.12, -0.62, 0.7, k); aimMix(r, 'lArmR', 0.4, 0.8, 0.42, k);
    chestTurn(r, _Z, w * k); chestTurn(r, _X, -0.08 * k); head(c, w * 2 * k, -0.15 * k, w * 3 * k); } },
  // for whoever's distracting you
  nh_plead: { dur: 3.2, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, b = Math.sin(t * 3) * 0.06;
    aimMix(r, 'uArmL', 0.2, -0.5, 0.85, k); aimMix(r, 'lArmL', -0.25, 0.25 + b, 0.95, k); aimMix(r, 'uArmR', -0.2, -0.5, 0.85, k); aimMix(r, 'lArmR', 0.25, 0.25 - b, 0.95, k); head(c, 0, -0.05 * k, 0.18 * k); } },
  nh_beckon: { dur: 2.4, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, b = Math.sin(t * 10);
    aimMix(r, 'uArmR', -0.3, 0, 1, k); aimMix(r, 'lArmR', -0.1, 0.55 + b * 0.35, 0.6 - b * 0.4, k); aimMix(r, 'uArmL', 0.3, 0, 1, k); aimMix(r, 'lArmL', 0.1, 0.55 - b * 0.35, 0.6 + b * 0.4, k); } },
  nh_hold: { dur: 4, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, j = Math.sin(t * 13) * 0.03;
    aimMix(r, 'uArmL', 0.2, 0.1, 1, k); aimMix(r, 'lArmL', -0.1, 0.4 + j, 1, k); aimMix(r, 'uArmR', -0.2, 0.1, 1, k); aimMix(r, 'lArmR', 0.1, 0.4 - j, 1, k); head(c, 0, -0.1 * k); } },
  nh_cheer: { dur: 2.6, sit: true, pose(c, r, u, e, t) { const k = band(u, 0.08, 0.92) * e, j = Math.abs(Math.sin(t * 8)) * 0.2;
    aimMix(r, 'uArmL', 0.35, 1, 0.1, k); aimMix(r, 'lArmL', 0.15, 1, 0.1 + j, k); aimMix(r, 'uArmR', -0.35, 1, 0.1, k); aimMix(r, 'lArmR', -0.15, 1, 0.1 + j, k); head(c, 0, -0.25 * k); } },
};
for (const k in MOVES) HABITS[k] = MOVES[k];      // (habits.js runs them: Habits.start(c, 'nh_...'))

// Nan's stages: what the bar says, and her moves for each (three times what she had)
const STAGES = [
  { name: 'HAPPY', face: '😊', at: 0, moves: ['nh_hum', 'leaflets', 'wave', 'nh_content', 'choc'] },
  { name: 'PECKISH', face: '😐', at: 0.35, moves: ['nh_tap', 'nh_watch', 'nh_tummy', 'nh_peer', 'nh_lookround', 'sigh'] },
  { name: 'HANGRY!', face: '😤', at: 0.62, moves: ['nh_fold', 'nh_huff', 'nh_finger', 'nh_stomp', 'nh_hips', 'nh_fan', 'nh_sulk', 'nh_bang'] },
  { name: 'MELTDOWN!', face: '🤯', at: 0.86, moves: ['nh_wobble', 'nh_faint', 'nh_fists', 'nh_drama', 'nh_stomp', 'nh_finger'] },
];
const stageOf = (v) => v >= 0.86 ? 3 : v >= 0.62 ? 2 : v >= 0.35 ? 1 : 0;
const NAN_LINES = [
  ['Ooh, that\'s better. Nearly full, darling!', 'Just one more {w} and I\'ll be right as rain.', 'You are good to me, you lot.', '🎵 Ding dong merrily on high...'],
  ['Ooh, I\'m getting a bit peckish, darlings.', 'Is there {wa} going, sweetheart?', 'My tummy\'s rumbling louder than the telly.', 'I could just go {wa} now, my love.'],
  ['I\'m wasting away here, darling!', 'Nan needs {wa}. Chop chop!', 'I\'ve had nothing since my cornflakes!', 'Hurry up, my lovely, I\'m going all hangry!', 'Don\'t make me come over there. I will, you know!'],
  ['That\'s it, I\'m fading away!', 'Somebody fetch the smelling salts! And {wa}!', 'Ooh, I\'ve gone all wobbly, darling!', 'Tell everyone I love them... and I want {wa}!'],
];

// ---------------------------------------------------------------- the page bits (own elements, own styles)
const CSS = `
body.nh-on #hud-hangry, body.nh-on #hud-obj, body.nh-on #hangry-nav { display: none !important; }
body.nh-on #hud-pause { top: calc(max(6px, env(safe-area-inset-top)) + 46px); }
body.nh-on #hud-top { top: calc(max(6px, env(safe-area-inset-top)) + 46px); }
body.nh-on #hud-toast { top: calc(max(6px, env(safe-area-inset-top)) + 46px); }      /* (hud.js moves it down under whatever's there) */
#nh { position: absolute; inset: 0; pointer-events: none; font-family: var(--fh); color: #fff; }
#nh-bar { position: absolute; left: 0; right: 0; top: max(6px, env(safe-area-inset-top)); padding: 0 max(8px, env(safe-area-inset-right)) 0 max(8px, env(safe-area-inset-left)); box-sizing: border-box; }
#nh-bar .tr { position: relative; height: 21px; border-radius: 14px; border: 3px solid transparent; box-shadow: 0 4px 14px rgba(0,0,0,0.45), inset 0 3px 5px rgba(0,0,0,0.5), inset 0 -1px 2px rgba(0,0,0,0.35);
  background: linear-gradient(90deg, rgba(38,120,48,0.62), rgba(140,150,26,0.6) 36%, rgba(196,104,16,0.62) 64%, rgba(170,26,26,0.72) 88%) padding-box, linear-gradient(#f3e8cc, #d9c79b) padding-box, linear-gradient(180deg, #fff0b8 0%, #e2b752 22%, #a87420 55%, #6d4710 78%, #d9a945 100%) border-box; }
#nh-bar .tr::after { content: ''; position: absolute; inset: 0; border-radius: 11px; pointer-events: none;
  background: linear-gradient(180deg, rgba(255,255,255,0.62), rgba(255,255,255,0.12)) 0 2px / 100% 5px no-repeat, linear-gradient(90deg, rgba(38,18,4,0.8) 1.5px, transparent 1.5px) 0 100% / 10% 8px repeat-x, linear-gradient(90deg, rgba(38,18,4,0.6) 1px, transparent 1px) 0 100% / 2% 4px repeat-x; }
#nh-bar .cp { position: absolute; z-index: 1; top: -6px; bottom: -6px; width: 11px; left: -7px; border-radius: 4px; background: radial-gradient(circle at 50% 50%, #5a3a0c 0 1px, #f7dd92 1.4px 2.6px, #7a5215 3.2px, transparent 3.6px), repeating-linear-gradient(180deg, rgba(60,34,4,0.4) 0 1px, transparent 1px 3px), linear-gradient(90deg, #8a5d18, #f4d27a 38%, #c38f33 62%, #6d4710); box-shadow: 0 0 0 1px rgba(50,28,4,0.65), 0 3px 6px rgba(0,0,0,0.45); }
#nh-bar .cp.r { left: auto; right: -7px; }
#nh-bar .nm { position: absolute; z-index: 2; left: 36%; width: 49%; top: 0; text-align: center; font: 900 clamp(10px, 2.7vw, 12.5px)/21px var(--fb); letter-spacing: 0.04em; color: #fff; text-shadow: 0 1px 1px #2a1204, 0 0 3px #2a1204, 0 0 5px rgba(42,18,4,0.8); opacity: 0.92; white-space: nowrap; }
#nh-bar .fi { position: absolute; left: 0; top: 0; bottom: 0; width: 50%; border-radius: 11px; background: radial-gradient(circle at 30% 70%, rgba(255,255,255,0.5) 0 1px, transparent 1.7px) 0 0 / 23px 17px, radial-gradient(circle at 70% 40%, rgba(255,255,255,0.4) 0 0.7px, transparent 1.3px) 0 0 / 37px 13px, linear-gradient(180deg, rgba(255,255,255,0.42), rgba(255,255,255,0) 45%, rgba(0,0,0,0.34)), var(--c, #3c3); box-shadow: 0 0 9px var(--c, #3c3), inset -5px 0 6px -3px rgba(255,255,255,0.55), inset 0 0 0 1px rgba(0,0,0,0.22); transition: width 0.3s cubic-bezier(.3,1.3,.5,1), background-color 0.3s; min-width: 22px; }
#nh-bar .tk { position: absolute; z-index: 1; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: linear-gradient(180deg, #fff0b8, #b98a34 40%, #6d4710); box-shadow: 0 0 0 0.5px rgba(40,20,4,0.7); }
#nh-bar .ti { position: absolute; z-index: 1; right: 9px; top: 0; font: 900 12px/21px var(--fb); letter-spacing: 0.04em; text-shadow: 0 1px 2px #000, 0 0 4px #2a0a04, 0 0 6px #2a0a04; }
#nh-bar .fc { position: absolute; z-index: 3; top: 50%; left: 50%; width: 36px; height: 36px; margin: -18px 0 0 -18px; transition: left 0.3s cubic-bezier(.3,1.3,.5,1); }
#nh-bar .fc .im img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; transform: scale(1.35); transform-origin: 50% 30%; }
#nh-bar .fc .im { width: 36px; height: 36px; border-radius: 50%; border: 2.5px solid #f6dc92; background: #ffd27a center/cover; box-shadow: inset 0 0 0 1px rgba(70,40,6,0.7), 0 0 0 1px #7a5215, 0 0 0 3.5px var(--c, #3c3), 0 0 0 4.5px #7a5215, 0 3px 8px rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; font-size: 20px; overflow: hidden; box-sizing: border-box; }
#nh-bar .fc .st { position: absolute; left: 50%; top: 34px; transform: translateX(-50%); white-space: nowrap; padding: 1px 7px; border-radius: 5px; font: 900 11px var(--fb); letter-spacing: 0.06em; background: linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 55%), var(--c, #3c3); color: #111; box-shadow: 0 0 0 1.5px #e2b752, 0 0 0 2.5px #6d4710, 0 2px 6px 2px rgba(0,0,0,0.4); }
#nh-bar.s3 .fc .st { transform: translateX(-80%); } #nh-bar.s3 .ti { right: 66px; } @media (max-width: 480px) { #nh-bar.s3 .nm { display: none; } }
#nh-bar.s2 .fc { animation: nhwob 0.5s ease-in-out infinite; } #nh-bar.s3 .fc { animation: nhwob 0.25s ease-in-out infinite; } #nh-bar.s3 .tr { box-shadow: 0 0 18px rgba(255,60,40,0.75), 0 4px 14px rgba(0,0,0,0.4), inset 0 3px 5px rgba(0,0,0,0.5); }
#nh-bar.melt .tr { animation: nhflash 0.5s steps(2) infinite; }
@keyframes nhwob { 0%,100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg) scale(1.08); } }
@keyframes nhflash { 50% { border-color: #ff3b1f; background: rgba(90,10,10,0.9); } }
#nh-gps { position: absolute; left: max(10px, env(safe-area-inset-left)); top: calc(max(6px, env(safe-area-inset-top)) + 46px); width: min(440px, calc(100% - 84px)); box-sizing: border-box; border-radius: 16px;
  background: rgba(10,18,44,0.84); border: 1px solid rgba(255,255,255,0.18); box-shadow: 0 6px 18px rgba(0,0,0,0.35); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); overflow: hidden; }
#nh-gps .mn { display: flex; align-items: center; gap: 10px; padding: 8px 10px 6px; }
#nh-gps .ar { flex: none; width: 44px; height: 44px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #3a7bff, #1747b8); box-shadow: inset 0 -3px 0 rgba(0,0,0,0.25), 0 0 0 2px rgba(255,255,255,0.25); display: flex; align-items: center; justify-content: center; }
#nh-gps.nan .ar { background: radial-gradient(circle at 40% 35%, #ffcf5a, #e08a12); } #nh-gps.dz .ar { background: radial-gradient(circle at 40% 35%, #ff6b8a, #c4234a); }
#nh-gps.mini .mn { display: none; } #nh-gps.mini + #nh-want + #nh-dzb { width: min(440px, calc(100% - 84px)); }      /* (giving someone a hand: the red banner says it all, so what's above it folds up and their speech bubble's clear of it) */
#nh-gps .ar i { display: block; width: 26px; height: 26px; transition: transform 0.15s linear; }
#nh-gps .tx { min-width: 0; flex: 1; }
#nh-gps .l1 { font: 900 15px/1.2 var(--fh); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
#nh-gps .l2 { font: 800 12px/1.3 var(--fh); color: var(--gold, #ffd27a); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 2px; }
#nh-gps .l3 { display: flex; align-items: center; gap: 6px; padding: 4px 10px 5px; font: 800 11.5px var(--fb); letter-spacing: 0.02em; background: rgba(255,255,255,0.07); border-top: 1px solid rgba(255,255,255,0.1); color: #d8e4ff; }
#nh-gps .l3 b { font-variant-numeric: tabular-nums; color: #fff; } #nh-gps .l3.soon { color: #ffd2a0; } #nh-gps .l3.soon b { color: #ffb15a; } #nh-gps .l3.on { background: rgba(232,64,90,0.35); color: #fff; }
#nh-want { position: absolute; left: max(10px, env(safe-area-inset-left)); width: min(440px, calc(100% - 20px)); box-sizing: border-box; display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 16px;
  background: linear-gradient(135deg, rgba(120,40,10,0.94), rgba(70,18,30,0.94)); border: 2px solid #ffd27a; box-shadow: 0 8px 24px rgba(0,0,0,0.45), 0 0 18px rgba(255,190,80,0.35);
  transform: translateY(-10px) scale(0.96); opacity: 0; transition: opacity 0.25s, transform 0.3s cubic-bezier(.3,1.4,.5,1); }
#nh-want.on { opacity: 1; transform: none; }
#nh-want .em { flex: none; font-size: 34px; line-height: 1; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.5)); }
#nh-want > div > b { display: block; font: 900 16px/1.2 var(--fh); color: #fff; } #nh-want span { display: block; font: 800 13px/1.3 var(--fh); color: #ffd27a; margin-top: 2px; } #nh-want span b { color: #fff; letter-spacing: 0.06em; font-weight: 900; }
#nh-dzb { position: absolute; left: max(10px, env(safe-area-inset-left)); width: min(440px, calc(100% - 20px)); box-sizing: border-box; display: flex; align-items: center; gap: 9px; padding: 7px 10px; border-radius: 14px;
  background: rgba(150,20,50,0.9); border: 1.5px solid rgba(255,255,255,0.45); font: 800 13px/1.3 var(--fh); box-shadow: 0 6px 18px rgba(0,0,0,0.4); }
#nh-dzb b { display: block; font: 900 17px/1.15 var(--fh); } #nh-dzb small { display: block; margin-top: 2px; font: 700 12.5px/1.25 var(--fb); opacity: 0.85; }
#nh-dzb img { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 2px solid #fff; object-fit: cover; background: #ffd27a; }
/* (the job's button is under your right thumb, never over what you're doing: above GRAB while you're being asked, and where GRAB was once you're at it.
   Then nothing else is there to press by mistake: GRAB, EAT, ZOOM and SPRINT come back when you've done) */
#nh-act { position: absolute; right: max(16px, env(safe-area-inset-right)); bottom: max(140px, calc(env(safe-area-inset-bottom) + 126px)); transform-origin: 100% 50%; box-sizing: border-box; max-width: calc(100% - 184px - env(safe-area-inset-left) - env(safe-area-inset-right)); pointer-events: auto; touch-action: manipulation; min-height: 54px; padding: 10px 20px; border-radius: 34px; border: 3px solid #fff;
  background: linear-gradient(180deg, #ff6b8a, #d42a52); color: #fff; font: 900 17px/1.15 var(--fh); letter-spacing: 0.02em; text-wrap: balance; box-shadow: 0 8px 22px rgba(0,0,0,0.45), 0 0 22px rgba(255,90,130,0.6); animation: nhpulse 0.9s ease-in-out infinite; }
body.nh-do #nh-act { bottom: max(36px, calc(env(safe-area-inset-bottom) + 14px)); min-width: 130px; min-height: 92px; border-radius: 46px; font-size: 19px; }
body.nh-job #btn-jump { right: max(132px, calc(env(safe-area-inset-right) + 108px)); bottom: max(210px, calc(env(safe-area-inset-bottom) + 196px)); } body.nh-job:not(.ui-drive) #btn-sit { bottom: max(210px, calc(env(safe-area-inset-bottom) + 206px)); }
body.nh-do #btn-jump, body.nh-job #btn-zoom, body.nh-do #btn-zoom, body.nh-do #btn-grab, body.nh-do #btn-eat, body.nh-do #btn-throw, body.nh-do #btn-sit, body.nh-do:not(.nh-roam) #btn-sprint { display: none !important; }
/* (a phone on its side: the words keep to the left, so whoever's talking to you is clear of them) */
@media (orientation: landscape) and (max-height: 540px) { body.nh-job #btn-jump { right: max(226px, calc(env(safe-area-inset-right) + 202px)); bottom: max(18px, env(safe-area-inset-bottom)); } #nh-gps, #nh-want, #nh-gps.mini + #nh-want + #nh-dzb, #nh-dzb { width: min(440px, calc(50% - 92px - env(safe-area-inset-left))); } }
@media (orientation: landscape) and (max-height: 380px) { #nh-gps:not(.mini):has(~ #nh-dzb:not([hidden])) .l3 { display: none; } }
@keyframes nhpulse { 50% { transform: scale(1.05); } }
@keyframes nhup { from { transform: translateY(0) scale(0.6); opacity: 1; } to { transform: translateY(-120px) scale(1.2); opacity: 0; } }
`;
const ARROW_SVG = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2 L21 20 L12 15.5 L3 20 Z" fill="#fff" stroke="rgba(0,0,0,0.35)" stroke-width="1.2" stroke-linejoin="round"/></svg>';
export const who = (id) => id === 'joan' ? 'Nan' : id === 'teddy' ? 'Teddy' : (FAMILY[id] || {}).name || id;
export const faceURL = (id) => `./assets/faces/${id}.png`;
const faceImg = (id, cls = '') => `<img class="${cls}" src="${faceURL(id)}" alt="" onerror="this.replaceWith(document.createTextNode('${(FAMILY[id] && FAMILY[id].emoji) || '🙂'}'))">`;

class NhUI {
  constructor(M) {
    this.M = M;
    if (!document.getElementById('nh-css')) { const s = document.createElement('style'); s.id = 'nh-css'; s.textContent = CSS; document.head.appendChild(s); }
    const host = document.getElementById('hud') || document.body, root = this.root = document.createElement('div'); root.id = 'nh';
    root.innerHTML = `<div id="nh-bar"><div class="tr"><i class="fi"></i><span class="nm">🍫 HANGRY-O-METER</span><i class="cp"></i><i class="cp r"></i>${[0.35, 0.62, 0.86].map(x => `<i class="tk" style="left:${x * 100}%"></i>`).join('')}<span class="ti">⏱ 0:00</span>
        <div class="fc"><div class="im">${faceImg('joan')}</div><span class="st">PECKISH</span></div></div></div>
      <div id="nh-gps"><div class="mn"><div class="ar"><i>${ARROW_SVG}</i></div><div class="tx"><div class="l1"></div><div class="l2"></div></div></div><div class="l3"></div></div>
      <div id="nh-want"></div><div id="nh-dzb" hidden></div><button id="nh-act" hidden></button>`;
    host.prepend(root);      // (first in the HUD: the pause menu and the results card stay on top of it)
    const q = (s) => root.querySelector(s);
    this.el = { bar: q('#nh-bar'), fill: q('#nh-bar .fi'), face: q('#nh-bar .fc'), stage: q('#nh-bar .st'), time: q('#nh-bar .ti'), gps: q('#nh-gps'), arrow: q('#nh-gps .ar i'), l1: q('#nh-gps .l1'), l2: q('#nh-gps .l2'), l3: q('#nh-gps .l3'),
      want: q('#nh-want'), dzb: q('#nh-dzb'), act: q('#nh-act') };
    this.el.act.addEventListener('click', (e) => { e.stopPropagation(); this.onAct && this.onAct(); });
    for (const k of ['act']) for (const ev of ['pointerdown', 'touchstart', 'mousedown']) this.el[k].addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
    document.body.classList.add('nh-on');
    this.cache = {};
  }
  set(el, key, val, how = 'textContent') { if (this.cache[key] === val) return false; this.cache[key] = val; el[how] = val; return true; }
  meter(v, stage, time, melt) {
    const p = clamp(v, 0, 1), hue = Math.round(125 * (1 - p)), col = `hsl(${hue}, 85%, ${p > 0.8 ? 52 : 50}%)`;
    this.set(this.el.fill.style, 'fw', (p * 100).toFixed(1) + '%', 'width'); this.set(this.el.face.style, 'fl', `calc(${(p * 100).toFixed(1)}% + ${(18 - 36 * p).toFixed(1)}px)`, 'left');
    if (this.cache.col !== col) { this.cache.col = col; this.el.bar.style.setProperty('--c', col); }
    this.set(this.el.stage, 'st', `${STAGES[stage].face} ${STAGES[stage].name}`);
    this.set(this.el.time, 'ti', '⏱ ' + mmss(time));
    const cls = `s${stage}${melt ? ' melt' : ''}`; if (this.cache.cls !== cls) { this.cache.cls = cls; this.el.bar.className = cls; }
  }
  gps(ang, l1, l2, l3, kind, l3cls) {
    if (ang != null) { const d = Math.round(ang * 180 / Math.PI / 3) * 3; this.set(this.el.arrow.style, 'ang', `rotate(${d}deg)`, 'transform'); }
    l1 = mine(l1); let ch = this.set(this.el.l1, 'l1', l1); ch = this.set(this.el.l2, 'l2', l2) || ch; ch = this.set(this.el.l3, 'l3', l3, 'innerHTML') || ch;
    if (this.cache.l3c !== l3cls) { this.cache.l3c = l3cls; this.el.l3.className = 'l3 ' + (l3cls || ''); ch = true; }
    if (this.cache.gk !== kind) { this.cache.gk = kind; this.el.gps.className = kind || ''; ch = true; }
    // (the GPS can grow to two lines: whatever sits under it moves down with it, never over it. Measured only when its words
    // change: reading its height every frame made the browser lay the page out again every frame)
    if (!ch && this.cache.gh !== undefined) return;
    const h = this.el.gps.offsetHeight; if (h !== this.cache.gh) { this.cache.gh = h; this.place(this.el.want); if (!this.el.dzb.hidden) this.place(this.el.dzb); }
  }
  // the pop-up under the GPS: what Nan wants and where it is
  showWant(emoji, title, where, secs = 5, html = false) {
    const w = this.el.want; w.innerHTML = `<div class="em">${emoji}</div><div><b>${esc(title)}</b><span>${html ? where : esc(where)}</span></div>`; this.place(w); void w.offsetWidth; w.classList.add('on');
    clearTimeout(this.wantT); this.wantT = later(() => w.classList.remove('on'), secs * 1000);
  }
  place(el) { const r = this.el.gps.getBoundingClientRect(); el.style.top = Math.round(r.bottom + 8) + 'px'; }
  banner(html) { const b = this.el.dzb; if (!html) { if (!b.hidden) b.hidden = true; this.cache.dzb = null; return; } if (this.cache.dzb !== html) { this.cache.dzb = html; b.innerHTML = mine(html); } if (b.hidden) { clearTimeout(this.wantT); this.el.want.classList.remove('on'); } b.hidden = false; this.place(b); }
  action(text, fn) { const a = this.el.act; if (!text) { if (!a.hidden) a.hidden = true; this.onAct = null; this.cache.act = null; return; } this.onAct = fn; if (this.cache.act !== text) { this.cache.act = text; a.textContent = text; } a.hidden = false; }
  // (what you're at: 'nh-job' there's a button for it, 'nh-do' you're in the middle of it, 'nh-roam' it takes you round the house. The styles above clear the way for it)
  job(cls) { if (this.cache.job === cls) return; const B = document.body.classList; for (const c of ['nh-job', 'nh-do', 'nh-roam']) B.toggle(c, cls.includes(c)); this.cache.job = cls; }
  dispose() { clearTimeout(this.wantT); this.root.remove(); document.body.classList.remove('nh-on', 'nh-modal', 'nh-job', 'nh-do', 'nh-roam'); }
}

// ---------------------------------------------------------------- in the world: a gold arrow over what she wants, a ring round Nan
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
let GLOW = null;
const glowTex = () => GLOW || (GLOW = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(0.25, 'rgba(255,214,90,0.85)'); gr.addColorStop(0.6, 'rgba(255,170,40,0.25)'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }));
let PUFF = null;
const puffTex = () => PUFF || (PUFF = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.6, 'rgba(240,244,255,0.5)'); gr.addColorStop(1, 'rgba(240,244,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }));
function labelSprite(text, { bg = 'rgba(40,10,6,0.85)', fg = '#ffd27a', border = '#ffd27a', h = 0.16, depthTest = true } = {}) {
  const tex = canvasTex(512, 128, (g, w, hh) => { g.font = '900 56px Arial Black, Arial, sans-serif'; const tw = Math.min(w - 16, g.measureText(text).width + 56);
    g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 7; g.beginPath(); g.roundRect((w - tw) / 2, 10, tw, hh - 20, 50); g.fill(); g.stroke();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, hh / 2 + 3, w - 40); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest, fog: false })); s.scale.set(h * 4, h, 1); s.renderOrder = 12; return s;
}
// what the arrow's made of: a gilt point with a rolled rim, a candy-cane shaft and a bauble on top, all one turned piece. It's lit by a little painted ball of
// light (a matcap), so it shines the same whichever way it's spun. (Drawn over whatever's in front of it, bottom to top, so its own far side never shows)
function arrowGeo() {
  const N = 30, G = [0xffd24a, 0xc98a1e, 0xffe9a0].map(c => new THREE.Color(c)), RED = new THREE.Color(0xd8152c), WHT = new THREE.Color(0xfffaf2), P = [], C = [], I = [], prof = [];
  const add = (y, r, c) => prof.push([y, r, c]); add(-0.002, 0.0005, 2); add(0.004, 0.007, 2); add(0.05, 0.043, 0); add(0.056, 0.05, 1); add(0.062, 0.051, 1); add(0.1, 0.081, 0); add(0.15, 0.114, 0); add(0.172, 0.13, 0); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; add(0.186 + Math.sin(a) * 0.014, 0.124 + Math.cos(a) * 0.012, i < 5 ? 0 : 2); } add(0.2005, 0.112, 1); add(0.203, 0.07, 0); add(0.21, 0.064, 2); add(0.216, 0.056, 1); add(0.218, 0.0465, 1);
  for (let i = 0; i <= 22; i++) add(0.2181 + i / 22 * 0.13, 0.046, 'cane'); add(0.35, 0.052, 1); add(0.357, 0.055, 2); add(0.364, 0.052, 0); add(0.367, 0.024, 1); add(0.374, 0.02, 1); for (let i = 0; i <= 9; i++) { const a = -1.05 + i / 9 * (Math.PI / 2 + 1.05); add(0.397 + Math.sin(a) * 0.027, Math.max(0.0004, Math.cos(a) * 0.027), 'ball'); }
  for (const [y, r, c] of prof) for (let j = 0; j <= N; j++) { const a = j / N * Math.PI * 2; P.push(Math.cos(a) * r, y, Math.sin(a) * r); const t = ((j / N * 2 + (y - 0.2181) / 0.13 * 1.5) % 1 + 1) % 1, k = c === 'cane' ? (t < 0.5 ? RED : WHT) : c === 'ball' ? RED : G[c]; C.push(k.r, k.g, k.b); }
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const shineTex = () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#5c5048'; g.fillRect(0, 0, w, w); const a = g.createRadialGradient(w * 0.4, w * 0.3, 4, w / 2, w / 2, w * 0.52); a.addColorStop(0, '#ffffff'); a.addColorStop(0.35, '#f2ece4'); a.addColorStop(0.75, '#a79a8c'); a.addColorStop(1, '#5c5048'); g.fillStyle = a; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill();
  const r = g.createRadialGradient(w / 2, w / 2, w * 0.38, w / 2, w / 2, w * 0.5); r.addColorStop(0, 'rgba(255,240,210,0)'); r.addColorStop(0.8, 'rgba(255,236,200,0.5)'); r.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = r; g.fillRect(0, w * 0.5, w, w * 0.5); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(w * 0.37, w * 0.25, w * 0.11, w * 0.06, -0.5, 0, 7); g.fill(); g.filter = 'none'; });
// the ring on the floor round Nan: a gilt band with a wreath of holly laid on it and little arrows pointing in to her
const wreathTex = () => canvasTex(1024, 1024, (g, w) => { const c = w / 2, u = w / 1.08; g.translate(c, c); g.lineCap = g.lineJoin = 'round'; const circ = (r, lw, s) => { g.beginPath(); g.arc(0, 0, r * u, 0, 7); g.lineWidth = lw * u; g.strokeStyle = s; g.stroke(); };
  circ(0.46, 0.08, 'rgba(110,62,6,0.9)'); circ(0.46, 0.07, '#f0b42c'); circ(0.487, 0.007, '#fff2bd'); circ(0.433, 0.007, '#fff2bd'); circ(0.478, 0.004, '#9a6410'); circ(0.442, 0.004, '#9a6410'); for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; g.fillStyle = i % 2 ? '#ffdf80' : '#d79420'; g.beginPath(); g.arc(Math.cos(a) * 0.46 * u, Math.sin(a) * 0.46 * u, 0.0065 * u, 0, 7); g.fill(); }
  const leaf = (L) => { g.beginPath(); g.moveTo(0, 0); for (const [x, y] of [[0.2, -0.24], [0.36, -0.13], [0.55, -0.27], [0.68, -0.12], [1, 0], [0.68, 0.12], [0.55, 0.27], [0.36, 0.13], [0.2, 0.24]]) g.lineTo(x * L, y * L); g.closePath(); g.fillStyle = '#1f7a3a'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = '#0c3d1b'; g.stroke(); g.beginPath(); g.moveTo(0.05 * L, 0); g.lineTo(0.92 * L, 0); g.strokeStyle = '#84c98f'; g.lineWidth = 2; g.stroke(); };
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * Math.PI * 2); g.translate(0.46 * u, 0); for (const q of [1.05, 2.1, -1.05, -2.1]) { g.save(); g.rotate(q); leaf(0.068 * u); g.restore(); } for (const [x, y] of [[-0.011, 0], [0.008, -0.01], [0.008, 0.01]]) { g.fillStyle = '#d3122b'; g.beginPath(); g.arc(x * u, y * u, 0.011 * u, 0, 7); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#6d0714'; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc((x - 0.003) * u, (y - 0.004) * u, 0.003 * u, 0, 7); g.fill(); } g.restore(); }
  for (let i = 0; i < 12; i++) { g.save(); g.rotate((i + 0.5) / 12 * Math.PI * 2); g.translate(0.4 * u, 0); g.beginPath(); g.moveTo(0.012 * u, -0.022 * u); g.lineTo(-0.012 * u, 0); g.lineTo(0.012 * u, 0.022 * u); g.lineWidth = 0.013 * u; g.strokeStyle = '#7a4a08'; g.stroke(); g.lineWidth = 0.008 * u; g.strokeStyle = '#ffe08a'; g.stroke(); g.restore(); } });
class Markers {
  constructor(g) {
    this.g = g; this.t = 0; const root = this.root = new THREE.Group(); root.name = 'nan markers'; g.scene.add(root);
    const arrow = this.arrow = new THREE.Group();
    const hd = new THREE.Mesh(arrowGeo(), new THREE.MeshMatcapMaterial({ matcap: shineTex(), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); halo.scale.setScalar(0.42); halo.position.y = 0.04; halo.material.opacity = 0.7;
    for (const m of [halo, hd]) { m.renderOrder = m === hd ? 30.5 : 30; arrow.add(m); }
    this.tag = labelSprite('NAN WANTS THIS', { h: 0.1, depthTest: false }); this.tag.position.y = 0.52; this.tag.renderOrder = 31; arrow.add(this.tag);
    root.add(arrow); arrow.visible = false;
    const ring = this.ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.54, 48), new THREE.MeshBasicMaterial({ map: wreathTex(), transparent: true, depthWrite: false, fog: false })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 12;
    this.nanTag = labelSprite('GIVE IT TO NAN!', { h: 0.12, depthTest: false }); this.nanTag.renderOrder = 31;
    this.nan = new THREE.Group(); this.nan.add(ring, this.nanTag); this.nan.visible = false; root.add(this.nan);
    // what she wants, in a thought bubble over her head
    this.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false })); this.bubble.scale.set(0.34, 0.3, 1); this.bubble.renderOrder = 14; this.bubble.visible = false; root.add(this.bubble); this.bubbleFor = null;
    // steam out of her ears when she's really cross
    this.steam = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0, fog: false })); s.renderOrder = 13; s.visible = false; s.userData.t = i / 8; root.add(s); this.steam.push(s); }
  }
  setBubble(type) {
    if (this.bubbleFor === type) return; this.bubbleFor = type; const m = this.bubble.material; if (m.map) m.map.dispose();
    m.map = canvasTex(256, 224, (g) => { const cloud = (q) => { g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + 0.2, r = 27 + (i % 3) * 5; g.moveTo(140 + Math.cos(a) * 77 + r + q, 92 + Math.sin(a) * 54); g.arc(140 + Math.cos(a) * 77, 92 + Math.sin(a) * 54, r + q, 0, 7); } g.moveTo(224, 92); g.ellipse(140, 92, 84, 62, 0, 0, 7); }, puff = g.createRadialGradient(118, 62, 10, 140, 92, 122); puff.addColorStop(0, '#ffffff'); puff.addColorStop(0.62, '#fdfaf5'); puff.addColorStop(1, '#dcd3cb');
      for (const [x, y, r] of [[70, 200, 9], [90, 180, 14]]) { g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.fillStyle = '#5a2a14'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = puff; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); g.fill(); }
      cloud(4.5); g.fillStyle = '#5a2a14'; g.fill(); cloud(0); g.fillStyle = puff; g.fill(); g.shadowColor = 'rgba(60,30,10,0.4)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = '#000'; g.font = '96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(EMOJI[type] || '🍫', 140, 96); });
    m.needsUpdate = true;
  }
  update(dt, { tgt, holdingEdible, holdingWanted, nan, want, v, showBubble }) {
    const p = this.g.player; this.t += dt;
    this.arrow.visible = !!tgt && !(this.g.renderer.xr.isPresenting && this.g.vr);      // (the headset has a sign instead: vrhouse.js)
    if (tgt) { const bob = Math.sin(this.t * 4) * 0.04; this.arrow.position.set(tgt.x, tgt.y + 0.15 + bob, tgt.z); this.arrow.rotation.y += dt * 2;
      const d = _v.set(tgt.x, tgt.y, tgt.z).distanceTo(p.head); this.arrow.scale.setScalar(clamp(0.7 + d * 0.12, 0.8, 2)); this.tag.visible = d < 6; }
    this.nan.visible = !!(holdingEdible && nan);
    if (nan) { const hp = nan.headPos(_w);
      if (this.nan.visible) { const rt = nan.rag.root, fy = floorY(this.g.room, rt.x, rt.z); this.nan.position.set(rt.x, 0, rt.z); this.ring.position.y = fy + 0.02; this.ring.scale.setScalar(1 + 0.08 * Math.sin(this.t * 5));
        this.ring.material.color.set(holdingWanted ? 0xffffff : 0xa9b8cc); this.nanTag.position.y = hp.y + 0.62; this.nanTag.visible = hp.distanceTo(p.head) > 1.0 && !this.g.renderer.xr.isPresenting; }
      this.bubble.visible = !!(showBubble && want) && !this.g.renderer.xr.isPresenting; if (this.bubble.visible) { this.setBubble(want); this.bubble.position.set(hp.x + 0.18, hp.y + 0.42 + Math.sin(this.t * 2) * 0.02, hp.z); }
      const cross = v >= 0.62, k = v >= 0.86 ? 1.8 : 1;
      for (let i = 0; i < this.steam.length; i++) { const s = this.steam[i], u = s.userData; u.t = (u.t + dt * 0.9 * k) % 1; s.visible = cross;
        if (!cross) continue; const side = i % 2 ? 1 : -1, yaw = nan.rag.yaw, cx = Math.cos(yaw), sx = Math.sin(yaw);
        s.position.set(hp.x + cx * side * (0.1 + u.t * 0.12), hp.y + 0.04 + u.t * 0.35, hp.z - sx * side * (0.1 + u.t * 0.12)); s.scale.setScalar(0.05 + u.t * 0.14); s.material.opacity = 0.75 * Math.sin(u.t * Math.PI); }
    } else { this.bubble.visible = false; for (const s of this.steam) s.visible = false; }
  }
  // over the cupboard / drawer / fridge door to open, on a screen (the door itself shines: nanglow.js. In the headset the sign says so)
  door(e) {
    if (!this.dTag) { this.dTag = labelSprite('OPEN ME!', { h: 0.08, depthTest: false }); this.dTag.renderOrder = 34; this.root.add(this.dTag); }
    this.dTag.visible = !!e && !e.d.isOpen && !this.g.renderer.xr.isPresenting; if (this.dTag.visible) this.dTag.position.set(e.c.x + e.out.x * 0.1, e.box.max.y + 0.12, e.c.z + e.out.z * 0.1);
  }
  // (the lot goes with it: a new set's made every time the game starts again. The glow and the puff are shared, and so is a sprite's own shape)
  dispose() { this.g.scene.remove(this.root); this.root.traverse(o => { if (o.isMesh || o.isLineSegments) o.geometry.dispose(); const m = o.material; if (m) { if (m.map && m.map !== GLOW && m.map !== PUFF) m.map.dispose(); m.dispose(); } }); }
}

// ---------------------------------------------------------------- the GPS: the way there, turn by turn, only ever where you can walk (ways.js)
const OFF = 0.7;      // (this far off the way, or a wall between you and it, and there's a new way from where you are)
class Gps {
  constructor(g, ways) { this.g = g; this.ways = ways; this.goal = null; this.want = 0; this.route = null; this.s = 0; this.out = { ang: null, l1: '', dist: 0, door: null }; this.on = { s: 0, d: 0 }; this.p = { x: 0, z: 0 }; }
  // way: which way the cupboard or fridge it's in faces (you stand in front of it)
  update(dt, goal, near = 1.4, way = null) {
    const g = this.g, room = g.room, p = g.player.head, o = this.out, Y = this.ways, vr = g.renderer.xr.isPresenting;
    if (!goal) { o.ang = null; o.l1 = ''; o.dist = 0; o.door = o.shut = null; this.route = this.goal = null; return o; }
    if (!Y.map) { const D = window.XM && window.XM.details; if (D && D.ready) Y.see(D.D); }
    // somewhere new to go (or whoever it is has moved: looked at again twice a second)
    this.want -= dt; const far = this.goal ? Math.hypot(goal.x - this.goal.x, goal.z - this.goal.z) : 1e9;
    if (far > 1.5 || (far > 0.35 && this.want <= 0)) { this.want = 0.5; if (far > 1.5) this.route = null; this.goal = { x: goal.x, z: goal.z }; this.asked = Y.gen || 0; Y.to(goal, way); }
    const known = Y.work(vr ? 1.8 : 3, p.x, p.z) && Y.gen !== this.asked; let R = this.route;
    // still on it? (the way stays as it is while you walk along it: only what's behind you goes)
    let on = false; if (R) { const a = Y.along(R, p.x, p.z, this.on); on = a.d < OFF; if (on && a.d > 0.25) { const q = Y.at(R, a.s, this.p); on = !Y.walled(p.x, p.z, q.x, q.z); } if (on) this.s = a.s; }
    if (known && (!on || R.gen !== Y.gen)) { const N = Y.way(p.x, p.z); if (N) { this.changes = null; this.route = R = N; this.s = 0; on = true; } }
    // (while it's being worked out: as it was, or a moment with nothing to say)
    const end = R ? Math.hypot(goal.x - R.end.x, goal.z - R.end.z) : 0, total = o.dist = R ? Math.max(0, R.len - this.s) + Math.min(end, 1.6) : Math.hypot(goal.x - p.x, goal.z - p.z);
    // which way: a step and a half along it, in your view (0 = straight ahead, + = right). Stood at the end of it: the thing itself
    if (R && R.len - this.s > 0.5) { const q = Y.at(R, this.s + 1.3, this.p); _v.set(q.x - p.x, 0, q.z - p.z); } else _v.set(goal.x - p.x, 0, goal.z - p.z);
    g.camera.getWorldQuaternion(_q); const fw = _u.set(0, 0, -1).applyQuaternion(_q), camYaw = Math.atan2(fw.x, -fw.z), wpYaw = Math.atan2(_v.x, -_v.z);
    if (R || o.ang == null) o.ang = wrapA(wpYaw - camYaw);
    if (total < near && (!R || R.len - this.s < 1.2)) { o.l1 = 'You\'re there!'; o.door = o.shut = null; return o; }
    // the first change of room along the way: "Through the hall · 4 m", "Out the back door · 6 m" (looked up once for each way)
    const z0 = zoneAt(room, p.x, p.z), in0 = indoorsAt(room, p.x, p.z), zg = zoneAt(room, goal.x, goal.z); let found = null;
    if (R) { if (!this.changes) { const L = this.changes = []; let zz = null, ii = null; for (let s = 0; s <= R.len; s += 0.15) { const q = Y.at(R, s, this.p), a = zoneAt(room, q.x, q.z), b = indoorsAt(room, q.x, q.z); if (a !== zz || b !== ii) L.push({ s, zone: a, in: b, x: q.x, z: q.z }); zz = a; ii = b; } }
      for (const c of this.changes) if (c.s > this.s && (c.zone !== z0 || c.in !== in0)) { found = c; found.d = c.s - this.s; break; } }
    // a shut door on the way: that's what to do next (walk right up to it and it opens, like the room doors do)
    if (!R) this.shut = null; else if ((this.look = (this.look || 0) - dt) <= 0) { this.look = 0.2; this.shut = Y.shutOn(R, Math.max(0, this.s - 0.1), 4); const h = this.shut; if (h && h.s - this.s < 0.7 && h.d.open && h.d.lowY !== false && !h.d.drag) h.d.open(); }
    const m = (d) => `${Math.max(1, Math.round(d))} m`; o.shut = this.shut; if (this.shut) { o.door = this.shut; o.l1 = `Open the door · ${m(this.shut.s - this.s)}`; return o; }
    o.door = found && found.d < total - 0.9 ? found : null;      // (the door on the way there, for the headset's sign)
    if (found) {
      let t;
      if (in0 && !found.in) t = /front|drive|road/.test(found.zone || '') ? 'Out the front door' : 'Out the back door';
      else if (!in0 && found.in) t = /front|drive|road/.test(z0 || '') ? 'In through the front door' : 'In through the back door';
      else t = (found.zone === zg ? 'Into ' : 'Through ') + zoneName(found.zone);
      o.l1 = `${t} · ${m(found.d)}`;
    } else {
      const a = o.ang; let turn = total; if (R) { const h = (s) => { const q = Y.at(R, s, this.p), x = q.x, z = q.z, r = Y.at(R, s + 0.3, this.p); return Math.atan2(r.x - x, r.z - z); }, h0 = h(this.s + 0.2); for (let s = this.s + 0.6; s < R.len - 0.3; s += 0.3) if (Math.abs(wrapA(h(s) - h0)) > 0.6) { turn = s - this.s; break; } }
      o.l1 = (Math.abs(a) < 0.45 ? 'Straight on' : Math.abs(a) > 2.5 ? 'Turn round' : a > 0 ? 'Turn right' : 'Turn left') + ` · ${m(turn)}`;
    }
    return o;
  }
}

// ---------------------------------------------------------------- NAN: where she is and what she's doing
class NanMood {
  constructor(M) {
    this.M = M; this.g = M.g; this.nextT = 1.2; this.lineT = rnd(8, 11); this.last = []; const r = this.g.room;
    // where she sits all game: a seat picked at random each game, indoors, somewhere sensible (the lounge, the kitchen,
    // the dining room, the garden room), free and somewhere you can get to. She stays put the whole game
    const all = (this.g.seats && this.g.seats.list) || r.seats || [], ok = all.filter(q => q && isFinite(q.x) && !q.gone && FOOD_ZONES.test(roomAt(r, q.x, q.z) || '') && (!r.indoors || r.indoors(q.x, q.z)) && reachableNear(r, q.x + Math.sin(q.yaw || 0) * 0.6, q.z + Math.cos(q.yaw || 0) * 0.6, 0.6));
    this.seat = ok.length ? pick(ok) : (r.quiz && r.quiz.host) || null; this.seatChoices = ok.length; this.up = false;      // (up: she's come to ask you something (favours.js), so she's not in it)
  }
  back() { const j = this.j; if (!this.up) return; this.up = false; if (!j || !this.seat || j.down) return; this.M.puff(j.headPos(new THREE.Vector3())); this.sitDown(j); this.M.puff(j.headPos(new THREE.Vector3())); }
  get j() { return this.g.who('joan'); }
  // into her seat, and kept there (nobody moves her: not the family, not a distraction)
  sitDown(j) {
    const s = this.seat, g = this.g; if (!s || !j) return;
    if (g.life) { g.life.release(j); for (const o of g.life.seats || []) if (Math.hypot(o.x - s.x, o.z - s.z) < 0.3) o.who = j; }
    for (const c of g.cast) if (c !== j && Math.hypot(c.rag.root.x - s.x, c.rag.root.z - s.z) < 0.45) { if (g.life) g.life.release(c); c.seated = false; c.rag.placeAt(s.x + Math.sin(s.yaw) * 0.9, s.z + Math.cos(s.yaw) * 0.9, c.rag.yaw); }
    if (j.rag.mode !== 'anim') j.rag.setMode('anim', 0); j.state = 'idle'; j.glide = null; j.path = null; j.rag.placeAt(s.x, s.z, s.yaw || 0); j.seated = true; j.faceYaw = s.yaw || 0;
    g.seats && g.seats.claim(s, 'joan');
  }
  update(dt, v) {
    const j = this.j, H = this.M.H; if (!j) return;
    j.habitT = 99; j.waveCool = 1e9; j.active = false;      // (in this game her moves are all ours)
    if (this.up) { /* wherever she's stood */ } else if (this.seat && (!j.seated || j.glide || Math.hypot(j.rag.root.x - this.seat.x, j.rag.root.z - this.seat.z) > 0.08)) this.sitDown(j);
    else if (this.seat) j.faceYaw = this.seat.yaw || 0;
    const dz = this.M.dz; if (dz && dz.id === 'joan' && !dz.ended) return;
    if (j.down || j.rag.mode !== 'anim') return;
    // her lines: crosser and crosser
    const st = stageOf(v);
    if (!this.M.mum && (this.lineT -= dt) <= 0 && j.speakT <= 0) { this.lineT = [14, 11, 9, 7][st] + rnd(0, 4); const w = this.M.want; j.say(pick(NAN_LINES[st]).replace('{wa}', w ? aName(w) : 'a chocolate').replace('{w}', w ? nm(w) : 'chocolate'), 3); }
    if (!H || j.habit) return;
    if ((this.nextT -= dt) > 0) return;
    // her moves, all from her seat
    const pool = STAGES[st].moves.filter(k => HABITS[k] && HABITS[k].sit && !this.last.includes(k)), all = STAGES[st].moves.filter(k => HABITS[k] && HABITS[k].sit);
    const k = pick(pool.length ? pool : all); if (k && H.start(j, k)) this.played(k); this.nextT = [2.2, 1.4, 0.7, 0.35][st] + rnd(0, 1);
  }
  played(k) { this.last.push(k); if (this.last.length > 3) this.last.shift(); this.M.movesSeen.add(k); this.M.lastMove = k; }
  react(k, o) { const j = this.j, H = this.M.H; if (!j || !H || j.down) return; if (H.start(j, k, o)) this.played(k); this.nextT = 0.6; }
}

// ---------------------------------------------------------------- THE GAME
export class Hangry {
  constructor(game) {
    this.g = game; this.tapReach = 1.5; this.noEat = true; this.clock = 0; this.fed = 0; this.wrong = 0; this.dzCount = 0; this.dzDone = 0; this.melt = 0;
    this.age = 0; this.dzAsk = null; this.told = false; this.hunger = { v: T.start, fed: 0 };      // (developer mode sets hunger.v)
    this.glow = game.__nanGlow || (game.__nanGlow = new NanGlow(game.scene)); this.wants = []; this.wantsT = 0; this.kit = new FavourKit(game);      // (what they're drawn with: got ready with the house)
    this.want = null; this.wantN = 0; this.supplyT = 0; this.dz = null; this.dzNext = T.dzFirst; this.dzWait = this.dzLook = 0; this.dzId = null; this.going = new THREE.Vector2(); this.was = this.gift = null; this.movesSeen = new Set(); this.dzLog = [];
    game.hud.objective('');
    this.ways = new Ways(game.room);      // (the map the way there's worked out on: made a little at a time while the house is got ready)
    (async () => { const Y = this.ways, map = () => { const D = window.XM && window.XM.game === game && window.XM.details; if (D && D.ready) Y.see(D.D); }; for (let n = 0; n < 4000 && !this.started && !this.ended && !(Y.made && Y.map && !Y.jobs.length); n++) { map(); if (Y.jobs.length) Y.work(3, 1e9, 1e9); await step(); await new Promise(r => setTimeout(r, Y.jobs.length ? 0 : 40)); } })().catch(() => {});
  }
  get t() { return this.clock; } set t(x) { this.clock = Math.max(0, x); }      // (developer mode's clock buttons)
  get H() { return this.g.life && this.g.life.habits; }
  get joan() { return this.g.who('joan'); }
  start() {
    if (this.started) return; this.started = true; const g = this.g;
    this.ui = new NhUI(this); this.mk = new Markers(g); this.gps = new Gps(g, this.ways); this.nan = new NanMood(this);
    const j = this.joan;
    if (j) { j.active = false; this.nan.sitDown(j);
      // you can't grab, slap, knock over or fling Nan in this game
      this.nanWas = { slap: j.slap, hitBy: j.hitBy }; j.slap = () => null; j.hitBy = () => null;
      this.castWas = g.player.cast; this.castNow(); }
    this.gateWas = Character.sayGate; Character.sayGate = (c) => this.sayGate(c) && (!this.gateWas || this.gateWas(c));
    this.pickWant(true); if (g.test) return;      // (the test room: there's nothing you've got to do)
    g.hud.tip('nan-how', { title: "Nan's hangry!", line: 'Follow the lights to what she wants', small: 'Then hold it to her mouth', flat: "🍫 Nan's HANGRY! Bring her what she wants (the GPS shows the way) and fill her right up to win." }, 6);
  }
  // who you can pick up: not Nan, nor whoever you're lending a hand
  castNow() { const j = this.joan; if (this.castWas) this.g.player.cast = this.g.cast.filter(c => c !== j && !(this.dz && this.dz.busy(c))); }
  dispose() {
    const g = this.g; this.ended = true;
    if (this.dz) { const d = this.dz; this.dz = null; d.cleanup(); } this.kit.dispose();
    const j = this.joan; if (j && this.nanWas) { j.slap = this.nanWas.slap; j.hitBy = this.nanWas.hitBy; this.nanWas = null; }
    if (this.castWas) { g.player.cast = this.castWas; this.castWas = null; }
    if (this.gateWas !== undefined) { Character.sayGate = this.gateWas || null; this.gateWas = undefined; }
    this.ui && this.ui.dispose(); this.mk && this.mk.dispose(); this.glow.rest(); g.offered = g.offeredBy = null;
    if (j) { j.habitT = rnd(4, 9); j.waveCool = 0; }
  }
  // what she's after next, and it's put out FRESH for her, somewhere completely different from the last two: another
  // room, or more than 4 m away (drinks in a drinks fridge, everything else on a proper food spot, with room round it)
  pickWant(first = false) {
    const g = this.g, room = g.room, old = this.want, fixedIds = new Set((room.fixedSpawns || []).filter(f => sensibleSpot(room, f.pos)).map(f => f.id)), spots = (room.spawns || []).length > 0;
    const cand = Object.entries(WANTS).filter(([t]) => FOODS[t] && t !== old && (fixedIds.has(t) || (spots && (!FOODS[t].drink || /prosecco|baileys|sherry/.test(t)))));
    let tot = 0; for (const [, w] of cand) tot += w; let x = Math.random() * tot, w = cand.length ? cand[0][0] : 'qstreet'; for (const [t, ww] of cand) { if ((x -= ww) <= 0) { w = t; break; } }
    this.want = w; this.wantN++; this.putOut(w);
    const it = this.wantItem, pl = it ? this.itemPlace(it) : null, where = pl ? `${pl.room} · ${pl.text}` : null;
    this.wantWhere = where; this.told = false; if (this.mum) return;
    const say = () => { if (this.ended) return; const j = this.joan; if (j) j.say(pick([`Ooh, I could just go ${aName(w)} now, darling.`, `Is there ${aName(w)} going, sweetheart?`, `You know what I fancy? ${aName(w)[0].toUpperCase() + aName(w).slice(1)}.`]), 4);
      const q = this.wantItem ? this.itemPlace(this.wantItem) : pl;
      this.ui.showWant(EMOJI[w] || '🍫', `Nan wants ${aName(w)}!`, q ? `<b>${esc(q.room)}</b> · ${esc(q.text)}` : 'Have a look round the house', 5.5, true); this.g.sfx('notify', null, 0.6); };
    if (first) say(); else later(say, 1800);
  }
  // put one out: a spot that's far enough from the last two (another room, or 4 m+), clear of everything
  putOut(w) {
    const g = this.g, room = g.room, items = g.items, last = this.lastSpots || (this.lastSpots = []), r = (FOODS[w].radius || 0.04) * (FOODS[w].drink ? 1 : 1.6);
    const fixed = (room.fixedSpawns || []).filter(f => f.id === w && sensibleSpot(room, f.pos)).map(f => f.pos);
    const tables = FOODS[w].drink && !/prosecco|baileys|sherry/.test(w) ? [] : (room.spawns || []).filter(q => q.room ? fitsSpot(w, q) : sensibleSpot(room, q));
    const pool = (fixed.length ? fixed : []).concat(tables), far = (q) => last.every(l => Math.hypot(l.x - q.x, l.z - q.z) > 0.5) && (!last.length || roomAt(room, q.x, q.z) !== last[last.length - 1].room || Math.hypot(q.x - last[last.length - 1].x, q.z - last[last.length - 1].z) > 4);
    const clear = (q) => { if (q.room) return !crowded(g, w, q, null, false); g.__fixedOK = fixed.includes(q); const b = spotBlocked(g, q, r, null, false); g.__fixedOK = false; return !b; };      // (no prop or detail in the way: food there just makes way)
    let opts = pool.filter(q => far(q) && clear(q)); if (!opts.length) opts = pool.filter(far); if (!opts.length) opts = pool.filter(q => last.every(l => Math.hypot(l.x - q.x, l.z - q.z) > 0.5)); if (!opts.length) opts = pool;
    if (!opts.length) { this.wantItem = null; return null; }
    // a drink in its fridge if it lives in one (most of the time), else a table / worktop
    const fr = opts.filter(q => fixed.includes(q)), at = (fr.length && (Math.random() < 0.75 || opts.length === fr.length) ? pick(fr) : pick(opts.filter(q => !fixed.includes(q)).length ? opts.filter(q => !fixed.includes(q)) : opts)), z = foodSize(w);
    // clear the spot: whatever's sat right on it (the Christmas spread) makes way
    for (const o of items.items.slice()) if (!o.dead && !o.heldBy && !o.def.hidden && (at.room ? Math.hypot(o.pos.x - at.x, o.pos.z - at.z) < z.wide + foodSize(o.type).wide + 0.03 && Math.abs(o.pos.y - at.y) < 0.4 : o.pos.distanceTo(at) < 0.05)) { items.remove(o); items.queueRespawn(o.type, 8); }
    keepSpawn = true; let it; try { it = items.spawn(w, at); } finally { keepSpawn = false; } this.wantItem = it;
    for (const o of items.items.slice()) if (o !== it && !o.dead && !o.heldBy && !o.def.hidden && touching(it, o)) { items.remove(o); items.queueRespawn(o.type, 8); }      // (hers has the spot: anything crowding it moves along)
    last.push({ x: it.pos.x, z: it.pos.z, room: roomAt(room, it.pos.x, it.pos.z) }); if (last.length > 2) last.shift();
    return it;
  }
  // the one put out for her (or, if that's gone, the nearest of the same thing lying about)
  nearestWanted() {
    if (this.mum) return null; const it0 = this.wantItem; if (it0 && !it0.dead && !it0.heldBy && it0.type === this.want) return it0;
    const p = this.g.player.head; let best = null, bd = Infinity; for (const it of this.g.items.items) { if (it.dead || it.heldBy || it.nhIn || it.type !== this.want || !itemReachable(this.g.room, it) || !sensibleSpot(this.g.room, it.pos)) continue; const d = it.pos.distanceToSquared(p); if (d < bd) { bd = d; best = it; } } return best;
  }
  // there's always one: if hers has gone (eaten by Teddy, knocked somewhere silly) and nobody's holding one, another's put out
  supply() {
    const g = this.g, w = this.want; if (!w) return;
    for (const it of g.items.items) if (!it.dead && it.type === w && (it.heldBy || it.nhIn || (itemReachable(g.room, it) && sensibleSpot(g.room, it.pos)))) return;
    this.putOut(w);
  }
  // where something is, in words: "in the drinks fridge in the shed", "on the kitchen worktop", "in Nan's chocolate tin"
  // where something is: { room: 'KITCHEN', text: 'in the top drawer right of the oven (open it)', door } (door: the one to open)
  place(p) {
    const r = this.g.room, fl = floorY(r, p.x, p.z), hy = p.y - fl, zone = roomAt(r, p.x, p.z), rn = zone ? zoneName(zone).replace(/^the /, '') : 'house';
    const out = (text, door = null) => ({ room: rn.toUpperCase(), text, door });
    const cb = (this.cont || (this.cont = new Containers(r))).at(p);
    if (cb) { const t = this.cont.describe(cb); return out(cb.kind === 'fridge' && zone === 'kitchen' && /^fridge$/i.test(cb.name) ? 'in the fridge (open it)' : `${t} (open it)`, cb); }
    if (r.stash && Math.hypot(r.stash.x - p.x, r.stash.z - p.z) < 0.35) return out("in Nan's chocolate tin, right by her");
    const tb = r.dinner && r.dinner.table; if (tb && Math.abs(p.x - tb.x) < (tb.w || 1) / 2 + 0.2 && Math.abs(p.z - tb.z) < (tb.d || 1) / 2 + 0.2 && hy > 0.4) return out('on the dining table');
    const k = r.kitchen || {}; if (zone === 'kitchen') for (const [o, t] of [[k.island, 'on the island'], [k.counter, 'on the worktop']]) if (o && Math.hypot(o.x - p.x, o.z - p.z) < 1.3 && hy > 0.6) return out(t);
    if (r.tree && Math.hypot(r.tree.x - p.x, r.tree.z - p.z) < 1.2) return out('under the Christmas tree');
    if (zone === 'deck') return out(hy < 0.15 ? 'on the decking' : 'on the table out there');
    if (hy < 0.15) return out(zone === 'lawn' ? 'on the grass' : 'on the floor');
    return out(hy > 0.5 && zone === 'kitchen' ? 'on the worktop' : hy > 0.55 ? 'on the side' : 'on the coffee table');
  }
  where(p) { const q = this.place(p); return `${q.room[0]}${q.room.slice(1).toLowerCase()}: ${q.text}`; }
  // an item's place, worked out once (until it moves)
  itemPlace(it) { if (it.nhIn) return it.nhIn; const c = it.nhPlace; if (c && c.x === it.pos.x && c.y === it.pos.y && c.z === it.pos.z) return c.q; const q = this.place(it.pos); it.nhPlace = { x: it.pos.x, y: it.pos.y, z: it.pos.z, q }; return q; }
  // ------------------------------------------------ feeding her
  edible(it) { return !!(it && !it.dead && FOODS[it.type] && !it.def.prop); }      // (anything you could eat: the wrong thing is still food, it's just wrong)
  holdingWanted() { const p = this.g.player, f = p.flatHolder, ok = (q) => q && !q.dead && q.type === this.want; if (f && ok(f.held)) return f.held; for (const h of p.hands) if (ok(h.held)) return h.held; return null; }
  holding() { const p = this.g.player, f = p.flatHolder; if (f && f.held) return f.held; for (const h of p.hands) if (h.held) return h.held; return null; }
  letGo(it) { const p = this.g.player; if (p.flatHolder && p.flatHolder.held === it) { p.flatDrop ? p.flatDrop() : (p.flatHolder.held = null); } for (const h of p.hands) if (h.held === it) { if (p.release) p.release(h, true); else h.held = null; } }
  feed(it, how = 'give') {
    const g = this.g, j = this.joan, h = this.hunger; if (!j || !this.edible(it) || this.ended || g.G.over) return false;
    if (it.nhNo && it.nhNo > this.age) return true;
    const head = j.headPos(new THREE.Vector3()), wanted = it.type === this.want;
    if (wanted) {
      this.letGo(it); for (const hh of g.player.hands) if (hh.held === it) hh.held = null; if (g.player.flatHolder && g.player.flatHolder.held === it) g.player.flatHolder.held = null;
      h.v = Math.max(0, h.v - (it === this.gift ? T.dropGift : T.dropWanted)); this.gift = null; this.fed++; h.fed = this.fed; this.melt = 0;
      g.items.remove(it); g.items.queueRespawn(it.type, 6);
      g.sfx('chomp', head, 1); g.sfx('ding', head, 0.8); g.crumbs.burst(head, ['#6a3a1a', '#d4a21a', '#ffffff'], 26, 1.4);
      g.words.show(how === 'throw' ? 'CAUGHT IT!' : 'JUST WHAT SHE WANTED!', head.clone().add({ x: 0, y: 0.35, z: 0 }), '#ffd400', 0.18, 1.4);
      if (how === 'throw') this.nan.react('nh_catch'); else this.nan.react('nibble', { food: it.type });      // (given it: she has it from your hand, a bite or a sip, and chews)
      j.say(h.v <= 0.001 ? "Ooh, I'm FULL! You lot are wonderful." : pick(['Ooh, lovely! You ARE good to me.', 'Just what I fancied, darling.', 'Oh, you angel.', how === 'throw' ? 'Ooh! Good catch, Nan!' : 'Mmm. That\'s better.']), 5);
      if (h.v > 0.001) this.pickWant();
      return true;
    }
    if (g.tubs && g.tubs.radar.nanHas(it, this)) return true;      // (any chocolate's welcome: chocradar.js)
    // the wrong thing: crosser, and she gives it back
    h.v = Math.min(1, h.v + T.wrongUp); this.wrong++;
    this.letGo(it); it.nhNo = this.age + 2.5; it.thrownByPlayer = false; it.resting = false; it.heldBy = null;
    const pp = g.player.head; _v.set(pp.x - head.x, 0, pp.z - head.z).normalize(); it.pos.copy(head).addScaledVector(_v, 0.35).add({ x: 0, y: -0.25, z: 0 }); it.vel.set(_v.x * 1.6, 2.2, _v.z * 1.6);
    g.sfx('ph_wrong', head, 0.9); g.sfx('grunt', head, 0.4);
    g.words.show('WRONG!', head.clone().add({ x: 0, y: 0.35, z: 0 }), '#ff3b3b', 0.2, 1.3);
    this.nan.react('nh_wrong');
    const w = nm(this.want); j.say(pick([`That's not ${aName(this.want)}, that's ${aName(it.type)}!`, `I said ${aName(this.want)}, darling, not ${aName(it.type)}!`, `${aName(it.type)[0].toUpperCase() + aName(it.type).slice(1)}? I wanted ${aName(this.want)}!`]), 6);
    g.hud.toast(`❌ Wrong! Nan wants ${aName(this.want)}, not ${aName(it.type)}`, 3);
    return true;
  }
  canGive(it) { const j = this.joan; return !!(j && this.edible(it) && j.headPos(_v).distanceTo(this.g.player.head) < 2.6); }
  give(it) { if (this.dz && it && it.stick) return this.dz.act() !== false; return this.canGive(it) && this.feed(it, 'give'); }
  // THROW, or a tap anywhere, while you're lending someone a hand: that's what you do with it (favours.js)
  onThrow() { return !!this.dz && this.dz.onThrow(); }
  onTapRay(ray) { return !!this.dz && this.dz.tapRay(ray); }
  onTapPerson(c) {
    if (this.dz && this.dz.tap(c)) return true;
    if (c.id !== 'joan') return false;
    const it = this.holding();
    if (this.edible(it)) { if (this.canGive(it)) return this.feed(it, 'give'); this.g.touch && this.g.touch.hint('Get closer to Nan!'); return true; }
    this.g.touch && this.g.touch.hint(`Bring Nan ${aName(this.want)}! (No grabbing Nan)`); return true;
  }
  onHitWith(c, it) {
    if (c.id !== 'joan' && !(this.dz && this.dz.busy(c))) return false;
    if (c.id === 'joan' && this.edible(it)) return this.feed(it, 'throw');
    it.vel.multiplyScalar(-0.25); it.thrownByPlayer = false; return true;      // (anything else just bounces off her: no knocking Nan over)
  }
  noGrab(c) { return !!c && (c.id === 'joan' || (!!this.dz && this.dz.busy(c))); }
  // while someone's asking you for a hand, only they (and whoever you're taking a card to) talk
  hush() { for (const c of this.g.cast) { if (this.dz && this.dz.talks(c)) continue; if (c.bubble) c.bubble.visible = false; c.speakT = 0; } }
  sayGate(c) { const d = this.dz; return !d || d.ended || d.talks(c) || c.id === 'joan'; }
  // ------------------------------------------------ lending a hand (favours.js)
  puff(at) { const g = this.g; g.crumbs.burst(at, ['#ffffff', '#eef3ff', '#ffd27a', '#ffffff'], 34, 1.8); }
  // who's next: anybody who hasn't had a go yet this time, and nobody twice till they all have; whoever came longest ago first, more or less
  // (it remembers from one game to the next)
  // (and which of theirs: everybody has two, turn and turn about: favours.js nextOf)
  dzPick(only) {
    if (only) return Favour.can(this, only) ? only : null; const ids = FAVOURS.filter(id => nextOf(this, id) && !(this.gotHers && (id === 'joan' || id === 'teddy')));
    const R = this.g.__dzLast || (this.g.__dzLast = []), fresh = ids.filter(id => !this.dzLog.includes(id)), L = (fresh.length ? fresh : ids).map(id => [R.indexOf(id), Math.random(), id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return L.length ? nextOf(this, pick(L.slice(0, 3))[2]) : null;
  }
  dzStart(only = null) {
    if (this.dz || this.ended) return false; const id = only || (this.dzId && Favour.can(this, this.dzId) ? this.dzId : this.dzPick()); if (!id || (only && !this.dzPick(only))) return false;
    const d = new Favour(this, id), w = d.id; this.dz = d; if (!d.begin()) { this.dz = null; d.ended = true; this.dzId = only || this.dzWait > 4 ? null : id; this.castNow(); return false; }      // (no room in front of you just now: the same one, in a moment)
    this.dzId = null; this.dzWait = 0; this.hush(); this.dzCount++; this.dzLog.push(w); didOne(this, id); this.g.__dzLast = (this.g.__dzLast || []).filter(o => o !== w).concat(w);
    return true;
  }
  dzEnded(d) { if (this.dz === d) { this.dz = null; if (d.ok) this.dzDone++; } this.dzNext = this.dzInterval(); }
  handFree() { const p = this.g.player; return !p.flatMode && p.hands.some(h => h.tracked && !h.held && !h.heldPart && !h.extra && !h.remoteGrab && !h.door); }
  dzInterval() { const k = Math.min(1, this.clock / T.dzRampSecs); return T.dzEvery0 + (T.dzEvery1 - T.dzEvery0) * k + rnd(-1.5, 1.5); }
  // HOW OFTEN THEY ASK, just now: T.dzOften, or in the test room whatever's being tried there (0: nobody asks by themselves)
  get often() { const g = this.g; return g.test ? g.test.often : T.dzOften; }
  // (the wait for the next one goes by that many times quicker: put on here, once, over whatever the timings are)
  askTick(dt) {
    const k = this.often; if (!this.dz && k !== 1) { if (k > 0) { if (this.dzNext > 0) this.dzNext -= dt * (k - 1); } else this.dzNext = Math.max(this.dzNext, 1) + dt; }
    const q = this.dzAsk; if (!q || this.dz) return; this.dzNext = Math.max(this.dzNext, 1); q.t += dt; if ((q.look -= dt) > 0) return; q.look = 0.1; this.dzWait = q.t;      // (no room right in front of you: a moment later anywhere round you will do, as in the game)
    if (this.dzStart(q.id)) this.dzAsk = null; else if (q.t > 5) { this.dzAsk = null; const s = `${who(whose(q.id))} can't get to you just here. Try where there's more room`; if (this.g.vr) this.g.hud.tip('dz', { title: 'Lending a hand', line: s }, 4); else this.g.hud.toast(s, 4); }
  }
  // ONE IN PARTICULAR ASKS, NOW (the test room, and the developer panel on a phone or computer). The same one again: started over
  ask(id) {
    const g = this.g, p = g.player; if (!this.started || this.ended || !TASKS.includes(id)) return false; if (this.dz) { const d = this.dz; d.cleanup(); if (this.dz === d) this.dz = null; }
    if (g.carrier && g.carrier.who) g.carrier.drop(); for (const h of p.hands) { if (h.heldPart) p.releaseTommy(h); h.fvM = 3; }      // (the trigger that pressed the button doesn't take it off them as well: favours.js presses)
    for (let it; (it = this.holdingWanted());) { this.letGo(it); it.heldBy = null; g.items.remove(it); }      // (with Nan's treat in your hand they'd wait for you: it's put down first, and another's out for her)
    const w = whose(id); if (w !== 'joan' && w !== 'teddy') { const c = g.who(w); if (c && (c.down || c.rag.mode !== 'anim')) { if (g.life) g.life.release(c); c.rag.setMode('anim', 0); c.state = 'idle'; c.stateT = 0; } }
    this.dzAsk = { id, t: 0, look: 0 }; this.told = false; return true;
  }
  // (the test room: Nan keeps what she's after to herself, no gold and no signs, till you've said what it's to be)
  get mum() { return !!this.g.test && !this.told; }
  // SHE WANTS THIS, NOW (the test room). fridge: it's put away with everything else in there, and the door shut: 'near', the nearest; 'full', the drinks fridge (the one with most in)
  nanWants(w, fridge = false) {
    if (!this.started || this.ended || !WANTS[w]) return null; if (this.dz) { const d = this.dz; d.cleanup(); if (this.dz === d) this.dz = null; } this.dzAsk = null;
    const g = this.g; for (let it; (it = this.holdingWanted());) { this.letGo(it); it.heldBy = null; g.items.remove(it); } this.want = w; this.wantN++; this.told = true;
    const it = (fridge && this.inFridge(w, fridge)) || this.putOut(w); if (!it) return null;
    const q = this.itemPlace(it), j = this.joan; if (j) j.say(`I could just go ${aName(w)} now, darling.`, 4); this.ui.showWant(EMOJI[w] || '🍫', `Nan wants ${aName(w)}!`, `<b>${esc(q.room)}</b> · ${esc(q.text)}`, 5.5, true); g.sfx('notify', null, 0.6); return q;
  }
  // into a fridge: on one of its own spots (whatever's there makes way), the door shut
  inFridge(w, which) {
    const g = this.g, room = g.room, items = g.items, me = g.player.head, C = this.cont || (this.cont = new Containers(room)), L = []; for (const f of room.fixedSpawns || []) { const e = C.at(f.pos); if (!e || e.kind !== 'fridge') continue; let q = L.find(q => q.e === e); if (!q) L.push(q = { e, F: [], d: 1e9 }); q.F.push(f); q.d = Math.min(q.d, Math.hypot(f.pos.x - me.x, f.pos.z - me.z)); }
    if (!L.length) return null; const full = L.reduce((a, b) => (b.F.length > a.F.length ? b : a)), rest = L.length > 1 ? L.filter(q => q !== full) : L, Q = which === 'full' ? full : rest.reduce((a, b) => (b.d < a.d ? b : a)), near = Q.e, own = Q.F.filter(f => f.id === w), at = pick(own.length ? own : Q.F);
    for (const o of items.items.slice()) if (!o.dead && !o.heldBy && !o.def.hidden && o.pos.distanceTo(at.pos) < 0.11) { items.remove(o); items.queueRespawn(o.type, 20); }
    keepSpawn = true; let it; try { it = items.spawn(w, at.pos.clone()); } finally { keepSpawn = false; } if (!it) return null; this.wantItem = it;
    for (const o of items.items.slice()) if (o !== it && !o.dead && !o.heldBy && !o.def.hidden && touching(it, o)) { items.remove(o); items.queueRespawn(o.type, 20); }
    near.d.close(); return it;
  }
  // ------------------------------------------------ every frame
  update(dt) {
    if (!this.started || this.ended) return;
    const g = this.g, h = this.hunger; this.age += dt; if (g.test) h.v = T.start; else this.clock += dt;      // (the test room: her hunger and the clock stand still, so it never ends)
    this.askTick(dt);
    // the meter: up, faster as the afternoon goes on, slower while you're lending someone a hand
    if (this.clock > T.graceStart) { const k = Math.min(1, (this.clock - T.graceStart) / T.rampSecs), rate = (1 / T.secsToFill0 + (1 / T.secsToFill1 - 1 / T.secsToFill0) * k) * (1 + T.perDz * this.dzCount) * (this.dz ? T.dzRate : 1);
      h.v = Math.min(1, h.v + rate * dt); }
    if ((this.supplyT -= dt) <= 0) { this.supplyT = 1.5; this.supply(); }
    // (how far you'll have walked in a third of a second: whoever turns up in front of you allows for it)
    { const p = g.player.head, w = this.was || (this.was = new THREE.Vector2(p.x, p.z)), k = Math.min(1, dt * 8), vx = dt > 0 ? (p.x - w.x) / dt : 0, vz = dt > 0 ? (p.z - w.y) / dt : 0, sp = Math.hypot(vx, vz); w.set(p.x, p.z); if (sp < 6) { this.going.x += (vx * 0.33 - this.going.x) * k; this.going.y += (vz * 0.33 - this.going.y) * k; if (this.going.length() > 0.6) this.going.setLength(0.6); } }
    // VR: hold it up to her face
    const j = this.joan;
    if (j) for (const hh of g.player.hands) if (hh.tracked && this.edible(hh.held) && j.headPos(_v).distanceTo(hh.held.pos) < 0.45) { this.feed(hh.held, 'give'); break; }
    this.nan.update(dt, h.v);
    // distractions: the countdown, then one of them
    // (never while you've got someone picked up, or her treat in your hand with no hand free: that comes first. In the headset you've another hand)
    const held = this.holdingWanted() || this.holding(), edible = this.edible(held), wantedHeld = edible && held.type === this.want;
    // (in the headset you can do both: her treat in one hand, and what you've been asked to do with the other. Then the signs are about that till it's done)
    const both = wantedHeld && g.renderer.xr.isPresenting && this.dz && !this.dz.T.self && (this.dz.phase === 'do' || (this.dz.phase === 'offer' && this.dz.dist(this.dz.c) < 2.4)), nanNow = wantedHeld && !both; this.gotHers = wantedHeld;
    if (this.dz) try { this.dz.update(dt, wantedHeld, nanNow); } catch (e) { console.error('lending a hand', e); const d = this.dz; try { d.cleanup(); } catch (e2) { console.error(e2); } d.ended = true; if (this.dz === d) this.dz = null; this.dzNext = Math.max(10, this.dzNext || 0); }      // (whatever went wrong, the game carries on without it)
    else if (!g.G.over && ((wantedHeld && !this.handFree()) || (g.carrier && g.carrier.who) || g.player.hands.some(q => q.heldPart))) this.dzNext = Math.max(2.5, this.dzNext - dt);
    else if (!g.G.over && (this.dzNext -= dt) <= 0) { this.dzWait += dt; if ((this.dzLook -= dt) <= 0) { this.dzLook = 0.12; this.dzStart(); } }
    // the HUD
    const st = stageOf(h.v), dz = this.dz && !this.dz.ended ? this.dz : null, dw = dz ? dz.words() : null;
    let goal = null, what = '', kind = '', near = 1.4, tgtDoor = null;
    const dzt = dz && !nanNow ? dz.target() : null;
    if (dzt) { goal = _w.set(dzt.x, dzt.y, dzt.z); what = dzt.what; kind = 'dz'; near = dzt.near || 1.4; }
    else if (dz && !nanNow) { kind = 'dz'; }
    else if (wantedHeld && j) { j.headPos(_w); goal = _w; what = '👵 Nan'; kind = 'nan'; near = 2.4; }
    else { const it = this.nearestWanted(); if (it) { const pl = this.itemPlace(it); goal = _w.copy(it.pos); what = nice(this.want); this.tgtWhere = `${pl.room} · ${pl.text}`; this.tgtIn = inZone(zoneAt(g.room, it.pos.x, it.pos.z)); tgtDoor = pl.door;
      if (tgtDoor && !tgtDoor.d.isOpen) { const hd = tgtDoor.d.handle ? tgtDoor.d.handle() : tgtDoor.c; goal.set(hd.x + tgtDoor.out.x * 0.05, hd.y, hd.z + tgtDoor.out.z * 0.05); } } }
    this.mk.door(tgtDoor && !this.dz && g.player.head.distanceTo(tgtDoor.c) < 3.2 ? tgtDoor : null);
    const G = this.gps.update(dt, goal, near, tgtDoor && kind === '' ? tgtDoor.out : null);
    this.shine(dt, wantedHeld, G, kind);
    let l1 = G.l1 || '', l2 = '';
    if (kind === 'nan') { l2 = `Give it to Nan · ${Math.round(G.dist)} m`; if (G.dist < 2.6) l1 = g.renderer.xr.isPresenting ? 'Hold it to her mouth, or throw it!' : '👆 Tap Nan or GIVE (or throw it!)'; }
    else if (kind === 'dz') { l1 = goal && G.dist > 3 && G.l1 ? G.l1 : dz.id === 'teddy' ? 'Teddy wants to play!' : dz.phase === 'offer' ? `${who(dz.id)} needs a hand` : dz.phase === 'thank' ? `${who(dz.who())} says ta!` : `Helping ${who(dz.id)}`; l2 = goal && G.dist > 3 ? `${what} · ${Math.round(G.dist)} m` : dw.line; }
    else if (goal) { l2 = `${what} · ${this.tgtWhere || ''}`; if (edible && !wantedHeld) l1 = `That's not it! She wants ${aName(this.want)}`; else if (G.dist < 1.4) l1 = g.renderer.xr.isPresenting ? '✊ Grab it!' : tgtDoor && !tgtDoor.d.isOpen ? '👆 Tap it to open it' : '👆 Tap it to pick it up'; }
    else if (this.mum) { l1 = 'Test room'; l2 = 'Nobody wants anything'; }
    else { l1 = 'Have a look round'; l2 = `Nan wants ${aName(this.want)}`; }
    let l3, l3c = '';
    if (dz) { l3 = wantedHeld ? `${esc(who(dz.id))} can wait: feed Nan!` : `Then: ${esc(aName(this.want))} for Nan`; l3c = 'on'; }
    else { const k = this.often, s = Math.max(0, Math.ceil(this.dzNext / (k || 1))); l3 = wantedHeld || !k ? '' : `🙋 Someone needs a hand in <b>${mmss(s)}</b>`; l3c = s <= 5 ? 'soon' : ''; }
    if (!goal) G.ang = null;
    this.ui.meter(h.v, st, this.clock, h.v >= 1);
    this.ui.gps(G.ang, l1, l2, l3, dw && !wantedHeld && !(goal && G.dist > 3) ? 'dz mini' : kind, l3c);
    if (dw && !wantedHeld && !g.renderer.xr.isPresenting) { const f = dz.who(); this.ui.banner(`${f === 'teddy' ? '<span style="font-size:26px">🐩</span>' : `<img src="${faceURL(f)}" alt="">`}<span><b>${esc(dw.line)}</b>${dw.how ? `<small>${esc(dw.how)}</small>` : ''}</span>`); this.ui.action(dw.btn, () => dz.act()); const T = dz.T; this.ui.job((dw.btn ? 'nh-job' : '') + (dz.phase === 'do' && !T.loose && (!T.self || dz.holder() || (dw.btn && dz.id === 'michael')) ? ' nh-do' : '') + (T.roam ? ' nh-roam' : '')); } else { this.ui.banner(null); this.ui.action(null); this.ui.job(''); }
    // (in the headset the page isn't there: a card over Nan's head, fairy lights on the floor and a sign (vrhouse.js))
    const vr = g.renderer.xr.isPresenting && g.vr; if (vr) this.vrCards(vr, dt, { st, j, kind, goal, G, dz, dw, dzt, wantedHeld, edible, tgtDoor, near });
    const tgtItem = !dz && !wantedHeld ? this.nearestWanted() : null;
    this.mk.update(dt, { tgt: tgtItem ? tgtItem.pos : null, holdingEdible: edible, holdingWanted: wantedHeld, nan: j, want: this.want, v: h.v, showBubble: (!dz || dz.id !== 'joan') && !this.mum });
    // win, or the meltdown
    if (h.v <= 0.001) return this.end(true);
    // (never over while you're in the middle of lending someone a hand: they've what she wants for you at the end of it. For so long)
    const mid = this.dz && !this.dz.ended && !this.dz.T.self && (this.dz.phase === 'do' || this.dz.phase === 'thank') && (this.midT = (this.midT || 0) + (h.v >= 1 ? dt : 0)) < 40; if (h.v < 1) this.midT = 0;
    if (h.v >= 1) { const first = !this.melt; if (first || !mid) this.melt += dt; if (first) { g.sfx('warn', null, 0.8); j && j.say("Oh, I've gone all wobbly, darling. Quick!", 6); g.hud.toast(`🚨 NAN'S AT MELTDOWN! Get her ${aName(this.want)} in ${T.meltdown} seconds!`, 4); } }
    else this.melt = 0;
    if (this.melt >= T.meltdown) this.end(false);
  }
  // is this one what she wants now? (reach.js: pointing's kinder to it)
  wantsItem(it) { return !!it && it.type === this.want && !it.dead && this.started && !this.ended; }
  // what she wants shines, and nothing else does (nanglow.js): all of it that's lying about, the one the lights go to most of all, and the
  // door it's behind. Whoever's stopped you, it's still there to see. Not once you've got it: then it's Nan you're looking for
  shine(dt, got, G, kind) {
    const g = this.g, L = this.wants, main = got ? null : this.nearestWanted(), eye = g.player.head; let door = null;
    if (this.mum) { L.length = 0; this.wantsOf = null; } else if ((this.wantsT -= dt) <= 0 || this.wantsOf !== this.want) { this.wantsT = 0.3; this.wantsOf = this.want; L.length = 0; for (const it of g.items.items) if (it.type === this.want && !it.dead && !it.heldBy && it !== main && L.length < 11 && itemReachable(g.room, it)) L.push(it); }
    let n = 0; for (let i = 0; i < L.length; i++) { const it = L[i]; if (it.dead || it.heldBy || it === main || it.type !== this.want) continue; L[n++] = it; } L.length = n; const all = this.shown || (this.shown = []); all.length = 0; if (!got) { if (main) all.push(main); for (const it of L) all.push(it); }
    for (const it of all) { const e = this.itemPlace(it).door; it.nhShelf = !!e; it.nhShut = !!e && !e.d.isOpen; if (it === main) door = e; }
    if ((this.wallT = (this.wallT || 0) - dt) <= 0) { this.wallT = 0.25; for (const it of all) it.nhWall = this.ways.walled(eye.x, eye.z, it.pos.x, it.pos.z); }
    this.glow.update(dt, all, main, eye); this.glow.atDoor(dt, got ? null : (kind === '' && G.shut && this.bigDoor(G.shut.d)) || door, eye);
  }
  // a door you go through (the shed's), as the glow likes them: its front, which way it faces, and whether it's open
  bigDoor(d) {
    const M = this.bigs || (this.bigs = new Map()); let e = M.get(d); if (e !== undefined) return e; const box = new THREE.Box3(); if (d.box && d.box.isBox3) box.copy(d.box); else if (d.w) { box.min.set(0, 0, -0.03); box.max.set(d.w, d.h || 2, 0.03); }
    if (box.isEmpty()) { M.set(d, null); return null; } d.group.updateWorldMatrix(true, false); box.applyMatrix4(d.group.matrixWorld); const c = box.getCenter(new THREE.Vector3()), ax = box.max.x - box.min.x < box.max.z - box.min.z;
    M.set(d, e = { d, box, c, out: { x: ax ? 1 : 0, z: ax ? 0 : 1 }, both: true, open: () => !this.ways.closed(d) }); return e;
  }
  // what the headset's cards say
  vrCards(vr, dt, { st, j, kind, goal, G, dz, dw, dzt, wantedHeld, edible, tgtDoor, near }) {
    const D = this._vr || (this._vr = {}), cap = (s) => s[0].toUpperCase() + s.slice(1), w = this.want; D.v = this.hunger.v; D.stage = st; D.nan = j; D.goal = goal; D.way = goal ? this.gps : null; D.door = goal ? G.door : null; D.beside = null; D.lift = 0.46; D.emoji = ''; D.where = ''; D.title = ''; D.todo = ''; D.how = '';
    // (lending a hand: the sign's beside whoever it is, or over what you're after, and the lights only when there's somewhere to go)
    if (kind === 'dz') { const id = dz.who(), c = dzt ? dzt.c : dz.c, far = !!goal && G.dist > 2.6, thing = dzt && !dzt.c; D.name = thing ? cap(plainName(dzt.what)) : who(id); D.pic = thing || id === 'teddy' ? null : c && c.id !== id ? c.id : id; if (dzt && dzt.c) { D.pic = dzt.c.id; D.name = who(dzt.c.id); } D.url = D.pic ? faceURL(D.pic) : ''; D.emoji = D.pic ? '' : /Teddy/.test(dzt ? dzt.what : 'Teddy') ? '🐩' : (/^\p{Extended_Pictographic}/u.exec(dzt.what) || ['🎄'])[0];
      D.line = G.shut && far ? 'Open this door' : dw.line; D.lift = dz.id === 'teddy' ? 1.05 : 0.5; D.title = dw.line; D.how = far ? `${D.name}: follow the lights` : dw.how || ''; if (!far) { D.way = null; D.door = null; if (c) { D.goal = null; D.beside = c.headPos(this._bs || (this._bs = new THREE.Vector3())); } } else if (c && !D.door) D.beside = c.headPos(this._bs || (this._bs = new THREE.Vector3())); }
    else if (kind === 'nan') { D.name = 'Nan'; D.pic = 'joan'; D.url = faceURL('joan'); D.line = G.shut ? 'Open this door' : G.dist < 2.6 ? 'Hold it to her mouth' : 'This way'; D.lift = 0.02; if (!D.door && j) { D.beside = goal; } D.title = 'Give it to Nan'; D.how = D.line === 'This way' ? 'Follow the lights to her' : D.line; }
    else if (goal) { D.name = cap(nm(w)); D.pic = NO_PIC.has(w) ? null : 'food_' + w; D.url = `./assets/food/${w}.webp`; D.emoji = NO_PIC.has(w) ? EMOJI[w] || '' : ''; D.where = this.tgtIn ? cap(this.tgtIn) : ''; D.line = edible && !wantedHeld ? 'Not that one!' : G.shut ? 'Open this door' : D.door ? 'This way' : tgtDoor && !tgtDoor.d.isOpen ? 'In here: open it' : G.dist < 1.5 ? 'Pick it up' : 'Over here'; D.todo = edible && !wantedHeld ? `Not that one! She wants ${aName(w)}` : `Get Nan ${aName(w)}`; D.how = D.line === 'Pick it up' ? 'Squeeze the side button to pick it up' : /open/i.test(D.line) ? D.line : D.where ? `${D.where}: follow the lights` : 'Follow the lights'; }
    else if (this.mum) { D.name = ''; D.title = 'Test room'; D.where = 'Y: the test board'; }
    else { D.name = ''; D.title = `Find ${aName(w)}`; D.where = 'Have a look round'; }
    if (this.said !== st && this.said != null && st > this.said && st >= 2) vr.say(st === 3 ? `Quick! Nan needs ${aName(w)} now` : "Nan's getting hangry", 3); this.said = st;
    vr.hangry(dt, D);
  }
  end(won) {
    if (this.ended || this.g.test) return; const g = this.g, j = this.joan, time = this.clock; this.endedAt = time;
    if (this.dz) { const d = this.dz; this.dz = null; d.cleanup(); }
    this.ended = true; this.ui.gps(null, '', '', '', ''); this.ui.action(null); this.ui.banner(null); this.ui.job('');
    let best = null; const key = 'xm_nh_best_' + (g.room.placeId || 'house');
    if (won) { try { const b = parseFloat(localStorage.getItem(key)); best = isFinite(b) ? b : null; if (best == null || time < best) localStorage.setItem(key, String(time)); } catch (e) {} }
    if (j) { const H = this.H; if (won) { H && H.start(j, 'nh_cheer'); j.say("Ooh, I'm stuffed! You ARE good to me. Who wants a cuddle?", 6); } else { H && H.start(j, 'nh_faint'); j.say("Oh, darlings, I'm so hungry I've gone all wobbly. I'll just have a little sit down.", 6); } }
    const newBest = won && (best == null || time < best);
    g.over(won ? "NAN'S HAPPY! 🍫😊" : 'NAN GOT TOO HANGRY 😤', [
      won ? `You filled Nan right up in ${mmss(time)}${newBest ? ' · a new best! 🏅' : best != null ? ` (best ${mmss(best)})` : ''}` : `Nan lasted ${mmss(time)} before she had to have a sit down.`,
      `Treats delivered: ${this.fed}${this.wrong ? ` · wrong ones: ${this.wrong}` : ''}`,
      `Hands lent: ${this.dzDone} of ${this.dzCount}`,
      won ? 'Nan: "Ooh, you ARE good to me."' : 'Nan: "Never mind, darling. Pass me the Quality Street."'],
      { key: 'hangry', title: won ? "Nan's full up!" : 'Nan got too hangry', s: won ? time : null, t: mmss(time), low: true, line: won ? '' : `She lasted ${mmss(time)}. Have another go!`, more: [`${this.fed} treat${this.fed === 1 ? '' : 's'} for Nan`, newBest ? 'Best time yet!' : `${this.dzDone} hand${this.dzDone === 1 ? '' : 's'} lent`] });
  }
}
const plainName = (s) => String(s).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim();
