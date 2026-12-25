# aheadf.py FOLDER [fix] : every file js/ready.js says to fetch ahead, against the file's own fingerprint and version.json's. fix: only assets/things/cars.*
import re,hashlib,os,sys,json
os.chdir(sys.argv[1]); t=open('js/ready.js').read(); V=json.load(open('version.json'))['assets']; bad=0; L=sorted(set(re.findall(r'\./?([\w./-]+)\?v=([0-9a-f]+)',t))); kinds={}
for f,v in L:
    b=open(f,'rb').read(); k=[h for h in('sha256','sha1','md5') if getattr(hashlib,h)(b).hexdigest().startswith(v)]; kinds[k[0] if k else 'wrong']=kinds.get(k[0] if k else 'wrong',0)+1
    if k and V.get(f,v)==v: continue
    bad+=1; n=V.get(f) or hashlib.sha1(b).hexdigest()[:len(v)]; assert hashlib.sha1(b).hexdigest().startswith(n) or hashlib.sha256(b).hexdigest().startswith(n); print('OLD',f,v,'now',n)
    if 'fix' in sys.argv and f.startswith('assets/things/cars.'): t=t.replace(f+'?v='+v,f+'?v='+n)
if 'fix' in sys.argv: open('js/ready.js','w').write(t)
print(len(L),'listed,',bad,'wrong',kinds)
