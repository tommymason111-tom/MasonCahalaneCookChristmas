#!/usr/bin/env python3
# Max and Archie in starlight (js/xmas/extras/stars.js): made from the family's own photographs of them (assets/photos/), so it's really them up there.
#   python3 tools/starlight.py [masks]      -> assets/stars/dogs.webp      (needs numpy, scipy, pillow and opencv)
# Each is cut out of the photograph (an outline by eye, tidied along the fur by grabcut), turned to light (the fur's strands and the edge of them glow; their eyes and noses stay dark, with the
# glint left in), and given a tail, which neither photograph shows: a strip of their own ear, bent along a curve. 1024 x 512: Max, Archie (384 x 512 each), then a tail each (256 x 256).
import os, sys
import cv2, numpy as np
from scipy import ndimage as nd
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = {'max': [(45,440),(60,350),(110,270),(170,180),(250,120),(335,110),(350,85),(420,70),(480,95),(530,160),(545,215),(600,300),(615,420),(605,470),(575,490),(570,600),(545,680),(500,765),(440,765),(380,700),(300,690),(260,755),(180,765),(145,735),(150,640),(135,545),(90,520),(60,480)],
       'archie': [(55,270),(65,220),(95,180),(150,150),(200,90),(250,65),(310,85),(370,85),(430,150),(480,240),(515,350),(560,420),(610,520),(618,680),(625,780),(590,879),(110,879),(100,740),(85,600),(90,500),(130,440),(90,390),(90,350),(60,300)]}
disc = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
rng = np.random.default_rng(25)

def cut(im, n):
    h, w = im.shape[:2]; m = np.full((h, w), cv2.GC_BGD, np.uint8); a = np.zeros((h, w), np.uint8); cv2.fillPoly(a, [np.array(OUT[n], np.int32)], 1)
    m[cv2.dilate(a, disc(14)) > 0] = cv2.GC_PR_BGD; m[a > 0] = cv2.GC_PR_FGD; m[cv2.erode(a, disc(26)) > 0] = cv2.GC_FGD
    if n == 'archie': m[840:, 130:600] = cv2.GC_FGD
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK); f = ((m == 1) | (m == 3)).astype(np.uint8); c, l, s, _ = cv2.connectedComponentsWithStats(f)
    f = (l == 1 + np.argmax(s[1:, 4])).astype(np.uint8); return cv2.morphologyEx(cv2.morphologyEx(f, cv2.MORPH_CLOSE, disc(7)), cv2.MORPH_OPEN, disc(4))

# fur along the edge, not a line: the edge pushed in and out by streaky noise
def furry(f, amp=7):
    d = nd.distance_transform_edt(f) - nd.distance_transform_edt(1 - f); h, w = f.shape; q = nd.gaussian_filter(rng.normal(size=(h, w)), 1.6); q /= q.std(); b = nd.gaussian_filter(rng.normal(size=(h, w)), 6); b /= b.std()
    e = d + amp * 0.30 * q + amp * 0.6 * b + 1; c, l, st, _ = cv2.connectedComponentsWithStats((e > 0).astype(np.uint8)); return np.clip(e / 6, 0, 1) * (l == 1 + np.argmax(st[1:, 4])), d

def light(im, a, d, n):
    c = im[..., ::-1].astype(np.float32) / 255; L = c @ np.array([0.3, 0.59, 0.11], np.float32); inside = a > 0.02; lo, hi = np.percentile(L[inside], [2, 99.2]); k = np.clip((L - lo) / (hi - lo), 0, 1.15)
    if n == 'archie': k = k ** 0.62      # (a black dog: it's the shine on the curls that makes him)
    else: k = k ** 1.35
    fine = L - nd.gaussian_filter(L, 3.0); wide = L - nd.gaussian_filter(L, 14); s = np.std(fine[inside]); fine = np.clip(fine / (3.2 * s), -1, 1.6); s = np.std(wide[inside]); wide = np.clip(wide / (3 * s), -1, 1.4)
    rim = np.exp(-np.clip(d, 0, None) / 9.0); g = 0.50 * k + 0.42 * np.clip(fine, 0, None) + 0.14 * np.clip(wide, 0, None) + 0.42 * rim * (0.6 + 0.4 * np.clip(fine, 0, 1)); g *= 1 + 0.35 * np.clip(fine, -1, 0)
    # the colour of starlight, with a little of their own left in (a tongue, a red collar, a gold tag)
    tint = np.array([0.80, 0.90, 1.0] if n == 'max' else [0.62, 0.80, 1.0], np.float32); hue = c / np.maximum(1e-3, L[..., None]); sat = c.max(-1) - c.min(-1); own = np.clip((sat - (0.16 if n == 'max' else 0.12)) / 0.14, 0, 1) * 0.85; own = nd.gaussian_filter(own, 1.2)[..., None]
    if n == 'max': warm = own.copy(); keep = np.zeros_like(L); keep[575:625, 215:300] = 1; keep[530:572, 295:372] = 1; own = warm * nd.gaussian_filter(keep, 5)[..., None]
    col = tint * (1 - own) + np.clip(hue, 0, 2.2) * own; g = g * 1.95 if n == 'max' else g * 1.25; g = np.where(g > 0.7, 0.7 + 0.3 * np.tanh((g - 0.7) / 0.3), g); return np.clip(g[..., None] * col * (1 + (0.1 if n == 'max' else 0.4) * own), 0, 1)      # (Max was a little white dog: he's the brighter)

