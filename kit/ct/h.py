import re,ast
s=open('tools/park/clubin_art.py').read(); i=s.index('\nH = {'); j=s.index('\n}\n',i); H=ast.literal_eval(s[i+5:j+2])
def enc(v): return str(int(round(v*100)))
out=[]
for k,(w,st) in H.items():
    out.append("%s: '%s;%s'"%(repr(k) if k!="'" else '"\'"', enc(w), ';'.join(' '.join(enc(a)+','+enc(b) for a,b in q) for q in st)))
print(len(H), ''.join(H)); open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ct/h.txt','w').write(',\n  '.join([', '.join(out[i:i+6]) for i in range(0,len(out),6)]))
