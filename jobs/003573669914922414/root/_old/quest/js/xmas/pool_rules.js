// THE RULES OF POOL, as they're played in a British pub with reds and yellows. Nothing's drawn here and nothing's rolled: it's told what each shot did, and says what that means.
// (So it can be tried out on its own: no three.js, no page. poolgame.js is the game that uses it.)
//
//   f = new Frame({ breaks: 0 })         two players, 0 and 1. breaks: who breaks
//   f.turn, f.shots                      whose go it is, and how many shots they've got (two after the other one's foul)
//   f.on()                               what they have to hit first: 'any' (nobody's anything yet), 'red', 'yellow' or 'black'. f.on(i): what that one's on
//   f.col, f.left                        [their colours] (null till somebody's potted one), { red: 7, yellow: 7 } still on the table
//   r = f.shot(s)                        s: what the shot did, from the table (js/levels/clubpool.js): { first: 'red' | 'yellow' | 'black' | null, potted: ['red', ...] in order, white: true if it went in, off: [...] }
//   r: { by, foul, mine, theirs, took, two, again, hand, rerack, win, why, last }
//        by whoever's shot it was     foul 'white' | 'miss' | 'wrong' | 'early' | 'off' (or null)     mine, theirs how many of each they potted      took the colour it's just made them
//        again they've another shot    two the next one has two shots      hand the white's in hand: put down behind the line      rerack set them all up again, the same one breaks
//        win who's won the frame (0 or 1; null: it's still going)      why 'black' (potted it last, well done) | 'early' (the black too soon) | 'both' (the black and the white)      last they're on the black now
//
//   break; the table's open till somebody pots one, and the first one down is what you are; pot one of yours and you've another shot. The white in, the wrong ball first, nothing hit at all, or the black before
//   its time gives the other one two shots. The black's last: in too soon, or with the white, and you've lost. Kindly: the break can miss them all once and be had again; one of theirs dropping in isn't a foul,
//   it's a present; the last of yours and then the black, all in one go, counts.
const OTHER = { red: 'yellow', yellow: 'red' };

export class Frame {
  constructor({ breaks = 0 } = {}) { this.breaks = this.turn = breaks; this.shots = 1; this.col = [null, null]; this.left = { red: 7, yellow: 7 }; this.broken = false; this.tries = 0; this.win = null; this.n = 0; }
  on(i = this.turn) { const c = this.col[i]; return !c ? 'any' : this.left[c] > 0 ? c : 'black'; }
  shot(s) {
    const me = this.turn, you = 1 - me, on = this.on(), P = s.potted || [], R = { by: me, foul: null, mine: 0, theirs: 0, took: null, two: false, again: false, hand: false, rerack: false, win: null, why: null, last: false }; if (this.win !== null) return R; this.n++;
    const breaking = !this.broken, was = this.col[me], off = s.off || [], white = !!s.white || off.includes('white'), black = P.indexOf('black');
    // the break: missed the lot. Once, that's nobody's business but theirs
    if (breaking && !s.first && !white && !P.length && !this.tries) { this.tries = 1; R.again = R.retry = true; return R; }
    if (s.first) this.broken = true;
    if (white) R.foul = 'white'; else if (!s.first) R.foul = 'miss'; else if (s.first === 'black' && on !== 'black') R.foul = 'early'; else if (on !== 'any' && s.first !== on) R.foul = 'wrong'; else if (off.length) R.foul = 'off';
    // what's gone down. (own: how many of theirs were still up when the black went)
    const left = this.left; let mine = was; if (!mine && !R.foul) { mine = P.find(c => c !== 'black') || null; if (mine && !(black === 0)) R.took = mine; }
    let own = mine ? left[mine] : 7; P.forEach((c, i) => { if (c === 'black') return; left[c] = Math.max(0, left[c] - 1); if (c === mine) { R.mine++; if (black < 0 || i < black) own--; } else R.theirs++; });
    if (black >= 0) {
      if (breaking) { this.again0(); R.rerack = R.again = true; R.foul = null; return R; }      // (the black off the break: set them up, and the same one goes again)
      if (!R.foul && mine && own <= 0) { this.win = R.win = me; R.why = 'black'; } else { this.win = R.win = you; R.why = white ? 'both' : 'early'; } return R; }
    if (R.took) { this.col[me] = R.took; this.col[you] = OTHER[R.took]; }
    if (R.foul) { this.turn = you; this.shots = 2; R.two = true; R.hand = white; }
    else if (R.mine) R.again = true;      // (still as many shots as they had)
    else if (--this.shots > 0) R.again = true; else { this.turn = you; this.shots = 1; }
    R.last = this.on() === 'black'; return R;
  }
  again0() { this.left = { red: 7, yellow: 7 }; this.col = [null, null]; this.broken = false; this.tries = 0; this.turn = this.breaks; this.shots = 1; }
}

