import sys, subprocess, re, os
D=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[D+'/py',D]
from lines import L
from pocketsphinx import Decoder, get_model_path
import numpy as np
for n in L:
    a=subprocess.run(['ffmpeg','-v','error','-i',f'{D}/raw/{n}.mp3','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    w=re.sub(r"\[.*?\]","",L[n]).lower(); w=re.sub(r"[^a-z' ]"," ",w).split(); d=Decoder(samprate=16000,loglevel='FATAL')
    w=[x if d.lookup_word(x) else None for x in w]; miss=w.count(None); w=[x for x in w if x]
    try:
        d.set_align_text(' '.join(w)); d.start_utt(); d.process_raw(a,full_utt=True); d.end_utt(); s=[(x.word,x.start_frame/100,x.end_frame/100) for x in d.seg() if not x.word.startswith('<') and not x.word.startswith('[')]
        lo=min((e-b for _,b,e in s),default=0); print(n,'len',round(len(a)/32000,2),'words',len(s),'/',len(w),'from',s[0][1],'to',s[-1][2],'unknown',miss,'thinnest',round(lo,2))
    except Exception as e: print(n,'could not line up',str(e)[:60])
    d=Decoder(samprate=16000,loglevel='FATAL'); d.start_utt(); d.process_raw(a,full_utt=True); d.end_utt(); print('    heard:', d.hyp().hypstr if d.hyp() else None)
