import re
def ed(f, L):
    t=open(f).read()
    for a,b in L:
        assert t.count(a)>=1,(f,a[:110]); t=t.replace(a,b)
    open(f,'w').write(t)
def cut(f, a, b, new):      # from a up to (not including) b
    t=open(f).read(); i=t.index(a); j=t.index(b,i); open(f,'w').write(t[:i]+new+t[j:])
# ================================================= THE FLYING ONE: blue, white and silver-grey
f='mighty.py'
cut(f,'# MIGHTY JIM','from kit import','''# BLUE, WHITE AND SILVER-GREY: an old-time airman's. A short blue leather flying jacket worn open, a smooth grey collar, ribbed grey cuffs, a white ribbed vest with his badge, a wide brown belt with a plain steel buckle, blue trousers
# with a white stripe, brown lace-up boots, his own bare hands (bigger, and stronger: suit.js), and a plain white pilot's scarf that streams out behind
''')
ed(f,[("BURG, DARK, CREAM, WOOL, HIDE, TAN, BRASS, THREAD = '#741a2c', '#4a0f1c', '#fbeecb', '#fff3d8', '#f0dcae', '#b98648', '#dba94a', '#efd9a6'","BLUE, DARK, WHITE, GREY, HIDE, TAN, STEEL, THREAD = '#2a5796', '#142c54', '#f8fafc', '#a4afba', '#7c4f2d', '#74482a', '#c6ced6', '#dde5ed'; BARK = '#38210f'"),
 ("for off, c in ((0.0, BURG), (0.0165, BURG)): pass\n        ","")])
ed(f,[("n = np.abs(y - 1.545); a.paint(BURG,","n = np.abs(y - 1.545); a.paint(GREY,"),("d = np.abs(y - yy); a.paint(BURG,","d = np.abs(y - yy); a.paint(GREY,")])
# (cuffs: knitted, grey; collar: smooth)
ed(f,[("cr = np.array([0.050, 0.061, 0.069, 0.0725, 0.0725, 0.069, 0.060, 0.049, 0.041, 0.039]); P = sleeve","cr = np.array([0.050, 0.0565, 0.0595, 0.0605, 0.0595, 0.0575, 0.0545, 0.049, 0.041, 0.039]); P = sleeve"),
 ("0.0045 * l * (cr[:, None] > 0.055))[..., None]","0.0006 * l)[..., None]"),
 ("draw=lambda a: a.wool(WOOL, 7, 0.0095, 0.004), out=None)","draw=dkn, out=None)"),
 ("    def cuffP(sd):","    def dkn(a): a.cloth(GREY, 7, thread=0.0016, shine=0.05); n = max(8, 2 * round(a.wide / 0.0066 / 2)); r = np.abs(np.sin(a.U * np.pi * n)); a.bump(0.0013 * r); a.lit(0.72 + 0.34 * r); k = np.abs(np.sin(a.T / 0.0034 * np.pi)); a.lit(0.95 + 0.07 * k); a.bump(0.0002 * k)      # (a knitted band)\n    def cuffP(sd):"),
 ("wd[:, None] + 0.004 * lump","wd[:, None] + 0.0007 * lump"),("th[:, None] + 0.0035 * lump","th[:, None] + 0.0007 * lump"),
 ("draw=lambda a: a.wool(WOOL, 8, 0.0105, 0.0045), out=mid[None]","draw=dco, out=mid[None]"),
 ("    S.add('collar', col.transpose","    def dco(a): a.leather(GREY, 8, grain=0.5, shine=0.16, worn=0.25, crease=0.5); sh = a.col.shape[:2]; a.lit(1 + 0.05 * fbm(sh, 0.02 / a.px, 9)); [a.seam([(0, v), (1, v)], WHITE, 0.0045, both=False, k=0.6) for v in (0.12, 0.38)]\n    S.add('collar', col.transpose"),
 ("# ---- the sheepskin collar: a fat roll","# ---- the collar: smooth grey, a fat roll"),("a patch on it, and a sheepskin cuff","a patch on it, and a knitted cuff"),
 # the trousers: a plain weave
 ("q = np.abs(np.sin(a.U * np.pi * round(a.wide / 0.0085))); a.bump(0.0004 * q); a.lit(0.93 + 0.08 * q);","q = np.abs(np.sin((a.S + a.T) / 0.0036 * np.pi)); a.bump(0.00012 * q); a.lit(0.97 + 0.04 * q);"),
 ("a.lit(0.65, np.exp(-((d - 0.018) / 0.002) ** 2) * 0.6); a.stitch(d, a.T, BURG, 0.0145);","a.lit(0.65, np.exp(-((d - 0.018) / 0.002) ** 2) * 0.6); m2 = (1 - sm(0.0030, 0.0036, np.abs(d - 0.0215))); a.paint(GREY, m2); a.stitch(d, a.T, GREY, 0.0140);"),
 ("# ---- the tights: burgundy, ribbed fine, a cream stripe down the outside","# ---- the trousers: blue, a white stripe down the outside edged with grey"),
 # the belt
 ("a.piping([(0, v), (1, v)], BURG, 0.0032)","a.piping([(0, v), (1, v)], BARK, 0.0032)"),("a.stitch(d, al, BURG, 0.0, long=0.006","a.stitch(d, al, '#d9b98a', 0.0, long=0.006"),
 ("a strongman's, wide, thick hide, wider still at the back, brass studs along it","wide, thick brown hide, wider still at the back, steel studs along it")])
