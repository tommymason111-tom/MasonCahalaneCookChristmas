# Packs every thing that's been made (work/out/) into assets/things/ for the game (js/things.js reads them):
#   python pack.py            (needs numpy pillow scipy; astc-encoder-py for the phones' and headsets' pictures: ASTC=<a python that has it>)
# A set each for things in both houses, only Sandy Bay's and only Tewkes Road's. A set is
#   <set>.geo.tex    gzip: [length of the list, 4 bytes][the list, JSON][the numbers]: every shape (points to a hundredth of a millimetre or so)
#   <set>.lo.tex     gzip, the same: its two pictures for phones' and headsets' chips (ASTC), 1024 wide and smaller;  <set>.hi.tex: the 2048 ones, a moment after
#   <set>_c.webp / <set>_n.webp    the same two pictures for computers: the colours; and the bumps (red, green) and shine (blue)
import os, sys, json, gzip, struct, subprocess, io, shutil
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('THINGS_WORK') or os.path.join(HERE, 'work'); OUT = os.path.normpath(os.path.join(HERE, '../../assets/things'))
SETS = json.load(open(os.path.join(HERE, 'sets.json')))      # (which things go in which file; anything that's in neither house's list goes in 'both')
for f in sorted(os.listdir(HERE)):      # (and each lot's own list beside it: sets_<lot>.json)
    if f.startswith('sets_') and f.endswith('.json'):
        for k, l in json.load(open(os.path.join(HERE, f))).items(): SETS[k] = SETS.get(k, []) + [i for i in l if i not in SETS.get(k, [])]
QUICK = os.environ.get('QUICK')      # (QUICK=1: only the computers' pictures, in a hurry, to have a look in the game: never commit those)


