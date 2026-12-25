import re,sys
from PIL import Image,ImageDraw
import math
s=open('map.svg').read(); w,h=map(int,re.search(r'width="(\d+)" height="(\d+)"',s).groups()); im=Image.new('RGB',(w,h),'#dfe8d8'); d=ImageDraw.Draw(im,'RGBA')
def col(c,a=255):
    c=c.lstrip('#'); c=''.join(x*2 for x in c) if len(c)==3 else c; n={'red':'ff0000'}.get(c,c); return tuple(int(n[i:i+2],16) for i in (0,2,4))+(a,)
for l in s.split('\n')[1:]:
    if l.startswith('<rect'):
        x,y,a,b=[float(v) for v in re.search(r'x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"',l).groups()]; d.rectangle([x,y,x+a,y+b],fill=col(re.search(r'fill="([^"]+)"',l)[1]))
    elif l.startswith('<polyline'):
        P=[tuple(map(float,p.split(','))) for p in re.search(r'points="([^"]+)"',l)[1].split()]; W=float(re.search(r'stroke-width="([^"]+)"',l)[1]); d.line(P,fill=col(re.search(r'stroke="([^"]+)"',l)[1],128 if W>2 else 255),width=max(1,round(W)))
        m=re.search(r'<text x="([^"]+)" y="([^"]+)"[^>]*>(\d+)',l)
        if m: d.text((float(m[1]),float(m[2])),m[3],fill=(0,60,200,255))
    elif l.startswith('<text'):
        m=re.search(r'<text x="([^"]+)" y="([^"]+)"[^>]*>(\d+)',l); d.text((float(m[1]),float(m[2])),m[3],fill=(0,60,200,255))
    elif l.startswith('<g'):
        x,y,a=map(float,re.search(r'translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)',l).groups()); R=re.findall(r'x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)" fill="([^"]+)"',l); c,q=math.cos(math.radians(a)),math.sin(math.radians(a))
        for r in R:
            X,Y,A,B=map(float,r[:4]); d.polygon([(x+u*c-v*q,y+u*q+v*c) for u,v in ((X,Y),(X+A,Y),(X+A,Y+B),(X,Y+B))],fill=col(r[4]))
    elif l.startswith('<circle'):
        x,y=map(float,re.search(r'cx="([^"]+)" cy="([^"]+)"',l).groups()); d.ellipse([x-3,y-3,x+3,y+3],fill=(255,0,0,255))
im.save('map.png')
