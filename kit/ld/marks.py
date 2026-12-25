# marks.py <files>: each run's time (ms) between marks after 'go', old and new side by side
import re,sys
for f in sys.argv[1:]:
    t=open(f).read(); runs=[]
    for l in t.split('\n'):
        m=re.findall(r'([A-Za-z][\w-]*) (-?\d+)(?= \||$)',l)
        if len(m)>15: runs.append((l[:46],m))
    print('==',f.split('/')[-1],len(runs),'runs')
    for h,m in runs:
        d=[(k,int(v)) for k,v in m]; g=[i for i,(k,_) in enumerate(d) if k=='go']; i0=g[-1] if g else 0
        print(' ',' '.join(f'{k}:{v}' for k,v in d[max(0,i0-3):] if k not in('family-ahead','warmup','warm-refl','waiting','chosen') and not k.startswith('in-')))
