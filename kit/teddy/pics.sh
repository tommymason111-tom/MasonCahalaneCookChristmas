#!/bin/bash
# pics.sh NAME COLS 'shots json' [tex]
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; N=$1; mkdir -p $S/teddy/look/$N; rm -f $S/teddy/look/$N/*.png
exec 9>$S/sw/lock3; flock -w 100 9 || { echo "never got a turn"; exit 1; }
cd $S/teddy; ROOT=$S/sw/teddy LIBS=/tmp/claude-0/-home-user/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/libs NODE_PATH=$(npm root -g) timeout ${TO:-100} node $S/sw/teddy/tools/teddy/look.cjs $S/teddy/look/$N "$3" $4 2>&1 | cut -c1-900; flock -u 9
$S/bl/venv/bin/python - $S/teddy/look/$N $2 "$3" <<'P'
import sys,json,os
from PIL import Image, ImageDraw
d,c,l=sys.argv[1:]; l=json.load(open(l[1:])) if l[0]=='@' else json.loads(l); n=[s['n'] for s in l if s.get('n') and os.path.exists(f"{d}/{s['n']}.png")]; c=int(c)
if n:
    I=[Image.open(f'{d}/{k}.png').convert('RGB') for k in n]; w,h=I[0].size; r=(len(I)+c-1)//c; s=Image.new('RGB',(w*c,h*r))
    for i,m in enumerate(I): ImageDraw.Draw(m).text((6,4),n[i],fill=(255,255,0)); s.paste(m,((i%c)*w,(i//c)*h))
    s.save(d+'/sheet.jpg',quality=90); print(d+'/sheet.jpg',s.size)
P
