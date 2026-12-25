import sys,os; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,S+'/t/title/tools/things'); import importlib, numpy as np
m=importlib.import_module('auto_'+sys.argv[1]); K=m.car()[0]; print('S1..SM',[round(x,3) for x in (K.S1,K.S2,K.S3,K.S4,K.SM)])
g=np.r_[np.arange(0,K.SM,.2),K.SM]; z,P=K.seam(g); print('\n'.join('s %.2f  x %.3f y %.3f z %.3f'%(a,*p) for a,p in zip(g,P)))
for q in ((.45,.7),(.6,.7),(.8,.7),(.9,.7),(.9,.4),(.86,.45)): print('f',q,K.at('f',*q).round(3), K.wall([K.at('f',*q)])[0].round(3))
for q in ((-2.0,.8),(-1.9,.84),(-1.0,.6),(0,.6),(1.4,.9),(2.2,.9)): print('s',q,K.at('s',*q).round(3), K.wall([K.at('s',*q)])[0].round(3))
for q in ((.3,.9),(.66,.9),(.8,.9),(.66,.4)): print('b',q,K.at('b',*q).round(3), K.wall([K.at('b',*q)])[0].round(3))
