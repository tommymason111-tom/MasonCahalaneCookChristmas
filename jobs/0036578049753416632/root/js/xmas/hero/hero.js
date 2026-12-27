// JIMMY THE SUPERHERO. Free Roam, playing as Jimmy, either house: his costume trunk (trunk.js), and out of it four heroes of his own. This is what they all share: `H = game.hero` (null for anybody else, and in the games).
// Nothing but this little file is there till there's a suit on: H.wear(id) fetches the rest and gets it ready before he's in it.
//
// HOW EACH OF YOU USES IT
//
//   EVERYBODY   H.on 'tinsel' | 'mighty' | 'snow' | 'sunny' | null      H.wear(id) (a promise: he's in it)      H.off()      H.who the hero that's on (your class), H.info its `info`, H.me(id) what each is called (WHO, below)
//               H.xr in the headset?   H.eye, H.look where you see from and which way (THREE.Vector3: read, don't keep)   H.calm true: not now (a card's up, in a car, tiny, the secret mode, Narnia)
//               H.g the game (main.js: player, cast, room, scene, life, items, physics, npc, dream...), H.o { driving, camera, renderer, hud, app, touch, loose }
//               H.ready(mesh)  its shaders and pictures got to the graphics chip ahead (await it in load(), never in play)     H.buzz(hand, strength, ms)
//               ?hero=mighty in the address (with go=1&me=jimmy&mode=roam) and he's in it as soon as you're in
//
//   HANDS       H.hands[0] left, [1] right: { side, here (is it there?), palm (where), dir (the way the ARM points, shoulder to hand), aim (the way the hand points, like a torch), face (the way the palm faces), out (how far it's
//               held out: 0 by your side or bent up close, 1 at arm's length), up (how much of dir is upwards), grip, trigger (held down now?), fist (both, or a real hand shut), vel (how fast it's moving, m/s, as you see it:
//               walking and flying don't count), full (it's got something in it already) }
//               On a phone or a computer both are there too, in front of you and pointing where you look, and trigger/grip are whatever button(id) says.
//
//   A HERO (SWING: tinsel.js, snow.js. SKY: mighty.js, sunny.js. The files are here to be filled in: they're yours)
//     static info = { id, moves: [{ id, name, how: { vr, phone, pc }, big: true (one of the big buttons), hold: true (it's held down, not tapped), secs (how long till it's ready again) }] }      (the name, the colours and the badge are in WHO, below)
//     constructor(H)        nothing heavy: it's made once, and kept till the house is shut (H.kit)
//     async load()          its shapes and pictures, made and sent to the chip (H.ready), a bit a picture, long before he's wanted; done when the first of his powers works. rest(): the others, after it All of it stays in the scene, out of sight
//     on(), off()           he's in it, as often as he likes; it's coming off: everything of yours put back this instant, and hidden, not thrown away. Any number, word or yes/no of yours is put back to how it was after load() (keep.js)
//     dispose()             (if you've anything to throw away) the house is shut
//     update(dt)            every picture, after the hands and before the people. H.body is moved just before the next one
//     press(hand, key)      headset: 'trigger' or 'grip' gone down on H.hands[i]. true: it was yours (else it's an ordinary press and picks things up). Not asked when that hand's full, or touching something to pick up
//     release(hand, key)    and come up again
//     button(id, down)      a phone's or a computer's button for the move with that id: down true, then false when it's let go. Return false if it can't be done just now
//     special(hand, down)   (if you want it) B or Y, the upper button of that hand, gone down: true if you'd something to do with it (else it's Nan's ears, or the menu, as ever); and false when it comes up again, if it was yours
//     jump(down)            (if you want it) the jump button: true if it was yours. Otherwise it's the big leap everybody has
//     H.did(id)             call it when a move's been done: it lights up on the wrist card and on the buttons.   H.lit(id, on) for one that's going on.   H.wait(id, k) how ready it is, 0 to 1
//
//   MOVING ABOUT (SWING, SKY)      B = H.body
//     B.pos your feet, B.vel, B.grounded, B.air 'walk' | 'fly' | 'swing', B.under how far down the ground (or roof) is, B.last what it last ran into { x, y, z, nx, ny, nz, hard, t }
//     B.push(v)             a shove: up off the ground if there's any up in it (he falls as things fall: 'swing')
//     B.set(v, k)           'fly': go at v (m/s), getting there no quicker than k m/s a second (14). Call it every picture you're flying. Stop calling it and he slows, comes down gently and is stood up
//     B.set(v)              when it's 'swing': the speed is that, now.          B.mode('fly' | 'swing' | 'walk')      B.jumpTo(pos, yaw) somewhere else at once (the vanisher), made safe: gives back where he really ended up, or null
//     B.rope = (pos, vel, dt) => {}     'swing': called each little step after the falling and before the walls: change pos and vel to hang him on something (pos is his feet; H.eye goes along)
//     B.ray(from, dir, far, out)        the first solid thing that way: out { d, x, y, z, nx, ny, nz } or null: roofs, walls, trees, lamp posts, the ground.   B.top(x, z) the top of whatever's there
//     It never goes through anything solid, slows down before the edges of the map and as the ground comes up, and the headset's view is never tipped. Speeds: B.FLY { easy 14, fast 46, flat 100 } (indoors and at Tewkes Road, less: B.swift)
//
//   SMASH       smash.js is yours: `export default class Smash { constructor(H), async load(), on(), off(), update(dt), punch(pos, dir, power), lift(hand), drop(hand), throw(hand, v), stomp(power) }`. It's H.smash while a suit's on.
//               The house being shut calls dispose(): put every wall back
//   SUITS       suit.js is yours: `export default class Suit { constructor(H), async load(id), on(id), off(), update(dt), glow(k), pose(name) }`, H.suit while one's on, and beside it: badge(id) a canvas, 256 square; pic(id, move) a canvas, 128 square;
//               async trunk(H) { obj, open(k) 0 to 1 the lid and the rail, suits: [a mesh or group for each, in ORDER] }. trunk.js puts it in the house and works it
//   H.flow      flow.js: how his body leans, banks, trails and gives with what he's doing (sprung). Read by the mirrors' body and a screen's arms; it moves nothing itself
//   LINES       say.js is yours: `export default class Say { constructor(H), async load(), on(id), off(id), update(dt), say(moment, o), dispose() }`: H.say(moment, o) comes to you, from everybody. Moments so far: on, off, up, fast, land, leap, wall, roof, edge
//               and each move's own id as it's done; o { who, pos } if there's somebody it's about
//   H.raid      raid.js: the bad robots that come for him. H.raid.now is what his powers do to them (raid_powers.js) while there are any about, null when there aren't: a line apiece in your own file. H.raid.spent: his suit's run down, nothing works
//   H.round     round.js: three and a half minutes on the clock with them after him, and his score at the end
//   H.radio     radio.js: the army on their radio, talking about him. It hears everything said with H.say; H.say('ride', { what: 'heli' | 'jet' }) while he's being carried along on his line under one
//   H.theme     theme.js: his music, from the suit going on till time's up
//   H.folk      folkhit.js: what his powers do to people. H.folk.hit(at, dir, how, force, { who | r }): one way in for all of it
//   H.fx        fx.js: ring(pos, dir, size, hue), dust(pos, n, size), sparks(pos, dir, n, hue), smoke(pos, n, size), glow(pos, size, hue, secs), gust(pos, dir). H.noise(id, pos, k) noise.js: whoosh, thump, zip, pop, boom, hum...: list at the top of it
import { PHONE } from '../../quality.js'; import { picInStrips, packedInStrips } from '../../sharper.js';
import * as THREE from 'three';
import { Body } from './body.js'; import { Card } from './card.js'; import { Screen } from './screen.js'; import { Trunk } from './trunk.js'; import { Raid, RIP, LAUNCH } from './raid.js'; import { Round } from './round.js'; import { Theme } from './theme.js'; import { Radio } from './radio.js';
import { shaders, inParts } from '../../early.js'; import { picture, favour, favouring, fine } from '../../pace.js'; import * as noises from './noise.js'; import { remember, back } from './keep.js'; import { open as shelf, shut } from './shelf.js';

