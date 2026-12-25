from PIL import Image
import glob, sys
for pl in sys.argv[1:]:
    fs=sorted(glob.glob('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/xw/walk_%s_*.jpg'%pl)); ims=[Image.open(f).convert('RGB') for f in fs]; a=ims[0].height/ims[0].width; w=190 if a>1 else 330; h=round(w*a); n=9 if a>1 else 5; sh=Image.new('RGB',(w*n,h*((len(ims)+n-1)//n)))
    for i,im in enumerate(ims): sh.paste(im.resize((w,h)),(i%n*w,i//n*h))
    sh.save('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/wdr/sheet_%s.jpg'%pl,quality=82); print(pl,sh.size,[f.split(pl+'_')[1][:-4] for f in fs])
