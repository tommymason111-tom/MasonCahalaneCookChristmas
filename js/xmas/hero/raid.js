// THE BAD ROBOTS: they come for the hero, and what he does about it (hero.js H.raid). Free Roam, only while Jimmy's got a suit on, and only ever him: they never go near anybody else, or into Nan's house, or break a thing of hers.
//   raid.js         when they come and where from, his power, being beaten, the count, and what's said. (Small: this is all there is till there's a suit on)
//   raid_mind.js    what goes on in each one's head          raid_powers.js   what the four heroes' powers do to them          raid_shots.js   what they send at him          raid_sound.js   raid_lines.js
//   foe.js          the robots themselves: what they look like, how they move and how they come apart
//
//   R = H.raid      R.on are they allowed (kept)   R.toggle()   R.wave   R.count how many he's had   R.hp his power, 0 to 1   R.left how many still to beat   R.text a short line for the wrist   R.spent run down: nothing works for a few seconds
//                   R.now   the powers (raid_powers.js), while there are any about; otherwise null
// WHOEVER ELSE COMES FOR HIM (the squad on foot, army_foot.js; helicopters, jets and trucks, army_air.js; and army.js, whose turn it is) uses all of this, and his powers work on them by themselves:
//   R.sets   [the robots' Foes, and any others]   R.join(set): anything that answers like foe.js's Foes. near / ray / beam ask them all and take the nearest; what's then done to one is asked of its own set. (raid_sets.js)
//            extras, if a set has them: set.limb(part) -> 'armL' 'armR' 'head' 'legL' 'legR' 'body'    set.carries: true, it puts what's in his hand there itself (set.hold(f, on, hand))    set.fleck(f, point, dir, n): what flies off when it's hit, for sparks    set.grip(piece, palm, out)
//            and for what it fires: set.swat(p, r) knocked back -> true    set.zap(from, dir, far) a beam's gone past, or through    set.catch(hand) -> true, a hand's closed on one (yours to carry and let go: hand.strong while it's in it)
//   R.add(M) one more of them about: a Mind (raid_mind.js), or anything with { f, F its set, K { tall, r, hp, heavy more than one punch, reach, hurt }, kind, st, t, hp, fly, busy, out, off, d, dx, dz, way, set(), hold(), free(), reel(), lost(), blind(), update(dt) if it wants one }.
//            It's in R.L and f.mind till set.onDone(f, how); then it's counted.   extras: M.says(key, o) instead of the robots' lines ('raid.done', 'raid.arm'...), M.sound(id, at, k) instead of their noises ('clank' 'wreck' 'cut' 'creak' 'swipe' 'die'...), M.over(how), M.jeers [words]
//   R.army   army.js's Army(R):  load()   turn() -> true: it's theirs, not the robots' (never the very first)   more: how many still to come   update(dt) after the minds, before the sets   away() the suit's off, off they go   clear() gone at once   won() -> true: said its own piece   dispose()
//   R.round  round.js: the clock and the score. Told beat(M, how, at) from done(); while round.leads it's round_who.js that puts them in R.due and R.army.due, robots and army together, indoors or out, and none of the turns and waits below count; and it calls away() when time's up; round.over then: nothing hurts him
//   R.hurt(amount 0 to 1, from) something's hit him      R.strike(M) it's swung: was he there?      R.P.blow(at, null, r, k) a bang: whoever of them is near it (nobody else, ever)      R.gore kept, on to begin with; R.goreToggle()
//   yield* R.landing(out, n) somewhere for the next of them to turn up, with room and sky over it; n, how many goes it's had: in front of him, then all the way round, then the lawn, then the road. Never give one up: ask again in a second (R.open(x, z) is there room just there?)
// Nobody the first minute. Then one, a rest, then two, three, and up to five with a big one among them; never more than two at him at once. Beaten? The suit runs down for a few seconds, they stand and jeer, and he's full again: nothing's lost.
// IN THE HEADSET nothing's ever done to what you see: being hit is a buzz, a noise, sparks on your hands and your power. None of them comes nearer than arm's length, and one behind you growls, with an arrow to say where.
import * as THREE from 'three'; import { favouring } from '../../pace.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _g = { x: 0, z: 0 }, HIT = {}, UP = V().set(0, 1, 0), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a), turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ARMY = true;      // (true once army.js is there: then it's all 'bad guys', not just robots)
// (on every hero's list of moves: hero.js)
const HOW = (vr, phone, pc) => ({ vr, phone, pc }), ONE = ARMY ? 'bad guy' : 'bad robot';
export const RIP = { id: 'rip', name: ARMY ? 'RIP ONE APART' : 'RIP A ROBOT', press: false, how: HOW(`Squeeze one hand on a ${ONE}, and pull an arm, a leg or the head off with the other. Both hands on the body: in half`, `Right by a ${ONE}: tap GRAB, then RIP or THROW`, `Right by a ${ONE}: press R, then R to rip or T to throw`) };
export const LAUNCH = { id: 'launch', name: ARMY ? 'LAUNCH ONE' : 'LAUNCH A ROBOT', press: false, how: HOW(`Point at a ${ONE} and hold the trigger. Swing your arm, and let go`, `Look at a ${ONE} and hold TIE UP. Look where you want it to go, and let go`, `Look at a ${ONE} and hold V. Look where you want it to go, and let go`) };
const HINT = { mighty: ['Look at it and hold both triggers', 'Look at it and hold LASER EYES'], tinsel: ['Point at it and pull the trigger. Or hold it, swing your arm, and let go', 'Look at it and tap TIE UP. Or hold it, look away, and let go'], snow: ['Point at it and squeeze: that\'s its arm gone', 'Look at it and tap STEAL: that\'s its arm gone'], sunny: ['Hold a trigger, throw at it, and let go', 'Look at it and tap SUN BALL'] };
const LOTS = [['walker'], ['walker', 'walker'], ['walker', 'flyer', 'walker'], ['walker', 'walker', 'flyer', 'big'], ['walker', 'flyer', 'walker', 'big', 'flyer']], FIRST = 45, SPENT = 5;
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private window: never mind */ } };