// THE FOUR SETS OF POWERS, in the order they're offered: what each is called (the owner's own names: spelt exactly so), what it does, and who it's a nod to (plain small letters, words only). He's always Jimmy, dressed up. The suits, colours and badges are the game's own.
// THE WORDS ARE ONLY HERE (they may change): anywhere else says H.me(id).name, and none's ever drawn into a picture. ready: he can be picked (one that isn't finished isn't offered)
export const HEAD = 'Power inspiration', NOTE = 'An unofficial family fan game, not connected with or endorsed by Marvel or DC.';
export const WHO = {
  mighty: { id: 'mighty', name: 'SuperJim', power: 'Flying', credit: 'inspired by Superman', does: 'Flies, strong as ten, laser eyes', colours: ['#1f55b0', '#eef2f7', '#6b4a30'], trim: '#b9c8dc', icon: '✊', badge: 'a clenched fist with speed lines', ready: true },
  tinsel: { id: 'tinsel', name: 'SpiderJim', power: 'Swinging', credit: 'inspired by Spider-Man', does: 'Swings on a rope, and climbs walls', colours: ['#4b535e', '#cdd4da', '#c62f36'], trim: '#d2353d', icon: '🪢', badge: 'a coil of rope with a hook', ready: true },
  snow: { id: 'snow', name: 'JimCrawler', power: 'Vanishing', credit: 'inspired by Nightcrawler', does: 'Vanishes, and turns up somewhere else', colours: ['#4a2f8a', '#f6f7ff', '#aeb8c8'], trim: '#c3b4ee', icon: '💨', badge: 'a puff of smoke with a gap in the middle', ready: true },
  sunny: { id: 'sunny', name: 'Jimtry', power: 'Sun power', credit: 'inspired by Sentry', does: 'Powered by the sun', colours: ['#ffc928', '#fffdf5', '#f28c1e'], row: '#b9570c', trim: '#ffd12e', icon: '🌅', badge: 'a rising sun', ready: true },
};
export const ORDER = ['mighty', 'tinsel', 'snow', 'sunny'];

