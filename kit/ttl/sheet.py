import sys
from PIL import Image
B=sys.argv[1]+'/'; W=Image.new('RGB',(1700,1000),(52,62,96))
for n,x,y in (('red',10,10),('cog',860,700),('ribbon',10,430),('lights_a',850,430),('green',10,690),('leaf',1340,430)):
    try: a=Image.open(B+n+'.png').convert('RGBA')
    except Exception: continue
    if n=='leaf': a=a.crop((0,0,350,400))
    W.paste(a.convert('RGB') if n=='leaf' else a,(x,y),a)
W.save(sys.argv[2])
