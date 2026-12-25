import re
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/round/'
pat=re.compile(r"<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/t-next\n",re.S)
p=R+'js/early.js'; s=open(p,encoding='utf8').read(); C=pat.findall(s); assert len(C)==2
k=[0]
def f(m):
    k[0]+=1
    if k[0]==1: return m.group(1)+m.group(2)
    t=m.group(2); a="export async function early(o, pics = [], on = () => true) {\n  if (!await shaders(o, on)) return; const { renderer, scene } = G;\n"; assert t.count(a)==1
    return t.replace(a,m.group(1))
s=pat.sub(f,s); open(p,'w',encoding='utf8').write(s)
p=R+'js/xmas/hero/hero.js'; s=open(p,encoding='utf8').read(); C=pat.findall(s); assert len(C)==1
def g(m):
    t=m.group(2); a="await shaders(o, () => !this.dead); if"; assert t.count(a)==1; return t.replace(a,"await shaders(o, () => !this.dead, this.wanted); if")
s=pat.sub(g,s); open(p,'w',encoding='utf8').write(s)