export class Raid {
  constructor(H) { this.H = H; this.on = get('xm_raid') !== '0'; this.gore = get('xm_gore') !== '0'; this.met = get('xm_raid_met') === '1'; this.L = []; this.sets = []; this.F = this.P = this.shots = this.army = null; this.din = () => {}; this.t = 0; this.fresh(); }
  fresh() { this.wave = 0; this.count = 0; this.hp = 1; this.spent = false; this.sT = 0; this.wait = FIRST; this.due = []; this.came = 0; this.fighting = this.theirs = this.mixed = false; this.quiet = 9; this.gap = 0; this.front = 0; this.easy = 0; this.outT = 0; this.up = this.inside = false; this.under = 0; this.hurtT = 0; this.v = (this.v || 0) + 1; }
  get now() { return this.L.length ? this.P : null; }
  get left() { return this.due.length + this.L.length - this.going + ((this.army && this.army.more) || 0); }
  get others() { return ARMY; }
  get text() { if (!this.on) return ''; if (this.spent) return 'Suit run down: back in ' + Math.max(1, Math.ceil(this.sT)); const n = this.left; if (n) return n + (this.theirs ? '' : n > 1 ? ' robots' : ' robot') + ' left'; return this.count ? this.count + (this.mixed ? '' : this.count > 1 ? ' robots' : ' robot') + ' beaten' : ''; }
  // (how hard they are on you. Slower to swing, and slower about it, the first few times and after you've been beaten)
  get slack() { return 1 + 0.18 * this.easy + (this.wave < 2 ? 0.35 : this.wave < 3 ? 0.15 : 0); }
  get slow() { return clamp(0.8 + this.wave * 0.05 - this.easy * 0.06, 0.65, 1); }
  toggle() { this.on = !this.on; put('xm_raid', this.on ? '1' : '0'); if (!this.on) { this.away(); this.fighting = false; } else { this.wait = 6; if (this.H.on) this.load(); } this.v++; return this.on; }
  goreToggle() { this.gore = !this.gore; put('xm_gore', this.gore ? '1' : '0'); this.v++; return this.gore; }
  join(S) { if (this.sets.includes(S)) return S; this.sets.push(S); S.onDone = (q, how) => this.done(q, how); S.onHit = (q, what, v) => { if (this.P) this.P.hit2(q, what, v); }; return S; }
  add(M) { M.f.mind = M; this.L.push(M); this.came++; this.places(); this.v++; return M; }
  // (what it sounds like, and what's said about it: the robots' own, unless it's got its own)
  noise(M, id, p, k) { if (M && M.sound) M.sound(id, p, k); else this.din(id, p, k); }
  say(M, k, o) { if (this.H.radio) this.H.radio.raid(M, k); if (M && M.says) M.says(k, o); else if (!M || M.F === this.F) this.H.say(k, o); }

