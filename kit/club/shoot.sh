#!/bin/bash
# shoot.sh OUT names [across] : the game from the photos' own places, then each pair side by side in $S/club/OUT/pair_<name>.jpg
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; O=$S/club/$1; mkdir -p $O
for try in $(seq 1 200); do exec 9>$S/sw/lock3; if flock -n 9; then cd $S/vrwork; PO=$O NODE_PATH=$(npm root -g) WORK=$S/vrwork ROOT=$S/sw/${TREE:-club} DEV=${DEV:-pc} NODRAW=1 NOTRACK=1 nice -n -8 timeout ${TO:-170} node run.cjs $S/club/t_pics.js P "${2:-all}" ${3:-1100} 9>&9 2>&1 | cut -c1-600; flock -u 9; break; fi; sleep 2; done
$S/bl/venv/bin/python - $O ${2:-all} <<'P'
import sys,json,os; from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
for c in json.load(open(S+'/club/cams.json')):
    f=f"{sys.argv[1]}/{c['n']}.jpg"
    if (sys.argv[2]!='all' and c['n'] not in sys.argv[2].split(',')) or not os.path.exists(f): continue
    a=Image.open(S+'/photos/'+c['file']).convert('RGB'); b=Image.open(f); a=a.resize(b.size,Image.LANCZOS); o=Image.new('RGB',(b.width*2+10,b.height),'white'); o.paste(a,(0,0)); o.paste(b,(b.width+10,0)); o.save(f"{sys.argv[1]}/pair_{c['n']}.jpg",quality=90)
P
