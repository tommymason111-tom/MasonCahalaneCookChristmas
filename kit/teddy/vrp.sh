#!/bin/bash
# vrp.sh PLACE TESTS SHEET : the headset test with pictures, then a sheet of them
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; rm -f $S/teddy/look/vr_*.jpg
exec 9>$S/sw/lock3; flock -w 300 9; DEV=quest NODRAW=1 TO=${TO:-250} bash $S/thg/run.sh $S/sw/teddy t_tdvr.js tdvr $1 1 "$2" 2>&1 | tail -14 | cut -c1-700
$S/bl/venv/bin/python - $S/teddy/look $3 <<'P'
import sys,glob,os
from PIL import Image,ImageDraw
d=sys.argv[1]; L=sorted(glob.glob(d+'/vr_*.jpg'),key=os.path.getmtime); c=4; w,h=570,480; im=Image.new('RGB',(c*w,((len(L)+c-1)//c)*h)); D=ImageDraw.Draw(im)
for i,f in enumerate(L): im.paste(Image.open(f).resize((w,h)),(i%c*w,i//c*h)); D.text((i%c*w+6,i//c*h+6),os.path.basename(f)[3:-4],fill=(255,0,0))
im.save(d+'/'+sys.argv[2]+'.jpg',quality=88)
P
