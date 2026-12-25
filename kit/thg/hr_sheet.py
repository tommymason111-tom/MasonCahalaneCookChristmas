import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr/pics/'; out,cols,w,*L=sys.argv[1:]; cols=int(cols); w=int(w); I=[Image.open(S+n) for n in L]; I=[i.convert('RGB').resize((w,int(i.height*w/i.width))) for i in I]; h=max(i.height for i in I); R=(len(I)+cols-1)//cols; o=Image.new('RGB',(cols*w,R*h)); [o.paste(i,((k%cols)*w,(k//cols)*h)) for k,i in enumerate(I)]; o.save(S+out,quality=80)
