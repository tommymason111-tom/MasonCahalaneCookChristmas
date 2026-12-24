import sys
from PIL import Image
fs=sys.argv[3:]; c=int(sys.argv[2]); w=480; h=360
W=Image.new('RGB',(w*c,h*((len(fs)+c-1)//c)))
for n,f in enumerate(fs): W.paste(Image.open(f).resize((w,h)),((n%c)*w,(n//c)*h))
W.save(sys.argv[1])
