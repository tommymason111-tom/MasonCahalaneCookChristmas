// SUGAR RUSH: eat three sweet things in a row (Heroes, Quality Street, any of the chocolates, a mince pie; a whole tub counts as three) and everything speeds up: everybody, the clock, the carols,
// and they all talk in squeaky little voices till it wears off. In a row: with nothing savoury in between, and not too long about it. In a headset it's the house that goes
// faster, not your view of it: you only walk a bit quicker. Free Roam (in Nan's Hangry the food's all for Nan, and in Fling a faster run would be cheating)
import { rush, sfx } from '../../audio.js';

const SECS = 30, FAST = 0.6, HIGH = 0.85, BEAT = 0.55, STEP = 0.25, GAP = 90, clamp = (v) => Math.max(0, Math.min(1, v));      // (how much more: speed, voices, carols, your walk in a headset; seconds between two sweets)
const SAY = {
  tommy: ['Who\'s put us all on fast forward?', 'My voice! What\'s happened to my voice?'], charli: ['I\'ve got SO much energy! Shall we go travelling? Right now?', 'Why do I sound like a chipmunk?'],
  karen: ['I could hoover this whole street! Twice!', 'Right! Who wants their oven cleaned?'], paul: ['Three sweets and all this for free? Bargain!', 'I\'ve just fixed everything! What else is broken?'],
  lisa: ['Quick, quick, what needs doing? I\'ll do it!', 'Ooh, I could stack every shelf in Asda!'], michael: ['I could do my whole round in five minutes!', 'Letters for everyone! Quick, quick!'],
  sophie: ['Who\'s coming out? Get your coats! NOW!', 'I can\'t stop talking! Can you stop talking? I can\'t!'], jimmy: ['Is it me, or is everyone on double speed?', 'I\'ve got the high score! At everything!'],
  joan: ['Ooh, I do love a chocolate! Who wants another?', 'Listen to me! I sound like a little mouse!'],
};
const DONE = ['Phew. I need a sit down.', 'Ooh. That\'s better.', 'No more sweets for you!', 'Is it bedtime yet?'];

export default class Sugar {
  constructor(E) { this.E = E; this.n = 0; this.at = 0; this.t = 0; this.k = 0; this.to = 0; this.sayT = 0; this.last = null; this.after = 0; }
  ate(def, it) {
    if (this.E.g.modeId !== 'roam' || this.E.calm || def.drink || def.prop || it.tiny) return; const n = it.type === 'selectbox' ? 3 : def.sweet || it.type === 'choc' || it.type === 'mincepie' ? 1 : 0; if (!n || this.t - this.at > GAP) this.n = 0; if (!n) return;
    this.n += n; this.at = this.t; if (this.n >= 3) { this.n = 0; this.go(); } }
  go() { const fresh = !this.E.left(this); this.to = 1; this.after = 0; if (fresh) this.sayT = 1.2; this.E.run(this, SECS, { icon: '🍬', title: 'Sugar rush!', line: 'Three sweet things in a row! Hold on tight!', over: 'It\'s wearing off...', fade: 6, kind: 'speed', sfx: 'powerup' }); }
  fading(k) { this.to = k; }
  set(k) { this.k = k; this.E.pace = 1 + FAST * k; rush.voice = 1 + HIGH * k; rush.beat = 1 + BEAT * k; this.E.g.player.pace = 1 + STEP * k; }
  // somebody near you has something to say about it (never the same one twice running)
  chat(of) { const g = this.E.g, h = g.player.head, L = g.cast.filter(c => c !== this.last && c.rag.mesh && !c.down && !(c.speakT > 0) && c.pos.distanceTo(h) < 7); if (!L.length) return; const c = L[Math.floor(Math.random() * L.length)], B = of || SAY[c.id]; if (!B) return; if (c.say(B[Math.floor(Math.random() * B.length)], 3)) this.last = c; }
  update(dt) {
    this.t += dt; if (this.after > 0 && (this.after -= dt) <= 0) this.chat(DONE); const on = this.E.on.has(this); if (!on && !this.k) return;
    const k = this.k + Math.max(-dt * 1.5, Math.min(dt * 1.5, (on ? this.to : 0) - this.k)); if (k !== this.k) this.set(clamp(k)); if (on && (this.sayT -= dt) < 0) { this.sayT = 3.4 + Math.random() * 2; this.chat(); } }
  off() { this.to = 0; this.set(0); if (!this.E.dead && !this.E.calm) { this.after = 1.2; sfx('powerdown', null, 0.5); } }
  reset() { this.n = 0; this.after = 0; this.set(0); }
  dispose() { this.reset(); }
}
