import sys, numpy as np, astc_encoder as A
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
import gzip
for n in ('c','n'):
    im=np.array(Image.open(f'{S}/t/xpark/assets/things/scooter_{n}.webp').convert('RGBA')); H,W=im.shape[:2]
    for b in (6,8):
        cfg=A.ASTCConfig(A.ASTCProfile.LDR,b,b,1,60); ctx=A.ASTCContext(cfg); sw=A.ASTCSwizzle.from_str('RGBA')
        I=A.ASTCImage(A.ASTCType.U8,W,H); I.data=im.tobytes(); d=ctx.compress(I,sw); O=A.ASTCImage(A.ASTCType.U8,W,H); ctx.decompress(d,O,sw); o=np.frombuffer(O.data,'u1').reshape(H,W,4)
        e=np.abs(o[...,:3].astype(int)-im[...,:3]); print(n,b,'raw',len(d),'gz',len(gzip.compress(d,9)),'psnr %.1f'%(10*np.log10(255**2/((e.astype(float)**2).mean()))),'worst 1%%: %d'%np.percentile(e,99)); 
        if n=='c': Image.fromarray(o[0:512,500:1200,:3]).save(f'{S}/scw/pics/q{b}.png')
