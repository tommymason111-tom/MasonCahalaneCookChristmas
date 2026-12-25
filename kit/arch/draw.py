import json, sys, numpy as np
from PIL import Image, ImageDraw
# draw.py in.json out.png pixels-to-a-degree : a rough likeness of how it looks up there
d = json.load(open(sys.argv[1])); P = float(sys.argv[3]); D = d['size'] * P; H = int(40 * P); im = np.zeros((H, H, 3), np.float32); im[:] = np.array([0.045, 0.085, 0.24]); mx, my = d['mid']
at = lambda x, y: ((x - mx) * D + H / 2, (y - my) * D + H / 2)
def dot(x, y, s, b, c, kind=0):
    px, py = at(x, y); r = max(s * P, 0.75); R = int(np.ceil(r * (2.1 if kind else 1.5))) + 1; x0, y0 = int(px) - R, int(py) - R
    if x0 < 0 or y0 < 0 or x0 + 2 * R >= H or y0 + 2 * R >= H: return
    gy, gx = np.mgrid[y0:y0 + 2 * R + 1, x0:x0 + 2 * R + 1]; u, w = (gx - px) / r, (gy - py) / r; r2 = u * u + w * w; q = (s * P / r) ** 1.6
    if kind: e = np.clip(1 - r2, 0, None); v = np.exp(-r2 * 110) * 1.7 + 0.16 * np.exp(-r2 * 20) + 0.035 * e ** 3 + 0.16 * (np.exp(-abs(u) * 46 - abs(w) * 7) + np.exp(-abs(w) * 46 - abs(u) * 7)) * e
    else: v = np.exp(-r2 * 4) * q
    im[y0:y0 + 2 * R + 1, x0:x0 + 2 * R + 1] += (v * b * 2)[..., None] * np.array(c)
lay = np.zeros((H, H, 3), np.float32); Q = 3
def line(pts, w, c, b):
    global lay
    xs = [q[0] for q in pts]; ys = [q[1] for q in pts]; x0, y0 = max(0, int(min(xs)) - 4), max(0, int(min(ys)) - 4); x1, y1 = min(H, int(max(xs)) + 5), min(H, int(max(ys)) + 5)
    if x1 <= x0 or y1 <= y0: return
    t = Image.new('L', ((x1 - x0) * Q, (y1 - y0) * Q)); ImageDraw.Draw(t).line([((x - x0) * Q, (y - y0) * Q) for x, y in pts], fill=255, width=max(1, int(round(w * Q)))); t = np.asarray(t.resize((x1 - x0, y1 - y0), Image.BOX), np.float32) / 255
    lay[y0:y1, x0:x1] += t[..., None] * np.array(c) * b * 2 * 0.62
for P_, b, c in d['lines']: line([at(*p) for p in P_], 0.075 * P * 1.2, c, b)
for x0, y0, x1, y1, b in d['joins']:
    a, e = np.array(at(x0, y0)), np.array(at(x1, y1)); l = np.linalg.norm(e - a); g = min(l * 0.3, 0.6 * P); u = (e - a) / max(l, 1); line([tuple(a + u * g), tuple(e - u * g)], 0.10 * P * 1.2, [0.42, 0.62, 1], 0.34 * b)
im += lay
for x, y, s, b, c in d['dots']: dot(x, y, s, b * 0.75, c)
for x, y, s, c in d['stars']: dot(x, y, 0.34 + 0.24 * s, 0.38 + 0.19 * s, c, 1)
im = np.clip(im, 0, 1) ** (1 / 1.5); Image.fromarray((im * 255).astype(np.uint8)).save(sys.argv[2])
