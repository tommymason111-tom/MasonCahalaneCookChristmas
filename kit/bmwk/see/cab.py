import sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bmwk/'
pre, names = sys.argv[1], sys.argv[2].split(','); vs=(sys.argv[3] if len(sys.argv)>3 else 'side,front,six').split(','); W=530; R=Image.new('RGB',(len(vs)*(W+4),len(names)*357))
for j,n in enumerate(names):
    for i,v in enumerate(vs): R.paste(Image.open(f'{S}shots/{pre}_{n}_{v}.jpg').convert('RGB').resize((W,353),Image.LANCZOS),(i*(W+4),j*357))
R.save(S+'view/cab.jpg',quality=90)
