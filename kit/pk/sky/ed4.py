p='tools/light/sky.py'; t=open(p).read()
def ed(a,b):
    global t; assert t.count(a)==1,(a[:70],t.count(a)); t=t.replace(a,b)
ed("0.55 * np.clip((s - 7000) / 26000, 0, 1) ** 0.7","0.75 * np.clip((s - 6000) / 22000, 0, 1) ** 0.7"); ed("f = np.exp(-far / 22000)","f = np.exp(-far / 17000)")
ed("haze = np.array([0.74, 0.88, 1.0]) * 1.46 +","haze = np.array([0.79, 0.90, 1.0]) * 1.95 +"); ed("glow = 0.9 * np.exp(-ang / 13) + 2.6 *","glow = 0.65 * np.exp(-ang / 13) + 1.9 *"); ed("'0.33'","'0.36'")
open(p,'w').write(t)
