# (used by clubin.py) puts the inside of the clubhouse in its files, as js/levels/clubin.js reads them:
#   clubin.tex        the shapes, near and far, gzipped: a piece at a time (the room, the bar, behind the bar, the odds and ends, the tables each end)
#   clubin.pics.tex   the pictures for phones and headsets (ASTC): 'wear' (what things are made of, and everything with writing on), 'light' (the light on the
#                     big flat pieces) and 'round' (what you'd see all round from over the tables and from over the bar, for what shines)
#   clubin.pics.web   the same for computers (WebP, and PNG for the light)
import sys, os, io, re, json, gzip, struct, hashlib, subprocess
import numpy as np
from PIL import Image
import clubin as C, clubin_art as A, clubin_parts as P, clubin_kit as K, clubin_left as LEFT, clubspec as CS
GROUPS = ['room', 'bar', 'back', 'bits', 'north', 'south', 'end', 'pool', 'work', 'under']
gam = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - .055); ungam = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def head(d): h = json.dumps(d, separators=(',', ':')).encode(); return h + b' ' * ((4 - len(h) % 4) % 4)
def pad(b, n=4): return b + b'\0' * ((n - len(b) % n) % n)
def squash(b): bio = io.BytesIO(); g = gzip.GzipFile(fileobj=bio, mode='wb', compresslevel=9, mtime=0); g.write(b); g.close(); return bio.getvalue()
def root(v, top): return (np.sqrt(np.clip(np.nan_to_num(v), 0, top) / top) * 255 + .5).astype('u1')

def fill(M, L, on):      # (a corner tucked right inside something else comes out black: it takes the light of the lit corners of its own triangles)
    I = M['I']; dark = (L.sum(1) < .012) & ~on
    for _ in range(3):
        acc = np.zeros_like(L); n = np.zeros(len(L))
        for a in range(3):
            for b in range(3):
                if a != b: q = I[:, a]; r = I[:, b]; ok = dark[q] & ~dark[r]; np.add.at(acc, q[ok], L[r[ok]]); np.add.at(n, q[ok], 1)
        ok = dark & (n > 0); L[ok] = acc[ok] / n[ok, None] * .8; dark &= ~ok
    return L
def shapes(Z):
    out, blobs, o = {}, [], 0; at = None; lv = {}
    for far in (False, True):
        h, M = C.heap(far); at = at or C.shelve(h.rects); uv, on = C.settle(M, at); C.LIT = C.LIT if far else [dict(M, LM=uv)]; L = raised(M, LEFT.mend(M, fill(M, Z['far' if far else 'near'].astype('f8').copy(), on))); own = LEFT.table_side(M); lt = np.zeros((len(L), 4), 'u1'); lt[:, :3] = root(L, C.HDR); q = np.clip(np.round(uv[on] * 65535), 0, 65535).astype('u2'); lt[on] = np.stack([q[:, 0] & 255, q[:, 0] >> 8, q[:, 1] & 255, q[:, 1] >> 8], 1); G = {}; g0 = np.where(M['G'] == 'top', 'bar', M['G'])
        for g in GROUPS:
            I = M['I'][g0 == g]
            if not len(I): continue
            ids, inv = np.unique(I, return_inverse=True); I = inv.reshape(-1, 3); n = len(ids); assert n < 65536
            # (corners in the order they're drawn: quicker on the chip, smaller in the file)
            order = np.full(n, -1); k = 0; f = I.ravel(); _, first = np.unique(f, return_index=True); seq = f[np.sort(first)]; order[seq] = np.arange(n); I = order[I]; ids = ids[seq]
            p = np.round(M['P'][ids], 4); lo, hi = p.min(0), p.max(0); d = np.maximum(hi - lo, 1e-4); pq = np.round((p - lo) / d * 65535).astype('u2'); u = M['UV'][ids]; ul, uh = u.min(0), u.max(0); ud = np.maximum(uh - ul, 1e-4); uq = np.round((u - ul) / ud * 65535).astype('u2'); nq = np.zeros((n, 4), 'i1'); nq[:, :3] = np.round(np.nan_to_num(M['N'][ids]) * 127); c = np.zeros((n, 4), 'u1'); c[:, :3] = np.round(np.sqrt(np.clip(M['C'][ids, :3], 0, 2) / 2) * 255); c[:, 3] = np.round(np.clip(M['C'][ids, 3], 0, 1) * 255); w = np.zeros((n, 4), 'u1'); w[:, 0] = M['L'][ids]; w[:, 1] = M['K'][ids]; w[:, 2] = on[ids]; w[:, 3] = 1 if g in ('bar', 'back', 'work', 'under') else np.where(own[ids], 0, 2) if g == 'pool' else 0; r = dict(n=n, t=len(I), lo=[round(float(v), 5) for v in lo], d=[round(float(v), 6) for v in d], ul=[round(float(v), 5) for v in ul], ud=[round(float(v), 6) for v in ud])
            for k, b in (('p', pq), ('u', uq), ('k', nq), ('c', c), ('w', w), ('l', lt[ids]), ('i', I.astype('u2'))): b = pad(b.tobytes()); r[k] = o; blobs.append(b); o += len(b)
            G[g] = r
        lv['far' if far else 'near'] = G; print('far' if far else 'near', {g: r['t'] for g, r in G.items()}, 'triangles', sum(r['t'] for r in G.values()))
        if not far: solids = h.solids; C.SEATS = h.seats
    hd = head(lv); return squash(struct.pack('<I', len(hd)) + hd + b''.join(blobs)), solids