# a tail: a strip down their own ear (src: top, bottom, how wide), bent along a curve (P: from the root) and tapering (W)
def tail(rgb, src, P, W, size=512):
    P = np.array(P, float); t = np.linspace(0, 1, len(P)); T = np.linspace(0, 1, 400); from scipy.interpolate import CubicSpline
    C = CubicSpline(t, P)(T); wd = np.interp(T, np.linspace(0, 1, len(W)), W); yy, xx = np.mgrid[0:size, 0:size].astype(np.float32); from scipy.spatial import cKDTree
    d, i = cKDTree(C).query(np.stack([xx.ravel(), yy.ravel()], 1)); i = i.reshape(size, size); g = np.gradient(C, axis=0); g /= np.linalg.norm(g, axis=1)[:, None]; sx, sy = xx - C[i, 0], yy - C[i, 1]; side = sx * -g[i, 1] + sy * g[i, 0]; along = T[i]
    (x0, y0), (x1, y1), hw = src; ax = np.array([x1 - x0, y1 - y0], float); ln = np.hypot(*ax); ax /= ln; u = side / np.maximum(1, wd[i]) * hw; droop = np.abs(side) / np.maximum(1, wd[i]) * 0.10; s = np.clip(along - droop, 0, 1) * ln
    mx = (x0 + ax[0] * s - ax[1] * u).astype(np.float32); my = (y0 + ax[1] * s + ax[0] * u).astype(np.float32); tex = cv2.remap(rgb.astype(np.float32), mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    n1 = nd.gaussian_filter(rng.normal(size=(size, size)), 2.2); n1 /= n1.std(); n2 = nd.gaussian_filter(rng.normal(size=(size, size)), 8); n2 /= n2.std(); D = np.hypot(sx, sy); e = wd[i] - D + 2.5 * n1 + 9 * n2 + 5 * np.sin(along * 60 + side * 0.10); a = np.clip(e / 9, 0, 1) * np.clip(along / 0.10, 0, 1); rim = np.exp(-np.clip(wd[i] - D, 0, None) / 12)[..., None] * np.array([0.66, 0.82, 1.0]) * 0.34
    return np.clip(tex * 1.05 + rim, 0, 1), a

cells = []; page = np.zeros((512, 1024, 4), np.float32); tails = {}
for i, n in enumerate(('max', 'archie')):
    im = cv2.imread(f'{R}/assets/photos/{n}.jpg'); f = cut(im, n); a, d = furry(f, 7 if n == 'max' else 6); rgb = light(im, a, d, n); H, W = f.shape
    if n == 'archie': y = np.arange(H)[:, None]; x = np.arange(W)[None]; a = a * np.clip((872 - y - 26 * np.sin(x / 41.0) - 14 * np.sin(x / 17.0)) / 150, 0, 1) ** 1.2      # (his photograph stops at his chest: he fades away into the stars there)
    p = np.dstack([rgb * a[..., None], a]); page[:, i * 384:(i + 1) * 384] = cv2.resize(p, (384, 512), interpolation=cv2.INTER_AREA)
    # (in its own 512 square, its root at the bottom left)
    if n == 'max': t, ta = tail(rgb, ((562, 240), (585, 470), 26), [(80, 480), (110, 330), (190, 200), (310, 150), (410, 215)], [40, 74, 92, 78, 26])
    else: t, ta = tail(rgb, ((455, 190), (455, 560), 42), [(60, 430), (170, 440), (290, 385), (380, 270), (420, 130)], [46, 66, 72, 58, 20])
    q = np.dstack([t * ta[..., None], ta]); page[i * 256:(i + 1) * 256, 768:] = cv2.resize(q, (256, 256), interpolation=cv2.INTER_AREA)
# (kept multiplied up: the light's added on, the rest only says how much of what's behind it hides)
os.makedirs(f'{R}/assets/stars', exist_ok=True); A = page[..., 3:]; rgb = page[..., :3]; img = (np.clip(np.dstack([rgb, A]), 0, 1) * 255 + 0.5).astype(np.uint8)
Image.fromarray(img, 'RGBA').save(f'{R}/assets/stars/dogs.webp', quality=84, method=6, exact=True); print(os.path.getsize(f'{R}/assets/stars/dogs.webp') // 1024, 'KB')
