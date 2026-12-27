// WHO COMES IN A ROUND, AND WHEN (round.js): the army and the robots together, from the moment the suit's on. A helicopter coming over, a squad running in and robots out of the sky, all in the first few seconds; jets and the truck within the minute; and
// when one's beaten another's on its way, sooner and sooner, so the last half minute's the busiest. Never more about than the army alone ever had: six on foot, robots and men together, a helicopter, two jets and a truck.
// HE'S INDOORS? They come for the house: at the windows and the doors, where he can see them, and the helicopter round and round over the roof. They never come in, and they never fire into it (raid_mind.js, army.js). An arrow shows him the way out.
//   W = new Who(Q: the round)   W.go() from the start   W.update(dt) only while the clock's running   W.post(M) where that one's to stand outside, { x, y, z, at }, or null: anywhere   W.way the way out, for raid_powers.js's arrow, or null
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), HIT = {}, rnd = (a, b) => a + Math.random() * (b - a);
// from: this many seconds in.   robots, foot, heli, jet, truck: how many at once   gap: how long till the next one's sent after one's beaten   again: the same, for a machine   big: how often a robot's one of the big ones
const PLAN = [
  { from: 0, robots: 3, foot: 3, heli: 1, jet: 0, truck: 0, gap: 3.4, again: 16, big: 0 },
  { from: 20, robots: 3, foot: 3, heli: 1, jet: 1, truck: 0, gap: 3, again: 14, big: 0.15 },
  { from: 42, robots: 3, foot: 3, heli: 1, jet: 1, truck: 1, gap: 2.6, again: 12, big: 0.22 },
  { from: 90, robots: 3, foot: 3, heli: 1, jet: 2, truck: 1, gap: 2.1, again: 10, big: 0.3 },
  { from: 140, robots: 3, foot: 3, heli: 1, jet: 2, truck: 1, gap: 1.6, again: 8, big: 0.35 },
  { from: 180, robots: 3, foot: 3, heli: 1, jet: 2, truck: 1, gap: 0.8, again: 5, big: 0.42 }], MOST = 7, KINDS = ['heli', 'jet', 'truck'];      // (MOST: and that's counting whoever's still running away)

export class Who {
  constructor(Q) { this.Q = Q; this.H = Q.H; this.wait = { heli: 0, jet: 0, truck: 0 }; this.next = 0; this.home = null; this.spots = []; this.doors = []; this.lookT = 0; this.led = false; this.out = { f: { pos: V() }, busy: false }; this.way = null; }
  // from the start: whoever's still on their way home from the last one is gone, and the helicopter turns round and comes back
  go() {
    const R = this.H.raid, A = R.army; for (const M of [...R.L]) { const f = M.f; if (!f.alive || (M.st !== 'leave' && f.st !== 'leave')) continue; if (f.kind === 'heli') { if (!f.doomed) { f.st = 'come'; f.sT = 0; } continue; } if (M.F !== R.F && M.A !== A) continue; if (this.H.fx) this.H.fx.dust(_a.copy(f.pos).setY(f.pos.y + 0.6), 12, 1); if (M.F === R.F) M.F.leave(f); else A.gone(M); }
    this.wait.heli = this.wait.jet = this.wait.truck = 0; this.next = 3; this.lookT = 0; this.k = -1; this.led = false; R.due.length = 0; R.came = 0; R.due.push({ k: 'walker', t: 0, easy: true, y: 21 }, { k: 'walker', t: 0.25, easy: true, y: 23 }, { k: 'flyer', t: 0.7, easy: true, y: 21 }); }
  // (the army's own part in it. It may still be being made, the very first time: then it's when it's ready)
  lead(A) { this.led = true; A.fresh(); A.on = true; A.due.push({ k: 'shield', t: 0.1 }, { k: 'swat', t: 0.4 }, { k: 'swat', t: 0.7 }); }
  update(dt) {
    const Q = this.Q, H = this.H, R = H.raid, A = R.army && R.army.S && R.army.S.loaded ? R.army : null, t = Q.t; let W = PLAN[0]; for (const p of PLAN) if (t >= p.from) W = p; R.fighting = R.mixed = true; R.theirs = false; if (A) { if (!this.led) this.lead(A); A.on = true; A.n = t < 45 ? 1 : 2; }
    // how many there are, and how many of those are still after him
    let robots = R.due.length, foot = 0, bigs = 0, flyers = 0, shields = 0, all = R.F.list.length + R.due.length; for (const q of R.due) if (q.k === 'flyer') flyers++; else if (q.k === 'big') bigs++; for (const f of R.F.list) if (f.alive && f.mind && f.mind.st !== 'leave') { robots++; if (f.kind === 'big') bigs++; else if (f.kind === 'flyer') flyers++; }
    if (A) { all += A.S.list.length; for (const f of A.S.list) if (f.alive && f.mind && !f.mind.quit) { foot++; if (f.kind === 'shield') shields++; } for (const q of A.due) if (!q.m) { foot++; all++; if (q.k === 'shield') shields++; } else { foot += q.men.length; all += q.men.length; } } const short = W.foot - foot;
    if (A && A.air) for (const k of KINDS) {
      let n = 0; for (const f of A.air.list) if (f.kind === k && f.alive && !f.doomed && f.st !== 'leave') n++; for (const q of A.due) if (q.m === k) n++; if (n >= W[k] || (this.wait[k] -= dt) > 0) continue;
      // (nowhere for the truck to come down? In a bit, then. And if there's room for more on foot, they come in it)
      if (k === 'truck' && R.inside && !A.air.spot(_a, 2.4, 8, 18)) { this.wait[k] = 2.5; continue; } this.wait[k] = W.again; const men = []; if (k !== 'jet' && t > 12) for (let i = 0; i < Math.min(2, short, MOST - all); i++) men.push(k === 'heli' ? 'soldier' : i ? 'swat' : 'shield'); A.due.push({ m: k, t: 0, men }); return; }
    if (!robots && !foot) this.next = Math.min(this.next, 0.5); if ((this.next -= dt) > 0) return; const more = W.robots - robots; if ((more <= 0 && (short <= 0 || !A)) || all >= MOST) { this.next = 0.25; return; } this.next = W.gap * rnd(0.7, 1.3);
    if (more > 0 && (!A || more > short || (more === short && Math.random() < 0.5))) R.due.push({ k: !bigs && Math.random() < W.big ? 'big' : flyers < (t > 90 ? 2 : 1) && Math.random() < 0.45 ? 'flyer' : 'walker', t: 0, easy: t < 25 }); else A.due.push({ k: !shields || (shields < 2 && Math.random() < 0.3) ? 'shield' : Math.random() < 0.5 ? 'swat' : 'soldier', t: 0 }); }

