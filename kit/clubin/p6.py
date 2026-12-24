def R(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSED', a[:120]); return
    s=s.replace(a,b,n) if n else s.replace(a,b)
f='clubin_parts.py'; s=open(f).read()
R("    for s in (-1, 1): h.tube(smooth([(s * .205, 0, -.265)","    h.wear('wood', DARK, .36, m=1.5)\n    for s in (-1, 1): h.tube(smooth([(s * .205, 0, -.265)")
R("    a = np.r_[-1, -.985,","    h.wear('wood', DARK, .42, m=.5); a = np.r_[-1, -.985,")
R("polished = (112, 74, 52); h.wear('plaster', BLUE, .26, m=.8)","polished = (112, 74, 52); h.wear('plaster', (56, 176, 268), .26, m=.8)")
R("h.wear('plaster', (226, 188, 122), .84, METAL); n = 8 if h.far else 14; rw","h.wear('leather', (222, 180, 114), .8, METAL, m=.45); n = 8 if h.far else 14; rw")
open(f,'w').write(s)
f='clubin_pack.py'; s=open(f).read()
R("(np.maximum(b, .02) / ref) ** (k - 1), 1); print('lifted'","np.maximum((np.maximum(b, .02) / ref) ** (k - 1), .76 * ref / np.maximum(b, .02)), 1); print('lifted'")
R("return L * np.where(m & (b < ref), (np.maximum(b, .02) / ref) ** (k - 1), 1)[:, None]","b = np.maximum(b, 1e-3); q = L / b[:, None]; q[b < .1 * ref] = np.median(q[m], 0); return np.where(m[:, None] & (b < ref)[:, None], q * np.maximum(ref * (b / ref) ** k, .76 * ref)[:, None], L)")
open(f,'w').write(s)
f='clubin.py'; s=open(f).read(); R("sun=.5, bounce=.5","sun=.38, bounce=.5"); open(f,'w').write(s)
