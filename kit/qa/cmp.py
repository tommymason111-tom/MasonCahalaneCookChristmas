import sys
from PIL import Image
# cmp.py out tagA tagB id scen views...
out,ta,tb,p,sc=sys.argv[1:6]; V=sys.argv[6:]
def f(t):
  import os
  for c in [f'shots/{t}/{t}_{p}_{sc}_', f'shots/{t}_{p}/{t}_{p}_{p}_{sc}_']:
    if os.path.exists(c+V[0]+'.png'): return c
ims=[]
for v in V:
  for t in [ta,tb]: ims.append(Image.open(f(t)+v+'.png').crop((120,180,520,640)))
W=Image.new('RGB',(400*len(ims),460))
for i,im in enumerate(ims): W.paste(im,(i*400,0))
W.save(out)
