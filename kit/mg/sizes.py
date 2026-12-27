import struct, json, glob, os
want = {738,703,532}
B = {5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}; N = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
for f in sorted(glob.glob('assets/folk/*.glb') + glob.glob('assets/family/*.glb') + glob.glob('assets/**/*.glb', recursive=True)):
    b = open(f,'rb').read(20)
    if b[:4] != b'glTF': continue
    n = struct.unpack('<I', b[12:16])[0]
    with open(f,'rb') as h: h.seek(20); J = json.loads(h.read(n))
    A = J.get('accessors', []); hit = []
    for m in J.get('meshes', []):
        for p in m['primitives']:
            v = A[p['attributes']['POSITION']]['count']; ix = A[p['indices']]['count'] if 'indices' in p else 0
            for nm, z in (('v*4', v*4), ('v*8', v*8), ('v*12', v*12), ('v*16', v*16), ('i*2', ix*2), ('i*4', ix*4)):
                if round(z/1024) in want: hit.append(f'{nm}={round(z/1024)}k (v {v}, i {ix})')
    if hit: print(f, '; '.join(hit))
