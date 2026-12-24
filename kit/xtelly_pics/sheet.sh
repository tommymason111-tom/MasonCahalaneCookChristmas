#!/bin/bash
# sheet.sh OUT cols width files...
cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/xtelly_pics; ../bl/venv/bin/python - "$@" <<'P'
import sys; from PIL import Image
o,c,w,*f=sys.argv[1:]; c=int(c); w=int(w); I=[Image.open(x).convert('RGB') for x in f]; I=[i.resize((w,int(i.height*w/i.width))) for i in I]; h=max(i.height for i in I); r=(len(I)+c-1)//c; s=Image.new('RGB',(c*w,r*h))
for k,i in enumerate(I): s.paste(i,((k%c)*w,(k//c)*h))
s.save(o,quality=88)
P
