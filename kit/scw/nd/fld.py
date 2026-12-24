import json,sys,numpy as np
S=sys.argv[1]; d=json.load(open(S+'/scw/nd/map.json')); C,GR,NG=d['CELL'],d['GR'],d['NG']; Q={(s['i'],s['j']):s for s in d['sq']}
def F(w,x,z):
    i=int(np.floor(x/C+.5)); j=int(np.floor(z/C+.5)); s=Q.get((i,j)); 
    if not s: return None
    f=np.array(s[w]).reshape(NG,NG)*.05; u=(x-i*C+C/2)/GR; v=(z-j*C+C/2)/GR; a,b=int(u),int(v); p,q=u-a,v-b; return round(float((f[b,a]*(1-p)+f[b,a+1]*p)*(1-q)+(f[b+1,a]*(1-p)+f[b+1,a+1]*p)*q),2)
for a in sys.argv[2:]:
    if ':' in a:
        x0,x1,z0,z1,st=map(float,a.split(':')[1].split(','))
        for w in ('walk','drive'):
            print(w,'x',' '.join('%6g'%x for x in np.arange(x0,x1+.01,st)))
            for z in np.arange(z0,z1+.01,st): print('%7g'%z,' '.join('%6s'%F(w,x,z) for x in np.arange(x0,x1+.01,st)))
    else: x,z=map(float,a.split(',')); print(a,F('walk',x,z),F('drive',x,z))
