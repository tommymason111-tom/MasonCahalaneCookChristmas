# ab.py out.jpg TAGA TAGB scen... : per scenario two rows (A then B), cols front q34 side
import sys
from PIL import Image, ImageDraw
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
out,A,B=sys.argv[1:4]; sc=sys.argv[4:]; S=400
W=Image.new('RGB',(S*6,S*len(sc)),(0,0,0)); d=ImageDraw.Draw(W)
for r,s in enumerate(sc):
  for t,tag in enumerate([A,B]):
    for c,v in enumerate(['front','q34','side']):
      try:
        im=Image.open(f'{Q}shots/{tag}/{tag}_sophie_{s}_{v}.png'); w,h=im.size; cc=min(w,h); im=im.crop(((w-cc)//2,(h-cc)//2,(w+cc)//2,(h+cc)//2)).resize((S,S)); W.paste(im,((t*3+c)*S,r*S)); d.text(((t*3+c)*S+4,r*S+4),f'{tag} {s} {v}',fill=(255,255,0))
      except Exception as e: print(e)
W.save(Q+out,quality=85); print(Q+out)
