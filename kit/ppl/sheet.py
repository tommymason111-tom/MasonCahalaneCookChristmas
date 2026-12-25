import sys,glob,os
from PIL import Image, ImageDraw
d,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); names=sys.argv[5:] or None
f=[os.path.join(d,n+'.jpg') for n in names] if names else sorted(glob.glob(d+'/*.jpg')); im=[Image.open(x).convert('RGB') for x in f]; h=int(im[0].height*w/im[0].width)
rows=-(-len(im)//cols); s=Image.new('RGB',(cols*(w+4),rows*(h+4)),'white'); D=ImageDraw.Draw(s)
for i,p in enumerate(im):
    x,y=(i%cols)*(w+4),(i//cols)*(h+4); s.paste(p.resize((w,h),Image.LANCZOS),(x,y)); D.text((x+4,y+4),os.path.basename(f[i])[:-4],fill=(255,0,255))
s.save(out,quality=88); print(s.size,len(im))
