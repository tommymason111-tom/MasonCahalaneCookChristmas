import sys; from PIL import Image
o,w,c,*f=sys.argv[1:]; w=int(w); c=int(c); I=[Image.open(x).convert('RGB') for x in f]; I=[i.resize((w,round(i.height*w/i.width))) for i in I]; h=max(i.height for i in I); r=-(-len(I)//c); s=Image.new('RGB',(w*c,h*r)); [s.paste(i,((k%c)*w,(k//c)*h)) for k,i in enumerate(I)]; s.save(o,quality=88)
