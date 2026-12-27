import json,glob,os,time,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; F=S+'/far'
st=json.load(open(F+'/state.json'))['jobs']; rows=[]
rt=sys.argv[1].split(','); sc=sys.argv[2].split(','); since=sys.argv[3] if len(sys.argv)>3 else ''
for p in glob.glob(F+'/done/*.json')+glob.glob(F+'/new/*.json'):
    try: j=json.load(open(p))
    except Exception: continue
    if rt!=['*'] and os.path.basename(j['root']) not in rt: continue
    if sc!=['*'] and not any(k in j['script'] for k in sc): continue
    i=j['id']; ns=i[1:] if i.startswith('0') else i; t=1.7e9+ (int(ns[:10])/1e4 if False else 0)
    rows.append((os.path.getmtime(p),j))
rows.sort(key=lambda r:r[0])
for m,j in rows:
    w=time.strftime('%d-%H:%M',time.localtime(m))
    if w<since: continue
    i=j['id']; r=F+'/res/'+i; s='fin'+open(r+'/code').read().strip() if os.path.exists(r+'/code') else ('WAIT' if i in st else 'new' if os.path.exists(F+'/new/'+i+'.json') else 'lost')
    print(w,os.path.basename(j['root']),os.path.basename(j['script']),' '.join(map(str,j['args'])),' '.join(f'{k}={v}' for k,v in j['env'].items()),s,i)
