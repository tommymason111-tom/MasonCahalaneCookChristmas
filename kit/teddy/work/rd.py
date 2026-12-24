import json,struct,numpy as np
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; J=json.loads(b[20:20+n]); B=b[20+n+8:]
    T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(B,T[a['componentType']],a['count']*N[a['type']],o).reshape(a['count'],-1).copy()
    P=[]
    for p in J['meshes'][0]['primitives']: P.append(dict(p=acc(p['attributes']['POSITION']).astype(float),n=acc(p['attributes']['NORMAL']).astype(float),uv=acc(p['attributes']['TEXCOORD_0']).astype(float),i=acc(p['indices']).reshape(-1,3).astype(int)))
    im=[B[J['bufferViews'][i['bufferView']].get('byteOffset',0):][:J['bufferViews'][i['bufferView']]['byteLength']] for i in J['images']]
    return P,im