const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, UP = V().set(0, 1, 0), KEYS = [['trigger', 'sel'], ['grip', 'sq']];
const SOON = 10, GONE = {};      // (seconds in before the other three are got ready. The one he wore last, on this device, is begun the moment he's through the door)
const LAST = 'xm_hero_last', keepOne = (id) => { try { localStorage.setItem(LAST, id); } catch (e) { /* not kept: never mind */ } }, lastOne = () => { let id = null; try { id = localStorage.getItem(LAST); } catch (e) { /* the first of them, then */ } return offered().includes(id) ? id : offered()[0]; };
const FILES = { tinsel: () => import('./tinsel.js'), mighty: () => import('./mighty.js'), snow: () => import('./snow.js'), sunny: () => import('./sunny.js') };

class Hand {
  constructor(i) { this.i = i; this.side = i ? 'right' : 'left'; this.here = false; this.palm = V(); this.dir = V().set(0, 0, -1); this.aim = V().set(0, 0, -1); this.face = V().set(0, -1, 0); this.vel = V(); this.out = 0; this.grip = this.trigger = this.fist = this.full = false; this.raw = null; this.mine = { trigger: false, grip: false }; this.was = V(); this.seen = false; }
  get up() { return this.dir.y; } }

export class Hero {
  constructor(g, o) {
    this.g = g; this.o = o; this.on = null; this.who = null; this.info = null; this.next = null; this.kits = new Map(); this.steps = []; this.set = false; this.first = null; this.at = 0; this.whole = false; this.dead = false; this.t = 0; this.eye = V(); this.look = V().set(0, 0, -1); this.hands = [new Hand(0), new Hand(1)]; this.body = new Body(this); this.fx = this.smash = this.suit = this.lines = this.folk = this.flow = null; this.lits = new Map(); this.waits = new Map(); this.tones = new WeakMap(); this.stick = { x: 0, z: 0 }; this.sp = [{ down: false, who: null }, { down: false, who: null }]; this.card = new Card(this); this.screen = new Screen(this); this.trunk = new Trunk(this); this.raid = new Raid(this); this.round = new Round(this); this.theme = new Theme(this); this.radio = new Radio(this);
    // (the dream's asked first, then us, then the little surprises: player.js wire.down)
    const P = g.player, was = P.claim, H = this; this.claim = P.claim = (h, k) => !!(was && was(h, k)) || (!H.dead && H.pressed(h, k)); this.wasClaim = was; this.ups = []; this.pn = 0; let at = -1, t0 = 0, sent = 0; this.wanted = () => this.soon || this.firstly; if (o.shaders && o.shaders.hurry) o.shaders.hurry(() => this.soon);
    // (THE NEXT PICTURE, for whoever's getting one of them ready. With nobody waiting their turn comes when it comes (pace.js), and just in the door that's up to half a second each time: everybody else is getting theirs ready too, and a suit has dozens of them. He's pressed? The very next one)
    this.turn = () => new Promise((done, no) => { const U = this.ups, out = () => { const i = U.indexOf(out); if (i >= 0) U.splice(i, 1); done(); }; U.push(out); favour().then(out, no); });
    // (AND NOT A PICTURE EACH FOR EVERY LITTLE THING: there are hundreds of those, and most are over in no time. room(mb): straight on if there's still room in this one, by the clock and by how much it's been given to send; otherwise the next.
    //  mb: about how many megabytes the bit after it is. Not for anything that has to have been drawn once: that's turn())
    this.room = async (mb = 0.25) => { const s = this.soon || this.firstly; if (at === this.pn && performance.now() - t0 < (s ? 2 : 1) && sent + mb <= (this.hurry ? 4 : s ? 2 : 1)) { sent += mb; return; }
      await this.turn(); if (at !== this.pn) { at = this.pn; t0 = performance.now(); sent = 0; } sent += mb; };
    this.wanted.turn = this.turn; this.wanted.room = this.room; this.strip = () => this.room(1);
    // (and in the middle of a long job: on with it, till this picture's had enough)
    this.bite = async () => { if (at === this.pn && performance.now() - t0 < (this.soon ? 3 : 1.5)) return; await this.turn(); if (at !== this.pn) { at = this.pn; t0 = performance.now(); sent = 0; } }; }
  get xr() { return this.o.renderer.xr.isPresenting; }
  // (everybody's in and it's settled down: time to get things ready. The menu's there before that: it's here as soon as you are)
  get still() { return !this.o.still || this.o.still(); }
  get calm() { const g = this.g, d = g.dream, D = this.o.driving, E = g.extras; return !!((d && d.phase !== 'off') || (D && D.driving) || g.player.scale < 0.5 || (E && E.away && (E.away.on || E.away.busy))); }
  me(id = this.on) { return WHO[id] || null; }
  can(id) { return !!WHO[id] && !this.calm && this.g.modeId === 'roam'; }
  // chosen on the wrist, on the screen, or at the trunk
  pick(id) { if (id !== this.on) this.wear(id); }
  // (his moves. One that doesn't work in the headset yet, vr: false, isn't on the wrist)
  get moves() { const I = this.info, x = !!this.xr; if (this.mvOf !== I || this.mvXr !== x) { this.mvOf = I; this.mvXr = x; this.mv = !I ? [] : [...(x ? I.moves.filter(m => m.vr !== false) : I.moves), ...(I.id === 'tinsel' ? [LAUNCH, RIP] : [RIP])]; } return this.mv || (this.mv = []); }