  // ---------------------------------------------------------------- got ready, a bit a picture, while he's still trying his powers out
  // (THE ROBOTS FIRST: the moment one of them's ready, and what he does to them, the clock's off and it's on its way down. Then the squad; then the helicopter, the jet and the truck.
  //  He's in a suit already? Then they're what's being waited for: every bit of it in the very next picture, and nobody else's suit till they're here. hero.js H.soon)
  get busy() { return this.on && !this.broke && (!this.P || !!this.coming); }
  // (a promise: the first of them's ready to come, or none's going to)
  here() { if (this.P || !this.on || this.broke) return Promise.resolve(); this.load(); return this.nearly; }
  load() { if (this.F || this.coming || !this.on) return this.coming; const p = this.nearly = this.robots().catch(e => { console.warn('hero, robots', e); this.broke = true; }); return this.coming = p.then(() => this.rest()).finally(() => { this.coming = null; }); }
  async robots() {
    const H = this.H; H.shaders(3); const [f, m, p, s, d, l, y] = await Promise.all([import('./foe.js'), import('./raid_mind.js'), import('./raid_powers.js'), import('./raid_shots.js'), import('./raid_sound.js'), import('./raid_lines.js'), import('./lines.js')]); if (H.dead) return; Object.assign(y.SAY, l.RAID); this.din = d.din; this.Mind = m.Mind;
    const F = new (f.Foes || f.default)(H), P = new p.Powers(this), S = new s.Shots(this), over = () => { if (H.dead) for (const o of [S, P, F]) o.dispose(); return H.dead; };
    await favouring(() => Promise.all([F.load(), P.load(), S.load()])); if (over()) return;      // (side by side: it's the waiting that takes the time, a picture for each bit of it, not the work)
    await this.first(F, ['walker', 'flyer', 'big']); if (over()) return; this.join(F); F.onStep = (q, l, k) => { if (q.kind !== 'big' && q.d2 < 200) this.din('step', l.p, Math.min(0.5, 0.25 + k * 0.2), 0.06); }; this.F = F; this.shots = S; this.P = P; }
  async rest() {
    const H = this.H, F = this.F; if (!F || H.dead) return; H.body.known().catch(() => {}); if (!ARMY) return; let A = null; try { A = new (await import('./army.js')).Army(this); await A.load(true); if (H.dead) { A.dispose(); return; } const had = new Set([F]); for (const q of this.sets) if (!had.has(q)) { had.add(q); await this.first(q, q === A.S ? ['shield', 'swat', 'soldier'] : []); } if (H.dead) { A.dispose(); return; } this.army = A;
      if (A.rest) await A.rest(); for (const q of this.sets) if (!had.has(q) && !H.dead) await this.first(q); } catch (e) { console.warn('hero, army', e); } }
  // (the first of anything's the slow one: its shadow's shader, its shapes sent to the chip, where the laser can hit it. So all that's done here, with none of it to be seen: one of each made and put away, and an empty drawing of them, shadows and all)
  async first(S, kinds = []) { const B = S.B, H = this.H, e = H.eye; for (const k of kinds) { const f = S.spawn(k, e.x, e.z, 0); if (f) { f.d2 = 1e6; S.update(1 / 90); f.mid.copy(f.pos); S.near(f.mid, 0.1); S.ray(_a.copy(f.mid).setZ(f.mid.z - 2), _b.set(0, 0, 1), 3); S.ray(_a.copy(f.P[f.K.at.head]).setX(_a.x - 2), _b.set(1, 0, 0), 3); S.clear(); } await H.turn(); if (H.dead) return; } if (!B || !B.whole || !B.whole.boundingSphere) return; const L = [B.whole, B.cut].filter(Boolean), free = () => !B.na && !B.nb && !H.dead;
    for (let i = 0; i < 1 && free(); i++) { for (const m of L) { if (!i) { m.all = m.casters = m._multiDrawCount = 0; m.castShadow = m.visible = true; } m.boundingSphere.center.copy(e); m.boundingSphere.radius = 3; m.matrix.elements[13] = 1e-4 * (i + 1); m.matrixWorldNeedsUpdate = true; m.updateMatrixWorld(); } await H.turn(); } if (free()) for (const m of L) m.visible = false; }
  start() { if (this.L.length) { if (this.P) this.P.clear(); return; } const w = this.wave, c = this.count; this.fresh(); this.wave = Math.max(0, w - 1); this.count = c; if (this.on && !this.broke && !this.army) { const H = this.H, K = H.kits.get(H.on); (K ? K.all : Promise.resolve()).then(() => { if (H.on && !H.dead && this.on) this.load(); }); } }      // (the suit, his hands and the first of what he does before them, if he's been too quick for that. The rest of what he does after: hero.js wear)
  // the suit's off: they give up, and go. (at once: he's in a car, or in Narnia, or it's a new game)
  stop(at_once) { this.spent = false; this.hp = 1; this.fighting = false; this.due.length = 0; if (this.P) this.P.clear(); if (this.shots) this.shots.clear(); if (at_once) this.none(); else this.away(); this.v++; }
  none() { if (this.P) this.P.clear(); for (const M of this.L) M.free(); this.L.length = 0; if (this.army) this.army.clear(); if (this.F) for (const S of this.sets) S.clear(); this.due.length = 0; }
  away() { this.due.length = 0; if (this.shots) this.shots.clear(); if (this.army) this.army.away(); for (const M of this.L) if (M.F === this.F && M.st !== 'leave' && M.f.alive) { M.free(); M.vy = 0; M.set('leave'); } }
  clear() { this.stop(true); this.wave = this.count = 0; this.wait = FIRST; }
  dispose() { this.stop(true); for (const o of [this.P, this.shots, this.army, ...this.sets]) if (o) try { o.dispose(); } catch (e) { console.warn('robots', e); } this.sets.length = 0; this.F = this.P = this.shots = this.army = null; }

