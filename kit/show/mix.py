import numpy as np, json, sys, wave, subprocess
from PIL import Image
song=json.load(open('song.json')); parts=json.load(open('parts.json')); SR=48000
L={ 'lost':dict(d=.35,g=.6,p=.5,l=0,s=0,x=0),1:dict(d=.95,g=.95,p=.45,l=.6,s=0,x=0),2:dict(d=1,g=1,p=.7,l=.85,s=.55,x=0),3:dict(d=1,g=1,p=1,l=1,s=1,x=0),4:dict(d=1,g=1,p=1,l=1,s=1.1,x=.6),5:dict(d=1,g=1,p=1,l=1,s=1.2,x=1)}
W=dict(d=.62,g=.42,p=.42,l=.46,s=.62,x=.34)
def up(k):
    b,r=parts[k]; a=np.fromfile('part_%s.f32'%k,dtype=np.float32); n=int(len(a)*SR/r); return np.interp(np.arange(n)*r/SR,np.arange(len(a)),a).astype(np.float32)
P={k:up(k) for k in parts}; U=song['UNIT']; N=int((U*len(song['SONG'])+1.5)*SR)
def lay():
    B={c:np.zeros(N,np.float32) for c in 'dgplsx'}
    for i,ks in enumerate(song['SONG']):
        t=i*U
        for k in ks+['p','p2','x','x2']:
            q=k[0]; at=t+(U/2 if k in('p2','x2') else 0); a=P[q if k in('p2','x2') else k]; j=int(round(at*SR)); n=min(len(a),N-j); B[q][j:j+n]+=a[:n]
    return B
B=lay()
def mix(st): return sum(B[c]*W[c]*L[st][c] for c in B)
def save(a,f):
    w=wave.open(f,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a,-1,1)*32767).astype(np.int16).tobytes()); w.close()
def lufs(f):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; s=o[o.rfind('Summary'):]; g=lambda k:[l.split(':')[1].strip() for l in s.splitlines() if l.strip().startswith(k)]
    return g('I:'),g('LRA:'),g('Peak:')
if __name__=='__main__':
    for st in ['lost',1,2,3,4,5]:
        m=mix(st); f='mix_%s.wav'%st; save(m,f); print(st,'peak %.2f'%np.abs(m).max(),'over1:',int((np.abs(m)>1).sum()),lufs(f))
    m=mix(3)
    for i in range(len(song['SONG'])): 
        q=m[int(i*U*SR):int((i+1)*U*SR)]; S=np.abs(np.fft.rfft(q*np.hanning(len(q))))**2; f=np.fft.rfftfreq(len(q),1/SR); T=S.sum(); b=[(20,90),(90,250),(250,700),(700,2000),(2000,5000),(5000,16000)]; print(i,song['SONG'][i],'rms %.1f'%(10*np.log10((q**2).mean())),' '.join('%d%%'%(100*S[(f>=lo)&(f<hi)].sum()/T) for lo,hi in b))
    # a picture of it
    hop=1200; n=4096; win=np.hanning(n); cols=(len(m)-n)//hop; S=np.stack([np.abs(np.fft.rfft(m[i*hop:i*hop+n]*win)) for i in range(cols)],1); fr=np.geomspace(40,14000,360); idx=np.clip((fr*n/SR).astype(int),0,n//2); D=20*np.log10(S[idx]+1e-3); D=np.clip((D+10)/55,0,1); Image.fromarray((D[::-1]*255).astype(np.uint8)).resize((1900,540)).save('spec.png')
