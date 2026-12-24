from PIL import Image, ImageChops; import glob,os
d='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/vrwork/photos/'
for a in sorted(glob.glob(d+'*_start_*.png')):
    b=a.replace('_start_','_hall_'); A=Image.open(a).convert('RGB'); B=Image.open(b).convert('RGB'); D=ImageChops.difference(A,B).convert('L'); h=D.histogram(); print(os.path.basename(a),'over 8:',sum(h[9:]),'most',max(i for i,v in enumerate(h) if v),end=' | ')
im=Image.new('RGB',(330*7,4*330)); 
for j in range(14):
    for k,h in enumerate(['start','hall']): im.paste(Image.open(f'{d}tewkes_{h}_{j}.png').convert('RGB'),((j%7)*330,(j//7)*660+k*330))
im.save(d+'cmp.png')