cut(f,"    # ---- its buckle: a Christmas cracker","    # ---- the boots",'''    # ---- its buckle: a plain steel plate, three lines across it as if it's going fast
    zf = fz + 0.004; pl = np.array([[0.0055, 0.0], [0.0055, 0.018], [0.0050, 0.027], [0.0066, 0.0290], [0.0070, 0.0325], [0.0050, 0.0365], [-0.004, 0.038]]); pr = lathe([0, 1.002, zf - 0.002], [0, 0, 1], pl, 40, a=[1, 0, 0]); pr[..., 0] *= 1.75; pr[..., 2] -= 1.9 * pr[..., 0] ** 2
    def dp(a):
        a.brass(STEEL, 1.0, 0.66); X, Y = a.X[..., 0], a.X[..., 1] - 1.002; r = np.hypot(X / 1.75, Y); a.lit(0.55, np.exp(-((r - 0.0278) / 0.0012) ** 2)); a.lit(1 + 0.05 * noise(a.col.shape[:2], (1, a.w / 6), 3))
        for y0, x0, x1 in ((0.0085, -0.018, 0.034), (0.0, -0.034, 0.030), (-0.0085, -0.024, 0.020)): d = np.maximum(np.abs(Y - y0) - 0.0021 * np.clip((X - x0) / (x1 - x0), 0.15, 1), np.maximum(x0 - X, X - x1)); m = 1 - sm(-0.0003, 0.0004, d); a.paint(BLUE, m); a.gloss(0.8, m, 0); a.bump(-0.0006 * m); a.lit(0.7, np.exp(-(d / 0.0007) ** 2) * 0.7)
    S.add('plate', pr, (360, 200), draw=dp, w=B.bone('pelvis') * 0.75 + B.bone('spine1') * 0.25, flip=None, out=np.array([0, 1.002, zf - 0.05]))
''')
ed(f,[("# ---- the boots: cream hide, laced up the front, burgundy toes, heels and trim","# ---- the boots: brown hide, laced up the front, darker toes, heels and trim"),
 ("a.paint(BURG, toe)","a.paint('#4e2e17', toe)"),("a.paint(BURG, m); a.lit(0.6, np.exp(-((m - 0.5)","a.paint('#4e2e17', m); a.lit(0.6, np.exp(-((m - 0.5)"),("a.stitch(d + (~zone) * 9, a.T, BURG)","a.stitch(d + (~zone) * 9, a.T, THREAD)"),
 ("(0.5 + s * h, v0 + dv2)], BURG, 0.0026","(0.5 + s * h, v0 + dv2)], '#ddd2bd', 0.0026"),("a.piping([(0, 0.022), (1, 0.022)], BURG,","a.piping([(0, 0.022), (1, 0.022)], BARK,"),("a.paint('#2a1c18', sole)","a.paint('#241912', sole)"),
 # the scarf: silk, plain
 ("def dsc(a): a.cloth(CREAM, 45, thread=0.0022, shine=0.05);","def dsc(a): a.cloth(WHITE, 45, thread=0.0010, shine=0.20);"),
 (" r = np.abs(np.sin(a.U * np.pi * round(a.wide / 0.0062))); a.bump(0.0008 * r); a.lit(0.86 + 0.15 * r); r = np.abs(np.sin(a.T / 0.0045 * np.pi)); a.lit(0.96 + 0.05 * r)","")])
cut(f,"            a.cloth(CREAM, 46,","        S.add('end%d' % i","            a.cloth(WHITE, 46, thread=0.0010, shine=0.20); sh = a.col.shape[:2]; n = noise(sh, (sh[0] / 5, sh[1] / 9), 47); a.bump(0.0010 * n); a.lit(0.98 + 0.04 * n); e = np.minimum(np.minimum(a.U, 1 - a.U) * a.wide, (1 - a.V) * a.long); a.lit(0.86, np.exp(-((e - 0.0075) / 0.0012) ** 2) * 0.9); a.bump(0.0005 * (e < 0.007))      # (silk, with a plain hem)\n")
ed(f,[("# the sleeve: the sheepskin cuff, then leather","# the sleeve: the knitted cuff, then leather"),("0.0400, 0.0450, 0.0510, 0.0550, 0.0555, 0.0525, 0.0475, 0.0410]","0.0395, 0.0425, 0.0450, 0.0462, 0.0465, 0.0455, 0.0435, 0.0390]"),("* 0.0036 * sm(0.034, 0.042, rr)","* 0.0006 * sm(0.034, 0.042, rr)")])
t=open(f).read(); t=re.sub(r'\bBURG\b','BLUE',t); t=re.sub(r'\bCREAM\b','WHITE',t); t=re.sub(r'\bBRASS\b','STEEL',t); t=t.replace('brass teeth','steel teeth').replace('a cream band round','a white band round'); open(f,'w').write(t); print([l[:120] for l in t.split('\n') if re.search('cracker|WOOL|Christ|burgundy|cream|sheep',l)])
