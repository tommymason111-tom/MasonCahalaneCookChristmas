# dif.py A B view... : how different two sets of pictures are, dot by dot, and where most
import sys; import numpy as np; from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/'
for v in sys.argv[3:]:
    a,b=[np.asarray(Image.open(S+d+'/'+v+'.jpg').convert('RGB')).astype(int) for d in sys.argv[1:3]]; d=abs(a-b).max(-1); print('%-8s mean %.3f  over 8: %.3f%%  over 24: %.3f%%'%(v,d.mean(),100*(d>8).mean(),100*(d>24).mean()))
