import sys,time; sys.path.insert(0,sys.argv[1]); import coats,pickle,numpy as np; from ring import draw
gs=pickle.load(open('hall.pkl','rb')); t=time.time()
for g,x,z,k in zip(gs,coats.HOOKS,(-0.036,-0.012,0.030,-0.028),(1,2,3,4)):
    coats.arms(g,coats.RAIL-.02,.036,.17,k,x,z); print(np.isnan(g.x).sum(),g.x.min(0).round(3),g.x.max(0).round(3),round(time.time()-t,1),flush=True); 
    draw(g,'ring_h%d.png'%k); coats.tidy(g); print('tidy',round(time.time()-t,1),flush=True)
