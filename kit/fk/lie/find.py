import io,contextlib,re,json,math,numpy as np
with contextlib.redirect_stdout(io.StringIO()): exec(open('plots.py').read())
D={h['id']:h for h in json.load(open('homes.json'))}
R={'op-tree':.55,'op-shrub':.55,'op-palm':.5,'op-grass':.4,'op-baytree':.4,'op-planter':.45,'op-rose':.35,'posy':.3,'pk-':.6,'op-bistro':.5,'op-bench':.8,'op-bin':.35,'op-bollard':.15,'statue':.4}
def round_(x,z,r=14):
    O=[];C=[];Hs=[]
    for i in range(math.floor((x-r)/64+.5),math.floor((x+r)/64+.5)+1):
        for j in range(math.floor((z-r)/64+.5),math.floor((z+r)/64+.5)+1):
            H=head(i,j)
            if not H: continue
            for t,dx,dz,ry,k,tint in H['t']:
                n=H['ids'][t]; X,Z=i*64+dx,j*64+dz
                if math.hypot(X-x,Z-z)>r+3: continue
                if n=='car' or n.startswith('pc-car'): C.append((X,Z,ry))
                else: O.append((X,Z,next((v for q,v in R.items() if n.startswith(q)),.5)*max(.7,k),n))
            for dx,dz,pr in H['posts']: O.append((i*64+dx,j*64+dz,pr,'post'))
            for dx,dz,ry,w,d,h in H['walls']+H['sol']: Hs.append((i*64+dx,j*64+dz,ry,-w/2,w/2,-d/2,d/2,'wall'))
            for h in H['homes']:
                X,Z=i*64+h[0],j*64+h[1]
                if math.hypot(X-x,Z-z)>r+12: continue
                for b in D[h[3]].get('solids',[]): Hs.append((X,Z,h[2],b['x0'],b['x1'],b['z0'],b['z1'],'home'))
                P=D[h[3]].get('path')
                if P: Hs.append((X,Z,h[2],P['x']-.7,P['x']+.7,P['z']-1,P['z']+3,'path'))
    for p,X,Z,w,d,ry,y1,*_ in SOL: Hs.append((X,Z,ry,-w/2,w/2,-d/2,d/2,'deck'))
    return O,C,Hs
def boxd(x,z,B):
    X,Z,ry,x0,x1,z0,z1,_=B; c,s=math.cos(ry),math.sin(ry); dx,dz=x-X,z-Z; lx,lz=dx*c-dz*s,dx*s+dz*c
    return math.hypot(max(x0-lx,0,lx-x1),max(z0-lz,0,lz-z1))
class Plot:
    def __init__(s,x,z): s.O,s.C,s.H=round_(x,z); s.w=lie.near(x-13,x+13,z-13,z+13); s.m={}
    def mat(s,x,z):
        k=(round(x*5),round(z*5))
        if k not in s.m: s.m[k]=s.w(k[0]/5,k[1]/5)[0]
        return s.m[k]
    # how clear a round thing of radius r would be there, and of what: under 0 it's in something
    def gap(s,x,z,r):
        best=(9,'')
        for X,Z,q,n in s.O: best=min(best,(math.hypot(X-x,Z-z)-q-r,n))
        for B in s.H: best=min(best,(boxd(x,z,B)-r,B[-1]))
        for X,Z,ry in s.C:      # the car, and the strip it backs out along either way
            for a in (ry,):
                c,q=math.cos(a),math.sin(a); dx,dz=x-X,z-Z; lx,lz=dx*c-dz*q,dx*q+dz*c; best=min(best,(math.hypot(max(0,abs(lx)-1.0),max(0,abs(lz)-9))-r-.35,'drive'))
        for k in range(12):
            t=k*math.tau/12
            for e in (r,r+.25):
                m=s.mat(x+math.cos(t)*e,z+math.sin(t)*e)
                if m in ('tarmac','kerb','paint',None) : best=min(best,(-.5 if e==r else -.01,'road:'+str(m)))
                elif m not in ('lawn','rough','paving','slabs','gravel'): best=min(best,(-.3,'on '+str(m)))
        return best
