import numpy as np,re
w=np.load('g.npy'); pt=lambda L:[[round(float(v),4) for v in np.nanmedian(w[y-3:y+4,x-3:x+4].reshape(-1,3),axis=0)] for x,y in L]
f='../t/teddy/tools/teddy/brown.py'; s=open(f).read()
a=s.index("EYES = {"); b=s.index("eye = ink.copy()\n")
at=re.findall(r"at=(\[\[.*?\]\])",s[a:b]); fm=lambda L:repr(L)
N=[(1,"down the crease",at[0],(.0026,.0044,.0056,.0058,.0056,.0050,.004),(.94,.88,.76,.58,.36,.17,0)),
(1,"the side of his nose",fm(pt([(975,374),(1012,434),(1040,484),(1085,545),(1150,605)])),(.0030,.0036,.0038,.0036,.003),(.70,.62,.44,.22,0)),
(1,"under the lid",fm(pt([(1000,350),(1045,352),(1090,364),(1135,378)])),(.0024,.0026,.0028,.0026),(.80,.62,.34,0)),
(1,"on to his cheek",fm(pt([(1045,395),(1090,465),(1140,540),(1185,605)])),(.0040,.0052,.0050,.004),(.50,.46,.26,0)),
(-1,"down the crease",at[1],(.0026,.0046,.0062,.0062,.0056,.005),(.92,.84,.68,.44,.20,0)),
(-1,"the side of his nose",fm(pt([(464,366),(446,425),(412,482),(372,532)])),(.0030,.0036,.0036,.003),(.60,.50,.28,0)),
(-1,"under the lid",fm(pt([(440,336),(400,342),(355,350),(315,354)])),(.0024,.0028,.0026,.0024),(.80,.58,.27,0)),
(-1,"on to his cheek",fm(pt([(385,395),(348,465),(312,535)])),(.0040,.0048,.004),(.46,.36,0))]
new="TEARS = [      # (which side: his left is 1), the points, how wide, how strong\n"+",\n".join(f"    ({q}, {p}, {W}, {K})      # {n}".replace(")      #",")      #") for q,n,p,W,K in N)
new="TEARS = [      # which side (his left is 1), the points, how wide, how strong: down the crease, the side of his nose, under the lid, on to his cheek\n"+",\n".join(f"    ({q}, {p}, {W}, {K})" for q,n,p,W,K in N)+"]\n"
new+="""for no, (side, at_, wide, how) in enumerate(TEARS):
    Q = np.float32(at_); m = (hit > 0) & (pos[..., 1] > .3) & (pos[..., 0] * side > -.004); p = pos[m]; best = np.full(len(p), 1e9, np.float32); al = np.zeros(len(p), np.float32); wd = al.copy(); st = al.copy(); at = 0.
    for i in range(len(Q) - 1):
        a, b = Q[i], Q[i + 1]; ab = b - a; L = np.linalg.norm(ab); t = np.clip((p - a) @ ab / L ** 2, 0, 1); d = np.linalg.norm(p - a - t[:, None] * ab, axis=1); n = d < best; best[n] = d[n]; al[n] = at + t[n] * L; wd[n] = wide[i] + (wide[i + 1] - wide[i]) * t[n]; st[n] = how[i] + (how[i + 1] - how[i]) * t[n]; at += L
    # it follows the fur: thin wisps running along it, a ragged edge, and a bit more of it in the creases
    q = np.stack([al * .16, best * np.where(nor[m][:, 0] * side > .2, 1, -1), best * 0 + no * .37], 1); wisp = noise(q, 1100) * .5 + noise(q, 2600) * .5; lump = noise(p, 260); r = best / (wd * (1 + (lump - .5) * .8 + (wisp - .5) * .22)); g = st * np.exp(-r ** 1.6 * .9)
    v = np.clip(g * (1 + (wisp - .5) * .55) - hp[m] * 2.2 * st * np.exp(-r), 0, 1) * ss(.008, .05, g); ink[m] = 1 - (1 - ink[m]) * (1 - v)
ink = np.minimum(ink, .96)
"""
s=s[:a]+new+s[b+len("eye = ink.copy()\n"):]
s=s.replace("[.64, .435, .285]","[.665, .495, .36]").replace("[.225, .150, .110]","[.205, .150, .118]").replace("[.53, .345, .215]","[.50, .352, .245]").replace("[.625, .43, .315]","[.625, .435, .32]")
open(f,'w').write(s)
