import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); w,h=im.size; b=(512,150,1024,450)
a=im.crop(b); c=im.crop((b[0],b[1]+h//2,b[2],b[3]+h//2)); o=Image.new('RGB',(1024,1200)); o.paste(a.resize((1024,600)),(0,0)); o.paste(c.resize((1024,600)),(0,600)); o.save(sys.argv[2])
