# run.py [names]   makes the surfaces' pictures in $SURF_WORK (default /tmp/surf): <name>_c.png, <name>_n.png, and a quick look at each, lit from the side
import sys, os, time, importlib, json
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); W = os.environ.get('SURF_WORK', '/tmp/surf'); os.makedirs(W, exist_ok=True)
import lib
means = json.load(open(here + '/means.json')); OLD = lambda k: np.array(means[k], np.float32)      # (what each drawn surface was on average, so the new one comes out the same colour in the room)
def look(d, k=3.0):
    c = d['c'].astype(np.float32) / 255; n = d['n'].astype(np.float32) / 255; n3 = np.dstack([n[..., 0] * 2 - 1, n[..., 1] * 2 - 1]); z = np.sqrt(np.maximum(0, 1 - (n3 ** 2).sum(-1))); l = np.array([-0.5, 0.45, 0.74]); q = (n3[..., 0] * l[0] + n3[..., 1] * l[1] + z * l[2]) / l[2]
    g = n[..., 2] / 0.45; hv = np.array([-0.27, 0.24, 0.93]); sp = np.maximum(0, n3[..., 0] * hv[0] + n3[..., 1] * hv[1] + z * hv[2]) ** 60 * g * 0.0
    return Image.fromarray((np.clip(lib.gam(lib.lin(c) * (0.35 + 0.65 * q)[..., None]) + sp[..., None], 0, 1) * 255).astype(np.uint8))
if __name__ == '__main__':
    M = {}
    for m in ('indoors', 'tewkes', 'outdoors', 'street', 'finish'):
        if os.path.exists(f'{here}/{m}.py'): mod = importlib.import_module(m); mod.OLD = OLD; M.update(mod.MADE)
    for n in sys.argv[1:] or M:
        t = time.time(); d = M[n](); d.setdefault('c', np.full(d['n'].shape, 200, np.uint8)); Image.fromarray(d['c']).save(f'{W}/{n}_c.png'); Image.fromarray(d['n']).save(f'{W}/{n}_n.png'); look(d).save(f'{W}/{n}_look.jpg', quality=92); print(n, d['c'].shape, f'{time.time() - t:.0f}s', lib.lin(d['c'] / 255).reshape(-1, 3).mean(0).round(3), flush=True)
