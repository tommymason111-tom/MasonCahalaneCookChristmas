import sys,pickle; S=sys.argv[1]; sys.path.insert(0,S+'/sw/satnav-263/tools/parkmap')
from lay import polys; from shapely.geometry import box; from PIL import Image, ImageDraw
Q=pickle.load(open(S+'/rd/q.pkl','rb')); L=Q['L']; COL=dict(sand=(240,220,150),water=(150,206,223),future=(180,187,84),reeds=(105,182,155),road=(120,120,125),drive=(230,130,120),cars=(150,150,200),lawn=(140,170,60),poolside=(0,150,64),pool=(0,159,227),building=(185,148,111),rough=(200,205,190))
b=box(-110,-60,-70,10); s=14; W,H=int(40*s),int(70*s); im=Image.new('RGB',(W,H),(255,255,255))
for k,g in L.items():
    mk=Image.new('L',(W,H),0); d=ImageDraw.Draw(mk)
    for p in polys(g.intersection(b)):
        T=lambda c:[((x+110)*s,(z+60)*s) for x,z in c]; d.polygon(T(p.exterior.coords),fill=255); [d.polygon(T(r.coords),fill=0) for r in p.interiors]
    im.paste(Image.new('RGB',(W,H),COL[k]),(0,0),mk)
im.save('gap.png')
