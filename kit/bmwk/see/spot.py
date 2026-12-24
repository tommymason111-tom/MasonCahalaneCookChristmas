import sys
from PIL import Image, ImageEnhance
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/bmwk/'
R=Image.new('RGB',(1500,676*(len(sys.argv)-1)))
for y,a in enumerate(sys.argv[1:]):
    n,br=a.split('=')
    for i,k in enumerate(('painted','mine','noin','nosh','stolen')):
        q=Image.open(S+f'shots/spot_{n}_{k}.jpg').convert('RGB'); R.paste(ImageEnhance.Brightness(q).enhance(float(br)).resize((498,332),Image.LANCZOS),((i%3)*501,y*676+(i//3)*336))
R.save(S+'view/z.jpg',quality=92)
