# (settles js/xmas/menu.js: my own version on top, every update of theirs and mine kept once, newest first)
import re
p='js/xmas/menu.js'; s=open(p).read(); R=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
W=re.compile(r"'(\d+\.\d+\.\d+)': '([^']+)'"); N=re.compile(r"^  \['(\d+\.\d+\.\d+)', \[.*\]\],$",re.M)
def side(i): return R.sub(lambda m:m[i],s)
a,b=side(1),side(2); key=lambda v:tuple(map(int,v.split('.')))
wa=dict(W.findall(re.search(r'const GAME_WHEN = \{.*?\}',a)[0])); wb=dict(W.findall(re.search(r'const GAME_WHEN = \{.*?\}',b)[0]))
new=[v for v in wb if v not in wa]; w={**wa,**wb}
a=re.sub(r'const GAME_WHEN = \{.*?\}',lambda m:'const GAME_WHEN = { '+', '.join(f"'{v}': '{w[v]}'" for v in sorted(w,key=key,reverse=True))+' }',a,count=1)
nb={m[1]:m[0] for m in N.finditer(b)}; na=[m[1] for m in N.finditer(a)]
for m in list(N.finditer(a)):
    if m[1] in nb and nb[m[1]]!=m[0]: a=a.replace(m[0],nb[m[1]],1); print('theirs',m[1])
for v in sorted((v for v in nb if v not in na),key=key):
    after=[x for x in na if key(x)<key(v)][0]; line=[m[0] for m in N.finditer(a) if m[1]==after][0]; a=a.replace(line,nb[v]+'\n'+line,1); na=[m[1] for m in N.finditer(a)]; print('note added',v)
assert '<<<<<<<' not in a; open(p,'w').write(a); print('when added',new, 'top', na[:4])
