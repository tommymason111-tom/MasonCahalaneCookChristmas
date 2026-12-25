import sys
from PIL import Image, ImageChops
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGB'); w,h=im.size; d=ImageChops.difference(im.crop((0,0,w,h//2)),im.crop((0,h//2,w,h))).convert('L').point(lambda v:255 if v>2 else 0); print(f.split('/')[-1],w,h,'box of the difference',d.getbbox())
