import sys,glob
from PIL import Image,ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ct/'
out,n,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); f=[x for a in sys.argv[4:] for x in sorted(glob.glob(S+'pics/'+a+'*.jpg'))]
a=[]
for i in f:
    im=Image.open(i).convert('RGB'); im=im.resize((w,int(im.height*w/im.width))); ImageDraw.Draw(im).text((4,4),i.split('/')[-1][:-4],fill=(255,255,0)); a.append(im)
h=max(i.height for i in a); s=Image.new('RGB',(w*n,h*((len(a)+n-1)//n)))
for i,q in enumerate(a): s.paste(q,(i%n*w,i//n*h))
s.save(S+out+'.jpg',quality=88); print(s.size)
