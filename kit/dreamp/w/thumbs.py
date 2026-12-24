import sys,glob,os
from PIL import Image,ImageDraw
D=sys.argv[1]; out=sys.argv[2]; pats=sys.argv[3:]
fs=[f for p in pats for f in sorted(glob.glob(D+'/'+p))]
W=128; n=8; im=Image.new('RGB',(n*W,((len(fs)+n-1)//n)*(W+12)),'white'); d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    a=Image.open(f).convert('RGBA').resize((W,W)); x,y=(i%n)*W,(i//n)*(W+12); im.paste(a,(x,y),a); d.text((x+2,y+W),os.path.basename(f)[:-6],fill='black')
im.save(out)
