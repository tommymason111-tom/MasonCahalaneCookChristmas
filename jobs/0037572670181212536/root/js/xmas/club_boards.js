// HOW IT'S DONE, on the wall right by the thing itself (board.js makes the boards). It's for everybody: on a phone, a computer, or in the headset, where the same thing's on your left wrist as well.
//   the darts      a chalkboard on the other side of the board from the score: which dart you're on, what to go for, how to throw it, and what the last one was
//   the pool       a big one on the wall past the ladder: whose go it is, what they're to pot, and how a shot's played
//   little signs   by the jukebox, the bingo and the two big tellies
// (The blackboard behind the bar is the bar's own: bar_board.js.) They're looked at a few times a second, and only written on when what they say has changed
import { Chalkboard, Signs } from './board.js';
import { ROUND } from './club_darts.js';
import { KEYS } from './hud.js';
import { picture } from '../pace.js';

const DARTS = { at: [11.41, 1.5, 13.397], ry: Math.PI, w: 0.64, h: 0.86 }, POOL = { at: [3.303, 1.62, 12.38], ry: Math.PI / 2, w: 1.24, h: 0.98 };
const LITTLE = [{ at: [7.918, 1.235, -1.671], ry: Math.atan2(0.8, 0.6), w: 0.3, h: 0.15 }, { at: [7.951, 1.13, 7.915], ry: Math.PI / 2, w: 0.36, h: 0.17 }, { at: [6.52, 1.262, 13.397], ry: Math.PI, w: 0.42, h: 0.17 }, { at: [5.764, 1.29, -9.797], ry: 0, w: 0.42, h: 0.17 }];
// where a number is on the dartboard, for anybody who doesn't know their way round it
const PLACE = ['right at the top', 'top right', 'on the right', 'bottom right', 'right at the bottom', 'bottom left', 'on the left', 'top left'], where = (n) => PLACE[Math.round(ROUND.indexOf(n) / 20 * 8) % 8];
// what to go for, from what's left: always the way that wins it soonest
export function goFor(S) {
  if (S.over) return ['Game shot!', 'throw again for another game']; const L = S.left; if (S.kind === 'clock') return S.next > 20 ? ['Hit the bull', 'the red dot in the middle'] : [`Hit the ${S.next}`, where(S.next)]; if (S.kind === 'free') return ['Score all you can', S.top ? `your best is ${S.top}` : 'treble 20 is worth 60'];
  if (L > 60) return ['Go for treble 20', 'the thin inside ring, at the top']; if (L === 50) return ['Hit the bull to win!', 'the red dot in the middle']; if (L <= 20) return [`Hit ${L} to win!`, where(L)]; if (L === 25) return ['Hit 25 to win!', 'the green ring round the bull']; if (L <= 40 && L % 2 === 0) return [`Double ${L / 2} to win!`, `the outside ring, ${where(L / 2)}`]; if (L % 3 === 0) return [`Treble ${L / 3} to win!`, `the inside ring, ${where(L / 3)}`];
  const n = L > 40 ? L - 40 : L - 20; return n > 20 ? ['Hit the 20', 'right at the top'] : [`Hit ${n}`, `then ${L > 40 ? 'double 20' : 'the 20'} wins it`]; }

export default class {
  constructor(C) { this.C = C; this.wait = 0; this.D = this.P = this.S = null; this.wrist = ''; this.k = 1; }
  async load() { const C = this.C, rest = () => new Promise(r => setTimeout(r, 20)).then(picture), into = C.group; this.D = new Chalkboard({ into, ...DARTS, px: 900, name: 'clubhouse: how to play darts', seed: 6 }); await rest(); this.P = new Chalkboard({ into, ...POOL, px: 640, name: 'clubhouse: how to play pool', seed: 8 }); await rest(); this.S = new Signs({ into, list: LITTLE, name: 'clubhouse: little signs' }); this.words(); for (const b of [this.D, this.P, this.S]) { b.dim(this.k); await C.E.ready(b.sheet); await C.E.ready(b.wood); } }

