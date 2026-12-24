import sys,glob,os
from PIL import Image,ImageChops,ImageFilter
d=sys.argv[1]; res=[]
for a in sorted(glob.glob(d+'/c14_*_1.jpg')):
  b=a[:-6]+'_2.jpg'
  if not os.path.exists(b): continue
  A=Image.open(a).convert('L'); B=Image.open(b).convert('L')
  D=ImageChops.difference(A,B).filter(ImageFilter.MedianFilter(5))
  n=sum(1 for p in D.get_flattened_data() if p>45)
  res.append((n,os.path.basename(a)))
  D.point(lambda p:255 if p>45 else 0).save(a[:-6]+'_zd.png')
for n,f in sorted(res,reverse=True)[:15]: print(n,f)
