#!/bin/bash
# room.sh NAME PLACE IDLES [x z yaw] : pictures in the real house, side by side
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
exec 9>$S/sw/lock3; flock -w 200 9; NODRAW=0 TO=110 DEV=${DEV:-pc} bash $S/thg/run.sh $S/sw/teddy t_tdroom.js $1 $2 $1 "$3" $4 $5 $6 $7 2>&1 | tail -6
cd $S/teddy/look; $S/bl/venv/bin/python - $1 $(echo "$3" | tr ',' '\n' | wc -l) <<'P'
import sys
from PIL import Image
n=sys.argv[1]; k=int(sys.argv[2]); L=[Image.open(f'{n}_{i}.jpg') for i in range(k)]; c=min(k,2 if k<5 else 3); w,h=L[0].size; im=Image.new('RGB',(c*w,((k+c-1)//c)*h))
for i,a in enumerate(L): im.paste(a,(i%c*w,i//c*h))
im.save(n+'.jpg',quality=88)
P
