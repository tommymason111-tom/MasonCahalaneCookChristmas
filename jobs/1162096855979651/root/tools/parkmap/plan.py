# The map drawn in the game's metres (looked at, never used by the game): plan.py m.json out.png x0 z0 x1 z1 pixels-per-metre [numbers]
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from fit import load, fit, quad, S
D, H = load(sys.argv[1]); F, idx, _ = fit(H); x0, z0, x1, z1, k = map(float, sys.argv[3:8]); num = len(sys.argv) > 8
im = Image.new('RGB', (int((x1 - x0) * k), int((z1 - z0) * k)), (200, 215, 170)); d = ImageDraw.Draw(im); f = ImageFont.load_default(size=max(9, int(k * 1.2)))
P = lambda p: [((q[0] - x0) * k, (q[1] - z0) * k) for q in p]
for i, s in enumerate(D):
    if 'p' not in s: continue
    for ring in s['p']:
        if len(ring) < 2: continue
        g = F(ring)
        if g[:, 0].max() < x0 or g[:, 0].min() > x1 or g[:, 1].max() < z0 or g[:, 1].min() > z1: continue
        if s['f'] and len(ring) > 2: d.polygon(P(g), fill=tuple(s['f']))
        if s['s']: d.line(P(g), fill=tuple(s['s']), width=max(1, int(s['w'] * S * k)), joint='curve')
        if num and len(ring) > 2 and (s['f'] in ([179,178,182],[160,176,44],[199,199,202],[218,218,218])): c = P([g.mean(0)])[0]; d.text(c, str(i), fill=(120, 0, 0), font=f, anchor='mm')
for a in np.arange(np.ceil(x0 / 10) * 10, x1, 10): d.line(P([(a, z0), (a, z1)]), fill=(0, 0, 0) if a == 0 else (90, 90, 90), width=1); d.text(((a - x0) * k + 2, 2), f'{a:.0f}', fill=(0, 0, 0), font=f)
for a in np.arange(np.ceil(z0 / 10) * 10, z1, 10): d.line(P([(x0, a), (x1, a)]), fill=(0, 0, 0) if a == 0 else (90, 90, 90), width=1); d.text((2, (a - z0) * k + 2), f'{a:.0f}', fill=(0, 0, 0), font=f)
R = lambda a, b, c, e, col: d.rectangle([(a - x0) * k, (b - z0) * k, (c - x0) * k, (e - z0) * k], outline=col, width=3)
R(-14.4, -13.8, 13.7, 7.5, (255, 0, 0)); R(-54, 7.5, 46, 13, (255, 120, 0)); R(-31.5, -26.15, 46, -20.65, (255, 120, 0)); R(-9.4, -5.07, 9.12, 2.87, (200, 0, 255))
im.save(sys.argv[2]); print(im.size)
