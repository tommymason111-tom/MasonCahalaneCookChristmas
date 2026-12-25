import json,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/li/tone/'
f=lambda q:'%3d/%3d/%3d'%tuple(q) if q else '     -     '
for n in sys.argv[1:]:
    try: d=json.load(open(S+n+'.json'))
    except Exception as e: print(n,'not here'); continue
    print('==',n); print(f"{'place':14}{'walls':12}{'floor':12}{'ceiling':12}{'things':12}{'burnt':>6}{'black':>6}{'dim':>6}   faces (lower/middle/upper)")
    for k,r in d.items():
        m=r['wall'] or r['all'] or [0,0,0]; fm=[q[1] for q in r['faces'] if q]; bad=[]
        if r['all'] and r['all'][1]<55 or r['black']>12: bad.append('DARK')
        if r['burnt']>4 or (r['wall'] and r['wall'][2]>=248) or (r['ceil'] and r['ceil'][1]>=245): bad.append('BRIGHT')
        if fm and min(fm)<50: bad.append('face dark')
        if fm and max(fm)>215: bad.append('face burnt')
        print(f"{k:14}{f(r['wall']):12}{f(r['floor']):12}{f(r['ceil']):12}{f(r['thing']):12}{r['burnt']:6}{r['black']:6}{r['dim']:6}   {'  '.join(f(q) for q in r['faces'])}  {' '.join(bad)}")
