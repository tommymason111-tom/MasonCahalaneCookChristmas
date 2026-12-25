# five slaps, each on a face (crisp) and on a body (duller, with a thump under it), and what a hard one leaves ringing in the room: one mp3, each at a known place
from lib import *
import sys
rng = np.random.default_rng(7); a = load(R+'/raw/slap_a.mp3')
def filt(x, f):      # f(Hz) -> gain, done by Fourier (zero phase would smear backwards: made minimum phase)
    n = 1 << int(np.ceil(np.log2(len(x)+4096))); fr = np.fft.fftfreq(n,1/SR); g = np.maximum(1e-4, f(np.abs(fr))); c = np.fft.ifft(np.log(g)).real; w = np.zeros(n); w[0]=1; w[1:n//2]=2; w[n//2]=1; H = np.exp(np.fft.fft(c*w)); return np.fft.ifft(np.fft.fft(x,n)*H).real[:len(x)]
hs = lambda f0,db: (lambda f: 10**(db/20*(f*f/(f*f+f0*f0))))          # high shelf
lp = lambda f0,o=2: (lambda f: 1/np.sqrt(1+(f/f0)**(2*o)))
bp = lambda f0,q: (lambda f: 1/np.sqrt(1+(q*((f+1e-9)/f0-f0/(f+1e-9)))**2))
def cut(t, d=.24): s = int(t*SR); b = a[s:s+int(d*SR)].astype(float); return b
def on(b, lvl=.18):      # starts within a thousandth of a second of the hit itself
    k = int(np.argmax(np.abs(b) > np.abs(b).max()*lvl)); s = max(0, k-40); b = b[s:].copy(); b[:30] *= np.linspace(0,1,30)**2; return b
def pad(b, n): return np.pad(b,(0,max(0,n-len(b))))[:n]
def slow(b, r): x = np.arange(0,len(b)-1,r); return np.interp(x,np.arange(len(b)),b)
def fade(b, m): b = b.copy(); b[-m:] *= np.linspace(1,0,m)**2; return b
raw = [on(cut(t)) for t in (.073,1.100,1.667,2.337)]; raw = [b/np.abs(b).max() for b in raw]
n = int(.26*SR); t = np.arange(n)/SR
fing = np.zeros(n); k = int(.007*SR); q = pad(slow(raw[2],.86),n); fing += q; fing[k:] += .7*pad(slow(raw[1],.93),n-k); raw.append(fing/np.abs(fing).max())      # (the fifth: the flat of the hand, then the fingers)
raw = [pad(b,n) for b in raw]; mid = raw[2]
def wet(f0, k):      # the squelch: a few quick wet clicks sliding up as the hand comes off
    x = np.zeros(n)
    for i in range(k):
        s = .004+.05*(i/k)**1.2+rng.uniform(0,.006); m = int(rng.uniform(.006,.012)*SR); u = np.arange(m)/SR; f = f0*(1+.5*i/k)*rng.uniform(.8,1.25); p = np.sin(2*np.pi*(f*u+f*9*u*u))*np.hanning(m)*np.exp(-i/k*1.6); j = int(s*SR); x[j:j+m] += p
    return x
sat = lambda b,g: np.tanh(b*g)/np.tanh(g)
F=[]; B=[]
for i,b in enumerate(raw):
    air = 1 if i in (2,3,4) else .55      # (two of them are nearly all hiss: brought down to where skin is)
    body = pad(slow(mid if i<2 else b, .92+.06*i),n)
    c = b*air + .8*filt(b+.6*body, bp([1500,1250,1750,1350,1100][i],1.1)) + .22*wet([1300,1650,1100,1500,1250][i],7)
    meat = filt(rng.standard_normal(n)*np.exp(-t/[.020,.026,.017,.030,.022][i])*(1-np.exp(-t/.0006)), bp([900,760,1050,820,680][i],.75)); meat /= np.abs(meat).max(); c /= np.abs(c).max()      # (skin and cheek: a quick thick puff of noise under the smack)
    c = c + .42*meat + .13*np.sin(2*np.pi*(210-15*i)*t*(1-.8*t))*np.exp(-t/.018)*(1-np.exp(-t/.0008))
    c = filt(c, hs(7000,-5)); c /= np.abs(c).max(); c = sat(c, 2.4); F.append(fade(c/np.abs(c).max()*.97, 1500))
    f0 = [128,112,140,104,120][i]; th = np.sin(2*np.pi*(f0*t+f0*.9*.03*(1-np.exp(-t/.03))))*np.exp(-t/.055)*(1-np.exp(-t/.0015))
    d = filt(b*air*.7+body, lp([2300,1900,2600,1700,2100][i],2)); d /= np.abs(d).max(); cup = filt(d, bp([620,520,700,460,560][i],1.4)); cup /= np.abs(cup).max()
    m2 = filt(rng.standard_normal(n)*np.exp(-t/[.030,.038,.026,.044,.034][i])*(1-np.exp(-t/.0006)), bp([420,360,480,330,400][i],.8)); m2 /= np.abs(m2).max()
    e = .85*d + .55*cup + .40*m2 + .17*th + .10*wet([800,950,700,900,760][i],5); e /= np.abs(e).max(); e = sat(e, 2.0); B.append(fade(e/np.abs(e).max()*.97, 1500))
# what's left ringing: the slap off the walls (a few early ones), then a bright splash dying away
def tail(src, T, dark, seed):
    r = np.random.default_rng(seed); N = int(.95*SR); u = np.arange(N)/SR; ir = np.zeros(N)
    for s,g in ((.011,.8),(.017,-.6),(.026,.62),(.038,-.5),(.053,.44),(.071,-.36),(.094,.3)): ir[int(s*SR)] += g
    ir += r.standard_normal(N)*.085*np.exp(-u*6.9/T)*(1-np.exp(-u/.018)); M = 1<<17; y = np.fft.irfft(np.fft.rfft(src,M)*np.fft.rfft(ir,M))[:N]
    a1 = filt(y, lp(dark*2.2,1)); b1 = filt(y, lp(dark*.7,1)); w = np.exp(-u/.16); y = a1*w+b1*(1-w); y = filt(y, lambda f: f**2/(f**2+180**2)); return fade(y/np.abs(y).max()*.8, int(.2*SR))
T = [tail(F[2],1.15,3400,1), tail(B[0],1.0,1700,2)]
if __name__ == '__main__':
    gap = int(.06*SR); out=[]; at=[]; p=0
    for b in F+B+T: out += [np.zeros(gap), b]; at.append(p+gap); p += gap+len(b)
    x = np.concatenate(out+[np.zeros(gap)]); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','80k','-compression_level','0',R+'/done/slap.mp3'],input=x.astype(np.float32).tobytes())
    print('starts', [round(k/SR,4) for k in at], 'lasts', [round(len(b)/SR,3) for b in (F[0],B[0],T[0])], os.path.getsize(R+'/done/slap.mp3'), 'bytes', f'{len(x)/SR:.2f}s')
    y = load(R+'/done/slap.mp3'); names = [f'face {i+1}' for i in range(5)]+[f'body {i+1}' for i in range(5)]+['ring face','ring body']; L=[len(b) for b in F+B+T]; items=[]
    print('mp3 starts late by', int(np.argmax(np.abs(y)>.3))-at[0]-int(np.argmax(np.abs(F[0])>.3)), 'samples')
    for nme,k,l in zip(names,at,L):
        b = y[k-200:k+l]; pk=np.abs(b).max(); E=rms(b,44); E=E/E.max(); m=int(np.argmax(E)); first=next(j for j in range(len(E)) if E[j]>.1); f=lambda th: next((j-first for j in range(m,len(E)) if E[j:j+6].max()<th),-1); S=np.abs(np.fft.rfft(b[:8192]*np.exp(-np.arange(min(8192,len(b)))/3000.)[:len(b[:8192])],8192))**2; fr=np.fft.rfftfreq(8192,1/SR); W=[10*np.log10(S[(fr>=lo)&(fr<hi)].sum()/S.sum()+1e-9) for lo,hi in ((60,250),(250,600),(600,1200),(1200,2500),(2500,5000),(5000,10000))]
        print(f'{nme:10s} peak {pk:.2f} rise {m-first} ms, down 10 dB in {f(.316)} ms, 30 dB in {f(.0316)} ms, loudness(100ms) {20*np.log10(np.sqrt((b[:4410]**2).mean())):.1f} dB, middle {(S*fr).sum()/S.sum():.0f} Hz, bands', *[f'{v:.0f}' for v in W]); items.append((nme,b,SR))
    picture(items, R+'/s3.png', W=700, h=80, fmax=14000)
