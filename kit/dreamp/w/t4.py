import sys,time; sys.path.insert(0, sys.argv[1]); import mh, numpy as np, os, person, peek; from geo import *
DW=os.environ['DW']; b=mh.Base(); rig=mh.Rig(); t0=time.time()
sp=dict(body=dict(gender=1,age=.72,muscle=.55,weight=.62,height=.52,race=dict(caucasian=1,african=0,asian=0)),tie=1)
p=person.Person(b,rig,sp); p.clothes(); h,g=p.body(); v=p.vest(); bt=p.belt(); ey=p.eyes(); print('waist',p.waist,'k',p.k, time.time()-t0)
sh=p.torso; sh=tidy(sh,~p.hidden(sh)); fr=tidy(p.front,~p.hidden(p.front)); print(time.time()-t0)
L=[h,g,v,bt,sh,p.sleeves,p.collar,fr,p.legs,p.boots]+ey; print({q.name:len(q.F) for q in L}, sum(len(q.F) for q in L))
col=dict(head=(.6,.35,.25),hands=(.6,.35,.25),vest=(.05,.05,.06),belt=(.02,.02,.02),shirt=(.8,.8,.85),sleeves=(.7,.8,.85),collar=(.8,.7,.85),front=(.8,.6,.6),trousers=(.07,.07,.09),boots=(.03,.03,.03))
A=join('all',L); A.N=np.concatenate([normals(q.P,q.F) for q in L]); C=np.concatenate([np.tile(col.get(q.name,(.9,.9,.9)),(len(q.F),1)) for q in L])
V=[([0,.7,0],[0,.05,1],19),([0,.7,0],[-.2,.05,-1],19),([0,4.6,0],[.6,.25,1],7),([0,4.6,0],[1,.5,.1],7),([0,4.6,0],[-.3,.2,-1],7),([0,8.2,0],[.4,0,1],3.6)]
peek.sheet([peek.draw(A.P,A.F,C=C,N=A.N,at=a,frm=f,h=H,cull=False) for a,f,H in V],DW+'/t4.jpg',3); print(time.time()-t0)