  words() { const xr = this.C.xr, tap = xr ? 'press' : 'tap'; this.S.set([[`Jukebox: ${tap} a song`, `${tap} it again to stop`], ['Bingo!', xr ? 'point at the board and press' : 'tap the board to play'], xr ? ['Trigger: next channel', 'side button: off'] : ['Telly', 'tap it for the next channel'], xr ? ['Trigger: next channel', 'side button: off'] : ['Telly', 'tap it for the next channel']]); this.darts(); this.pool(); }
  darts() {
    const d = this.C.by.darts, xr = this.C.xr, w = this.C.g.wrist; let T, W = null; if (!d || !d.on) T = { name: 'Darts', rows: xr ? [['Point at the board and squeeze', 'a dart comes to your hand'], ['Point at a number, flick, let go'], ['Pick a game off the list']] : [['Tap the board', 'and pick up the darts'], ['Tap where you want each one'], ['Tap a game on the list']] };
    else { const S = d.S, [a, b] = goFor(S), n = Math.min(3, S.turn.length % 3 + 1), g = { clock: 'Round the clock', free: 'Just a throw' }[S.kind] || S.kind; T = { name: `Dart ${n} of 3`, rows: [[a, b, 'now'], ...(xr ? [['Squeeze for a dart', 'and point at what you want'], ['Flick it, and let go']] : [['Tap where you want it'], +S.kind ? ['Get to 0 exactly'] : [S.kind === 'clock' ? '1 to 20, then the bull' : 'Three darts a go']])], foot: d.last || '' }; if (xr && d.inZone) W = { title: `Darts: ${g}`, line: a, small: b, step: n, of: 3, k: d.kind }; }
    this.D.howto(JSON.stringify(T), T); if (w) { if (W) { w.show('darts', { ...W, quiet: this.wrist === W.k }); this.wrist = W.k; } else if (this.wrist) { this.wrist = ''; w.hide('darts'); } } }
  pool() {
    const p = this.C.g.pool, xr = this.C.xr, f = p && p.f, how = xr ? [['Other hand near the front of the cue'], ['Hold the trigger, pull that arm back', 'the further, the harder'], ['Let go to hit']] : KEYS ? [['Drag to aim, or tap a ball', 'or the arrow keys'], ['Hold Space to draw back', 'the longer, the harder'], ['Let go to hit']] : [['Drag to aim, or tap a ball'], ['Pull the bar on the right', 'the further, the harder'], ['Let go to hit']]; let T;
    if (p && p.on && f && p.sides) { const n = p.names, i = f.turn, S = p.sides[i], c = f.col[i], left = c ? f.left[c] : 0, on = f.on(), who = (q) => (n[q] === 'You' ? 'You' : n[q]), own = (q) => (n[q] === 'You' ? 'Your go' : `${n[q]}'s go`);
      if (f.win !== null) T = { name: `${who(f.win)} won!`, rows: [[`${n[0]} ${p.won[0]}, ${n[1]} ${p.won[1]}`], ['Winner stays on!']] };
      else if (p.st === 'told' && p.news) T = { name: 'Pool', rows: [[p.news, '', 'now']], z: 84 };
      else { const does = !f.broken ? ['Break!', 'hit it hard'] : on === 'any' ? ['Pot a red or a yellow', 'that\'s your colour then'] : on === 'black' ? [S.me ? 'Pot the black to win!' : 'On the black'] : [S.me ? `Pot a ${c}: ${left} left` : `On the ${c}s: ${left} left`]; if (f.shots > 1) does[1] = 'two shots'; does[2] = 'now';
        if (S.me) T = { name: own(i), rows: p.inHand ? [['Put the white down first', xr ? 'point at it, hold the trigger, move it' : 'drag it: behind the line'], does, how[1], how[2]] : [does, ...how] }; else { const m = 1 - i, mc = f.col[m]; T = { name: own(i), rows: [does, [mc ? (f.left[mc] ? `${n[m] === 'You' ? 'You\'re' : n[m] + ' is'} ${mc}s: ${f.left[mc]} left` : `${who(m)}: just the black`) : 'Nobody\'s got a colour yet'], ['Keep out of the way of the cue!']] }; } } }
    else if (p && p.loose) T = { name: 'Just knocking about', rows: how }; else T = { name: 'Pool', rows: [xr ? ['Point at a cue and squeeze', 'it comes to your hand'] : ['Go up to the table', KEYS ? 'press PLAY POOL' : 'tap PLAY POOL'], ['Pick who to play'], ['Pot all your colour, then the black']], foot: 'Winner stays on!' };
    T.big = 92; T.z = T.z || 66; this.P.howto(JSON.stringify(T), T); }
  update(dt) {
    if ((this.wait -= dt) > 0 || !this.S) return; this.wait = 0.2; const m = this.C.me, a = Math.hypot(m.x - DARTS.at[0], m.z - DARTS.at[2]) < 11, b = Math.hypot(m.x - POOL.at[0], m.z - POOL.at[2]) < 12; this.D.show(a); this.P.show(b); if (this.C.xr !== this.was) { this.was = this.C.xr; this.words(); return; } if (a || this.wrist) this.darts(); if (b) this.pool(); }
  dim(k) { this.k = 0.35 + 0.65 * k; for (const b of [this.D, this.P, this.S]) if (b) b.dim(this.k); }
  dispose() { const w = this.C.g.wrist; if (w) w.hide('darts'); for (const b of [this.D, this.P, this.S]) if (b) b.dispose(); this.D = this.P = this.S = null; }
}
