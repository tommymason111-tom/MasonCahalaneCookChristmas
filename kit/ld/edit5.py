p='js/xmas/main.js'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""function makeSure() { if (game.sure && !W.early) { game.sure(SEL.mode === 'roam'); game.sure = null; } }
async function settle(p) {
  SEL.test = !!p.test; if (p.mode === SEL.mode) { makeSure(); return; }""","""// (last: every card's been pressed, so that's the game it is. Until then it's only the likeliest, and nothing that belongs to one game alone is given out or put away)
let decided = false; function makeSure(last) { if (!last) return; decided = true; if (game.sure) { game.sure(SEL.mode === 'roam'); game.sure = null; } }
async function settle(p, last = false) {
  SEL.test = !!p.test; if (p.mode === SEL.mode) { makeSure(last); return; }""")
rep("  makeSure(); window.XM.mode = mode;","  makeSure(last); window.XM.mode = mode;")
rep("nearlyIs: () => half, settle, ready,","nearlyIs: () => half, settle: (p) => settle(p, true), ready,")
rep("    const known = !W.settled || !W.early; if (known","    for (let i = 0; i < 300 && W.settled && !W.early && !decided && !W.dead; i++) await sleep(15);      // (the last card's in: which game it is is being seen to this moment)\n    const known = !W.settled || decided; if (known")
open(p,'w',encoding='utf8').write(s)
p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/mt/t_ways.js'; s=open(p).read()
rep("ex: X.extras ? X.extras.all.map(e => e.id).sort().join(' ') : null","ex: g.extras && g.extras.all ? g.extras.all.map(e => e.id || e.name || e.constructor.name).sort().join(' ') : String(g.extras)")
rep("!R.sure; log(","!R.sure && R.pad === (pick.mode === 'roam') && R.hangryOK; log(")
rep("modeOn: X.mode ?","hangryOK: (g.modeId === 'hangry') === !!(X.mode && X.mode.constructor.name === 'Hangry'), modeOn: X.mode ?")
open(p,'w').write(s)
