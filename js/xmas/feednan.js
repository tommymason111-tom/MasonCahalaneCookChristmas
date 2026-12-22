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
//   - DISTRACTIONS, like Ronnie Simulator's attacks (squad.js intervene: they appear right in front of you with
//     Character.blinkTo, square up, a pop-up card, then the move): every 15-30 s (sooner as the game goes on) one of the
//     family pops up in front of you and won't let you past until you've helped: Nan's phone (a phone you fix on screen),
//     Lisa's Teddy has run off (find him, clip his lead on, bring him back), Michael's dropped his stick (find it, hand it
//     back), Teddy bowls you over and licks your face, Karen's floor, Paul's telly and his bargains, Charli's holiday
//     photos, Sophie's selfie, Jimmy's level, Tommy and Nan's phone again. A countdown says when the next one's due.
//
// Also here: cleanSpawns(room) (every food spot checked: on a floor or a top you can reach, never under Sandy Bay's
// raised floor or inside anything) and rescueFood(game) (anything that ends up somewhere you can't get to is put back).
import * as THREE from 'three';
import { later, step } from '../pace.js';      // (a timer that's forgotten if you leave this house first)
import { Ways } from './ways.js';      // (the way to everything, only ever where you can walk)
import { FOODS } from '../config.js';
import { FAMILY } from './family.js';
import { SWEETS } from './xfood.js';
import { HABITS } from './habits.js';
import { Character } from '../character.js';

