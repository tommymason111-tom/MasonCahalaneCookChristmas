import sys,re
f=sys.argv[1]; T={}
cur=None
for l in open(f):
    m=re.match(r'\S+ \S+ (\w+) (old|new) (PROFILE ms a picture, by file|by itself|with what it calls):',l)
    if m: cur=(m.group(3)[:7],m.group(2)); T[cur]={}; continue
    m=re.match(r'\s+([\d.]+) (.*)$',l)
    if m and cur: 
        k=re.sub(r':\d+$','',m.group(2)); T[cur][k]=T[cur].get(k,0)+float(m.group(1))
    elif not l.startswith(' '): cur=None
for k in ('PROFILE','by itse','with wh'):
    a=T.get((k,'old'),{}); b=T.get((k,'new'),{})
    d=sorted(((b.get(x,0)-a.get(x,0),x,a.get(x),b.get(x)) for x in set(a)|set(b)),key=lambda q:-abs(q[0]))[:int(sys.argv[2]) if len(sys.argv)>2 else 22]
    print('==',k,'sum old %.2f new %.2f'%(sum(a.values()),sum(b.values())))
    for q in d: print('%+.3f %s  %s > %s'%q)
