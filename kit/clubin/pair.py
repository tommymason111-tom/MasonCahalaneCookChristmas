import sys; from PIL import Image, ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
which,src,out=sys.argv[1:4]; W=int(sys.argv[4]) if len(sys.argv)>4 else 1000
crop=[float(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else None
a=Image.open(f'{S}/photos/club_{which}.webp').convert('RGB'); b=Image.open(src).convert('RGB').resize(a.size,Image.LANCZOS)
if crop: c=[int(crop[0]*a.width),int(crop[1]*a.height),int(crop[2]*a.width),int(crop[3]*a.height)]; a=a.crop(c); b=b.crop(c)
H=round(a.height*W/a.width); a=a.resize((W,H),Image.LANCZOS); b=b.resize((W,H),Image.LANCZOS)
if W<=900: s=Image.new('RGB',(W*2+8,H),(255,255,255)); s.paste(a,(0,0)); s.paste(b,(W+8,0))
else: s=Image.new('RGB',(W,H*2+8),(255,255,255)); s.paste(a,(0,0)); s.paste(b,(0,H+8))
s.save(out,quality=90)
