# wsheet2.py out.jpg title N "label:TAG:id" ...   rows of N frames (2 rows of N/2 each per entry)
import sys
from PIL import Image, ImageDraw
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
out, title, N, rows = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4:]
S=180; LW=110; C=N//2
W=Image.new('RGB',(LW+S*C,20+2*S*len(rows)),(20,22,28)); d=ImageDraw.Draw(W); d.text((4,4),title,fill=(230,230,230))
for r,spec in enumerate(rows):
  lab,tag,i=spec.split(':'); d.text((4,20+r*2*S+S),lab,fill=(230,230,230))
  for f in range(N):
    try:
      im=Image.open(f'{Q}shots/{tag}/{i}_{f}.png'); w,h=im.size; c=min(w,h)
      im=im.crop(((w-c)//2,(h-c)//2,(w+c)//2,(h+c)//2)).resize((S,S)); W.paste(im,(LW+(f%C)*S,20+r*2*S+(f//C)*S))
    except Exception as e: pass
W.save(Q+out,quality=88); print(Q+out)
