# THE WOOD BEHIND THE COATS: everybody and everything in it (js/xmas/extras/wood_look.js draws it), modelled here in code: nothing's from anywhere else.
#   cc -O3 -shared -fPIC -o ras.so ras.c -lm        the little picture-maker (python lion.py: a sheet of pictures of him)
#   python pack.py [names]                          (numpy scipy scikit-image pillow bpy mapbox_earcut) into raw/, then node pack.mjs: see there
# everything made, thinned to small numbers, and handed to pack.mjs to squeeze: one file, assets/wood/wood.bin
import sys, json, time; from kit import *; import lion, faun, queen, beaver, deer, props
def q8(x): return (np.clip(np.round(np.asarray(x)*127),-127,127)+128).astype(np.uint8)
def put(name,M,B=None):
    P,N,C,A,MT,FL,W,F=(M[k] for k in ('P','N','C','A','M','FL','W','F')); lo=P.min(0); sc=float((P-lo).max()); n=len(P); v=np.zeros((n,28 if B else 20),np.uint8)
    v[:,0:6]=np.round((P-lo)/sc*65535).astype('<u2').view(np.uint8).reshape(n,6); v[:,6]=np.clip(A*255,0,255); v[:,7]=np.round(MT); v[:,8:11]=q8(N); tr=np.round(MT)==7; f=np.where(tr[:,None],FL*[1,1,.25],unit(FL)*1.0); v[:,12:15]=np.clip(np.sqrt(np.clip(C,0,1.99)/2)*255+.5,0,255); v[:,16:19]=q8(f)
    if B:
        i=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,i,1); w=np.where(w<.02,0,w); w/=w.sum(1,keepdims=True); k=np.round(w*255).astype(int); k[:,0]+=255-k.sum(1); v[:,20:24]=np.where(k>0,i,0); v[:,24:28]=k
    open(f'{HERE}/raw/{name}.v','wb').write(v.tobytes()); open(f'{HERE}/raw/{name}.i','wb').write(F.astype('<u4').tobytes()); return dict(n=name,v=n,t=len(F),s=v.shape[1],lo=[round(float(x),5) for x in lo],sc=round(sc,5),bones=[[b[0],b[1],*[round(float(x),4) for x in b[2]]] for b in B] if B else None)
if __name__=='__main__':
    os.makedirs(HERE+'/raw',exist_ok=True); try_=set(sys.argv[1:]); f=HERE+'/raw/list.json'; L=json.load(open(f)) if os.path.exists(f) else {}
    for n,fn,B in [('lion',lion.build,lion.B),('faun',faun.build,faun.B),('queen',queen.build,queen.B),('beaver1',lambda:beaver.build(False),beaver.B),('beaver2',lambda:beaver.build(True),beaver.B),('deer',deer.build,deer.B)]+[(k,v,None) for k,v in props.ALL.items()]:
        if try_ and n not in try_: continue
        M=fn(); L[n]=put(n,M,B); print(n,L[n]['v'],L[n]['t'])
    json.dump(L,open(f,'w'))
