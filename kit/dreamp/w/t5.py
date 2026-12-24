import sys,time; sys.path.insert(0, sys.argv[1]); import mh, numpy as np, os, person, peek; from geo import *
from person import *
DW=os.environ['DW']; b=mh.Base(); rig=mh.Rig(); t0=time.time()
sp=dict(body=dict(gender=1,age=.72,muscle=.55,weight=.62,height=.52,race=dict(caucasian=1,african=0,asian=0)),tie=1)
p=person.Person(b,rig,sp); p.clothes(); h,g=p.body(); v=p.vest(); bt=p.belt(); ey=p.eyes(); p.skull(); print(time.time()-t0); k=p.k
sh=p.torso; sh=tidy(sh,~p.hidden(sh)); fr=tidy(p.front,~p.hidden(p.front)); sh,p.legs=p.cinch(sh,p.legs)
line=[(0,.66),(25,.72),(42,.62),(55,.30),(66,-.25),(78,-.30),(84,.12),(100,.10),(112,-.45),(135,-.95),(180,-1.02)]
hr=p.hair(line,lambda a,e,f:0.10+0.10*np.clip((e-20)/50,0,1)); print('ring',p.ring(.6))
base=[h,g,v,bt,sh,p.sleeves,p.collar,fr,p.legs,p.boots]+ey
col=dict(head=(.6,.35,.25),hands=(.6,.35,.25),vest=(.05,.05,.06),belt=(.02,.02,.02),shirt=(.8,.8,.85),sleeves=(.7,.8,.85),collar=(.8,.7,.85),front=(.8,.6,.6),trousers=(.07,.07,.09),boots=(.03,.03,.03),hair=(.12,.08,.05),felt=(.03,.03,.05),helmet=(.03,.03,.05),bowler=(.03,.03,.05),cap=(.03,.03,.05),peak=(.02,.02,.02),cord=(.05,.05,.05),boss=(.05,.05,.05),badge=(.6,.6,.6),btn=(.6,.6,.6))
def show(L,V): A=join('all',L); A.N=np.concatenate([normals(q.P,q.F) for q in L]); C=np.concatenate([np.tile(col.get(q.name,(.9,.9,.9)),(len(q.F),1)) for q in L]); return [peek.draw(A.P,A.F,C=C,N=A.N,at=a,frm=f,h=H,cull=True,ss=1) for a,f,H in V]
o=p.ring(.75); V2=[([0,8.6,.2],[.5,.15,1],4),([0,8.6,.2],[1,.1,.05],4)]
print({q.name:len(q.F) for q in base+[hr]+helmet(k,o)+bowler(k,o)+flatcap(k,o)})
I=show([v],[([0,4.6,0],[-.6,.2,-1],7),([0,4.6,0],[1,.2,-.2],7)])+show([v,sh,p.sleeves],[([0,4.6,0],[-.6,.2,-1],7),([0,4.6,0],[1,.2,-.2],7)])+show(base+[hr],[([0,4.6,0],[.6,.25,1],7),([0,4.6,0],[-.6,.35,1],7),([0,4.6,0],[-.6,.2,-1],7),([0,4.6,0],[1,.2,-.2],7)]+V2)+show(base+seat(helmet(k,o),p,.72,4),V2)+show(base+seat(bowler(k,o),p,.72,4),V2)+show(base+seat(flatcap(k,o),p,.72,4),V2)
peek.sheet(I,DW+'/t5.jpg',4); print(time.time()-t0)
