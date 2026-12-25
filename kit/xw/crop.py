import sys; from PIL import Image
out=sys.argv[1]; L=[]
for a in sys.argv[2:]:
    f,b,z=a.split('@'); i=Image.open(f).convert('RGB').crop(tuple(map(int,b.split(',')))); z=float(z); L.append(i.resize((int(i.width*z),int(i.height*z)),Image.LANCZOS))
S=Image.new('RGB',(sum(i.width for i in L),max(i.height for i in L))); x=0
for i in L: S.paste(i,(x,0)); x+=i.width
S.save(out,quality=92); print(S.size)
