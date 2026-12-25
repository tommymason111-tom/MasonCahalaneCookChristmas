import json,re,sys
S=__file__.rsplit('/',2)[0]; src=S+'/t/sky2/js/xmas/stars.js'; import subprocess; s=subprocess.check_output(['git','-C',S+'/t/sky2','show','HEAD:js/xmas/stars.js'],text=True)
Z=2; G=json.load(open('gran.json')); M=json.load(open('max.json'))
def j2(t):
    q=t.split(); return ' '.join(str(round(float(v)*Z)) if i%3<2 else v for i,v in enumerate(q))
def p2(t): return ' '.join(str(round(float(v)*Z)) for v in t.split())
exec(open('who.py').read())
a=s.index("  { id: 'max',"); b=s.index("\n];",a); s=s[:a]+MAX+'\n\n'+GRAN+s[b:]
open(sys.argv[1],'w').write(s); print(len(s))
