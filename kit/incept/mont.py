import sys, glob
from PIL import Image
P='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/incept/pics/'
pre, cols, w, *only = sys.argv[1:]; cols=int(cols); w=int(w); fs=[f for f in sorted(glob.glob(P+pre+'_*.jpg')) if not only or any('_'+o in f.split('/')[-1] for o in only)]
ims=[Image.open(f).convert('RGB') for f in fs]; h=max(int(i.height*w/i.width) for i in ims); s=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
for i,im in enumerate(ims): s.paste(im.resize((w,int(im.height*w/im.width)),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
s.save(P+'m.jpg',quality=88); print(s.size, len(fs))
