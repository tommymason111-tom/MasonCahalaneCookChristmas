import sys
from PIL import Image
o,w,*f=sys.argv[1:]; w=int(w); I=[Image.open(x) for x in f]; h=int(I[0].height*w/I[0].width); n=min(2,len(I)); r=(len(I)+n-1)//n; S=Image.new('RGB',(w*n,h*r))
for i,im in enumerate(I): S.paste(im.resize((w,h),Image.LANCZOS),((i%n)*w,(i//n)*h))
S.save(o,quality=92)
