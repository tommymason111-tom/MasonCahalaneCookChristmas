from look import *; import time
a = time.time(); g = t.top(L=0.80, chest=0.28, hem=0.30, vee=0.25, left=True, at=(0, 0.9, 0), stiff=0.6); t.buttoned(g, [0.27, 0.39, 0.51]); B = g.panels['B']; nk = g.edge('B', 'neck'); mid = nk[len(nk) // 2 - 1:len(nk) // 2 + 2]
for i in mid: g.pin[i] = (g.X[i][0], 0.96, -0.04)
g.box = ((-.4, .4), (-.2, 2), (-.1, .4)); t.hang([g], secs=4); print(time.time() - a); a1 = g.x
raw([g], 'a1.jpg'); raw([g], 'a1b.jpg', eye=(1.1, .7, 1.2))