  // ---------------------------------------------------------------- where things are
  mid(M, o) { const p = M.f.pos; return o.set(p.x, p.y + (M.fly ? 0 : M.K.tall * 0.62), p.z); }
  chest(o) { const e = this.H.eye; return o.set(e.x, e.y - 0.32, e.z); }
  indoors(x, z) { const R = this.H.g.room, C = R.park && R.park.club; return !!(R.indoors && R.indoors(x, z)) || !!(C && C.near && C.inside(x, z)); }
  nearest(p, far) { let b = null, bd = far; for (const M of this.L) if (M.f.alive && M.st !== 'leave') { const d = this.mid(M, _a).distanceTo(p); if (d < bd) { bd = d; b = M; } } return b; }
  toward(p, dir, cos) { let b = null, bs = cos; for (const M of this.L) if (M.f.alive && M.st !== 'leave') { this.mid(M, _a).sub(p); const s = _a.dot(dir) / (_a.length() || 1); if (s > bs) { bs = s; b = M; } } return b; }
  // anybody who lives here, that near
  folk(p, r) { const g = this.H.g, N = g.npc, me = g.player.me, r2 = r * r; for (let k = 0; k < 2; k++) { const L = k ? N && N.on : g.cast; if (L) for (const c of L) { const q = c !== me && c.rag && c.rag.root; if (q && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < r2) return q; } } const T = g.teddy && g.teddy.pos; return T && (T.x - p.x) ** 2 + (T.z - p.z) ** 2 < r2 ? T : null; }
  solid(at, r) { const l = this.H.g.player.lean, G = this.H.g.room.park && this.H.g.room.park.good; if (G) { _g.x = G.x; _g.z = G.z; } l.stop(at, null, r, r); if (G) { G.x = _g.x; G.z = _g.z; } return at; }
  // open ground, with the sky over it, and nobody stood there
  open(x, z) { const H = this.H, R = H.g.room, B = H.body, O = R.outer || R.bounds; if (O && (x < O.x0 + 2 || x > O.x1 - 2 || z < O.z0 + 2 || z > O.z1 - 2)) return false; if (this.indoors(x, z)) return false; _b.set(x, 0, z); if (this.folk(_b, 2.2)) return false; this.solid(_b, 0.55); if (Math.hypot(_b.x - x, _b.z - z) > 0.05) return false; const f = B.floor(x, z); if (Math.abs(B.top(x, z) - f) > 0.3) return false; return !B.ray(_b.set(x, f + 0.4, z), UP, 14, HIT); }
  // LOOKING FOR SOMEWHERE is a good many goes, each with a look up at the sky and one across from him. All in one picture and that's one you'd feel: so it's a few of them, and on from there in the next (yield), and only ever one of them looking in the same picture.
  //   more() is there time for another?   mine() is it anybody's yet, this picture? then it's yours   seek, lawning, roading, landing: yield* them   spot, lawn, road: the same, all at once (only for what can't wait)
  more() { return performance.now() < this.till; }
  mine() { if (this.taken) return false; this.taken = true; this.till = performance.now() + 0.7; return true; }
  all(G) { const t = this.till; this.till = Infinity; let r = G.next(); while (!r.done) r = G.next(); this.till = t; return r.value; }
  // somewhere to land: in front of you, where you'll see it, if there's anywhere
  spot(d0, d1, o, wide = 0.9) { return this.all(this.seek(d0, d1, o, wide)); }
  *seek(d0, d1, o, wide = 0.9) {
    const H = this.H, e = H.eye; for (let i = 0; i < 40; i++) { if (i && !this.more()) yield; const f = H.body.floor(e.x, e.z), k = i / 40, a = Math.atan2(H.look.x, H.look.z) + (Math.random() - 0.5) * 2 * (wide + k * k * 2.4), d = rnd(d0, d1 + k * 5), x = e.x + Math.sin(a) * d, z = e.z + Math.cos(a) * d; if (!this.open(x, z)) continue; const y = H.body.floor(x, z); if (i < 22 && (Math.abs(y - f) > 1.5 || H.body.ray(_a.copy(e), _b.set(x - e.x, y + 1.3 - e.y, z - e.z).normalize(), d - 0.8, HIT))) continue; o.set(x, y, z); return true; }
    return false; }
  // (anywhere: the nearest there is, of a good many looked at. R.outer's further than the house's own ground, where there is one)
  *roading(o) { const H = this.H, R = H.g.room, O = R.outer || R.bounds, e = H.eye; if (!O) return false; let bd = 1e9; const x0 = Math.max(O.x0 + 2, e.x - 28), x1 = Math.min(O.x1 - 2, e.x + 28), z0 = Math.max(O.z0 + 2, e.z - 28), z1 = Math.min(O.z1 - 2, e.z + 28); if (x1 <= x0 || z1 <= z0) return false; for (let i = 0; i < 60; i++) { if (i && !this.more()) yield; const x = rnd(x0, x1), z = rnd(z0, z1), d = Math.hypot(x - e.x, z - e.z); if (d < 3.6 || d >= bd || !this.open(x, z)) continue; bd = d; o.set(x, H.body.floor(x, z), z); } return bd < 1e9; }
  // (the very first: out on the lawn)
  *lawning(o) { const L = this.H.g.room.lawn, e = this.H.eye; if (!L || e.x < L.x0 - 9 || e.x > L.x1 + 9 || e.z < L.z0 - 9 || e.z > L.z1 + 9) return false; let bs = 1e9; for (let i = 0; i < 40; i++) { if (i && !this.more()) yield; const x = rnd(L.x0 + 0.8, L.x1 - 0.8), z = rnd(L.z0 + 0.8, L.z1 - 0.8), d = Math.hypot(x - e.x, z - e.z), c = ((x - e.x) * this.H.look.x + (z - e.z) * this.H.look.z) / (d || 1), s = Math.abs(d - 6) - c * 4; if (d < 3.2 || s >= bs || !this.open(x, z)) continue; bs = s; o.set(x, this.H.body.floor(x, z), z); } return bs < 1e9; }

