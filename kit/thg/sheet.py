import sys,glob
from PIL import Image
pat,out,cols,per=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); F=sorted(glob.glob(pat)); w=int(sys.argv[5]) if len(sys.argv)>5 else 640
for n in range(0,len(F),per):
    L=F[n:n+per]; im=Image.new('RGB',(cols*w,((len(L)+cols-1)//cols)*w))
    for i,f in enumerate(L): im.paste(Image.open(f).resize((w,w)),((i%cols)*w,(i//cols)*w))
    im.save(f'{out}_{n//per:02d}.jpg',quality=88)
print(len(F))
