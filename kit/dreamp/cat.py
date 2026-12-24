import sys; from PIL import Image
# cat.py out.jpg width a.jpg b.jpg .. : stacked
o,w=sys.argv[1],int(sys.argv[2]); I=[Image.open(f).convert('RGB') for f in sys.argv[3:]]; I=[i.resize((w,int(i.height*w/i.width)),Image.LANCZOS) for i in I]; H=sum(i.height for i in I); O=Image.new('RGB',(w,H)); y=0
for i in I: O.paste(i,(0,y)); y+=i.height
O.save(o,quality=90)
