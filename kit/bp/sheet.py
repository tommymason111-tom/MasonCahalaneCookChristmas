import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bp/'
out,cols,*n=sys.argv[1:]; cols=int(cols); W=760; a=[Image.open(S+x+'.jpg') for x in n]; H=int(W*a[0].size[1]/a[0].size[0]); r=(len(a)+cols-1)//cols
w=Image.new('RGB',(W*cols,H*r))
for i,x in enumerate(a): w.paste(x.resize((W,int(W*x.size[1]/x.size[0]))),((i%cols)*W,(i//cols)*H))
w.save(S+out+'.jpg',quality=88)
