import sys
from PIL import Image, ImageChops
d='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/vrwork/photos/'
for i in range(int(sys.argv[3])):
    A=Image.open(f'{d}{sys.argv[1]}_{i}.png').convert('RGB'); B=Image.open(f'{d}{sys.argv[2]}_{i}.png').convert('RGB'); D=ImageChops.difference(A,B).convert('L'); h=D.histogram(); print(i,sum(h[9:]),end=' | ')
print()
