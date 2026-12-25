import gzip,zlib,struct,json,sys
import numpy as np
for f in sys.argv[1:]:
    b=open(f,'rb').read(); d=gzip.decompress(b); n=struct.unpack('<I',d[:4])[0]; H=json.loads(d[4:4+n]); at=4+n
    S={k:[] for k in 'pkuicl'}; seen=set()
    def planes(a): a=np.ascontiguousarray(a); return a.view(np.uint8).reshape(-1,a.dtype.itemsize).T.tobytes()
    zz=lambda x,t: ((x.astype(np.int64)<<1)^(x.astype(np.int64)>>63))
    tot=0
    for t in H['things'].values():
        for r in (t.get('s'),t.get('g')):
            if not r or r['p'] in seen: continue
            seen.add(r['p']); N=r['n']
            P=np.frombuffer(d,'<u2',N*3,at+r['p']).reshape(-1,3).astype(np.int32); dp=np.diff(P,axis=0,prepend=np.zeros((1,3),np.int32)).astype(np.int16); q=((dp.astype(np.int32)<<1)^(dp.astype(np.int32)>>15)).astype(np.uint16)
            for a in range(3): S['p'].append(planes(q[:,a]))
            K=np.frombuffer(d,'i1',N*3,at+r['k']).reshape(-1,3).astype(np.int32); dk=np.diff(K,axis=0,prepend=np.zeros((1,3),np.int32)).astype(np.int8)
            for a in range(3): S['k'].append(dk[:,a].tobytes())
            if 'u' in r:
                U=np.frombuffer(d,'<u2',N*2,at+r['u']).reshape(-1,2).astype(np.int32); du=np.diff(U,axis=0,prepend=np.zeros((1,2),np.int32)).astype(np.int16); q=((du.astype(np.int32)<<1)^(du.astype(np.int32)>>15)).astype(np.uint16)
                for a in range(2): S['u'].append(planes(q[:,a]))
            if 'c' in r: S['c'].append(d[at+r['c']:at+r['c']+N*4])
            if 'l' in r: S['l'].append(d[at+r['l']:at+r['l']+N])
            ty='<u2' if N<65536 else '<u4'; I=np.frombuffer(d,ty,r['t']*3,at+r['i']).astype(np.int64)
            # high-water mark coding
            hw=np.maximum.accumulate(np.concatenate([[-1],I]))[:-1]+1; e=(hw-I); S['i'].append(planes(e.astype(np.uint16)) if N<65536 else planes(e.astype(np.uint32)))
    out={k:len(zlib.compress(b''.join(v),9)) for k,v in S.items()}; print(f.split('/')[-1],len(b),'raw',len(d),'->',sum(out.values()),'%.2f'%(sum(out.values())/len(b)),out)
