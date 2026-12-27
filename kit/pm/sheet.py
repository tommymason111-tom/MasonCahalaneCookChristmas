import sys,glob
from PIL import Image
F=sorted(glob.glob(sys.argv[1]+'_*.png')); F=[f for f in F if not f.endswith('_1_title.png')] if len(sys.argv)<4 else F
I=[Image.open(f).convert('RGB') for f in F]; o=Image.new('RGB',(sum(i.width//2+10 for i in I),I[0].height//2),'#888'); x=0
for i in I: j=i.resize((i.width//2,i.height//2),Image.LANCZOS); o.paste(j,(x,0)); x+=j.width+10
o.save(sys.argv[2]); print(o.size)