  // ---------------------------------------------------------------- here they come
  begin() {
    this.came = 0;
    if (this.army && this.met && this.army.turn()) { this.fighting = this.theirs = this.mixed = true; this.v++; return; } this.theirs = false;
    const first = !this.met; this.wave++; this.fighting = true; this.v++; const lot = first ? ['walker'] : LOTS[Math.min(this.wave, LOTS.length) - 1].slice(this.easy > 1 && this.wave > 2 ? 1 : 0); this.due.length = 0; let t = 0.1; for (const k of lot) { this.due.push({ k, t, easy: first || this.wave === 1 }); t += rnd(1.3, 2.4); }
    if (this.H.o.hud && this.H.o.hud.toast) this.H.o.hud.fight(lot.includes('big') ? `Clatterjacks! ${lot.length} of them, and one's a Thumpjack` : lot.length > 1 ? `Clatterjacks! ${lot.length} of them` : 'A Clatterjack! It\'s after you', 2.6); this.H.say('raid.come'); }
  // (somewhere for the next of them, whoever they are: n, how many goes it's had already)
  *landing(o, n = 0, d0 = 6.5, d1 = 11) { return n < 2 ? yield* this.seek(this.up ? 9 : d0, d1, o) : (yield* this.seek(this.up ? 6 : 4, 16, o, 3.15)) || (n > 2 && (yield* this.lawning(o))) || (n > 3 && (yield* this.roading(o))); }
  *arrive(q) {
    // (nowhere to land in front of him? Then all the way round him, nearer and further; then the lawn; then anywhere at all with sky over it, the road as well. It keeps on till it's down: none of them's ever lost, and the arrow says where)
    const H = this.H, fly = q.k === 'flyer', o = V(), n = q.n || (this.inside ? 2 : 0), ok = (q.easy && !this.met && (yield* this.lawning(o))) || (yield* this.landing(o, n)); if (!ok) { q.t = 0.8; q.n = n + 1; return; }
    // (down out of the sky; or, now and then, over the fence from further off)
    let far = null; if (!fly && !q.easy && Math.random() < 0.4 && !this.up) for (let i = 0; i < 12 && !far; i++) { if (!this.more()) yield; const a = Math.atan2(o.x - H.eye.x, o.z - H.eye.z) + rnd(-0.5, 0.5), d = rnd(16, 24), x = H.eye.x + Math.sin(a) * d, z = H.eye.z + Math.cos(a) * d; if (this.open(x, z)) far = V().set(x, H.body.floor(x, z), z); }
    yield; const f = this.F.spawn(q.k, o.x, o.z, Math.atan2(H.eye.x - o.x, H.eye.z - o.z)); if (!f) { q.t = 3; return; } this.due.splice(this.due.indexOf(q), 1); const M = this.add(new this.Mind(this, f, q.k, q.easy));      // (a picture of its own for the making of it, too)
    if (far) { f.pos.copy(far); if (M.leap(o)) { this.din('spot', f.pos, 1); return; } }
    f.pos.set(o.x, o.y + (q.y || (fly ? 26 : 34)), o.z); M.vy = fly ? -9 : -15; this.din('drop', _a.set(o.x, o.y + 8, o.z), 0.9); }
  // each has its own place round you, the nearest to where it is, and most of them in front
  places() { const L = this.L.filter(M => M.f.alive && M.st !== 'leave' && !M.F.carries), n = L.length, w = Math.min(0.85, 2.3 / Math.max(1, n)); L.sort((a, b) => turn(Math.atan2(a.f.pos.x - this.H.eye.x, a.f.pos.z - this.H.eye.z) - this.front) - turn(Math.atan2(b.f.pos.x - this.H.eye.x, b.f.pos.z - this.H.eye.z) - this.front)); L.forEach((M, i) => { M.off = (i - (n - 1) / 2) * w; }); }
  landed(M, k) { const p = M.f.pos, H = this.H, d = Math.hypot(p.x - H.eye.x, p.z - H.eye.z); this.din('land', p, k); if (H.fx && H.on) { H.fx.dust(_a.copy(p).setY(p.y + 0.05), 22, 1.3 * k + (M.K.heavy ? 0.6 : 0)); H.fx.ring(_a, null, 3.4 * k, '#cdbfa6', 0.6, 0.5); } if (d < 14) for (const h of H.hands) H.buzz(h, clamp(0.7 - d * 0.045, 0.1, 0.6), 70); }
  // (the very first one: what to do about it)
  hint() { const H = this.H, t = HINT[H.on], u = this.H.o.hud; if (this.met || this.hinted || !t || !u || !u.toast) return; this.hinted = true; u.fight(H.xr ? t[0] : t[1], 5); }
  spotted(M) { this.hint(); this.noise(M, 'spot', M.f.pos, 1); if (this.H.fx && this.H.on) this.H.fx.glow(M.eye(_a), M.fly ? 0.3 : 0.45, '#ff5a22', 0.4); this.places(); this.say(M, 'raid.see'); }

