exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ld/edit9.py').read().split("# ---- the hallway")[0])
import re
def one(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
s=load('js/xmas/main.js')
one("const AHEAD = /OculusBrowser|Quest/i.test(navigator.userAgent) && !!window.xmasSel;","const AHEAD = /OculusBrowser|Quest/i.test(navigator.userAgent) && !!window.xmasSel; if (AHEAD) inHand(true);      // (what's opened while you choose is kept in hand till you're in: spare.js)")
m=re.search(r"import \{ feed[^\n]*|import \{ step, still[^\n]*",s); L=m.group(0); print(L[:200]); s=s.replace(L,"import { inHand } from '../spare.js';\n"+L,1)
one("const allDown = () => { if (AHEADS)","const allDown = () => { inHand(false); lit.putBack(); if (AHEADS)")
one("async function chosen() {\n","""async function chosen() {
  // (the house they'll most likely want is finished, and they're still at the cards: the other one's files, opened, in case it's that one after all)
  const other = async (W) => { const p = W.pick.place === 'tewkes' ? 'sandybay' : 'tewkes', on = () => !went && !W.dead; try { for (const f of [() => things.ready(p), () => surfaces.ready(p), () => lit.ready(p)]) { if (!on()) return; await f(); await sleep(50); } } catch (e) { console.warn('the other house', e); } };
""")
one("then(w => { world = w; if (waiting())","then(w => { world = w; (waiting() ? w.peopleIn.then(() => w.nearlyIs()) : Promise.resolve()).then(() => other(W)); if (waiting())")
save('js/xmas/main.js',s)
