import gzip, struct, json, numpy as np
A='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/teddy/assets/teddy/'
def rd(f):
    z=gzip.decompress(open(f,'rb').read()); n=struct.unpack('<I',z[:4])[0]; return json.loads(z[4:4+n]), z[4+n:], n
def shape(f):
    H,b,n=rd(f); N=H['n'][-1]; g=lambda k,t,c:np.frombuffer(b,t,N*c,H[k]).reshape(-1,c)
    return H,b,dict(pos=g('pos','<i2',4)[:,:3]/32767,nor=g('nor',np.int8,4)[:,:3]/127,uv=g('uv','<u2',2)/65535,col=g('col',np.uint8,4)/255,wi=g('wi',np.uint8,4),ww=g('ww',np.uint8,4)/255,tri=[np.frombuffer(b,'<u2',H['tris'][k]*3,H['i%d'%k]).reshape(-1,3) for k in range(3)])
