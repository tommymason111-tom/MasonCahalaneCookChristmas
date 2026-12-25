import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
tag,names,cols,k,out=sys.argv[1],sys.argv[2].split(','),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
I=[Image.open(S+'tl_%s_%s.jpg'%(tag,n)) for n in names]; w,h=I[0].size
w=int(w*k);h=int(h*k); o=Image.new('RGB',(w*cols,h*((len(I)+cols-1)//cols)))
for i,m in enumerate(I): o.paste(m.resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
o.save(out,quality=88)
