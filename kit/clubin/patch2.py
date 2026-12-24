def R(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSED', a[:100]); return
    s=s.replace(a,b,n) if n else s.replace(a,b)
f='clubin_parts.py'; s=open(f).read()
R("(240, 230, 216), (247, 244, 239), (44, 132, 192)","(243, 236, 226), (248, 246, 242), (50, 146, 206)"); R("(112, 68, 38), (44, 64, 118), (190, 106, 50)","(88, 50, 24), (42, 62, 114), (192, 108, 54)")
R("S.wear('boards', (104, 74, 60), .34, m=1.0)","S.wear('boards', (74, 50, 38), .4, m=1.0)")
R("(150, 138, 128) if int(w * 7) % 3 else (138, 126, 116)","(196, 178, 162) if int(w * 7) % 3 else (178, 160, 146)")
R("def slab(h, pts, y, t=.042, tint=(236, 224, 210), edge=None, gloss=.55, dots=60, along='x', group=None):","def slab(h, pts, y, t=.042, tint=(236, 224, 210), edge=None, gloss=.55, dots=60, along='x', group=None, lay='oak'):")
R("h.wear('oak', tint, gloss, m=.62); g0","h.wear(lay, tint, gloss, m=.62); g0"); R("h.group = g0; h.wear('oak', edge or tint","h.group = g0; h.wear(lay, edge or tint")
R("h.group = 'bar'; oak = (244, 226, 206);","h.group = 'bar'; oak = (246, 184, 134);")
for a in ("BT, tint=oak)",): R(a,"BT, tint=oak, lay='wood')",0)
R("h.wear('oak', (214, 176, 146), .4, m=.5); h.box(1.17, BT, -3.675","h.wear('wood', (214, 142, 96), .4, m=.5); h.box(1.17, BT, -3.675")
R("[(1, 0), (1, 0)]; h.add([(x * (s - d)","[(1, 0), (-.3, 1)]; h.add([(x * (s - d)")
R("h.wear('plaster', (4, 4, 6), .34)","h.wear('plaster', (4, 4, 6), .16)")
# the leather laid round the stool, not stretched over it
R("(p[0] * k, .652, p[2] * k) for p in G[0]] for k in (1, .01)], face=(0, -1, 0))","(p[0] * k, .652, p[2] * k) for p in G[0]] for k in (1, .01)], face=(0, -1, 0))"); R("G.append([(0, .76, 0)] * (n + 1)); h.grid(G);","G.append([(0, .76, 0)] * (n + 1)); A = np.array(G); m = A[4 if not far else 4]; arc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(m[:, [0, 2]], axis=0), axis=1))]; k = len(G) - 3; h.grid(G, uv=np.dstack([np.where(np.arange(len(G))[:, None] >= k, A[..., 0], arc[None]), np.where(np.arange(len(G))[:, None] >= k, A[..., 2], A[..., 1])]) / .5 + .13 * int(h.R[-1][1][2] * 7));")
R("(u + .003, y + .1, -5.968), (u + .008, y + .185, -5.975), (u + .009, y + .2, -5.976)], [(.012, .006), (0, .0085), (-.012, .006), (-.012, -.006), (0, -.0085), (.012, -.006)]","(u + .003, y + .1, -5.968), (u + .008, y + .175, -5.975), (u + .009, y + .188, -5.976)], [(.0095, .005), (0, .007), (-.0095, .005), (-.0095, -.005), (0, -.007), (.0095, -.005)]")
open(f,'w').write(s)
f='../../js/levels/clubin.js'; s=open(f).read()
R("if ( vWhat.y > 1.5 ) c = a * g * 3.4;","if ( vWhat.y > 2.5 ) c = a * mix( vec3( 0.95, 0.6, 0.3 ), vec3( 3.4, 3.1, 2.6 ), smoothstep( 0.45, 1.0, nv ) );      // (a bulb: amber glass, white-hot through its middle)\n  else if ( vWhat.y > 1.5 ) c = a * g * 3.4;")
open(f,'w').write(s)
