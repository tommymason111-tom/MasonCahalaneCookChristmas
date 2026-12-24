# relog.py 'words in it' OUT 'from here': the python out of my own last command that had those words
import glob, json, os, sys
best=''
for f in sorted(glob.glob('/root/.claude/projects/-home-user-masoncahalanecookchristmas/**/*.jsonl', recursive=True), key=os.path.getmtime, reverse=True)[:12]:
    for l in open(f, errors='ignore'):
        if sys.argv[1] not in l: continue
        try: c=json.loads(l).get('message',{}).get('content')
        except Exception: continue
        for b in c if isinstance(c,list) else []:
            k=b.get('input',{}).get('command','') if b.get('type')=='tool_use' else ''
            if len(k)>len(best): best=k
a=best.index("python3 - <<'E'\n")+16; e=best.index("\nE\n",a); s=best[a:e]+'\n'; s=s[s.index(sys.argv[3]):]
open(sys.argv[2],'w').write('''def R(a,b,n=1):
    global s
    if s.count(a)<1: print('MISSED', a[:100]); return
    s=s.replace(a,b,n) if n else s.replace(a,b)
'''+s); print(len(s))