PRESS = '''import sys, numpy as np, astc_encoder as E
Z = np.load(sys.argv[1]); out = []
for i in range(len(Z.files) // 2):
    a, (B, srgb, Q) = Z['a%d' % i], Z['b%d' % i].tolist(); h, w = a.shape[:2]; out.append(bytes(E.ASTCContext(E.ASTCConfig(E.ASTCProfile.LDR_SRGB if srgb else E.ASTCProfile.LDR, int(B), int(B), 1, Q)).compress(E.ASTCImage(E.ASTCType.U8, w, h, 1, np.ascontiguousarray(a).tobytes()), E.ASTCSwizzle.from_str('RGBA'))))
open(sys.argv[1] + '.out', 'wb').write(b''.join(out))'''
def press(jobs, blobs):
    """the pictures squeezed by whichever python has astc_encoder ($ASTC), in the order they were asked for, put where the blanks were left"""
    f = os.path.join(C.WORK, 'press.npz'); np.savez(f, **{k + str(i): v for i, (a, B, s, Q) in enumerate(jobs) for k, v in (('a', a), ('b', np.array([B, s, Q], 'f8')))}); subprocess.run([os.environ.get('ASTC') or sys.executable, '-c', PRESS, f], check=True); d = open(f + '.out', 'rb').read(); at = 0
    for j, b in enumerate(blobs):
        blobs[j] = d[at:at + len(b)]; at += len(b)
    assert at == len(d), (at, len(d)); os.remove(f); os.remove(f + '.out')
def lifted(M, L, y=2.24, x=7.0, k=.5):
    """the ceiling, its joists and the long beam: the photo's bright enough up there that the gaps between the joists hardly show, so what's in shade is brought up towards what's lit"""
    from PIL import ImageDraw
    H, W = L.shape[:2]; m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); I = M['I']; q = I[(M['LM'][I][:, :, 0] >= 0).all(1) & (M['P'][I][:, :, 1] > y - .1).all(1) & (M['P'][I][:, :, 0] > x).all(1)]
    for t in M['LM'][q] * [W, H]: d.polygon([tuple(p) for p in t], fill=255, outline=255)
    m = np.asarray(m) > 0; b = L.max(2); ref = np.quantile(b[m], .8); f = np.where(m & (b < ref), np.maximum((np.maximum(b, .02) / ref) ** (k - 1), .76 * ref / np.maximum(b, .02)), 1); print('lifted', int(m.sum()), 'dots of light up to', round(float(ref), 2)); return L * f[..., None]
def raised(M, L, y=2.24, x=7.0, k=.5):      # (the same for the corners that carry their own)
    m = (M['P'][:, 1] > y) & (M['P'][:, 0] > x) & (M['LM'][:, 0] < 0); b = L.max(1); ref = np.quantile(b[m], .7); b = np.maximum(b, 1e-3); q = L / b[:, None]; q[b < .1 * ref] = np.median(q[m], 0); return np.where(m[:, None] & (b < ref)[:, None], q * np.maximum(ref * (b / ref) ** k, .76 * ref)[:, None], L)
