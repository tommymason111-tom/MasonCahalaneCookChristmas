# fill.py : the release checks' answers from the far results into NAME.txt (go.sh's names), as far.sh would have
import re,glob,os,time
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; O=S+'/rel2990'; T=time.mktime((2026,12,25,12,36,0,0,0,0)); names={}
for l in open(O+'/go.sh'):
    m=re.match(r'q (\S+) \S+ \S+ \S+ (N\w+)',l)
    if m: names[m[2]]=m[1]
for w in 'change house toroam tohangry fling toroam2 nanroam T T2 off offlast page pagevr'.split(): names['Nw_'+w]='w_'+w
names.pop('Nw_',None); done=set()
for d in sorted(glob.glob(S+'/far/res/*/'),key=os.path.getmtime):
    if os.path.getmtime(d)<T or not os.path.exists(d+'code'): continue
    t=open(d+'log.txt',errors='replace').read(); m=re.search(r'^(N\w+) ',t,re.M)
    if m and m[1] in names: open(f'{O}/{names[m[1]]}.txt','w').write(t.rstrip('\n')+'\nexit '+open(d+'code').read().strip()+'\n'); done.add(m[1])
print(len(names),'checks,',len(done),'back; waiting:',' '.join(sorted(set(names)-done)))
