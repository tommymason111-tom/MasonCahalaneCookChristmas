# ahead.py [fix] : every file js/ready.js says to fetch ahead: is its ?v= the file's own fingerprint?
import re,hashlib,os,sys
os.chdir('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/joina'); t=open('js/ready.js').read(); L=sorted(set(re.findall(r'\./?([\w./-]+)\?v=([0-9a-f]+)',t))); bad=0
for f,v in L:
    if not os.path.exists(f): print('GONE',f); bad+=1; continue
    b=open(f,'rb').read()
    if any(getattr(hashlib,h)(b).hexdigest().startswith(v) for h in('sha256','sha1','md5')): continue
    bad+=1; n=hashlib.sha1(b).hexdigest()[:len(v)]; print('OLD',f,v,'now',n)
    if 'fix' in sys.argv and f.startswith('assets/things/'): t=t.replace(f+'?v='+v,f+'?v='+n)
open('js/ready.js','w').write(t); print(len(L),'listed,',bad,'wrong')
