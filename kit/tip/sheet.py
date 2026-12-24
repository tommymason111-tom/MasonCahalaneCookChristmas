import sys, numpy as np
from PIL import Image, ImageDraw
out=sys.argv[1]; w=int(sys.argv[2]); fs=sys.argv[3:]
ims=[Image.open(f).convert('RGB') for f in fs]; h=round(w*ims[0].height/ims[0].width); G=Image.new('RGB',((w+6)*len(ims),h+22),'white'); d=ImageDraw.Draw(G)
for i,(f,m) in enumerate(zip(fs,ims)): G.paste(m.resize((w,h),1),(i*(w+6),22)); d.text((i*(w+6)+4,5),f.split('_')[-1].split('.')[0],fill='black')
G.save(out,quality=88)
