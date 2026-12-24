import sys; sys.path.insert(0, sys.argv[1]); import make, mh; from person import *
b,r=mh.Base(),mh.Rig()
for i,o in make.CAST.items(): p=Person(b,r,o); y=p.Vt[np.unique(p.F),1]; print(i, round(float(y.max()-y.min())/10,3))
