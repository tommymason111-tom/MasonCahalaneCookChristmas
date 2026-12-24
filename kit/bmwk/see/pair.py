import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bmwk/shots/see_'
pre, names, out = sys.argv[1], sys.argv[2].split(','), sys.argv[3]; W=int(sys.argv[4]) if len(sys.argv)>4 else 800; rows=[]
for n in names:
    a=[Image.open(f'{S}{pre}_{n}_{v}.jpg').convert('RGB') for v in ('old','new')]; a=[i.resize((W, round(i.height*W/i.width)), Image.LANCZOS) for i in a]; r=Image.new('RGB',(W*2+6,a[0].height+6)); r.paste(a[0],(0,0)); r.paste(a[1],(W+6,0)); rows.append(r)
o=Image.new('RGB',(W*2+6,sum(r.height for r in rows))); y=0
for r in rows: o.paste(r,(0,y)); y+=r.height
o.save(out,quality=90)