  // ---------------------------------------------------------------- into a suit, and out of it
  // what all four of them need, once: the files, and one of each. (Quick: there's nothing made for the chip here but the flash, and that comes when it comes)
  base() { return this.based || (this.based = (async () => {
    const [fx, sm, su, sa, fo, fl] = await Promise.all([import('./fx.js'), import('./smash.js'), import('./suit.js'), import('./say.js'), import('./folkhit.js'), import('./flow.js')]); if (this.dead || this.set) return; this.suits = su; this.folks = fo; this.flow = new fl.Flow(this); this.suit = new su.default(this);
    this.smash = new sm.default(this); this.lines = new sa.default(this); this.fx = new fx.Fx(this); this.fx.load().catch(e => console.warn('hero fx', e)); this.set = true; })().catch(e => { this.based = null; throw e; })); }
  // (and what can wait till one of them's ready: what his powers do to people, every wall in the place gone through (a punch needs it, a sliver a picture), and what he does to a car)
  after() { return this.aftered || (this.aftered = (async () => {
    await this.lines.load(); const p = new this.folks.FolkHit(this); await p.load(); if (this.dead) { p.dispose(); return; } this.folk = p; await this.smash.load().catch(e => console.warn('hero smash', e)); if (this.dead) return;
    const m = await import('./cars.js'); if (this.dead) return; const C = this.cars = new m.default(this); C.live = !!this.on; await C.load(); })().catch(e => console.warn('hero, after', e))); }
  // (what's solid about the house, sorted: solid.js. The game does it when it's nothing else to do; he'll be flying about it)
  async sorted() { const so = this.g.solid; for (let i = 0; so && !so.done && i < 900 && !this.dead; i++) { so.tick(this.xr ? 1 : 3); await picture(); } }
  // (on a headset their shaders are on the list that comes with the game, but nobody makes them till they're wanted, one at a time with a breather between: shaderahead.js. what: 2 the suits, 3 whoever comes for him)
  // (line: only those with that line in them)
  shaders(what, line) { const A = this.o.shaders; return !A ? null : line && A.some ? A.some(what, line) : A.want(what, true); }
  // EVERYTHING ABOUT ONE OF THEM, made once and kept till the house is shut: what he can do (h: put on and taken off after that, never made again: keep.js), his suit on the chip, the little pictures of his moves
  // (all: he can go on, and the first of what he does works. more(): the rest of it)
  kit(id) {
    let K = this.kits.get(id); if (K) return K; this.kits.set(id, K = { id, info: null, h: null, new: null, ready: false, done: false, all: null, going: null }); const t0 = performance.now();
    K.all = (async () => {
      const [m] = await Promise.all([FILES[id](), this.base(), shelf(id), shelf('sky')]), C = m.default, U = this.suit; K.info = C.info; if (this.dead) return; const h = new C(this);
      await Promise.all([U.few && U.have.size > 1 && this.on !== id && this.next !== id ? null : U.load(id), (async () => { await h.load(); if (this.dead) { if (h.dispose) h.dispose(); return; } K.new = remember(h, this); K.h = h; })(), this.card.pics.ahead(id, C.info.moves)]); K.ready = true; K.ms = Math.round(performance.now() - t0);
    })().catch(e => { console.warn('hero ' + id, e); this.kits.delete(id); if (this.dead) return; if (this.next === id) { this.next = null; this.body.off(); this.turned(); } else if (this.on === id && !this.who) this.off(); });
    K.more = () => K.going || (K.going = K.all.then(async () => { if (this.dead || !K.h) return; if (K.h.rest) await K.h.rest(); await this.suit.rest(id); K.done = true; shut(id); }).catch(e => console.warn('hero ' + id, e))); return K; }
  // GOT READY AHEAD: whichever he wore last, straight away (update); the rest ten seconds after he's in, or the moment he opens the menu, a sliver of a picture at a time. The one he wore last, then whoever comes for him (they're after him the moment it's on), then the other three, then the rest of what they all do. If he's changed before one's ready, that one's made first
  async warm() {
    const quiet = async () => { while (!this.dead && (this.calm || this.next || (this.on && (!this.whole || this.raid.busy)))) await new Promise(r => setTimeout(r, 200)); if (this.dead) throw GONE; }, T = this.stages = [], lap = async (n, p) => { await quiet(); const t1 = performance.now(); await p(); T.push(n + ' ' + Math.round(performance.now() - t1)); };
    try {
      await lap('files', () => this.base()); const ids = [this.first, ...offered().filter(id => id !== this.first)]; await lap(this.first, () => this.kit(this.first).all); await lap('bad guys', () => this.raid.load()); await lap('roofs', () => this.body.ahead()); this.suits.fetched(offered()); await lap('shaders', () => this.shaders(2)); for (const id of ids.slice(1)) await lap(id, () => this.kit(id).all); await lap('people and cars', () => this.after()); for (const id of ids) await lap(id + ' the rest', () => this.kit(id).more());
      await lap('solid', () => this.sorted()); if (this.xr) await lap('board', () => this.round.ready()); this.warmed = 'done';
    } catch (e) { if (e !== GONE) console.warn('hero, ahead', e); } }

