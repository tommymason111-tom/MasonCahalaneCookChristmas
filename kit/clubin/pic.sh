#!/bin/bash
# pic.sh NAME 'views' [w] [h] : pictures of the clubhouse from t/club, joined into one
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; export PO=$S/clubin/pics/$1; mkdir -p $PO; rm -f $PO/*.png
TO=${TO:-150} NICE=0 bash $S/crew.sh draw $S/t/club club_in.js CI "$2" ${3:-1000} ${4:-640} 2>&1 | cut -c1-900
$S/bl/venv/bin/python - $PO <<'P'
import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.png')); a=[Image.open(i).convert('RGB') for i in f]
if a:
    w,h=a[0].size; n=2 if len(a)>1 else 1; s=Image.new('RGB',(w*n,h*((len(a)+n-1)//n)))
    for i,q in enumerate(a): s.paste(q,(i%n*w,i//n*h))
    s.save(sys.argv[1]+'/sheet.jpg',quality=88); print(s.size)
P
