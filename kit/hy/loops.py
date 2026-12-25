# loops.py FILE from-to [from-to…]: "for (const x of ARR) {" and "const [a, b] = ARR;" on those lines, written as counted loops / plain reads (ARR: names and dots only; you say they're arrays)
import re,sys
p=sys.argv[1];L=open(p).read().split('\n');R=[]
for a in sys.argv[2:]:
    x,_,y=a.partition('-');R+=range(int(x)-1,int(y or x))
n=0;left=[]
used=set(re.findall(r'\b_[ijn]\d+\b','\n'.join(L)))
def name():
    global n
    n+=1
    while '_i%d'%n in used: n+=1
    return n
E=r'((?:this|[A-Za-z_$][\w$]*)(?:\.[A-Za-z_$][\w$]*|\[\w+\])*)'
for i in [r for r in R if r < len(L)]:
    s=L[i]
    def f(m):
        k=name();return f'for (let _i{k} = 0, _n{k} = {m[2]}; _i{k} < _n{k}.length; _i{k}++) {{ const {m[1]} = _n{k}[_i{k}];'
    s=re.sub(r'for \(const (\w+) of '+E+r'\) \{',f,s)
    def g(m):
        out=[];
        for k,v in enumerate(m[2].split(',')):
            v=v.strip()
            if v: out.append(f'{v} = {m[3]}[{k}]')
        return m[1]+', '.join(out)
    s=re.sub(r'((?:const|let) |, )\[([\w, ]+)\] = '+E+r'(?=[;,])',g,s)
    if re.search(r'for \(const .* of ',s): left.append(i+1)
    L[i]=s
open(p,'w').write('\n'.join(L));print(p,'loops',n,'left on lines',left)
