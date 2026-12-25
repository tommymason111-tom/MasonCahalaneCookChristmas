import re
R=re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',re.S)
p='js/xmas/npc.js'; s=open(p).read(); k=[0]
def f(m):
    o,t=m[1],m[2]; k[0]+=1
    if 'porchAsked' in t: a=t.split('\n'); assert 'partyAsked' in a[0] and 'porchAsked' in a[1] and 'partyAsked' in o and 'brawlAsked' in o; return o+a[1]+'\n'
    if 'porch.hurt' in t: return t
    raise SystemExit('? '+t[:300])
s=R.sub(f,s); assert '<<<<<<<' not in s and k[0]==2; open(p,'w').write(s)
