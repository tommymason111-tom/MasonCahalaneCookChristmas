import sys; from PIL import Image
out,h,*fs=sys.argv[1:]; h=int(h); I=[Image.open(f).convert('RGB') for f in fs]; I=[i.resize((int(i.width*h/i.height),h)) for i in I]; W=sum(i.width+6 for i in I); o=Image.new('RGB',(W,h),(255,255,255)); x=0
for i in I: o.paste(i,(x,0)); x+=i.width+6
o.save(out)
