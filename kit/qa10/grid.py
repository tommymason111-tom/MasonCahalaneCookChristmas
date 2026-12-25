# grid.py out.jpg S cols files...
import sys
from PIL import Image
out,S,C=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
W=Image.new('RGB',(S*C,S*((len(fs)+C-1)//C)),(20,20,20))
for i,f in enumerate(fs):
  try:
    im=Image.open(f); w,h=im.size; c=min(w,h); im=im.crop(((w-c)//2,(h-c)//2,(w+c)//2,(h+c)//2)).resize((S,S)); W.paste(im,((i%C)*S,(i//C)*S))
  except Exception as e: print(e)
W.save(out,quality=88)
