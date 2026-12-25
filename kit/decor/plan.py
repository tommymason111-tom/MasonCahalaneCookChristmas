import re, json, math
from PIL import Image, ImageDraw
t = open('js/levels/clubin.js').read(); SO = json.loads(re.search(r'SOLIDS = (\[\[.*?\]\]),', t, re.S).group(1)); SE = json.loads(re.search(r'SEATS = (\[\[.*?\]\]);', t, re.S).group(1))
K = 62; X0, X1, Z0, Z1 = -0.3, 14.5, -10.2, 13.8; W, H = int((Z1 - Z0) * K), int((X1 - X0) * K); im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im); P = lambda x, z: ((z - Z0) * K, (x - X0) * K)
for i in range(0, 15): d.line([P(i, Z0), P(i, Z1)], fill=(225, 225, 225)); d.text(P(i, Z0), f'x{i}', fill='red')
for i in range(-10, 14): d.line([P(X0, i), P(X1, i)], fill=(225, 225, 225)); d.text(P(X0, i), f'z{i}', fill='blue')
for x, z, w, dd, ry, y1, y0 in SO:
    c, s = math.cos(ry), math.sin(ry); q = [(x + a * w / 2 * c + b * dd / 2 * s, z - a * w / 2 * s + b * dd / 2 * c) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; f = (120, 120, 130) if y1 > 1.6 else (200, 170, 120) if y1 > .9 else (170, 205, 150); d.polygon([P(*p) for p in q], outline='black', fill=f); d.text(P(x, z), f'{y1:g}', fill='black')
for x, z, a, h in SE: p = P(x, z); d.ellipse([p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4], fill='purple'); d.line([p, P(x + .3 * math.sin(a), z + .3 * math.cos(a))], fill='purple')
d.rectangle([*P(3.3, -9.8), *P(13.25, 13.4)], outline='red', width=2); d.rectangle([*P(13.25, 1.8 - 1.87), *P(13.95, 1.8 + 1.87)], outline='orange', width=2)
for m in [3, 4.92, 6.9, 8.88, 10.86]:
    for s in (-1, 1): z = 1.8 + s * m; d.line([P(13.4, z - .8), P(13.4, z + .8)], fill=(80, 160, 255), width=5)
im.save('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/decor/plan.png'); print(im.size)
