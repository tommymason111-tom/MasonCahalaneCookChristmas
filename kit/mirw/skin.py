import sys, json, struct, io, numpy as np
from PIL import Image
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n+8; return j,b[o:]
def acc(j,B,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0); it=np.dtype(T).itemsize*c
    if s and s!=it: d=np.stack([np.frombuffer(B,T,c,o+k*s) for k in range(a['count'])])
    else: d=np.frombuffer(B,T,c*a['count'],o).reshape(-1,c)
    d=d.astype(np.float64)
    if a.get('normalized'): d/=np.iinfo(T).max
    return d
for p in sys.argv[1:]:
    j,B=load(p); print(p, j.get('extensionsRequired'), [m.get('pbrMetallicRoughness',{}).get('baseColorTexture') for m in j['materials']])
    m=j['meshes'][0]['primitives'][0]
    if 'EXT_meshopt_compression' in str(j.get('extensionsUsed')): print('meshopt'); 
    P=acc(j,B,m['attributes']['POSITION']); U=acc(j,B,m['attributes']['TEXCOORD_0']); im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']].get('source', None) or j['textures'][0].get('extensions',{}).get('EXT_texture_webp',{}).get('source',0)]; v=j['bufferViews'][im['bufferView']]; I=np.asarray(Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')); h,w,_=I.shape
    y0,y1=P[:,1].min(),P[:,1].max(); H=y1-y0; x=np.abs(P[:,0])/H; y=(P[:,1]-y0)/H; C=I[np.clip((U[:,1]%1*h).astype(int),0,h-1),np.clip((U[:,0]%1*w).astype(int),0,w-1)]
    print(I.shape,'xmax',x.max(),'n',len(P))
    for n,k in dict(face=(y>.87)&(y<.945)&(x<.035)&(P[:,2]>np.percentile(P[y>.87,2],70)),hands=(x>x.max()-.09),forearm=(x>x.max()-.2)&(x<x.max()-.11),shins=(y>.09)&(y<.22),knees=(y>.22)&(y<.3),neck=(y>.83)&(y<.86)&(x<.04)).items():
        c=C[k]; print(n,k.sum(),'median',np.median(c,0) if len(c) else None)
