import sys,os
from PIL import Image
t=sys.argv[1]; os.chdir(sys.argv[2]); w,h=760,547
for n,L in (('A',['arm','head','half']),('B',['bang','leg'])):
  o=Image.new('RGB',(w*3,h*len(L)))
  for j,a in enumerate(L):
    for i,b in enumerate(('_was','','_lie')):
      f='%s_%s%s.jpg'%(t,a,b)
      if os.path.exists(f): o.paste(Image.open(f).resize((w,h)),(i*w,j*h))
  o.save('%s_%s.jpg'%(t,n))
