# lines.py npc.js dip|porch : my few lines put in
import sys
p,what=sys.argv[1:]; s=open(p).read()
def r(a,b):
    global s
    if b in s: return
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
if what=='dip':
    r("import { ouch, loadOuch } from './ouch.js'; import { join } from './npcvoice.js';\n","import { ouch, loadOuch } from './ouch.js'; import { join } from './npcvoice.js';\nimport { dip, lidoSpot } from './folk/lido.js';      // (the Christmas Day swimmers)\n")
    r("'hair', 'shoes'], PALE","'hair', 'shoes', 'hat', 'bobble', 'skin'], PALE")
    r("i === 1 && dye.white ? 255 : 0]; });","(i === 1 || i === 6) && dye.white ? 255 : 0]; });")
    r("N.happened(n, this); join(this);","N.happened(n, this); join(this); dip(this);") if "join(this); dip(this);" not in s else None
    r("(s.club && inClub ? 100 : 0); if (w.out)","(s.club && inClub ? 100 : s.first || 0); if (w.out)")
    r("if (this.walkers) this.walkers.update(dt); this.cars(dt);","if (this.walkers) this.walkers.update(dt); if (this.lido) this.lido.update(dt, h); this.cars(dt);")
    a="return { x, z, yaw: s.ry + CLUB.ry, h: s.h || 0, club: true }; }\n"; r(a,a+"    if (A.lido) return lidoSpot(P, this.g.room.park.pool);\n")
else:
    r("if (this.party) this.party.update(dt, h); if (!on.length","if (this.party) this.party.update(dt, h); if (this.porch) this.porch.update(dt, h); if (!on.length")
    r("    for (const w of this.who) { const s = w.spot, c = w.c; if (c && (c.kept","    if (!this.porchAsked && R.park && R.placeId !== 'tewkes') { this.porchAsked = true; import('./folk/out.js').then(m => { if (LIVE === this) this.porch = new m.Out(this); }).catch(e => console.warn('the porches', e)); }      // (out on their porches, and going round the park: folk/out.js)\n    for (const w of this.who) { const s = w.spot, c = w.c; if (c && (c.kept")
    r("if (this.party && (n === 'hit' || n === 'flung')) this.party.hurt(c);","if (n === 'hit' || n === 'flung') { if (this.party) this.party.hurt(c); if (this.porch) this.porch.hurt(c); }")
    r("if (this.party) this.party.bang(at);","if (this.party) this.party.bang(at); if (this.porch) this.porch.bang(at);")
    r("this.party = null; this.clear(); if (LIVE","this.party = null; if (this.porch) this.porch.dispose(); this.porch = null; this.clear(); if (LIVE")
open(p,'w').write(s)