def pack_squares(items):
    """squares into the smallest page they fit (2048 across, or 4096 if there are a lot): biggest first, each on a grid of its own size; or, if they don't fit that way, wherever there's room"""
    for W, H in [(2048, h) for h in (256, 512, 1024, 1536, 2048, 2304, 2560, 3072)] + [(4096, h) for h in (2048, 2560, 3072, 3584, 4096, 4608, 5120)]:
        for u in (64, 32):
            G = np.zeros((H // u, W // u), bool); at = {}
            for i, s in sorted(items, key=lambda t: (-t[1], t[0])):
                n = -(-s // u); st = max(1, {6: 2, 3: 1}.get(n, n)) if u == 64 else 2 if s % 64 == 0 else 1; I = np.pad(G.astype('i4').cumsum(0).cumsum(1), ((1, 0), (1, 0))); free = np.argwhere((I[n:, n:] - I[:-n, n:] - I[n:, :-n] + I[:-n, :-n])[::st, ::st] == 0)
                if not len(free): break
                y, x = free[0] * st; G[y:y + n, x:x + n] = True; at[i] = (int(x) * u, int(y) * u)
            if len(at) == len(items): return W, H, at
    raise SystemExit('too many pictures for one page')


def write(path, head, blobs):
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * ((4 - len(h) % 4) % 4)
    b = io.BytesIO(); g = gzip.GzipFile(fileobj=b, mode='wb', compresslevel=9, mtime=0); g.write(struct.pack('<I', len(h)) + h + b''.join(blobs)); g.close(); open(path, 'wb').write(b.getvalue()); return len(b.getvalue())


def main():
    os.makedirs(OUT, exist_ok=True); src = os.path.join(WORK, 'out'); ids = sorted(f[:-4] for f in os.listdir(src) if f.endswith('.npz')); where = {}; [where.setdefault(i, set()).add(s) for s, l in SETS.items() if s != 'skip' for i in l]; where = {i: {'both'} if 'both' in s else s for i, s in where.items()}      # (one that's on each house's list goes in each one's file: the parked cars)
    for S in [s for s in os.environ.get('ONLY', 'both sandybay tewkes cars').split()]:
        L = [i for i in ids if S in where.get(i, {'both'}) and i not in SETS.get('skip', [])]
        L = [i for i in L if 'v' in np.load(os.path.join(src, i + '.npz')).files]      # (a shared picture, like the plants' leaves, has no shape of its own)
        if not L: continue
        D = {i: np.load(os.path.join(src, i + '.npz')) for i in L}; M = {i: json.loads(str(D[i]['meta'])) for i in L}
        own = lambda i: M[i].get('pic') or i; P2 = lambda i: M[i].get('pic2'); PX = {}      # (whose picture each wears: its own; or one that several share, like all the plants' sheet of leaves ('pic'); or its own and a shared one ('pic2': more of it, v2 and i2))
        for i in L:
            for p in (own(i), P2(i)):
                if p and p not in PX: PX[p] = M[p]['tex'] if p in M else Image.open(os.path.join(src, p + '_c.png')).size[0]
        TALL = {p: Image.open(os.path.join(src, p + '_c.png')).size for p in PX}      # (a sheet may be taller than it's wide, if it's the only picture there is)
        W, H, at = pack_squares(list(PX.items())) if len(PX) > 1 else (*TALL[own(L[0])], {own(L[0]): (0, 0)}); C = Image.new('RGB', (W, H), (128, 128, 128)); N = Image.new('RGB', (W, H), (128, 128, 40)); blobs, o, things = [], 0, {}
        def put(a):
            nonlocal o
            b = a.tobytes(); b += b'\0' * ((4 - len(b) % 4) % 4); blobs.append(b); o += len(b); return o - len(b)
        def shape(v, i, uv=None, col=False, a=None):
            p = v[:, :3]; lo, hi = p.min(0), p.max(0); d = np.maximum(hi - lo, 1e-6); n = v[:, 3:6]; n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
            r = dict(n=len(v), t=len(i) // 3, lo=[round(float(x), 6) for x in lo], d=[round(float(x), 6) for x in d], p=put(np.round((p - lo) / d * 65535).astype('<u2')), k=put(np.round(n * 127).astype('i1')), i=put(i.astype('<u2') if len(v) < 65536 else i.astype('<u4')))
            if col: r['c'] = put(np.round(np.clip(v[:, 6:10], 0, 1) * 255).astype('u1'))
            else: r['u'] = put(np.round(np.clip(uv, 0, 1) * 65535).astype('<u2'))
            if a is not None: r['a'] = put(a.astype('u1'))      # (what it's dyed, and the soft dark in its creases: soft.py)
            return r
        for p, (x, y) in at.items(): C.paste(Image.open(os.path.join(src, p + '_c.png')), (x, y)); N.paste(Image.open(os.path.join(src, p + '_n.png')), (x, y))
        on = lambda v, p: (np.clip(v[:, 6:8], 0, 1) * TALL[p] + at[p]) / (W, H)
        for i in L:
            v, ii = D[i]['v'], D[i]['i']; uv = on(v, own(i))
            if P2(i): ii = np.concatenate([ii.astype('u4'), D[i]['i2'].astype('u4') + len(v)]); uv = np.concatenate([uv, on(D[i]['v2'], P2(i))]); v = np.concatenate([v[:, :8], D[i]['v2']])
            things[i] = dict(size=M[i]['size'], s=shape(v, ii, uv, a=D[i]['a'] if 'a' in D[i] else None)); 
            if 'l' in D[i]: things[i]['s']['l'] = put(D[i]['l'].astype('u1')); things[i]['s']['o'] = 153      # (the inside of a car: how much daylight gets to each corner (cabin.py), and how much of the sun does, through the glass)
            if 'moves' in M[i]: things[i]['mv'] = M[i]['moves']      # (what opens or turns: where, about what, how far, and which corners are its own. js/xmas/car_parts.js)
            if 'gv' in D[i]: things[i]['g'] = shape(D[i]['gv'], D[i]['gi'], col=True)
        new = os.path.join(WORK, 'new-' + S + ('-%d' % os.getpid() if QUICK else '')); os.makedirs(new, exist_ok=True)      # (made to one side, and all swapped in together: the shapes never go with another pack's pictures)
        n1 = write(os.path.join(new, S + '.geo.tex'), dict(w=W, h=H, **({'dyed': 1} if any('a' in t['s'] for t in things.values()) else {}), things=things), blobs); C.save(os.path.join(new, S + '_c.webp'), quality=94, method=0 if QUICK else 6); N.save(os.path.join(new, S + '_n.webp'), quality=95, method=0 if QUICK else 6)
        if QUICK:
            for f in ('.geo.tex', '_c.webp', '_n.webp'): shutil.move(os.path.join(new, S + f), os.path.join(OUT, S + f))
            print(S, len(L), 'things', f'{W}x{H}', 'QUICK: computers only', flush=True); continue
        C.save(os.path.join(WORK, S + '_c.png')); N.save(os.path.join(WORK, S + '_n.png'))
        r = subprocess.run([os.environ.get('ASTC', sys.executable), os.path.join(HERE, 'astc.py'), os.path.join(WORK, S), os.path.join(new, S), str(1024 * int(os.environ.get('LO', {'cars': 640, 'fitsb': 600}.get(S, 1300))))], capture_output=True, text=True)
        if r.returncode: print(S, 'FAILED, left as it was: no phone pictures:', r.stderr[-300:], flush=True); continue
        for f in ('.geo.tex', '.lo.tex', '.hi.tex', '_c.webp', '_n.webp'): shutil.move(os.path.join(new, S + f), os.path.join(OUT, S + f))
        sz = {f: round(os.path.getsize(os.path.join(OUT, f)) / 1e6, 2) for f in sorted(os.listdir(OUT)) if f.startswith(S)}; print(S, len(L), 'things', f'{W}x{H}', sum(t['s']['t'] + t.get('g', {}).get('t', 0) for t in things.values()), 'triangles', sz, flush=True)


if __name__ == '__main__': main()
