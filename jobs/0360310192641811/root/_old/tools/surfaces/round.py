# round.py <folder with <place>_<room>.png and <place>.json> [place ...]: the round-the-room pictures (roundshot.js) side by side in one small file a house, assets/surfaces/round_<place>.webp, and js/roundpacks.js
import sys, os, json, hashlib, re
from PIL import Image
D = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); J = os.path.join(R, 'js', 'roundpacks.js'); H = '// what round.py wrote: each house\'s round-the-room pictures. Their name, the room corner to corner, where it was taken from, and how light it was\nexport default '
P = json.loads(open(J).read()[len(H):].rstrip(';\n')) if os.path.exists(J) else {}
for place in sys.argv[2:] or ['tewkes', 'sandybay']:
    L = json.load(open(f'{D}/{place}.json')); n = Image.open(f'{D}/{place}_{L[0][0]}.png').width; k = 4; im = Image.new('RGB', (k * n, -(-len(L) // k) * n)); rooms = []
    for i, (name, (x0, x1, z0, z1), c, fl, top, lit) in enumerate(L):
        im.paste(Image.open(f'{D}/{place}_{name}.png').convert('RGB'), (i % k * n, i // k * n)); out = name in ('garden', 'road'); m = (14 if name == 'road' else 5) if out else 0; r = lambda v: round(float(v), 2)
        rooms.append([name, [r(x0 - m), r(fl), r(z0 - m)], [r(x1 + m), r(fl + (9 if out else min(3.2, max(2.2, (top or 2.4) - fl)))), r(z1 + m)], [r(v) for v in c], r(lit)])
    f = os.path.join(R, 'assets', 'surfaces', f'round_{place}.webp'); im.save(f, quality=93, method=6); P[place] = dict(v=hashlib.md5(open(f, 'rb').read()).hexdigest()[:8], size=n, rooms=rooms); print(place, len(L), 'rooms', im.size, os.path.getsize(f) // 1024, 'KB')
open(J, 'w').write(H + json.dumps(P, separators=(',', ':')) + ';\n')
