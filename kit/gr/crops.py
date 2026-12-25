import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
# crops.py out cols label/name:x0,y0,x1,y1 ...
o,cols=sys.argv[1],int(sys.argv[2]); W,H=1000,640; L=sys.argv[3:]; O=Image.new('RGB',(cols*W,((len(L)+cols-1)//cols)*H))
for k,a in enumerate(L): n,b=a.split(':'); O.paste(Image.open(f'{S}/tspic/{n}.jpg').convert('RGB').crop(tuple(map(int,b.split(',')))).resize((W,H),Image.LANCZOS),((k%cols)*W,(k//cols)*H))
O.save(f'{S}/gr/{o}.jpg',quality=88)
