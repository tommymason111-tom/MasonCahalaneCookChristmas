import sys, os, numpy as np
from PIL import Image
b='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/vrwork/pix/'; A,B=sys.argv[1:3]; worst=[]
for f in sorted(os.listdir(b+A)):
    if not f.endswith('.png') or not os.path.exists(b+B+'/'+f): continue
    if len(sys.argv)>3 and not f.startswith(sys.argv[3]): continue
    x=np.asarray(Image.open(b+A+'/'+f).convert('RGB')).astype(int); y=np.asarray(Image.open(b+B+'/'+f).convert('RGB')).astype(int); d=np.abs(x-y).max(2)
    worst.append((float((d>2).mean()*100), int(d.max()), float((d>12).mean()*100), f))
worst.sort(reverse=True)
print(len(worst),'pictures compared; exactly the same:',sum(1 for w in worst if w[1]==0),'; no dot more than 2 out:',sum(1 for w in worst if w[1]<=2))
for w in worst[:12]: print('  %s: %.3f%% of dots more than 2 out, %.3f%% more than 12, biggest %d'%(w[3],w[0],w[2],w[1]))
