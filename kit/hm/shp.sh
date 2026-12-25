# shp.sh <lit> : the shapes alone again, and a look (GLOW, DIM)
S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad
$S/bl/venv/bin/python $S/t/n7/tools/hall/pack.py $1 $S/t/n7/assets/hall quick shapes 2>&1 | grep "light\|room.bin\|Error\|edge" | cut -c1-120; cd $S/t/n7; python3 tools/stamp.py > /dev/null; cd $S/hm; NODE_PATH=$(npm root -g) timeout 40 node see.cjs $S/t/n7 $S/hm/ t1,-,0,-5,78,1200,900 t3,-,38,-8,60,900,900 2>&1 | grep -v draws | cut -c1-300
$S/bl/venv/bin/python - <<'P'
import numpy as np
from PIL import Image
L=lambda s: np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
def stat(n,f,box):
    a=np.asarray(Image.open(f).convert('RGB')).astype('f4')/255; x0,y0,x1,y1=box; c=a[y0:y1,x0:x1].reshape(-1,3); g=c[(c[:,1]>c[:,0]*0.95)&(c[:,1]>c[:,2])]; print(n,len(g),'mean',L(g).mean(0).round(4),'pcts',np.percentile(L(g)[:,1],[10,50,90,98]).round(4))
stat('r2 tree','r2.png',(290,380,440,680)); stat('t1 tree','_t1.png',(140,380,400,760)); stat('r2 garland','r2.png',(480,280,720,310)); stat('t1 garland','_t1.png',(480,280,720,310)); stat('r2 wreath','r2.png',(555,370,645,445)); stat('t1 wreath','_t1.png',(555,370,645,445))
P
