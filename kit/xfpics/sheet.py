import sys
from PIL import Image
out,cols=sys.argv[1],int(sys.argv[2]); fs=sys.argv[3:]; w,h=640,500; r=(len(fs)+cols-1)//cols; c=Image.new('RGB',(w*cols,h*r))
for i,f in enumerate(fs):
    a=Image.open(f); a.thumbnail((w,h)); c.paste(a,((i%cols)*w,(i//cols)*h))
c.save(out,quality=88); print(fs)
