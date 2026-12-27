from PIL import Image, ImageDraw
import os
d='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/jc/pics/'
def sheet(fs,out,cols=4,w=360):
    ims=[]
    for f in fs:
        if not os.path.exists(d+f): print('none',f); continue
        im=Image.open(d+f); im=im.resize((w,int(im.height*w/im.width))); ImageDraw.Draw(im).text((4,4),f[:-4],fill=(255,255,0)); ims.append(im)
    if not ims: return
    h=max(i.height for i in ims); rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*w,rows*h))
    for k,i in enumerate(ims): S.paste(i,((k%cols)*w,(k//cols)*h))
    S.save(d+out,quality=82)