  // ---------------------------------------------------------------- whose turn is it
  mayGo(M) { if (this.gap > 0 || this.spent || !this.H.on) return false; let n = 0; for (const o of this.L) if (o.busy) n++; return n < (this.wave < 3 || this.easy > 1 ? 1 : 2); }
  took() { this.gap = rnd(0.7, 1.5) * this.slack; }
  // one you can't see: it growls first
  warn(M) { const H = this.H, x = M.f.pos.x - H.eye.x, z = M.f.pos.z - H.eye.z, l = (Math.hypot(x, z) || 1) * (Math.hypot(H.look.x, H.look.z) || 1); if ((x * H.look.x + z * H.look.z) / l < 0.5) this.noise(M, 'growl', M.f.pos, 1.2); }
  jeer(M) { this.noise(M, 'jeer', M.f.pos, 1); const g = this.H.g, J = M.jeers || JEERS; if (this.spent && g.words && Math.random() < 0.7) { const p = M.f.pos; g.words.show(J[(this.jn = (this.jn || 0) + 1) % J.length], _a.set(p.x, p.y + (M.fly ? 0.7 : M.K.tall + 0.25), p.z), '#ffb37a', 0.26, 1.6, 'jeer'); } }
  // it's swung. Were you still there, and was there an arm in the way?
  strike(M) {
    const H = this.H, e = H.eye, f = M.f, dx = e.x - f.pos.x, dz = e.z - f.pos.z, d = Math.hypot(dx, dz) || 1; if (this.spent || this.up || d > M.K.reach + 0.72 || Math.abs(turn(Math.atan2(dx, dz) - f.yaw)) > 0.62) { this.say(M, 'raid.dodge'); return; }
    if (H.xr) for (const h of H.hands) { if (!h.here) continue; const x = h.palm.x - e.x, z = h.palm.z - e.z, on = -(x * dx + z * dz) / d, side = Math.abs(x * dz - z * dx) / d; if (h.palm.y > e.y - 0.38 && on > 0.18 && side < 0.36) { this.noise(M, 'tang', h.palm, 1); H.buzz(h, 1, 120); if (H.fx) H.fx.sparks(h.palm, _a.set(-dx / d, 0.4, -dz / d), 10, '#ffe0a0'); M.hp -= 0.2; M.reel(1); M.F.push(f, _a.set(-dx / d, 0, -dz / d), M.K.heavy ? 1.2 : 2.6); this.say(M, 'raid.block'); return; } }
    this.hurt(M.K.hurt * (M.easy ? 0.6 : 1) * (M.armed ? 1 : 0.5), _a.set(f.pos.x, e.y - 0.4, f.pos.z)); }
  hurt(k, from) {
    if (this.spent || this.hurtT > 0 || !this.H.on || (this.round && this.round.over)) return; const H = this.H; this.hurtT = 0.45; this.hp = Math.max(0, this.hp - k); this.quiet = 0; this.v++; this.din('hurt', null, 1); for (const h of H.hands) { H.buzz(h, clamp(0.5 + k * 2, 0.5, 1), 130); if (H.fx && h.here) H.fx.sparks(h.palm, null, 7, '#ffb36b'); } if (this.hp <= 0.001) this.run(); else H.say('raid.hurt'); }
  // run down: nothing works, and down you come, gently. They stand and laugh. Then it's all back
  run() {
    const H = this.H, W = H.who, B = H.body; this.spent = true; this.sT = SPENT; this.easy = Math.min(3, this.easy + 1); this.v++; this.din('spent', null, 1); H.screen.letGo(); for (const h of H.hands) { H.letGo(h); H.buzz(h, 0.4, 400); } if (this.P) this.P.clear(); this.shots.clear(); for (const M of this.L) if (M.st === 'held') M.reel(0.8); if (W && W.stopRopes) try { W.stopRopes(); } catch (e) { console.warn('robots', e); } if (B.own && !B.grounded) { B.rope = null; B.mode('fly'); } if (H.suit && H.suit.pose) H.suit.pose('droop'); H.say('raid.spent', { must: true }); }
  full() { const H = this.H; this.spent = false; this.hp = 1; this.quiet = 9; this.gap = 2; this.v++; this.din('back', null, 1); if (H.suit && H.suit.pose) H.suit.pose(null); if (H.fx) { _a.copy(H.body.pos).setY(H.body.pos.y + 0.4); H.fx.ring(_a, null, 5, H.me() ? H.me().trim : '#ffffff', 0.7, 0.6); } for (const h of H.hands) H.buzz(h, 0.8, 160); for (const M of this.L) if (M.f.alive && !M.out && !M.F.carries && this.mid(M, _a).distanceTo(H.eye) < 4.5) { _b.subVectors(_a, H.eye).setY(0).normalize(); M.reel(1.1); M.F.push(M.f, _b, 3); } H.say('raid.back', { must: true }); }

