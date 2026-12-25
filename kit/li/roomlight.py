# how much light falls on the walls, floor and ceiling of each room, from the light file itself: python roomlight.py <game folder> <place>
import sys,json,struct,io,numpy as np; from PIL import Image
R,P=sys.argv[1:3]; d=open(f'{R}/assets/light/{P}.lit','rb').read(); n=struct.unpack('<I',d[:4])[0]; j=json.loads(d[4:4+n]); b=d[4+n:]; p=j['pic']; im=np.asarray(Image.open(io.BytesIO(b[p['at']:p['at']+p['len']])).convert('RGB'))/255.; E=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4)*p['k']; L=E@[.3,.55,.15]
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; m=json.load(open(f'{S}/t/fir/tools/light/work/{P}.json' if P=='tewkes' else f'{S}/t/tewkes/tools/light/work/{P}.json')); X=lambda x: x*1.3+.51; Z=lambda z: z*1.3-1.1
if P=='sandybay': HX0,HX1,HZ0,HZ1,XW,ZM,ZE,XC0,XC1,XK,P1,ZBA,XBA=X(-7.625),X(7.625)-1.3,Z(-3.05),Z(3.05),X(-3.71),Z(0),Z(-1.355),X(-1.015),X(-.37),X(.4),X(3.2)-.6,Z(0)+1.25,X(-.95); m=dict(scale=1,rects=[('lounge',P1,HZ0,HX1,HZ1),('kitchen',XC0,HZ0,P1,HZ1),('hall',XW,ZE,XC0,ZBA),('corridor',XBA,ZBA,XK,HZ1),('bathroom',XW,ZBA,XBA,HZ1),('redBedroom',HX0,HZ0,XW,ZM),('ensuite',XW,HZ0,XC0,ZE),('ens_shower',X(-2.36),ZE,XC0,ZM),('yellowBedroom',HX0,ZM,XW,HZ1)])
FL=.65 if P=='sandybay' else 0
print(j['box'], p['k'], 'rects', len(m['rects']))
for r in m['rects']:
    q=[float(v)*m['scale'] for v in r[-4:]]; o={'wall':[], 'floor':[], 'ceil':[]}; col=[]
    for c in j['charts']:
        ax,sg,at=c[:3]; u0,v0,u1,v1,x,y,w,h=c[7:15]; a,bb=[z for z in range(3) if z!=ax]; s=L[y:y+h,x:x+w]; pos={ax:np.full((h,w),at+sg*.03), a:np.broadcast_to(u0+(np.arange(w)+.5)/w*(u1-u0),(h,w)), bb:np.broadcast_to((v0+(np.arange(h)+.5)/h*(v1-v0))[:,None],(h,w))}
        k=(pos[0]>q[0])&(pos[0]<q[2])&(pos[2]>q[1])&(pos[2]<q[3]); 
        if not k.any(): continue
        t='wall' if ax!=1 else ('floor' if at<.35+FL else 'ceil' if sg<0 and at>1.9+FL else None)
        if t: o[t].append(s[k]); col.append(E[y:y+h,x:x+w][k])
    c=np.concatenate(col).mean(0) if col else np.zeros(3)
    print(f"{str(r[0]) if isinstance(r[0],str) else '':14}", [round(v,2) for v in q], {k:([round(float(z),2) for z in np.percentile(np.concatenate(v),[5,50,95])] if v else None) for k,v in o.items()}, 'colour', (c/max(c.max(),1e-6)).round(2).tolist())
