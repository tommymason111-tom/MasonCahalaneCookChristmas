import sys; T=sys.argv[1]
s=open(T+'/make.py').read()
i=s.index("def dressed("); j=s.index("def boots(")
s=s[:i]+'''def dressed(id, base, rig):
    """everything they've got on, in order: skin, shirt, vest, belt, collar and tie, kit, hair, hat"""
    o = CAST[id]; p = Person(base, rig, o); p.clothes(); p.eyes_ = p.eyes(); p.skull(); p.face(); k = p.k; head, hands = p.body(); head.at['share'] = p.share(head); vest = p.vest(**o.get('cut', {})); belt = p.belt(); yk = yoke(p, o.get('vee'))
    low = p.torso.P[p.torso.F].mean(1)[:, 1] < p.waist + (p.cutas[0] + .55) * k; sh = p.press(tidy(p.torso, low)); sh, legs = p.cinch(sh, p.legs); L = [head, hands, vest, belt, yk, sh, p.sleeves, legs, p.boots] + p.eyes_
    if o.get('collar', 1): L.append(collar(p, **o.get('collarcut', {})))
    if o.get('tie'): t = tie(p); L.append(tidy(t, ~p.hidden(t, .30)))
    for w in vestkit(p, o.get('kit', [])): L.append(w)
    if hasattr(p, 'at_radio') and hasattr(p, 'at_mike'): L += lead(p, p.at_radio[0] + [0, .3 * k, 0], p.at_mike[0] - [0, .15 * k, 0])
    L += beltkit(p, o.get('belt', []))
    hat = o.get('hat'); hy = o.get('hatat', .72); ho = o['hair']; th = ho.get('thick', lambda a, e, f: 0.07 + 0.10 * np.clip((e - 15) / 45, 0, 1))
    if o.get('tache'): L.append(tache(p, **o['tache']))
    if ho.get('bun'): L += bun(p, **ho['bun'])
    if hat: r = p.ring(hy + .05, hair=.10); H = seat({'cap': flatcap, 'helmet': helmet, 'bowler': bowler}[hat](k, r), p, hy, o.get('tip', 5)); L += H; L.append(p.hair(lambda a, e, f: np.minimum(th(a, e, f), .085), top=p.ey + (hy + .12) * k)); top = head.P[head.F].mean(1)[:, 1] > p.ey + (hy + .22) * k; L[0] = tidy(head, ~top)
    else: L.append(p.hair(th))
    return p, L
'''+s[j:]
s=s.replace("from cast import CAST","from kit import *; from cast import CAST")
i=s.index("def tie(D, P):"); j=s.index("def felt(D, P):")
s=s[:i]+'''def sleeves(D, P):
    c, h, n = top_(D, P); st = P.o.get('stripes')
    if st:      # (a sergeant's three stripes, the point of each towards the hand)
        k = P.k; x = (np.abs(D.p[:, 0]) - P.J['upperarm01.L'][0][0]) / k; z = (D.p[:, 2] - P.J['upperarm01.L'][0][2]) / k; on_ = step(D.n[:, 1], .15, .35); v = x - .95 + 1.05 * np.abs(z); bar = np.max([step(np.abs(v - i * .20), .068, .050) for i in range(3)], 0) * step(np.abs(z), .36, .345) * on_; back = step(np.abs(v - .20), .34, .325) * step(np.abs(z), .41, .395) * on_; c = mix(c, np.array([.015, .016, .022]), back); c = mix(c, np.array([.62, .63, .65]), bar); h = h + .010 * back + .006 * bar
    return c, h, n
def linen(D, P):
    """the plain cloth of what's made here (the shirt's front, the collar): the same as the rest of the shirt, with soft creases and a line of stitching along the edges"""
    k = P.k; q = D.p.copy(); w = noise(q, (.55, .26, .55), 91, 3); w2 = noise(q + .3 * w[:, None], (.20, .11, .20), 92, 2); c = np.asarray(P.o['top'], float)[None] * (1 + .07 * w + .04 * w2 + .05 * noise(q, .012, 3, 1))[:, None]; h = (.020 * w + .006 * w2) * (.25 if D.name == 'collar' else 1.0) + .0006 * noise(q, .02, 3, 1)
    if 'ed' in D.at: e = D.at['ed']; l = np.exp(-((e - .055) / .012) ** 2); h = h - .004 * l; c = c * (1 - .16 * l * (noise(q, .03, 9, 1) > -.5))[:, None] * (1 - .10 * step(e, .02, 0))[:, None]
    return c, h, None
def silk(D, P):
    w = np.sin((D.p[:, 0] + D.p[:, 1]) / (.016 * P.k) * np.pi); return np.asarray(P.o.get('tiecol', (.012, .012, .016)), float)[None] * (1 + .16 * w + .12 * noise(D.p, .25, 7, 3))[:, None], .0010 * w + .004 * noise(D.p, .3, 8, 2), None
def check(D, P):
    n = 60; u, v = D.s[:, 0] * n, D.s[:, 1] * 3; q = (np.floor(u) + np.floor(np.clip(v, 0, 2.999))) % 2; g = noise(D.p, .015, 4, 1); return mix(np.array([.62, .63, .65])[None] * (1 + .05 * g)[:, None], np.array(P.o.get('checkcol', (.012, .013, .020)))[None], q), .0008 * g, None
def coil(D, P): t = (D.s[:, 0] / (.030 * P.k)) % 1 if 0 else 0; q = np.abs(((D.p[:, 1] + .6 * D.p[:, 0]) / (.052 * P.k)) % 1 - .5) * 2; return np.array([.018, .018, .019])[None] * (.35 + .9 * q)[:, None], .016 * q, None
def grille(D, P): s_ = np.abs(((D.p[:, 1]) / (.042 * P.k)) % 1 - .5) * 2; q = step(s_, .45, .7); return np.array([.022, .022, .023])[None] * (.25 + .9 * q)[:, None], .010 * q, None
def nylon(D, P): w = np.sin(D.p[:, 0] / (.014 * P.k) * np.pi) * np.sin(D.p[:, 1] / (.014 * P.k) * np.pi); return np.array([.018, .019, .022])[None] * (1 + .28 * w + .15 * noise(D.p, .4, 6, 3))[:, None], .0014 * w + .006 * noise(D.p, .25, 5, 2), None
'''+s[j:]
i=s.index("def stab(D, P):"); j=s.index("PAINT = dict(")
s=s[:i]+'''def stab(D, P):
    """the vest: black, or hi-vis yellow with silver bands; POLICE on the front and the back"""
    k = P.k; x, y = D.p[:, 0] / k, (D.p[:, 1] - P.waist) / k; back = D.n[:, 2] < 0; hv = P.o['vest'] == 'hivis'; g = noise(D.p, .8, 17, 3); fine = noise(D.p, .02, 18, 2); w = np.sin(D.p[:, 0] / (.016 * k) * np.pi) * np.sin(D.p[:, 1] / (.016 * k) * np.pi)
    c = np.asarray((.60, .74, .035) if hv else (.017, .018, .021), float)[None] * (1 + .07 * g + .06 * fine + (.05 if hv else .16) * w)[:, None]; h = .0010 * w + .010 * noise(D.p, (.7, .35, .7), 19, 2)
    def bandat(d, wide, col, trim=True):      # (a stitched-on band: d how far from its middle)
        nonlocal c, h; m = step(np.abs(d), wide / 2, wide / 2 - .012); sh = 1 + .05 * g + .10 * w; c = mix(c, np.asarray(col, float)[None] * sh[:, None], m); h = h + .006 * m; e = np.exp(-((np.abs(d) - wide / 2 + .035) / .010) ** 2); c = c * (1 - .25 * e * m)[:, None]; h = h - .003 * e
    S = P.J['upperarm01.L'][0]; sx = np.abs(x) - .72 * S[0] / (1.88 * k)
    if hv: bandat(y - .98, .46, (.50, .52, .54)); m0 = y > 1.21; d = np.where(m0, sx, 9); bandat(d, .42, (.50, .52, .54))
    else: z = np.exp(-(x / .012) ** 2) * ~back; h = h - .010 * z; c = c * (1 - .5 * z)[:, None]
    for side, y0, w_, hh in ((False, P.o.get('patch', 2.62), 1.55, .36), (True, 3.28, 2.25, .56)):
        m = back == side; u = np.where(back, -x, x) / w_ + .5; v = (y - y0) / hh + .5; pat = step(np.abs(u - .5), .5, .492) * step(np.abs(v - .5), .5, .47) * m; t = decal(words('POLICE', 1024, int(1024 * hh / w_), size=.72, track=.02), u, v) * m; c = mix(c, np.array([.012, .013, .024]), pat); c = mix(c, np.array([.72, .74, .76])[None] * (1 + .04 * w)[:, None], t); h = h * (1 - .7 * pat) + .012 * pat + .004 * t; ed = pat * (1 - step(np.abs(u - .5), .492, .478) * step(np.abs(v - .5), .46, .42)); c = c * (1 - .35 * ed)[:, None]
    # (along its edge, a bound rim)
    d, _ = P.vrim.query(D.p); d = d / k; e = step(d, .115, .100); c = mix(c, np.array([.014, .015, .018])[None] * (1 + .2 * w)[:, None], e * (.96 if hv else .6)); h = h + .006 * e - .004 * np.exp(-((d - .115) / .012) ** 2); return c, h, None
PLASTIC = plain((.014, .014, .015), grain=.10, size=.03, bump=.0004, wear=.35)
'''+s[j:]
s=s.replace("cloth=top_, tie=tie,","cloth=top_, linen=linen, silk=silk, check=check, lead=coil, grille=grille, nylon=nylon, plastic=PLASTIC, leather=plain((.013, .012, .012), grain=.16, size=.035, bump=.0010, wear=.6), metal=plain((.05, .05, .055), grain=.08, wear=.5), glass=plain((.010, .016, .022), grain=.03),")
s=s.replace("P.dotuv = q.s; mat = 'tie' if p.mat == 'tie' else p.mat; f = PAINT[{'trousers': 'legs'}.get(p.name, mat)] if p.name != 'trousers' else trousers;","P.dotuv = q.s; f = {'trousers': trousers, 'sleeves': sleeves}.get(p.name) or PAINT[p.mat];")
open(T+'/make.py','w').write(s)
s=open(T+'/pack.py').read()
i=s.index("head = np.isin(pt,"); j=s.index("hw = np.where(head")
s=s[:i]+"head = np.isin(pt, [i for i, n in enumerate(names) if n in ('hair', 'tache', 'bun', 'eyeL', 'eyeR', 'cap', 'peak', 'cord', 'badge', 'btn', 'band', 'helmet', 'boss', 'bowler')]); "+s[j:]
open(T+'/pack.py','w').write(s)
s=open(T+'/cast.py').read()
i=s.index("hair=dict(col="); 
s=s[:i]+"""hair=dict(col=(.075, .066, .058), grey=.62, soft=.14, line=[(0, .80), (25, .95), (42, .84), (55, .60), (62, .28), (67, -.05), (71, -.26), (77, -.28), (82, -.02), (87, .16), (97, .14), (104, -.30), (112, -.62), (135, -.80), (180, -.84)]),
   brow='eyebrow004', browcol=(.13, .115, .10), eye=dict(iris=(.075, .105, .115)), tache={}, tie=1, stripes=1, top=(.74, .76, .80), vest='stab', hat='cap',
   kit=[('radio', 1.02, 3.05), ('mike', -.98, 3.62), ('cam', -.30, 3.32), ('pouch', -.72, 1.35), ('pouch', .72, 1.30, dict(w=.62, h=.74))], belt=[('buckle', 0), ('cuffs', 38), ('spray', 62), ('torch', 84), ('small', 118), ('pouch', 180), ('small', 232), ('baton', 262), ('holster', 292), ('small', 325)]),
}
"""
open(T+'/cast.py','w').write(s)
