import json,sys,re
from PIL import Image, ImageDraw
id=sys.argv[1]; d=json.load(open(f'pts_{id}.json')); H=d['h']
ys=[float(x) for x in sys.argv[2].split(',')]
S=300; W=Image.new('RGB',(S*len(ys),2*S),'white'); D=ImageDraw.Draw(W)
def cls(n):
  if n.startswith('skirt'): return (255,60,60)
  if re.match('lLeg|shin|knee|patella|ankleRoll',n): return (40,200,40)
  if re.match('uLeg|thigh',n): return (40,90,255)
  if re.match('pelvis|hip',n): return (240,200,0)
  return (150,150,150)
for k,y in enumerate(ys):
  for p in d['pts']:
    if abs(p[1]-y)>0.008: continue
    X=k*S+S/2+p[0]*S/0.5; Y=S/2-p[2]*S/0.5
    D.rectangle([X-1,Y-1,X+1,Y+1],fill=tuple(p[3:6]))
    D.rectangle([X-1,Y-1+S,X+1,Y+1+S],fill=cls(p[6]))
  D.text((k*S+4,4),f'y={y}',fill=(0,0,0))
W.save(f'slice_{id}.png'); print(f'slice_{id}.png')
