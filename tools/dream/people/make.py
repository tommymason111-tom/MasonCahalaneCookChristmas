# make.py: one of them made: python make.py <id> [out dir] [size] [-n: no soft shadows baked (quick)]
import sys, os, time, hashlib, pickle; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, mh, person, paint, atlas, peek
from geo import *; from person import *; from paint import *; from atlas import *; from cast import CAST
def dressed(id, base, rig):
    o = CAST[id]; p = Person(base, rig, o); k = None; p.clothes(); p.eyes_ = p.eyes(); p.skull(); p.face(); k = p.k; head, hands = p.body(); head.at['share'] = p.share(head); vest = p.vest(**o.get('cut', {})); belt = p.belt(); sh = p.press(p.torso); sl = p.press(p.sleeves); sh = tidy(sh, ~p.hidden(sh)); sh, legs = p.cinch(sh, p.legs); L = [head, hands, vest, belt, sh, sl, p.collar, legs, p.boots] + p.eyes_
    if o.get('tie'): fr = tidy(p.front, ~p.hidden(p.front)); L.append(tidy(fr, (np.abs(fr.P[fr.F].mean(1)[:, 0]) < .72 * k)))
    hat = o.get('hat'); hy = o.get('hatat', .72); ho = o['hair']; th = ho.get('thick', lambda a, e, f: 0.07 + 0.10 * np.clip((e - 15) / 45, 0, 1))
    if hat: r = p.ring(hy + .05, hair=.10); H = seat({'cap': flatcap, 'helmet': helmet, 'bowler': bowler}[hat](k, r), p, hy, o.get('tip', 5)); L += H; L.append(p.hair(ho['line'], lambda a, e, f: np.minimum(th(a, e, f), .085), top=p.ey + (hy + .12) * k)); top = head.P[head.F].mean(1)[:, 1] > p.ey + (hy + .22) * k; L[0] = tidy(head, ~top)
    else: L.append(p.hair(ho['line'], th))
    return p, L
def boots(D, P): c, h, _ = plain((.016, .015, .015), grain=.12, size=.05, bump=.0008, wear=.5)(D, P); n = X + '/clothes/shoes03/shoes03'; t = lum(lin(look(pic(n + '_diffuse.png'), D.s))); c = c * np.clip(.55 + 2.2 * t, .5, 1.8)[:, None]; sole = step(D.p[:, 1], D.p[:, 1].min() + .24 * P.k, D.p[:, 1].min() + .20 * P.k); c = mix(c, np.array([.010, .010, .010]), sole); return c, h, srcnormal(D, pic(n + '_normal.png'), D.p) if os.path.exists(n + '_normal.png') else None
def top_(D, P): return cloth(D, P.o['top'], dict(fold=.16, bump=1.0, seam=.5))
def trousers(D, P): return cloth(D, P.o.get('legs', (.020, .021, .027)), dict(fold=.42, bump=1.15, seam=.22, weave=.10))
def tie(D, P):
    im = lin(look(pic(X + '/clothes/male_elegantsuit01/male_elegantsuit01_diffuse.png'), D.s)); L = lum(im); white = step(L, .28, .5); q = np.asarray(P.o['top'], float) * np.clip(L / .8, .55, 1.12)[:, None]; dark = np.array([.012, .012, .015]) * (1 + .15 * noise(D.p, .02, 5, 1))[:, None]; kk = 'tie'; paint._P.setdefault(kk, nd.gaussian_filter((lum(lin(pic(X + '/clothes/male_elegantsuit01/male_elegantsuit01_diffuse.png')).reshape(-1, 3)).reshape(2048, 2048) < .45).astype('f4'), 5)); k = step(look(paint._P[kk], D.s), .42, .58) * (np.abs(D.p[:, 0]) < .42 * P.k) if D.name == 'front' else 0 * L; return mix(q, dark, k), .0005 * noise(D.p, .02, 3, 1), None
def felt(D, P):
    c, h, _ = plain((.013, .014, .021), grain=.22, size=.025, bump=.0012)(D, P); return c, h, None
def stab(D, P):
    k = P.k; x, y = D.p[:, 0] / k, (D.p[:, 1] - P.waist) / k; back = D.n[:, 2] < 0; c, h, _ = plain((.017, .018, .021), grain=.18, size=.02, bump=.0010, wear=.25)(D, P); web = noise(np.stack([D.p[:, 0] / .012, D.p[:, 1] / .012, D.p[:, 2] / .012], 1), 1, 81, 1); c = c * (1 + .10 * web)[:, None]
    def strip(y0, hh, text, w, xx=0.0, fg=(.80, .82, .84), bgc=(.010, .011, .013)):
        nonlocal c, h; u = ((-x if True else x) * (1 if False else -1)); u = np.where(back, -x, x); m = (back if xx is None else True); return u
    for side, y0, w, hh in ((False, 2.62, 1.55, .36), (True, 3.35, 2.25, .56)):
        m = back == side; u = (np.where(back, -x, x)) / w + .5; v = (y - y0) / hh + .5; pat = step(np.abs(u - .5), .5, .492) * step(np.abs(v - .5), .5, .47) * m; t = decal(words('POLICE', 1024, int(1024 * hh / w), size=.72, track=.02), u, v) * m; c = mix(c, np.array([.012, .013, .016]), pat); c = mix(c, np.array([.72, .74, .76]) * (1 + .04 * web)[:, None], t); h = h + .010 * pat + .004 * t; ed = pat * (1 - step(np.abs(u - .5), .492, .478) * step(np.abs(v - .5), .46, .42)); c = c * (1 - .35 * ed)[:, None]
    return c, h, None
