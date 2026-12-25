import sys
from PIL import Image, ImageDraw
out, cols, W, *L = sys.argv[1:]; cols = int(cols); W = int(W); D = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/ct/pics/'
ims = [(n, Image.open(D + n + '.jpg').convert('RGB')) for n in L]; ims = [(n, i.resize((W, int(i.height * W / i.width)))) for n, i in ims]; rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]; H = [max(i.height for _, i in r) + 16 for r in rows]
o = Image.new('RGB', (W * cols, sum(H)), 'white'); d = ImageDraw.Draw(o); y = 0
for r, h in zip(rows, H):
    for k, (n, i) in enumerate(r): o.paste(i, (k * W, y + 16)); d.text((k * W + 4, y + 2), n, fill='black')
    y += h
o.save(D + out + '.jpg', quality=88)
