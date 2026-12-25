# packroot.py: gathers what the house's own set needs, checked against how each was last packed (Helper B's list by their pack at <commit>)
import json,subprocess,gzip,struct,os,glob,shutil,sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; R=S+'/furn/packroot'
sys.path.insert(0,S+'/bl/venv/lib/python3.13/site-packages'); import numpy as np
SETS={}
for g in ['tools/things/sets.json']+sorted(glob.glob('tools/things/sets_*.json')):
    for k,l in json.load(open(g)).items(): SETS[k]=SETS.get(k,[])+[i for i in l if i not in SETS.get(k,[])]
L=[i for i in SETS['sandybay'] if i not in SETS['skip'] and i not in SETS.get('both',[])]
def head(b): b=gzip.decompress(b); n=struct.unpack('<I',b[:4])[0]; return json.loads(b[4:4+n])['things']
old=head(open('assets/things/sandybay.geo.tex','rb').read()); fit=head(subprocess.run(['git','show',sys.argv[1]+':assets/things/fitsb.geo.tex'],capture_output=True).stdout); bad=[]; pics=set()
for i in L:
    D=np.load(f'{S}/bl/out/{i}.npz'); m=json.loads(str(D['meta'])); w=fit.get(i) or old.get(i); pics|={m.get('pic') or i, m.get('pic2')}
    n=len(D['v'])+(len(D['v2']) if 'v2' in D.files else 0); t=(len(D['i'])+(len(D['i2']) if 'i2' in D.files else 0))//3
    if not w or n!=w['s']['n'] or t!=w['s']['t']: bad.append((i, n, w and w['s']['n']))
pics.discard(None); need={f'{i}.npz' for i in L}|{f'{p}_{c}.png' for p in pics for c in 'cn'}|{f'{p}.npz' for p in pics}
shutil.rmtree(R,ignore_errors=True); os.makedirs(R+'/in/out'); os.makedirs(R+'/tools/things'); os.makedirs(R+'/assets/things'); open(R+'/index.html','w').write('<!-- only for packing -->')
for f in need:
    if os.path.exists(f'{S}/bl/out/{f}'): shutil.copy(f'{S}/bl/out/{f}',R+'/in/out/')
for f in ['pack.py','astc.py']+[os.path.basename(g) for g in glob.glob('tools/things/sets*.json')]: shutil.copy('tools/things/'+f,R+'/tools/things/')
open(R+'/pack_far.py','w').write('''# pack_far.py <where to leave them> <set>
import subprocess, sys, os, glob, shutil, time
t = time.time(); here = os.path.dirname(os.path.abspath(__file__)); subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'astc-encoder-py==0.1.12'], check=True)
r = subprocess.run([sys.executable, os.path.join(here, 'tools/things/pack.py')], env={**os.environ, 'ONLY': sys.argv[2], 'ASTC': sys.executable, 'THINGS_WORK': os.path.join(here, 'in')}, capture_output=True, text=True); print('[pack]', (r.stdout + r.stderr)[-1500:].replace('\\n', ' / '), round(time.time() - t), 's')
for f in glob.glob(os.path.join(here, 'assets/things', sys.argv[2] + '*')): shutil.copy(f, sys.argv[1])
''')
print(len(L),'things; not as last packed:',bad)