  // INTO ONE OF THEM, in the very picture he's pressed it: the light, the noise, the suit and what he can do. (Pressed before it's all been got ready? The noise and the great jumps at once, and the rest the moment each bit's there: he's never kept waiting for the lot)
  wear(id) {
    if (!WHO[id] || this.dead || this.calm || this.g.modeId !== 'roam') return Promise.resolve(false); if (this.on === id) return Promise.resolve(true); const K = this.kit(id), all = K.all.then(() => this.on === id); if (this.next === id) return all; this.took = []; this.at = performance.now(); this.next = id; keepOne(id); this.noise('change', null, 0.8); for (const h of this.hands) this.buzz(h, 0.5, 60);
    if (this.set) this.into(id); else { this.body.on(); this.turned(); this.base().then(() => { if (this.next === id && !this.dead) this.into(id); }, () => {}); } if (!K.done) K.all.then(() => favouring(() => this.raid.here())).then(() => K.more()).then(() => this.after()).then(() => { if (this.on === id) this.sorted(); }); return all; }
  into(id) { if (this.on) this.off(true); this.flow.clear(); this.next = null; this.on = id; this.whole = false; this.lits.clear(); this.waits.clear(); this.body.on(); this.flash(id); if (this.suit.few && !this.suit.have.has(id)) this.suit.load(id).catch(e => console.warn('hero suit', e)); this.put(); this.worn = 0; this.steps = [() => {}, () => { this.smash.on(); if (this.cars) this.cars.on(); this.lines.on(id); this.say('on'); }, () => this.raid.start(), () => {}, () => this.turned()]; }
  // (whatever's there by now that he hasn't got on)
  put() {
    const id = this.on, K = this.kits.get(id), lap = (n) => { if (this.took.length < 9) this.took.push(n + ' ' + Math.round(performance.now() - this.at)); }; if (!K) return;
    if (this.suit.id !== id && this.suit.have.has(id)) { this.suit.on(id); lap('suit'); } if (!this.info && K.info) { this.info = K.info; if (!this.steps.length) this.turned(); } if (!this.who && K.h) { this.who = K.h; back(K.new); this.guard(K.h, 'on'); lap('moves'); } this.whole = !!this.who && this.suit.id === id; }
  turned() { this.card.turned(); this.screen.turned(); }
  // (quick: into another one, not back to his jumper)
  off(quick = false) {
    const id = this.on; if (!quick && this.next) { this.next = null; if (!id) { this.body.off(); this.turned(); } } if (!id) return; if (!quick) this.say('off'); const last = quick || this.dead || !this.fx ? null : id; this.on = null; this.steps.length = 0; const h = this.who; this.who = this.info = null;
    for (const [n, f] of [['hero', () => h && h.off()], ['cars', () => this.cars && this.cars.off()], ['smash', () => this.smash.off()], ['folk', () => this.folk && this.folk.off()], ['suit', () => this.suit.off(quick)], ['lines', () => this.lines.off(id)], ['fx', () => this.fx.clear()], ['body', () => this.body.off(quick)]]) try { f(); } catch (e) { console.warn('hero off ' + n, e); }
    if (last) { this.flash(last, 0.5); this.noise('change', null, 0.4); } for (const q of this.hands) q.mine.trigger = q.mine.grip = false; if (!quick) { this.guard(this.raid, 'stop', this.dead || this.calm || this.g.modeId !== 'roam'); this.guard(this.round, 'clear'); this.steps.push(() => this.turned()); } }

  // a flash of light and a gust in his own colour. (All below your eyes and round about you: it never whites out what you're looking at. k: how much of it)
  flash(id, k = 1) {
    const F = this.fx, W = WHO[id], p = this.g.player.head, f = this.body.floor(p.x, p.z), a = W.trim, b = W.row || W.colours[0], P = _a.set(p.x, f + 0.06, p.z); if (!F || !F.m) return;
    F.ring(P, null, 2.6 * k, a, 0.55, 0.5); F.ring(P.setY(f + 0.75), null, 1.7 * k, b, 0.42, 0.6); P.setY(Math.min(p.y - 0.55, f + 1)); F.glow(P, 1.3 * k, b, 0.42); for (const h of this.hands) if (h.here && h.seen) F.glow(h.palm, 0.34 * k, a, 0.5);
    for (let i = 0; i < 10; i++) { const q = i * 0.628; F.gust(_b.set(p.x + Math.cos(q) * 0.5, f + 0.5, p.z + Math.sin(q) * 0.5), _c.set(Math.cos(q), 0.45, Math.sin(q)).multiplyScalar(0.5 * k), 3, i & 1 ? a : b); } }

