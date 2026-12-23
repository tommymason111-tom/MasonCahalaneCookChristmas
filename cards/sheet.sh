S=/tmp/xm; $S/bl/venv/bin/python - ${1:-3} <<'P'
from PIL import Image; import glob,sys
S='/tmp/xm/cards/'
f=sorted(glob.glob(S+'out/*.png')); c=int(sys.argv[1]); W=1920//c; H=W*2//3; o=Image.new('RGB',(W*c,H*((len(f)+c-1)//c)))
for i,x in enumerate(f): o.paste(Image.open(x).convert('RGB').resize((W,H),Image.LANCZOS),((i%c)*W,(i//c)*H))
o.save(S+'sheet.jpg',quality=88); print(len(f),[x.split('/')[-1] for x in f])
P
