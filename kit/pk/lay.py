import sys,glob
from PIL import Image, ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'
d,out=sys.argv[1:3]; only=sys.argv[3].split(',') if len(sys.argv)>3 else None; C=int(sys.argv[4]) if len(sys.argv)>4 else 3; W=int(sys.argv[5]) if len(sys.argv)>5 else 560
F=sorted(glob.glob(S+d+'/*.jpg')); F=[f for f in F if (not only) or f.split('/')[-1][:-4] in only]; H=W*7//11; R=-(-len(F)//C); im=Image.new('RGB',(W*C,H*R))
for i,f in enumerate(F):
    p=Image.open(f).resize((W,H),Image.LANCZOS); ImageDraw.Draw(p).text((6,4),f.split('/')[-1],fill=(255,0,0)); im.paste(p,((i%C)*W,(i//C)*H))
im.save(S+out,quality=88); print(im.size)
