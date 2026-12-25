def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('js/xmas/favours.js',[
 ("> reach)) TASK.karen.lay(f); f.F = f.lastF = null;","> reach)) TASK.karen.lay(f); for (const q of f.prints) q.m.visible = q.rub < 1; f.F = f.lastF = null;"),
 ("if (this.arrive()) { this.farT = 0; this.moves++; }","if (this.arrive()) { if (T.come) T.come(this); this.farT = 0; this.moves++; }"),
 ("c.say(pick(SAY[this.id].ask), 5); this.go('offer'); return true;","c.say(pick(SAY[this.id].ask), 5); this.go('offer'); if (T.come) T.come(this); return true;"),
 ("if (!f.to.length) return f.win(); f.kit.on","if (!f.to.length) return f.never(pick(NEVER)); f.kit.on"),
])
# PEOPLE ASK FAR MORE OFTEN, and in the headset while you're carrying Nan's food too (you've another hand)
sub('js/xmas/feednan.js',[
 ("  dzFirst: 13,           // the first of the family wants a hand this many seconds in...\n  dzEvery0: 13,          // ...then someone else, this long after the last one was done...\n  dzEvery1: 9,           // ...a touch sooner late on\n",
  "  // (the owner, on the Quest: not enough people asking. It was 13, then every 13 down to 9)\n  dzFirst: 7,            // the first of the family wants a hand this many seconds in...\n  dzEvery0: 5,           // ...then someone else, this long after the last one was done...\n  dzEvery1: 3.5,         // ...a touch sooner late on\n"),
 ("(T.dzEvery1 - T.dzEvery0) * k + rnd(-2, 2); }","(T.dzEvery1 - T.dzEvery0) * k + rnd(-1.5, 1.5); }"),
 ("    // (never while you've got her treat in your hand, or someone picked up: that comes first)\n","    // (never while you've got someone picked up, or her treat in your hand with no hand free: that comes first. In the headset you've another hand)\n"),
 ("else if (!g.G.over && (wantedHeld || (g.carrier","else if (!g.G.over && ((wantedHeld && !this.handFree()) || (g.carrier"),
 ("  dzInterval() {","  handFree() { const p = this.g.player; return !p.flatMode && p.hands.some(h => h.tracked && !h.held && !h.heldPart && !h.extra && !h.remoteGrab && !h.door); }\n  dzInterval() {"),
])
