# got.py : what's come back for this release (labels N..., Jk..., Jj...), straight from the far results: label, exit code, anything bad. And what's still out
import json,os,glob,re,time
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; F=S+'/far'; T=time.mktime((2026,12,25,12,36,0,0,0,0))
st=json.load(open(F+'/state.json')); out={}
for i,q in st['jobs'].items():
    w=q['what'].split(); 
    if len(w)>1 and re.match(r'N|J[jk]',w[1]): out[w[1]]=i
print('still out',len(out),' '.join(sorted(out)))
got={}
for d in glob.glob(F+'/res/*/'):
    try:
        if os.path.getmtime(d)<T: continue
        t=open(d+'log.txt',errors='replace').read(); c=open(d+'code').read().strip()
    except OSError: continue
    m=re.search(r'^(N\w+|J[jk]\w+) ',t,re.M)
    if m: got.setdefault(m[1],[]).append((os.path.getmtime(d),c,d,t))
for l in sorted(got):
    mt,c,d,t=sorted(got[l])[-1]; b=[x[:230] for x in t.split('\n') if re.search(r'\bNOT\b|FAILED|PAGE ERR|WRONG|OUT OF MEMORY|crashed|TIMED|timeout',x)]
    print(l,'code',c,'n%d'%len(got[l]),d.split('/')[-2],' | '.join(b[:3]))
