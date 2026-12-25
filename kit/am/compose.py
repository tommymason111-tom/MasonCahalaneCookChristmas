# compose.py ACT out.png [ids] [--every k]: rows before/after per person: frame strip + traced panel
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFont
A = os.path.dirname(os.path.abspath(__file__)); act = sys.argv[1]; out = sys.argv[2]; ids = sys.argv[3].split(',') if len(sys.argv) > 3 else ['joan','jimmy','michael','lisa']
every = int(sys.argv[4]) if len(sys.argv) > 4 else 1
font = ImageFont.load_default()
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except Exception: small = font
rows = []
for i in ids:
  for tag in ['base', 'new']:
    fr = sorted(glob.glob(f'{A}/{tag}/{act}/{i}_[0-9]*.png'))[::every]
    if not fr: continue
    rows.append((i, tag, [Image.open(f).convert('RGB') for f in fr], Image.open(f'{A}/{tag}/{act}/{i}_pan.jpg').convert('RGB'), json.load(open(f'{A}/{tag}/{act}/{i}.json'))))
if not rows: sys.exit('no frames')
cw, ch = rows[0][2][0].size; s = 0.62; cw2, ch2 = int(cw * s), int(ch * s); n = max(len(r[2]) for r in rows); pw = int(ch2 * 16 / 9)
W = 120 + n * cw2 + pw + 10; H = 34 + len(rows) * (ch2 + 6)
im = Image.new('RGB', (W, H), (27, 29, 34)); d = ImageDraw.Draw(im)
d.text((8, 8), f'{act}: before (base) / after (new), every {every*(1)} sampled frame; right: paths (white pelvis, green chest, cyan head, orange R hand, pink L hand)', fill=(255,255,255), font=font)
for k, (i, tag, fr, pan, S) in enumerate(rows):
  y = 34 + k * (ch2 + 6); d.text((6, y + 4), i, fill=(255,255,255), font=font); d.text((6, y + 24), 'BEFORE' if tag == 'base' else 'AFTER', fill=(255,180,80) if tag == 'base' else (120,230,120), font=font)
  dt = S[1]['t'] - S[0]['t'] if len(S) > 1 else 0
  for j, f in enumerate(fr): im.paste(f.resize((cw2, ch2)), (120 + j * cw2, y))
  im.paste(pan.resize((pw, ch2)), (120 + n * cw2 + 10, y))
im.save(out); print(out, im.size)
