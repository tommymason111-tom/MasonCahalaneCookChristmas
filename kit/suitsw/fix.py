import sys; from PIL import Image; import numpy as np
p=sys.argv[1]; a=np.asarray(Image.open(p)).copy(); a[...,3]=np.round(255-0.75*a[...,3]); a[(a[...,:3]==76).all(-1),3]=255; Image.fromarray(a,'RGBA').save(p)
