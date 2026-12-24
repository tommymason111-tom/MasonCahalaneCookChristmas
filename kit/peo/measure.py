import sys, json, os, numpy as np
d=sys.argv[1]; ids=sys.argv[2:]
def ext(P,F,o,ax,u,v,r=0.35):
    """cross-section at o across ax: widths along u and v (from triangles cut)"""
    s=(P-o)@ax; t=s[F]; cut=(t.min(1)<0)&(t.max(1)>0); E=[]
    for a,b in ((0,1),(1,2),(2,0)):
        i=F[cut][:,a]; j=F[cut][:,b]; sa,sb=s[i],s[j]; m=(sa<0)!=(sb<0); k=(sa[m]/(sa[m]-sb[m]))[:,None]; E.append(P[i[m]]+(P[j[m]]-P[i[m]])*k)
    E=np.concatenate(E); q=E-o; x,y=q@u,q@v; m=np.hypot(x,y)<r
    return x[m],y[m]
rows=[]
print('id      h    head_h head_w  neck  shW  chestW chestD waistW waistD hipW  thighW calfW upArm foreArm wrist legLen/h armLen/h')
for id in ids or sorted(f[:-5] for f in os.listdir(d) if f.endswith('.json')):
    I=json.load(open(f'{d}/{id}.json')); P=np.fromfile(f'{d}/{id}.pos','f4').reshape(-1,3).astype(float); F=np.fromfile(f'{d}/{id}.idx','u4').reshape(-1,3); D={k:np.array(v) for k,v in I['defs'].items()}
    X,Y,Z=np.eye(3); w=lambda q:(np.percentile(q,99.5)-np.percentile(q,.5)) if len(q) else 0
    ua,la,ul,ll=D['uArmL'],D['lArmL'],D['uLegL'],D['lLegL']; sh=ua[0]; 
    def limb(a,b,k,r):
        o=a+(b-a)*k; ax=(b-a)/np.linalg.norm(b-a); u=np.cross(ax,Z); u/=np.linalg.norm(u); v=np.cross(ax,u); x,y=ext(P,F,o,ax,u,v,r); return (w(x)+w(y))/2
    def slab(y,rx=0.30): x,z=ext(P,F,np.array([0,y,0]),Y,X,Z,1.0); m=np.abs(x)<rx; return w(x[m]),w(z[m])
    neck=D['chest'][1][1] if 'chest' in D else 0; hd=D['head']; top=P[:,1].max(); 
    # head: width at eye height; chin approximated by the narrowest slab depth
    ys=np.linspace(sh[1]+.02,top-.02,60); W=[slab(y,.2)[0] for y in ys]; i=int(np.argmin([q if y<sh[1]+.2 else 9 for q,y in zip(W,ys)])); 
    armpit=sh[1]-.16*I['h']/1.7; cw,cd=slab(armpit,.3); ww,wd=slab((armpit+ul[0][1])/2,.3); hw,_=slab(ul[0][1],.35)
    print(f"{id:8s}{I['h']:.2f}  neckY{ys[i]:.2f} headW{max(W[i:]):.3f} neck{W[i]:.3f} sh{2*sh[0]:.3f} chest{cw:.3f}/{cd:.3f} waist{ww:.3f}/{wd:.3f} hip{hw:.3f} thigh{limb(ul[0],ul[1],.5,.13):.3f} knee{limb(ll[0],ll[1],.02,.12):.3f} calf{limb(ll[0],ll[1],.33,.12):.3f} uArm{limb(ua[0],ua[1],.55,.12):.3f} fArm{limb(la[0],la[1],.2,.1):.3f} wrist{limb(la[0],la[1],.52,.08):.3f} leg/h{ul[0][1]/I['h']:.3f} arm/h{(la[1][0]-ua[0][0])/I['h']:.3f} headTop-neck/h{(top-ys[i])/I['h']:.3f}")
