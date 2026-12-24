# sheet.py TAG id [filter-regex] [cols]: contact sheet of a QA run, holes (enclosed magenta) circled in green, numbers on each row
import sys, json, re, os, glob
import numpy as np
from PIL import Image, ImageDraw
Q = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/qa/'
tag, pid = sys.argv[1], sys.argv[2]; flt = re.compile(sys.argv[3]) if len(sys.argv) > 3 else None
S = int(os.environ.get('S', 200))
def holes(path):
  im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int)
  mag = (a[:, :, 0] > 170) & (a[:, :, 1] < 110) & (a[:, :, 2] > 170)
  m = Image.fromarray((mag * 255).astype(np.uint8)).copy(); h, w = mag.shape
  for (x, y) in [(x, 0) for x in range(0, w, 5)] + [(x, h - 1) for x in range(0, w, 5)] + [(0, y) for y in range(0, h, 5)] + [(w - 1, y) for y in range(0, h, 5)]:
    if m.getpixel((x, y)) == 255: ImageDraw.floodfill(m, (x, y), 128, thresh=0)
  hole = np.asarray(m) == 255
  strict = (a[:, :, 0] > 235) & (a[:, :, 1] < 30) & (a[:, :, 2] > 235)
  return im, hole & strict
rec = [json.loads(l) for l in open(Q + tag + '_metrics.json')] if False else json.load(open(Q + tag + '_metrics.json'))
rec = [r for r in rec if r['id'] == pid and (not flt or flt.search(r['scen']))]
files = sorted(glob.glob(f'{Q}shots/{tag}/{tag}_{pid}_*.png'))
rows = []
for r in rec:
  key = f"{r['scen']}{r['k']}"
  fs = [f for f in files if re.match(re.escape(f'{Q}shots/{tag}/{tag}_{pid}_{key}_'), f)]
  order = ['front', 'side', 'back', 'q34']
  fs.sort(key=lambda f: (order.index(f.split('_')[-1][:-4]) if f.split('_')[-1][:-4] in order else 9, f))
  rows.append((r, fs))
C = max(len(fs) for _, fs in rows) if rows else 1
W = Image.new('RGB', (C * S + 260, len(rows) * S), 'white'); D = ImageDraw.Draw(W); tot = {}
for i, (r, fs) in enumerate(rows):
  for j, f in enumerate(fs):
    im = Image.open(f).convert('RGB'); v = os.path.basename(f)[:-4].split(f"{r['scen']}{r['k']}_")[-1]; hd = r['holes'].get(v) or {'px': 0, 'top': []}; n = hd['px']; tot[v] = tot.get(v, 0) + n
    t = im.copy(); dd = ImageDraw.Draw(t); k = im.size[0] / 512
    for (ar, x, y) in hd['top']: rr = 8 + ar ** 0.5 * k; dd.ellipse([x * k - rr, y * k - rr, x * k + rr, y * k + rr], outline=(0, 255, 0), width=3)
    t = t.resize((S, S)); d2 = ImageDraw.Draw(t); d2.text((3, 3), f"{v} holes:{n}", fill=(0, 0, 0))
    W.paste(t, (j * S, i * S))
  reg = r.get('reg', {}); top = sorted(reg.items(), key=lambda kv: -kv[1])[:4]
  txt = f"{r['scen']}{r['k']}\np98 {r['p98']} sq {r.get('sq98')}\nmax {r['max']} {r['atLab']}\n>2.5x: {r['bad']}  nan {r['nan']}\n" + '\n'.join(f"{k}: {v}" for k, v in top)
  D.text((C * S + 6, i * S + 6), txt, fill=(0, 0, 0))
out = Q + f'sheet_{tag}_{pid}' + (('_' + sys.argv[3].replace('|', '-').replace('^', '').replace('$', '')) if len(sys.argv) > 3 else '') + '.jpg'
W.save(out, quality=82); print(out, 'holes by view', tot)
