import sys; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,S+'/t/title/tools/things')
import importlib, numpy as np; m=importlib.import_module('auto_'+sys.argv[1]); from collections import Counter
r=m.car(); K,W,TOP=r[:3]; import traceback
def show(K,pre):
    L=sorted(((len(I['F'])*(2 if I['two'] else 1)*len(I['copies']),I['m'],len(I['F']),I['V'].mean(0).round(2).tolist()) for I in K.isl),key=lambda q:-q[0]); print(pre,sum(q[0] for q in L)); [print('  ',*q) for q in L[:int(sys.argv[2])]]; C=Counter()
    for q in L: C[q[1]]+=q[0]
    print(C)
if hasattr(m,'skins'): m.skins(r)
else: K.sheet(W,'paint',d=(.10,.118,.080),edge=.095); K.sheet(TOP,'paint','top',d=.135,edge=.095)
show(K,'body'); show(m.wheel(),'wheel')
