from rd import *; from see import *
s0=shape('w/teddy.was.bin')[2]; s1=shape('w/teddy.new.bin')[2]; p0=np.asarray(Image.open('w/was.png').convert('RGB'))/255.; p1=np.asarray(Image.open('w/now.png').convert('RGB'))/255.
H=shape('w/teddy.was.bin')[0]; nm=[b[0] for b in H['bones']]; tail=(s0['ww']*np.isin(s0['wi'],[i for i,q in enumerate(nm) if q.startswith('tail')])).sum(1)>.3; trunk=(s0['ww']*np.isin(s0['wi'],[i for i,q in enumerate(nm) if q in('hips','sp1','sp2','chest','ribs')])).sum(1)>.5
ld=lambda b,p:(lambda q:(q[:,:3].astype(float),q[:,3:].astype(float)))(np.fromfile(f'nd/{b}_{p}.f32',np.float32).reshape(-1,6))
V=dict(sit=([.8,.35,1],[0,.22,.0]),lie=([1,.25,.35],[0,.12,.05]),curl=([.3,1,.6],[0,.05,.0]),held=([.8,.2,1],[0,.28,.05]),run=([1,.2,.4],[0,.27,.03]),roll=([.9,.5,.4],[0,.08,.0]))
A=[];Bz=[]
for p,(e,a) in V.items():
    for b,s,pc,L in(('was',s0,p0,A),('new',s1,p1,Bz)):
        q,n=ld(b,p); L.append(see(s,pc,e,a,size=.62,W=420,H=400,pos=q,nor=n)); m=trunk&~tail; print(p,b,'trunk lowest %.1f mm, points under the floor by 2 mm %d'%(q[m][:,1].min()*1000,(q[m][:,1]<-.002).sum()))
a,b=row(A),row(Bz); o=Image.new('RGB',(a.width,a.height*2)); o.paste(a,(0,0)); o.paste(b,(0,a.height)); o.save('e.png')
