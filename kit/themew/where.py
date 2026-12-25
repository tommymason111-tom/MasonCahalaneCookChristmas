import json,sys,numpy as np
W=sys.argv[1]; id=sys.argv[2]; P=np.load(f'{W}/{id}.npz')
for k in P:
    x=P[k]; d=np.abs(np.diff(x,n=2,axis=1)).max(0); n=len(d)//2000*2000; e=d[:n].reshape(-1,2000).max(1); i=int(e.argmax()); print(k,'biggest step %.3f at %.3fs of %.2f; typical loudest %.3f'%(e.max(),(i*2000+int(d[i*2000:(i+1)*2000].argmax()))/44100,x.shape[1]/44100,np.percentile(e,95)))
