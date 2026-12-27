// THE BLACKBOARD BEHIND THE CLUBHOUSE BAR (bar.js makes it, as bar.board): a long one over the upside-down bottles, leaning out so it looks down at you. What's being made, every step of it with the done
// ones ticked off, and what to do now in big letters. When nothing's being made: that there's Christmas drinks to be had, and how to start.
//
//   board = new BarBoard(bar)
//   board.steps({ name, list: ['Pick a glass', ...], at: 2, now: 'Scoop ice into the glass' })     at: which of the list it's on (from 0); now: the same in full, if there's more to say than the list does
//   board.idle()                                                                                  nothing being made
//   board.done(name, words)                                                                       it's made: what to do with it
//   board.dispose()
// Say it as often as you like: it's only written on when it's changed. (Till somebody calls steps or idle, it follows the bar's own card: bar_menu.js card)
import { Chalkboard } from './board.js';

const TILT = 0.22, H = 0.44, Z = -2.71;      // (the building's metres: over the row of bottles, between the two lamps, clear of the bottles and of the ceiling. There's nowhere behind the bar with more bare wall)
export class BarBoard {
  constructor(bar) { this.bar = bar; this.b = new Chalkboard({ into: bar.kit.root, at: [3.30 + 0.035 + Math.sin(TILT) * H / 2, 2.0 + Math.cos(TILT) * H / 2, Z], ry: Math.PI / 2, tilt: TILT, back: 0.115, ledge: false, w: 2.04, h: H, px: 900, name: 'the bar: the blackboard', seed: 4 }); this.mine = false; this.rest(); }
  steps(S) { this.mine = true; this.put(S); }
  idle() { this.mine = true; this.rest(); }
  put(S) { if (!S || !S.list || !S.list.length) return this.rest(); this.b.steps(`${S.name}|${S.at}|${S.now || ''}|${S.list.join()}`, S); }
  rest() { const vr = this.bar.g.renderer.xr.isPresenting; this.b.howto('idle' + vr, { name: 'Christmas drinks', rows: [['Pick a drink off the menu', vr ? 'it\'s on the bar: press it' : 'on the bar: tap it, or MAKE A DRINK'], ['Do what it says up here', 'one step at a time'], ['Drink it, or give it to somebody', 'Merry Christmas!']] }); }
  done(name, words) { this.b.howto('done' + name + words, { name, rows: [['All done!', words || 'Cheers!'], ['Drink it, or give it to somebody', this.bar.g.renderer.xr.isPresenting ? 'lift it to your mouth, or hold it out' : 'DRINK, or go up to them']] }); }
  // (the bar's own card, for as long as nobody's telling it themselves)
  card(C, R) { if (this.mine) return; if (!C) return this.rest(); if (R && R.steps && C.n) return this.put({ name: C.title, list: R.steps.map(s => s.t), at: C.n - 1, now: C.text || C.step }); if (C.n === 0 && C.step === 'Cheers!') return this.done(C.title, C.text); this.b.howto('card' + C.title + C.text, { name: C.title, rows: [[C.text || C.step, C.where || C.say || '']] }); }
  dim(k) { this.b.dim(k); }
  dispose() { this.b.dispose(); }
}
