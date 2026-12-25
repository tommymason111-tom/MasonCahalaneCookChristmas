#!/bin/bash
# views.sh out.jpg ids...  : the baked pictures of them, one under the other (the empty first third left out)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; python3 - "$@" <<'P'
import sys; from PIL import Image, ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; out,*ids=sys.argv[1:]; L=[]
for i in ids:
    im=Image.open(f'{S}/bl/view/{i}.png').convert('RGB'); w,h=im.size; im=im.crop((w//3,0,w,h)); ImageDraw.Draw(im).text((6,4),i,fill=(200,0,200)); L.append(im)
W,H=L[0].size; o=Image.new('RGB',(W*2,H*((len(L)+1)//2)))
for k,im in enumerate(L): o.paste(im,((k%2)*W,(k//2)*H))
o.save(out,quality=88); print(o.size)
P
