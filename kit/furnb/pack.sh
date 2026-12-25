#!/bin/bash
# pack.sh "sets" [quick]   packs only what's on this branch's lists (a folder of its own beside the baked things)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; . $S/bl/env.sh; cd $S/t/furnb; W=$S/furnb/pwork; mkdir -p $W/out; find $W/out -type l -delete
python3 - "$1" <<'P'
import json,glob,os,sys,subprocess,gzip,struct
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; R=S+'/t/furnb'; ids=set(); SETS={}
for f in sorted(glob.glob(R+'/tools/things/sets*.json')):
    for k,l in json.load(open(f)).items(): SETS.setdefault(k,set()).update(l); ids|=set(l)
have={os.path.basename(f)[:-4] for f in glob.glob(S+'/bl/out/*.npz')}; old=set(); was={}
for f in sys.argv[1].split():
    try: b=gzip.decompress(subprocess.check_output(['git','-C',R,'show',f'a96334269:assets/things/{f}.geo.tex'],stderr=subprocess.DEVNULL))
    except Exception: continue
    n=struct.unpack('<I',b[:4])[0]; was[f]=set(json.loads(b[4:4+n])['things']); old|=was[f]
want=(ids|old)&have; print('missing',sorted((ids|old)-have)[:40])
for f in was: print(f,'was',len(was[f]),'; gone from its list:',sorted(i for i in was[f] if f!='both' and i not in SETS.get(f,set())),'; new on it:',sorted(SETS.get(f,set())-was[f])[:20])
shared={os.path.basename(f)[:-6] for f in glob.glob(S+'/bl/out/*_c.png')}-{os.path.basename(f)[:-4] for f in glob.glob(S+'/bl/out/*.npz')}
shared|={os.path.basename(f)[:-4] for f in glob.glob(S+'/bl/out/*.npz') if os.path.getsize(f)<1500}
for i in want|shared:
    for e in ('.npz','_c.png','_n.png'):
        if os.path.exists(f'{S}/bl/out/{i}{e}'): os.symlink(f'{S}/bl/out/{i}{e}',f'{S}/furnb/pwork/out/{i}{e}')
P
[ "$2" = quick ] && export QUICK=1; THINGS_WORK=$W ONLY="$1" nice $THINGS_PY tools/things/pack.py 2>&1 | tail -5 | cut -c1-400
