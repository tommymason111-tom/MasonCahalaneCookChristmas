import sys
from PIL import Image, ImageDraw, ImageFont
P=sys.argv[1]; x0,y0,x1,y1=map(int,sys.argv[3:7]); z=float(sys.argv[7]); st=int(sys.argv[8])
im=Image.open(P).convert('RGB').crop((x0,y0,x1,y1)); im=im.resize((int(im.width*z),int(im.height*z)),Image.LANCZOS)
d=ImageDraw.Draw(im,'RGBA')
for x in range((x0//st+1)*st,x1,st):
    X=(x-x0)*z; d.line([(X,0),(X,im.height)],fill=(0,255,255,90)); d.text((X+2,2),str(x),fill=(255,255,0,255))
for y in range((y0//st+1)*st,y1,st):
    Y=(y-y0)*z; d.line([(0,Y),(im.width,Y)],fill=(0,255,255,90)); d.text((2,Y+1),str(y),fill=(255,255,0,255))
im.save(sys.argv[2],quality=85)
