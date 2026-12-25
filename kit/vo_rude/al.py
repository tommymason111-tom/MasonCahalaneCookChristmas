import sys,subprocess,numpy as np
sys.path[:0]=['../nar/py']
from pocketsphinx import Decoder
def al(f,words,a0=0,a1=99):
    a=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout[int(a0*16000)*2:int(a1*16000)*2]
    x=np.frombuffer(a,np.int16).astype(float); w=800; e=np.sqrt((x[:len(x)//w*w].reshape(-1,w)**2).mean(1)); print(''.join(' .:-=+*#%@'[min(9,int(v/e.max()*9.9))] for v in e))
    d=Decoder(samprate=16000,loglevel='FATAL')
    if words: d.set_align_text(words)
    d.start_utt(); d.process_raw(a,full_utt=True); d.end_utt()
    print(f,a0,a1,[(s.word,round(a0+s.start_frame/100,2),round(a0+s.end_frame/100,2)) for s in d.seg()] if d.hyp() else None)
if __name__=='__main__':
    f=sys.argv[1]
    for q in sys.argv[2:]: w,_,r=q.partition('@'); r=[float(v) for v in r.split('-')] if r else []; al(f,w or None,*r)
