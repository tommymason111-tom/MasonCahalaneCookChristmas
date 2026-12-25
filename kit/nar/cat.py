import subprocess, sys, os, json, numpy as np
sys.path.insert(0,'.'); from lines import L
D=os.path.dirname(os.path.abspath(__file__)); out=[]; t=0; idx=[]
for n in L:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/raw/{n}.mp3','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16); idx.append((n,t,t+len(a)/16000)); out+= [a,np.zeros(16000,np.int16)]; t+=len(a)/16000+1
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','16000','-ac','1','-i','-','-b:a','64k',f'{D}/stt/all.mp3'],input=np.concatenate(out).tobytes()); json.dump(idx,open(f'{D}/stt/idx.json','w')); print(t)
