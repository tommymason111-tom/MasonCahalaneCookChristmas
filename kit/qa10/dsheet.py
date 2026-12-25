# dsheet.py out.jpg TAG id frame views...  : rows=views, cols=modes
import sys
from PIL import Image, ImageDraw
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
out,tag,i,fr=sys.argv[1:5]; views=sys.argv[5:]; import os; modes=os.environ.get('MODES','tex,nounder,bv,lum,edges').split(','); S=380
W=Image.new('RGB',(S*5,S*len(views)),(0,0,0)); d=ImageDraw.Draw(W)
for r,v in enumerate(views):
  for c,m in enumerate(modes):
    try: W.paste(Image.open(f'{Q}shots/{tag}/{i}_f{fr}_{v}_{m}.png').resize((S,S)),(c*S,r*S)); d.text((c*S+4,r*S+4),f'{v} {m}',fill=(255,255,0))
    except Exception as e: print(e)
W.save(Q+out,quality=88); print(Q+out)
