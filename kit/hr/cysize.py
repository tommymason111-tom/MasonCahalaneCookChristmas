# how many files and MB a copy comes to when it's sent, as post.py walks it. Stops at 12,000 files
import os,sys
SKIP={'.git','node_modules','__pycache__','results'}; root=sys.argv[1]; n=b=0
for d,ds,fs in os.walk(root,followlinks=True):
    rel=os.path.relpath(d,root); rel='' if rel=='.' else rel+'/'; ds[:]=[x for x in ds if x not in SKIP and not (rel=='' and x in ('quest','docs')) and rel+x!='tools/things/work']
    for f in fs: n+=1; b+=os.stat(os.path.join(d,f)).st_size if os.path.exists(os.path.join(d,f)) else 0
    if n>12000: print('TOO MANY'); sys.exit(1)
print(n,'files',round(b/1e6),'MB')