PAINT = dict(skin=skin, eye=eye, hair=hair, cloth=top_, tie=tie, boots=boots, vest=stab, belt=plain((.012, .012, .013), grain=.15, size=.03, bump=.0006, wear=.4), felt=felt, patent=plain((.010, .010, .012), grain=.05), silver=plain((.50, .50, .50), grain=.12, size=.05, wear=.1), boss=plain((.012, .013, .02), grain=.2))
def dots_of(D, i, p):
    class Q: pass
    q = Q(); m = np.nonzero(D.part == i)[0]; q.m = m; q.p, q.n, q.s, q.name = D.p[m], D.n[m], D.s[m], p.name; t = D.t[m]; q.src = (D.sT[t], D.sB[t]); off = sum(len(x.P) for x in D.L[:i]); q.at = {k: np.einsum('ij,ij->i', D.b[m], v[D.F[t] - off]) for k, v in p.at.items()}; return q
def main(id, out, size=2048, ao=True):
    t0 = time.time(); base, rig = mh.Base(), mh.Rig(); P, L = dressed(id, base, rig); print('built', round(time.time() - t0, 1)); key = hashlib.md5(b''.join(np.round(p.P * 1e3).astype('i4').tobytes() + p.F.astype('i4').tobytes() + str((p.dens, p.name)).encode() for p in L) + str(size).encode()).hexdigest(); os.makedirs(out, exist_ok=True); cf = f'{out}/{id}.cache.npz'; C = dict(np.load(cf)) if os.path.exists(cf) else {}
    if str(C.get('key')) != key: atlas.layout(L, size); C = dict(key=key, u=np.concatenate([p.u for p in L])); print('laid out', round(time.time() - t0, 1))
    i = 0
    for p in L: p.u = C['u'][i:i + len(p.F)]; i += len(p.F)
    D = Dots(L, size); D.sT, D.sB = D.frame(D.S)
    if ao and 'ao' not in C: C['ao'] = D.shade().astype('f2'); print('shaded', round(time.time() - t0, 1))
    np.savez(cf, **C); sh = C['ao'].astype(float) if 'ao' in C else np.ones(len(D.t)); col = np.zeros((len(D.t), 3)); H = np.zeros(len(D.t)); E = D.n.copy()
    for i, p in enumerate(L):
        q = dots_of(D, i, p)
        if not len(q.m): continue
        P.dotuv = q.s; mat = 'tie' if p.mat == 'tie' else p.mat; f = PAINT[{'trousers': 'legs'}.get(p.name, mat)] if p.name != 'trousers' else trousers; c, h, n = f(q, P); col[q.m] = c; H[q.m] = h
        if n is not None: E[q.m] = n
    # (the shadows between things: soft, the way the game's own flat light needs them; a touch of red in the skin's)
    a = np.clip(sh, 0, 1); sk = np.isin(D.part, [i for i, p in enumerate(L) if p.mat == 'skin']); g = (0.42 + 0.58 * np.clip(a / .9, 0, 1)); t = np.where(sk[:, None], np.stack([g ** .72, g, g ** 1.05], 1), g[:, None]); col = col * t; N = D.bumps(H, E); ci, ni = D.spread(D.grid(srgb(col))), D.spread(D.grid(N)); print('painted', round(time.time() - t0, 1))
    Image.fromarray((np.clip(ci, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/{id}.col.png'); Image.fromarray(((ni * .5 + .5) * 255 + .5).astype('u1')).save(f'{out}/{id}.nrm.png')
    np.savez(f'{out}/{id}.mesh.npz', P=D.P, N=D.N, F=D.F, U=D.U, part=D.R, names=[p.name for p in L], piece=[p.piece for p in L], mat=[p.mat for p in L], share=np.concatenate([p.at.get('share', np.zeros(len(p.P))) for p in L])); pickle.dump(dict(top=P.Vt[np.unique(P.F), 1].max(), J=P.J, eye=P.eye, ey=P.ey, k=P.k, waist=P.waist, c=P.c, rim=P.rim), open(f'{out}/{id}.marks.pkl', 'wb')); print({p.name: len(p.F) for p in L}, len(D.F), 'points', len(D.P)); return P, D, ci, ni
def shots(id, out, V, to, cols=3, ss=1):
    m = np.load(f'{out}/{id}.mesh.npz'); c = lin(np.asarray(Image.open(f'{out}/{id}.col.png')).astype('f4') / 255); n = np.asarray(Image.open(f'{out}/{id}.nrm.png')).astype('f4') / 255 * 2 - 1; peek.sheet([peek.draw(m['P'], m['F'], m['U'], c, n, N=m['N'], at=a, frm=f, h=h, size=s, ss=ss, cull=False) for a, f, h, s in V], to, cols)
def usual(id, out, to):
    k = pickle.load(open(f'{out}/{id}.marks.pkl', 'rb')); y = k['ey']; mid = [0, y - 7.4, 0]; q = (700, 700); w = (700, 700)
    shots(id, out, [(mid, [0, .05, 1], 19.6, q), (mid, [-.9, .1, 1], 19.6, q), (mid, [.2, .05, -1], 19.6, q), ([0, y - .15, .6], [0, 0, 1], 3.3, w), ([0, y - .15, .4], [.75, .05, 1], 3.3, w), ([0, y - .15, .1], [-1, 0, -.1], 3.3, w), ([0, y - 3.6, 0], [.45, .15, 1], 6.5, w), ([0, y - 3.6, 0], [-.4, .15, -1], 6.5, w), ([.3, y - .1, 1.2], [.15, 0, 1], 1.5, w)], to, 3)
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x[0] != '-']; id, out = a[0], a[1] if len(a) > 1 else os.environ['DW']; main(id, out, int(a[2]) if len(a) > 2 else 2048, '-n' not in sys.argv); usual(id, out, f'{out}/{id}.jpg')
