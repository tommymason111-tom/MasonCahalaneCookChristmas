exec(open('find.py').read())
# the five of them round their own middle (-86, 8): a row, and the one who's conducting
ch=[(-.4,-.5),(-.75,-1.25),(-.2,.35),(-.6,1.15),(1.45,0)]
who=[]
for m in re.finditer(r"P\('(\w+)',.*?\{ house: '(\w+)', a: (-?[\d.]+), b: (-?[\d.]+)",src):
    X,Z,r=HOUSES[m[2]]; a,b=float(m[3]),float(m[4]); who.append((X+a*math.cos(r)+b*math.sin(r),Z-a*math.sin(r)+b*math.cos(r)))
T=[]
for cx in range(-122,-28,12):
    for cz in (-2,8,20):
        p=Plot(cx,cz)
        for x in np.arange(cx-6,cx+6,.6):
            for z in np.arange(cz-6,cz+6,.6):
                if min(math.hypot(x-a,z-b) for a,b in who)<4.5: continue
                if p.gap(x,z,.3)[0]<0: continue
                for k in range(8):
                    t=k*math.pi/4; c,s=math.cos(t),math.sin(t); g=min(p.gap(x+a*c+b*s,z-a*s+b*c,.3) for a,b in ch)
                    if g[0]>.05: T.append((round(min(g[0],.35)-.01*math.hypot(x+86,z-8),2),round(float(x),1),round(float(z),1),k,round(g[0],2),g[1]))
T.sort(reverse=True); seen=[]
for q in T:
    if all(math.hypot(q[1]-s[1],q[2]-s[2])>4 for s in seen): seen.append(q)
print(len(T)); [print(q) for q in seen[:10]]
