import sys,glob,os
from PIL import Image,ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/air/pics/'
# sheet.py out.jpg cols w  folder:name ...
out,cols,w,*L=sys.argv[1:]; cols=int(cols); w=int(w); I=[]
for l in L:
    d,n=l.split(':'); im=Image.open(f'{S}{d}/{n}.jpg').convert('RGB'); h=int(im.height*w/im.width); im=im.resize((w,h),Image.LANCZOS); ImageDraw.Draw(im).text((6,4),l,fill=(255,255,0)); I.append(im)
h=I[0].height; r=(len(I)+cols-1)//cols; o=Image.new('RGB',(cols*w,r*h))
for i,im in enumerate(I): o.paste(im,((i%cols)*w,(i//cols)*h))
o.save(out,quality=88)
