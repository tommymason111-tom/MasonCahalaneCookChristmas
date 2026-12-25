S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/'
t=open(S+'t_hold_scoop.js').read().split('\n')
i=next(k for k,l in enumerate(t) if l.startswith("  log('up'")); head='\n'.join(t[1:i+1])
out='''// jn_scoop.js LABEL : a start-up in the pretend headset at Sandy Bay that picks the clubhouse's ice scoop up: the same hand, up to three goes, and what the game thought of each. Then what 2.106.0 brings is there, and it starts again
'''+head+'''
  const r = await pg.evaluate(async () => { const V = XM.THREE.Vector3, Q = XM.THREE.Quaternion, out = [], H = B.H, S = B.kit.part('scoop'), s = 'right', h = HN[s].h; const lean = new Q().setFromAxisAngle(new V(1, 0, 0), Math.PI / 4), nat = () => YQ(LOOK() + Math.PI).multiply(lean);
    await TO(4.65, -1.3, [4.0, -1.3]); REST('left'); REST('right'); await FR(60); const what = () => ({ sq: !!h.sq, held: h.held ? h.held.type : null, extra: !!h.extra, door: !!h.door, part: !!h.heldPart, reach: S.it ? XM.player.canReachVR(h, S.it.obj.position) : null, off: S.it ? +h.pos.distanceTo(S.it.obj.position).toFixed(3) : null, it: S.it ? { type: S.it.type, held: !!S.it.heldBy || !!S.it.held, state: S.it.state } : null });
    for (let k = 0; k < 3; k++) { const o = { go: k + 1 }; HN[s].btn('squeeze', 0); if (S.it) await GO(s, () => S.it.obj.position.clone(), 40, nat()); await FR(5); o.before = what(); HN[s].btn('squeeze', 1); o.t = []; for (let i = 0; i < 12; i++) { await FR(1); if (i < 3 || i === 11) o.t.push(JSON.stringify([!!h.sq, h.held ? h.held.type : 0, !!h.extra, !!h.door])); } o.after = what(); out.push(o); if (h.held) break; HN[s].btn('squeeze', 0); await FR(10); REST(s); await FR(30); }
    const G = XM.game; for (let i = 0; i < 900 && !(XM.mum && G.moving && G.extras && G.extras.by && G.extras.by.telly && XM.npc); i++) { await FR(4); await new Promise(q => setTimeout(q, 15)); } HN[s].btn('squeeze', 0); return { out, there: { mum: !!XM.mum, npc: !!XM.npc, brawl: !!(XM.npc && XM.npc.brawl), moving: G.moving ? G.moving.all.length : 0, extras: G.extras && G.extras.by ? Object.keys(G.extras.by).join(' ') : '' } }; });
  for (const o of r.out) log(JSON.stringify(o)); log(JSON.stringify(r.there)); if (!r.out.some(o => o.after.held)) bad.push('never held');
  log(await pg.evaluate(async () => { await window.__app.again(); XM.renderer.setAnimationLoop(null); for (let i = 0; i < 150; i++) { XM.sim(1 / 30); if (i % 10 === 0) await new Promise(r => setTimeout(r, 4)); } return 'again ' + XM.cast.length + ' nowhere ' + XM.cast.some(c => !isFinite(c.rag.root.x)); }));
};
'''
open(S+'jn_scoop.js','w').write(out)
