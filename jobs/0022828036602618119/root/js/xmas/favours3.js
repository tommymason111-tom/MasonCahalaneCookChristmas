// NAN'S HANGRY: THE THINGS THEY COME AT YOU WITH (antics.js does them; favours.js asks). Everybody's third, and Tommy's fourth: they turn up in front of you and it's one after
// another, and you bat them back with your hands (a tap, GRAB or the big button on a screen). So many batted, and they've had enough: here's what Nan wants. Nan's own cheers
// her up instead. Ones that get to you only bounce off, you can walk about all you like, and there's always another on the way
import { ASK, THANKS } from './antics_say.js';
import { waiting, done } from './favours2.js';
const one = (who, trick, need, line, o = {}) => ({ who, say: { ask: ASK[trick], ok: THANKS[trick] }, self: true, side: true, near: 6, max: 50, want: 1.9, btn: '✋ BAT IT!',
  can: (M) => !!(M.g.antics && M.g.antics.ready && !M.g.antics.busy),
  // (they're stood there already: it's all in how they stand)
  begin(f) { f.P = { pose: 'throw', T: 9, w: 0, on: 0, curl: 0.55 }; f.hold('antic', { f: f.P }); },
  start(f) { if (!f.arrive()) return false; const A = f.g.antics; this.begin(f); f.tr = A.go(trick, f.c, A.you, { P: f.P, quiet: true, need }); return !!f.tr; },
  update(f, dt) { if (waiting(f, dt)) return; const t = f.tr; if (t.got >= need) { done(f, 1.2, 'ALL BATTED!'); return; } if (t.ended) { f.never(''); return; }
    // (you've gone off somewhere: they come after you, twice at the most)
    if (f.dist(f.c) > (f.vr ? 3.2 : 3.8) && !f.wantedHeld && f.moves < 2) { if ((f.awayT = (f.awayT || 0) + dt) > 0.8) { f.awayT = 0; f.moves++; if (f.arrive()) f.hold('antic', { f: f.P }); } } else f.awayT = 0; },
  press(f) { f.g.antics.press(); }, tap: (f, ray) => f.g.antics.tap(ray), btnOn: (f) => !!f.tr && !!f.g.antics.near(),
  line: (f) => f.doneT != null ? 'All batted!' : `${line} ${Math.min(need, f.tr ? f.tr.got : 0)} of ${need}`, how: (f) => f.vr ? 'Swing your hand at it, or hold it up in the way' : 'Tap it when it comes, or the button', target: () => null,
  end(f) { if (f.tr) { f.tr.over = true; if (!f.tr.got || f.tr.got < need) f.g.antics.end(f.tr); } }, ...o });
export const DARE = {
  tommy3: one('tommy', 'vac', 3, 'Bat Dustin back!'), tommy4: one('tommy', 'drone', 5, 'Bat the sprouts away!'), charli3: one('charli', 'case', 3, 'Send the case back!'), karen3: one('karen', 'dust', 5, 'Bat the dust bunnies!'), paul3: one('paul', 'bucket', 5, 'Bat it all back!'),
  lisa3: one('lisa', 'trolley', 5, 'Send the shopping back!'), michael3: one('michael', 'post', 4, 'Return to sender!'), sophie3: one('sophie', 'bag', 3, 'Block the handbag!'), jimmy3: one('jimmy', 'combo', 6, 'Block the punches!'), joan3: one('joan', 'tin', 3, "Bat Nan's tin back!", { bonus: 0.05 }),
};