  // ---------------------------------------------------------------- each picture. move: before the player's own (player.js), so your hands and what's in them are where you've got to; update: after it
  // (tilt: true just before the picture's drawn, false just after it. A hero may tip the view over for it: tinsel_flip.js)
  tilt(on) { if (this.who && this.who.tilt) this.guard(this.who, 'tilt', on); }
  move(dt) { if (this.on || this.next) this.body.move(dt); if (this.on) this.flow.update(dt); }
  update(dt) {
    this.t += dt; this.pn++; if (this.ups.length && this.soon) for (let i = this.hurry ? 3 : fine() ? 2 : 0; i > 0 && this.ups.length; i--) this.ups[0](); if (!this.first && this.g.modeId === 'roam' && !this.calm) { this.first = lastOne(); favouring(() => this.kit(this.first)); } if (!this.warmed && (this.t > SOON ? this.still : this.choosing) && this.g.modeId === 'roam' && !this.calm) { this.warmed = 'going'; this.warm(); } if (this.steps.length) try { this.steps.shift()(); } catch (e) { console.warn('hero on', e); } if (this.on && !this.whole) this.put(); if (this.next && !this.on && (this.calm || this.g.modeId !== 'roam')) this.off(); if (this.on && (this.calm || this.g.modeId !== 'roam')) { const D = this.o.driving, w = this.g.player.scale < 0.5 ? "You're too small for the suit: it's off" : D && D.driving ? "You can't drive in the suit: it's off" : "The suit's off for now"; this.off(); if (this.o.hud && this.o.hud.toast) this.o.hud.fight(w, 3); } this.card.update(dt); this.screen.update(dt); this.guard(this.trunk, 'update', dt); if (!this.on) { this.look.copy(this.g.player.fwd); this.eye.copy(this.g.player.head); } this.guard(this.round, 'update', dt); this.guard(this.raid, 'update', dt); if (!this.on || this.worn > 4) this.guard(this.theme, 'update', dt); this.guard(this.radio, 'update', dt); if (!this.on) { const F = this.fx; if (F && F.m && F.n && (F.m.visible || F.n.visible)) F.update(dt); return; }
    this.look.copy(this.g.player.fwd); this.eye.copy(this.g.player.head); this.reach(dt); this.specials(); this.guard(this.who, 'update', dt); this.guard(this.round, 'still'); const n = ++this.worn; if (n > 2) this.guard(this.smash, 'update', dt); if (n > 3) this.guard(this.cars, 'update', dt); if (n > 4) this.guard(this.folk, 'update', dt); this.guard(this.suit, 'update', dt); if (n > 1) this.guard(this, 'shade', dt); if (n > 5) this.guard(this.lines, 'update', dt); this.fx.update(dt); }      // (n: the pictures since he changed. The first of anything's the slowest, and they needn't all have their first in the very picture he's pressed it: his tune's the sixth, and the whistle's the third, round.js)
  // (he's pressed, and it isn't all there yet: whoever's getting it ready has more of each picture. main.js)
  // (soon: that, or he's in it and nobody's come for him yet, because they're still being got ready)
  get soon() { return !this.dead && (!!this.hurry || (!!this.on && this.raid.busy)); }
  get hurry() { return this.next || (this.on && !this.whole) ? (performance.now() - this.at < 1200 ? 2 : 1) : 0; }
  // (the one he wore last isn't all there yet: he may well press it the moment he's in)
  get firstly() { const K = !this.dead && this.first && this.kits.get(this.first); return !!K && !K.ready; }
  // (he's looking at the menu, on his wrist or on the screen)
  get choosing() { const w = this.g.wrist; return this.trunk.k > 0 || (this.xr ? !!(w && w.open) : !!this.screen.menu); }
  // (his own bare hands, out in full sun: they bleached nearly white held up in front of the sky. They keep their colour: eased down outdoors, and back again in the house)
  shade(dt) { const S = this.suit && this.suit.S; if (!S || !S.skins || !S.skins.size) return; const R = this.g.room, e = this.eye, out = R.indoors && R.indoors(e.x, e.z) && e.y < 3.2 ? 0 : 1; this.sun = this.sun == null ? out : this.sun + (out - this.sun) * Math.min(1, dt * 2.5); for (const m of S.skins.values()) { let c = this.tones.get(m); if (!c) this.tones.set(m, c = m.color.clone()); m.color.copy(c).multiplyScalar(1 - (S.J.bare && S.J.bare.skin ? 0.1 : 0.38) * this.sun); } }
  // (one that goes wrong says so once, and never stops the game)
  guard(it, f, a, b) { if (!it || !it[f]) return undefined; try { return it[f](a, b); } catch (e) { if (!it.bad) { it.bad = true; console.warn('hero ' + f, e); } return undefined; } }

