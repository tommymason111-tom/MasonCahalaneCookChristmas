import props,numpy as np; from kit import *; from PIL import Image
M=props.fir0(); M=dict(M); m=M['M']; C=M['C'].copy(); C[m==7]=np.array([.05,.16,.09]); C[m==8]=.85; M['C']=C; M['M']=np.where(m>6.5,0,m)
Image.fromarray(np.concatenate([shot(M,e,a,40,800,700) for e,a in [((2.6,1.7,4.6),(0,1.0,0)),((1.2,1.6,2.9),(.3,.9,1.0))]],1)).save('dbg2.jpg',quality=92)
