import props,numpy as np; from kit import *; from PIL import Image
M=props.wardrobe(); P=M['P']; m=M['M']
sn=(m==m[-1]) if False else None
print('mats',np.unique(np.round(m),return_counts=True)); ins=(np.abs(P[:,0])<.73)&(P[:,1]>.18)&(P[:,1]<.40)&(np.abs(P[:,2])<.28)&(M['C'].min(1)>.55); print('snow inside',ins.sum(), P[ins][:6])
Image.fromarray(np.concatenate([shot(M,e,a,40,800,700) for e,a in [((.0,1.5,2.6),(0,.35,0)),((1.6,1.1,2.4),(0,.4,0)),((-1.4,.9,-2.2),(0,.4,0))]],1)).save('dbg3.jpg',quality=92)