  // ---------------------------------------------------------------- your hands
  reach(dt) {
    const p = this.g.player, xr = this.xr, cam = this.o.camera, yaw = Math.atan2(-this.look.x, -this.look.z), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    for (const h of this.hands) {
      const r = xr ? p.handByHandedness(h.side) : null, s = h.i ? 1 : -1; h.raw = r; if (xr) { h.here = !!(r && r.tracked); if (!h.here) { h.trigger = h.grip = h.fist = false; h.out = 0; h.vel.set(0, 0, 0); h.seen = false; this.letGo(h); continue; }
        h.palm.copy(r.palm); h.aim.set(0, 0, -1).applyQuaternion(r.ctrl.getWorldQuaternion(_q)); h.face.set(-s, 0, 0).applyQuaternion(r.quat); h.trigger = r.sel; h.grip = r.sq; h.fist = r.isHand ? r.sel : r.sel && r.sq; h.full = !!(r.held || r.heldPart || r.extra || r.door || r.teddy || r.remoteGrab);
        // (the arm: from about where that shoulder is, under your head)
        _a.set(this.eye.x + rx * 0.17 * s, this.eye.y - 0.24, this.eye.z + rz * 0.17 * s); h.dir.subVectors(h.palm, _a); const d = h.dir.length(); if (d > 0.05) h.dir.divideScalar(d); else h.dir.copy(h.aim); h.out = clamp((d - 0.26) / 0.34, 0, 1);
      } else { h.here = true; cam.updateMatrixWorld(true); { const G = h.i ? p.flatGrip : p.flatGripL; if (G && G.visible && G.parent) G.getWorldPosition(h.palm); else h.palm.set(0.2 * s, -0.2, -0.42).applyMatrix4(cam.matrixWorld); }      // (the hand you can see, wherever it is just now: arms.js)
         h.dir.copy(this.look); h.aim.copy(this.look); h.face.copy(this.look); h.full = !!(h.i && p.flatHolder && p.flatHolder.held); h.out = h.fist ? 1 : 0.5; }
      // (how fast, as you see it: against your own room, not the world)
      _b.copy(h.palm); p.rig.worldToLocal(_b); if (h.seen && dt > 1e-4) { _c.subVectors(_b, h.was).divideScalar(dt).applyQuaternion(p.rig.quaternion); h.vel.lerp(_c, Math.min(1, dt * 30)); } else h.vel.set(0, 0, 0); h.was.copy(_b); h.seen = true; if (this.raid.spent) { this.letGo(h); h.trigger = h.grip = h.fist = false; }      // (his suit's run down: raid.js)
      h.shutT = h.grip || h.fist ? (h.shutT || 0) + dt : 0;      // (how long it's been shut: a fist that was shut before it got there is a punch, and one that's closing on somebody isn't)
      if (xr) for (const [k] of KEYS) if (h.mine[k] && !h[k]) { h.mine[k] = false; this.up(h, k); } } }
  letGo(h) { for (const [k] of KEYS) if (h.mine[k]) { h.mine[k] = false; this.up(h, k); } }
  up(h, k) { const Q = this.raid.P; if (Q && (k === 'grip' || (h.raw && h.raw.isHand)) && Q.release(h)) return; this.guard(this.who, 'release', h, k); }
  // a button's gone down in the headset. (player.js hands this over before it picks anything up)
  pressed(r, k) {
    if (!this.xr) return false; if (r.handedness === 'right' && this.g.wrist && this.g.wrist.finger) return true; if (this.guard(this.round, 'pressed', r, k)) return true; if (!this.on || this.calm || this.raid.spent || this.g.player.menuLock) return false; const h = this.hands[r.handedness === 'right' ? 1 : 0], key = k === 'sel' ? 'trigger' : 'grip'; if (r.held || r.heldPart || r.extra || r.door || r.teddy || r.remoteGrab) return false; if (!(this.who && this.who.F && this.who.F.air) && this.touching(r)) return false;      // (flying past somebody's not picking them up)
<<<<<<< HEAD
    h[key] = true; h.fist = r.isHand ? h.trigger : h.trigger && h.grip; const Q = this.who && this.who.clings ? null : this.raid.now, y = !!(Q && (key === 'grip' || r.isHand) && this.guard(Q, 'grab', h)) || !!this.guard(this.who, 'press', h, key); if (y) h.mine[key] = true; return y; }
=======
    h[key] = true; h.fist = r.isHand ? h.trigger : h.trigger && h.grip; const Q = this.raid.now, y = !!(Q && (key === 'grip' || r.isHand) && this.guard(Q, 'grab', h)) || !!this.guard(this.who, 'press', h, key); if (y) h.mine[key] = true; return y; }
  // B / Y, THE SPECIAL: the upper button of either hand. special(hand, down) -> true if he's used it, and then it's nothing else that press: not Nan's ears, the menu or a trick. (Whoever looks at that button asks here first, nantalk.js, antics.js, vrhouse.js; whoever's first gets it asked of him, once a press: his own special(h, down) in his file, true if it had something to do)
  special(hand, down) {
    const i = hand === 0 || hand === 'left' || (hand && hand.i === 0) ? 0 : 1, S = this.sp[i], W = this.who; if (down) { if (!S.down) { S.down = true; const v = this.g.vr; S.who = this.on && this.whole && W && W.special && !this.calm && !this.raid.spent && !this.g.player.menuLock && !(v && v.open) && this.hands[i].here && this.guard(W, 'special', this.hands[i], true) ? W : null; } return !!S.who; }
    if (!S.down) return false; const was = S.who; S.down = false; S.who = null; if (was && was === W) this.guard(W, 'special', this.hands[i], false); return !!was; }
  specials() { if (this.xr) for (const h of this.hands) { const r = this.g.player.handByHandedness(h.side), p = r && r.tracked && !r.isHand && r.source && r.source.gamepad, b = p && p.buttons[5]; this.special(h, !!(b && b.pressed)); } }
