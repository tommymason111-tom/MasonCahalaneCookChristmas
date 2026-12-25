import json, subprocess, numpy as np, os
S=16000
for l in open('ids.txt'):
    i,n=l.split(); f=f'prev/{i}.mp3'; j=json.load(open(f'prev/{i}.json'))
    if not os.path.exists(f) or os.path.getsize(f)<2000: print(n,'no preview',str(j)[:120]); continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(S),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    P=[]
    for k in range(0,len(a)-1024,512):
        x=a[k:k+1024]
        if np.sqrt(np.mean(x**2))<0.03: continue
        x=x-x.mean(); c=np.correlate(x,x,'full')[1023:]; lo,hi=S//420,S//65; q=lo+np.argmax(c[lo:hi])
        if c[q]>0.45*c[0]: P.append(S/q)
    P=np.array(P); print(f"{n:14s} {j.get('gender')} {j.get('age')} rate {j.get('rate')} cat {j.get('category')} notice {j.get('notice_period')} pitch {np.median(P):.0f} swing {np.percentile(P,10):.0f}-{np.percentile(P,90):.0f} len {len(a)/S:.0f}s used {j.get('usage_character_count_1y')} | {j.get('locale')} {str(j.get('descriptive'))}")
