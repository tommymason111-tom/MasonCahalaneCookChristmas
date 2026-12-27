import re,sys
# phases.py files…: how long each step after the last card took, old and new side by side (the last time each mark was passed)
import collections
R=collections.defaultdict(lambda: collections.defaultdict(list)); order=[]
for f in sys.argv[1:]:
    t=open(f,errors='ignore').read()
    # in t_hallway the marks come first, in t_lane after the button line
    who=[(m.start(),m[1]) for m in re.finditer(r'(OLD|NEW) \S+: button',t)]
    for m in re.finditer(r'marks[^:]*: (.*)',t):
        near=min(who,key=lambda w:abs(w[0]-m.start()) )
        L=[(k,float(v)) for k,v in re.findall(r'([\w-]+) (-?\d+)',m[1])]
        g=[i for i,(k,_) in enumerate(L) if k=='go']; 
        if not g: continue
        L=L[g[-1]:]; 
        for (a,x),(b,y) in zip(L,L[1:]):
            if b not in order: order.append(b)
            R[b][near[1]].append(y-x)
print('%-14s %8s %8s'%('step','old','new'))
so=sn=0
for b in order:
    o,n=R[b]['OLD'],R[b]['NEW']; mo=sum(o)/max(1,len(o)); mn=sum(n)/max(1,len(n)); so+=mo; sn+=mn
    if max(mo,mn)>150: print('%-14s %8.0f %8.0f   %s | %s'%(b,mo,mn,[round(x) for x in o],[round(x) for x in n]))
print('all',round(so),round(sn))
