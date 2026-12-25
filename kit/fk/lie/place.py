exec(open('find.py').read())
G={ # id: home, (a,b) now, facing, [(da, db, radius)] : the person and what's with them
 'ron':('six',-4.4,7.6,[(0,0,.3),(.25,.65,.35)]),'nell':('four',3,7.4,[(0,0,.3),(0,.55,.3)]),'wally':('two',2,8.4,[(0,0,.35)]),'nancy':('one',0,7.6,[(0,0,.3),(0,.6,.3)]),
 'arthur':('eleven',4.6,7,[(0,0,.5)]),'jean':('w2',4.6,8,[(0,0,.3),(.42,.36,.5),(-.7,.3,.3)]),'bernard':('w3',1.5,7.8,[(0,0,.3),(0,.6,.3)]),'dennis':('w7',1,7.9,[(0,0,.3),(.8,.2,.3)]),
 'fred':('s7',-2.2,8,[(0,0,.3),(-.15,.7,.35)]),'rupert':('s1',1.6,7.7,[(0,0,.3),(0,.55,.3)]),'doug':('five',-11.45,3.2,[(0,0,.3)]),'dilys':('five',-12.4,3.05,[(0,0,.3)])}
for k,(h,a0,b0,L) in G.items():
    X,Z,r=HOUSES[h]; p=Plot(X,Z); c,s=math.cos(r),math.sin(r); W=lambda a,b:(X+a*c+b*s,Z-a*s+b*c)
    f=lambda a,b:min(p.gap(*W(a+da,b+db),q) for da,db,q in L); now=f(a0,b0); T=[]
    if k in('doug','dilys','arthur') and now[0]>=0: print(k.ljust(8),h,'now',round(now[0],2),now[1],'stays'); continue
    for a in np.arange(-9,9.01,.2):
        for b in np.arange(4.3,8.6,.1):
            g=f(a,b)
            if g[0]>-.0: T.append((min(g[0],.45)-.03*abs(a-a0),round(float(a),1),round(float(b),1),round(g[0],2),g[1]))
    T.sort(reverse=True); print(k.ljust(8),h,'now',round(now[0],2),now[1],'| best',T[:3],len(T))
print('--- on the decks')
src2=src[src.index('export const OUT'):]
for m in re.finditer(r"P\('(\w+)'.*?\{ house: '(\w+)', a: (-?[\d.]+), b: (-?[\d.]+), y: DECK",src2):
    n,h,a,b=m[1],m[2],float(m[3]),float(m[4]); X,Z,r=HOUSES[h]; x,z=X+a*math.cos(r)+b*math.sin(r),Z-a*math.sin(r)+b*math.cos(r); print(n,[ (q[0],round(boxd(x,z,(q[1],q[2],q[5],-q[3]/2,q[3]/2,-q[4]/2,q[4]/2,'')),2)) for q in SOL if boxd(x,z,(q[1],q[2],q[5],-q[3]/2,q[3]/2,-q[4]/2,q[4]/2,''))<1.2])
