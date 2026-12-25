# unpic.py out.jpg logs... : the pictures a run handed back, a column for each
import sys,json,base64,io; from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/furn/'; out,*L=sys.argv[1:]; rows=[]
for f in L:
    t=open(S+f+'.log').read(); i=t.find('run: ')
    if i<0: print(f,t[:600]); continue
    r=json.JSONDecoder().raw_decode(t[i+5:])[0]; p=r.pop('p'); print(f,json.dumps(r)[:900]); rows.append({k:Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))) for k,v in p.items() if v})
ks=list(dict.fromkeys(k for r in rows for k in r)); w,h=next(iter(rows[0].values())).size
if len(rows)==1: n=3; P=Image.new('RGB',((w+3)*n,(h+3)*-(-len(ks)//n)),'white'); [P.paste(rows[0][k],(j%n*(w+3),j//n*(h+3))) for j,k in enumerate(ks)]
else:
    P=Image.new('RGB',((w+3)*len(rows),(h+3)*len(ks)),'white')
    for x,r in enumerate(rows):
        for y,k in enumerate(ks):
            if k in r: P.paste(r[k],(x*(w+3),y*(h+3)))
P.save(S+out,quality=86); print(ks)
