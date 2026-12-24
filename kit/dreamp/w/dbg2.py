import sys,os; sys.path.insert(0, sys.argv[1]); import make, mh, numpy as np, glob
from person import *
b,r=mh.Base(),mh.Rig(); V=b.V
for f in sorted(glob.glob(mh.MH+'/targets/ears/l-ear*.target')):
    n=os.path.basename(f)[:-7]; i,d=mh.target('ears/'+n); m=np.linalg.norm(d,axis=1); q=V[i[m>.004]]; print(n,len(i),(m>.004).sum(),q.min(0).round(2),q.max(0).round(2))
