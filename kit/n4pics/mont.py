import sys; from PIL import Image, ImageDraw
out,cols,W,H,*L=sys.argv[1:]; cols=int(cols);W=int(W);H=int(H); r=-(-len(L)//cols); im=Image.new('RGB',(W*cols,H*r))
for i,n in enumerate(L):
    a=Image.open(n); a.thumbnail((W,H)); im.paste(a,((i%cols)*W,(i//cols)*H)); ImageDraw.Draw(im).text(((i%cols)*W+4,(i//cols)*H+4),n,fill=(255,255,0))
im.save(out,quality=85)
