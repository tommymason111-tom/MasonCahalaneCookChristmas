def edit(p,L):
    s=open(p).read()
    for a,b,*n in L:
        k=n[0] if n else 1
        assert s.count(a)==k,(p,a[:110],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
