from rd import *; from see import *; import sys
H,b,s=shape(A+'teddy.bin'); pic=np.asarray(Image.open('w/now.png').convert('RGB'))/255.
f=[0,.41,.33]
if 'f' in sys.argv[1]: row([see(s,pic,[0,.42,1],f,size=.16),see(s,pic,[1,.42,.75],f,size=.16),see(s,pic,[-1,.42,.75],f,size=.16)]).save('c_face.png')
if 'e' in sys.argv[1]: row([see(s,pic,[.55,.62,1],[.022,.405,.325],size=.07,W=900,H=900),see(s,pic,[-.55,.62,1],[-.022,.405,.325],size=.07,W=900,H=900)]).save('c_eye.png')
if 's' in sys.argv[1]: row([see(s,pic,[0,-1,0.001],[0,.0,0.02],up=(0,0,1),size=.48,W=900,H=900), see(s,pic,[0,-1,0.001],[0.06,.0,0.17],up=(0,0,1),size=.12,W=900,H=900)]).save('c_sole.png'); row([see(s,pic,[.8,.1,.6],[0.06,.04,.17],size=.14,W=600,H=600),see(s,pic,[.1,.15,1],[0,.05,.17],size=.24,W=700,H=600),see(s,pic,[1,.1,.0],[0.06,.04,-.16],size=.14,W=600,H=600)]).save('c_paw.png')
