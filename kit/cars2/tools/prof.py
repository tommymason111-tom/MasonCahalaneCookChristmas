import sys; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,S+'/t/title/tools/things')
import importlib, numpy as np; m=importlib.import_module('auto_'+sys.argv[1]); K=m.car()[0]
for s in map(float,sys.argv[2].split(',')):
    z=np.arange(*map(float,sys.argv[3].split(',')),.01); P,N=K.wall(np.c_[0*z+s,z]); print('s',s,'seam',K.seam(np.array([s]))[0].round(3)); print(' '.join('%.2f:%.2f'%q for q in zip(z,N[:,2])))
    print('  y',P[:,1].round(3)); print('  x',P[:,0].round(3))
