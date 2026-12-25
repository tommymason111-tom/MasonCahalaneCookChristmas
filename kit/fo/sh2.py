import sys,os,glob
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; tag=sys.argv[1]; L=sorted(glob.glob(f'{S}/ny/fo/{tag}_*.jpg'),key=os.path.getmtime)
for n in range(0,len(L),6):
  o=Image.new('RGB',(1800,864))
  for i,f in enumerate(L[n:n+6]): o.paste(Image.open(f).resize((600,432)),((i%3)*600,(i//3)*432))
  o.save(f'{S}/fo/s{n//6}.jpg',quality=88); print(n//6,[os.path.basename(x) for x in L[n:n+6]])
