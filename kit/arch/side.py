import sys; from PIL import Image
p = Image.open('/home/user/masoncahalanecookchristmas/assets/photos/archie.jpg').convert('RGB'); a = [Image.open(x).convert('RGB') for x in sys.argv[2:]]; h = 880; a = [i.resize((int(i.width * h / i.height), h)) for i in a]; s = Image.new('RGB', (660 + sum(i.width for i in a), h)); s.paste(p, (0, 0)); x = 660
for i in a: s.paste(i, (x, 0)); x += i.width
s.save(sys.argv[1], quality=90)
