# sheet.py OUT.jpg S rowspec...   rowspec = TAG:id:scenk  (3 views each) or TAG:id:bvscen
import sys
from PIL import Image, ImageDraw
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa2/'
out=sys.argv[1]; S=int(sys.argv[2]); rows=sys.argv[3:]
W=Image.new('RGB',(3*S+10, len(rows)*S),'white'); D=ImageDraw.Draw(W)
for i,r in enumerate(rows):
  t,pid,sc=r.split(':')
  for j,v in enumerate(['front','side','q34']):
    try: im=Image.open(f'{Q}shots/{t}_{pid}/{t}_{pid}_{pid}_{sc}_{v}.png').convert('RGB')
    except Exception as e:
      try: im=Image.open(f'{Q}shots/{t}_{pid}/{t}_{pid}_{sc}_{v}.png').convert('RGB')
      except Exception as e: continue
    w,h=im.size; c=min(w,h); im=im.crop(((w-c)//2,(h-c)//2,(w+c)//2,(h+c)//2)).resize((S,S)); W.paste(im,(j*S,i*S))
  D.text((4,i*S+4),r,fill=(255,255,255))
W.save(Q+out,quality=85); print(Q+out)
