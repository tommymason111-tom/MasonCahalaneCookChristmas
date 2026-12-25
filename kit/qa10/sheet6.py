import sys
from PIL import Image
Q='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa10/'
out=sys.argv[1]; rows=sys.argv[2:]  # each row: TAG:id:kind
V=['front','q34','side','back','sideR','q34b']; S=300
W=Image.new('RGB',(S*6,S*len(rows)))
for r,spec in enumerate(rows):
  t,i,k=spec.split(':')
  for c,v in enumerate(V):
    try:
      im=Image.open(f'{Q}shots/{t}/{i}_{k}_{v}.png'); w,h=im.size; cc=min(w,h); im=im.crop(((w-cc)//2,(h-cc)//2,(w+cc)//2,(h+cc)//2)).resize((S,S)); W.paste(im,(c*S,r*S))
    except Exception as e: print(e)
W.save(Q+out,quality=88); print(Q+out)
