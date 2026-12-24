import sys,os
from PIL import Image,ImageDraw
d=os.path.dirname(os.path.abspath(__file__))+'/look/'; out=sys.argv[1]; c=int(sys.argv[2]); L=sys.argv[3:]; w,h=570,480
im=Image.new('RGB',(c*w,((len(L)+c-1)//c)*h)); D=ImageDraw.Draw(im)
for i,f in enumerate(L):
    im.paste(Image.open(d+'vr_f_'+f+'.jpg').convert('RGB').resize((w,h)),(i%c*w,i//c*h)); D.text((i%c*w+6,i//c*h+6),f,fill=(255,0,0))
im.save(d+out+'.jpg',quality=88)
