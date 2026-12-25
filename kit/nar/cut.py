# every clip: silence off the ends, a soft fade, all as loud as each other, one channel, 64 kbit
import subprocess, os, sys, numpy as np, json
D=os.path.dirname(os.path.abspath(__file__)); R=44100
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def lufs(a):
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af','ebur128','-f','null','-'],input=np.concatenate([a,np.zeros(R//2,np.float32)]).astype(np.float32).tobytes(),capture_output=True).stderr.decode(); return float(r.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
def env(a,w=441): n=len(a)//w; return np.sqrt((a[:n*w].reshape(n,w)**2).mean(1)+1e-12)
want={'q':-17.5,'l':-17,'f':-18,'b':-18,'m':-18}
fx={'roar':-13,'blizzard':-19,'lampon':-17,'splat':-15,'bloom':-18,'sledge':-19,'flee':-19,'wood':-24,'bleat':-18,'snort':-19,'through':-18,'rumble':-17,'snowfall':-18,'ice':-19}
info={}
brisk={'f':1.10,'b':1.08,'m':1.07,'q':1.07,'l':1.02}
def close(b,most,keep):
    e=env(b); q=e<e.max()*.03; out=[]; i=0; n=len(q)
    while i<n:
        j=i
        while j<n and q[j]==q[i]: j+=1
        s=b[i*441:j*441]
        if q[i] and i>0 and j<n and (j-i)*.01>most: h=int(keep*R/2); f=np.linspace(1,0,220); s=np.concatenate([s[:h],s[-h:]]) 
        out.append(s); i=j
    out.append(b[n*441:]); return np.concatenate(out)
def tempo(b,k): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af',f'atempo={k}','-f','f32le','-'],input=b.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).copy()
def low(b,f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af',f'highpass=f={f},highpass=f={f}','-f','f32le','-'],input=b.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).copy()      # (rumble too low to hear only eats up the speaker)
def echo(b): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af','apad=pad_dur=1.6,aecho=1:0.9:290|610|980:0.42|0.24|0.12,lowpass=f=7000','-f','f32le','-'],input=b.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).copy()
for f in sorted(os.listdir(D+'/raw')):
    n=f[:-4]; x=n.startswith('x_'); k=n[2:] if x else n; a=rd(f'{D}/raw/{f}'); e=env(a); pk=e.max(); th=max(pk*(0.012 if x else 0.02),1e-4); on=np.where(e>th)[0]; i0=max(0,(on[0]-(1 if x else 3))*441); i1=min(len(a),(on[-1]+(14 if x else 8))*441); 
    if k=='wood': i0,i1=0,len(a)
    b=low(a-a.mean(),45 if x else 75)[i0:i1]; T=fx[k] if x else want[n[0]]; b=b if x else tempo(close(b,.60 if n[0]=='l' else .34,.46 if n[0]=='l' else .24),brisk[n[0]]); b=echo(b) if k=='roar' else b; b=b.copy(); fi=int(R*(1.4 if k=='wood' else .004)); fo=int(R*(1.4 if k=='wood' else .25 if x else .05)); fo=min(fo,len(b)//2)
    b[:fi]*=np.sin(np.linspace(0,np.pi/2,fi)); b[-fo:]*=np.cos(np.linspace(0,np.pi/2,fo)); 
    for _ in range(3):
        try: L=lufs(b if len(b)>R*.6 else np.tile(b,4))
        except Exception: L=20*np.log10(np.sqrt((b**2).mean())+1e-9)
        if not -60<L<5: L=20*np.log10(np.sqrt((b**2).mean())+1e-9)
        b=b*10**((T-L)/20); lim=.84; m=np.abs(b)>lim*.8; b=np.where(m,np.sign(b)*(lim*.8+lim*.2*np.tanh((np.abs(b)-lim*.8)/(lim*.2))),b).astype(np.float32)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','-map_metadata','-1','-id3v2_version','0','-write_xing','1',f'{D}/out/{k}.mp3'],input=b.tobytes())
    gaps=''; info[k]=[round(len(a)/R,2),round(len(b)/R,2),round(i0/R,2),round(L,1),round(float(np.abs(b).max()),2),os.path.getsize(f'{D}/out/{k}.mp3')]
for k,v in info.items(): print(k,*v)
print('total',sum(v[5] for v in info.values()), 'secs', round(sum(v[1] for v in info.values()),1))