// ---------------------------------------------------------------- what it says about it, in a few words
// names: [a, b], 'You' for whoever's reading it. { big, line }: what's just happened, and whose go it is
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'], A = { red: 'a red', yellow: 'a yellow', black: 'the black' }, cap = (t) => t[0].toUpperCase() + t.slice(1);
export const isYou = (n) => n === 'You';
const go = (n) => (isYou(n) ? 'Your go' : `${n}'s go`), are = (n) => (isYou(n) ? "You're" : `${n}'s`), get = (n) => (isYou(n) ? 'You get' : `${n} gets`);
export function told(f, r, s, names) {
  const me = names[r.by], you = names[1 - r.by], now = names[f.turn], mine = isYou(me);
  if (r.win !== null) { const w = names[r.win]; return { big: isYou(w) ? 'You win!' : `${w} wins!`, line: r.why === 'black' ? (r.mine ? 'The last one and the black, all in one go!' : isYou(w) ? 'You potted the black. Get in!' : 'The black\'s down.') : r.why === 'both' ? `The black and the white! Bad luck${mine ? '' : ', ' + me}.` : `The black went in too soon. Bad luck${mine ? '' : ', ' + me}.` }; }
  if (r.rerack) return { big: 'The black off the break!', line: `Set them up again. ${mine ? 'You break' : `${me} breaks`}.` };
  if (r.retry) return { big: 'Missed them all!', line: mine ? 'Never mind. Have another go.' : `${me}'s having another go.` };
  if (r.foul) { const what = r.foul === 'white' ? 'The white went in.' : r.foul === 'miss' ? (mine ? "You didn't hit anything." : `${me} didn't hit anything.`) : r.foul === 'off' ? 'One jumped off the table.' : `${mine ? 'You' : me} hit ${A[s.first]} first.`;
    return { big: 'Foul!', line: `${what} ${get(now)} two shots.` }; }
  if (r.last && f.turn === r.by && r.mine) return { big: 'Just the black now!', line: mine ? 'Pot it to win.' : `${me}'s on the black.` };
  if (r.took) return { big: `${are(me)} ${r.took}s!`, line: mine ? 'Another shot. Pot the rest of your reds, then the black.'.replace('reds', r.took + 's') : `So you're ${OTHER[r.took]}s. ${go(now)}, still.`.replace("So you're", isYou(you) ? "So you're" : `So ${you}'s`) };
  if (r.mine) return { big: r.mine > 1 ? `${cap(NUM[r.mine] || String(r.mine))} in one!` : mine ? 'Good pot!' : `${me} pots one.`, line: mine ? 'Another shot.' : `${me} goes again.` };
  if (r.theirs) return { big: mine ? 'That was theirs!'.replace('theirs', isYou(you) ? 'yours' : `${you}'s`) : isYou(you) ? 'That was one of yours!' : `That was ${you}'s!`, line: r.again ? `${mine ? 'You have' : me + ' has'} one more shot.` : `Very kind. ${go(now)}.` };
  if (r.again) return { big: '', line: mine ? 'One more shot.' : `${me} has one more shot.` };
  return { big: go(now) + '.', line: '' };
}
// what the one whose go it is should be doing
export function doing(f, names) {
  const n = names[f.turn], on = f.on(), two = f.shots > 1 ? ' Two shots.' : '', c = f.col[f.turn], left = c ? f.left[c] : 0; if (f.win !== null) return '';
  if (!f.broken) return isYou(n) ? 'You break. Hit it hard!' : `${n} breaks.`;
  if (!isYou(n)) return `${n}'s go${on === 'any' ? '' : on === 'black' ? ': on the black' : `: ${on}s, ${left} left`}.${two}`;
  return on === 'any' ? `Your go. Pot a red or a yellow.${two}` : on === 'black' ? `Your go. Pot the black to win!${two}` : `Your go. You're ${on}s, ${left} left.${two}`;
}
