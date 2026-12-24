import glob, json, os, sys
key='# the bean'.replace('bean','beam')+'\nR("h.grid(np.transpose'
best=None
for f in sorted(glob.glob('/root/.claude/projects/-home-user-masoncahalanecookchristmas/**/*.jsonl', recursive=True), key=os.path.getmtime, reverse=True)[:12]:
    for l in open(f, errors='ignore'):
        if 'floors face up' not in l: continue
        try: d=json.loads(l)
        except Exception: continue
        c=d.get('message',{}).get('content')
        if not isinstance(c,list): continue
        for b in c:
            if b.get('type')=='tool_use' and 'floors face up' in json.dumps(b.get('input',{})): best=b['input']['command']
if best:
    a=best.index("python3 - <<'E'\n")+len("python3 - <<'E'\n"); e=best.index("\nE\n",a); open(sys.argv[1],'w').write(best[a:e]+'\n'); print('got it', e-a)
