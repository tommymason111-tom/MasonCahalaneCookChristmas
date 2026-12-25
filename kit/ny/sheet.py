import sys
from PIL import Image
o=sys.argv[1]; c=int(sys.argv[2]); w=int(sys.argv[3]); fs=sys.argv[4:]; ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((w,round(i.height*w/i.width))) for i in ims]; h=max(i.height for i in ims); W=Image.new('RGB',(c*w,h*((len(ims)+c-1)//c)))
for k,i in enumerate(ims): W.paste(i,(k%c*w,k//c*h))
W.save(o,quality=90)
