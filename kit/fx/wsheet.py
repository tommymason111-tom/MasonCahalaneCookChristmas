# wsheet.py prefix_before prefix_after id out [frames]: rows = back/side/front x before/after, cols = frames
import sys
from PIL import Image, ImageDraw
P='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/fx/'
pb, pa, id, out = sys.argv[1:5]; F = int(sys.argv[5]) if len(sys.argv) > 5 else 8; s = 220
rows = [(pre, v) for v in ('back', 'side', 'front') for pre in (pb, pa)]
W = Image.new('RGB', (F * s, len(rows) * s), 'white')
for r, (pre, v) in enumerate(rows):
  for k in range(F):
    im = Image.open(f'{P}{pre}_{id}_{v}{k}.png').convert('RGB').resize((s, s)); d = ImageDraw.Draw(im); d.text((4, 4), ('before ' if pre == pb else 'after ') + v + str(k), fill=(255, 0, 0)); W.paste(im, (k * s, r * s))
W.save(P + out)
