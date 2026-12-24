import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
h=max(int(i.height*w/i.width) for i in ims); rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*w,rows*h))
for k,i in enumerate(ims): S.paste(i.resize((w,int(i.height*w/i.width)),Image.LANCZOS),((k%cols)*w,(k//cols)*h))
S.save(out,quality=88)
