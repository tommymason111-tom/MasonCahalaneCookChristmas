import sys,os
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; tag=sys.argv[1]; L='line walk swing fire burn arm half down middle five head back bigup flyup legs tug rip cap cap1 cap2 jets'.split(); L=[f for f in L if os.path.exists(f'{S}/ny/fo/{tag}_{f}.jpg')]
for n in range(0,len(L),6):
  o=Image.new('RGB',(1800,864))
  for i,f in enumerate(L[n:n+6]): o.paste(Image.open(f'{S}/ny/fo/{tag}_{f}.jpg').resize((600,432)),((i%3)*600,(i//3)*432))
  o.save(f'{S}/fo/s{n//6}.jpg',quality=88); print(n//6,L[n:n+6])
