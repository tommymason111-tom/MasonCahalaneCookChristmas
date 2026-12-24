import sys,json,re
t=open(sys.argv[1]).read(); print(sys.argv[1], len(t)); m=re.search(r'\{.*\}',t)
if m:
    d=json.loads(m.group(0)); print(d['padAt'], d['cell'], len(d['F'])); by={}
    for x,y,z,u in d['F']: by.setdefault((y,u),[]).append((x,z))
    for k,v in sorted(by.items()): print(k, len(v), v[:14])
else: print(t[-400:])
