import json,struct,sys,numpy as np
from PIL import Image
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); off=20+n+8
    T={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1),5122:('i2',2),5120:('i1',1)}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t,s=T[a['componentType']]; c=C[a['type']]; o=off+v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',s*c)
        if st==s*c: r=np.frombuffer(b,dtype=t,count=a['count']*c,offset=o).reshape(-1,c)
        else: r=np.stack([np.frombuffer(b,dtype=t,count=c,offset=o+k*st) for k in range(a['count'])])
        return r
    im=j['images'][0]; v=j['bufferViews'][im['bufferView']]; import io; tex=Image.open(io.BytesIO(b[off+v.get('byteOffset',0):off+v.get('byteOffset',0)+v['byteLength']])).convert('RGB')
    out=[]
    def q2m(q): x,y,z,w=q; return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    def walk(i,M):
        nd=j['nodes'][i]; m=np.eye(4)
        if 'matrix' in nd: m=np.array(nd['matrix']).reshape(4,4).T
        else:
            R=q2m(nd.get('rotation',[0,0,0,1]))*np.array(nd.get('scale',[1,1,1])); m[:3,:3]=R; m[:3,3]=nd.get('translation',[0,0,0])
        M=M@m
        if 'mesh' in nd:
            for pr in j['meshes'][nd['mesh']]['primitives']:
                P=acc(pr['attributes']['POSITION']).astype(float); P=(M[:3,:3]@P.T).T+M[:3,3]; out.append((nd.get('name'),P,acc(pr['attributes']['TEXCOORD_0']).astype(float),acc(pr['indices']).reshape(-1,3).astype(int)))
        for c in nd.get('children',[]): walk(c,M)
    for r in j['scenes'][0]['nodes']: walk(r,np.eye(4))
    return out,tex
def render(out,tex,V,W=420,H=520,sc=3400):
    t=np.asarray(tex).astype(float); img=np.full((H,W,3),110.); zb=np.full((H,W),-1e9); allP=np.concatenate([o[1] for o in out]); c=(allP.max(0)+allP.min(0))/2
    for _,P,U,I in out:
        Q=(V@(P-c).T).T; X=Q[:,0]*sc+W/2; Y=-Q[:,1]*sc+H/2; Z=Q[:,2]
        for a,b,d in I:
            x0,x1=int(max(0,min(X[a],X[b],X[d]))),int(min(W-1,max(X[a],X[b],X[d])))+1; y0,y1=int(max(0,min(Y[a],Y[b],Y[d]))),int(min(H-1,max(Y[a],Y[b],Y[d])))+1
            if x0>=x1 or y0>=y1: continue
            gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); D=(X[b]-X[a])*(Y[d]-Y[a])-(X[d]-X[a])*(Y[b]-Y[a])
            if abs(D)<1e-9: continue
            w1=((gx-X[a])*(Y[d]-Y[a])-(X[d]-X[a])*(gy-Y[a]))/D; w2=((X[b]-X[a])*(gy-Y[a])-(gx-X[a])*(Y[b]-Y[a]))/D; w0=1-w1-w2; k=(w0>=0)&(w1>=0)&(w2>=0); z=w0*Z[a]+w1*Z[b]+w2*Z[d]; k&=z>zb[y0:y1,x0:x1]
            if not k.any(): continue
            u=w0*U[a,0]+w1*U[b,0]+w2*U[d,0]; v=w0*U[a,1]+w1*U[b,1]+w2*U[d,1]; n=np.cross(Q[b]-Q[a],Q[d]-Q[a]); n/=np.linalg.norm(n)+1e-12; l=.45+.55*abs(n@np.array([.3,.5,.81])/1.0)
            col=t[np.clip((v[k]*t.shape[0]).astype(int),0,t.shape[0]-1),np.clip((u[k]*t.shape[1]).astype(int),0,t.shape[1]-1)]*l
            img[y0:y1,x0:x1][k]=col; zb[y0:y1,x0:x1][k]=z[k]
    return Image.fromarray(img.clip(0,255).astype('uint8'))
def rot(yaw,pitch):
    a,b=np.radians(yaw),np.radians(pitch); Ry=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); Rx=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]]); return Rx@Ry
if __name__=='__main__':
    o,t=load('package/dist/profiles/meta-quest-touch-plus/right.glb'); A=np.concatenate([x[1] for x in o]); print(A.min(0),A.max(0)); 
    for n,P,U,I in o: print(n,len(I),P.min(0).round(4),P.max(0).round(4))
    V=[(0,60),(0,0),(90,0),(180,0),(35,35)]; S=Image.new('RGB',(420*5,520))
    for i,(a,b) in enumerate(V): S.paste(render(o,t,rot(a,b)),(i*420,0))
    S.save('ctl.jpg')
