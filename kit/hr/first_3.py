T='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/js/xmas/hero/'
s=open(T+'snow_look.js',encoding='utf8').read()
i=s.index("// (worked out a row or two at a time"); j=s.index("function billow() {")
old=s[i:j]
body=old[old.index("  const n = 160, im"):old.index("LUMP = new Uint8Array(im.data.buffer); }")]
body=body.replace("await step(); ","")
assert 'await' not in body
s=s[:i]+"// (worked out off to the side, suit_work.js, and only the once: here it was a hundred and sixty slivers, each waiting its turn, and he wasn't ready for most of a minute. await it before the first Smoke)\nlet LUMP = null, lumping = null; export const billows = () => lumping || (lumping = sum('lump').then(({ D }) => { LUMP = new Uint8Array(D.buffer); }).catch(e => { lumping = null; throw e; }));\n"+s[j:]
a="import * as THREE from 'three'; import { step } from '../../pace.js';"
assert s.count(a)==1; s=s.replace(a,"import * as THREE from 'three'; import { sum } from './suit_work.js';")
print('step left', s.count('step('), s.count('pace'))
open(T+'snow_look.js','w',encoding='utf8').write(s)
w=open(T+'suit_work.js',encoding='utf8').read()
a="  return {\n    async open({ zip }) {"
assert w.count(a)==1
lump="    // (a lump of JimCrawler's smoke: snow_look.js says what's in it)\n    lump() {\n"+"".join('    '+l+'\n' if l.strip() else '' for l in body.rstrip().split('\n'))+"      return { D: im.data }; },\n"
w=w.replace(a,"  return {\n"+lump+"    async open({ zip }) {")
a="//   sumNow('strong', hand) "
assert w.count(a)==1; w=w.replace(a,"//   await sum('lump')                      -> { D }: the picture of a lump of smoke\n"+a)
open(T+'suit_work.js','w',encoding='utf8').write(w)
def ed(p,L):
    s=open(T+p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:160]); s=s.replace(a,b)
    open(T+p,'w',encoding='utf8').write(s)
ed('snow.js',[("await billows(this.H.bite); await this.H.room();","await billows();")])
h=open(T+'hero.js',encoding='utf8').read()
i=h.index("    let had = 0; this.bite = async"); j=h.index("  get xr() {")
print(h[i:j])
h=h[:i]+"    this.bite = async () => { if (at === this.pn && performance.now() - t0 < (this.soon ? 3 : 1.5)) return; await this.turn(); if (at !== this.pn) { at = this.pn; t0 = performance.now(); sent = 0; } }; }\n"+h[j:]
open(T+'hero.js','w',encoding='utf8').write(h)
