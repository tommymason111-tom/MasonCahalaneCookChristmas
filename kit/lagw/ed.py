import sys,re
def ed(p, L):
    t=open(p).read()
    for a,b in L:
        assert t.count(a)==1,(p,t.count(a),a[:90]); t=t.replace(a,b)
    open(p,'w').write(t)
