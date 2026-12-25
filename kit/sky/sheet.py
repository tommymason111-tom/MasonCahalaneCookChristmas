import sys
from PIL import Image
out,W,cols,*L=sys.argv[1:]; W=int(W); cols=int(cols); im=[Image.open(f).convert('RGB') for f in L]; T=[i.resize((W,int(i.height*W/i.width))) for i in im]; h=max(t.height for t in T); r=(len(T)+cols-1)//cols; s=Image.new('RGB',(W*cols,h*r))
for k,t in enumerate(T): s.paste(t,((k%cols)*W,(k//cols)*h))
s.save(out,quality=86)
