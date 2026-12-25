import sys
from PIL import Image
# sheet.py out prefix ids poses [crop x0,y0,x1,y1] [scale]
out, pre, ids, poses = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split(',')
box = tuple(map(int, sys.argv[5].split(','))) if len(sys.argv) > 5 else None
sc = float(sys.argv[6]) if len(sys.argv) > 6 else 0.5
ims = []
for i in ids:
  row = []
  for p in poses:
    try: im = Image.open('%s%s_%s.png' % (pre, i, p))
    except Exception: im = Image.new('RGB', (100, 100), 'white')
    if box: im = im.crop(box)
    row.append(im.resize((int(im.width * sc), int(im.height * sc))))
  ims.append(row)
W = max(sum(im.width for im in r) for r in ims); H = sum(max(im.height for im in r) for r in ims)
c = Image.new('RGB', (W, H), 'white'); y = 0
for r in ims:
  x = 0
  for im in r: c.paste(im, (x, y)); x += im.width
  y += max(im.height for im in r)
c.save(out)
