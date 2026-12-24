import re
def R(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSED', a[:120]); return
    s=s.replace(a,b,n) if n else s.replace(a,b)
f='clubin_parts.py'; s=open(f).read()
R("(92, 52, 24), (46, 68, 122)","(112, 66, 24), (44, 66, 122)")
# chairs: the posts come up behind the rail and end in a rounded top with a bolt through; the rail's ends rounded off
R("(s * .213, .68, -.225), (s * .222, .865, -.275)], 2), .0165, n)","(s * .211, .68, -.238), (s * .214, .858, -.293), (s * .2145, .876, -.297)], 2), .0165, n, k=[1] * 7 + [.96, .6])")
R("a = np.linspace(-1, 1, 9); h.sweep([(q * .25, .868, -.262 - .05 * (1 - q * q)) for q in a], [(x * .5, y) for x, y in rounded(.05, .072, .012, 1)], k=[.8, .97, 1, 1, 1, 1, 1, .97, .8])","a = np.r_[-1, -.985, -.93, np.linspace(-.8, .8, 7), .93, .985, 1]; h.sweep([(q * .25, .868, -.262 - .05 * (1 - q * q)) for q in a], [(x * .5, y) for x, y in rounded(.05, .072, .012, 1)], k=[.45, .72, .95] + [1] * 7 + [.95, .72, .45])")
R("    h.pad(.43, .43, .034, .438, 14, .55); \n","    h.pad(.43, .43, .034, .438, 14, .55)\n")
# stools: dark inside, tan outside
R("h.grid(G, uv=np.dstack([np.where(np.arange(len(G))[:, None] >= k, A[..., 0], arc[None]), np.where(np.arange(len(G))[:, None] >= k, A[..., 2], A[..., 1])]) / .5 + .13 * int(h.R[-1][1][2] * 7));","T = np.dstack([np.where(np.arange(len(G))[:, None] >= k, A[..., 0], arc[None]), np.where(np.arange(len(G))[:, None] >= k, A[..., 2], A[..., 1])]) / .5 + .13 * int(h.R[-1][1][2] * 7); b = 9 if not far else 6; h.grid(G[:b], uv=T[:b]); h.wear('leather', (150, 92, 58), .34, m=.5); h.grid(G[b - 1:], uv=T[b - 1:]); h.wear('leather', TAN, .3, m=.5);")
R("((2.08, 3.71), (2.84, 3.71), (3.60, 3.71), (2.45, 5.03), (3.40, 5.05), (4.16, 5.03), (4.93, 5.06), (5.68, 5.03), (6.42, 5.05))","((2.08, 3.71), (2.84, 3.71), (3.60, 3.71), (2.45, 5.2), (3.42, 4.98), (4.55, 5.17), (5.2, 5.16))")
# the tables' olive tops, a bit darker
R("(122, 110, 82), .8, m=1.1)","(103, 92, 69), .86, m=1.1)")
# the far tables and chairs under the big television
R("tab(8.1, 4.55, 'north'); tab(8.1, 5.272, 'north')","""
    with h.at(k=.89): tab(8.1 / .89, 5.2 / .89, 'north'); tab(8.1 / .89, 5.9 / .89, 'north')""")
R(", (7.73, 4.76, E), (7.73, 4.28, E)): sit(u, w, r, 'north', w < 4)","): sit(u, w, r, 'north')\n    with h.at(k=.89):\n        for u, w in ((7.6, 4.82), (7.72, 4.38), (7.6, 5.42)): sit(u / .89, w / .89, E, 'north', False)")
# high chairs: brighter, sat lower one in the other
R("y = i * .19; c = ((214, 104, 40), (226, 124, 56))[i]","y = i * .15; c = ((255, 128, 44), (272, 142, 54))[i]"); R("(0, .82, -.195), (0, .885, -.197)], [(-.12","(0, .79, -.195), (0, .86, -.197)], [(-.12"); R("h.wear('wood', (238, 176, 108), .35, m=.4)","h.wear('wood', (300, 214, 130), .35, m=.4)")
# the fan heater: egg-shaped, flat at the bottom
R("s = [(.105 * math.copysign(abs(math.sin(a)) ** .8, math.sin(a)), .14 + .135 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 17)[:-1]]","s = [(.099 * (1 - .13 * math.cos(a)) * math.copysign(abs(math.sin(a)) ** .72, math.sin(a)), .14 + .137 * math.copysign(abs(math.cos(a)) ** (.8 if math.cos(a) > 0 else .5), math.cos(a))) for a in np.linspace(0, 2 * math.pi, 21)[:-1]]")
# the bar: dark figured oak along its edge; no rail along the inner bar's foot; bluer boarding
R("edge=(196, 122, 82), gloss=.96","edge=(158, 98, 62), gloss=.88")
i=s.index("    fw, fy = 5.42, .26;"); j=s.index("\n",i); print(s[i:j][:600])
R("h.wear('plaster', BLUE2, .3, m=.8)","h.wear('plaster', BLUE2, .3, m=.8)",0); R("BLUE2 = (30, 108, 172)","BLUE2 = (32, 124, 200)")
# the spotlights' glass faces down
R("h.lathe([(.0001, -.002), (.03, -.002)][::-1], 14)","h.lathe([(.0001, -.003), (.03, -.003)], 14); h.lathe([(.0001, -.003), (.03, -.003)][::-1], 14)")
open(f,'w').write(s)

f='clubin.py'; s=open(f).read()
R("sun=1.0, bounce=.5","sun=.5, bounce=.5"); R("pf(1.62, 1.35, -.05), 260","pf(1.62, 1.35, -.05), 2400")
R("size=.3, size_y=.1); aim(o, (0, 0, 1)); o.rotation_euler[2]","size=.3, size_y=.1); o.data.energy *= .55; aim(o, (0, 0, 1)); o.rotation_euler[2]")
R("co.location = pf(*e);","g.inputs[1].default_value = (5.5, 16)[i]; co.location = pf(*e);")
open(f,'w').write(s)

f='clubin_pack.py'; s=open(f).read()
R("def pack():","""def lifted(M, L, y=2.24, x=7.0, k=.5):
    \"\"\"the ceiling, its joists and the long beam: the photo's bright enough up there that the gaps between the joists hardly show, so what's in shade is brought up towards what's lit\"\"\"
    from PIL import ImageDraw
    H, W = L.shape[:2]; m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); I = M['I']; q = I[(M['LM'][I][:, :, 0] >= 0).all(1) & (M['P'][I][:, :, 1] > y - .1).all(1) & (M['P'][I][:, :, 0] > x).all(1)]
    for t in M['LM'][q] * [W, H]: d.polygon([tuple(p) for p in t], fill=255, outline=255)
    m = np.asarray(m) > 0; b = L.max(2); ref = np.quantile(b[m], .8); f = np.where(m & (b < ref), (np.maximum(b, .02) / ref) ** (k - 1), 1); print('lifted', int(m.sum()), 'dots of light up to', round(float(ref), 2)); return L * f[..., None]
def pack():""")
R("files['clubin.tex'], solids = shapes(Z)","files['clubin.tex'], solids = shapes(Z); Z['lm'] = lifted(C.LIT[0], Z['lm'])")
open(f,'w').write(s)
