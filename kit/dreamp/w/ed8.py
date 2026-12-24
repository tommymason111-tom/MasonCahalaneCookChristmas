import sys; T=sys.argv[1]
def ed(n,L):
    s=open(T+'/'+n).read()
    for a,b in L:
        assert a in s,(n,a[:90]); s=s.replace(a,b,1)
    open(T+'/'+n,'w').write(s)
ed('paint.py',[
("np.clip(0.55 * (hl - 0.35) + 0.5 * (hb - 0.4) + 0.2 * (ha - .5), 0, 0.8)","np.clip(0.18 + 0.35 * (hl - .5) + 0.30 * (hb - .5) + 0.30 * (ha - .5), 0, 0.7)"),
("np.clip(1 + 0.16 * a + 0.13 * b + 0.12 * l, 0.4, 1.7)[:, None] * (0.80 + 0.20 * pa)[:, None] * (0.80 + 0.20 * np.sqrt(np.clip(pb, 0, 1)))[:, None] * (0.72 + 0.28 * np.clip(pl * 2.2, 0, 1))[:, None]","np.clip(1 + 0.15 * a + 0.10 * b + 0.08 * l, 0.4, 1.7)[:, None] * (0.84 + 0.16 * pa)[:, None] * (0.88 + 0.12 * np.sqrt(np.clip(pb, 0, 1)))[:, None] * (0.86 + 0.14 * np.clip(pl * 2.5, 0, 1))[:, None]"),
("((0.0125, 63, 0.35), (0.036, 65, 0.6), (0.115, 67, 0.9))","((0.0115, 63, 0.9), (0.034, 65, 1.4), (0.115, 67, 2.2))"),
("tone[None] * (1 + red[:, None] * np.array([.3, -.4, -.4])) * (0.96 + 0.05","tone[None] * (1 + red[:, None] * np.array([.3, -.4, -.4])) * (0.80 + 0.05"),
("0.0016 * pa + 0.0035 * np.sqrt(np.clip(pb, 0, 1)) + 0.010 * np.sqrt(np.clip(pl, 0, 1))","0.0016 * pa + 0.0030 * np.sqrt(np.clip(pb, 0, 1)) + 0.0065 * np.sqrt(np.clip(pl, 0, 1))"),
])
s=open(T+'/cast.py').read()
s=s.replace("line=[(0, .62), (25, .70), (44, .58), (56, .32)","line=[(0, .82), (25, .88), (44, .66), (56, .32)").replace("line=[(0, .62), (25, .72), (44, .60), (56, .34)","line=[(0, .82), (25, .90), (44, .68), (56, .34)").replace("'eyes/*-eye-scale-incr': .3}","'eyes/*-eye-scale-incr': .3, 'eyebrows/eyebrows-trans-up': .35}").replace("'eyes/*-eye-scale-incr': .25,","'eyes/*-eye-scale-incr': .25, 'eyebrows/eyebrows-trans-up': .25,")
open(T+'/cast.py','w').write(s)
