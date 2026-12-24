#!/bin/bash
# tour.sh name me:place:mode spots...   the tour, and its pictures on one sheet (w273/<name>.jpg)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; cd $S/vrwork; export NODE_PATH=$(npm root -g) WORK=$S/vrwork NODRAW=1 NOTRACK=1 DEV=quest; N=$1; shift; rm -f $S/mt/${N}_[0-9]*.jpg; ROOT=${ROOT:-$S/sw/all} timeout 80 node run.cjs $S/mt/t_tour.js T $N "$@" 2>&1 | grep -v AudioContext | cut -c1-3000
$S/bl/venv/bin/python - $S $N <<'P'
import sys, glob, re
from PIL import Image
S,N=sys.argv[1:]; L=sorted(glob.glob(f'{S}/mt/{N}_[0-9]*.jpg'), key=lambda p:int(re.search(r'_(\d+)\.jpg',p).group(1))); im=Image.new('RGB',(3*620,((len(L)+2)//3)*490))
for i,p in enumerate(L): im.paste(Image.open(p).resize((620,490)),((i%3)*620,(i//3)*490))
im.save(f'{S}/w273/{N}.jpg',quality=88)
P
