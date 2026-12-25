#!/bin/bash
# looks.sh BY TO TRICK TIMES [DIST] [ME] [VIEW] : pictures of one trick, side by side, in one sheet
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
TO=500 DEV=${DEV:-pc} bash $S/far/far.sh draw $S/t/moves mv_look.js $1$3$2 ${PLACE:-tewkes} $1 $2 $3 $4 ${5:-2.6} ${6:-charli} ${7:-side} > $S/moves/look_$1_$3_$2.txt 2>&1
python3 - $1 $2 $3 $4 <<'P'
import sys, os
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; b,t,k,ts=sys.argv[1:]; L=[]
for q in ts.split(','):
    v=float(q); n=str(int(v)) if v==int(v) else str(v); p=f'{S}/jc/pics/mvl_{b}_{k}_{t}_{n}.jpg'
    if os.path.exists(p): L.append(Image.open(p)); 
if L:
    W=Image.new('RGB',(600*3,467*((len(L)+2)//3)))
    for i,m in enumerate(L): W.paste(m.resize((600,467)),((i%3)*600,(i//3)*467))
    W.save(f'{S}/moves/look_{b}_{k}_{t}.jpg',quality=85)
    for q in ts.split(','):
        v=float(q); n=str(int(v)) if v==int(v) else str(v); p=f'{S}/jc/pics/mvl_{b}_{k}_{t}_{n}.jpg'; os.path.exists(p) and os.remove(p)
P
