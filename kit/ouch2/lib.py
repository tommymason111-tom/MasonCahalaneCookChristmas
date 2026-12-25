import numpy as np, subprocess, os
from PIL import Image, ImageDraw
SR = 44100; R = os.path.dirname(os.path.abspath(__file__))
def load(f, sr=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def rms(a, w): n = len(a)//w; return np.sqrt((a[:n*w].reshape(n,w)**2).mean(1)+1e-12)
def spec(a, n=1024, hop=256):
    w = np.hanning(n); k = max(1,(len(a)-n)//hop+1); return np.abs(np.stack([np.fft.rfft(a[i*hop:i*hop+n]*w) for i in range(k)],1))
def picture(items, out, W=900, h=150, fmax=11000):
    im = Image.new('RGB',(W,(h+16)*len(items)),(15,15,20)); d = ImageDraw.Draw(im)
    for r,(name,a,sr) in enumerate(items):
        S = spec(np.pad(a,(0,max(0,1024-len(a)))),1024,max(32,len(a)//W)); db = 20*np.log10(S+1e-6); db -= db.max(); top = int(fmax/(sr/2)*S.shape[0]); y = np.geomspace(3,max(4,top-1),h).astype(int); g = np.clip((db[y][::-1]+60)/60,0,1)
        c = np.stack([g**.6*255,g**1.4*230,(1-g)*g*380],2).clip(0,255).astype(np.uint8); I = Image.fromarray(c).resize((W,h)); im.paste(I,(0,r*(h+16)+16)); d.text((4,r*(h+16)+2),f'{name}  {len(a)/sr:.2f}s  (100 Hz at the bottom up to {fmax})',fill=(230,230,230))
    im.save(out)
def pitch(b, sr=SR, lo=70, hi=1600):
    P=[]
    for i in range(0,len(b)-2048,1024):
        x=b[i:i+2048]
        if np.sqrt(np.mean(x**2))<0.05: continue
        x=x-x.mean(); F=np.fft.rfft(x,4096); c=np.fft.irfft(F*np.conj(F))[:2048]; a0,b0=int(sr/hi),int(sr/lo); k=a0+np.argmax(c[a0:b0])
        if c[k]>0.4*c[0]: P.append((i/sr,sr/k))
    return P
