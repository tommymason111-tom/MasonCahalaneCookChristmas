import sys, subprocess, re, os, json, numpy as np
D=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[D+'/../nar/py']
from pocketsphinx import Decoder
I={}
for l in open(D+'/clips.txt'): i=json.loads(l); I[i['n']]=i
for n in sys.argv[1:]:
    a=subprocess.run(['ffmpeg','-v','error','-i',f"{D}/raw/{n}.mp3",'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout; x=np.frombuffer(a,np.int16)/32768
    e=[np.sqrt(np.mean(x[k:k+1600]**2)) for k in range(0,len(x)-1600,1600)]; m=max(e); print(n,round(len(x)/16000,2),'|',I[n]['say']); print('   ',''.join(' .:-=+*#%@'[min(9,int(v/m*9.9))] for v in e))
    d=Decoder(samprate=16000,loglevel='FATAL'); w=[q for q in re.sub(r"[^a-z' ]"," ",I[n]['say'].lower().replace('-',' ')).split() if d.lookup_word(q)]
    d.set_align_text(' '.join(w)); d.start_utt(); d.process_raw(a,full_utt=True); d.end_utt(); print('    ',' '.join(f"{s.word}@{s.start_frame/100:.2f}-{s.end_frame/100:.2f}" for s in d.seg() if s.word[0] not in '<['))
