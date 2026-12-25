exec(open('find.py').read())
def show(name,L,cx,cz,reach):
    p=Plot(cx,cz); f=lambda ox,oz:min(p.gap(x+ox,z+oz,q) for x,z,q in L); T=[]
    for ox in np.arange(-reach,reach+.01,.4):
        for oz in np.arange(-reach,reach+.01,.4):
            g=f(ox,oz)
            if g[0]>0: T.append((round(min(g[0],.4)-.03*math.hypot(ox,oz),2),round(float(ox),1),round(float(oz),1),round(g[0],2),g[1]))
    T.sort(reverse=True); print(name,'now',f(0,0),len(T),T[:6])
P5=[(float(a),float(b)) for a,b in re.findall(r'\{ x: (-?[\d.]+), z: (-?[\d.]+), yaw',src)]
show('choir',ch,-86,8,9); show('pair',[(-98.9,57,.3),(-98.6,58.25,.3)],-98.7,57.6,9)
for h in ('five',):
    X,Z,r=HOUSES[h]; p=Plot(X-12,Z+3)
    for n,a,b in (('doug',-11.45,3.2),('dilys',-12.4,3.05)):
        x,z=X+a,Z+b; print(n,round(x,1),round(z,1),p.mat(x,z),'cars',[(round(C[0],1),round(C[1],1),round(C[2],2)) for C in p.C if math.hypot(C[0]-x,C[1]-z)<9],[(B[-1],round(boxd(x,z,B),2),[round(q,1) for q in B[:7]]) for B in p.H if boxd(x,z,B)<.8])
print('fringe decor near singers', [q[:3] for q in SOL if math.hypot(q[1]+86,q[2]-8)<10])
for m in re.finditer(r"P\('(\w+)',.*?house: '(\w+)', a: (-?[\d.]+), b: (-?[\d.]+), yaw: [^,}]+, y: DECK",src):
    n,h,a,b=m[1],m[2],float(m[3]),float(m[4]); X,Z,r=HOUSES[h]; x,z=X+a*math.cos(r)+b*math.sin(r),Z-a*math.sin(r)+b*math.cos(r); print(n,h,[(round(boxd(x,z,(q[1],q[2],q[5],-q[3]/2,q[3]/2,-q[4]/2,q[4]/2,'')),2),q[3:5],q[6]) for q in SOL if boxd(x,z,(q[1],q[2],q[5],-q[3]/2,q[3]/2,-q[4]/2,q[4]/2,''))<1.3],end='; ')
