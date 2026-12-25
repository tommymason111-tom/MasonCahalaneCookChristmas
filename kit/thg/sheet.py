import sys
from PIL import Image, ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/walkp/'
out=sys.argv[1]; cols=int(sys.argv[2]); L=sys.argv[3:]; w=520; ims=[]
for n in L:
    try: i=Image.open(S+'ba_'+n+'.jpg').convert('RGB')
    except Exception: continue
    i=i.resize((w,int(i.height*w/i.width))); ImageDraw.Draw(i).text((6,4),n,fill=(255,0,0)); ims.append(i)
h=max(i.height for i in ims); r=(len(ims)+cols-1)//cols; o=Image.new('RGB',(w*cols,h*r))
for k,i in enumerate(ims): o.paste(i,((k%cols)*w,(k//cols)*h))
o.save(S+out+'.jpg',quality=88)
