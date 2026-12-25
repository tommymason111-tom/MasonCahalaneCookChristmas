import sys,glob; from PIL import Image, ImageDraw
d,out,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); f=sorted(glob.glob(d+'/*.jpg')); w=int(sys.argv[4]) if len(sys.argv)>4 else 900; h=w*2//3
W=Image.new('RGB',(w*c,h*((len(f)+c-1)//c)))
for i,p in enumerate(f): a=Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS); ImageDraw.Draw(a).text((8,8),p.split('/')[-1],fill=(255,0,0)); W.paste(a,((i%c)*w,i//c*h))
W.save(out,quality=88)
