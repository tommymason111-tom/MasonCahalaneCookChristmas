from PIL import Image; import numpy as np, sys
from numpy.fft import fft2, ifft2
def L(p,k): return np.asarray(Image.open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/tspic/sway_%s/%s.jpg'%(p,k)).convert('L'),'f4')
def sh(a,b):
    w=np.hanning(a.shape[0])[:,None]*np.hanning(a.shape[1])[None]; A=fft2((a-a.mean())*w); B=fft2((b-b.mean())*w); r=A*np.conj(B); r/=np.abs(r)+1e-3; c=np.abs(ifft2(r)); i=np.unravel_index(c.argmax(),c.shape); return [int((q+n//2)%n-n//2) for q,n in zip(i,c.shape)], float(c.max())
for p in sys.argv[1:]:
    a=L(p,'16'); H,W=a.shape
    for k in ('24','32','36','40','44','48','52','56','60'):
        b=L(p,k); R=[]
        for y in range(60,H-140,80):
            for x in range(120,W-220,80):
                s,q=sh(a[y:y+96,x:x+96],b[y:y+96,x:x+96])
                if q>0.05: R.append(np.hypot(*s))
        R=np.array(R); mm=1000*0.9*2*np.tan(np.radians(24))/H; print(p,k,'patches',len(R),'middle %.0f mm, most (9 in 10 under) %.0f mm'%(np.median(R)*mm,np.percentile(R,90)*mm))
