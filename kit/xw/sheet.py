import sys; from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[Image.open(f).convert('RGB') for f in sys.argv[4:]]; h=int(max(i.height*w/i.width for i in L)); R=(len(L)+cols-1)//cols; S=Image.new('RGB',(cols*w,R*h))
for k,i in enumerate(L): S.paste(i.resize((w,int(i.height*w/i.width)),Image.LANCZOS),((k%cols)*w,(k//cols)*h))
S.save(out,quality=90); print(S.size,[i.size for i in L][:2])
