import sys, os
from PIL import Image, ImageDraw
A=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]; ids=sys.argv[2].split(','); cols=sys.argv[3].split(','); NEW=sys.argv[4] if len(sys.argv)>4 else 'hnew'
S=240; W=150+len(cols)*S; rows=[]
for i in ids:
  BASE=os.environ.get('BASE','hbase')
  for tag in [BASE,NEW]: rows.append((i,tag))
im=Image.new('RGB',(W,24+len(rows)*S),(24,26,32)); g=ImageDraw.Draw(im)
for k,c in enumerate(cols): g.text((150+k*S+6,6),c,fill='white')
for r,(i,tag) in enumerate(rows):
  y=24+r*S; g.text((6,y+8),i,fill='white'); g.text((6,y+24),'2.48.6' if tag==BASE else 'NEW',fill='orange' if tag==BASE else 'lightgreen')
  for k,c in enumerate(cols):
    p=f'{A}/{tag}/{i}_{c}.jpg'
    if os.path.exists(p): im.paste(Image.open(p),(150+k*S,y))
im.save(f'{A}/{out}'); print(out, im.size)
