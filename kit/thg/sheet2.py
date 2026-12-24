# sheet2.py <place> <log>: every picture t_look took, eight across, numbered and named
import re,sys,glob
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/thg/'; pl,log=sys.argv[1:3]; N={}
for l in open(log):
    m=re.match(r'\S+ \S+ (\d+) (.*?) \[(.*?)\] at',l)
    if m: N[int(m[1])]=m[2]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15); K=sorted(N); c=8
for part in range(-(-len(K)//48)):
    k=K[part*48:part*48+48]; G=Image.new('RGB',(c*240,-(-len(k)//c)*240)); d=ImageDraw.Draw(G)
    for j,i in enumerate(k):
        try: m=Image.open(f'{S}out/{pl}_{i}.jpg').resize((240,240))
        except Exception: continue
        G.paste(m,(j%c*240,j//c*240)); d.text((j%c*240+4,j//c*240+3),f'{i} {N[i]}'[:26],font=F,fill='yellow',stroke_width=2,stroke_fill='black')
    G.save(f'{S}out/look_{pl}{part}.jpg',quality=85); print(G.size)
