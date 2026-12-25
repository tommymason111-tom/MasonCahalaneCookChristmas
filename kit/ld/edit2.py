p='js/xmas/details_25b.js'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""  const wearers = cast.filter(c => ['paul', 'michael', 'karen', 'jimmy', 'joan', 'tommy'].includes(c.id)).slice(0, 5);
""","""  const wearers = () => cast.filter(c => ['paul', 'michael', 'karen', 'jimmy', 'joan', 'tommy'].includes(c.id)).slice(0, 5), n = coming ? 5 : wearers().length;
""")
rep("Math.max(1, wearers.length)); im.userData.details","Math.max(1, n)); im.userData.details")
rep("""  const hats = wearers.map((c, i) => { im.setColorAt(i, new THREE.Color(COLS[i % COLS.length])); return { c, i, m""","""  for (let i = 0; i < n; i++) { im.setColorAt(i, new THREE.Color(COLS[i % COLS.length])); im.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
  const hats = [], give = () => wearers().forEach((c, i) => { hats.push({ c, i, m""")
rep("""small: c.id === 'jimmy' }; });
""","""small: c.id === 'jimmy' }); }); if (!coming) give();
""")
rep("""  D.tick((dt) => {
    for (const h of hats) { const c = h.c, r = c.rag; if (!r.mesh""","""  D.tick((dt) => {
    if (coming && cast.length && !(D.game.pending && D.game.pending.size)) { coming = false; give(); }
    for (const h of hats) { const c = h.c, r = c.rag; if (!r.mesh""")
rep("const cast = D.game.cast || [], coming = !cast.length && D.game.unsure != null;","const cast = D.game.cast || []; let coming = !cast.length && D.game.unsure != null;")
open(p,'w',encoding='utf8').write(s)
p='js/xmas/details_more1.js'; s=open(p,encoding='utf8').read()
rep("const o = obj(D, b, s.x, s.y, s.z, s.ry); D.game.sure = (roam) => { o.visible = !roam; D.game.padAt = roam ? s : null; }; return true; });","const o = obj(D, b, s.x, s.y, s.z, s.ry, 0); D.game.sure = (roam) => { if (!roam) return; o.removeFromParent(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); D.game.padAt = s; }; return true; });")
open(p,'w',encoding='utf8').write(s)
p='js/xmas/main.js'; s=open(p,encoding='utf8').read()
rep("""async function settle(p) {
  SEL.test = !!p.test; if (p.mode === SEL.mode) return;""","""const makeSure = () => { if (game.sure && !W.early) { game.sure(SEL.mode === 'roam'); game.sure = null; } };
async function settle(p) {
  SEL.test = !!p.test; if (p.mode === SEL.mode) { makeSure(); return; }""")
rep("""  window.XM.mode = mode; hud.setMode(p.mode); if (roam && extras)""","""  makeSure(); window.XM.mode = mode; hud.setMode(p.mode); if (roam && extras)""")
open(p,'w',encoding='utf8').write(s)
