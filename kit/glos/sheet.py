import sys
from PIL import Image, ImageDraw
out, cols, w, *fs = sys.argv[1:]; cols = int(cols); w = int(w)
ims = [(f, Image.open(f).convert('RGB')) for f in fs]; h = max(int(w * i.height / i.width) for _, i in ims); rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (cols * w, rows * h)); d = ImageDraw.Draw(s)
for k, (f, i) in enumerate(ims):
    x, y = k % cols * w, k // cols * h; s.paste(i.resize((w, int(w * i.height / i.width)), Image.LANCZOS), (x, y)); d.text((x + 4, y + 3), f.split('/')[-1].replace('.jpg', ''), fill=(255, 255, 0))
s.save(out, quality=88)
