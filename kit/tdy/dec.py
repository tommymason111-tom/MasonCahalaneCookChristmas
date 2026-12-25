# opened up again and laid beside the picture: do they match, everywhere?
from rd import *; A0=A; import astc_encoder as A; from PIL import Image
now=np.asarray(Image.open(A_+'teddy.webp').convert('RGB')).astype(int) if False else np.asarray(Image.open('w/now.png').convert('RGB')).astype(int)
for q in('lo','hi'):
    h,b,n=rd(A0+f'teddy.{q}.tex')
    for name in('map',):
        for w,hh,o,l in h['maps'][name]['levels'][:2]:
            c=A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB,6,6,1,60)); im=A.ASTCImage(A.ASTCType.U8,w,hh,1); c.decompress(bytes(b[o:o+l]),im,A.ASTCSwizzle.from_str('RGBA')); a=np.frombuffer(im.data,np.uint8).reshape(hh,w,4)[...,:3].astype(int); s=np.asarray(Image.fromarray(now.astype(np.uint8)).resize((w,hh),Image.BOX)).astype(int); d=np.abs(a-s); f=np.load('w/maps.npz')['hit'][::4096//w,::4096//w]>0; print(q,w,hh,'off by',d.mean().round(2),'in the painted places',d[f].mean().round(2),'most',d[f].max())
            Image.fromarray(a.astype(np.uint8)).save(f'w/dec_{q}_{w}.png') if w in(4096,1024) else 0
