import sys; sys.path.insert(0, sys.argv[1]); import mh, bl, numpy as np, os, math
DW=os.environ['DW']; X=mh.MHX
b=mh.Base(); rig=mh.Rig()
p=dict(gender=1,age=.72,muscle=.55,weight=.62,height=.52,race=dict(caucasian=1,african=0,asian=0))
V=mh.mix(b,p); W=rig.weights(len(V))
def tpose(V):
    turn={}
    for s,sg in (('L',1),('R',-1)):
        a,_=rig.ends(V,'upperarm01.'+s); e,_=rig.ends(V,'lowerarm01.'+s); w,_=rig.ends(V,'wrist.'+s); f,_=rig.ends(V,'finger3-1.'+s)
        C=mh.rot([0,0,sg],math.radians(9)); turn['clavicle.'+s]=C
        ax=np.array([sg,0,0.]); R1=mh.between(C@(e-a),ax); turn['upperarm01.'+s]=C.T@R1@C
        # the forearm: in the world, all the turns so far
        A=R1@C; R2=mh.between(A@(w-e),ax); turn['lowerarm01.'+s]=A.T@R2@A; A=R2@A; R3=mh.between(A@(f-w),ax); turn['wrist.'+s]=A.T@R3@A
    return turn
M=rig.pose(V,tpose(V)); Vt=mh.apply(V,W,M)
sc=bl.fresh(); bl.lights(sc)
sk=bl.material('skin',X+'/skins/textures/middleage_lightskinned_male_diffuse2.png',rough=.55,sss=.0)
F,FT=b.faces('body'); bl.mesh('body',Vt,F,FT,b.VT,sk)
ey=mh.Proxy('eyes/high-poly/high-poly.mhclo',mh.MH); bl.mesh('eyes',mh.apply(ey.fit(V),ey.weights(W),M),ey.F,ey.FT,ey.VT,bl.material('eye',X+'/eyes/materials/lightblue_eye.png',rough=.1,alpha=True))
for q,al in (('hair/short02/short02',1),('clothes/male_casualsuit01/male_casualsuit01',0),('clothes/shoes03/shoes03',0),('eyebrows/eyebrow004/eyebrow004',1),('eyelashes/eyelashes02/eyelashes02',1)):
    pr=mh.Proxy(q+'.mhclo'); d=X+'/'+os.path.dirname(q); t=[f for f in os.listdir(d) if f.endswith('.png') and 'normal' not in f and '_ao' not in f][0]; n=[f for f in os.listdir(d) if 'normal' in f]
    bl.mesh(q,mh.apply(pr.fit(V),pr.weights(W),M),pr.F,pr.FT,pr.VT,bl.material(q,d+'/'+t,alpha=bool(al),nrm=d+'/'+n[0] if n and not al else None))
hd=rig.joint(Vt,'head____head'); print(hd)
c=[0,1,0]
bl.shot(sc,DW+'/a.png',c,[0,0,1],19.5,(900,900)); bl.shot(sc,DW+'/b.png',[0,hd[1]+.3,hd[2]],[.25,.0,1],3.4,(700,900),40); 
bl.sheet([DW+'/a.png',DW+'/b.png'],DW+'/look1.jpg')