>>>>>>> next-133c
  // (its own hand's right on something you'd pick up, or on somebody: that comes first)
  touching(r) { const p = this.g.player, R = 0.13; for (const it of this.g.items.items) if (!it.dead && !it.heldBy && it.pos.distanceToSquared(r.pos) < R * R) return true; if (this.who && this.who.X) return false; for (const c of p.cast || []) if (c.partAt(r.pos, 0.05)) return true; return false; }      // (the strong ones have their own way of taking hold of people: folkhit.js take)
  buzz(h, a = 0.4, ms = 40) { if (h && h.raw && h.raw.pulse) h.raw.pulse(a, ms); }

  // ---------------------------------------------------------------- the jump button: the big leap (player.jump is this while there's a suit on)
  jump() { if (this.who && this.who.jump && this.guard(this.who, 'jump', true)) return true; return this.body.leap(); }

  // ---------------------------------------------------------------- what's lit, what's said, what's heard
  did(id) { this.lits.set(id, Math.max(this.lits.get(id) || 0, this.t + 0.8)); this.say(id); }
  lit(id, on) { if (on) this.lits.set(id, 1e9); else if (this.lits.get(id) === 1e9) this.lits.set(id, this.t + 0.25); }
  isLit(id) { return (this.lits.get(id) || 0) > this.t; }
  wait(id, k) { this.waits.set(id, k); }
  say(m, o) { this.guard(this.radio, 'hear', m, o); if (this.lines) this.guard(this.lines, 'say', m, o); }
  hum(kind) { return noises.hum(kind); }
  noise(id, pos = null, k = 1) { try { noises.noise(id, pos, k); } catch (e) { /* no sound: never mind */ } }

  async ready(o) { const R = this.o.renderer, S = new Set(); await shaders(o, () => !this.dead, this.wanted); if (this.dead) return; if (self.__laps) self.__laps.push([o.name + ' shaders', performance.now()]); o.traverse(m => { for (const x of [].concat(m.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap']) if (x[k] && x[k].image) S.add(x[k]); }); for (const t of S) { if (R.properties.get(t).__webglTexture && R.properties.get(t).__version === t.version) continue; if (!await picInStrips(R, t, this.strip, () => 1, 5e5) && !await packedInStrips(R, t, this.strip)) R.initTexture(t); await this.room(); if (this.dead) return; }      // (the army's pictures are 17 MB each, and all at once that was a stop. A megabyte at a time, as many as a picture has room for)
    const L = []; o.traverse(m => { if (m.isBatchedMesh && !L.includes(m)) L.push(m); }); if (L.length) await this.shaders(3, '#define USE_BATCHING'); if (this.dead) return; for (const m of L) { await inParts(m, () => !this.dead, this.wanted); if (this.dead) return; } }      // (and what they're made of: 3 MB, the moment the first of them turned up)
  // a new game, out of the headset: he's himself again
  clear() { this.off(); this.theme.stop(0.4); this.raid.clear(); this.round.clear(); }
  dispose() { this.off(); this.dead = true; if (this.o.shaders && this.o.shaders.hurry) this.o.shaders.hurry(null); this.theme.dispose(); for (const K of this.kits.values()) if (K.h && K.h.dispose) try { K.h.dispose(); } catch (e) { console.warn('hero dispose', e); } this.kits.clear(); this.steps.length = 0; this.body.off(); this.body.done(); this.round.dispose(); this.radio.dispose(); this.raid.dispose(); this.card.dispose(); this.screen.dispose(); this.trunk.dispose(); for (const it of [this.cars, this.smash, this.suit, this.lines, this.folk, this.fx]) if (it && it.dispose) try { it.dispose(); } catch (e) { console.warn('hero dispose', e); } this.smash = this.suit = this.lines = this.folk = this.fx = null; if (this.g.player.claim === this.claim) this.g.player.claim = this.wasClaim; }
}
export { UP };
// (behind the door, while the house is still coming: the one he wore last off the device and unpacked, so it's there as he walks in. Nothing's made for the chip, and it's the last of what's fetched there: line.js. Never worn one? Then nothing: a first visit fetches no more than it did)
export const ahead = () => { try { if (!localStorage.getItem(LAST)) return; } catch (e) { return; } const id = lastOne(); shelf(id); shelf('sky'); FILES[id]().catch(() => {}); return import('./suit.js').then(m => m.set(id)).catch(() => {}); };
export const offered = () => ORDER.filter(id => WHO[id].ready);
// (?hero=mighty: straight into it, for tests)
export function open(g, o) { const H = new Hero(g, o), id = new URLSearchParams(location.search).get('hero'); if (id && WHO[id]) H.wear(id); return H; }
