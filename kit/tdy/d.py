from rd import *; from see import *
s0=shape('w/teddy.was.bin')[2]; s1=shape('w/teddy.new.bin')[2]; p0=np.asarray(Image.open('w/was.png').convert('RGB'))/255.; p1=np.asarray(Image.open('w/now.png').convert('RGB'))/255.
v=[([1,.15,0],[0,.26,.05],.66),([.0,.1,1],[0,.26,.05],.62),([0,1,.001],[0,.26,.05],.66)]; up=[(0,1,0),(0,1,0),(0,0,1)]
R=[row([see(s,p,e,a,up=u,size=z,W=640,H=560) for (e,a,z),u in zip(v,up)]) for s,p in((s0,p0),(s1,p1))]
o=Image.new('RGB',(R[0].width,R[0].height*2)); o.paste(R[0],(0,0)); o.paste(R[1],(0,R[0].height)); o.save('d.png')
row([see(s,p,[.45,.1,1],[0.02,.3,.17],size=.22,W=800,H=800) for s,p in((s0,p0),(s1,p1))]).save('d_col.png')
