import sys,glob,numpy as np
from PIL import Image,ImageDraw
A,B=sys.argv[1:3]
for f in sorted(glob.glob(f'v/{A}_*_*.png')):
  a=np.asarray(Image.open(f).convert('RGB')).astype(float); b=np.asarray(Image.open(f.replace(f'v/{A}_',f'v/{B}_')).convert('RGB')).astype(float)
  m=np.abs(a-np.array([a[2,2]])).sum(2)>6; e=(a-b)[m]; print(f.split('_',1)[1][:-4].ljust(14),'PSNR on the person %.1f dB'%(10*np.log10(65025/max(1e-9,(e**2).mean()))),'mean diff %.2f/255'%np.abs(e).mean(),'99.9%% %.0f'%np.percentile(np.abs(e),99.9))
