# what a listener that only knows words makes of each clip: how many of the line's words it finds. (it's an old listener with an American ear, so a low score's only a reason to look)
import sys, subprocess, re, os, json, difflib
D=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[D+'/../nar/py']
from pocketsphinx import Decoder
from concurrent.futures import ProcessPoolExecutor
def one(i):
    a=subprocess.run(['ffmpeg','-v','error','-i',f"{D}/cut/{i['n']}.mp3",'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    w0=re.sub(r"[^a-z' ]"," ",i['say'].lower().replace('-',' ')).split(); d=Decoder(samprate=16000,loglevel='FATAL'); w=[x for x in w0 if d.lookup_word(x)]; al=None
    try: d.set_align_text(' '.join(w)); d.start_utt(); d.process_raw(a,full_utt=True); d.end_utt(); s=[(x.word,x.start_frame/100,x.end_frame/100) for x in d.seg() if x.word[0] not in '<[']; al=[len(s),len(w),round(s[0][1],2),round(len(a)/32000-s[-1][2],2),round(sum(e-b<.05 for _,b,e in s)/len(s),2)]
    except Exception as e: pass
    d=Decoder(samprate=16000,loglevel='FATAL'); d.start_utt(); d.process_raw(a,full_utt=True); d.end_utt(); h=(d.hyp().hypstr if d.hyp() else '').lower()
    a1,b1=''.join(w0),h.replace(' ',''); return i['n'],al,round(difflib.SequenceMatcher(None,a1,b1).ratio(),2),i['say'],h
if __name__=='__main__':
    I=[json.loads(l) for l in open(D+'/clips.txt')]; done=json.load(open(D+'/heard.json')) if os.path.exists(D+'/heard.json') else {}
    todo=[i for i in I if i['n'] not in done][:int(sys.argv[1])]
    with ProcessPoolExecutor(3) as P:
        for r in P.map(one,todo,chunksize=2):
            done[r[0]]=r[1:]
            if len(done)%20==0: json.dump(done,open(D+'/heard.json','w'))
    json.dump(done,open(D+'/heard.json','w')); print(len(done),'of',len(I))
    for n,(al,m,say,h) in done.items():
        if al is None or al[0]<al[1] or m<float(sys.argv[2]): print(n,al,m,'|',say,'|',h)
