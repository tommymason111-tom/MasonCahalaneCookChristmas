#!/bin/bash
# pg.sh NAME 'views' [w] [h]: page.cjs in the drawing queue, its pictures joined
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; PO=$S/clubin/pics/$1
NODE_PATH=$(npm root -g) ROOT=${ROOT:-$S/t/club} flock -w 560 $S/sw/lock3 timeout 120 node $S/clubin/page.cjs $PO "$2" ${3:-900} ${4:-600}
$S/bl/venv/bin/python - $PO <<'P'
import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*_*.jpg')); a=[Image.open(i).convert('RGB') for i in f]
if a:
    w,h=a[0].size; n=2 if len(a)>1 else 1; s=Image.new('RGB',(w*n,h*((len(a)+n-1)//n)))
    for i,q in enumerate(a): s.paste(q,(i%n*w,i//n*h))
    s.save(sys.argv[1]+'/sheet.jpg',quality=88); print(s.size)
P
