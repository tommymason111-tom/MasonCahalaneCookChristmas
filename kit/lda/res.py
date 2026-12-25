import re,sys
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/light/'
def hunks(p,fix):
    s=open(R+p).read(); i=0
    def f(m):
        nonlocal i; r=fix[i](m[1],m[2]); i+=1; return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',f,s,flags=re.S); assert i==len(fix),i; open(R+p,'w').write(s); return s
def one(s,a,b,n=1): assert s.count(a)==n,(a,s.count(a)); return s.replace(a,b)
ml='const most = () => (next ? (typeof slice === \'function\' ? slice() : slice) : '
hunks('js/pace.js',[lambda a,b: one(a, ml+'bit);', ml+"typeof bit === 'function' ? bit() : bit);")])
def imp(a,b): return one(a,"import { inHand } from '../spare.js';\n","import { inHand } from '../spare.js'; import { shapeSoon } from './moves.js';\n")
def gr(a,b):
    a=a.rstrip('\n'); t=b.split('\n',1)[1]
    return a+'\n'+t
s=hunks('js/xmas/main.js',[imp,gr])
# our calmly (the next picture you're stood still in) and theirs (not in the first five seconds) had one name
out=[]
for l in s.split('\n'):
    l=re.sub(r'\bcalmly\(\)','stoodStill()',l); out.append(l)
s='\n'.join(out)
s=one(s,", breath = () => (waiting() && renderer.xr.isPresenting ? calm() : nextFrame()), calmly = async () => {",", stoodStill = async () => {")
open(R+'js/xmas/main.js','w').write(s)
