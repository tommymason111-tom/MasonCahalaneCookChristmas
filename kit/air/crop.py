import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/air/pics/'
# crop.py out x0 y0 x1 y1 (fractions) w folder:name...
out=sys.argv[1]; f=[float(v) for v in sys.argv[2:6]]; w=int(sys.argv[6]); I=[]
for l in sys.argv[7:]:
    d,n=l.split(':'); im=Image.open(f'{S}{d}/{n}.jpg').convert('RGB'); W,H=im.size; im=im.crop((int(f[0]*W),int(f[1]*H),int(f[2]*W),int(f[3]*H))); I.append(im.resize((w,int(im.height*w/im.width)),Image.LANCZOS))
h=max(i.height for i in I); r=(len(I)+1)//2; o=Image.new('RGB',(2*w,r*h))
for i,im in enumerate(I): o.paste(im,((i%2)*w,(i//2)*h))
o.save(out,quality=90)
