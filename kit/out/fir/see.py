import bpy, numpy as np, sys, glob; from PIL import Image
g=lambda l: np.where(l<=0.0031308,l*12.92,1.055*np.maximum(l,1e-9)**(1/2.4)-0.055); out=[]
for f in sys.argv[2:]:
    i=bpy.data.images.load(f); i.colorspace_settings.name='Linear Rec.709'; w,h=i.size; a=np.zeros(w*h*4,'f4'); i.pixels.foreach_get(a); a=a.reshape(h,w,4)[::-1]; c=a[...,:3]*2.2+(1-a[...,3:])*0.5; out.append(Image.fromarray((np.clip(g(c),0,1)*255).astype('u1')))
H=max(o.height for o in out); s=Image.new('RGB',(sum(o.width for o in out),H)); x=0
for o in out: s.paste(o,(x,0)); x+=o.width
s.save(sys.argv[1],quality=90); print(s.size)
