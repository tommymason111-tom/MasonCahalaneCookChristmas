import json, gzip, struct, re, math, numpy as np
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; R=S+'/t/decor'
t=open(R+'/js/levels/parkmap.js').read(); M=json.loads(t[t.index('{'):t.rindex('}')+1]); LAY=M['layers']; near=set(M['near']); P={}
for n in ('near','rest'):
    b=open(f'{R}/assets/park/{n}.sqs','rb').read(); k=struct.unpack('<I',b[:4])[0]; P[n]=(json.loads(b[4:4+k]),b,4+k)
C={}
def sq(i,j):
    key=f'{i},{j}'
    if key in C: return C[key]
    L,b,o=P['near' if key in near else 'rest']; a,n=L[key]; d=gzip.decompress(b[o+a:o+a+n]); k=struct.unpack('<I',d[:4])[0]; H=json.loads(d[4:4+k]); at=[4+k]; V=H['v']
    def take(T,len_): s=np.dtype(T).itemsize*len_; q=np.frombuffer(d,T,len_,at[0]); at[0]+=(s+3)&~3; return q
    p=take('<i2',V*3).reshape(-1,3); take('<i2',V*2); I=take('<u2',H['i']); take('i1',V*3); l=take('u1',V*2).reshape(-1,2); f,c,nn=H['n']; I=I[f:f+c+nn].reshape(-1,3).astype(int)
    q=np.stack([p[:,0]*.01+i*64,p[:,1]*.002,p[:,2]*.01+j*64],1); T=q[I]; C[key]=(T,l[I[:,0],0]); return C[key]
def what(x,z):
    T,l=sq(math.floor(x/64+.5),math.floor(z/64+.5)); a,b,c=T[:,0],T[:,1],T[:,2]; d=(b[:,2]-c[:,2])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,2]-c[:,2]); ok=np.abs(d)>1e-9; d=np.where(ok,d,1)
    u=((b[:,2]-c[:,2])*(x-c[:,0])+(c[:,0]-b[:,0])*(z-c[:,2]))/d; v=((c[:,2]-a[:,2])*(x-c[:,0])+(a[:,0]-c[:,0])*(z-c[:,2]))/d; w=1-u-v; h=ok&(u>=-1e-6)&(v>=-1e-6)&(w>=-1e-6)
    if not h.any(): return None,0
    y=u*a[:,1]+v*b[:,1]+w*c[:,1]; i=np.argmax(np.where(h,y,-9)); return LAY[l[i]],float(y[i])
if __name__=='__main__':
    G=json.load(open(S+'/decor/ground.json'))['homes']; ids=[int(x) for x in re.findall(r'(\d{4}): (?:white|lodge|candy|icy|family|modest|broken|wild)',open(R+'/tools/decor/park.py').read())]
    CH=dict(lawn='g',rough='r',kerb='K',tarmac='T',paint='P',paving='p',slabs='s',gravel='v',plain='.')
    for id in ids[:3]+ids[7:8]:
        g=G[str(id)]; c,s=math.cos(g['ry']),math.sin(g['ry']); print(id)
        for z in np.arange(5,8.3,.25): print(round(z,2),''.join((CH.get((what(g['x']+x*c+z*s,g['z']-x*s+z*c)[0] or '-').split(':')[1 if (what(g['x']+x*c+z*s,g['z']-x*s+z*c)[0] or '-').startswith('t:') else 0],'?')) for x in np.arange(-7,7.1,.5)), [round(what(g['x']+x*c+z*s,g['z']-x*s+z*c)[1],2) for x in (-5,3)])
