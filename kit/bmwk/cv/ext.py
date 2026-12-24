# ext.py [views]: Paul's car baked, with its wheels on, in the game's shading: photo, front, rear, side, tail, face
import sys, os, json, subprocess, numpy as np, math
H = os.path.dirname(os.path.abspath(__file__)); BL = os.path.dirname(H); S = os.path.dirname(BL); sys.path.insert(0, os.path.join(S, 't/bmw/tools/things')); T = H + '/tmp'
from carspec import CARS
car = os.environ.get('CAR', 'bmw'); c = CARS[car]; M = []
def add(i, **k):
    D = np.load(f'{BL}/out/{i}.npz'); q = {}
    for n, t in (('v', 'f4'), ('i', 'u4'), ('gv', 'f4'), ('gi', 'u4')):
        if n in D: D[n].astype(t).tofile(f'{T}/{i}.{n}'); q[n] = f'{T}/{i}.{n}'
    M.append(dict(c=f'{BL}/out/{i}_c.png', n=f'{BL}/out/{i}_n.png', **q, **k))
add(car)
if os.path.exists(f'{BL}/out/{car}-in.npz') and '--noin' not in sys.argv: add(car + '-in'); add(car + '-steer', at=list(c['steer']['at']), tilt=c['steer']['tilt'])
for y in c['axle']:
    for sx in (-1, 1): add(car + '-wheel', at=[sx * c['track'], y, c['wheel_r']], ry=math.pi if sx > 0 else 0)
def to(at, look, fov): d = np.subtract(look, at); return dict(at=list(at), yaw=math.degrees(math.atan2(d[0], -d[1])), pitch=math.degrees(math.atan2(d[2], math.hypot(d[0], d[1]))), fov=fov)
V = dict(photo=dict(at=[-8.641793, -10.245322, 1.1324116], yaw=138.86, pitch=-.84, fov=19.66), front=to((-2.9, -5.4, 1.5), (-.1, -.6, .65), 42), face=to((0, -6.5, .95), (0, 0, .75), 26), rear=to((-2.9, 5.6, 1.6), (.1, .5, .68), 42), tail=to((0, 6.8, 1.1), (0, 0, .8), 26), side=to((-9, -.05, 1.0), (0, 0, .72), 34), high=to((3.2, -5, 3.4), (0, -.2, .6), 42), lamp=to((-2.4, -3.9, 1.0), (-.6, -2.2, .66), 34), glass=to((-2.4, -1.4, 1.5), (0, .3, 1.0), 60))
a = [x for x in sys.argv[1:] if x[0] != '-'] or ['photo']; W, HH = (1024, 768)
o = f'{BL}/view/{car}_ext_{"_".join(a)}.png'; J = dict(out=o, w=W, h=HH, cols=min(2, len(a)), things=os.path.join(S, 't/bmw/js/things.js'), models=M, views=[V[k] for k in a]); j = f'{T}/{car}.job.json'; json.dump(J, open(j, 'w'))
subprocess.run(['node', os.path.join(H, 'view.cjs'), j], env=dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())); print(o)
