import sys; from PIL import Image, ImageDraw
D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/pk/new/'; L=sys.argv[2:]; W=Image.new('RGB',(3*660,((len(L)+2)//3)*660))
for i,q in enumerate(L):
    n,z=(q.split('@')+['0'])[:2]; a=Image.open(D+n+'_c.png').convert('RGB'); a=a.crop((0,1024-440,440,1024)) if z=='1' else a; a=a.resize((660,660),Image.LANCZOS); W.paste(a,((i%3)*660,(i//3)*660))
W.save(sys.argv[1],quality=90)
