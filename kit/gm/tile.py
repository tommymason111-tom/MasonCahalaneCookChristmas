import sys
from PIL import Image, ImageDraw
pre, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]); names = sys.argv[4:]
ims = [Image.open(pre + n + '.png').convert('RGB') for n in names]; s = 400
rows = (len(ims) + cols - 1) // cols; W = Image.new('RGB', (cols * s, rows * s))
for i, (im, n) in enumerate(zip(ims, names)):
    w, h = im.size; m = min(w, h); im = im.crop(((w - m) // 2, (h - m) // 2, (w + m) // 2, (h + m) // 2)).resize((s, s)); d = ImageDraw.Draw(im); d.text((4, 4), n, fill=(255, 0, 0)); W.paste(im, ((i % cols) * s, (i // cols) * s))
W.save(out)
