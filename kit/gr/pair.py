import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
o,a,b,cols,w=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]); N=sys.argv[6:]
L=[(n,l) for n in N for l in ((a,b) if a!='-' else (b,))]; im=[Image.open(f'{S}/tspic/{l}/{n}.jpg').convert('RGB') for n,l in L]; h=round(w*im[0].height/im[0].width); im=[i.resize((w,h),Image.LANCZOS) for i in im]
r=(len(im)+cols-1)//cols; O=Image.new('RGB',(cols*w,r*h)); [O.paste(i,((k%cols)*w,(k//cols)*h)) for k,i in enumerate(im)]; O.save(f'{S}/gr/{o}.jpg',quality=88)
