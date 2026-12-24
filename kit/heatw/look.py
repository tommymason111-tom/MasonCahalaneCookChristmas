# look.py id W az,el [az,el ...]: a bigger look at a baked one, from the file the game gets
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../t/trouble/tools/things'))
import base
from PIL import Image
id, W = sys.argv[1], int(sys.argv[2]); W0 = base.WORK; o = os.path.join(W0, 'out', id); e, n = [np.asarray(Image.open(o + k).convert('RGB')) / 255. for k in ('_c.png', '_n.png')]; pics = []
for a in sys.argv[3:]:
    az, el = map(float, a.split(',')); base._snap(dict(id=id, ref='-', view=(az, el)), e, n, W); p = Image.open(os.path.join(W0, 'view', id + '.png')); pics.append(p.crop((W, 0, 2 * W, W)))
c = 2 if len(pics) > 1 else 1; r = (len(pics) + c - 1) // c; O = Image.new('RGB', (W * c, W * r), 'white')
for i, p in enumerate(pics): O.paste(p, (W * (i % c), W * (i // c)))
O.save(os.path.join(W0, 'view', 'look_' + id + '.png'))
