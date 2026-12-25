import sys; import numpy as np; from PIL import Image
S=sys.argv[1]; lin=lambda v: np.where(v<=0.04045,v/12.92,((v+0.055)/1.055)**2.4); W=np.array([0.2126,0.7152,0.0722])
def reg(l,v,b): a=np.asarray(Image.open(f'{S}/out/pics/{l}_quest_{v}.jpg').convert('RGB'))[b[1]:b[3],b[0]:b[2]].reshape(-1,3)/255; m=np.median(a,0); return m
B={'lawn shade':('garden',(230,620,330,700)),'lawn shade2':('garden',(480,600,660,720)),'lawn sun':('garden',(560,470,640,500)),'drive shade':('drive',(560,600,800,700)),'drive near wall':('drive',(280,470,380,560)),'gravel':('street',(420,640,760,740)),'pave brick front':('street',(20,640,150,740)),'hedge':('drive',(860,360,1080,480))}
for k,(v,b) in B.items():
    r=reg('live',v,b); row=[k]
    for l in sys.argv[2:]:
        m=reg(l,v,b); row.append(f"{l} {tuple(int(x*255) for x in m)} light {float(lin(m)@W/(lin(r)@W)):.2f} looks {float((m@W)/(r@W)):.2f}")
    print(' | '.join(row))
