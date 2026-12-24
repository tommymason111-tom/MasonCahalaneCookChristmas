import sys; sys.path.insert(0, sys.argv[1]); import numpy as np, pickle, peek
id=sys.argv[2]; out=sys.argv[3]; m=np.load(f'{out}/{id}.mesh.npz'); k=pickle.load(open(f'{out}/{id}.marks.pkl','rb')); names=[str(n) for n in m['names']]
C=np.array([[.8,.5,.4],[.8,.5,.4],[.1,.1,.1],[.4,.2,.0],[.1,.3,.9],[.1,.8,.8],[.9,.1,.1],[.2,.2,.4],[.1,.1,.1],[1,1,1],[1,1,1],[.9,.8,.1],[.5,.1,.6],[.3,.6,.1]]+[[.5,.5,.5]]*20); C=C[:len(names)]
n=len(names); col=np.zeros((n*4,n*4,3)); col[:]=np.repeat(C,4,0); U=np.zeros((len(m['F']),3,2)); U[:,:,0]=((m['part']+.5)/n)[:,None]; U[:,:,1]=.5; nr=np.zeros((n*4,n*4,3)); nr[:,:,2]=1
y=k['ey']; V=[([0,y-2.2,.6],[0,.25,1],4.0,(900,900)),([0,y-2.2,.4],[.8,.5,1],4.0,(900,900)),([0,y-2.2,.1],[.3,.6,-1],4.0,(900,900))]
print(list(zip(names,C.tolist()))[:12]); peek.sheet([peek.draw(m['P'],m['F'],U,col,nr,N=m['N'],at=a,frm=f,h=h,size=s,ss=1,cull=False) for a,f,h,s in V], f'{out}/{id}_ids.jpg', 3)
