// A PROPER GAME OF POOL at the clubhouse: who you're playing, whose go it is, what's just happened and who's won. (The table, the balls and your own shot: js/levels/clubpool.js, poolshot.js. The rules: pool_rules.js.
// What the others go for: pool_play.js. Them walking round and playing it: pool_who.js. The cards and the chalkboard: pool_ui.js. What they say: pool_say.js.)
//
//   pool = new PoolMatch(g); pool.update(dt) every picture     g: main.js's game
//   pool.ask()              who d'you want to play?          pool.start(who)     'clive', 'norman', one of the family, { two: id } for two of you taking turns, or null for a knock-about
//   pool.whacked(c)        you've hit c with the cue (cuewhack.js)      pool.careful(c)     or nearly had Nan
//   pool.stop(now)          that's that: the table's anybody's again, and everybody goes back to what they were doing      pool.dispose()
//
// Pick up the cue (headset) or press PLAY POOL (phone, computer) and it asks who you want to play. Clive and Norman are there most days and get off the table for you; the family come over from Nan's.
// Two of you: it says when to swap over, and whose go it is. Nobody's timed. You can go to the bar in the middle of it; go right out of the clubhouse and the game's over.
// How good they are goes by how you're getting on (kept on the device). The chalkboard on the wall is the score while you play, and the ladder the rest of the time: real wins go up on it, and stay.
// Not in Nan's Hangry. In Fling the Family (they're all in the queue) it's two of you, or a knock-about.
import * as THREE from 'three';
import { POOL, clubWorld, clubLocal } from '../levels/clubspec.js';
import { Frame, told, doing } from './pool_rules.js';
import { choose, sees, learn, levelOf, colour, WHITE, SPEC } from './pool_play.js';
import { Rival, Ways } from './pool_who.js';
import { Cards, Board, Strip } from './pool_ui.js';
import { line, BETTER } from './pool_say.js';
import { FAMILY, FAMILY_IDS } from './family.js';
import { cueShape, cueMat } from './npc.js';

const LADDER = 'xm_pool_ladder', SKILL = 'xm_pool_skill', LAST = { Joan: 6, Ron: 4, Maureen: 4, Derek: 3, Sheila: 1, Ken: 1 };      // (what's on the board already)
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no room: never mind */ } };
const LOCALS = { clive: { name: 'Clive', ball: 'red', color: '#a3262b' }, norman: { name: 'Norman', ball: 'yellow', color: '#4a6b2a' } };
const nameOf = (id, me) => (LOCALS[id] ? LOCALS[id].name : id === 'joan' ? (me === 'joan' ? 'Joan' : 'Nan') : (FAMILY[id] || {}).name || 'Player two'), onBoard = (id) => (id === 'joan' ? 'Joan' : nameOf(id)), chance = (p) => Math.random() < p, _w = [0, 0];

export class PoolMatch {
  constructor(g) { this.g = g; this.T = null; this.cards = new Cards(g); this.strip = new Strip(); this.board = null; this.ways = null; this.f = null; this.sides = null; this.st = 'off'; this.t = 0; this.gone = 0; this.won = [0, 0]; this.leaving = []; this.loose = false; this.down = false; this.dead = false; this.q = []; this.sore = null; this.sawT = 0; }
  get club() { const P = this.g.room.park; return P && P.club; }
  get on() { return this.st !== 'off'; }
  get xr() { return this.g.renderer.xr.isPresenting; }
  get touch() { return !this.xr && matchMedia('(pointer: coarse)').matches; }
  get mode() { return this.g.modeId; }
  you() { const h = this.g.player.head; return clubLocal(h.x, h.z); }
  cueOf() { return [cueShape(), cueMat()]; }
  // where everybody else in there is (the building's metres)
  folk(but) { const L = [], N = this.g.npc; if (N) for (const c of N.on) if (c !== but && !c.seated) L.push(clubLocal(c.pos.x, c.pos.z)); const r = this.rival; if (r && r.c !== but && r.keep) L.push(r.at()); return L; }
  // can't be seen from where you are, looking the way you are
  unseen(x, z) { const p = this.g.player, dx = x - p.head.x, dz = z - p.head.z, d = Math.hypot(dx, dz), f = p.fwd; return d > 1.5 && (dx * f.x + dz * f.z) / (d * (Math.hypot(f.x, f.z) || 1)) < 0.2; }

