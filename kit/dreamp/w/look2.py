import sys; sys.path.insert(0, sys.argv[1]); import mh, bl, numpy as np, os, math
DW=os.environ['DW']; X=mh.MHX; exec(open(DW+'/tp.py').read())
b=mh.Base(); rig=mh.Rig(); P=[]
for q,g in (('male_elegantsuit01',1),('male_casualsuit04',1),('male_casualsuit03',1),('male_worksuit01',1),('male_casualsuit01',0),('female_casualsuit01',0)):
    p=dict(gender=g,age=.55,muscle=.5,weight=.5,height=.5,race=dict(caucasian=1,african=0,asian=0)); V=mh.mix(b,p); W=rig.weights(len(V)); M=rig.pose(V,tpose(rig,V)); Vt=mh.apply(V,W,M)
    sc=bl.fresh(); bl.lights(sc); F,FT=b.faces('body'); bl.mesh('body',Vt,F,FT,b.VT,bl.material('skin',color=(.6,.4,.3)))
    pr=mh.Proxy(f'clothes/{q}/{q}.mhclo'); d=f'{X}/clothes/{q}/{q}'; n=d+'_normal.png'
    print(q,len(pr.F)); bl.mesh(q,mh.apply(pr.fit(V),pr.weights(W),M),pr.F,pr.FT,pr.VT,bl.material(q,d+'_diffuse.png',nrm=n if os.path.exists(n) else None))
    bl.shot(sc,f'{DW}/c_{q}.png',[0,2,0],[.3,.1,1],14,(560,560),12); P.append(f'{DW}/c_{q}.png')
bl.sheet(P,DW+'/look2.jpg',3)