  // ---------------------------------------------------------------- one less
  get going() { let n = 0; for (const M of this.L) if (M.st === 'leave' || M.f.st === 'leave' || !M.f.alive) n++; return n; }
  done(f, how) {
    const i = this.L.findIndex(M => M.f === f); if (i < 0) return; const M = this.L[i]; if (M.gone) return; M.gone = true; M.free(); if (this.P) this.P.unhat(M); if (M.over) M.over(how); if (how === 'left' || M.st === 'leave') return; const H = this.H, mine = M.F === this.F, first = mine && !this.met; this.count++; this.v++; if (first) { this.met = true; put('xm_raid_met', '1'); } this.mid(M, _a); if (this.round) this.round.beat(M, how, _a); if (how !== 'smash') this.noise(M, 'wreck', _a, 0.8); this.noise(M, 'die', _a, 0.9); for (const h of H.hands) H.buzz(h, 0.9, 140); if (this.P) this.P.fleck(M, _a, UP, 18); this.hp = Math.min(1, this.hp + 0.12);
    if (H.on) { this.say(M, M.kind === 'big' ? 'raid.big' : how === 'cut' ? 'raid.cut' : 'raid.done', { pos: _a.clone(), must: first }); if (Math.random() < 0.35) H.noise('cheer', this.near(), 0.35); } }
  near() { const c = this.H.g.cast.find(q => q.rag && q.rag.root && q !== this.H.g.player.me && Math.hypot(q.rag.root.x - this.H.eye.x, q.rag.root.z - this.H.eye.z) < 16); return c ? _a.set(c.rag.root.x, 1.4, c.rag.root.z) : null; }
  // (an arm, a leg or its head's come off: heard, felt, and said)
  watch(M) { const h = M.f.has; if (!h) return; let s = 0; if (h.head === false) s |= 1; if (h.armL === false) s |= 2; if (h.armR === false) s |= 4; if (h.legL === false) s |= 8; if (h.legR === false) s |= 16; const was = M.had || 0; if (s === was) return; M.had = s; const n = s & ~was; this.noise(M, 'cut', this.mid(M, _a), 1); for (const q of this.H.hands) this.H.buzz(q, 0.6, 70); if (M.f.alive && this.H.on) this.say(M, n & 1 ? 'raid.head' : n & 6 ? 'raid.arm' : 'raid.leg', { pos: _a.clone() }); }

