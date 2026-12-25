import sys,time,gzip
import numpy as np, astc_encoder as A, texture2ddecoder as D
from PIL import Image
sys.path.insert(0,'.')
def enc(px,b,srgb,q):
    h,w=px.shape[:2]; rgba=np.dstack([px,np.full((h,w),255,np.uint8)])
    cx=A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR,b,b,1,q)); return cx.compress(A.ASTCImage(A.ASTCType.U8,w,h,1,rgba.tobytes()),A.ASTCSwizzle.from_str('RGBA'))
f=sys.argv[1]; im=Image.open(f).convert('RGB'); px=np.asarray(im); h,w=px.shape[:2]
if w>1024: px=px[512:1536,512:1536]; h=w=1024
for b in map(int,sys.argv[2].split(',')):
    t=time.time(); d=enc(px,b,'_col' in f,60); o=np.frombuffer(D.decode_astc(d,w,h,b,b),np.uint8).reshape(h,w,4)[:,:,[2,1,0]].astype(float); e=((o-px)**2).mean()
    print(f.split('/')[-1],f'{b}x{b}','%.1fs'%(time.time()-t),'PSNR %.1f'%(10*np.log10(65025/e)),'worst 0.1%% %.0f'%np.percentile(np.abs(o-px),99.9),'MB %.2f gz %.2f'%(len(d)/1e6,len(gzip.compress(d,9))/1e6),flush=True)
