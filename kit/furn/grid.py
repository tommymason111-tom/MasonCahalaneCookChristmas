# grid.py out.jpg folder cols name...  : one folder's pictures, in a grid
import sys; from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; o,f,c,*n=sys.argv[1:]; c=int(c); w,h=800,640; P=Image.new('RGB',((w+4)*c,(h+4)*((len(n)+c-1)//c)))
for i,k in enumerate(n): P.paste(Image.open(f'{S}/tspic/{f}/{k}.jpg').convert('RGB').resize((w,h)),((i%c)*(w+4),(i//c)*(h+4)))
P.save(o,quality=88)
