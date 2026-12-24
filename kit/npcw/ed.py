import re,sys
f=sys.argv[1]; t=open(f).read()
def r(a,b,n=1):
    global t
    assert t.count(a)>=1,(a[:60],t.count(a)); t=t.replace(a,b) if n==0 else t.replace(a,b,n)
for a,b in dict(elder1='myrtle',elder2='hazel',elder3='jasmine',elder4='basil',elder5='rowan',elder6='alder').items(): r(f"'{a}'",f"'{b}'")
# myrtle's face: softer brows, a finer nose, more years
r("'head/head-round': .5, 'cheek/l-cheek-volume-incr': .35, 'cheek/r-cheek-volume-incr': .35}","'head/head-round': .5, 'head/head-age-incr': .7, 'nose/nose-scale-horiz-decr': .45, 'nose/nose-volume-decr': .3, 'chin/chin-width-decr': .4, 'cheek/l-cheek-volume-incr': .35, 'cheek/r-cheek-volume-incr': .35}")
r("lipk=.7, lines=.35, eyeshadow=.3)","lipk=.85, lines=.60, eyeshadow=.08)"); r("brow='eyebrow002', brows=1.0, browcol=(.30, .27, .24)","brow='eyebrow010', brows=.65, browcol=(.33, .29, .25)")
r("'head/head-oval': .5, ","'head/head-oval': .5, 'head/head-age-incr': .5, "); r("lipk=.8, lines=.28, eyeshadow=.35)","lipk=.8, lines=.5, eyeshadow=.15)")
# jasmine: older, nothing showing through her blouse
r("age=.76, muscle=.45, weight=.58","age=.90, muscle=.45, weight=.58"); r("detail={**SMILE, 'neck/neck-double-incr': .2})","detail={**SMILE, 'neck/neck-double-incr': .3, 'head/head-age-incr': .8, 'breast/nipple-point-decr': 1, 'breast/nipple-size-decr': 1, 'cheek/l-cheek-volume-incr': .3, 'cheek/r-cheek-volume-incr': .3})")
r("lipk=.8, lines=.26, eyeshadow=.4)","lipk=.8, lines=.60, eyeshadow=.2)"); r("shoes='shoes04', cloth=dict(top='print', legs='plain')","shoes='shoes04', nape=.15, cloth=dict(top='print', legs='plain')")
r("mid[:, 1] > neck - .45 * k)","mid[:, 1] > neck - s.o.get('nape', .45) * k)")
r("            N = normals(p.P, p.F); lo =","""            if s.o['body']['gender'] == 0: y = (p.P[:, 1] - s.J['neck01'][0][1]) / k; p.P = smooth(p.P, p.F, 14, .5, np.clip((-y - .9) / .4, 0, 1) * np.clip((4.6 + y) / .4, 0, 1) * (np.abs(p.P[:, 0]) < 1.5 * k) * (p.P[:, 2] > s.J['neck01'][0][2])); p.N = None      # (a good thick blouse: nothing shows through it)
            N = normals(p.P, p.F); lo =""")
r("y = np.sin(E) * r; out = cyl / np.maximum(.35, np.cos(E)); inn = 1 - .16 * np.clip((-y / k - .75) / .45, 0, 1) ** 2;","out = cyl / np.maximum(.35, np.cos(E)); y = np.sin(E) * out; inn = 1 - .20 * np.clip((-y / k - .45) / .5, 0, 1) ** 2;")
r("np.maximum(r + .05 * k, np.minimum(np.maximum(crown, out * inn * .97), r + 1.1 * k))","np.maximum(r + .05 * k, np.minimum(out * inn * .97, np.where(y > -.2 * k, crown, 9e9)) if False else np.maximum(np.where(y > -.3 * k, crown, 0), out * inn * .97))"); r(" if False else np.maximum(np.where(y > -.3 * k, crown, 0), out * inn * .97))",")") if False else None
r("np.minimum(out * inn * .97, np.where(y > -.2 * k, crown, 9e9)) if False else ",""); r("+ 1.12 + .03 *","+ .98 + .02 *")
r("make.dressed = dressed;","""_skin = make.PAINT['skin']
def skin(D, P):
    c, h, n = _skin(D, P); b = P.o['hair'].get('bald')
    if b is None: return c, h, n
    y = (D.p[:, 1] - P.ey) / P.k; w = step(y, .74, .96) * step(P.hairline(D.p), .02, -.12) * step(np.abs(D.p[:, 0]), 1.2 * P.k, 1.1 * P.k); t = np.asarray(P.o['skin']['tone'])[None] * (1.02 + .05 * noise(D.p, .12, 11, 3) + .05 * noise(D.p, .4, 12, 2))[:, None]; return mix(c, t, w), h, n      # (bald on top: the painted head's own cropped hair taken off)
make.PAINT['skin'] = skin
make.dressed = dressed;""")
open(f,'w').write(t)
