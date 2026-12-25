import re
R=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
def do(p,f):
    s=open(p).read(); L=R.findall(s); assert len(L)==1,(p,len(L)); s=R.sub(lambda m:f(m[1],m[2]),s); open(p,'w').write(s)
def surf(a,b):
    l=b.split('\n'); assert l[0].startswith('export async function ready'); return l[0]+'\n'+a
do('js/surfaces.js',surf)
def th(a,b):
    x="import { sharper, unzip } from './sharper.js';"; assert a.startswith(x) and b.startswith(x); return b.rstrip('\n')+'\n'+a[len(x)+1:]
do('js/things.js',th)
def mn(a,b):
    x="let under = null, ice = null;"; i=a.index(x); assert b.rstrip().endswith('spawnGuard.loose = loose;')
    return b.rstrip('\n')+'\nawait step(); '+a[i:]
do('js/xmas/main.js',mn)
