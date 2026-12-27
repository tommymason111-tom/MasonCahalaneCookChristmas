# Packs the park's layers (work/<name>_c.png and _n.png, 1024 square) into assets/park/ for js/levels/park_mat.js, and writes its table of them there.
#   python pack.py        (needs numpy pillow, and astc-encoder-py: the python that has it)      QUICK=1: rough and fast, only to have a look
#   ONLY=tarmac,kerb python pack.py        just those (the only ones that have to be in work/), put in among the rest as they are in assets/park/
#   park.lo.tex / park.hi.tex    phones and headsets (ASTC, straight to the chip), gzip: [length of the list, 4 bytes][the list, JSON][every size of picture, all its layers one after another]: 256 and smaller / 1024 and 512
#   park.lo.web / park.hi.web    computers: the same start (not gzipped), then a WebP for each layer: 256 / 1024
# Every picture goes in upside down (the bottom row first), so v goes up the picture.
import os, sys, json, gzip, struct, io, re, hashlib
from concurrent.futures import ThreadPoolExecutor
import numpy as np, astc_encoder as A
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = os.environ.get('PARK_WORK') or os.path.join(HERE, 'work'); OUT = os.path.normpath(os.path.join(HERE, '../../assets/park')); JS = os.path.normpath(os.path.join(HERE, '../../js/levels/park_mat.js')); T = json.load(open(os.path.join(HERE, 'layers.json')))
QUICK = os.environ.get('QUICK'); Q = float(os.environ.get('ASTC_Q', 5 if QUICK else 80)); BLOCK = {'c': int(os.environ.get('BLOCK_C', 6)), 'n': int(os.environ.get('BLOCK_N', 6))}; SIZE = 1024; LO = 256
lin = lambda s: np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4); gam = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - .055)
GREY = {t['n']: t['sat'] for t in T if t.get('sat')}      # (how much of its colour is kept)
SUN = {t['n']: t['mean'] for t in T if t.get('mean')}      # (the ones that take a tint: how bright they are on average, so a tint comes out as itself)
def read(n, k):
    im = Image.open(f'{WORK}/{n}_{k}.png').convert('RGBA'); im = im if im.size == (SIZE, SIZE) else im.resize((SIZE, SIZE), Image.LANCZOS); a = np.asarray(im)[::-1].astype('f4') / 255
    if k == 'c' and n in GREY: g = a[..., :3].mean(-1, keepdims=True); a = np.dstack([g + (a[..., :3] - g) * GREY[n], a[..., 3]])
    if k == 'c' and n in SUN: l = lin(a[..., :3]); l = l * SUN[n] / l.mean(); hot = np.maximum(l.max(-1, keepdims=True), 1e-6); l = l * (np.where(hot > .85, .85 + .15 * np.tanh((hot - .85) / .15), hot) / hot); a = np.dstack([gam(l), a[..., 3]]).astype('f4')
    return a
def sizes(a, srgb):
    a = a.copy(); a[..., :3] = lin(a[..., :3]) if srgb else a[..., :3]; al = a[..., 3:4]; out = []; p = np.dstack([a[..., :3] * np.maximum(al, 1e-3), np.maximum(al, 1e-3)])      # (halved with their see-through parts not counting)
    while True:
        c = p[..., :3] / p[..., 3:4]; q = np.dstack([gam(c) if srgb else c, p[..., 3]]); out.append((np.clip(q, 0, 1) * 255 + .5).astype('u1').copy())
        if p.shape[0] == 1: return out
        p = (p[0::2, 0::2] + p[1::2, 0::2] + p[0::2, 1::2] + p[1::2, 1::2]) / 4
KEEP = os.path.join(WORK, 'packed'); os.makedirs(KEEP, exist_ok=True)
def kept(f):      # (packed once, kept: only the pictures that changed are done again)
    def g(px, *a):
        k = os.path.join(KEEP, hashlib.sha1(px.tobytes() + repr((f.__name__, a, Q, QUICK, px.shape)).encode()).hexdigest())
        if os.path.exists(k): return open(k, 'rb').read()
        d = f(px, *a); open(k, 'wb').write(d); return d
    return g
