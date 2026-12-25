import sys,glob
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/walkp/'; k,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 7
n=len(glob.glob(S+k+'_[0-9]*.jpg')); W=280; im=Image.new('RGB',(W*c,W*((n+c-1)//c)))
for i in range(n): im.paste(Image.open(S+f'{k}_{i}.jpg').resize((W,W)),((i%c)*W,(i//c)*W))
im.save(S+o,quality=86); print(n,im.size)
