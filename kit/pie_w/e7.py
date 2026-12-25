def ed(p, L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1, (p, s.count(a), a[:100]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('js/xmas/extras/mincepie_hands.js',[
("    for (const x of H.keys())","""    // (nobody walks through you, or off out of reach because you're there: whoever's coming your way goes round. Whoever's stood still stays put)
    for (const c of this.near) { const r = c.rag, m = r.moveVel; if (r.mode !== 'anim' || c.seated || c.glide || !m) continue; const sp = Math.hypot(m.x, m.z); if (sp < 0.08) continue; const dx = P.head.x - r.root.x, dz = P.head.z - r.root.z, on = (dx * m.x + dz * m.z) / sp; if (on < -0.05 || on > 0.8) continue; const s = (dx * m.z - dz * m.x) / sp, q = 0.24 - Math.abs(s); if (q > 0) { const k = Math.min(q, 0.5 * this.dt) * (s < 0 ? 1 : -1) / sp; r.root.x += m.z * k; r.root.z -= m.x * k; } }
    for (const x of H.keys())"""),
])
