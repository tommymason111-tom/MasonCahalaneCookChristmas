# puts my few lines into npc.js where the merge couldn't: takes their side of every clash, then mine on top
import re,sys
p=sys.argv[1]; s=open(p).read()
s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', lambda m:m.group(2), s, flags=re.S)
def r(a,b,must=True):
    global s
    if b in s: return
    n=s.count(a)
    if n!=1: print('??',n,a[:80]); assert not must
    s=s.replace(a,b,1)
r("'hair', 'shoes'], PALE","'hair', 'shoes', 'hat', 'bobble', 'skin'], PALE")
r("i === 1 && dye.white ? 255 : 0]; });\n  for (let i = 0; i < n; i++) c.set(by","(i === 1 || i === 6) && dye.white ? 255 : 0]; });\n  for (let i = 0; i < n; i++) c.set(by")
r("(s.club && inClub ? 100 : 0); if (w.out)","(s.club && inClub ? 100 : s.first || 0); if (w.out)")
r("if (this.party) this.party.update(dt, h); if (!on.length","if (this.party) this.party.update(dt, h); if (this.porch) this.porch.update(dt, h); if (!on.length")
r("    for (const w of this.who) { const s = w.spot, c = w.c; if (c && (c.kept","    if (!this.porchAsked && R.park && R.placeId !== 'tewkes') { this.porchAsked = true; import('./folk/out.js').then(m => { if (LIVE === this) this.porch = new m.Out(this); }).catch(e => console.warn('the porches', e)); }      // (out on their porches, and going round the park: folk/out.js)\n    for (const w of this.who) { const s = w.spot, c = w.c; if (c && (c.kept")
r("if (this.party && (n === 'hit' || n === 'flung')) this.party.hurt(c);","if (n === 'hit' || n === 'flung') { if (this.party) this.party.hurt(c); if (this.porch) this.porch.hurt(c); }")
r("if (this.party) this.party.bang(at);","if (this.party) this.party.bang(at); if (this.porch) this.porch.bang(at);")
r("this.party = null; this.clear(); if (LIVE","this.party = null; if (this.porch) this.porch.dispose(); this.porch = null; this.clear(); if (LIVE")
open(p,'w').write(s)