@kept
def enc(px, b, srgb): h, w = px.shape[:2]; cx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR_SRGB if srgb else A.ASTCProfile.LDR, b, b, 1, Q)); return bytes(cx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA')))
@kept
def webp(px): b = io.BytesIO(); a = px[..., 3].min() < 255; Image.fromarray(px if a else px[..., :3]).save(b, 'WEBP', quality=93, method=0 if QUICK else 6, exact=True); return b.getvalue()
def write(path, head, blobs, zipped):
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * ((4 - len(h) % 4) % 4); d = struct.pack('<I', len(h)) + h + b''.join(blobs)
    if zipped: bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(d); g.close(); d = bio.getvalue()
    open(path, 'wb').write(d); return hashlib.sha1(d).hexdigest()[:8], len(d)
def main():
    os.makedirs(OUT, exist_ok=True); L = {'c': [t['n'] for t in T], 'n': [t['n'] for t in T if not t.get('flat')]}; assert L['c'][:len(L['n'])] == L['n'], 'the layers with bumps come first'
    P = {k: [sizes(read(n, k), k == 'c') for n in L[k]] for k in 'cn'}; plain = [int(''.join('%02x' % v for v in p[-1][0, 0, :3]), 16) for p in P['c']]; F = {}; unpacked = packed = 0
    for w, pick in (('lo', lambda s: s <= LO), ('hi', lambda s: s > LO)):
        blobs, o, head, web, wo, whead = [], 0, {}, [], 0, {}
        for k in 'cn':
            lv = []
            for i, a in enumerate(P[k][0]):
                s = a.shape[0]
                if not pick(s): continue
                with ThreadPoolExecutor(2) as ex: d = b''.join(ex.map(lambda p: enc(p[i], BLOCK[k], k == 'c'), P[k]))
                lv.append([s, s, o, len(d)]); packed += len(d); unpacked += s * s * 4 * len(P[k]); d += b'\0' * ((16 - len(d) % 16) % 16); blobs.append(d); o += len(d)
            head[k] = dict(block=BLOCK[k], depth=len(P[k]), levels=lv); j = 2 if w == 'lo' else 0; pics = []
            for p in P[k]: b = webp(p[j]); pics.append([wo, len(b)]); web.append(b); wo += len(b)
            whead[k] = dict(size=SIZE >> j, depth=len(P[k]), pics=pics)
        for f, h, b, z in ((f'park.{w}.tex', head, blobs, True), (f'park.{w}.web', whead, web, False)): F[f], n = write(os.path.join(OUT, f), h, b, z); print(f, round(n / 1e6, 2), 'MB', flush=True)
    table(plain, F); print(len(L['c']), 'colour layers,', len(L['n']), 'with bumps; on the chip:', round(packed / 1e6, 1), 'MB packed (phones, headsets),', round(unpacked / 1e6), 'MB unpacked (computers)')
def table(plain, F):
    L = {'n': [t['n'] for t in T if not t.get('flat')]}; s = open(JS).read(); t = 'const TABLE = [%s], BUMPY = %d, FILES = %s;' % (', '.join(json.dumps([q['n'], q['m'], q['bump'], q['wander'], plain[i]]) for i, q in enumerate(T)), len(L['n']), json.dumps(F)); s = re.sub(r'(/\*<pack>\*/).*?(/\*</pack>\*/)', lambda m: m[1] + t + m[2], s, flags=re.S); open(JS, 'w').write(s)
def only(names):
    at = {'c': [t['n'] for t in T], 'n': [t['n'] for t in T if not t.get('flat')]}; new = {(n, k): sizes(read(n, k), k == 'c') for n in names for k in 'cn'}; F = {}
    old = json.loads(re.search(r'const TABLE = (\[\[.*?\]\]), BUMPY', open(JS).read()).group(1)); plain = [q[4] for q in old]
    for n in names: plain[at['c'].index(n)] = int(''.join('%02x' % v for v in new[n, 'c'][-1][0, 0, :3]), 16)
    for w in ('lo', 'hi'):
        for ext in ('tex', 'web'):
            f = f'park.{w}.{ext}'; d = open(os.path.join(OUT, f), 'rb').read(); d = gzip.decompress(d) if ext == 'tex' else d; n0 = struct.unpack('<I', d[:4])[0]; head = json.loads(d[4:4 + n0]); body = bytearray(d[4 + n0:])
            if ext == 'tex':
                for k in 'cn':
                    for s, _, o, size in head[k]['levels']:
                        one = size // head[k]['depth']
                        for n in names: b = enc(next(p for p in new[n, k] if p.shape[0] == s), head[k]['block'], k == 'c'); assert len(b) == one, (n, k, s, len(b), one); i = o + at[k].index(n) * one; body[i:i + one] = b
                F[f], size = write(os.path.join(OUT, f), head, [bytes(body)], True)
            else:
                web, o = [], 0
                for k in 'cn':
                    for i, (a, size) in enumerate(head[k]['pics']): n = at[k][i]; b = webp(next(p for p in new[n, k] if p.shape[0] == head[k]['size'])) if n in names else bytes(body[a:a + size]); head[k]['pics'][i] = [o, len(b)]; web.append(b); o += len(b)
                F[f], size = write(os.path.join(OUT, f), head, web, False)
            print(f, round(size / 1e6, 2), 'MB', flush=True)
    table(plain, F)
only(os.environ['ONLY'].split(',')) if os.environ.get('ONLY') else main()
