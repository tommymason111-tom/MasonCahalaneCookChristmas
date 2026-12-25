import json,base64,numpy as np
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/suitsw/'
j=json.load(open(S+'jimmy.json')); T={'Float32Array':'<f4','Uint16Array':'<u2','Uint8Array':'<u1','Uint32Array':'<u4'}
a={k:np.frombuffer(base64.b64decode(v['b']),T[v['t']]).reshape(-1,v['n']) for k,v in j['at'].items()}
ix=np.frombuffer(base64.b64decode(j['index']['b']),T[j['index']['t']]).reshape(-1,3).astype(np.int32)
inv=np.array(j['inv']).reshape(-1,4,4).transpose(0,2,1); rest=np.linalg.inv(inv)[:,:3,3]
names=[]
for i,n in enumerate(j['bname']): names.append(n or (j['defs'][i]['name'] if i<len(j['defs']) else ''))
np.savez(S+'jimmy.npz',pos=a['position'],nrm=a['normal'],uv=a['uv'],si=a['skinIndex'],sw=a['skinWeight'],under=a['aUnder'],ix=ix,rest=rest,names=np.array(names)); json.dump(dict(defs=j['defs'],hand=j['hand'],foot=j['foot']),open(S+'jimmy_marks.json','w'))
for i,(n,p) in enumerate(zip(names,rest)): print(i,n,p.round(3))
print(ix.shape,a['position'].shape,a['position'].min(0),a['position'].max(0))
P=a['position']; si=a['skinIndex'][np.arange(len(P)),a['skinWeight'].argmax(1)]
print(sorted([(names[b] or b,int((si==b).sum())) for b in set(si)],key=lambda t:-t[1])[:60])
print('under',(a['aUnder']>0).sum(0))
