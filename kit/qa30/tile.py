import json,sys,os,glob,math
from PIL import Image,ImageDraw,ImageFont
d=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 6; tw,th=320,180
man=[]
for f in sorted(glob.glob(d+'/man_*.json')): man+=json.load(open(f))
by={}
seen=set()
for m in man:
  if m.get('file') in seen: continue
  seen.add(m.get('file')); by.setdefault(m['check'],[]).append(m)
try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
except: font=ImageFont.load_default()
for ck,L in by.items():
  per=36
  for pg in range(math.ceil(len(L)/per)):
    LL=L[pg*per:(pg+1)*per]; rows=math.ceil(len(LL)/cols)
    im=Image.new('RGB',(cols*tw,rows*(th+16)),(30,30,30)); dr=ImageDraw.Draw(im)
    for i,m in enumerate(LL):
      p=os.path.join(d,m['file'])
      if not os.path.exists(p): continue
      t=Image.open(p).convert('RGB').resize((tw,th)); x=(i%cols)*tw; y=(i//cols)*(th+16)
      n=0
      if m.get('hmask'):
        hm=Image.open(os.path.join(d,m['hmask'])).convert('RGB').resize((tw,th),Image.NEAREST); px=hm.load(); tp=t.load()
        for yy in range(th):
          for xx in range(tw):
            r,g,b=px[xx,yy]
            if r>230 and g<30 and b>230: n+=1; tp[xx,yy]=(255,0,255)
      im.paste(t,(x,y+16))
      lab=m['label']+((' HOLE%d'%n) if n else '')
      dr.text((x+3,y+1),lab,fill=(255,80,80) if n else (230,230,230),font=font)
    im.save(f"{out}/{ck}_sheet{pg+1}.png")
print('ok',{k:len(v) for k,v in by.items()})
