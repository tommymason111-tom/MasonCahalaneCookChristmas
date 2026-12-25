# see.py folder out names... : the pictures made, on a mid grey, side by side
import sys, json, numpy as np, bpy
from PIL import Image, ImageDraw
D, O, N = sys.argv[1], sys.argv[2], sys.argv[3:]; K = json.load(open(D + '/leaves.json')) if not N else {n: 0 for n in N}
gam = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055); T = []
for n in K:
    i = bpy.data.images.load(f'{D}/{n}.exr'); i.colorspace_settings.name = 'Linear Rec.709'; w, h = i.size; a = np.zeros(w * h * 4, 'f4'); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1]; al = np.clip(a[..., 3:], 0, 1); c = a[..., :3] * 2.2 + 0.22 * (1 - al); t = Image.fromarray((np.clip(gam(c), 0, 1) * 255).astype('u1')); print(n, w, h, 'mean', (a[..., :3].sum((0, 1)) / al.sum()).round(3), 'cover', al.mean().round(2)); T.append((n, t))
H = 330; X = Y = 0; W = 1800; out = Image.new('RGB', (W, 4000), (40, 40, 40)); d = ImageDraw.Draw(out)
for n, t in T:
    s = min(H / t.height, 440 / t.width); t = t.resize((max(1, int(t.width * s)), max(1, int(t.height * s))), Image.LANCZOS)
    if X + t.width > W: X = 0; Y += H + 6
    out.paste(t, (X, Y)); d.text((X + 3, Y + 3), n, fill=(255, 255, 255)); X += t.width + 6
out.crop((0, 0, W, Y + H)).save(O, quality=90)
