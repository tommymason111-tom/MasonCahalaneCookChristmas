import sys; from PIL import Image
o,c=sys.argv[1],int(sys.argv[2]); a=[Image.open(f).convert('RGB') for f in sys.argv[3:]]; w,h=a[0].size; r=(len(a)+c-1)//c; G=Image.new('RGB',(c*w,r*h))
for i,m in enumerate(a): G.paste(m.resize((w,h)),(i%c*w,i//c*h))
G.save(o,quality=86); print(G.size)
