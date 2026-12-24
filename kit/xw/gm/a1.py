from look import *; import time
for i, kw in enumerate([dict(stiff=0.7), dict(stiff=0.7, ahead=.1, bicep=.35)]):
    g = t.top(L=0.80, chest=0.28, hem=0.30, vee=0.25, left=True, at=(0, 0.93, 0), **kw); t.buttoned(g, [0.27, 0.39, 0.51]); t.loop(g, (0, .94, -.04)); t.framed(g, [(.055, .84), (.15, .8), (.3, .66), (.5, .6), (.78, .56)])
    g.box = ((-.4, .4), (-.2, 2), (-.1, .4)); t.hang([g], secs=4); raw([g], f'a{i}.jpg', look=(0, .5, 0)); raw([g], f'a{i}b.jpg', eye=(1.1, .7, 1.2), look=(0, .5, 0))