  // ---------------------------------------------------------------- round the house
  // every window and door it's got, and two or three spots outside each. (The bathroom's frosted: nobody's looking in there)
  places() {
    const H = this.H, R = H.raid, room = H.g.room, N = room.anchors || {}, L = this.spots = []; this.home = room; this.doors = [N.frontDoor, N.backDoor].filter(d => d && d.nx != null);
    const add = (x, y, z, nx, nz, w) => { const c = V().set(x, y, z); for (const s of w > 1.1 ? [-0.6, 0.6] : [0]) for (const d of [1.5, 2.1, 2.9]) { const X = x + nx * d - nz * s, Z = z + nz * d + nx * s; if (!R.open(X, Z)) continue; L.push({ x: X, z: Z, y: y + 0.35, at: V().set(X, 0, Z), c, see: false, by: null }); break; }
      for (const d of [3.7, 4.4]) { const X = x + nx * d, Z = z + nz * d; if (!R.open(X, Z)) continue; L.push({ x: X, z: Z, y: y + 0.6, at: V().set(X, 0, Z), c, see: false, by: null }); break; } };      // (and one more behind them)
    for (const q of N.windows || []) if (!q.frosted && q.name !== 'bath' && q.c && q.n) add(q.c.x, Math.max(q.c.y, 1.3), q.c.z, -q.n.x, -q.n.z, q.w || 1); for (const d of [...this.doors, N.frenchDoors]) if (d && d.nx != null) add(d.x, (d.y || 0) + 1.4, d.z, d.nx, d.nz, d.w || 1); }
  // which of them he can see just now, from where he is; and which door's the nearest. (One window a picture, all the way round twice a second: all of them together was half a picture's worth)
  look(dt) {
    const R = this.H.raid, B = this.H.body, e = this.H.g.player.head; if (!R.inside) { this.way = null; this.k = -1; return; } this.lookT -= dt; if (this.home !== this.H.g.room || (!this.spots.length && this.lookT <= 0)) { this.places(); this.k = -1; if (this.spots.length) return; } if (!(this.k >= 0)) { if (this.lookT > 0) return; this.lookT = 0.5; this.k = 0; }
    const L = this.spots, c = L.length ? L[this.k].c : null; let y = false; if (c) { _b.subVectors(c, e); const d = _b.length(); y = d < 0.6 || !B.ray(e, _b.divideScalar(d), Math.max(0.1, d - 0.45), HIT); } for (; this.k < L.length && L[this.k].c === c; this.k++) { const p = L[this.k]; p.see = y; if (p.by && (!p.by.f.alive || p.by.post !== p || !R.L.includes(p.by))) p.by = null; } if (this.k < L.length) return; this.k = -1;
    let b = null, bd = 1e9; for (const d of this.doors) { const q = Math.hypot(d.x - e.x, d.z - e.z); if (q < bd) { bd = q; b = d; } } this.way = b && bd > 1 ? this.out : null; if (b) this.out.f.pos.set(b.x, (b.y || 0) + 1, b.z); }
  post(M) {
    const p = M.f.pos, m = M.post; if (m && m.by === M && (m.see || M.postT > this.Q.t)) return m; let b = null, bd = 1e9; for (const q of this.spots) { if (q.by && q.by !== M) continue; const d = Math.hypot(q.x - p.x, q.z - p.z) + (q.see ? 0 : 60) - (q === m ? 2 : 0); if (d < bd) { bd = d; b = q; } } if (m && m.by === M) m.by = null; M.post = b; M.postT = this.Q.t + 2.5; if (b) b.by = M; return b; }
}