  // ---------------------------------------------------------------- the table: ours while you're in the clubhouse
  hook(T) {
    const was = this.T; if (was) { was.onPlay = was.onBack = was.onCue = was.onShot = was.wrong = was.who = was.game = null; if (!was.gone) was.can(null); } if (this.board) { this.board.dispose(); this.board = null; } this.T = T; if (!T) return;
    T.onPlay = () => this.play(); T.onBack = () => { this.down = false; if (this.on) this.ask(); }; T.onCue = () => { if (!this.on && !this.loose && !this.cards.on && this.mode !== 'hangry') this.ask(); }; this.ways = this.ways || new Ways(this.club); this.board = new Board(T.group); this.chalk(); }
  // PLAY POOL's been pressed
  play() { this.down = true; if (this.mode === 'hangry' || this.loose || this.on) { this.T.view(true); if (this.st === 'swap') this.next(); return; } this.down = false; this.ask(); }
  note(t, s = 3) { this.g.hud.tip('pool-news', { title: 'Pool', line: t, flat: t }, s); }
  // what you're on, along the top (your wrist, in the headset). Fling has its own up there
  say(t) { this.line = t; if (this.mode === 'fling') return; const put = () => { if (t !== this.line) return; if (this.xr && this.g.wrist) this.wrist(t); else if (t || this.said) this.g.hud.objective(t); this.said = !!t; }; if (t && this.xr && this.long) this.q.push([1.8, put]); else put(); this.long = false; }      // (long: the headset's one note at a time, and there's a foul to read first)

  // (on your left wrist: a buzz when it's come round to you. The board by the table has it as well: club_boards.js)
  wrist(t) { const w = this.g.wrist; if (!t) { w.hide('pool'); return; } const me = this.st === 'you', S = t.split('. '), n = me && S.length > 1 ? 2 : 1; w.show('pool', { title: 'Pool', line: S.slice(0, n).join('. ').replace(/\.$/, ''), small: S.slice(n).join('. ') || this.why || (me ? 'Hold the trigger, pull back, let go' : ''), quiet: !me }); }

  // ---------------------------------------------------------------- who are you playing?
  here(id) { const N = this.g.npc, c = N && N.on.find(q => q.P.id === id); return c && c.faded === 1 && !c.down ? c : null; }
  family() { const g = this.g; return this.mode === 'roam' ? g.cast.filter(c => c.id !== g.me && FAMILY[c.id] && c.rag.mesh && !c.down) : []; }
  ask() {
    const g = this.g, L = []; if (this.on) { if (this.st === 'over') return; const n = this.names; this.cards.show({ title: 'Your game of pool', sub: `${n[0]} ${this.won[0]}, ${n[1]} ${this.won[1]}`, cancel: () => {}, items: [{ name: 'Carry on', color: '#1f6a4a', wide: true, fn: () => { if (!this.xr) { this.down = true; this.T.view(true); } if (this.st === 'swap') this.next(); } }, { name: 'Start this one again', color: '#2a3f7a', wide: true, fn: () => this.rack() }, { name: 'Pack up', wide: true, fn: () => this.stop() }] }); return; }
    this.T.can('-');      // (nobody hits anything while it's asking)
    if (this.mode === 'roam') for (const id of ['clive', 'norman']) if (this.here(id)) L.push({ name: LOCALS[id].name, sub: 'here already', ball: LOCALS[id].ball, color: LOCALS[id].color, fn: () => this.start(id) });
    const F = this.family(); for (const c of F) L.push({ name: nameOf(c.id, g.me), face: c.id, color: FAMILY[c.id].color, fn: () => this.start(c.id) });
    L.push({ name: 'Two of us, taking turns', wide: true, color: '#1f6a4a', fn: () => this.pair() }, { name: 'Just knocking about', wide: true, color: '#7a5a3a', fn: () => this.start(null) });
    this.cards.show({ title: L.length > 2 ? 'Who are you playing?' : 'A game of pool?', cols: 4, items: L, cancel: () => { this.T.can(null); if (this.xr) this.loose = true; } });
  }
  pair() { const g = this.g; this.cards.show({ title: "Who's the other one?", sub: this.xr ? 'You swap the headset over between goes.' : this.touch ? 'You pass it over between goes.' : 'You swap over between goes.', cols: 4, items: FAMILY_IDS.filter(id => id !== g.me).map(id => ({ name: nameOf(id, g.me), face: id, color: FAMILY[id].color, fn: () => this.start({ two: id }) })).concat([{ name: 'Somebody else', wide: true, color: '#7a5a3a', fn: () => this.start({ two: 'guest' }) }]), cancel: () => this.T && this.T.can(null) }); }

