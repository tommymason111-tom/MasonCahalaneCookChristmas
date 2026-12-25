import sys, json, os
from PIL import Image, ImageDraw
G = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/gm/'
OUT = G + 'sheets/'; os.makedirs(OUT, exist_ok=True)
C = 300
LEG = [('head', (242,201,76)), ('neck', (242,153,74)), ('upper torso', (235,87,87)), ('lower torso', (187,107,217)), ('pelvis', (155,81,224)), ('skirt panel', (255,126,182)), ('upper arm', (47,128,237)), ('forearm', (86,204,242)), ('hand', (39,174,96)), ('fingers', (111,207,151)), ('thigh', (33,150,83)), ('shin', (45,156,219)), ('foot', (130,130,130)), ('toes', (51,51,51))]
st = {}
for f in ['RS_rig.log', 'RS_rig_t.log', 'RS_norig.log', 'RS_norig_t.log']:
  if os.path.exists(G + f):
    for l in open(G + f):
      if l.startswith('STRETCH'): _, i, js = l.split(' ', 2); st[(f.split('_')[1].split('.')[0], i)] = json.loads(js)
def cell(W, d, path, x, y, label, crop=None):
  if os.path.exists(path):
    im = Image.open(path).convert('RGB')
    if crop: im = im.crop(crop)
    W.paste(im.resize((C, C)), (x, y))
  else: d.rectangle((x, y, x + C - 1, y + C - 1), fill=(220, 220, 220))
  d.rectangle((x, y, x + len(label) * 6 + 6, y + 14), fill=(0, 0, 0)); d.text((x + 3, y + 2), label, fill=(255, 255, 255))
for pid in sys.argv[1].split(','):
  rows = [
    [('rig', 'exC_front', 'exploded parts, front'), ('rig', 'exC_side', 'exploded parts, side'), ('rig', 'exT_front', 'exploded, textured'), ('rig', 'bind_col', 'put back together (bind)'), ('rig', 'bind_front', 'bind pose')],
    [('rig', 'raise_front', 'arms raised'), ('rig', 'raise_col', 'arms raised, parts'), ('rig', 'down_front', 'arms down'), ('rig', 'stress_front', 'bends + twists'), ('rig', 'stress_side', 'bends + twists, side')],
    [('rig', 'cu_shoulder', 'NEW shoulder'), ('rig', 'cu_elbow', 'NEW elbow'), ('rig', 'cu_wrist', 'NEW wrist (hand turned 86deg)'), ('rig', 'cu_hip', 'NEW hip'), ('rig', 'cu_knee', 'NEW knee')],
    [('norig', 'cu_shoulder', 'BEFORE shoulder'), ('norig', 'cu_elbow', 'BEFORE elbow'), ('norig', 'cu_wrist', 'BEFORE wrist'), ('norig', 'cu_hip', 'BEFORE hip'), ('norig', 'cu_knee', 'BEFORE knee')],
    [('rig', 'cu_shoulder_c', 'NEW shoulder, parts'), ('rig', 'cu_elbow_c', 'NEW elbow, parts'), ('rig', 'cu_knee_c', 'NEW knee, parts'), ('rig', 'cu_hem', 'NEW hem / other knee'), ('norig', 'cu_hem', 'BEFORE hem / other knee')],
  ]
  H = len(rows) * C + 150
  W = Image.new('RGB', (5 * C, H), 'white'); d = ImageDraw.Draw(W)
  for r, row in enumerate(rows):
    for c, (m, v, lab) in enumerate(row):
      cell(W, d, f'{G}RS_{m}_{pid}_{v}.png', c * C, r * C, lab)
  y = len(rows) * C + 6; d.text((6, y), pid.upper() + '  - fine rig: colour = body part', fill=(0, 0, 0))
  x = 6
  for n, col in LEG:
    d.rectangle((x, y + 16, x + 10, y + 26), fill=col); d.text((x + 13, y + 16), n, fill=(0, 0, 0)); x += 13 + len(n) * 6 + 10
  a, b = st.get(('norig', pid), {}), st.get(('rig', pid), {})
  yy = y + 34
  d.text((6, yy), 'skin edge stretch near each joint: 98th percentile of max(stretch, squash) / % of edges over 1.5x   BEFORE > NEW', fill=(0, 0, 0)); yy += 14
  for p in ['raise', 'down', 'stress']:
    A, B = a.get(p, {}), b.get(p, {})
    d.text((6, yy), f'{p:7} ' + '  '.join(f"{k}:{A.get(k, '-')}>{B.get(k, '-')}" for k in ['shoulder', 'elbow', 'wrist', 'waist', 'neck', 'hip', 'knee', 'ankle']), fill=(0, 0, 0)); yy += 14
  W.save(f'{OUT}rig_{pid}.png')
print('ok')
