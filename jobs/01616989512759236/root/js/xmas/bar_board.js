// THE BLACKBOARD BEHIND THE CLUBHOUSE BAR (bar.js makes it, as bar.board): what's being made, every step of it with the done ones ticked off, and what to do now in big letters. When nothing's being made:
// that there's Christmas drinks to be had, and how to start.
//
//   board = new BarBoard(bar)
//   board.steps({ name, list: ['Pick a glass', ...], at: 2, now: 'Scoop ice into the glass' })     at: which of the list it's on (from 0); now: the same in full, if there's more to say than the list does
//   board.idle()                                                                                  nothing being made
//   board.dispose()
// Say it as often as you like: it's only written on when it's changed
import { Chalkboard } from './board.js';

export const WALL = { at: [3.302, 1.63, -0.86], w: 1.06, h: 0.9 };      // (the building's metres: on the wall between the fridge and the upside-down bottles, so it's in front of you from the ice to the glasses)
export class BarBoard {
  constructor(bar) { this.bar = bar; this.b = new Chalkboard({ into: bar.kit.root, at: WALL.at, ry: Math.PI / 2, w: WALL.w, h: WALL.h, px: 860, name: 'the bar: the blackboard', seed: 4 }); this.idle(); }
  steps(S) { if (!S || !S.list || !S.list.length) return this.idle(); this.b.steps(`${S.name}|${S.at}|${S.now || ''}|${S.list.join()}`, S); }
  idle() { const vr = this.bar.g.renderer.xr.isPresenting; this.b.howto('idle' + vr, { name: 'Christmas drinks', rows: [['Pick one off the menu', vr ? 'on the bar: press it with a finger' : 'on the bar: tap it, or MAKE A DRINK'], ['Then do what it says here', 'one step at a time'], ['Drink it, or give it to somebody']], foot: 'Merry Christmas, one and all!' }); }
  dim(k) { this.b.dim(k); }
  dispose() { this.b.dispose(); }
}