// ---------------------------------------------------------------- the numbers
// The meter runs 0 (full and happy: you win) .. 1 (full hangry). She starts properly hungry (0.75); each right thing
// knocks off 0.18, so it takes about 8-10 of them, over 3-4 minutes at a good pace (one every 20 s or so). Slower than
// one every half a minute or so and she gets the better of you. With nothing fed she's at meltdown in about a minute.
// (2.22: it was three things and done. Too easy.)
export const HANGRY_TUNING = {
  start: 0.75,           // where the meter starts
  graceStart: 6,         // seconds before it starts to rise
  secsToFill0: 240,      // at the start, an empty meter would fill in this many seconds...
  secsToFill1: 180,      // ...and after rampSecs, in this many
  rampSecs: 180,
  dzRate: 1.1,           // while a distraction's on, it rises this much faster
  perDz: 0,              // (every distraction adding to the rate for good: off, it snowballed)
  dropWanted: 0.18,      // what she asked for knocks this much off
  wrongUp: 0.08,         // anything else puts it UP this much
  meltdown: 8,           // at full hangry: this many seconds to get her what she wants before she has to have a sit down
  minWanted: 1,          // (what she wants is put out fresh when she asks for it: feednan.js pickWant)
  dzFirst: 18,           // the first distraction, this many seconds in...
  dzEvery0: 20,          // ...then one about every 20 s (18-22)...
  dzEvery1: 18,          // ...a touch quicker late on (16-20)
  dzRampSecs: 150,
  // (NanHunger in games.js, the old background hunger, reads these too)
  dropSweet: 0.28, dropOther: 0.15,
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
const WANTS = { qstreet: 1, celebration: 1, mincepie: 1, choc: 1, baileys: 1, selectbox: 0.8, pigblanket: 0.8, roastie: 0.7, pudding: 0.7, prosecco: 0.8, sausageroll: 0.6, turkeyleg: 0.5, sherry: 0.6,
  cokezero: 0.7, j20: 0.7, lemonade: 0.7 };      // (the last three: from the drinks fridge outside, in the shed or the garden room)
const EMOJI = { qstreet: '🍬', celebration: '🍫', mincepie: '🥧', choc: '🍫', baileys: '🥛', selectbox: '🎁', sherry: '🍷', pigblanket: '🌭', roastie: '🥔', pudding: '🍮', prosecco: '🥂',
  sausageroll: '🥐', turkeyleg: '🍗', cokezero: '🥤', j20: '🧃', lemonade: '🍋', beer: '🍺', beercan: '🍺', sprout: '🥬', cracker: '🎉' };
const NAME = { qstreet: 'Quality Street', celebration: 'Celebrations', mincepie: 'mince pie', choc: 'chocolate bar', baileys: 'Baileys', selectbox: 'selection box', pigblanket: 'pig in blanket',
  roastie: 'roast potato', pudding: 'Christmas pudding', prosecco: 'glass of Prosecco', sausageroll: 'sausage roll', turkeyleg: 'turkey leg', sherry: 'sherry', cokezero: 'Coke Zero',
  j20: 'J2O', lemonade: 'lemonade', beer: 'bottle of lager', beercan: 'can of lager', sprout: 'sprout', cracker: 'cracker' };
const NO_PIC = new Set(['baileys', 'prosecco', 'sherry', 'beer', 'beercan', 'sprout', 'cracker']);      // (no picture of their own in assets/food, for the headset's sign: tools/foodpics.mjs)
const nm = (t) => NAME[t] || ((FOODS[t] && FOODS[t].label) || t).toLowerCase();
const aName = (t) => { const n = nm(t); if (/^(Quality Street|Celebrations|lemonade|sherry)$/.test(n)) return 'some ' + n; return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n; };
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
const floorY = (room, x, z) => (room.floorAt ? room.floorAt(x, z) || 0 : 0);
const indoorsAt = (room, x, z) => !!(room.indoors && room.indoors(x, z));

// ---------------------------------------------------------------- food spots: reachable, never under or inside anything
// which nav cells you can walk to from the start (worked out once per house)
function reachMap(room) {
  if (room.__nhReach !== undefined) return room.__nhReach;
  const nav = room.nav; if (!nav || !nav.free) return (room.__nhReach = null);
  const R = new Uint8Array(nav.free.length), st = room.start || { x: 0, z: 0 }, s = nav.nearestFree(st.x, st.z);
  if (s < 0) return (room.__nhReach = null);
  const q = [s]; R[s] = 1;
  for (let h = 0; h < q.length; h++) { const k = q[h], ki = k % nav.nx, kj = Math.floor(k / nav.nx);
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
export async function cleanSpawns(room) {
  const sp = room.spawns; if (!sp || !sp.length || room.__nhClean) return { kept: sp ? sp.length : 0, moved: 0, dropped: 0 };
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
export function spotBlocked(game, p, r, self = null, food = true) {
  if (!game.__fixedOK && inKeepClear(game.room, p, r)) return 'keep-clear';
  if (food) for (const it of game.items.items) { if (it === self || it.dead || it.heldBy) continue; const d = r + it.radius + GAP; if (it.pos.distanceToSquared(p) < d * d) return 'food'; }
  // (a box under it counts too: dropped on to a remote or a chopping board, it'd land on it)
  const near = (b) => { _q3.copy(p); if (p.y > b.max.y && p.y - b.max.y < 0.35) _q3.y = b.max.y; return b.distanceToPoint(_q3) < r + GAP; };
  for (const e of (game.loose && game.loose.list) || game.room.loose || []) { if (e.heldBy || (game.loose && game.loose.held === e)) continue; const b = looseBox(e); if (b && !b.isEmpty() && near(b)) return 'prop'; }
  const D = globalThis.XM && globalThis.XM.details, st = D && (D.statics || (D.D && D.D.statics)), bx = st && st.boxes; if (bx) for (const b of bx) if (near(b)) return 'detail';
  return null;
}
export function guardSpawns(game) {
  const items = game.items, room = game.room; if (items.__nhGuard) return; items.__nhGuard = true;
  const orig = items.spawn.bind(items);
  // anything that lives in a fridge (drinks, the pudding, the pigs in blankets...) comes back in its fridge (on one of its
  // own spots, once one's free), never on a table
  const fridgeSpots = (room.fixedSpawns || []).filter(f => nearFridge(room, f.pos)), fridgeIds = new Set(fridgeSpots.map(f => f.id)), origQ = items.queueRespawn.bind(items);
  items.__nhFridgeSpots = fridgeSpots;
  items.__nhFridgeQ = [];
  items.queueRespawn = (type, delay = items.respawnDelay) => { if (fridgeIds.has(type)) items.__nhFridgeQ.push({ type, t: delay ?? 6 }); else origQ(type, delay); };
  items.spawn = (type, pos, vel = null, v = null) => {
    const it = orig(type, pos, vel, v); if (vel || !it || game.__nhNoGuard) return it;
    it.nhSpot = room.spawns && room.spawns.includes(pos) ? pos : null; it.nhFromY = it.pos.y;      // (where it was put: if it ends up well below that, the spot's no good: rescueFood)
    const r = it.radius; game.__fixedOK = atFixedSpot(room, it.pos); const blocked = spotBlocked(game, it.pos, r, it); game.__fixedOK = false; if (!blocked) return it;
    const p0 = it.pos.clone(), top0 = restTop(room, p0.x, p0.y, p0.z);
    for (let d = 0.04; d <= 0.5; d += 0.04) for (let a = 0; a < 16; a++) {
      const x = p0.x + Math.cos((a + d * 7) / 16 * Math.PI * 2) * d, z = p0.z + Math.sin((a + d * 7) / 16 * Math.PI * 2) * d;
      if (Math.abs(restTop(room, x, p0.y, z) - top0) > 0.02) continue;                                     // (still on the same table / shelf)
      let edge = false; for (const [ox, oz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(restTop(room, x + ox, p0.y, z + oz) - top0) > 0.02) { edge = true; break; } if (edge) continue;
      _bb.min.set(x, p0.y, z); if (insideAt(room, x, Math.max(p0.y, top0 + r), z, r) || spotBlocked(game, _bb.min, r, it)) continue;
      it.pos.set(x, p0.y, z); it.prev.copy(it.pos); return it; }
    for (let k = 0; k < 16 && room.spawns && room.spawns.length; k++) { const s = items.freeSpawn(); if (!spotBlocked(game, s, r, it)) { it.pos.copy(s); it.prev.copy(s); return it; } }
    // nowhere clear just now (every spot's taken): it waits and tries again later, rather than landing on something
    if (!keepSpawn) { items.remove(it); items.queueRespawn(type, 12); }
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
export function rescueFood(game, dt) {
  // fridge drinks waiting to come back: on a free spot of their own fridge
  const fq = game.items.__nhFridgeQ;
  if (fq && fq.length) for (let i = fq.length - 1; i >= 0; i--) { const q = fq[i]; if ((q.t -= dt) > 0) continue;
    const spots = (game.items.__nhFridgeSpots || game.room.fixedSpawns || []).filter(f => f.id === q.type && !game.items.items.some(o => !o.dead && o.pos.distanceTo(f.pos) < 0.08));
    if (!spots.length) { q.t = 3; continue; }      // (the fridge is full of them: it waits)
    fq.splice(i, 1); game.items.spawn(q.type, pick(spots).pos.clone()); }
  const s = game.__nhRescue || (game.__nhRescue = { t: 2 }); if ((s.t -= dt) > 0) return 0; s.t = 2;
  const items = game.items, room = game.room; if (!room.spawns || !room.spawns.length) return 0;
  let n = 0;
  for (let i = items.items.length - 1; i >= 0; i--) { const it = items.items[i]; if (it.dead || it.heldBy || !it.resting || it.def.prop) continue;
    // put on a spot that turned out not to hold anything (it fell through to the floor): that spot's dropped, and it's put elsewhere
    if (it.nhFromY != null && it.age < 10 && !it.thrownByPlayer && it.pos.y < it.nhFromY - 0.3) { const sp = room.spawns, k = it.nhSpot ? sp.indexOf(it.nhSpot) : -1; if (k >= 0 && sp.length > 6) sp.splice(k, 1); it.nhFromY = null;
      const type = it.type; items.remove(it); items.spawn(type, items.freeSpawn()); n++; continue; }
    if (itemReachable(room, it) && !(inKeepClear(room, it.pos, 0) && !nearFixedSpot(room, it.pos) && !it.thrownByPlayer)) continue;
    const type = it.type; items.remove(it); items.spawn(type, items.freeSpawn()); n++; }
  return n;
}

// ---------------------------------------------------------------- the ragdoll pose helpers (as habits.js)
function aimMix(r, n, x, y, z, e) { if (e <= 0.001) return; const p = r.pose[n]; _q.copy(p); r.aim(n, x, y, z); if (e < 0.999) p.copy(_q.slerp(p, e)); }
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
body.nh-modal #hud-toast { visibility: hidden; }
body.nh-on #hud-hangry, body.nh-on #hud-obj, body.nh-on #hangry-nav { display: none !important; }
body.nh-on #hud-pause { top: calc(max(6px, env(safe-area-inset-top)) + 38px); }
body.nh-on #hud-top { top: calc(max(6px, env(safe-area-inset-top)) + 38px); }
body.nh-on #hud-toast { top: max(250px, calc(env(safe-area-inset-top) + 240px)) !important; }
#nh { position: absolute; inset: 0; pointer-events: none; font-family: var(--fh); color: #fff; }
#nh-bar { position: absolute; left: 0; right: 0; top: max(6px, env(safe-area-inset-top)); padding: 0 max(8px, env(safe-area-inset-right)) 0 max(8px, env(safe-area-inset-left)); box-sizing: border-box; }
#nh-bar .tr { position: relative; height: 24px; border-radius: 12px; background: rgba(8,12,34,0.82); border: 1.5px solid rgba(255,255,255,0.28); box-shadow: 0 4px 14px rgba(0,0,0,0.4); }
#nh-bar .fi { position: absolute; left: 0; top: 0; bottom: 0; width: 50%; border-radius: 11px; background: linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%, rgba(0,0,0,0.2)), var(--c, #3c3); transition: width 0.3s cubic-bezier(.3,1.3,.5,1), background-color 0.3s; min-width: 22px; }
#nh-bar .tk { position: absolute; top: 3px; bottom: 3px; width: 2px; background: rgba(255,255,255,0.22); border-radius: 1px; }
#nh-bar .ti { position: absolute; right: 9px; top: 0; line-height: 24px; font: 900 12px var(--fb); letter-spacing: 0.04em; text-shadow: 0 1px 2px #000; }
#nh-bar .fc { position: absolute; top: 50%; left: 50%; width: 36px; height: 36px; margin: -18px 0 0 -18px; transition: left 0.3s cubic-bezier(.3,1.3,.5,1); }
#nh-bar .fc .im img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; transform: scale(1.35); transform-origin: 50% 30%; }
#nh-bar .fc .im { width: 36px; height: 36px; border-radius: 50%; border: 2.5px solid #fff; background: #ffd27a center/cover; box-shadow: 0 2px 8px rgba(0,0,0,0.5), 0 0 0 3px var(--c, #3c3); display: flex; align-items: center; justify-content: center; font-size: 20px; overflow: hidden; box-sizing: border-box; }
#nh-bar .fc .st { position: absolute; left: 50%; top: 34px; transform: translateX(-50%); white-space: nowrap; padding: 1px 7px; border-radius: 8px; font: 900 9.5px var(--fb); letter-spacing: 0.08em; background: var(--c, #3c3); color: #111; box-shadow: 0 2px 6px rgba(0,0,0,0.4); }
#nh-bar.s2 .fc { animation: nhwob 0.5s ease-in-out infinite; } #nh-bar.s3 .fc { animation: nhwob 0.25s ease-in-out infinite; } #nh-bar.s3 .tr { box-shadow: 0 0 18px rgba(255,60,40,0.75), 0 4px 14px rgba(0,0,0,0.4); }
#nh-bar.melt .tr { animation: nhflash 0.5s steps(2) infinite; }
@keyframes nhwob { 0%,100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg) scale(1.08); } }
@keyframes nhflash { 50% { border-color: #ff3b1f; background: rgba(90,10,10,0.9); } }
#nh-gps { position: absolute; left: max(10px, env(safe-area-inset-left)); top: calc(max(6px, env(safe-area-inset-top)) + 40px); width: min(440px, calc(100% - 84px)); box-sizing: border-box; border-radius: 16px;
  background: rgba(10,18,44,0.84); border: 1px solid rgba(255,255,255,0.18); box-shadow: 0 6px 18px rgba(0,0,0,0.35); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); overflow: hidden; }
#nh-gps .mn { display: flex; align-items: center; gap: 10px; padding: 8px 10px 6px; }
#nh-gps .ar { flex: none; width: 44px; height: 44px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #3a7bff, #1747b8); box-shadow: inset 0 -3px 0 rgba(0,0,0,0.25), 0 0 0 2px rgba(255,255,255,0.25); display: flex; align-items: center; justify-content: center; }
#nh-gps.nan .ar { background: radial-gradient(circle at 40% 35%, #ffcf5a, #e08a12); } #nh-gps.dz .ar { background: radial-gradient(circle at 40% 35%, #ff6b8a, #c4234a); }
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
#nh-dzb img { flex: none; width: 34px; height: 34px; border-radius: 50%; border: 2px solid #fff; object-fit: cover; background: #ffd27a; }
#nh-act { position: absolute; left: 50%; bottom: max(196px, calc(env(safe-area-inset-bottom) + 186px)); transform: translateX(-50%); pointer-events: auto; padding: 14px 22px; border-radius: 999px; border: 3px solid #fff;
  background: linear-gradient(180deg, #ff6b8a, #d42a52); color: #fff; font: 900 17px var(--fh); letter-spacing: 0.02em; box-shadow: 0 8px 22px rgba(0,0,0,0.45), 0 0 22px rgba(255,90,130,0.6); animation: nhpulse 0.9s ease-in-out infinite; white-space: nowrap; }
@keyframes nhpulse { 50% { transform: translateX(-50%) scale(1.07); } }
#nh-dz { position: absolute; inset: 0; pointer-events: auto; display: flex; align-items: flex-end; justify-content: center; padding: calc(env(safe-area-inset-top) + 12px) 12px calc(env(safe-area-inset-bottom) + 12px); box-sizing: border-box;
  background: radial-gradient(120% 90% at 50% 45%, rgba(40,6,20,0.35), rgba(8,4,20,0.78)); }
@keyframes nhfade { from { opacity: 0; } }
#nh-dz .cd { position: relative; width: min(440px, 100%); max-height: min(100%, 700px); overflow: auto; box-sizing: border-box; border-radius: 26px; padding: 0 14px 14px;
  background: radial-gradient(140% 70% at 50% 0%, color-mix(in srgb, var(--pc, #ffd27a) 34%, #141c44), #121838 55%, #1a1234); border: 3px solid var(--pc, #ffd27a);
  box-shadow: 0 16px 44px rgba(0,0,0,0.6), 0 0 0 6px color-mix(in srgb, var(--pc, #ffd27a) 22%, transparent), 0 0 36px color-mix(in srgb, var(--pc, #ffd27a) 50%, transparent); animation: nhcard 0.5s cubic-bezier(.2,1.45,.4,1); }
#nh-dz .cd::before { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: 23px; opacity: 0.55;
  background: radial-gradient(2px 2px at 12% 18%, #fff, transparent), radial-gradient(1.5px 1.5px at 80% 12%, #fff, transparent), radial-gradient(2px 2px at 64% 30%, #fff8, transparent), radial-gradient(1.5px 1.5px at 30% 8%, #fff9, transparent), radial-gradient(2px 2px at 92% 40%, #fff7, transparent);
  animation: nhtw 2.4s ease-in-out infinite alternate; }
@keyframes nhtw { to { opacity: 0.15; transform: translateY(-4px); } }
@keyframes nhcard { 0% { transform: translateY(70px) scale(0.6) rotate(-6deg); } 70% { transform: translateY(-6px) scale(1.03) rotate(1deg); } }
#nh-dz .hd { position: relative; display: flex; align-items: center; gap: 12px; margin: 0 -14px; padding: 14px 14px 10px; border-radius: 23px 23px 0 0; background: linear-gradient(180deg, color-mix(in srgb, var(--pc, #ffd27a) 55%, transparent), transparent); }
#nh-dz .pf { flex: none; width: 92px; height: 92px; border-radius: 50%; border: 4px solid #fff; background: #ffd27a center/cover; box-shadow: 0 0 0 4px var(--pc, #ffd27a), 0 8px 18px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; font-size: 50px; overflow: hidden; animation: nhpop 0.55s cubic-bezier(.2,1.6,.4,1); }
@keyframes nhpop { from { transform: scale(0.3) rotate(-20deg); } }
#nh-dz .pf img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 25%; transform: scale(1.12); }
#nh-dz .hx { min-width: 0; flex: 1; }
#nh-dz .kk { display: inline-block; padding: 2px 9px; border-radius: 8px; background: var(--pc, #ffd27a); color: #111; font: 900 11px var(--fb); letter-spacing: 0.12em; text-transform: uppercase; }
#nh-dz .tk { margin-top: 5px; font: 900 23px/1.08 var(--fh); letter-spacing: 0.01em; text-transform: uppercase; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,0.35), 0 0 16px color-mix(in srgb, var(--pc, #ffd27a) 60%, transparent); }
#nh-dz .ic { flex: none; width: 62px; height: 62px; border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 40px; background: rgba(255,255,255,0.14); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.25); animation: nhwig 1.2s ease-in-out infinite; }
@keyframes nhwig { 0%, 100% { transform: rotate(-8deg) scale(1); } 50% { transform: rotate(8deg) scale(1.08); } }
#nh-dz .sy { position: relative; margin: 4px 2px 10px; padding: 7px 11px; border-radius: 12px; background: rgba(255,255,255,0.95); color: #222; font: 800 13px/1.3 var(--fh); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
#nh-dz .sy::before { content: ''; position: absolute; left: 38px; top: -8px; border: 8px solid transparent; border-top: 0; border-bottom-color: rgba(255,255,255,0.95); }
#nh-dz .bd { display: flex; flex-direction: column; align-items: center; gap: 10px; }
#nh-dz .ft { margin-top: 8px; text-align: center; font: 800 12px/1.3 var(--fb); color: #cfdaff; }
#nh-dz .pr { position: relative; height: 14px; border-radius: 7px; background: rgba(255,255,255,0.14); overflow: hidden; margin-top: 10px; box-shadow: inset 0 1px 3px rgba(0,0,0,0.4); }
#nh-dz .pr i { position: relative; display: block; height: 100%; width: 0; border-radius: 7px; background: linear-gradient(90deg, var(--pc, #5ad6ff), #6cf09a); transition: width 0.15s linear; box-shadow: 0 0 10px #6cf09a; overflow: hidden; }
#nh-dz .pr i::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 8px, transparent 8px 16px); }
#nh-dz .ok { margin-top: 6px; padding: 13px 28px; border-radius: 999px; border: 0; background: linear-gradient(180deg, #6cf09a, #22a35a); color: #06321a; font: 900 17px var(--fh); box-shadow: 0 6px 16px rgba(0,0,0,0.4); }
#nh-dz .ok[disabled] { opacity: 0.4; }
#nh-dz .done { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; border-radius: 23px; background: radial-gradient(circle, rgba(30,160,80,0.82), rgba(10,60,30,0.9)); overflow: hidden; }
#nh-dz .done b { font: 900 38px var(--fh); color: #fff; padding: 8px 20px; border: 5px solid #fff; border-radius: 16px; transform: rotate(-8deg); text-shadow: 0 3px 0 rgba(0,0,0,0.3); animation: nhstamp 0.45s cubic-bezier(.2,1.6,.4,1); }
@keyframes nhstamp { from { transform: rotate(-8deg) scale(2.4); } }
#nh-dz .done i { position: absolute; left: 50%; top: 50%; width: 9px; height: 14px; border-radius: 2px; background: var(--c); animation: nhconf var(--d) cubic-bezier(.15,.6,.3,1) forwards; }
@keyframes nhconf { to { transform: translate(var(--x), var(--y)) rotate(var(--r)); opacity: 0; } }
#nh-dz .ring { width: 120px; height: 120px; } #nh-dz .ring circle { fill: none; stroke-width: 10; } #nh-dz .ring .bg { stroke: rgba(255,255,255,0.15); } #nh-dz .ring .fg { stroke: #6cf09a; stroke-linecap: round; transform: rotate(-90deg); transform-origin: 50% 50%; }
#nh-dz .ring text { fill: #fff; font: 900 26px var(--fh); text-anchor: middle; dominant-baseline: central; }
.nh-shake { animation: nhshake 0.35s; } @keyframes nhshake { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
/* the phone */
.ph { position: relative; width: 236px; height: 410px; border-radius: 34px; background: #0d0d10; padding: 10px; box-sizing: border-box; box-shadow: inset 0 0 0 2px #3a3a44, 0 10px 26px rgba(0,0,0,0.5); }
.ph .sc { position: relative; width: 100%; height: 100%; border-radius: 26px; overflow: hidden; background: linear-gradient(160deg, #6a8dff, #a56bff); color: #fff; font-family: var(--fb); }
.ph .sb { display: flex; justify-content: space-between; padding: 8px 16px 4px; font: 800 11px var(--fb); }
.ph .nt { position: absolute; left: 50%; top: 6px; transform: translateX(-50%); width: 70px; height: 18px; border-radius: 10px; background: #0d0d10; }
.ph .ap { padding: 6px 12px; text-align: center; }
.ph .ap h4 { margin: 8px 0 4px; font: 900 17px var(--fh); } .ph .ap p { margin: 0 0 8px; font: 700 12px/1.35 var(--fb); opacity: 0.9; }
.ph .big { width: 92px; height: 92px; border-radius: 50%; border: 0; font-size: 44px; background: rgba(255,255,255,0.2); color: #fff; box-shadow: 0 0 0 4px rgba(255,255,255,0.35); animation: nhpulse2 1s infinite; }
@keyframes nhpulse2 { 50% { box-shadow: 0 0 0 10px rgba(255,255,255,0.15); } }
.ph .dk { position: absolute; inset: 0; background: #000; pointer-events: none; }
.ph input[type=range] { width: 86%; accent-color: #ffd400; }
.ph .rowb { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; margin-top: 10px; }
.ph .cb { width: 58px; height: 58px; border-radius: 50%; border: 0; font-size: 24px; color: #fff; }
.ph .ad { position: absolute; width: 150px; padding: 12px 8px 10px; border-radius: 12px; font: 900 13px/1.2 var(--fh); text-align: center; box-shadow: 0 6px 16px rgba(0,0,0,0.45); border: 2px solid #fff; }
.ph .ad button { position: absolute; right: -10px; top: -10px; width: 28px; height: 28px; border-radius: 50%; border: 2px solid #fff; background: #222; color: #fff; font: 900 13px var(--fb); }
.ph .msg { margin: 10px 10px 8px; padding: 10px; border-radius: 12px; background: #fff; color: #222; text-align: left; font: 700 14px/1.35 var(--fb); min-height: 46px; }
.ph .kb { position: absolute; left: 0; right: 0; bottom: 0; padding: 8px 4px 12px; background: #d6d9e0; display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
.ph .kb button { min-width: 26px; height: 34px; border-radius: 6px; border: 0; background: #fff; color: #222; font: 800 13px var(--fb); box-shadow: 0 1px 0 #999; }
.ph .kb button.cap { min-width: 64px; background: #ffd400; animation: nhpulse2 1s infinite; }
.ph .gr { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px 6px; padding: 18px 10px; }
.ph .gr button { border: 0; background: none; color: #fff; font: 700 10.5px var(--fb); display: flex; flex-direction: column; align-items: center; gap: 4px; }
.ph .gr button span { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 25px; background: rgba(255,255,255,0.22); }
.ph .hb { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); width: 90px; height: 5px; border-radius: 3px; background: rgba(255,255,255,0.85); border: 0; padding: 8px 0; background-clip: content-box; }
.ph .ph-ph { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 8px; } .ph .ph-ph img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 6px; background: #ffd27a; }
/* Karen's floor, Paul's telly, Charli's photos, Sophie's selfie, Jimmy's level */
.nh-mat { position: relative; width: 280px; height: 150px; border-radius: 14px; background: repeating-linear-gradient(90deg, #8a5a2b 0 6px, #7a4c22 6px 12px); border: 4px solid #5a3818; display: flex; align-items: center; justify-content: center; font: 900 22px var(--fh); color: #f6deb0; letter-spacing: 0.1em; touch-action: none; text-shadow: 0 2px 0 #3b220c; overflow: hidden; }
.nh-mat i { position: absolute; font-style: normal; font-size: 30px; transition: opacity 0.3s; }
.nh-floor { position: relative; width: 290px; height: 200px; border-radius: 14px; background: repeating-linear-gradient(0deg, #d9c9a6 0 24px, #cdbb95 24px 26px), #d9c9a6; border: 3px solid #b19d78; touch-action: none; }
.nh-floor button { position: absolute; width: 58px; height: 46px; border: 0; padding: 0; border-radius: 50% 44% 52% 40%; background: radial-gradient(circle at 40% 40%, #7a4a1c, #4a2a0c); box-shadow: 0 0 0 4px rgba(90,50,20,0.3); transition: opacity 0.35s, transform 0.35s; }
.nh-floor button.gone { opacity: 0; transform: scale(0.3); pointer-events: none; }
.nh-tv { font-size: 60px; line-height: 1; }
.nh-hold { width: 170px; height: 170px; border-radius: 50%; border: 5px solid #fff; background: radial-gradient(circle at 40% 35%, #ffd27a, #e08a12); color: #3b2108; font: 900 18px/1.15 var(--fh); box-shadow: 0 8px 22px rgba(0,0,0,0.45); touch-action: none; }
.nh-hold.on { background: radial-gradient(circle at 40% 35%, #8af0b0, #22a35a); transform: scale(0.96); }
.nh-pics { position: relative; width: 290px; height: 210px; border-radius: 14px; overflow: hidden; touch-action: pan-y; background: #000; }
.nh-pics .sl { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; transition: transform 0.35s cubic-bezier(.3,1.2,.5,1); font-size: 80px; }
.nh-pics .sl em { position: absolute; left: 0; right: 0; bottom: 0; padding: 8px 10px; font: 800 13px/1.3 var(--fh); font-style: normal; background: linear-gradient(0deg, rgba(0,0,0,0.7), transparent); color: #fff; text-align: left; }
.nh-dots { display: flex; gap: 6px; } .nh-dots i { width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,0.3); } .nh-dots i.on { background: #fff; }
.nh-cam { position: relative; width: 280px; height: 230px; border-radius: 16px; overflow: hidden; background: linear-gradient(160deg, #3b4a7a, #1a2040); display: flex; align-items: center; justify-content: center; gap: 4px; }
.nh-cam img { width: 110px; height: 110px; border-radius: 50%; object-fit: cover; border: 3px solid #fff; background: #ffd27a; }
.nh-cam .cn { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font: 900 90px var(--fh); text-shadow: 0 4px 12px rgba(0,0,0,0.6); }
.nh-cam .fl { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; transition: opacity 0.5s; }
.nh-cam .cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 6px; font: 800 12px var(--fh); text-align: center; background: rgba(255,255,255,0.92); color: #222; }
.nh-cam .pz { position: absolute; top: 8px; right: 10px; font-size: 34px; }
.nh-poses { display: flex; gap: 10px; } .nh-poses button { width: 60px; height: 60px; border-radius: 50%; border: 3px solid #fff; background: rgba(255,255,255,0.15); font-size: 28px; }
.nh-gb { width: 300px; border-radius: 22px; padding: 12px; box-sizing: border-box; background: linear-gradient(180deg, #4a4f5a, #2b2e36); box-shadow: inset 0 2px 0 rgba(255,255,255,0.15), 0 10px 22px rgba(0,0,0,0.5); display: flex; align-items: center; gap: 10px; }
.nh-gb .gs { flex: 1; height: 120px; border-radius: 8px; background: #9bbc0f; position: relative; overflow: hidden; border: 3px solid #1d2a07; }
.nh-gb .gs .gp { position: absolute; left: 8px; right: 8px; bottom: 10px; height: 12px; border: 2px solid #0f380f; border-radius: 3px; } .nh-gb .gs .gp i { display: block; height: 100%; width: 0; background: #0f380f; }
.nh-gb .gs .gh { position: absolute; left: 10px; bottom: 30px; font-size: 26px; transition: left 0.1s linear; } .nh-gb .gs .gt { position: absolute; top: 6px; left: 0; right: 0; text-align: center; font: 900 12px monospace; color: #0f380f; }
.nh-gb .bt { display: flex; flex-direction: column; gap: 10px; } .nh-gb .bt button { width: 56px; height: 56px; border-radius: 50%; border: 0; font: 900 20px var(--fb); color: #fff; box-shadow: 0 4px 0 rgba(0,0,0,0.4); touch-action: manipulation; }
.nh-gb .bt button:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,0.4); }
/* Teddy licking your face */
#nh-lick { position: absolute; inset: 0; pointer-events: none; overflow: hidden; background: radial-gradient(70% 60% at 50% 55%, rgba(255,240,245,0.2), rgba(255,200,220,0.55)); animation: nhfade 0.3s; }
#nh-lick .dg { position: absolute; left: 50%; top: 52%; transform: translate(-50%, -50%); font-size: min(62vw, 320px); line-height: 1; animation: nhbob 0.45s ease-in-out infinite; filter: drop-shadow(0 10px 24px rgba(0,0,0,0.35)); }
#nh-lick .tg { position: absolute; left: 50%; top: 58%; width: min(26vw, 130px); height: min(40vw, 200px); margin-left: calc(min(26vw, 130px) / -2); border-radius: 50% 50% 46% 46% / 30% 30% 70% 70%; background: linear-gradient(180deg, #ff7aa2, #ff4f86); box-shadow: inset 0 -12px 0 rgba(200,30,80,0.35); transform-origin: 50% 0; animation: nhlick 0.45s ease-in-out infinite; }
#nh-lick .tg::after { content: ''; position: absolute; left: 50%; top: 10%; bottom: 25%; width: 3px; margin-left: -1.5px; background: rgba(170,20,60,0.5); border-radius: 2px; }
#nh-lick .wd { position: absolute; font: 900 34px var(--fh); color: #ff4f86; text-shadow: 0 3px 0 #fff, 0 0 12px #fff; animation: nhpop 0.9s ease-out infinite; }
#nh-lick .ht { position: absolute; font-size: 34px; animation: nhup 1.4s ease-out infinite; }
#nh-lick .wet { position: absolute; border-radius: 50%; background: radial-gradient(circle at 35% 35%, rgba(255,255,255,0.9), rgba(200,230,255,0.25) 50%, transparent 70%); }
@keyframes nhbob { 50% { transform: translate(-50%, -54%) rotate(4deg); } }
@keyframes nhlick { 0% { transform: translateY(-30%) scaleY(0.5); } 50% { transform: translateY(-62%) scaleY(1.15) rotate(6deg); } 100% { transform: translateY(-30%) scaleY(0.5); } }
@keyframes nhpop { from { transform: scale(0.4); opacity: 1; } to { transform: scale(1.3) translateY(-30px); opacity: 0; } }
@keyframes nhup { from { transform: translateY(0) scale(0.6); opacity: 1; } to { transform: translateY(-120px) scale(1.2); opacity: 0; } }
@media (min-width: 700px) { #nh-dz { align-items: center; justify-content: flex-end; padding-right: max(24px, env(safe-area-inset-right)); } }
@media (orientation: landscape) and (max-height: 540px) { #nh-dz .cd { width: min(620px, 100%); } #nh-dz .bd { flex-direction: row; justify-content: center; flex-wrap: wrap; } .ph { transform: scale(0.78); margin: -46px -26px; } #nh-act { bottom: max(120px, calc(env(safe-area-inset-bottom) + 110px)); } }
`;
const ARROW_SVG = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2 L21 20 L12 15.5 L3 20 Z" fill="#fff" stroke="rgba(0,0,0,0.35)" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const who = (id) => id === 'joan' ? 'Nan' : id === 'teddy' ? 'Teddy' : (FAMILY[id] || {}).name || id;
const faceURL = (id) => `./assets/faces/${id}.png`;
const faceImg = (id, cls = '') => `<img class="${cls}" src="${faceURL(id)}" alt="" onerror="this.replaceWith(document.createTextNode('${(FAMILY[id] && FAMILY[id].emoji) || '🙂'}'))">`;

class NhUI {
  constructor(M) {
    this.M = M;
    if (!document.getElementById('nh-css')) { const s = document.createElement('style'); s.id = 'nh-css'; s.textContent = CSS; document.head.appendChild(s); }
    const host = document.getElementById('hud') || document.body, root = this.root = document.createElement('div'); root.id = 'nh';
    root.innerHTML = `<div id="nh-bar"><div class="tr"><i class="fi"></i>${[0.35, 0.62, 0.86].map(x => `<i class="tk" style="left:${x * 100}%"></i>`).join('')}<span class="ti">⏱ 0:00</span>
        <div class="fc"><div class="im">${faceImg('joan')}</div><span class="st">PECKISH</span></div></div></div>
      <div id="nh-gps"><div class="mn"><div class="ar"><i>${ARROW_SVG}</i></div><div class="tx"><div class="l1"></div><div class="l2"></div></div></div><div class="l3"></div></div>
      <div id="nh-want"></div><div id="nh-dzb" hidden></div><button id="nh-act" hidden></button><div id="nh-lick" hidden></div><div id="nh-dz" hidden></div>`;
    host.prepend(root);      // (first in the HUD: the pause menu and the results card stay on top of it)
    const q = (s) => root.querySelector(s);
    this.el = { bar: q('#nh-bar'), fill: q('#nh-bar .fi'), face: q('#nh-bar .fc'), stage: q('#nh-bar .st'), time: q('#nh-bar .ti'), gps: q('#nh-gps'), arrow: q('#nh-gps .ar i'), l1: q('#nh-gps .l1'), l2: q('#nh-gps .l2'), l3: q('#nh-gps .l3'),
      want: q('#nh-want'), dzb: q('#nh-dzb'), act: q('#nh-act'), lick: q('#nh-lick'), dz: q('#nh-dz') };
    this.el.act.addEventListener('click', (e) => { e.stopPropagation(); this.onAct && this.onAct(); });
    for (const k of ['act', 'dz']) for (const ev of ['pointerdown', 'touchstart', 'mousedown']) this.el[k].addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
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
    let ch = this.set(this.el.l1, 'l1', l1); ch = this.set(this.el.l2, 'l2', l2) || ch; ch = this.set(this.el.l3, 'l3', l3, 'innerHTML') || ch;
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
  banner(html) { const b = this.el.dzb; if (!html) { if (!b.hidden) b.hidden = true; this.cache.dzb = null; return; } if (this.cache.dzb !== html) { this.cache.dzb = html; b.innerHTML = html; } b.hidden = false; this.place(b); }
  action(text, fn) { const a = this.el.act; if (!text) { if (!a.hidden) a.hidden = true; this.onAct = null; this.cache.act = null; return; } this.onAct = fn; if (this.cache.act !== text) { this.cache.act = text; a.textContent = text; } a.hidden = false; }
  dispose() { clearTimeout(this.wantT); this.root.remove(); document.body.classList.remove('nh-on', 'nh-modal'); }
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
class Markers {
  constructor(g) {
    this.g = g; this.t = 0; const root = this.root = new THREE.Group(); g.scene.add(root);
    const gold = (o = 1, dt = true) => new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: o, depthWrite: false, depthTest: dt, fog: false });
    const arrow = this.arrow = new THREE.Group();
    const hd = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.2, 24), gold(0.95, false)); hd.rotation.x = Math.PI; hd.position.y = 0.1;
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 16), gold(0.95, false)); sh.position.y = 0.27;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); halo.scale.setScalar(0.42); halo.position.y = 0.04; halo.material.opacity = 0.7;
    for (const m of [hd, sh, halo]) { m.renderOrder = 30; arrow.add(m); }
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 2.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd060, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    this.beam.position.y = 1.1; this.beam.renderOrder = 13; arrow.add(this.beam);
    this.tag = labelSprite('NAN WANTS THIS', { h: 0.1, depthTest: false }); this.tag.position.y = 0.52; this.tag.renderOrder = 31; arrow.add(this.tag);
    root.add(arrow); arrow.visible = false;
    const ring = this.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), gold(0.85)); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 12;
    this.nanTag = labelSprite('GIVE IT TO NAN!', { h: 0.12, depthTest: false }); this.nanTag.renderOrder = 31;
    this.nan = new THREE.Group(); this.nan.add(ring, this.nanTag); this.nan.visible = false; root.add(this.nan);
    // what she wants, in a thought bubble over her head
    this.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false })); this.bubble.scale.set(0.34, 0.3, 1); this.bubble.renderOrder = 14; this.bubble.visible = false; root.add(this.bubble); this.bubbleFor = null;
    // steam out of her ears when she's really cross
    this.steam = []; for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0, fog: false })); s.renderOrder = 13; s.visible = false; s.userData.t = i / 8; root.add(s); this.steam.push(s); }
  }
  setBubble(type) {
    if (this.bubbleFor === type) return; this.bubbleFor = type; const m = this.bubble.material; if (m.map) m.map.dispose();
    m.map = canvasTex(256, 224, (g) => { g.fillStyle = '#fff'; g.strokeStyle = '#5a2a14'; g.lineWidth = 6;
      for (const [x, y, r] of [[70, 200, 10], [92, 178, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
      g.beginPath(); g.ellipse(140, 92, 106, 80, 0, 0, 7); g.fill(); g.stroke(); g.font = '96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(EMOJI[type] || '🍫', 140, 96); });
    m.needsUpdate = true;
  }
  update(dt, { tgt, holdingEdible, holdingWanted, nan, want, v, showBubble }) {
    const p = this.g.player; this.t += dt;
    this.arrow.visible = !!tgt && !(this.g.renderer.xr.isPresenting && this.g.vr);      // (the headset has a sign instead: vrhouse.js)
    if (tgt) { const bob = Math.sin(this.t * 4) * 0.04; this.arrow.position.set(tgt.x, tgt.y + 0.1 + bob, tgt.z); this.arrow.rotation.y += dt * 2;
      const d = _v.set(tgt.x, tgt.y, tgt.z).distanceTo(p.head); this.arrow.scale.setScalar(clamp(0.7 + d * 0.12, 0.8, 2)); this.beam.visible = d > 1.5; this.tag.visible = d < 6 && !this.g.renderer.xr.isPresenting; if (this.g.renderer.xr.isPresenting) this.beam.visible = false; }
    this.nan.visible = !!(holdingEdible && nan);
    if (nan) { const hp = nan.headPos(_w);
      if (this.nan.visible) { const rt = nan.rag.root, fy = floorY(this.g.room, rt.x, rt.z); this.nan.position.set(rt.x, 0, rt.z); this.ring.position.y = fy + 0.02; this.ring.scale.setScalar(1 + 0.08 * Math.sin(this.t * 5));
        this.ring.material.color.set(holdingWanted ? 0xffc83a : 0xffffff); this.nanTag.position.y = hp.y + 0.62; this.nanTag.visible = hp.distanceTo(p.head) > 1.0 && !this.g.renderer.xr.isPresenting; }
      this.bubble.visible = !!(showBubble && want) && !this.g.renderer.xr.isPresenting; if (this.bubble.visible) { this.setBubble(want); this.bubble.position.set(hp.x + 0.18, hp.y + 0.42 + Math.sin(this.t * 2) * 0.02, hp.z); }
      const cross = v >= 0.62, k = v >= 0.86 ? 1.8 : 1;
      for (let i = 0; i < this.steam.length; i++) { const s = this.steam[i], u = s.userData; u.t = (u.t + dt * 0.9 * k) % 1; s.visible = cross;
        if (!cross) continue; const side = i % 2 ? 1 : -1, yaw = nan.rag.yaw, cx = Math.cos(yaw), sx = Math.sin(yaw);
        s.position.set(hp.x + cx * side * (0.1 + u.t * 0.12), hp.y + 0.04 + u.t * 0.35, hp.z - sx * side * (0.1 + u.t * 0.12)); s.scale.setScalar(0.05 + u.t * 0.14); s.material.opacity = 0.75 * Math.sin(u.t * Math.PI); }
    } else { this.bubble.visible = false; for (const s of this.steam) s.visible = false; }
  }
  // the cupboard / drawer / fridge door to open: a glowing gold outline round it, pulsing, and a glow on its handle
  door(dt, e) {
    if (!this.dOut) { this.dOut = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffd040, transparent: true, depthTest: false, fog: false }));
      this.dOut.renderOrder = 33; this.dGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); this.dGlow.renderOrder = 33;
      this.dTag = labelSprite('OPEN ME!', { h: 0.08, depthTest: false }); this.dTag.renderOrder = 34;
      this.dFill = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: 0.2, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })); this.dFill.renderOrder = 32;
      this.root.add(this.dOut, this.dFill, this.dGlow, this.dTag); }
    const on = !!e; this.dOut.visible = this.dFill.visible = this.dGlow.visible = this.dTag.visible = on; if (!on) return;
    const b = e.box, k = 0.6 + 0.4 * Math.sin(this.t * 6); b.getCenter(this.dOut.position); b.getSize(this.dOut.scale).addScalar(0.03);
    this.dOut.material.opacity = k; const open = e.d.isOpen; this.dOut.material.color.set(open ? 0x7dff9a : 0xffd040);
    this.dFill.position.copy(this.dOut.position); this.dFill.scale.copy(this.dOut.scale); this.dFill.material.opacity = (open ? 0.08 : 0.22) * k; this.dFill.material.color.set(open ? 0x7dff9a : 0xffc83a);
    const h = e.d.handle ? e.d.handle() : e.c; this.dGlow.position.copy(h); this.dGlow.scale.setScalar(0.18 + 0.08 * k); this.dGlow.material.opacity = 0.8 * k;
    this.dTag.position.set(e.c.x + e.out.x * 0.1, b.max.y + 0.12, e.c.z + e.out.z * 0.1); this.dTag.visible = !open;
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

// ---------------------------------------------------------------- DISTRACTIONS
// Each is a person (or Teddy) and a task. They appear in front of you (blinkTo: Ronnie Simulator's attackers' way of
// arriving), play their moves, show their card, and you're stood still until it's sorted (the fetch ones: Teddy, the
// stick: you go and get it, with the GPS). In the headset (no page) the on-screen tasks are a chat you stand and listen to.
const DZ = {
  joan: { tl: "FIX NAN'S PHONE!", icon: '📱', title: 'Help me with my phone, darling!', kicker: "NAN'S PHONE", task: 'phone', moves: ['nanPhone', 'nh_plead', 'nh_lookround'],
    say: ["It's gone all funny again, darling. I only pressed one button!", 'Tommy usually does this for me. Can you have a look, my love?', "Ooh, it's done the thing again. Can you fix it, sweetheart?"],
    meSay: { tommy: 'Tommy! My favourite helpdesk! It\'s gone funny again.' },
    chat: ['Karen says it\'s "user error". What\'s that, darling?', 'Tommy set it up for me. He\'s ever so clever.', "I don't know what I did. I was only looking at the bingo."], thanks: ['Ooh, you\'re a genius! Just like Tommy.', 'Thank you, darling. I\'ll ring you when it does it again.'] },
  tommy: { tl: "FIX NAN'S PHONE!", icon: '📱', title: "Nan's phone's doing the thing again", kicker: 'TOMMY · THE HELPDESK', task: 'phone', moves: ['scroll', 'scratch', 'nh_plead'],
    say: ["Nan's phone's doing the thing again. You do it, I've done it nine times today!", "Helpdesk's closed for Christmas. You're on Nan's phone duty."], chat: ['Have you tried turning it off and on again?', 'Honestly, I should be charging her for this.'], thanks: ['Legend. Same time tomorrow?', 'Ticket closed. Nice work.'] },
  lisa: { tl: "FIND TEDDY & CLIP HIS LEAD!", icon: '🦮', title: "Teddy's run off!", kicker: "LISA · TEDDY'S MUM", task: 'teddyRun', moves: ['nh_plead', 'teddyCheck', 'point'],
    say: ["Teddy's run off! Help me find him and put his lead on!", "Where's Teddy gone? TEDDY! Can you find him and clip his lead on?"], chat: ['TEDDY! Come to Mummy!', "He's only little!"], thanks: ['Oh, my baby! Thank you! Come here, Teddy.', "There he is! Who's a naughty boy?"] },
  michael: { tl: "FETCH MICHAEL'S STICK!", icon: '🦯', title: "I've dropped my stick!", kicker: "MICHAEL · HIS STICK", task: 'stick', moves: ['point', 'nh_plead', 'scratch'],
    say: ["I've dropped my stick, can you grab it for me? It's gone over there somewhere.", 'Have you seen my stick? It was here a minute ago.'], chat: ["It's over there, look.", 'Ta. I\'d be lost without it.'], thanks: ['Ta, love. Couldn\'t do without that.', 'Lovely. Cheers, mate.'] },
  teddy: { tl: 'INCOMING POODLE!', icon: '🐩', title: 'TEDDY!', kicker: 'TEDDY · INCOMING', task: 'knock', moves: [], say: [], thanks: [] },
  karen: { tl: 'MOP UP THE MUD!', icon: '🧽', title: "You've tracked mud in!", kicker: 'KAREN · HER FLOOR', task: 'mud', moves: ['nh_hips', 'point', 'wipe'],
    say: ["You've tracked mud in! Wipe your feet, I've only just done that floor!", 'Look at the state of my floor! Mop that up, quick.'], chat: ["I'm not getting involved. But wipe your feet.", "It's not my house but I've just done it!"], thanks: ['Thank you. Was that so hard?', 'Lovely. See? Spotless.'] },
  paul: { tl: 'HOLD THE STRING!', icon: '🧵', title: 'Hold this a sec!', kicker: 'PAUL · HANDYMAN', task: 'paul', moves: ['tinker', 'nh_hold', 'deals', 'point'],
    say: ['Hold this while I fix the telly with a bit of string. Don\'t let go!'], chat: ['Right. Bit of string, bit of tape. Job done.', "Trust me, I've done this before."], thanks: ['There you go. Good as new. Ish.', 'See? Told you. Right every time.'] },
  charli: { tl: 'SWIPE HER HOLIDAY SNAPS!', icon: '🏖️', title: 'You HAVE to see my holiday photos', kicker: 'CHARLI · HOLIDAY SNAPS', task: 'photos', moves: ['scroll', 'laugh', 'point'],
    say: ['You HAVE to see my holiday photos. I literally said we should go there and nobody listened.'], chat: ['I literally said that.', 'Wait, there\'s more.'], thanks: ['See? Literally the best holiday.', "I literally told everyone. Nobody listens."] },
  sophie: { tl: 'STRIKE A POSE!', icon: '📸', title: 'Selfie! Get in!', kicker: 'SOPHIE · GROUP CHAT', task: 'selfie', moves: ['selfie', 'wave', 'cheers'],
    say: ['Selfie! Get in, quick, it\'s for the girls\' group chat!', 'Oh my God, get in this selfie! The girls need to see Nan\'s.'], chat: ['Hold on, the light\'s better here.', 'One more!'], thanks: ['Cute! Going straight on the group chat.', 'Love it. You look amazing.'] },
  jimmy: { tl: 'MASH A + B!', icon: '🎮', title: 'Watch me do this level!', kicker: 'JIMMY · GAMER', task: 'mash', moves: ['handheld', 'clap', 'nh_cheer'],
    say: ['Watch me do this level! The kids at school can\'t get past it.', 'You have to see this. Help me beat this boss, quick!'], chat: ['Mash it! MASH IT!', 'The kids at school think I\'m a legend.'], thanks: ['GG! Told you.', 'Easy. Legend.'] },
};

// the phone's problems (Nan's, or Tommy handing you Nan's)
const PHONE = ['mute', 'bright', 'green', 'ads', 'caps', 'photos'];
const PHONE_NAN = { mute: "Karen's ringing and I can't hear a thing!", bright: "It's gone all black, darling!", green: "How do I ring Lisa back? There's all these buttons!", ads: "It keeps saying I've won a cruise!", caps: "Why is it SHOUTING at everyone?", photos: "I want to show you my photos and it's gone on the torch!" };
const PHONE_LINE = { mute: "UNMUTE NAN'S PHONE!", bright: 'TURN THE BRIGHTNESS UP!', green: 'TAP THE GREEN BUTTON!', ads: 'CLOSE ALL 5 ADS!', caps: 'TURN OFF CAPS LOCK!', photos: 'OPEN HER PHOTOS!' };
const PHONE_ICON = { mute: '🔇', bright: '☀️', green: '📞', ads: '❌', caps: '⇪', photos: '🖼️' };
const PHONE_TASK = { mute: 'Tap the speaker to turn the sound back on', bright: 'Slide the brightness right up', green: 'Find the GREEN call button', ads: 'Close all five pop-up ads (the ✕s)', caps: 'Turn off CAPS LOCK (the ⇪ key)', photos: "She's on the wrong app: go home (the bar at the bottom) and open Photos" };
const ADS = [['🎰 BINGO BONANZA! CLAIM NOW', '#ff4fa0'], ['🚢 YOU\'VE WON A CRUISE!*', '#2f7bff'], ['🧶 KNITTING DEALS NEAR YOU', '#9b59ff'], ['🧦 SOCKS 70% OFF', '#ff8a1f'], ['🍫 FREE CHOCOLATE?! (not really)', '#1fbf6a']];
const BARGAINS = ['48 batteries for a fiver. FORTY-EIGHT.', 'A drill, half price, still in the box. Well, a box.', 'Twelve rolls of parcel tape, ninety-nine p!', 'A sat nav for two quid. It only goes to Clacton.'];
const PICS = [['🏖️', 'linear-gradient(180deg,#7fd3ff,#ffe7a3 70%,#f2c86b)', 'Me in Tenerife. I literally said we should go.'], ['🍹', 'linear-gradient(160deg,#ff9a8b,#ff6a88 60%,#ff99ac)', 'The cocktail I told everyone to get.'],
  ['🎢', 'linear-gradient(180deg,#8ec5fc,#e0c3fc)', 'Me on the rollercoaster. Screaming.'], ['🌅', 'linear-gradient(180deg,#f83600,#f9d423)', 'The sunset. You had to be there.'], ['🐬', 'linear-gradient(180deg,#43c6ac,#191654)', 'A dolphin! Or a bin bag. Either way.']];

class Distraction {
  constructor(M, id) { this.M = M; this.g = M.g; this.id = id; this.spec = DZ[id]; this.c = id === 'teddy' ? null : M.g.who(id); this.t = 0; this.phase = 'intro'; this.blocks = true; this.ended = false; this.progress = 0; this.moveI = 0; this.chatT = rnd(5, 7); }
  get vr() { return this.g.renderer.xr.isPresenting; }
  get p() { return this.g.player; }
  begin() {
    const g = this.g, c = this.c, p = this.p, sp = this.spec; this.task = sp.task;
    if (this.vr && !['teddyRun', 'stick', 'knock'].includes(this.task)) this.task = 'listen';
    if (this.task === 'paul') { this.task = Math.random() < 0.55 ? 'hold' : 'bargain'; if (this.task === 'bargain') this.spec = { ...sp, tl: 'NOD AT THE BARGAIN!', icon: '🏷️', title: 'Look at this bargain!', kicker: 'PAUL · BARGAIN HUNTER', say: ['Look at this bargain I got!'] }; }
    if (this.task === 'knock') return this.beginKnock();
    if (!c) return false;
    if (c.id === 'joan') return this.beginNan();
    // into their hands: off whatever they were doing, out of their seat
    const H = this.M.H; if (H) H.stop(c); if (g.life) g.life.release(c); c.seated = false; c.glide = null; c.state = 'idle'; c.stateT = 0; c.path = null; c.chase = null; c.walkGoal = null; c.active = false;
    const from = c.headPos(new THREE.Vector3());
    // ...and right in front of you, with a puff (Ronnie Simulator's attacks: blinkTo)
    if (!c.blinkTo(p.head, p.fwd, 1.2)) { const nav = g.room.nav; if (nav) { const k = nav.nearestFree(p.head.x + p.fwd.x * 1.2, p.head.z + p.fwd.z * 1.2); if (k >= 0) { const q = nav.center(k); c.rag.placeAt(q.x, q.y, Math.atan2(p.head.x - q.x, p.head.z - q.y)); } } }
    const to = c.headPos(new THREE.Vector3()); this.M.puff(from); this.M.puff(to);
    g.sfx('ph_poof', to, 0.8); g.sfx('attack_in', null, 0.6);
    p.faceToward && p.faceToward(c.pos.x, c.pos.z, 0.45);
    const meLine = this.spec.meSay && this.spec.meSay[g.me]; this.lastLine = meLine || pick(this.spec.say); c.say(this.lastLine, 5);
    if (H) H.start(c, Math.random() < 0.5 ? 'wave' : 'nh_beckon');
    this.introT = 0.7; this.blocks = !['teddyRun', 'stick'].includes(this.task);
    return true;
  }
  // Nan doesn't get up (she never moves in this game): she calls you from her seat, and the card's her
  beginNan() {
    const g = this.g, c = this.c, H = this.M.H; c.habitT = 99;
    this.lastLine = (this.spec.meSay && this.spec.meSay[g.me]) || pick(this.spec.say); c.say(this.lastLine, 5);
    g.sfx('attack_in', null, 0.6); g.sfx('notify', null, 0.6); if (H) H.start(c, 'nh_plead');
    this.introT = 0.5; this.blocks = true; return true;
  }
  // the card: who, what, and the task (or "on it!" for the fetch ones)
  card(body = '', foot = '', { ok = null, task = null, icon = null } = {}) {
    const ui = this.M.ui, f = FAMILY[this.id] || {}, sp = this.spec, el = ui.el.dz;
    const pc = this.id === 'teddy' ? '#ff8fb8' : f.color ? '#' + new THREE.Color(f.color).getHexString() : '#ffd27a';
    const big = task || this.taskLine || sp.tl || sp.title, ic = icon || this.icon || sp.icon || '❗';
    el.innerHTML = `<div class="cd" style="--pc:${pc}"><div class="hd"><div class="pf">${this.id === 'teddy' ? '🐩' : faceImg(this.id)}</div><div class="hx"><div class="kk">${esc(who(this.id))}</div><div class="tk">${esc(big)}</div></div><div class="ic">${ic}</div></div>
      ${this.line ? `<div class="sy">${esc(this.line)}</div>` : ''}<div class="bd">${body}</div>${foot ? `<div class="ft">${foot}</div>` : ''}${ok ? `<div class="bd"><button class="ok" data-ok>${esc(ok)}</button></div>` : ''}<div class="pr"><i></i></div></div>`;
    el.hidden = false; this.cardEl = el.querySelector('.cd'); this.busy(true); this.M.hush();
    if (ok) el.querySelector('[data-ok]').onclick = () => this.onOk && this.onOk();
    return el.querySelector('.cd .bd');
  }
  hideCard() { const el = this.M.ui.el.dz; el.hidden = true; el.innerHTML = ''; this.cardEl = null; this.busy(false); }
  busy(on) { const t = this.g.touch; if (t && t.busy) t.busy(on); document.body.classList.toggle('nh-modal', on); }      // (the on-screen controls hide while a card's up, as they do for Ronnie Simulator's attacks)
  shake() { const c = this.cardEl; if (!c) return; c.classList.remove('nh-shake'); void c.offsetWidth; c.classList.add('nh-shake'); this.g.sfx('ph_wrong', null, 0.5); }
  personSay(t, pri = 4) { const sy = this.cardEl && this.cardEl.querySelector('.sy'); if (sy) { sy.textContent = t; this.line = t; return; } if (this.c) this.c.say(t, pri); }      // (a card's up: the words go in its bubble, not a second one over their head)
  setProgress(f) { this.progress = f; const b = this.M.ui.el.dz.querySelector('.pr i'); if (b) b.style.width = Math.round(clamp(f, 0, 1) * 100) + '%'; }
  // the task, once they've arrived
  startTask() {
    const sp = this.spec; this.line = this.lastLine || (sp.say.length ? pick(sp.say) : null);
    const fn = TASKS[this.task]; fn.start(this);
  }
  update(dt) {
    const g = this.g, c = this.c, p = this.p; this.t += dt;
    if (this.blocks && p.effect) p.effect('frozen', 0.25);      // (you can't get past them till it's sorted)
    if (c) {
      if (c.down) { this.finish(false, 'skip'); return; }
      if (c.id !== 'joan') c.faceYaw = Math.atan2(p.head.x - c.rag.root.x, p.head.z - c.rag.root.z); c.habitT = 99;
      const H = this.M.H; if (H && !c.habit && this.phase !== 'intro' && this.spec.moves.length && (this.moveT = (this.moveT || 0) - dt) <= 0) { this.moveT = rnd(0.6, 1.6); H.start(c, this.spec.moves[this.moveI++ % this.spec.moves.length]); }
      if ((this.chatT -= dt) <= 0 && this.spec.chat && this.phase === 'task') { this.chatT = rnd(6, 9); this.personSay(pick(this.spec.chat), 3); }
    }
    if (this.phase === 'intro') { if ((this.introT -= dt) <= 0) { this.phase = 'task'; this.startTask(); } return; }
    if (this.phase === 'done') { if ((this.doneT -= dt) <= 0) this.cleanup(); return; }
    TASKS[this.task].update && TASKS[this.task].update(this, dt);
    if (this.t > 75 && this.phase === 'task') this.finish(false, 'timeout');      // (nobody's stuck for ever)
  }
  // where the GPS should point while this is on (null: nowhere)
  target() { const T0 = TASKS[this.task]; return T0.target ? T0.target(this) : null; }
  finish(ok, why = '') {
    if (this.phase === 'done' || this.ended) return; this.phase = 'done'; this.doneT = this.cardEl ? 0.9 : 0.1; this.ok = ok;
    const g = this.g, ui = this.M.ui; ui.action(null); ui.banner(null);
    if (this.cardEl) { const d = document.createElement('div'); d.className = 'done'; const cols = ['#ff5a6e', '#ffd27a', '#5ad6ff', '#6cf09a', '#ffffff', '#c084fc'];
      d.innerHTML = `<b>${ok ? 'SORTED! ✔' : why === 'timeout' ? 'NEVER MIND!' : '👋'}</b>` + (ok ? Array.from({ length: 36 }, (_, i) => { const a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 170; return `<i style="--c:${cols[i % cols.length]};--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--d:${(0.8 + Math.random() * 0.6).toFixed(2)}s"></i>`; }).join('') : '');
      this.cardEl.appendChild(d); this.setProgress(ok ? 1 : this.progress); this.doneT = 1.1; }
    if (ok) { g.sfx('ding', null, 0.7); g.sfx('coin', null, 0.5); }
    if (this.c && this.spec.thanks.length) this.personSay(ok ? pick(this.spec.thanks) : 'Oh, never mind, I\'ll ask Tommy.', 4);
    if (this.c && ok && this.M.H) this.M.H.start(this.c, 'clap');
    TASKS[this.task].end && TASKS[this.task].end(this, ok);
  }
  cleanup() {
    if (this.ended) return; this.ended = true; this.hideCard(); const ui = this.M.ui; ui.action(null); ui.banner(null);
    TASKS[this.task] && TASKS[this.task].end && !this.endedTask && TASKS[this.task].end(this, false);
    const c = this.c; if (c) { c.faceYaw = null; c.habitT = rnd(6, 12); this.sendAway(c); if (c.id !== 'joan') { c.active = true; c.life = { k: 'none', until: 0 }; c.nextMove = rnd(2, 5); } }
    if (this.dzSprite) { this.g.scene.remove(this.dzSprite); this.dzSprite.material.map.dispose(); this.dzSprite = null; }
    this.M.dzEnded(this);
  }
  // done: they pop back off out of your way (Nan to her seat, everyone else somewhere else in the house), with a puff
  sendAway(c) {
    const g = this.g, p = this.p; if (c.id === 'joan' || c.down || c.rag.mode !== 'anim') return;      // (Nan never moved) const H = this.M.H; if (H) H.stop(c);
    const from = c.headPos(new THREE.Vector3()); let to = null;
    if (c.id === 'joan' && this.M.nan.seat) { const s = this.M.nan.seat; c.rag.placeAt(s.x, s.z, s.yaw); c.seated = true; to = true; this.M.nan.want = 'sit'; }
    else { const sp = (g.life && g.life.spots) || []; let best = null, bs = -1;
      for (let i = 0; i < 24 && sp.length; i++) { const q = pick(sp), d = Math.hypot(q.x - p.head.x, q.y - p.head.z); if (d < 4.5 || g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - q.x, o.rag.root.z - q.y) < 0.9)) continue; const sc = Math.min(d, 9) + Math.random() * 3; if (sc > bs) { bs = sc; best = q; } }
      if (best) { c.rag.placeAt(best.x, best.y, Math.random() * 6); to = true; } }
    if (to) { this.M.puff(from); c.bubble.visible = false; c.speakT = 0; }
  }
  beginKnock() {
    const g = this.g, td = g.teddy, p = this.p; if (!td) return false;
    // he appears a few strides in front of you, and he's coming at you
    const nav = g.room.nav, fx = p.fwd.x, fz = p.fwd.z, l = Math.hypot(fx, fz) || 1; let at = null;
    look: for (const d of [4.5, 3.5, 2.6]) for (const a of [0, 0.5, -0.5, 1, -1]) { const ca = Math.cos(a), sa = Math.sin(a), x = p.head.x + (fx / l * ca - fz / l * sa) * d, z = p.head.z + (fx / l * sa + fz / l * ca) * d;
      if (!nav) { at = { x, z }; break look; } const k = nav.idx(x, z); if (k >= 0 && nav.free[k] && nav.clear(_V2.set(p.head.x, p.head.z), _V2b.set(x, z))) { at = { x, z }; break look; } }
    if (!at) return false;
    this.M.puff(td.pos.clone().setY(td.pos.y + 0.25)); td.carriedBy = null; td.place(at.x, at.z); td.setMode('nhCharge'); this.M.puff(new THREE.Vector3(at.x, floorY(g.room, at.x, at.z) + 0.25, at.z));
    g.sfx('ph_poof', null, 0.7); g.sfx('bark', td.pos, 0.6); g.sfx('attack_in', null, 0.6);
    p.faceToward && p.faceToward(at.x, at.z, 0.35);
    this.introT = 0.2; this.blocks = true; this.task = 'knock'; return true;
  }
}

// the tasks: start(dz) builds it (the card's body), update(dz, dt), target(dz) for the GPS, end(dz, ok)
const TASKS = {
  // ------------------------------------------------ Nan's phone (and Tommy passing it to you)
  phone: {
    start(dz) {
      const kind = dz.phoneKind = pick(PHONE), nan = dz.g.who('joan'), sayer = dz.id === 'joan' ? dz.c : nan; dz.taskLine = PHONE_LINE[kind]; dz.icon = PHONE_ICON[kind];
      const body = dz.card(`<div class="ph"><div class="sc"><div class="nt"></div><div class="sb"><span>12:41</span><span>📶 🔋</span></div><div class="ap"></div></div></div>`, `📱 ${PHONE_TASK[kind]}`);
      const sc = body.querySelector('.sc'), ap = body.querySelector('.ap'); dz.sayer = sayer;
      const ok = () => { dz.g.sfx('unlock', null, 0.6); later(() => dz.finish(true), 500); };
      const no = (t) => { dz.shake(); if (sayer && t) sayer.say(t, 4); };
      if (sayer && sayer !== dz.c) later(() => sayer.say(PHONE_NAN[kind], 4), 900); else if (sayer) later(() => sayer.say(PHONE_NAN[kind], 5), 2200);
      switch (kind) {
        case 'mute': ap.innerHTML = `<h4>📞 Karen calling…</h4><p>Nan can't hear a thing!</p><button class="big">🔇</button><p style="margin-top:12px">tap the speaker</p>`;
          ap.querySelector('.big').onclick = (e) => { e.currentTarget.textContent = '🔊'; ok(); }; break;
        case 'bright': ap.innerHTML = `<h4>🖼️ Photos</h4><p>Nan's grandchildren, all looking lovely</p><div style="font-size:60px">👪</div><p>☀️ Brightness</p><input type="range" min="0" max="100" value="0">`;
          { const dk = document.createElement('div'); dk.className = 'dk'; dk.style.opacity = '0.94'; sc.appendChild(dk); const rg = ap.querySelector('input'); dk.style.pointerEvents = 'none'; rg.style.position = 'relative'; rg.style.zIndex = 2;
            rg.oninput = () => { dk.style.opacity = String(0.94 * (1 - rg.value / 100)); if (+rg.value >= 88 && !dz.okd) { dz.okd = true; ok(); } }; } break;
        case 'green': { const btns = [['#e74c3c', '📵', 'That\'s the red one, darling!'], ['#7f8c8d', '✱', "That's the star. What does the star do?"], ['#3498db', '💬', "No, that's the messages, love."], ['#2ecc71', '📞', null]].sort(() => Math.random() - 0.5);
          ap.innerHTML = `<h4>Lisa</h4><p>📱 07700 900123</p><div style="font-size:54px">${faceImg('lisa').replace('<img', '<img style="width:84px;height:84px;border-radius:50%;object-fit:cover"')}</div><div class="rowb">${btns.map((b, i) => `<button class="cb" data-i="${i}" style="background:${b[0]}">${b[1]}</button>`).join('')}</div>`;
          ap.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const x = btns[+b.dataset.i]; if (!x[2]) { b.textContent = '☎️'; ok(); } else no(x[2]); }); break; }
        case 'ads': { ap.innerHTML = `<h4>🎱 Bingo</h4><p>Loading your numbers…</p>`; let left = ADS.length;
          ADS.forEach(([t, col], i) => { const a = document.createElement('div'); a.className = 'ad'; a.style.background = col; a.style.left = (10 + Math.random() * 40) + 'px'; a.style.top = (60 + i * 52 + Math.random() * 10) + 'px'; a.style.transform = `rotate(${rnd(-8, 8).toFixed(1)}deg)`;
            a.innerHTML = `${esc(t)}<button>✕</button>`; a.onclick = (e) => { if (e.target.tagName !== 'BUTTON') no('No, don\'t press the advert, darling!'); }; a.querySelector('button').onclick = (e) => { e.stopPropagation(); a.remove(); dz.g.sfx('pop', null, 0.5); if (--left <= 0) ok(); }; sc.appendChild(a); }); break; }
        case 'caps': { ap.innerHTML = `<h4>💬 Family group</h4><div class="msg" data-m>HAPPY CHRISTMAS LOVE NAN XXX</div>`;
          const kb = document.createElement('div'); kb.className = 'kb'; kb.innerHTML = 'QWERTYUIOP'.split('').map(k => `<button>${k}</button>`).join('') + '<button class="cap" data-c>⇪ CAPS</button><button>␣</button><button>↵</button>'; sc.appendChild(kb);
          kb.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.c !== undefined) { ap.querySelector('[data-m]').textContent = 'Happy Christmas, love Nan xxx'; b.classList.remove('cap'); ok(); } else no('Ooh, it\'s put a letter in!'); }); break; }
        case 'photos': {
          const apps = [['🧮', 'Calculator'], ['🔦', 'Torch'], ['☁️', 'Weather'], ['🎱', 'Bingo'], ['⚙️', 'Settings'], ['📷', 'Camera'], ['🖼️', 'Photos'], ['📻', 'Radio'], ['🗺️', 'Maps']].sort(() => Math.random() - 0.5);
          const torch = () => { ap.innerHTML = `<h4>🔦 Torch</h4><div style="font-size:90px;margin-top:20px;filter:drop-shadow(0 0 30px #fff)">💡</div><p>(she's been on the torch since Boxing Day)</p>`; };
          const home = () => { ap.innerHTML = `<div class="gr">${apps.map(([e, n]) => `<button data-a="${n}"><span>${e}</span>${n}</button>`).join('')}</div>`;
            ap.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (b.dataset.a === 'Photos') { ap.innerHTML = `<h4>🖼️ Photos</h4><div class="ph-ph">${['tommy', 'charli', 'karen', 'paul', 'lisa', 'michael', 'sophie', 'jimmy', 'joan'].map(i => `<img src="${faceURL(i)}" alt="">`).join('')}</div>`; ok(); } else no(b.dataset.a === 'Torch' ? 'Not the torch again!' : `No, that's the ${b.dataset.a.toLowerCase()}, darling.`); }); };
          torch(); const hb = document.createElement('button'); hb.className = 'hb'; hb.setAttribute('aria-label', 'Home'); hb.onclick = () => { if (!dz.homed) { dz.homed = true; home(); dz.g.sfx('tap', null, 0.4); } }; sc.appendChild(hb); break; }
      }
    },
  },
  // ------------------------------------------------ Karen: wipe your feet, or mop the spots
  mud: {
    start(dz) {
      const mat = Math.random() < 0.5; dz.line = mat ? "You've tracked mud in! Wipe your feet, I've only just done that floor!" : 'Look at the state of my floor! Mop those footprints up, quick.';
      if (dz.line !== dz.lastLine) dz.personSay(dz.line, 5);
      dz.taskLine = mat ? 'WIPE YOUR FEET!' : 'MOP UP THE MUD!'; dz.icon = mat ? '👣' : '🧽';
      if (mat) {
        const body = dz.card(`<div class="nh-mat">WELCOME<i style="left:20%;top:30%">👣</i><i style="left:62%;top:52%">👣</i></div>`, '👣 Rub your feet on the doormat (drag back and forth on it)');
        const mat = body.querySelector('.nh-mat'), prints = mat.querySelectorAll('i'); let rub = 0, last = null;
        const mv = (x) => { if (last != null) { rub += Math.abs(x - last); dz.setProgress(rub / 1400); prints.forEach(p => p.style.opacity = String(1 - Math.min(1, rub / 1400))); if (Math.random() < 0.08) dz.g.sfx('wipe', null, 0.4); if (rub >= 1400 && !dz.okd) { dz.okd = true; dz.finish(true); } } last = x; };
        mat.addEventListener('pointerdown', (e) => { last = e.clientX; mat.setPointerCapture && mat.setPointerCapture(e.pointerId); });
        mat.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') mv(e.clientX); }); mat.addEventListener('pointerup', () => { last = null; });
      } else {
        const N = 5, spots = Array.from({ length: N }, (_, i) => ({ x: 10 + (i % 3) * 85 + rnd(0, 30), y: 12 + Math.floor(i / 3) * 90 + rnd(0, 40) }));
        const body = dz.card(`<div class="nh-floor">${spots.map((s, i) => `<button data-s="${i}" style="left:${s.x}px;top:${s.y}px" aria-label="mud"></button>`).join('')}</div>`, '🧽 Tap the muddy footprints to mop them up');
        let left = N; body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { b.classList.add('gone'); dz.g.sfx('mop', null, 0.5); dz.setProgress((N - --left) / N); if (left <= 0) dz.finish(true); });
      }
    },
  },
  // ------------------------------------------------ Paul: hold the string while he fixes the telly (3 s), or his bargains
  hold: {
    start(dz) {
      dz.line = "Hold this while I fix the telly with a bit of string. Don't let go!";
      const body = dz.card(`<div class="nh-tv">📺🧵</div><button class="nh-hold">HOLD IT<br>STILL!</button>`, '✋ Press and HOLD the button for 3 seconds (let go and it slips!)');
      const b = body.querySelector('.nh-hold'); dz.held = false; dz.holdT = 0;
      const on = (e) => { e.preventDefault(); dz.held = true; b.classList.add('on'); dz.g.sfx('ratchet', null, 0.4); }, off = () => { if (dz.held && dz.holdT < 3) { dz.personSay(pick(["Oi! I said don't let go!", 'Hold it STILL!']), 4); dz.shake(); } dz.held = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
      b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') on(e); }); b.addEventListener('keyup', off);
    },
    update(dz, dt) { if (dz.held) dz.holdT += dt; else dz.holdT = Math.max(0, dz.holdT - dt * 1.5); dz.setProgress(dz.holdT / 3); if (dz.holdT >= 3) dz.finish(true); },
  },
  bargain: {
    start(dz) { const b = pick(BARGAINS); dz.line = 'Look at this bargain I got! ' + b; dz.personSay(dz.line, 5); TASKS.listen.start(dz, `<div style="font-size:54px">🏷️</div><div style="font:900 15px var(--fh);text-align:center;max-width:280px">${esc(b)}</div>`, 'Nod along. He\'ll be done in a minute.', 6); },
    update(dz, dt) { TASKS.listen.update(dz, dt); },
  },
  // ------------------------------------------------ stand and listen (and every on-screen task, in the headset)
  listen: {
    start(dz, extra = '', foot = 'Stand and listen…', secs = 6) {
      dz.listenFor = secs; dz.listenT = 0;
      if (dz.vr) return;      // (in the headset: the countdown's on your panel)
      const body = dz.card(`${extra}<svg class="ring" viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" stroke-dasharray="314" stroke-dashoffset="314"/><text x="60" y="60">${secs}</text></svg>`, foot);
      dz.ringEl = body.querySelector('.fg'); dz.ringTx = body.querySelector('text');
    },
    update(dz, dt) {
      dz.listenT += dt; const f = dz.listenT / dz.listenFor; dz.setProgress(f); const left = Math.max(0, Math.ceil(dz.listenFor - dz.listenT));
      if (dz.ringEl) { dz.ringEl.setAttribute('stroke-dashoffset', String(Math.round(314 * (1 - clamp(f, 0, 1))))); if (dz.ringTx.textContent !== String(left)) dz.ringTx.textContent = String(left); }
      if (dz.dzSprite && dz.c) { dz.c.headPos(_v); dz.dzSprite.position.set(_v.x, _v.y + 1.0, _v.z); if (dz.lastLeft !== left) { dz.lastLeft = left; const s = labelSprite(`${(FAMILY[dz.id] || {}).name || ''}: LISTEN… ${left}s`, { h: 0.12, depthTest: false }); dz.dzSprite.material.map.dispose(); dz.dzSprite.material.map = s.material.map; dz.dzSprite.material.needsUpdate = true; } }
      if (f >= 1) dz.finish(true);
    },
  },
  // ------------------------------------------------ Charli's holiday photos: swipe through three
  photos: {
    start(dz) {
      const pics = PICS.slice().sort(() => Math.random() - 0.5).slice(0, 3); dz.pi = 0; dz.picT = 0;
      const body = dz.card(`<div class="nh-pics">${pics.map((p, i) => `<div class="sl" style="background:${p[1]};transform:translateX(${i * 100}%)">${p[0]}<em>${esc(p[2])}</em></div>`).join('')}</div><div class="nh-dots">${pics.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>`, '👉 Swipe (or tap NEXT) through all three', { ok: 'NEXT ▶' });
      const box = body.querySelector('.nh-pics'), sls = box.querySelectorAll('.sl'), dots = body.parentElement.querySelectorAll('.nh-dots i'), okb = body.parentElement.querySelector('[data-ok]'); okb.disabled = true;
      const go = () => { if (dz.picT < 1.1) { dz.personSay('Wait, look at this one properly!', 3); return; } dz.pi++; dz.picT = 0; dz.g.sfx('page_flip', null, 0.5); okb.disabled = true;
        if (dz.pi >= pics.length) { dz.finish(true); return; } sls.forEach((s, i) => s.style.transform = `translateX(${(i - dz.pi) * 100}%)`); dots.forEach((d, i) => d.classList.toggle('on', i === dz.pi)); if (dz.pi === pics.length - 1) okb.textContent = 'LOVELY! 👍'; };
      dz.onOk = go; dz.okb = okb;
      let x0 = null; box.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); box.addEventListener('pointerup', (e) => { if (x0 != null && x0 - e.clientX > 40) go(); x0 = null; });
    },
    update(dz, dt) { dz.setProgress(dz.pi / 3); dz.picT += dt; if (dz.okb && dz.okb.disabled && dz.picT >= 1.1) dz.okb.disabled = false; },
  },
  // ------------------------------------------------ Sophie's selfie: pick a pose, 3-2-1, flash
  selfie: {
    start(dz) {
      const me = dz.g.me, body = dz.card(`<div class="nh-cam">${faceImg('sophie')}${faceImg(me)}<div class="pz"></div><div class="cn"></div><div class="fl"></div></div><div class="nh-poses">${['✌️', '😜', '😘', '🤳'].map(e => `<button data-p="${e}">${e}</button>`).join('')}</div>`, '📸 Pick your pose!');
      dz.camEl = body.querySelector('.nh-cam'); dz.cnt = null;
      body.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (dz.cnt != null) return; dz.camEl.querySelector('.pz').textContent = b.dataset.p; dz.cnt = 3.2; body.querySelector('.nh-poses').style.visibility = 'hidden'; dz.personSay('Three, two, one... say Nan!', 4); });
    },
    update(dz, dt) {
      if (dz.cnt == null) return; dz.setProgress(dz.snapped ? 1 : 1 - Math.max(0, dz.cnt) / 3.2); if (dz.snapped) { if ((dz.snapT -= dt) <= 0) dz.finish(true); return; } const prev = Math.ceil(dz.cnt); dz.cnt -= dt; const n = Math.ceil(dz.cnt), cn = dz.camEl.querySelector('.cn');
      if (n !== prev && n > 0) { cn.textContent = String(n); dz.g.sfx('tick', null, 0.5); }
      if (dz.cnt <= 0 && !dz.snapped) { dz.snapped = true; cn.textContent = ''; const fl = dz.camEl.querySelector('.fl'); fl.style.transition = 'none'; fl.style.opacity = '1'; void fl.offsetWidth; fl.style.transition = ''; fl.style.opacity = '0';
        dz.g.sfx('shutter', null, 0.8); const cap = document.createElement('div'); cap.className = 'cap'; cap.textContent = `Sophie & ${(FAMILY[dz.g.me] || {}).name || 'me'} · Christmas at Nan's 🎄`; dz.camEl.appendChild(cap); dz.snapT = 1.4; }
    },
  },
  // ------------------------------------------------ Jimmy's level: mash A and B to fill the bar
  mash: {
    start(dz) {
      const body = dz.card(`<div class="nh-gb"><div class="gs"><div class="gt">LEVEL 7-4 · THE BOSS</div><div class="gh">🏃</div><div class="gp"><i></i></div></div><div class="bt"><button data-b style="background:#e8405a">A</button><button data-b style="background:#3a7bff">B</button></div></div>`, '🎮 MASH A and B to beat the level!');
      dz.pow = 0; dz.gbar = body.querySelector('.gp i'); dz.ghero = body.querySelector('.gh');
      body.querySelectorAll('[data-b]').forEach(b => b.addEventListener('pointerdown', (e) => { e.preventDefault(); dz.pow = Math.min(1, dz.pow + 0.065); dz.g.sfx('tap', null, 0.25); if (dz.pow >= 0.999 && !dz.won) { dz.won = true; dz.g.sfx('powerup', null, 0.6); dz.finish(true); } }));
    },
    update(dz, dt) { dz.pow = Math.max(0, dz.pow - dt * 0.1); dz.gbar.style.width = Math.round(dz.pow * 100) + '%'; dz.setProgress(dz.pow); dz.ghero.style.left = (10 + dz.pow * 150) + 'px';  },
  },
  // ------------------------------------------------ Lisa: Teddy's run off. Find him, clip his lead on, bring him back
  teddyRun: {
    start(dz) {
      const g = dz.g, td = g.teddy, room = g.room, p = dz.p; if (!td) { dz.finish(false, 'skip'); return; }
      // somewhere a good way off that you can get to
      const ok = (x, z) => (!g.life || g.life.allowed(x, z)) && !/road|street|green|drive|front|pool|prom/i.test(zoneAt(room, x, z) || '');
      const spots = (td.spots || []).filter(s => { const d = Math.hypot(s.x - p.head.x, s.y - p.head.z); return d > 6 && d < 17 && reachableNear(room, s.x, s.y, 0.4) && ok(s.x, s.y); });
      const s = spots.length ? pick(spots) : null; if (!s) { dz.finish(false, 'skip'); return; }
      td.carriedBy = null; td.setMode('nhRun'); dz.runTo = new THREE.Vector2(s.x, s.y); dz.stage = 'find';
      g.sfx('bark', td.pos, 0.6); dz.line = pick(dz.spec.say);
      dz.card('<div style="font-size:72px">🐩💨</div>', `He's run off ${esc(zoneAt(room, s.x, s.y) ? 'towards ' + zoneName(zoneAt(room, s.x, s.y)) : 'somewhere')}! Follow the GPS, then tap him (or press CLIP) to put his lead on.`, { ok: '👍 ON IT!' });
      dz.onOk = () => dz.hideCard(); dz.cardT = 6;
      // the lead: a red line from your hand to his collar, with a bit of a dip
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(10 * 3), 3));
      dz.lead = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xd0202a })); dz.lead.frustumCulled = false; dz.lead.visible = false; g.scene.add(dz.lead);
      dz.petWas = td.pet; td.pet = (from) => { if (dz.stage === 'find' && Math.hypot(td.x - p.head.x, td.z - p.head.z) < 2.4) { dz.clip(); return true; } return dz.petWas.call(td, from); };
      dz.clip = () => { if (dz.stage !== 'find') return; dz.stage = 'lead'; dz.lead.visible = true; g.sfx('unlock', td.pos, 0.6); g.sfx('bark', td.pos, 0.4); td.headPos(_v); _v.y += 0.12; td.heart(_v); td.happyT = 3;
        g.words.show('CLICK! LEAD ON!', _v.clone().add({ x: 0, y: 0.2, z: 0 }), '#ff5a8a', 0.16, 1.2); dz.hideCard(); };
    },
    update(dz, dt) {
      const g = dz.g, td = g.teddy, p = dz.p, ui = dz.M.ui; if (!td) return;
      if (dz.cardEl && (dz.cardT -= dt) <= 0) dz.hideCard();
      const dP = Math.hypot(td.x - p.head.x, td.z - p.head.z);
      if (dz.stage === 'find') {
        if (dP > 3 && Math.hypot(td.x - dz.runTo.x, td.z - dz.runTo.y) > 0.4 && dz.t < 12) td.goTo(dz.runTo.x, dz.runTo.y, 2.4, 0.25); else { td.stop(); td.face = td.faceV.set(p.head.x, p.head.z); }
        if (dz.vr && dP < 1.1) dz.clip();
        ui.banner(`<img src="${faceURL('lisa')}" alt="">🐩 Find Teddy and clip his lead on${dP < 2.4 ? ': tap him!' : ` · ${Math.round(dP)} m`}`);
        ui.action(!dz.vr && dP < 2.2 ? '🦮 CLIP THE LEAD ON' : null, () => dz.clip());
      } else if (dz.stage === 'lead') {
        // he trots along behind you
        const yaw = Math.atan2(p.fwd.x, p.fwd.z), bx = p.head.x - Math.sin(yaw) * 0.75 + Math.cos(yaw) * 0.3, bz = p.head.z - Math.cos(yaw) * 0.75 - Math.sin(yaw) * 0.3;
        if (Math.hypot(td.x - bx, td.z - bz) > 0.35) td.goTo(bx, bz, Math.hypot(td.x - bx, td.z - bz) > 2.5 ? 2.2 : 1.3, 0.25); else { td.stop(); td.face = td.faceV.set(p.head.x, p.head.z); }
        if (dP > 6) td.place(bx, bz);      // (he never gets left behind on the lead)
        const lisa = dz.c, dL = lisa ? Math.hypot(lisa.rag.root.x - p.head.x, lisa.rag.root.z - p.head.z) : 0;
        ui.banner(`<img src="${faceURL('lisa')}" alt="">🦮 Teddy's on his lead: take him back to Lisa · ${Math.round(dL)} m`); ui.action(null);
        if (dL < 1.9) { dz.finish(true); return; }
        // the lead
        const pos = dz.lead.geometry.attributes.position, cam = g.camera; cam.getWorldPosition(_v); cam.getWorldQuaternion(_q);
        const hand = dz.vr && p.hands[1] && p.hands[1].tracked ? _w.copy(p.hands[1].pos) : _w.set(0.22, -0.42, -0.35).applyQuaternion(_q).add(_v);
        td.headPos(_u); _u.y -= 0.1;
        for (let i = 0; i < 10; i++) { const s = i / 9, sag = Math.sin(s * Math.PI) * 0.18; pos.setXYZ(i, hand.x + (_u.x - hand.x) * s, hand.y + (_u.y - hand.y) * s - sag, hand.z + (_u.z - hand.z) * s); }
        pos.needsUpdate = true;
      }
    },
    target(dz) { const td = dz.g.teddy; if (!td) return null; if (dz.stage === 'find') return { x: td.x, y: floorY(dz.g.room, td.x, td.z) + 0.3, z: td.z, what: '🐩 Teddy', near: 1.6 }; const l = dz.c; return l ? { x: l.rag.root.x, y: l.headPos(_w).y, z: l.rag.root.z, what: '🛒 Lisa', near: 1.9 } : null; },
    end(dz, ok) { dz.endedTask = true; const td = dz.g.teddy; if (dz.lead) { dz.g.scene.remove(dz.lead); dz.lead.geometry.dispose(); dz.lead = null; } if (td) { if (dz.petWas) { td.pet = dz.petWas; dz.petWas = null; } if (td.mode === 'nhRun') td.setMode('follow'); if (ok) { td.headPos(_v); _v.y += 0.12; td.heart(_v); td.happyT = 4; } } },
  },
  // ------------------------------------------------ Michael: he's dropped his stick. Find it, pick it up, give it back
  stick: {
    start(dz) {
      const g = dz.g, c = dz.c, st = c && c.stick, room = g.room, nav = room.nav, p = dz.p; if (!st || st.mode === 'teddy') { dz.finish(false, 'skip'); return; }
      if (c.steady0 != null) c.steady = c.steady0;      // (if he'd left it stood somewhere: it's this one he's on about)
      // somewhere close by on the same floor that you can get to
      let spot = null; const cy = floorY(room, c.rag.root.x, c.rag.root.z);
      for (let i = 0; i < 40 && !spot; i++) { const a = Math.random() * Math.PI * 2, d = rnd(2.6, 5), x = c.rag.root.x + Math.cos(a) * d, z = c.rag.root.z + Math.sin(a) * d; if (!nav) { spot = { x, z, a }; break; }
        const k = nav.idx(x, z); if (k < 0 || !nav.free[k] || !reachableNear(room, x, z, 0.3) || Math.abs(floorY(room, x, z) - cy) > 0.2) continue; if (room.inRoam && !room.inRoam(x, z)) continue; spot = { x, z, a }; }
      if (!spot) { dz.finish(false, 'skip'); return; }
      st.mode = 'nhDrop'; dz.st = st; dz.stage = 'fly'; dz.flyT = 0; dz.from = st.mesh.position.clone(); dz.fromQ = st.mesh.quaternion.clone();
      const f = floorY(room, spot.x, spot.z), dx = Math.cos(spot.a + 1.2), dzz = Math.sin(spot.a + 1.2);
      dz.restA = new THREE.Vector3(spot.x - dx * st.len / 2, f + 0.014, spot.z - dzz * st.len / 2); dz.restB = new THREE.Vector3(spot.x + dx * st.len / 2, f + 0.014, spot.z + dzz * st.len / 2);
      st.orient(dz.restA, dz.restB, spot.a); dz.restQ = st.mesh.quaternion.clone(); st.mesh.quaternion.copy(dz.fromQ);
      dz.spot = spot; g.sfx('hit_wood', null, 0.5);
      dz.card('<div style="font-size:72px">🦯</div>', 'Follow the GPS to his stick, pick it up, and bring it back to him.', { ok: '👍 ON IT!' }); dz.onOk = () => dz.hideCard(); dz.cardT = 6;
      dz.grab = () => { if (dz.stage !== 'find') return; dz.stage = 'carry'; g.sfx('pickup', null, 0.6); dz.hideCard(); };
      dz.giveBack = () => { if (dz.stage !== 'carry') return; dz.stage = 'given'; st.startPickup(); dz.finish(true); };
    },
    update(dz, dt) {
      const g = dz.g, st = dz.st, p = dz.p, ui = dz.M.ui, c = dz.c; if (!st) return;
      if (dz.cardEl && (dz.cardT -= dt) <= 0) dz.hideCard();
      if (dz.stage === 'fly') { dz.flyT += dt; const k = Math.min(1, dz.flyT / 0.7), e = k * k * (3 - 2 * k); st.mesh.position.lerpVectors(dz.from, dz.restA, e); st.mesh.position.y += Math.sin(k * Math.PI) * 0.5; st.mesh.quaternion.slerpQuaternions(dz.fromQ, dz.restQ, e); st.setLen(st.len); if (k >= 1) { dz.stage = 'find'; g.sfx('hit_wood', dz.restA, 0.6); } }
      const sx = dz.spot.x, sz = dz.spot.z, dS = Math.hypot(sx - p.head.x, sz - p.head.z), dM = Math.hypot(c.rag.root.x - p.head.x, c.rag.root.z - p.head.z);
      if (dz.stage === 'find' || dz.stage === 'fly') {
        st.orient(dz.restA, dz.restB, dz.spot.a); st.setLen(st.len);
        ui.banner(`<img src="${faceURL('michael')}" alt="">🦯 Find Michael's stick${dS < 1.6 ? ': pick it up!' : ` · ${Math.round(dS)} m`}`);
        ui.action(!dz.vr && dz.stage === 'find' && dS < 1.6 ? '🦯 PICK UP THE STICK' : null, () => dz.grab());
        if (dz.vr && dS < 1.0) dz.grab();
      } else if (dz.stage === 'carry') {
        // in your right hand, down by your side
        const cam = g.camera; cam.getWorldPosition(_v); cam.getWorldQuaternion(_q);
        const hand = dz.vr && p.hands[1] && p.hands[1].tracked ? _w.copy(p.hands[1].pos) : _w.set(0.3, -0.36, -0.5).applyQuaternion(_q).add(_v);
        const yaw = Math.atan2(p.fwd.x, p.fwd.z); _u.set(hand.x + Math.sin(yaw) * 0.12, hand.y - st.len * 0.96, hand.z + Math.cos(yaw) * 0.12);
        st.orient(hand, _u, yaw); st.setLen(st.len);
        ui.banner(`<img src="${faceURL('michael')}" alt="">🦯 Got it! Take it back to Michael${dM < 1.8 ? ': give it to him!' : ` · ${Math.round(dM)} m`}`);
        ui.action(!dz.vr && dM < 1.8 ? '🦯 GIVE IT BACK' : null, () => dz.giveBack());
        if (dz.vr && dM < 1.2) dz.giveBack();
      }
    },
    target(dz) { if (!dz.spot) return null; if (dz.stage === 'carry') { const c = dz.c; return { x: c.rag.root.x, y: c.headPos(_w).y, z: c.rag.root.z, what: '✉️ Michael', near: 1.8 }; } return { x: dz.spot.x, y: floorY(dz.g.room, dz.spot.x, dz.spot.z) + 0.05, z: dz.spot.z, what: "🦯 Michael's stick", near: 1.6 }; },
    tap(dz, c) { if (c === dz.c && dz.stage === 'carry') { dz.giveBack(); return true; } return false; },
    end(dz, ok) { dz.endedTask = true; const st = dz.st; if (st && st.mode !== 'pickup' && st.mode !== 'hand') st.startPickup(); },
  },
  // ------------------------------------------------ Teddy bowls you over and licks your face
  knock: {
    start(dz) { dz.stage = 'charge'; dz.line = null; },
    update(dz, dt) {
      const g = dz.g, td = g.teddy, p = dz.p, ui = dz.M.ui; if (!td) { dz.finish(false); return; }
      if (dz.stage === 'charge') {
        td.goTo(p.head.x, p.head.z, 3.6, 0.2); if (Math.random() < dt * 3) g.sfx('bark', td.pos, 0.35);
        ui.banner(`<span style="font-size:26px">🐩</span> TEDDY'S COMING IN HOT!`);
        if (Math.hypot(td.x - p.head.x, td.z - p.head.z) < 0.72 || dz.t > 4.5) {
          dz.stage = 'down'; dz.downT = 0; td.stop(); td.setMode('nhLick'); g.sfx('tackle', null, 0.8); g.sfx('body_fall', null, 0.7);
          p.knockDown && p.knockDown({ x: p.head.x - td.x, z: p.head.z - td.z }, 2.6);
          if (!dz.vr) { const L = ui.el.lick; L.innerHTML = `<div class="dg">🐩</div><div class="tg"></div>${[[18, 28], [66, 20], [30, 70], [72, 64]].map(([x, y], i) => `<div class="wd" style="left:${x}%;top:${y}%;animation-delay:${i * 0.22}s">LICK!</div>`).join('')}${[[10, 80], [85, 75], [50, 85], [25, 50], [78, 40]].map(([x, y], i) => `<i class="ht" style="left:${x}%;top:${y}%;animation-delay:${i * 0.3}s">💗</i>`).join('')}${[[30, 40, 60], [58, 30, 40], [44, 60, 50]].map(([x, y, s]) => `<i class="wet" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px"></i>`).join('')}`; L.hidden = false; dz.busy(true); }
          ui.banner(`<span style="font-size:26px">🐩</span> Bowled over by Teddy! He's licking your face…`);
        }
      } else {
        dz.downT += dt; td.stop(); td.face = td.faceV.set(p.head.x, p.head.z); td.happyT = 2; td.petT = 0.5;
        if ((dz.lickT = (dz.lickT || 0) - dt) <= 0) { dz.lickT = 0.45; g.sfx('lick', null, 0.6); if (Math.random() < 0.5) { td.headPos(_v); _v.y += 0.12; td.heart(_v); } }
        if (dz.downT > 1.2 && !p.knock) { dz.finish(true); }
        if (dz.downT > 6) dz.finish(true);
      }
    },
    target(dz) { return null; },
    end(dz, ok) { dz.endedTask = true; const td = dz.g.teddy, L = dz.M.ui.el.lick; L.hidden = true; L.innerHTML = ''; dz.busy(false); if (td && (td.mode === 'nhCharge' || td.mode === 'nhLick')) td.setMode('follow'); },
  },
};

// ---------------------------------------------------------------- NAN: where she is and what she's doing
class NanMood {
  constructor(M) {
    this.M = M; this.g = M.g; this.nextT = 1.2; this.lineT = rnd(8, 11); this.last = []; const r = this.g.room;
    // where she sits all game: a seat picked at random each game, indoors, somewhere sensible (the lounge, the kitchen,
    // the dining room, the garden room), free and somewhere you can get to. She stays put the whole game
    const all = (this.g.seats && this.g.seats.list) || r.seats || [], ok = all.filter(q => q && isFinite(q.x) && !q.gone && FOOD_ZONES.test(roomAt(r, q.x, q.z) || '') && (!r.indoors || r.indoors(q.x, q.z)) && reachableNear(r, q.x + Math.sin(q.yaw || 0) * 0.6, q.z + Math.cos(q.yaw || 0) * 0.6, 0.6));
    this.seat = ok.length ? pick(ok) : (r.quiz && r.quiz.host) || null; this.seatChoices = ok.length;
  }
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
    if (this.seat && (!j.seated || j.glide || Math.hypot(j.rag.root.x - this.seat.x, j.rag.root.z - this.seat.z) > 0.08)) this.sitDown(j);
    else if (this.seat) j.faceYaw = this.seat.yaw || 0;
    const dz = this.M.dz; if (dz && dz.id === 'joan' && !dz.ended) return;
    if (j.down || j.rag.mode !== 'anim') return;
    // her lines: crosser and crosser
    const st = stageOf(v);
    if ((this.lineT -= dt) <= 0 && j.speakT <= 0) { this.lineT = [14, 11, 9, 7][st] + rnd(0, 4); const w = this.M.want; j.say(pick(NAN_LINES[st]).replace('{wa}', w ? aName(w) : 'a chocolate').replace('{w}', w ? nm(w) : 'chocolate'), 3); }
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
    this.hunger = { v: T.start, fed: 0 };      // (developer mode sets hunger.v)
    this.want = null; this.wantN = 0; this.supplyT = 0; this.dz = null; this.dzNext = T.dzFirst; this.bag = []; this.movesSeen = new Set(); this.dzLog = [];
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
      this.castWas = g.player.cast; g.player.cast = g.cast.filter(c => c !== j); }
    this.gateWas = Character.sayGate; Character.sayGate = (c) => this.sayGate(c) && (!this.gateWas || this.gateWas(c));
    this.pickWant(true);
    g.hud.toast(g.vr ? "Nan's hangry! Follow the lights to what she wants, then hold it to her mouth." : "🍫 Nan's HANGRY! Bring her what she wants (the GPS shows the way) and fill her right up to win.", 6);
  }
  dispose() {
    const g = this.g; this.ended = true;
    if (this.dz) { const d = this.dz; this.dz = null; d.cleanup(); }
    const j = this.joan; if (j && this.nanWas) { j.slap = this.nanWas.slap; j.hitBy = this.nanWas.hitBy; this.nanWas = null; }
    if (this.castWas) { g.player.cast = this.castWas; this.castWas = null; }
    if (this.gateWas !== undefined) { Character.sayGate = this.gateWas || null; this.gateWas = undefined; }
    this.ui && this.ui.dispose(); this.mk && this.mk.dispose();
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
    this.wantWhere = where;
    const say = () => { if (this.ended) return; const j = this.joan; if (j) j.say(pick([`Ooh, I could just go ${aName(w)} now, darling.`, `Is there ${aName(w)} going, sweetheart?`, `You know what I fancy? ${aName(w)[0].toUpperCase() + aName(w).slice(1)}.`]), 4);
      const q = this.wantItem ? this.itemPlace(this.wantItem) : pl;
      this.ui.showWant(EMOJI[w] || '🍫', `Nan wants ${aName(w)}!`, q ? `<b>${esc(q.room)}</b> · ${esc(q.text)}` : 'Have a look round the house', 5.5, true); this.g.sfx('notify', null, 0.6); };
    if (first) say(); else later(say, 1800);
  }
  // put one out: a spot that's far enough from the last two (another room, or 4 m+), clear of everything
  putOut(w) {
    const g = this.g, room = g.room, items = g.items, last = this.lastSpots || (this.lastSpots = []), r = (FOODS[w].radius || 0.04) * (FOODS[w].drink ? 1 : 1.6);
    const fixed = (room.fixedSpawns || []).filter(f => f.id === w && sensibleSpot(room, f.pos)).map(f => f.pos);
    const tables = FOODS[w].drink && !/prosecco|baileys|sherry/.test(w) ? [] : (room.spawns || []).filter(q => sensibleSpot(room, q));
    const pool = (fixed.length ? fixed : []).concat(tables), far = (q) => last.every(l => Math.hypot(l.x - q.x, l.z - q.z) > 0.5) && (!last.length || roomAt(room, q.x, q.z) !== last[last.length - 1].room || Math.hypot(q.x - last[last.length - 1].x, q.z - last[last.length - 1].z) > 4);
    const clear = (q) => { g.__fixedOK = fixed.includes(q); const b = spotBlocked(g, q, r, null, false); g.__fixedOK = false; return !b; };      // (no prop or detail in the way: food there just makes way)
    let opts = pool.filter(q => far(q) && clear(q)); if (!opts.length) opts = pool.filter(far); if (!opts.length) opts = pool.filter(q => last.every(l => Math.hypot(l.x - q.x, l.z - q.z) > 0.5)); if (!opts.length) opts = pool;
    if (!opts.length) { this.wantItem = null; return null; }
    // a drink in its fridge if it lives in one (most of the time), else a table / worktop
    const fr = opts.filter(q => fixed.includes(q)), at = (fr.length && (Math.random() < 0.75 || opts.length === fr.length) ? pick(fr) : pick(opts.filter(q => !fixed.includes(q)).length ? opts.filter(q => !fixed.includes(q)) : opts)).clone();
    // clear the spot: whatever's sat right on it (the Christmas spread) makes way
    for (const o of items.items.slice()) if (!o.dead && !o.heldBy && o.pos.distanceTo(at) < Math.max(0.12, r + o.radius)) { items.remove(o); items.queueRespawn(o.type, 8); }
    keepSpawn = true; let it; try { it = items.spawn(w, at); } finally { keepSpawn = false; } this.wantItem = it;
    for (const o of items.items.slice()) if (o !== it && !o.dead && !o.heldBy && o.pos.distanceTo(it.pos) < it.radius + o.radius + 0.025) { items.remove(o); items.queueRespawn(o.type, 8); }      // (hers has the spot: anything crowding it moves along)
    last.push({ x: it.pos.x, z: it.pos.z, room: roomAt(room, it.pos.x, it.pos.z) }); if (last.length > 2) last.shift();
    return it;
  }
  // the one put out for her (or, if that's gone, the nearest of the same thing lying about)
  nearestWanted() {
    const it0 = this.wantItem; if (it0 && !it0.dead && !it0.heldBy && it0.type === this.want) return it0;
    const p = this.g.player.head; let best = null, bd = Infinity; for (const it of this.g.items.items) { if (it.dead || it.heldBy || it.type !== this.want || !itemReachable(this.g.room, it) || !sensibleSpot(this.g.room, it.pos)) continue; const d = it.pos.distanceToSquared(p); if (d < bd) { bd = d; best = it; } } return best;
  }
  // there's always one: if hers has gone (eaten by Teddy, knocked somewhere silly) and nobody's holding one, another's put out
  supply() {
    const g = this.g, w = this.want; if (!w) return;
    for (const it of g.items.items) if (!it.dead && it.type === w && (it.heldBy || (itemReachable(g.room, it) && sensibleSpot(g.room, it.pos)))) return;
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
  itemPlace(it) { const c = it.nhPlace; if (c && c.x === it.pos.x && c.y === it.pos.y && c.z === it.pos.z) return c.q; const q = this.place(it.pos); it.nhPlace = { x: it.pos.x, y: it.pos.y, z: it.pos.z, q }; return q; }
  // ------------------------------------------------ feeding her
  edible(it) { return !!(it && !it.dead && FOODS[it.type] && !it.def.prop); }      // (anything you could eat: the wrong thing is still food, it's just wrong)
  holding() { const p = this.g.player, f = p.flatHolder; if (f && f.held) return f.held; for (const h of p.hands) if (h.held) return h.held; return null; }
  letGo(it) { const p = this.g.player; if (p.flatHolder && p.flatHolder.held === it) { p.flatDrop ? p.flatDrop() : (p.flatHolder.held = null); } for (const h of p.hands) if (h.held === it) { if (p.release) p.release(h, true); else h.held = null; } }
  feed(it, how = 'give') {
    const g = this.g, j = this.joan, h = this.hunger; if (!j || !this.edible(it) || this.ended || g.G.over) return false;
    if (it.nhNo && it.nhNo > this.clock) return true;
    const head = j.headPos(new THREE.Vector3()), wanted = it.type === this.want;
    if (wanted) {
      this.letGo(it); for (const hh of g.player.hands) if (hh.held === it) hh.held = null; if (g.player.flatHolder && g.player.flatHolder.held === it) g.player.flatHolder.held = null;
      h.v = Math.max(0, h.v - T.dropWanted); this.fed++; h.fed = this.fed; this.melt = 0;
      g.items.remove(it); g.items.queueRespawn(it.type, 6);
      g.sfx('chomp', head, 1); g.sfx('ding', head, 0.8); g.crumbs.burst(head, ['#6a3a1a', '#d4a21a', '#ffffff'], 26, 1.4);
      g.words.show(how === 'throw' ? 'CAUGHT IT!' : 'JUST WHAT SHE WANTED!', head.clone().add({ x: 0, y: 0.35, z: 0 }), '#ffd400', 0.18, 1.4);
      if (how === 'throw') this.nan.react('nh_catch'); else this.nan.react('nibble', { food: it.type });      // (given it: she has it from your hand, a bite or a sip, and chews)
      j.say(h.v <= 0.001 ? "Ooh, I'm FULL! You lot are wonderful." : pick(['Ooh, lovely! You ARE good to me.', 'Just what I fancied, darling.', 'Oh, you angel.', how === 'throw' ? 'Ooh! Good catch, Nan!' : 'Mmm. That\'s better.']), 5);
      if (h.v > 0.001) this.pickWant();
      return true;
    }
    // the wrong thing: crosser, and she gives it back
    h.v = Math.min(1, h.v + T.wrongUp); this.wrong++;
    this.letGo(it); it.nhNo = this.clock + 2.5; it.thrownByPlayer = false; it.resting = false; it.heldBy = null;
    const pp = g.player.head; _v.set(pp.x - head.x, 0, pp.z - head.z).normalize(); it.pos.copy(head).addScaledVector(_v, 0.35).add({ x: 0, y: -0.25, z: 0 }); it.vel.set(_v.x * 1.6, 2.2, _v.z * 1.6);
    g.sfx('ph_wrong', head, 0.9); g.sfx('grunt', head, 0.4);
    g.words.show('WRONG!', head.clone().add({ x: 0, y: 0.35, z: 0 }), '#ff3b3b', 0.2, 1.3);
    this.nan.react('nh_wrong');
    const w = nm(this.want); j.say(pick([`That's not ${aName(this.want)}, that's ${aName(it.type)}!`, `I said ${aName(this.want)}, darling, not ${aName(it.type)}!`, `${aName(it.type)[0].toUpperCase() + aName(it.type).slice(1)}? I wanted ${aName(this.want)}!`]), 6);
    g.hud.toast(`❌ Wrong! Nan wants ${aName(this.want)}, not ${aName(it.type)}`, 3);
    return true;
  }
  canGive(it) { const j = this.joan; return !!(j && this.edible(it) && j.headPos(_v).distanceTo(this.g.player.head) < 2.6); }
  give(it) { return this.canGive(it) && this.feed(it, 'give'); }
  onTapPerson(c) {
    if (this.dz && TASKS[this.dz.task] && TASKS[this.dz.task].tap && TASKS[this.dz.task].tap(this.dz, c)) return true;
    if (c.id !== 'joan') return false;
    const it = this.holding();
    if (this.edible(it)) { if (this.canGive(it)) return this.feed(it, 'give'); this.g.touch && this.g.touch.hint('Get closer to Nan!'); return true; }
    this.g.touch && this.g.touch.hint(`Bring Nan ${aName(this.want)}! (No grabbing Nan)`); return true;
  }
  onHitWith(c, it) {
    if (c.id !== 'joan') return false;
    if (this.edible(it)) return this.feed(it, 'throw');
    it.vel.multiplyScalar(-0.25); it.thrownByPlayer = false; return true;      // (anything else just bounces off her: no knocking Nan over)
  }
  noGrab(c) { return !!c && c.id === 'joan'; }
  // while someone's distracting you, only they talk (and with their card up, not even them: it's in the card), and
  // anyone else's bubble goes: one card, one bubble, nothing over anything
  hush() { for (const c of this.g.cast) { if (this.dz && c === this.dz.c && !this.dz.cardEl) continue; if (c.bubble) c.bubble.visible = false; c.speakT = 0; } }
  sayGate(c) { const d = this.dz; return !d || d.ended || (c === d.c && !d.cardEl); }
  // ------------------------------------------------ distractions
  puff(at) { const g = this.g; g.crumbs.burst(at, ['#ffffff', '#eef3ff', '#ffd27a', '#ffffff'], 34, 1.8); }
  dzPick(only) {
    const g = this.g, ids = [...Object.keys(DZ)].filter(id => {
      if (id === 'teddy') return !!g.teddy && !g.teddy.carriedBy;
      const c = g.who(id); if (!c || c.down || c.rag.mode !== 'anim' || !c.rag.mesh) return false;
      if (id === 'lisa') return !!g.teddy; if (id === 'michael') return !!(c.stick && ['hand', 'parked', 'lying', 'lean'].includes(c.stick.mode));
      return true; });
    if (only) return ids.includes(only) ? only : null;
    if (!this.bag.length) { this.bag = ids.slice().sort(() => Math.random() - 0.5); if (this.bag[0] === this.lastDz && this.bag.length > 1) this.bag.push(this.bag.shift()); }
    while (this.bag.length) { const id = this.bag.shift(); if (ids.includes(id)) return id; }
    return ids.length ? pick(ids) : null;
  }
  dzStart(only = null) {
    if (this.dz || this.ended) return false; const id = this.dzPick(only); if (!id) return false;
    const d = new Distraction(this, id); this.dz = d; this.hush(); if (!d.begin()) { this.dz = null; return false; } this.dzCount++; this.lastDz = id; this.dzLog.push(id);
    const g = this.g; if (g.carrier && g.carrier.who) g.carrier.drop();
    return true;
  }
  dzEnded(d) { if (this.dz === d) { this.dz = null; if (d.ok) this.dzDone++; } this.dzNext = this.dzInterval(); }
  dzInterval() { const k = Math.min(1, this.clock / T.dzRampSecs); return T.dzEvery0 + (T.dzEvery1 - T.dzEvery0) * k + rnd(-2, 2); }      // (a steady beat: about every 20 s)
  // ------------------------------------------------ every frame
  update(dt) {
    if (!this.started || this.ended) return;
    const g = this.g, h = this.hunger; this.clock += dt;
    // the meter: up, faster as the afternoon goes on, faster again while someone's distracting you
    if (this.clock > T.graceStart) { const k = Math.min(1, (this.clock - T.graceStart) / T.rampSecs), rate = (1 / T.secsToFill0 + (1 / T.secsToFill1 - 1 / T.secsToFill0) * k) * (1 + T.perDz * this.dzCount) * (this.dz ? T.dzRate : 1);
      h.v = Math.min(1, h.v + rate * dt); }
    if ((this.supplyT -= dt) <= 0) { this.supplyT = 1.5; this.supply(); }
    // VR: hold it up to her face
    const j = this.joan;
    if (j) for (const hh of g.player.hands) if (hh.tracked && this.edible(hh.held) && j.headPos(_v).distanceTo(hh.held.pos) < 0.45) { this.feed(hh.held, 'give'); break; }
    this.nan.update(dt, h.v);
    // distractions: the countdown, then one of them
    if (this.dz) this.dz.update(dt);
    else if (!g.G.over && (this.dzNext -= dt) <= 0) { if (!this.dzStart()) this.dzNext = 3; }
    // the HUD
    const st = stageOf(h.v), held = this.holding(), edible = this.edible(held), wantedHeld = edible && held.type === this.want;
    let goal = null, what = '', kind = '', near = 1.4, tgtDoor = null;
    const dzt = this.dz && this.dz.phase !== 'intro' ? this.dz.target() : null;
    if (dzt) { goal = _w.set(dzt.x, dzt.y, dzt.z); what = dzt.what; kind = 'dz'; near = dzt.near || 1.4; }
    else if (wantedHeld && j) { j.headPos(_w); goal = _w; what = '👵 Nan'; kind = 'nan'; near = 2.4; }
    else { const it = this.nearestWanted(); if (it) { const pl = this.itemPlace(it); goal = _w.copy(it.pos); what = nice(this.want); this.tgtWhere = `${pl.room} · ${pl.text}`; tgtDoor = pl.door;
      if (tgtDoor) { const hd = tgtDoor.d.handle ? tgtDoor.d.handle() : tgtDoor.c; goal.set(hd.x + tgtDoor.out.x * 0.05, hd.y, hd.z + tgtDoor.out.z * 0.05); } } }
    this.mk.door(dt, tgtDoor && !this.dz && g.player.head.distanceTo(tgtDoor.c) < 3.2 ? tgtDoor : null);
    const G = this.gps.update(dt, goal, near, tgtDoor && kind === '' ? tgtDoor.out : null);
    let l1 = G.l1 || '', l2 = '';
    if (kind === 'nan') { l2 = `Give it to Nan · ${Math.round(G.dist)} m`; if (G.dist < 2.6) l1 = g.renderer.xr.isPresenting ? 'Hold it to her mouth, or throw it!' : '👆 Tap Nan or GIVE (or throw it!)'; }
    else if (kind === 'dz') l2 = `${what} · ${Math.max(1, Math.round(G.dist))} m`;
    else if (goal) { l2 = `${what} · ${this.tgtWhere || ''}`; if (edible && !wantedHeld) l1 = `That's not it! She wants ${aName(this.want)}`; else if (G.dist < 1.4) l1 = g.renderer.xr.isPresenting ? '✊ Grab it!' : '👆 Tap it to pick it up'; }
    else { l1 = 'Have a look round'; l2 = `Nan wants ${aName(this.want)}`; }
    if (this.dz && !dzt && this.dz.c) l1 = this.dz.task === 'listen' && this.dz.listenFor ? `👂 Listen to ${who(this.dz.id)}… ${Math.max(0, Math.ceil(this.dz.listenFor - this.dz.listenT))} s` : `Help ${who(this.dz.id)} first!`;
    let l3, l3c = '';
    if (this.dz) { const n = who(this.dz.id); l3 = `🛑 <b>${esc(n.toUpperCase())}</b> has stopped you!`; l3c = 'on'; }
    else { const s = Math.max(0, Math.ceil(this.dzNext)); l3 = `⏳ Next distraction in <b>${mmss(s)}</b>`; l3c = s <= 5 ? 'soon' : ''; }
    if (!goal) G.ang = null;
    this.ui.meter(h.v, st, this.clock, h.v >= 1);
    this.ui.gps(G.ang, l1, l2, l3, kind, l3c);
    // (in the headset the page isn't there: a card over Nan's head, fairy lights on the floor and a sign (vrhouse.js))
    const vr = g.renderer.xr.isPresenting && g.vr; if (vr) this.vrCards(vr, dt, { st, j, kind, goal, G, dzt, wantedHeld, edible, tgtDoor, near });
    const tgtItem = !dz0(this) && !wantedHeld ? this.nearestWanted() : null;
    this.mk.update(dt, { tgt: tgtItem ? tgtItem.pos : null, holdingEdible: edible, holdingWanted: wantedHeld, nan: j, want: this.want, v: h.v, showBubble: !this.dz || this.dz.id !== 'joan' });
    // win, or the meltdown
    if (h.v <= 0.001) return this.end(true);
    if (h.v >= 1) { this.melt += dt; if (this.melt <= dt + 1e-6) { g.sfx('warn', null, 0.8); j && j.say("Oh, I've gone all wobbly, darling. Quick!", 6); g.hud.toast(`🚨 NAN'S AT MELTDOWN! Get her ${aName(this.want)} in ${T.meltdown} seconds!`, 4); } }
    else this.melt = 0;
    if (this.melt >= T.meltdown) this.end(false);
  }
  // what the headset's cards say
  vrCards(vr, dt, { st, j, kind, goal, G, dzt, wantedHeld, edible, tgtDoor, near }) {
    const D = this._vr || (this._vr = {}), cap = (s) => s[0].toUpperCase() + s.slice(1), w = this.want; D.v = this.hunger.v; D.stage = st; D.nan = j; D.goal = goal; D.way = goal ? this.gps : null; D.door = goal ? G.door : null; D.beside = null; D.lift = 0.46; D.emoji = ''; D.where = ''; D.title = '';
    if (this.dz && !dzt) { const c = this.dz.c, id = this.dz.id, left = this.dz.task === 'listen' && this.dz.listenFor ? Math.max(0, Math.ceil(this.dz.listenFor - this.dz.listenT)) : 0; D.name = who(id); D.line = left ? `Hear them out: ${left}` : 'Wants a word'; D.pic = id === 'teddy' ? null : id; D.url = faceURL(id); D.emoji = id === 'teddy' ? '🐩' : ''; D.goal = null; D.beside = c ? c.headPos(this._bs || (this._bs = new THREE.Vector3())) : null; if (!D.beside) D.name = ''; D.title = `${who(id)} has stopped you`; return vr.hangry(dt, D); }
    if (kind === 'dz') { const t = String(dzt.what).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim(); D.name = cap(t); D.pic = /^Michael/.test(t) ? 'michael' : /^Lisa/.test(t) ? 'lisa' : null; D.url = D.pic ? faceURL(D.pic) : ''; D.emoji = D.pic ? '' : /Teddy/.test(t) ? '🐩' : '🦯'; D.line = G.shut ? 'Open this door' : G.dist < near ? 'Here!' : 'This way'; D.lift = 0.6; }
    else if (kind === 'nan') { D.name = 'Nan'; D.pic = 'joan'; D.url = faceURL('joan'); D.line = G.shut ? 'Open this door' : G.dist < 2.6 ? 'Hold it to her mouth' : 'This way'; D.lift = 0.02; if (!D.door && j) { D.beside = goal; } D.title = 'Give it to Nan'; }
    else if (goal) { D.name = cap(nm(w)); D.pic = NO_PIC.has(w) ? null : 'food_' + w; D.url = `./assets/food/${w}.webp`; D.emoji = NO_PIC.has(w) ? EMOJI[w] || '' : ''; D.where = this.tgtWhere ? cap(this.tgtWhere.split(' · ')[0].toLowerCase()) : ''; D.line = edible && !wantedHeld ? 'Not that one!' : G.shut ? 'Open this door' : D.door ? 'This way' : tgtDoor && !tgtDoor.d.isOpen ? 'In here: open it' : G.dist < 1.5 ? 'Pick it up' : 'Over here'; }
    else { D.name = ''; D.title = `Find ${aName(w)}`; D.where = 'Have a look round'; }
    if (this.said !== st && this.said != null && st > this.said && st >= 2) vr.say(st === 3 ? `Quick! Nan needs ${aName(w)} now` : "Nan's getting hangry", 3); this.said = st;
    vr.hangry(dt, D);
  }
  end(won) {
    if (this.ended) return; const g = this.g, j = this.joan, time = this.clock; this.endedAt = time;
    if (this.dz) { const d = this.dz; this.dz = null; d.cleanup(); }
    this.ended = true; this.ui.gps(null, '', '', '', ''); this.ui.action(null); this.ui.banner(null);
    let best = null; const key = 'xm_nh_best_' + (g.room.placeId || 'house');
    if (won) { try { const b = parseFloat(localStorage.getItem(key)); best = isFinite(b) ? b : null; if (best == null || time < best) localStorage.setItem(key, String(time)); } catch (e) {} }
    if (j) { const H = this.H; if (won) { H && H.start(j, 'nh_cheer'); j.say("Ooh, I'm stuffed! You ARE good to me. Who wants a cuddle?", 6); } else { H && H.start(j, 'nh_faint'); j.say("Oh, darlings, I'm so hungry I've gone all wobbly. I'll just have a little sit down.", 6); } }
    const newBest = won && (best == null || time < best);
    g.over(won ? "NAN'S HAPPY! 🍫😊" : 'NAN GOT TOO HANGRY 😤', [
      won ? `You filled Nan right up in ${mmss(time)}${newBest ? ' · a new best! 🏅' : best != null ? ` (best ${mmss(best)})` : ''}` : `Nan lasted ${mmss(time)} before she had to have a sit down.`,
      `Treats delivered: ${this.fed}${this.wrong ? ` · wrong ones: ${this.wrong}` : ''}`,
      `Distractions: ${this.dzDone} sorted of ${this.dzCount}`,
      won ? 'Nan: "Ooh, you ARE good to me."' : 'Nan: "Never mind, darling. Pass me the Quality Street."'],
      { key: 'hangry', title: won ? "Nan's full up!" : 'Nan got too hangry', s: won ? time : null, t: mmss(time), low: true, line: won ? '' : `She lasted ${mmss(time)}. Have another go!`, more: [`${this.fed} treat${this.fed === 1 ? '' : 's'} for Nan`, newBest ? 'Best time yet!' : `${this.dzDone} chat${this.dzDone === 1 ? '' : 's'} got through`] });
  }
}
const dz0 = (M) => !!(M.dz && M.dz.phase !== 'intro' && M.dz.target());