  update(dt) {
    this.taken = false; this.t += dt; if (!this.H.on && !this.L.length) { if (this.F) { if (this.army) this.army.update(dt); for (const S of this.sets) S.update(dt); } return; } const H = this.H, B = H.body, R = H.g.room, e = H.eye; dt = Math.min(dt, 0.06);
    if (H.on) {
      this.inside = B.inside; this.under = Math.max(0, B.pos.y - B.floor(e.x, e.z)); this.up = !this.inside && this.under > 1.5; const yaw = Math.atan2(H.look.x, H.look.z); this.front = turn(this.front + turn(yaw - this.front) * Math.min(1, dt * 0.7)); this.outT = this.inside ? 0 : this.outT + dt; this.gap -= dt; this.hurtT -= dt; this.quiet += dt;
      if (this.spent) { if ((this.sT -= dt) <= 0) this.full(); } else if (this.hp < 1 && this.quiet > 3) { const w = this.hp; this.hp = Math.min(1, this.hp + dt * (this.fighting ? 0.06 : 0.2)); if (Math.floor(w * 40) !== Math.floor(this.hp * 40)) this.v++; }
      const Q = this.round && this.round.leads ? this.round : null; if (this.on && this.P && Q) Q.lead(dt);      // (a round on: round_who.js says who's next)
      if (this.on && this.P) { if (!this.fighting) { this.wait -= dt; if (this.wait <= 0 && this.outT > 2.5 && this.under < 40) this.begin(); }
        else { if (!this.inside || Q) for (let i = this.due.length - 1; i >= 0; i--) { const q = this.due[i]; if ((q.t -= dt) <= 0) { if (this.mine() && (q.go || (q.go = this.arrive(q))).next().done) q.go = null; break; } } if (!Q && !this.due.length && !this.L.length && !(this.army && this.army.more)) this.won(); } } }
    if (!this.P || !this.shots) return; if (this.L.length || this.shots.any || this.P.going) { for (const M of this.L) { if (!M.f.alive) continue; if (M.update) M.update(dt); this.watch(M); if (M.F === this.F) this.far(M, dt); } if (this.P) { this.P.update(dt); this.shots.update(dt); }
      let n = 0; for (let i = 0; i < this.L.length; i++) { const M = this.L[i]; if (M.gone || (M.st === 'leave' && M.t > (M.K.leave || 3.5)) || (!M.f.alive && (M.deadT = (M.deadT || 0) + dt) > 0.1)) { if (M.st === 'leave' && !M.gone && M.f.alive) M.F.leave(M.f); continue; } this.L[n++] = M; } if (n !== this.L.length) { this.L.length = n; if (n) this.places(); else if (this.P) this.P.arrow.visible = false; } }
    if (this.army) this.army.update(dt); for (const S of this.sets) S.update(dt); }
  // left miles behind? It jumps in again near you, once you've slowed down
  far(M, dt) { if (!this.H.on || M.out || this.inside) return; const d = M.d; if (d < 38) { M.farT = 0; return; } if ((M.farT += dt) < 3 || this.H.body.vel.length() > 14 || this.under > 30 || !this.mine()) return; if (!this.spot(8, 12, _p)) { M.farT = 2.2; return; } M.farT = 0; const p = M.f.pos; p.set(_p.x, _p.y + 30, _p.z); M.vy = M.fly ? -9 : -15; M.set('drop'); this.din('drop', _a.copy(_p).setY(_p.y + 8), 0.8); }
  won() { this.fighting = false; if (!this.came) { this.wait = 6; if (this.army) this.army.on = false; this.v++; return; } this.wait = rnd(38, 55); if (this.easy > 0) this.easy -= 0.5; this.v++; this.din('win', null, 0.8); if (!(this.theirs && this.army && this.army.won && this.army.won())) this.H.say('raid.win', { must: true }); if (this.wave > 1) this.H.noise('cheer', this.near(), 0.6); }
}
const _p = V(), JEERS = ['HA. HA. HA.', 'IS THAT IT?', 'NICE TIGHTS.', 'BATTERIES LOW?', 'SIT DOWN, BIG LAD.', 'WE ARE NOT IMPRESSED.'];