def pack():
    Z = np.load(os.path.join(C.WORK, 'clubin_light.npz')); Z = {k: Z[k] for k in Z.files}; w = {**C.MIX, **json.loads(os.environ.get('MIX', '{}'))}; v = sum(Z['v_' + k] * w[k] / (C.MIX[k] if k not in ('sun', 'bounce') else 1) for k in w); Z['lm'] = sum(Z['p_' + k] * w[k] / (C.MIX[k] if k not in ('sun', 'bounce') else 1) for k in w); Z['near'], Z['far'] = v[:int(Z['n'])], v[int(Z['n']):]; files = {}; files['clubin.tex'], solids = shapes(Z); Z['lm'] = lifted(C.LIT[0], Z['lm'])
    art = np.stack([np.asarray(C.PICS[n].convert('RGB'))[::-1] for n in A.LAYERS]); S = art.shape[1]; lm = root(Z['lm'], C.HDR); env = root(Z['env'], C.ENV); jobs = []
    def enc(a, B, srgb, Q): h, w = a.shape[:2]; jobs.append((np.dstack([a, np.full((h, w), 255, 'u1')]), B, srgb, Q)); return b'\0' * (-(-w // B) * -(-h // B) * 16)
    def stack(imgs, B, srgb, mips, Q=float(os.environ.get('ASTC_Q', 80))):
        nonlocal o; L = [(ungam(a.astype('f4') / 255) if srgb else (a.astype('f4') / 255) ** 2) for a in imgs]; lv = []
        while True:
            h, w = L[0].shape[:2]; b = b''.join(enc((np.clip(gam(l) if srgb else np.sqrt(l), 0, 1) * 255 + .5).astype('u1'), B, srgb, Q) for l in L); lv.append([w, h, o, len(b)]); b = pad(b, 16); blobs.append(b); o += len(b)
            if not mips or max(h, w) == 1: break
            L = [(l[0::2] + l[1::2]) / 2 if l.shape[0] > 1 else l for l in L]; L = [(l[:, 0::2] + l[:, 1::2]) / 2 if l.shape[1] > 1 else l for l in L]
        return dict(block=B, depth=len(imgs), levels=lv)
    blobs, o = [], 0; H = dict(wear=stack(art, 5, True, True), light=stack([lm], 4, False, False), round=stack(env, 4, False, True)); press(jobs, blobs); hd = head(H); files['clubin.pics.tex'] = squash(struct.pack('<I', len(hd)) + hd + b''.join(blobs)); print('on the chip', round(o / 1e6, 2), 'MB (phones, headsets)')
    blobs, o = [], 0
    def pics(imgs, **kw):
        nonlocal o; L = []
        for a in imgs: b = io.BytesIO(); Image.fromarray(a).save(b, **kw); b = b.getvalue(); L.append([o, len(b)]); b = pad(b); blobs.append(b); o += len(b)
        return dict(size=[imgs[0].shape[1], imgs[0].shape[0]], depth=len(imgs), pics=L)
    H = dict(wear=pics(art, format='WEBP', quality=90, method=6), light=pics([lm], format='WEBP', quality=94, method=6), round=pics(env, format='WEBP', quality=90, method=6)); hd = head(H); files['clubin.pics.web'] = struct.pack('<I', len(hd)) + hd + b''.join(blobs); os.makedirs(C.OUT, exist_ok=True)
    for f, b in files.items(): open(os.path.join(C.OUT, f), 'wb').write(b); print(f, len(b) // 1024, 'KB')
    F = {f: hashlib.sha1(b).hexdigest()[:8] for f, b in files.items()}; eyes = [[round(P.X0 - w, 3), y, round(P.Z0 - u, 3)] for u, y, w in C.EYES]
    if os.path.exists(C.JS): s = open(C.JS).read(); s = re.sub(r'(/\*<pack>\*/).*?(/\*</pack>\*/)', lambda m: m[1] + 'const FILES = %s, HDR = %s, ENV = %s, EYES = %s,\n  SOLIDS = %s,\n  SEATS = %s;' % (json.dumps(F), C.HDR, C.ENV, json.dumps(eyes), json.dumps(solids, separators=(',', ':')), json.dumps(C.SEATS, separators=(',', ':'))) + m[2], s, flags=re.S); open(C.JS, 'w').write(s)
if __name__ == '__main__': pack()
