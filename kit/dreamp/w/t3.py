import sys; sys.path.insert(0, sys.argv[1]); import mh, bl, numpy as np, os, person; from geo import *
DW=os.environ['DW']; b=mh.Base(); rig=mh.Rig()
sp=dict(body=dict(gender=1,age=.72,muscle=.55,weight=.62,height=.52,race=dict(caucasian=1,african=0,asian=0)),tie=1)
p=person.Person(b,rig,sp); p.clothes(); h,g=p.body(); v=p.vest(); bt=p.belt(); ey=p.eyes(); print('waist',p.waist,'k',p.k,'eyes',p.eye)
sh=p.torso; sh=tidy(sh,~p.hidden(sh)); fr=tidy(p.front,~p.hidden(p.front))
L=[h,g,v,bt,sh,p.sleeves,p.collar,fr,p.legs,p.boots]+ey; print({q.name:len(q.F) for q in L}, sum(len(q.F) for q in L))
sc=bl.fresh(); bl.lights(sc); col=dict(head=(.75,.5,.4),hands=(.75,.5,.4),vest=(.05,.05,.06),belt=(.02,.02,.02),shirt=(.8,.8,.85),sleeves=(.8,.8,.85),collar=(.8,.8,.85),front=(.8,.8,.85),trousers=(.07,.07,.09),boots=(.03,.03,.03))
for q in L: bl.mesh(q.name,q.P,q.F,mat=bl.material(q.name,color=col.get(q.name,(.9,.9,.9))))
P=[]
for i,(at,fr,H) in enumerate((([0,.7,0],[0,.05,1],18.6),([0,.7,0],[-.2,.05,-1],18.6),([0,4.6,0],[.6,.25,1],7),([0,4.6,0],[1,.5,.1],7),([0,4.6,0],[-.3,.2,-1],7),([0,8.2,0],[.4,0,1],3.6))): bl.shot(sc,f'{DW}/v{i}.png',at,fr,H,(640,640),10); P.append(f'{DW}/v{i}.png')
bl.sheet(P,DW+'/t3.jpg',3)
