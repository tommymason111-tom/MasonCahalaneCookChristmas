import sys
from PIL import Image
ks=sys.argv[2].split(','); ids=sys.argv[3].split(','); d=sys.argv[4] if len(sys.argv)>4 else 'pd'
W=Image.new('RGB',(200*len(ks),200*len(ids)))
for j,i in enumerate(ids):
  for k,s in enumerate(ks): W.paste(Image.open(f'{d}/{i}_{s}.jpg'),(k*200,j*200))
W.save(sys.argv[1])
