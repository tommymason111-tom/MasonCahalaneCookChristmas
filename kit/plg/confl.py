import re,sys
def blocks(p):
    s=open(p).read(); return s, list(re.finditer(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', s, re.S))
def solve(p, picks):
    s,B=blocks(p); assert len(B)==len(picks),(p,len(B)); out='';at=0
    for b,k in zip(B,picks):
        out+=s[at:b.start()]+(b.group(1) if k=='T' else b.group(2) if k=='M' else k(b.group(1),b.group(2))); at=b.end()
    open(p,'w').write(out+s[at:])
