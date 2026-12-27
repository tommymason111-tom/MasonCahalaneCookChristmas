# ordcmp.py LABEL [n]: TAG=ord runs with only 'first 10 s': an ordinary picture, new against old, with what it calls and itself
import re,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/live109/'
l=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 14; s=open(S+l+'.txt').read()
goes=re.split(r'\n%s \d+s (?=\w+ ORDINARY)'%l,s)[1:]; T=[]; Sf=[]
def p(t):
    d={}
    for m in re.finditer(r'^ +-?[\d.]+ \(([\d.]+) then, [\d.]+ later\) (.+)$',t,re.M):
        k=re.sub(r':\d+$','',m.group(2)).replace('_old/js/',''); d[k]=max(d.get(k,0),float(m.group(1)))
    return d
for g in goes:
    v=g.split()[0]; a=g.index('WITH WHAT IT CALLS'); b=g.index('ITSELF',a); e=g.find('THE LONGEST',b); T.append((v,p(g[a:b]))); Sf.append((v,p(g[b:e])))
for name,L in (('WITH WHAT IT CALLS',T),('ITSELF',Sf)):
    K={k for _,d in L for k in d}; me=lambda k,w:(lambda x:sum(x)/max(1,len(x)))([d.get(k,0) for v,d in L if (v=='new')==w])
    R=sorted(((me(k,True)-me(k,False),k,[d.get(k,0) for _,d in L]) for k in K),reverse=True); print(name,[v for v,_ in L])
    for r in R[:n]+R[-n:]: print('  %+.2f %s %s'%r)
