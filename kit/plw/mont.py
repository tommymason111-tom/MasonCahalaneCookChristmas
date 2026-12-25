import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; H=int(sys.argv[2]); fs=sys.argv[3:]; ims=[]
for f in fs:
    try: i=Image.open(f).convert('RGB')
    except Exception as e: i=Image.new('RGB',(390,844),(80,0,0))
    i=i.resize((round(i.width*H/i.height),H)); ImageDraw.Draw(i).text((4,4),f.replace('pl_','').replace('.png',''),fill=(255,255,0)); ims.append(i)
W=sum(i.width for i in ims); m=Image.new('RGB',(W,H)); x=0
for i in ims: m.paste(i,(x,0)); x+=i.width
m.save(out)
