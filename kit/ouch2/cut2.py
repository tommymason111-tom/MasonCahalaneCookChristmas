# the yelps cut out of what came back: name: (from, start, end, what's done to it)
from lib import *
import shutil, sys
def wob(b, hz, depth, grow=0., am=0.):      # a wobble: the pitch up and down by so much, so many times a second (grow: seconds till it's all there), and the loudness with it (am)
    n = len(b); t = np.arange(n)/SR; k = np.minimum(1, t/grow) if grow else 1; r = 1+depth*k*np.sin(2*np.pi*hz*t); p = np.cumsum(r); p = p/p[-1]*(n-2); y = np.interp(p, np.arange(n), b)
    if am: s = (.5+.5*np.sin(2*np.pi*hz*t))**.7; y = y*(1-am*k*(1-s))
    return y
def slide(b, a, z):      # sliding from a times its pitch to z times
    n = len(b); r = np.linspace(a, z, n); p = np.cumsum(r); m = int(n*n/p[-1]) if False else n; p = p*((n-2)/p[-1]); return np.interp(p, np.arange(n), b)
C = {
 'm_yelp1': ('m_yelp',0,.82), 'm_yelp2': ('m_yelp',1.02,2.16), 'm_yelp3': ('m_yelp',2.24,2.56), 'm_yelp4': ('m_yelp',2.82,3.2), 'm_gasp1': ('m_gasp',0,.95), 'm_shriek1': ('m_shriek',1.18,2.0,lambda b: wob(b,7.5,.03)), 'm_ow3': ('m_ow2',0,.9),
 'm_long1': ('m_long',0,2.4,lambda b: wob(b,5.2,.018,1.2)), 'm_long2': ('m_ow',.30,2.36,lambda b: wob(b,6,.02,1.)), 'm_blurgh1': ('m_bl1',0,.9), 'm_blurgh2': ('m_bl2',0,.96), 'm_oof3': ('m_oof',0,.385), 'm_oof4': ('m_oof',1.2,1.96), 'm_oof5': ('m_oof',0,1.96),
 'm_wah2': ('m_fall',.02,2.68,lambda b: wob(b,6.3,.03,.5)), 'm_wah3': ('m_shriek',0,2.0,lambda b: wob(b,5.6,.022,.4)), 'm_wah4': ('m_opera',0,1.78,lambda b: wob(b,5.8,.035,.35,.35)), 'm_wah5': ('m_bleat',0,1.6,lambda b: wob(b,8.6,.03,.08,.78)),
 'm_groan3': ('m_swan',0,2.4,lambda b: wob(b,4.6,.016,.8)), 'm_groan4': ('m_whim',0,1.66), 'm_up2': ('m_up',.02,2.1),
 'w_yelp1': ('w_yelp',0,.30), 'w_yelp2': ('w_yelp',.62,.86), 'w_yelp3': ('w_yelp',1.15,1.58), 'w_yelp4': ('w_yelp',1.83,2.2), 'w_yelp5': ('w_yelp',2.5,3.3), 'w_gasp1': ('w_gasp',.1,.74), 'w_gasp2': ('w_gasp',.93,1.62), 'w_shriek1': ('w_shriek',1.5,2.2,lambda b: wob(b,8,.028)), 'w_ow3': ('w_ow',0,.58), 'w_ow4': ('w_ow',.9,2.18),
 'w_oof3': ('w_oof2',.55,.92), 'w_oof4': ('w_oof',.2,.95,lambda b: slide(b,1.14,.8)*np.linspace(1,.15,len(b))), 'w_long1': ('w_long',0,2.3,lambda b: wob(b,5.2,.018,1.2)), 'w_blurgh1': ('w_bl1',0,.9), 'w_blurgh2': ('w_bl2',0,.96),
 'w_wah2': ('w_shriek',.27,2.2,lambda b: wob(b,6.2,.026,.4)), 'w_wah3': ('w_opera',0,2.16), 'w_wah4': ('w_fall',.98,2.3,lambda b: wob(b,6.5,.03,.3)), 'w_wah5': ('w_fall',1.05,2.3,lambda b: wob(b,9,.032,.05,.8)),
 'w_groan3': ('w_swan',0,2.8,lambda b: wob(np.interp(np.arange(0,len(b)-1,1.28),np.arange(len(b)),b),5,.016,.7)), 'w_groan4': ('w_oof',.2,2.18,lambda b: wob(b,5,.02,.6)), 'w_groan5': ('w_whim',0,1.52), 'w_up2': ('w_up',.08,2.32),
 'n_ooh1': ('n_ooh',0,1.05), 'n_ooh2': ('n_ooh',1.8,2.68), 'n_ooh3': ('n_up',0,.54), 'n_ooh4': ('n_up',1.12,1.68), 'n_ooh5': ('n_up',.55,1.06), 'n_whee1': ('n_whee',0,2.06), 'n_up1': ('n_up',0,1.68),
}
os.makedirs(R+'/cut', exist_ok=True); tot = 0; secs = 0; pics = []; only = sys.argv[1:]
for name, (src, a, z, *fx) in C.items():
    if only and not any(name.startswith(o) for o in only): continue
    x = load(f'{R}/raw/{src}.mp3').astype(float); b = x[int(a*SR):int(z*SR)]; e = rms(b,220); on = np.where(e > e.max()*.04)[0]; s = max(0, on[0]*220-60); t = min(len(b), on[-1]*220+1200); b = b[s:t]
    if fx: b = fx[0](b)
    r = np.sqrt(np.mean(np.sort(b**2)[len(b)//3:])); want = .13 if name[0] == 'n' else .16; b = b*(want/r); b = np.tanh(b*.9)/.9 if np.abs(b).max() > .95 else b; b = np.clip(b,-.97,.97); n = min(180,len(b)); b[:n] *= np.linspace(0,1,n); m = min(int(.05*SR), len(b)//5); b[-m:] *= np.linspace(1,0,m)
    P = pitch(b); p = [q for _,q in P]; g = rms(b, max(1,len(b)//16))[:16]; f = R+'/cut/'+name+'.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','32000','-b:a','48k',f],input=b.astype(np.float32).tobytes()); k = os.path.getsize(f); tot += k; secs += len(b)/SR; y = load(f)
    print(f'{name:10s} {len(b)/SR:.2f}s {k/1024:4.1f}K peak {np.abs(y).max():.2f} loud {20*np.log10(np.sqrt((y**2).mean())):.0f} pitch {np.median(p) if p else 0:4.0f} ({min(p,default=0):.0f}-{max(p,default=0):.0f}) shape', *[int(v*100) for v in g]); pics.append((name, y, SR))
print(len(pics), 'clips', f'{secs:.1f}s', f'{tot/1024:.0f} KB')
if '-p' in os.environ.get('PIC',''): 
    for i in range(0,len(pics),12): picture(pics[i:i+12], f'{R}/c{i//12}.png', W=800, h=80, fmax=9000)