  // ---------------------------------------------------------------- off we go
  start(who) {
    const g = this.g, T = this.T; if (!T) return; this.end(); if (who === null) { this.loose = true; T.game = T.onShot = T.wrong = T.who = null; T.can(null); T.rack(); if (!this.xr) { this.down = true; T.view(true); } this.note("The table's yours. It sets itself up again when they're all down.", 4); return; }
    const S = this.sides = [{ id: g.me, me: true }, null]; this.won = [0, 0]; this.first = 0; this.holder = 0; this.two = !!who.two;
    if (who.two) { S[1] = { id: who.two, me: true }; this.names = [nameOf(g.me, g.me), nameOf(who.two, g.me)]; }
    else { const npc = LOCALS[who], c = npc ? this.here(who) : g.cast.find(q => q.id === who); if (!c) { this.sides = null; T.can(null); this.note(`${nameOf(who, g.me)}'s busy. Try somebody else.`); return; } this.names = ['You', nameOf(who, g.me)]; const i = this.leaving.findIndex(r => r.c === c); if (i >= 0) this.leaving.splice(i, 1)[0].drop();
      if (g.npc) g.npc.game.off = true; this.rival = S[1] = new Rival(this, c, npc ? 'npc' : 'family'); this.rival.come(); if (npc) this.chat('come', 1, 0.6); else this.note(`${this.names[1]}'s on the way over. You break!`, 3.5); }
    this.down = !this.xr; this.loose = false; T.game = this; T.onShot = (s) => this.after(s); T.wrong = (i) => this.wrong(i); T.who = () => this.whereabouts(); this.skill = read(SKILL)[g.me] || null; this.rack(); }
  // set them up. Whoever lost the last one breaks
  rack() { const T = this.T; if (!this.sides) return; this.cards.hide(); this.q.length = 0; if (this.rival && this.rival.busy) this.rival.rest(); this.f = new Frame({ breaks: this.first }); T.hand(false); T.rack(); T.can('-'); this.st = 'told'; this.t = 0.4; this.news = this.foulT = this.why = ''; this.fouled = this.inHand = false; this.chalk(); this.down = !this.xr; if (this.down) T.view(true); }      // (down over it: BACK, then START AGAIN, had left you stood up)
  // where whoever's go it is is stood, or going to (the table's metres): the view keeps out of their way. null: you, or nobody
  whereabouts() { const R = this.rival, p = R && (R.sh ? R.p : R.stage === 'stood' ? R.at() : null); if (!p) return null; _w[0] = p[0] - POOL.x; _w[1] = p[1] - POOL.z; return _w; }
  wrong(i) { const f = this.f; if (!f || f.win !== null) return false; const on = f.on(), c = colour(i); return on === 'any' ? f.broken && c === 'black' : c !== on; }

