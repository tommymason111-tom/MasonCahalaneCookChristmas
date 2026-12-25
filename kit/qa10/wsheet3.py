# wsheet3.py out.jpg id "label:TAG" ...  (8 frames per row)
import sys
from PIL import Image, ImageDraw
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
out,i=sys.argv[1],sys.argv[2]; rows=sys.argv[3:]; S=300
W=Image.new('RGB',(S*8,S*len(rows)),(20,22,28)); d=ImageDraw.Draw(W)
for r,spec in enumerate(rows):
  lab,tag=spec.split(':')
  for f in range(8):
    try:
      im=Image.open(f'{Q}shots/{tag}/{i}_{f}.png'); w,h=im.size; c=min(w,h); im=im.crop(((w-c)//2,(h-c)//2,(w+c)//2,(h+c)//2)).resize((S,S)); W.paste(im,(f*S,r*S))
    except Exception as e: print(e)
  d.rectangle((0,r*S,len(lab)*7+8,r*S+16),fill=(0,0,0)); d.text((4,r*S+3),lab,fill=(255,255,0))
W.save(Q+out,quality=88); print(Q+out)
