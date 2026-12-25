def sub(p,L):
    s=open(p).read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
# KAREN'S MOP: five prints laid out as she turns up, spread over the floor you can see; each takes about a second's rubbing
sub('js/xmas/favours.js',[
 ("    // (every one within the mop's reach from where you're stood)\n    start(f) { const g = f.g, room = g.room, me = f.p.head, k = f.c.rag.root, S = f.prints = []; f.F = null; const mx = (me.x + k.x) / 2, mz = (me.z + k.z) / 2, fl = f.floor(), many = pick([3, 4, 5]);\n",
  "    come(f) { TASK.karen.lay(f); },\n"
  "    // every one on floor you can see, within the mop's reach from where you're stood, and well apart: where you'll see them, first of all. (They're there as\n"
  "    // she turns up, so it's plain what the mop's for.) A few places tried, not the lot: it's all done in one picture\n"
  "    lay(f) { const g = f.g, room = g.room, me = f.p.head, k = f.c.rag.root, W = f.M.ways, SO = globalThis.XM && globalThis.XM.solid, S = f.prints = [], fl = f.floor(), y0 = f.look(), most = f.vr ? 1.35 : 1.8, many = 5; f.F = null; f.lx = me.x; f.lz = me.z; for (const m of f.kit.prints) m.visible = false;\n"
  "      const seen = (x, z) => { if (Math.abs(floorY(room, x, z) - fl) > 0.03) return false; if (SO && SO.hits) { f.eye(_a); _b.set(x, fl + 0.05, z); return !SO.hits(_a, _b, _a.distanceTo(_b) - 0.03); } return W.made ? !!W.free(x, z) : f.stand(x, z); };\n"
  "      for (const [gap, wide] of [[0.52, 0.85], [0.42, 1.1], [0.32, 1.6], [0.26, 3.14]]) for (let n = 0; n < 26 && S.length < many; n++) { const a = y0 + rnd(-wide, wide), d = rnd(0.5, most), x = me.x + Math.sin(a) * d, z = me.z + Math.cos(a) * d;\n"
  "        if (Math.hypot(x - k.x, z - k.z) < 0.34 || S.some(q => Math.hypot(q.x - x, q.z - z) < gap) || !seen(x, z) || !seen(x + 0.09, z) || !seen(x - 0.09, z) || !seen(x, z + 0.09) || !seen(x, z - 0.09)) continue;\n"
  "        const m = f.kit.prints[S.length]; m.position.set(x, fl + 0.007, z); m.rotation.set(0, Math.random() * 6.283, 0); m.material.opacity = 1; m.scale.setScalar(1); m.visible = true; S.push({ x, z, m, rub: 0 }); }\n"
  "      f.left = S.length; return S.length; },\n"
  "    // (you've walked off with the mop: they're laid again where you are)\n"
  "    start(f) { const me = f.p.head, S = f.prints || [], reach = f.vr ? 1.5 : 1.95; if (S.length < 3 || S.some(q => Math.hypot(q.x - me.x, q.z - me.z) > reach)) TASK.karen.lay(f); f.F = f.lastF = null; f.readyT = 0.5; if (!f.prints.length) { f.never(pick(NEVER)); return; } f.g.sfx('splat', f.prints[0].m.position, 0.5); },\n"),
 ("(f.lastF || (f.lastF = new V3())).copy(f.F); let left = 0;","(f.lastF || (f.lastF = new V3())).copy(f.F); let left = 0; f.readyT -= dt;      // (the mop swinging into your hand isn't mopping)"),
 ("Math.hypot(q.x - f.F.x, q.z - f.F.z) < 0.23 && mv > 0.002) { q.rub += mv / 0.55;","f.readyT <= 0 && Math.hypot(q.x - f.F.x, q.z - f.F.z) < 0.23 && mv > 0.002) { q.rub += Math.min(mv / 1.15, dt / 0.75);      // (rubbed, back and forth: however fast you swing it, one swipe's only the start of it)\n       "),
 ("else left++; }\n      f.left = left; if (!left) f.win(); },","else left++; }\n      f.left = left; if (!left && f.prints.length) f.win(); },"),
 ("Scrub the footprints: ${f.left || (f.prints || []).length} to go`, how: (f) => (f.vr ? 'Point the mop at a footprint and rub'","Scrub the footprints: ${f.left || (f.prints || []).length} to go`, how: (f) => (f.vr ? 'Point the mop at one and rub back and forth'"),
])
