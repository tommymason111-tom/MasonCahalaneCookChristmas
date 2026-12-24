import sys,os; sys.path.insert(0,os.environ['TL']); import rails, pickle, numpy as np, colorsys
from PIL import Image, ImageDraw
def load(k,i):
    old=pickle.load(open(os.path.join(rails.WORK,f'rail-{k}.pkl'),'rb')); mk,X=rails.RAILS[k]
    h=rails.hang; rails.hang=lambda gs,*a,**b:[setattr(z,'x',np.array(z.X)) for z in gs]; q=mk()[i](); rails.hang=h; g=q.g; g.X,g.x=old[i]; g.normals(); return q
def draw(g,path):
    W,H=330,240; im=Image.new('RGB',(W*6,H*2),'white'); d=ImageDraw.Draw(im); K=1500
    B=np.concatenate([g.x[g.panels[n].G] for n in g.panels if n[0]!='S'])
    for r,nm in enumerate(('SL','SR')):
        if nm not in g.panels: continue
        p=g.panels[nm]; G=p.G; n=len(g.panels[nm].edges['cap'])-1; R=G.reshape(-1,n+1)
        for c,j in enumerate(np.linspace(2,len(R)-1,6).astype(int)):
            v=g.x[R[j]]; b=B[np.abs(B[:,1]-v[:,1].mean())<.008]; s=np.sign(v[:,0].mean()); cx=v[:,0].mean(); ox,oy=W*c+W/2,H*r+H/2; f=lambda q:(ox+(q[0]-cx)*K,oy+q[2]*K)
            for q in b:
                x,y=f(q); 
                if abs(x-ox)<W/2: d.rectangle([x-1,y-1,x+1,y+1],fill='#bbb')
            pts=[f(q) for q in v]; d.line(pts,fill='black')
            for i,(x,y) in enumerate(pts): col=tuple(int(255*q) for q in colorsys.hsv_to_rgb(i/n*.85,1,.9)); d.ellipse([x-3,y-3,x+3,y+3],fill=col)
            d.text((W*c+4,H*r+4),'%s row %d y %.2f'%(nm,j,v[:,1].mean()),fill='black')
    im.save(path)
if __name__=='__main__':
    q=load(sys.argv[1],int(sys.argv[2])); rails.arms(q); rails.tidy(q.g,.004); rails.long(q); draw(q.g,'ring_%s_%s.png'%(sys.argv[1],sys.argv[2]))
