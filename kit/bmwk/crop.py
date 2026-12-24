import sys; from PIL import Image, ImageDraw
im=Image.open('/root/.claude/uploads/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/ad6ba9e1-image.jpg').convert('RGB')
x0,y0,x1,y1=map(int,sys.argv[1].split(',')); k=float(sys.argv[2]); st=int(sys.argv[3]); g=float(sys.argv[5]) if len(sys.argv)>5 else 1
c=im.crop((x0,y0,x1,y1)).resize((int((x1-x0)*k),int((y1-y0)*k)),3)
if g!=1: c=c.point(lambda v:int(255*(v/255)**(1/g)))
d=ImageDraw.Draw(c)
for x in range(x0-x0%st+st,x1,st): d.line([((x-x0)*k,0),((x-x0)*k,c.height)],fill=(255,80,80),width=1); d.text(((x-x0)*k+2,2),str(x),fill=(255,255,0))
for y in range(y0-y0%st+st,y1,st): d.line([(0,(y-y0)*k),(c.width,(y-y0)*k)],fill=(255,80,80),width=1); d.text((2,(y-y0)*k+2),str(y),fill=(255,255,0))
c.save(sys.argv[4])