  // whose go is it?
  next() {
    const f = this.f, T = this.T, i = f.turn, p = this.sides[i]; if (f.win !== null) { this.over(); return; }
    // (the white's gone down, or they've two shots and can't see one of theirs: it's theirs to put down behind the line)
    const free = T.up[WHITE] !== 2; this.inHand = free || this.inHand && this.st === 'swap' || f.broken && f.shots > 1 && this.fouled && !sees(T.sums, f.on()); this.fouled = false; this.chalk();
    if (!p.me) { if (free) T.place(0, SPEC.line - 0.06); this.say(doing(f, this.names)); T.can(p.id); this.st = 'think'; this.t = p.here ? 0.5 + Math.random() * 0.5 : 0.4; return; }
    if (this.two && i !== this.holder) { T.can('-'); if (free) T.place(0, SPEC.line - 0.06); this.st = 'swap'; const n = this.names[i], vr = this.xr; this.say(`${n}'s go`);
      this.cards.show({ title: `${n}'s go!`, sub: [this.foulT, doing(f, this.names).replace(/^[^.:]*'s go[.:] ?/, '').replace(/^./, c => c.toUpperCase()) || 'Pot a red or a yellow.'].filter(Boolean).join(' '), items: [{ name: vr ? `Headset over to ${n}. Then press this` : this.touch ? `Pass it to ${n}, then press this` : `${n}: press this when you're ready`, wide: true, color: '#1f6a4a', fn: () => { this.holder = i; if (this.xr && this.g.vr && this.g.vr.A.height) this.g.vr.A.height(); this.go(); } }] }); return; }
    this.go(); }
  go() { const T = this.T; T.can('me'); if (this.inHand) T.hand(true); this.st = 'you'; this.say(doing(this.f, this.names) + (this.inHand ? ' Move the white if you like: behind the line.' : '')); if (this.down && !this.xr) T.view(true); }

  // it's stopped rolling: what's that mean?
  after(s) {
    const f = this.f, T = this.T; if (!f || !this.sides || f.win !== null) return; const by = f.turn, p = this.sides[by], r = f.shot(s), W = told(f, r, s, this.names); T.can('-'); this.inHand = false; this.fouled = !!r.foul; this.foulT = r.foul ? W.big : ''; this.news = [W.big, W.line].filter(Boolean).join(' '); this.why = r.foul ? this.news : ''; this.long = r.win === null && !!(r.foul || r.took || r.last); if (this.news && r.win === null) this.note(this.news, r.foul || r.took ? 4 : 2.6);
    if (r.rerack) T.rack(); if (r.foul && r.win === null) this.g.sfx('aww', null, 0.35); else if (r.mine && p.me && r.win === null) this.g.sfx('ding', null, 0.4);
    if (this.rival && r.win === null) { if (p.me) { if (r.foul) this.chat('two', 0.7); else if (r.mine) this.chat('nice', r.mine > 1 ? 1 : 0.4); } else this.chat(r.foul ? 'foul' : r.mine ? 'pot' : 'miss', r.foul ? 0.8 : 0.55); }
    this.st = 'told'; this.t = r.win !== null ? 0.8 : r.foul || r.took ? 2 : f.turn === by && p.me ? 0.5 : 1.1; this.chalk(); }
  chat(bank, odds = 1, wait = 0.35) { const R = this.rival; if (!R || !chance(odds)) return; const t = line(R.id, bank); if (t) this.q.push([wait, () => { if (this.rival === R && !R.c.down && R.stage !== 'due') R.c.say(t, 4); }]); }

  // you've hit somebody with the cue (cuewhack.js). It's all part of the game, and the game goes on: but they've something to say about it, once they're back on their feet if it was them
  whacked(c) { const R = this.rival; if (!R || !this.on) return; const me = R.c === c; if (this.sore && this.sore.me && !me || !me && !(this.sawT <= 0)) return; if (!me) this.sawT = 5; this.sore = { me, t: me ? 0.5 : 1.1, left: 14 }; }
  careful(c) { const t = c.down || c.speakT > 0.4 ? '' : line('joan', 'mind'); return !!t && c.say(t, 5); }
  grumble(dt) { this.sawT = Math.max(0, (this.sawT || 0) - dt); const s = this.sore, R = this.rival; if (!s) return; if (!R || (s.left -= dt) < 0) { this.sore = null; return; } if (R.c.down || R.stage === 'due' || R.c.speakT > 0.3 || (s.t -= dt) > 0) return; const t = line(R.id, s.me ? 'whack' : 'saw'); if (t) R.c.say(t, 5); this.sore = null; }

  // ---------------------------------------------------------------- the end of a frame
  over() {
    const f = this.f, w = f.win, L = 1 - w, g = this.g, p = this.sides[w], n = this.names[w]; this.st = 'over'; this.T.can('-'); this.won[w]++; this.first = L; const gap = f.col[L] ? f.left[f.col[L]] : 7;
    if (p.id !== 'guest') { const B = read(LADDER), k = onBoard(p.id); B[k] = (+B[k] || 0) + 1; keep(LADDER, B); this.newest = k; } if (!this.two) { const K = read(SKILL); this.skill = K[g.me] = learn(this.skill, w === 0, gap); keep(SKILL, K); this.chat(w === 0 ? 'lose' : 'win', 1, 0.6); }
    this.note(this.news, 4); g.sfx(p.me ? 'fanfare' : 'cheer', null, p.me ? 0.7 : 0.5); if (g.words && p.me) { const [x, z] = clubWorld(POOL.x, POOL.z); g.words.show(n === 'You' ? 'YOU WIN!' : `${n.toUpperCase()} WINS!`, new THREE.Vector3(x, 1.7, z), '#ffd400', 0.3, 3); } this.say(''); this.chalk(); this.q.push([3.4, () => this.st === 'over' && this.end2()]); }
  end2() { const n = this.names, w = this.f.win; this.cards.show({ title: `${n[w]} won!`, sub: `${n[0]} ${this.won[0]}, ${n[1]} ${this.won[1]}.${this.sides[w].id === 'guest' ? '' : " It's up on the board."}`, items: [{ name: 'Rack them up again', wide: true, color: '#1f6a4a', fn: () => this.rack() }, { name: 'Play somebody else', wide: true, color: '#2a3f7a', fn: () => { this.stop(); this.ask(); } }, { name: "That'll do", wide: true, fn: () => this.stop() }], cancel: () => this.stop() }); }

  // ---------------------------------------------------------------- the others' go
  think() {
    const f = this.f, T = this.T, R = this.rival, k = levelOf(this.skill, BETTER[R.id] || 0), mine = f.col[1] ? f.left[f.col[1]] : 7, yours = f.col[0] ? f.left[f.col[0]] : 7;
    const sh = choose(T.sums, { on: f.on(), level: k, hand: this.inHand, breaking: !f.broken, reach: (x, z, nx, nz) => R.reach(x, z, nx, nz), kind: 1 + Math.max(0, Math.min(3, yours - mine - 1)) * 0.18 });      // (a long way ahead: they ease off a bit)
    if (sh.place) { T.place(sh.place[0], sh.place[1]); T.say('clack', 0.3, sh.place[0], sh.place[1]); } this.st = 'them'; this.t = 0; this.ran = false; R.play(sh); }
  // (their cue's hit it) false: it couldn't be
  struck(R, sh) { if (this.rival !== R || this.st !== 'them') return false; const ok = this.T.strike(sh.nx, sh.nz, sh.v, sh.spin, R.id); this.ran = ok; this.t = 0; if (!ok) { this.st = 'think'; this.t = 1; } return ok; }

  // ---------------------------------------------------------------- the board
  chalk() {
    const B = this.board; if (!B) return; if (this.on && this.f) { const f = this.f, me = nameOf(this.g.me, this.g.me), n = this.names.map(q => (q === 'You' ? me : q)); this.S = { names: n, col: f.col, left: { ...f.left }, won: this.won, turn: f.win === null ? f.turn : f.win, shots: f.shots, say: f.win === null ? (f.broken ? '' : 'Break!') : `${n[f.win]} wins!` }; B.score(this.S); return; } this.S = null;
    const W = read(LADDER), A = { ...LAST }; for (const k in W) A[k] = (A[k] || 0) + (+W[k] || 0); const L = Object.entries(A).map(([name, n]) => ({ name, n, new: name === this.newest })).sort((a, b) => b.n - a.n), i = L.findIndex(r => r.new); if (i > 6) L.splice(6, 0, L.splice(i, 1)[0]); B.ladder(L); }

  // the same in the corner of the screen
  corner(on) { if (on === this.up && (!on || this.S === this.sS && this.line === this.sL)) return; this.up = on; this.sS = this.S; this.sL = this.line; this.strip.set(on ? { ...this.S, names: this.names, line: this.line && this.line.replace(/^Your go\. (?=.)/, '') } : null); }

  // ---------------------------------------------------------------- packing up
  end(now = false) { const R = this.rival; this.rival = null; this.f = this.sides = this.names = null; this.st = 'off'; this.q.length = 0; if (R) { R.home(now); if (R.stage === 'leave') this.leaving.push(R); } if (this.g.npc) this.g.npc.game.off = false; }
  stop(now = false) { const T = this.T, was = this.on; this.cards.hide(); this.corner(false); this.end(now); this.down = this.inHand = false; this.say(''); if (now) { for (const r of this.leaving) r.drop(); this.leaving.length = 0; } if (T) { T.game = T.onShot = T.wrong = T.who = null; T.can(null); T.hand(false); if (was) T.rack(); T.view(false); } this.chalk(); }
  dispose() { this.stop(true); this.dead = true; this.hook(null); this.cards.dispose(); this.strip.dispose(); }

  update(dt) {
    const g = this.g, C = this.club, T = C && C.near && !(g.dream && g.dream.on) ? C.pool : null; if (T !== this.T) { if (this.on || this.leaving.length) this.stop(true); this.hook(T); } this.cards.update(); if (this.leaving.length) { for (const r of this.leaving) r.update(dt); if (this.leaving.some(r => r.stage === 'gone')) this.leaving = this.leaving.filter(r => r.stage !== 'gone'); } if (!T) return;
    if (this.mode !== this.was) { if (this.was && this.on) this.stop(true); this.was = this.mode; this.loose = false; this.chalk(); } if (T.d > (this.xr ? 6 : 4)) this.loose = false; if (!this.on) { if (this.cards.on && T.d > (this.xr ? 5.6 : 3)) { this.cards.hide(); T.can(null); } return; }
    // (gone right away from it: the game's over, and nobody's left stood there with a cue)
    this.gone = g.player.drive || !C.inside(g.player.head.x, g.player.head.z) ? this.gone + dt : 0; if (this.gone > 14) { this.gone = 0; this.stop(); return; }
    this.corner(!this.xr && !!this.S && T.d < 3 && !this.cards.on);
    for (let i = this.q.length - 1; i >= 0; i--) if ((this.q[i][0] -= dt) <= 0) this.q.splice(i, 1)[0][1](); if (!this.on) return; const R = this.rival; this.grumble(dt);
    if (R) { if (R.c.gone || R.c.disposed) { this.note(`${this.names[1]}'s had to go.`); this.stop(); return; } R.update(dt); if (this.greet !== R && R.kind === 'family' && R.stage !== 'due' && R.gap(R.spot) < 3.5) { this.greet = R; this.chat('come', 1, 0.1); } }
    if (T.d > 9.9) return; this.t += this.st === 'told' || this.st === 'think' ? -dt : dt;
    if (this.st === 'told') { if (this.t <= 0 && T.still) this.next(); } else if (this.st === 'think') { if (this.t <= 0 && T.still && !R.c.down && R.ready && T.cue.mode !== 'shot') this.think(); }
    // (something's stopped them playing it for ages: it goes without them, so the game never sticks)
    else if (this.st === 'them') { if (!this.ran) { if (this.t > 26 && !R.c.down) { const sh = R.sh; if (sh) { R.sh = null; R.hit = true; R.rest(); this.struck(R, sh); } else { this.st = 'think'; this.t = 0.5; } } } else if (T.still && this.t > 3) this.after({ by: R.id, first: null, potted: [], ids: [], white: T.up[WHITE] !== 2, cushion: 0, off: [] }); }
    // (played it, and it's not theirs again: out of the way)
    if (R && R.stage === 'stood' && this.st !== 'them' && this.f && !(this.f.turn === 1 && this.f.win === null)) R.rest();
  }
}
