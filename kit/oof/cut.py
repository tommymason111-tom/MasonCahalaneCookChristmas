import subprocess, numpy as np, os, sys
R=os.path.dirname(os.path.abspath(__file__)); SR=44100
for f in sorted(os.listdir(R+'/raw')):
    if not f.endswith('.mp3'): continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+'/raw/'+f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    w=441; e=np.array([np.sqrt(np.mean(a[i:i+w]**2)) for i in range(0,len(a)-w,w)]); on=np.where(e>e.max()*0.05)[0]; s=max(0,on[0]*w-441); t=min(len(a),on[-1]*w+w+1300); b=a[s:t]
    # the start (anything over half a second in is dead time), loudness the same for all, ends faded
    r=np.sqrt(np.mean(np.sort(b**2)[len(b)//3:])); b=b*(0.16/r); pk=np.abs(b).max(); b=np.tanh(b*0.9)/0.9 if pk>0.95 else b; b=np.clip(b,-0.97,0.97); n=min(300,len(b)); b[:n]*=np.linspace(0,1,n); m=min(2200,len(b)); b[-m:]*=np.linspace(1,0,m)
    # pitch, in the loud bits
    P=[]
    for i in range(0,len(b)-2048,1024):
        x=b[i:i+2048]; 
        if np.sqrt(np.mean(x**2))<0.08: continue
        x=x-x.mean(); c=np.correlate(x,x,'full')[2047:]; lo,hi=SR//700,SR//70; k=lo+np.argmax(c[lo:hi]); 
        if c[k]>0.35*c[0]: P.append(SR/k)
    g=[int(np.sqrt(np.mean(b[int(j*len(b)/16):int((j+1)*len(b)/16)]**2))*100) for j in range(16)]
    print(f'{f:14s} {len(b)/SR:.2f}s peak {pk:.2f} pitch {np.median(P) if P else 0:.0f} ({min(P,default=0):.0f}-{max(P,default=0):.0f})  shape',*g)
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','32000','-b:a','56k',R+'/cut/'+f],input=b.astype(np.float32).tobytes())
