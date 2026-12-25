# sheet.py OUT cols W  files... : pictures side by side
import sys; from PIL import Image
o,c,w,*F=sys.argv[1:]; c=int(c); w=int(w); I=[Image.open(f).convert('RGB') for f in F]; h=int(max(i.height*w/i.width for i in I)); s=Image.new('RGB',(c*w,-(-len(I)//c)*h))
for k,i in enumerate(I): s.paste(i.resize((w,int(i.height*w/i.width)),Image.LANCZOS),(k%c*w,k//c*h))
s.save(o,quality=92)
