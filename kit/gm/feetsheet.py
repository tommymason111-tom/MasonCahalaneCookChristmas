import sys, glob, re
from PIL import Image, ImageDraw
pre, out = sys.argv[1], sys.argv[2]; ids = sys.argv[3].split(',')
s = 240; rows = []
for i in ids:
    fs = sorted(glob.glob(pre + 'fw_' + i + '_*.png'), key=lambda f: int(re.findall(r'_(\d+)\.png', f)[0]))
    rows.append((i, fs))
cols = max(len(f) for _, f in rows)
W = Image.new('RGB', (cols * s, len(rows) * s), 'white'); d = ImageDraw.Draw(W)
for r, (i, fs) in enumerate(rows):
    for c, f in enumerate(fs):
        im = Image.open(f).convert('RGB'); w, h = im.size; m = min(w, h); im = im.crop(((w - m) // 2, (h - m) // 2, (w + m) // 2, (h + m) // 2)).resize((s, s)); W.paste(im, (c * s, r * s))
    d.rectangle((0, r * s, 90, r * s + 16), fill=(0, 0, 0)); d.text((4, r * s + 2), i, fill=(255, 255, 255))
W.save(out); print(W.size)
