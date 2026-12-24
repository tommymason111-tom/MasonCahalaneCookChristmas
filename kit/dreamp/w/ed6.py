import sys; T=sys.argv[1]
def ed(n,L):
    s=open(T+'/'+n).read()
    for a,b in L:
        assert a in s,(n,a[:90]); s=s.replace(a,b,1)
    open(T+'/'+n,'w').write(s)
ed('kit.py',[("def disc(",'''def bun(s, at=(0, -.30, -.95), r=0.40, flat=0.72, out=0.16, n=26, m=14):
    """hair done up in a bun: at: which way it is from the middle of the head"""
    from paint import noise
    k = s.k; d = unit(np.array(at, float)); h = s.skin.hit(s.c + d * 2.2 * k, -d, 2.2 * k); mid = h[0] + d * out * k; x = unit(np.cross([0, 1, 0], d)); y = np.cross(d, x); th = np.linspace(0, np.pi, m); ph = np.linspace(0, 2 * np.pi, n + 1); T_, F_ = np.meshgrid(th, ph, indexing='ij'); lump = 1 + 0.05 * np.sin(F_ * 3 + T_ * 5) + 0.04 * np.sin(F_ * 5 - T_ * 4); R = r * k * lump; P = mid + (np.sin(T_) * np.cos(F_) * R)[..., None] * x + (np.sin(T_) * np.sin(F_) * R)[..., None] * y + (np.cos(T_) * R * flat)[..., None] * d; w = F_ + 2.4 * T_; o = np.ones(T_.size)
    p = Part('bun', P.reshape(-1, 3), sheet_f(P.shape), None, None, 'hair', 0, 1.5, f=o, t=o * .1, cx=np.cos(w).ravel(), cy=np.sin(w).ravel(), rr=(np.sin(T_) * r).ravel(), sl=(T_ * r).ravel()); p = tidy(p)
    return [p if (fnormals(p.P, p.F) * (p.P[p.F].mean(1) - mid)).sum() > 0 else p.copy(F=p.F[:, ::-1])]
def disc(''')])
ed('paint.py',[("    root = 1 - step(f, 0.0, 0.22);","    if o.get('crop'): c = col[None] * (1 + .30 * noise(D.p, .022, 71, 2) + .12 * noise(D.p, .10, 72, 2))[:, None]      # (cropped close: no strands to see, just the nap of it)\n    root = 1 - step(f, 0.0, 0.22);")])
s=open(T+'/cast.py').read(); s=s[:s.rindex('}')]+'''
 # PC Mensah: thirty or so, tall and broad, a tall helmet, hi-vis over it all; white shirt and black tie
 'mensah': dict(name='PC Mensah', body=dict(gender=1, age=.56, muscle=.80, weight=.50, height=.70, race=R(0, 1, 0), detail={'head/head-rectangular': .25, 'chin/chin-width-incr': .15, 'nose/nose-scale-horiz-incr': .1}),
   skin=dict(mix=[('young_darkskinned_male_diffuse', 1.0)], tone=(.150, .072, .042), red=.04, beard=.45, keep=.6), hair=dict(col=(.010, .009, .008), crop=1, soft=.20, shine=.10, thick=lambda a, e, f: 0.03 + 0 * a, line=[(0, .74), (30, .80), (48, .74), (57, .60), (60, .30), (66, .05), (71, -.18), (77, -.20), (82, .02), (86, .18), (92, .15), (97, -.12), (103, -.42), (112, -.62), (135, -.76), (180, -.80)]),
   brow='eyebrow009', browcol=(.012, .010, .009), eye=dict(iris=(.030, .016, .009), white=.92), lash=(.008, .006, .005), tie=1, top=(.74, .76, .80), vest='hivis', hat='helmet', hatat=.62, tip=2, patch=2.35,
   kit=[('radio', 1.10, 3.10), ('mike', -1.05, 3.55), ('cam', -.25, 3.30)], belt=[('buckle', 0), ('pouch', 40), ('cuffs', 72), ('torch', 96), ('small', 150), ('pouch', 205), ('baton', 262), ('holster', 290), ('spray', 322)]),
 # PC Rao: forty-odd, a bowler with a chequered band, dark hair in a low bun; white shirt and tie, black stab vest
 'rao': dict(name='PC Rao', body=dict(gender=0, age=.62, muscle=.50, weight=.55, height=.52, race=R(.80, .10, .10), detail={'nose/nose-hump-incr': .25, 'eyes/*-eye-scale-incr': .25, 'mouth/mouth-lowerlip-volume-incr': .3, 'head/head-oval': .4}),
   skin=dict(mix=[('middleage_lightskinned_female_diffuse', .5), ('young_darkskinned_female_diffuse', .5)], tone=(.310, .158, .092), red=.07, lines=.18, lip=(.24, .075, .055), lipk=.6), hair=dict(col=(.014, .011, .010), light=(.040, .024, .016), pole=(0, -.28, -.96), shine=.55, soft=.07, wave=.03, bun=dict(at=(0, -.24, -.97)), thick=lambda a, e, f: 0.10 + 0 * a, line=[(0, .62), (25, .70), (44, .58), (56, .32), (64, .02), (70, -.10), (76, -.02), (82, .13), (90, .16), (98, .05), (106, -.26), (116, -.46), (135, -.58), (180, -.62)]),
   brow='eyebrow006', browcol=(.016, .012, .010), eye=dict(iris=(.048, .024, .012), white=.96), lash=(.008, .006, .005), lashk=.95, tie=1, top=(.74, .76, .80), vest='stab', hat='bowler', hatat=.56, tip=4,
   kit=[('mike', 1.00, 3.35), ('cam', -.95, 3.10), ('pouch', -.80, 1.35), ('small', .30, 1.32, dict(w=.34, h=.62)), ('small', .82, 1.32, dict(w=.34, h=.62))], belt=[('buckle', 0), ('small', 34), ('cuffs', 66), ('radio_', 92), ('pouch', 170), ('torch', 215), ('baton', 262), ('holster', 292), ('spray', 326)]),
 # PC Small: mid-twenties, small and slight, ginger hair in a bun, freckles; a bowler and hi-vis, no tie
 'small': dict(name='PC Small', body=dict(gender=0, age=.50, muscle=.50, weight=.42, height=.42, race=R(1, 0, 0), detail={'head/head-round': .45, 'nose/nose-scale-vert-decr': .25, 'nose/nose-point-up': .35, 'cheek/*-cheek-volume-incr': .3, 'eyes/*-eye-scale-incr': .3}),
   skin=dict(mix=[('young_lightskinned_female_diffuse2', .6), ('young_lightskinned_female_diffuse3', .4)], tone=(.600, .365, .280), red=.16, freckles=.9, lip=(.46, .17, .14), lipk=.5), hair=dict(col=(.300, .095, .026), light=(.520, .215, .070), pole=(0, .10, -1.0), shine=.40, soft=.07, wave=.05, bun=dict(at=(0, -.10, -1.0), r=.44), thick=lambda a, e, f: 0.11 + 0 * a, line=[(0, .62), (25, .72), (44, .60), (56, .34), (64, .06), (70, -.12), (76, -.10), (82, .11), (90, .15), (98, .05), (106, -.24), (116, -.48), (135, -.62), (180, -.66)]),
   brow='eyebrow010', browcol=(.20, .075, .030), brows=.8, eye=dict(iris=(.095, .125, .085)), lash=(.05, .02, .01), lashk=.85, vee=.50, collarcut=dict(open=16, spread=10, point=.62), top=(.74, .76, .80), vest='hivis', hat='bowler', hatat=.56, tip=6, patch=2.35,
   kit=[('radio', -1.00, 3.00), ('mike', .98, 3.40)], belt=[('buckle', 0), ('small', 40), ('cuffs', 70), ('torch', 95), ('pouch', 180), ('baton', 258), ('holster', 290), ('spray', 324)]),
 # PC Tan: late thirties, round and solid, short black hair and no hat; a black shirt with short sleeves, black stab vest
 'tan': dict(name='PC Tan', body=dict(gender=1, age=.60, muscle=.55, weight=.80, height=.40, race=R(0, 0, 1), detail={'head/head-round': .5, 'cheek/*-cheek-volume-incr': .3}),
   skin=dict(mix=[('young_lightskinned_male_diffuse', .5), ('middleage_lightskinned_male_diffuse2', .5)], tone=(.500, .300, .200), red=.10, beard=.18, lines=.12), hair=dict(col=(.013, .011, .010), light=(.030, .024, .020), shine=.60, soft=.10, wave=.03, thick=lambda a, e, f: 0.09 + 0.20 * np.clip((e - 22) / 40, 0, 1) + 0.10 * np.exp(-(a / 50) ** 2) * np.clip((e - 25) / 20, 0, 1), line=[(0, .70), (25, .74), (40, .70), (52, .55), (60, .28), (66, .0), (71, -.20), (77, -.22), (82, .0), (86, .16), (92, .13), (97, -.15), (103, -.46), (112, -.66), (135, -.80), (180, -.84)]),
   brow='eyebrow002', browcol=(.018, .014, .012), eye=dict(iris=(.034, .019, .011)), lash=(.008, .006, .005), short=1, vee=.34, collarcut=dict(open=11, spread=14, point=.60, stand=.30), top=(.019, .020, .025), vest='stab',
   kit=[('radio', 1.10, 3.05), ('cam', -.95, 3.15), ('pouch', -.85, 1.35), ('pouch', .85, 1.35)], belt=[('buckle', 0), ('pouch', 42), ('cuffs', 74), ('spray', 98), ('small', 150), ('pouch', 210), ('baton', 260), ('holster', 288), ('torch', 322)]),
}
'''
s=s.replace("('radio_', 92), ","").replace("# cast.py: who they are.","# cast.py: who they are.").replace("R = lambda c, a, e:","import numpy as np\nR = lambda c, a, e:")
open(T+'/cast.py','w').write(s)
