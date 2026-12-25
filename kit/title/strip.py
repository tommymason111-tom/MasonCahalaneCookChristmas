import sys
from PIL import Image
o=sys.argv[1]; F=sys.argv[2:]; H=1400
I=[Image.open(f).convert('RGB') for f in F]; I=[i.resize((round(i.width*H/i.height),H),Image.LANCZOS) for i in I]
W=Image.new('RGB',(sum(i.width+8 for i in I),H),(120,0,120)); x=0
for i in I: W.paste(i,(x,0)); x+=i.width+8
W.save(o,quality=88)
