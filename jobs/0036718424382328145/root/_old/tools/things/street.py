# THE STREET THAT SHINES IN THE CARS: street.py <folder of six views each> : the bare light all round, outside each of Nan's houses, as the game itself draws it (six square views,
# 90 degrees each: +x -x +y -y +z -z, floats, against how bright the open sky makes a white card lying in the shade), made into one small square picture: assets/things/street_<place>.webp.
# It's laid out as an eight-sided ball opened flat: straight up in the middle, the horizon a diamond round it, the ground in the four corners. The square root of the light over MOST, so the dark end keeps its steps.
import sys, os, numpy as np; from PIL import Image; from scipy.ndimage import map_coordinates, gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__)); MOST, N = 6.0, 256
def look(D, d):
    """what's seen along d, from the six views"""
    F = [((1, 0, 0), (0, 1, 0)), ((-1, 0, 0), (0, 1, 0)), ((0, 1, 0), (0, 0, 1)), ((0, -1, 0), (0, 0, 1)), ((0, 0, 1), (0, 1, 0)), ((0, 0, -1), (0, 1, 0))]; o = np.zeros(d.shape); best = np.full(len(d), -1.)
    for k, (f, u) in enumerate(F):
        f, u = np.array(f, float), np.array(u, float); r = np.cross(f, u); z = d @ f; w = z > best; best = np.where(w, z, best); i = np.flatnonzero(w & (z > .5)); n = D[k].shape[0]; x, y = (d[i] @ r) / z[i], (d[i] @ u) / z[i]
        for c in range(3): o[i, c] = map_coordinates(D[k][..., c], [(y + 1) / 2 * n - .5, (x + 1) / 2 * n - .5], order=1, mode='nearest')      # (rows from the bottom up, as they came off the chip)
    return o
def make(folder, place, white, tidy=1.0):
    D = [np.fromfile(f'{folder}/{place}_{k}.bin', 'f4').reshape(192, 192, 4)[..., :3].astype(float) / white for k in range(6)]; S = 4; g = (np.arange(N * S) + .5) / (N * S) * 2 - 1; X, Z = np.meshgrid(g, g); y = 1 - np.abs(X) - np.abs(Z); low = y < 0
    x = np.where(low, (1 - np.abs(Z)) * np.where(X < 0, -1, 1), X); z = np.where(low, (1 - np.abs(X)) * np.where(Z < 0, -1, 1), Z); d = np.stack([x, y, z], -1).reshape(-1, 3); d /= np.linalg.norm(d, axis=1, keepdims=True); C = np.maximum(look(D, d), .004)
    ring = (d[:, 1] < -.13) & (d[:, 1] > -.24); road = np.median(C[ring], 0); k = np.clip((-d[:, 1] - .14) / .2, 0, 1)[:, None]; C = C * (1 - k) + road * k      # (right by your feet: plain road, not the shade of whatever's parked there)
    C = np.minimum(C, MOST).reshape(N, S, N, S, 3).mean((1, 3)); im = Image.fromarray((np.sqrt(np.clip(C / MOST, 0, 1)) * 255 + .5).astype('u1')); return im, C
if __name__ == '__main__':
    for a in sys.argv[2:]:      # (place=how bright the white card was)
        p, w = a.split('='); im, C = make(sys.argv[1], p, float(w)); f = os.path.normpath(os.path.join(HERE, f'../../assets/things/street_{p}.webp')); im.save(f, quality=88, method=6); print(f, os.path.getsize(f), 'bytes; middling light', C.mean((0, 1)).round(2))
