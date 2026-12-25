p='tools/light/sky.py'; t=open(p).read()
def ed(a,b):
    global t; assert t.count(a)==1,(a[:70],t.count(a)); t=t.replace(a,b)
ed("/ 1500 ** 2)      # (thicker here, thinner there; none in front of the sun)","/ 1500 ** 2) - 0.55 * np.clip((s - 7000) / 26000, 0, 1) ** 0.7      # (thicker here, thinner there; none in front of the sun; and fewer a long way off, or they'd stand in rows along the bottom)")
ed("0.24 * lumps(5200, 5, 5)","0.17 * lumps(5200, 5, 5)"); ed("0.24 * n3 *","0.21 * n3 *")
ed("SUNL * 0.40 +","SUNL * 0.62 +"); ed("f = np.exp(-far / 30000)","f = np.exp(-far / 22000)")
ed("haze = np.array([0.80, 0.90, 1.0]) * 1.40 +","haze = np.array([0.74, 0.88, 1.0]) * 1.46 +")
open(p,'w').write(t)
