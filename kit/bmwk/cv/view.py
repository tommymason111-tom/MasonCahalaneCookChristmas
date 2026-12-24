# view.py captur-in [--flat] [--out] [-v 0,1,2] : the baked insides (or the plain-coloured light shapes, --flat) as the game would draw them, from the driver's seat, with the steering wheel in place; --out: the car's outside round it too
import sys, os, json, subprocess, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); BL = os.path.dirname(H); S = os.path.dirname(BL); sys.path.insert(0, os.path.join(S, 't/bmw/tools/things'))
from carspec import CARS
a = sys.argv[1:]; id = a[0]; car = id.split('-')[0]; c = CARS[car]; T = os.path.join(H, 'tmp'); e = list(c['eye']); sx = e[0]
V = [('ahead', 0, -10), ('60 left', 60, -14), ('60 right', -60, -14), ('lap', 0, -60), ('shoulder', 145, -12), ('dash', 22, -24), ('door', -66, -32, None, 60), ('dials', 4, -19, None, 46), ('middle', 38, -36, None, 60), ('back', 178, -20, (0.0, -0.1, 1.3)), ('from outside', 100, -20, (-1.15, 0.0, 1.38)), ('back seat', 180, -8, (-0.39, 0.95, 1.22)), ('feet', 0, -48, (sx, -0.15, 0.95)), ('up', 20, 35), ('through the screen', 180, -22, (0.1, -1.0, 1.45)), ('back passenger', 10, -8, (0.39, 1.0, 1.24)), ('left back', 100, -20), ('passenger', -20, -18, (0.365, 0.21, 1.25)), ('footwell', 0, -8, (sx, -0.22, 0.62), 80), ('footwell left', 0, -8, (0.38, -0.2, 0.62), 80), ('left sliver', 14, -14, (sx, -0.2, 1.05), 40), ('right sliver', -20, -14, (sx, -0.2, 1.05), 40)]
sel = [int(q) for q in a[a.index('-v') + 1].split(',')] if '-v' in a else list(range(6)); M = []
if 'steer' in id: V = [('face', 0, 0, (0, 0.40, 0.0), 56), ('angle', 40, -20, (0.26, 0.33, 0.15), 56), ('as driven', 0, -33, (0, 0.38, 0.24), 56)]; sel = [0, 1, 2]
def add(i, **k):
    if '--flat' in a and os.path.exists(f'{T}/{i}.json') and '-in' in i + '-in': M.append(dict(flat=f'{T}/{i}.json', **k)); return
    p = f'{BL}/out/{i}.npz'
    if not os.path.exists(p): return
    D = np.load(p); q = {}
    for n, t in (('v', 'f4'), ('i', 'u4'), ('gv', 'f4'), ('gi', 'u4')):
        if n in D: D[n].astype(t).tofile(f'{T}/{i}.{n}'); q[n] = f'{T}/{i}.{n}'
    M.append(dict(c=f'{BL}/out/{i}_c.png', n=f'{BL}/out/{i}_n.png', **q, **k))
add(id)
if '-in' in id and '--nowheel' not in a: add(car + '-steer', at=list(c['steer']['at']), tilt=c['steer']['tilt'])
if '--out' in a: add(car)
W, HH = (620, 520); big = '--big' in a
if big: W, HH = 1100, 850
o = f'{BL}/view/{id}_game{"_" + "_".join(map(str, sel)) if "-v" in a else ""}.png'; J = dict(out=o, w=W, h=HH, things=os.path.join(S, 't/bmw/js/things.js'), models=M, views=[dict(at=list(V[i][3]) if len(V[i]) > 3 and V[i][3] else e, yaw=V[i][1], pitch=V[i][2], fov=V[i][4] if len(V[i]) > 4 else 90) for i in sel]); j = f'{T}/{id}.job.json'; json.dump(J, open(j, 'w'))
subprocess.run(['node', os.path.join(H, 'view.cjs'), j], env=dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())); print(o)
