# WHAT'S HUNG UP IN THE WARDROBES: Nan's red wardrobe at Sandy Bay (hung-robe), and the ones at Tewkes Road (hung-nan: hers; hung-mix: Grandad's and the rest). The same clothes
# as were there, in the same order, colours and lengths. x along the rail, y = 0 the rail, +z out of the wardrobe; each faces along the rail (-x).
import sys, pickle
from coats import *
CR = Chart('chrome', metal('#c9ccd0', 0.90), 1.0); WD = Chart('wood', lambda X, Y: (mix('#b98a50', '#d8ae74', 0.5 + 0.5 * noise(X, Y, 0.012, 11, 0.4, 6)), 0 * X, 0.32 + 0 * X), 1.0)
PLASTIC = lambda c, r=0.006: Chart('button ' + c, button(c, 4, r, 0.0014), 1.5)

class Item: pass
def cloth(name, L, w, paint, front='whole', sleeve=0.5, flare=1.0, waist=None, neck='round', y0=-0.070, slot=0.030, out=0.226, stiff=0.45, seed=0, h=0.0135, thick=0.006, buttons=(), bic=0.26, cuf=0.195, **kw):
    """L: from the rail to its hem; w: half as wide as its hanger"""
    q = Item(); q.name, q.kw, q.paint = name, kw, paint; q.L, q.slot, q.out, q.seed = L, slot, out, seed; sw = w - 0.018; ch = w * 1.13; g = q.g = top(L=L + y0, chest=ch, hem=ch * flare, sw=sw, drop=0.050, nw=0.070, nf=0.075 if neck == 'round' else 0.06, vee=None if neck in ('round', 'shirt') else neck, nb=0.012, arm=0.175, sleeve=sleeve, bicep=bic, cuff=cuf, front=front, over=0.012, waist=ch * waist if waist else None, h=h, stiff=stiff, thick=thick, seed=seed, squash=0.93, depth=0.026, cap=0.09, ahead=0.0, at=(0, y0, 0)); q.y0 = y0; q.w = w
    for nm in (('FL', 'FR') if front == 'open' else ('F',)):
        p = g.panels[nm]
        for e in p.edges:
            if e.startswith('sh'):
                for i, u in zip(p.G[p.edges[e]], p.P[p.edges[e]]): g.pin[i] = (u[0] * 0.985, y0 + u[1], 0.0)
    if front == 'open': buttoned(g, buttons or np.linspace(0.10, L + y0 - 0.06, 5), flat=0.04)
    for k, u in enumerate((1, 0.8, 0.6, 0.42, 0.28, 0.16, 0.07, 0)): b = slot + (0.105 - slot) * u; g.box = ((-out - 0.05 * u, out + 0.05 * u), (-2, 0.2), (-b, b)); hang([g], secs=1.0 if k == 0 else 0.3, sub=12, soft=2)      # (let hang first, then pressed in with the rest a little at a time)
    tidy_flat(g, slot); return q
def tidy_flat(g, slot): g.normals()
def long(q):
    """as long as it always was: what the cloth's given, hanging, taken up again"""
    g = q.g; top_ = q.y0 - 0.10; k = (q.L - abs(top_)) / (abs(g.x[:, 1].min()) - abs(top_)); g.x[:, 1] = np.where(g.x[:, 1] < top_, top_ + (g.x[:, 1] - top_) * k, g.x[:, 1]); g.normals()
def hanger(q, wood=True, trouser=False):
    y, w = q.y0, q.w; a = np.radians([-60, -20, 25, 70, 120, 170, 215]); hk = [(0, y + 0.004, 0), (0, -0.030, 0)] + [(0.0145 * math.cos(t) * 1.0, 0.0145 * math.sin(t), 0) for t in a]; hk = [(0, y + 0.004, 0), (0, -0.032, 0), (0.0100, -0.0190, 0), (0.0150, -0.004, 0), (0.0110, 0.0100, 0), (0, 0.0150, 0), (-0.0110, 0.0100, 0), (-0.0145, -0.001, 0)]; L = [cord(hk, 0.0017, 5, CR, up=(0, 0, 1))]
    if trouser: L.append(cord([(0, y + 0.006, 0), (-w * 0.5, y - 0.012, 0), (-w, y - 0.045, 0), (-w * 0.98, y - 0.056, 0), (0, y - 0.056, 0), (w * 0.98, y - 0.056, 0), (w, y - 0.045, 0), (w * 0.5, y - 0.012, 0), (0, y + 0.006, 0)], 0.0055 if wood else 0.0018, 5, WD if wood else CR, up=(0, 0, 1)))
    elif wood: L.append(cord([(x * w, y - 0.012 - 0.060 * abs(x) ** 1.2, 0) for x in (-0.6, -0.3, 0, 0.3, 0.6)], (0.003, 0.005, 0.0075, 0.005, 0.003), 5, WD, up=(0, 0, 1)))
    else: L.append(cord([(x * w, y - 0.010 - 0.075 * abs(x), 0) for x in (-0.5, 0, 0.5)], 0.0018, 4, CR, up=(0, 0, 1)))
    return L
def sheet(name, f, nu, nv, paint, flat, closed=True):
    """a loop of cloth: f(a, b) -> (n, 3): a round it 0..1, b down it 0..1; flat: how big it is laid out (across, down)"""
    a, b = np.meshgrid(np.linspace(0, 1, nu + 1), nv); X = f(a.ravel(), b.ravel()); m = nu + 1; T = np.array([t for j in range(len(nv) - 1) for i in range(nu) for t in ((j * m + i, (j + 1) * m + i, (j + 1) * m + i + 1), (j * m + i, (j + 1) * m + i + 1, j * m + i + 1))]); e = 1e-3
    def nrm(a, b): u = f((a + e), b) - f((a - e), b); v = f(a, np.minimum(b + e, 1)) - f(a, np.maximum(b - e, 0)); return unit(np.cross(v, u))
    out = np.sign(((X - X.reshape(len(nv), nu + 1, 3)[:, :-1].mean(1).repeat(nu + 1, 0)) * nrm(a.ravel(), b.ravel())).sum()); n0 = nrm; nrm = lambda a, b: n0(a, b) * out
    N = nrm(a.ravel(), b.ravel()); tn = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); 
    if (tn * N[T[:, 0]]).sum() < 0: T = T[:, ::-1]
    c = Chart(name, paint, 1.0, lambda Q: nrm(np.clip(Q[:, 0] / flat[0], 0, 1), np.clip(-Q[:, 1] / flat[1], 0, 1))); return Bit(X, N, np.stack([a.ravel() * flat[0], -b.ravel() * flat[1]], 1), T, c)
def trousers(name, L, w, paint, y0=-0.070, seed=0, wood=True):
    """folded over the hanger's bar, pressed creases down their edges"""
    q = Item(); q.name, q.y0, q.w, q.g = name, y0, w + 0.012, None; B = y0 - 0.050; D = L + B
    def f(a, b):
        s = np.where(a < 0.5, a * 2, a * 2 - 1); side = np.where(a < 0.5, 1.0, -1.0); o = noise(a * 0.9, b * 0.7, 0.16, seed, 1, 2.0); d = np.abs(b * 2 - 1) if False else b; th = 0.0115 * np.sin(np.clip(b / 0.045, 0, 1) * PI / 2) + 0.004 * np.sin(PI * b) + 0.0018 * o * sm(0.1, 0.5, b); c = np.cos(TAU * a); sn = np.sin(TAU * a); wd = w * (0.86 + 0.10 * np.abs(2 * b - 1)); x = np.sign(c) * np.abs(c) ** 0.5 * wd; z = np.sign(sn) * np.abs(sn) ** 0.75 * th; return np.stack([x, B + 0.010 * (1 - sm(0, 0.03, b)) * (np.abs(sn) * 0.0 + 1) - D * b * 1.0, z + 0.004 * np.sin(b * 3 + seed) * b], 1)
    F_ = (4 * w, D); lines = [stitched([(F_[0] * u, 0), (F_[0] * u, -D)], c=None, k=0.0) for u in (0.25,)]; cr = [seamed([(F_[0] * u, 0), (F_[0] * u, -D)], 0.0010, 0.0008, dark=0.25) for u in (0.02, 0.48, 0.52, 0.98)] + [seamed([(F_[0] * u, -D * 0.0), (F_[0] * (u + 0.01), -D)], 0.0016, 0.0016, dark=0.5) for u in (0.265, 0.735)] + [stitched([(0, -D + 0.035), (F_[0], -D + 0.035)], k=0.5)]
    b = sheet(name, f, 14, [0, 0.02, 0.05, 0.25, 0.5, 0.75, 1.0], sewn(paint, *cr), F_); T = [(0, i, i + 1) for i in range(1, 13)]; n0 = 6 * 15; bt = Bit(b.v[n0:n0 + 15] * (1, 1, 1), np.tile((0, -1.0, 0), (15, 1)), b.uv[n0:n0 + 15] * (1, 1) + (0, 0.004), np.array(T)[:, ::-1], b.chart); tp = Bit(b.v[:15], np.tile((0, 1.0, 0), (15, 1)), b.uv[:15] - (0, 0.004), T, b.chart); q.bits = [b, bt, tp] + hanger(q, wood, True); return q
def skirt(name, L, w, paint, y0=-0.070, seed=0, pleats=13):
    """pleated all round, hung by its waistband from two clips"""
    q = Item(); q.name, q.y0, q.w, q.g = name, y0, w * 0.9, None; B = y0 - 0.045; D = L + B
    def f(a, b):
        k = sm(0.02, 0.35, b); wd = w * (0.72 + 0.42 * b); ph = a * pleats * 2; t = (ph % 1); zig = np.where(t < 0.72, t / 0.72, (1 - t) / 0.28) - 0.5; c, sn = np.cos(TAU * a), np.sin(TAU * a); th = 0.008 + 0.011 * b; r = zig * (0.0045 + 0.0065 * k); x = np.sign(c) * np.abs(c) ** 0.55 * wd + r * c * 0.6; z = np.sign(sn) * np.abs(sn) ** 0.7 * th + r * np.sign(sn) * np.abs(sn) ** 0.3; return np.stack([x, B - D * b, z + 0.004 * np.sin(b * 3 + seed) * b], 1)
    F_ = (4.2 * w, D); cr = [seamed([(F_[0] * i / (pleats * 2), -0.03), (F_[0] * i / (pleats * 2), -D)], 0.0012, 0.0012, dark=0.45) for i in range(pleats * 2)] + [seamed([(0, -0.030), (F_[0], -0.030)], 0.0014, 0.0012, lap=0.001), stitched([(0, -0.026), (F_[0], -0.026)], k=0.5), stitched([(0, -D + 0.030), (F_[0], -D + 0.030)], k=0.4)]
    b = sheet(name, f, pleats * 4, [0, 0.045, 0.35, 0.7, 1.0], sewn(paint, *cr), F_); q.bits = [b] + hanger(q, False, False)
    for s in (-1, 1): q.bits.append(slab(0.016, 0.026, 0.009, 0.002, CR, (s * w * 0.55, B - 0.002, 0.002))); q.bits.append(cord([(s * w * 0.30, y0 - 0.018, 0), (s * w * 0.55, y0 - 0.030, 0), (s * w * 0.55, B + 0.004, 0)], 0.0018, 4, CR, up=(0, 0, 1)))
    return q


# ---------------------------------------------------------------- made up: each garment's own trimmings
def trims(q, budget=1.0):
    g, kw, w = q.g, q.kw, q.paint; T = {}; tag = q.name + ' '; op = 'FL' in g.panels; st = kw.get('st'); rb, cu, hm = kw.get('rib'), kw.get('cuffs'), kw.get('hemband')
    for nm in g.panels:
        E, P = g.panels[nm].edges, g.panels[nm].P; L = body_seams(g, nm, st, 0.018) if nm[0] != 'S' else [seamed(P[E['cap']] + (0, -0.001), 0.0014, 0.0010)] + ([stitched(P[E['cuff']] + (0, 0.016), c=st, k=0.5)] if not cu else [])
        if nm[0] == 'S' and cu: L.append(banded(P[E['cuff']], cu[0], cu[1]))
        if nm[0] != 'S' and hm: L.append(banded(P[E['hem']], hm[0], hm[1]))
        if nm[0] != 'S' and rb: L.append(banded(P[E['neck']], rb[0], rb[1]))
        if op and nm in ('FL', 'FR'):
            e = P[E['front']]; s = -np.sign(e[0][0]) 
            if rb: L.append(banded(e, 0.022, rb[1]))
            else: L.append(stitched(np.array([(e[0][0] + s * 0.024, e[0][1]), (e[-1][0] + s * 0.024, e[-1][1])]), c=st, k=0.5))
            for y in kw.get('pockets', ()): r = flap(-s * -0.105, -y, 0.105, 0.045, 0, 0.008); L += [seamed(np.r_[r, r[:1]], 0.0013, 0.0012, dark=0.4), stitched(inset(r, 0.005), c=st, k=0.5)]
            for y in kw.get('patches', ()): r = flap(-s * -0.095, -y, 0.095, 0.105, 0, 0.012); L += [seamed(np.r_[r, r[:1]], 0.0012, 0.0010, dark=0.35), stitched(inset(r, 0.004), c=st, k=0.6)]
        if kw.get('belt') and nm[0] != 'S': y, c = kw['belt']; L.append(banded([(-0.5, -y), (0.5, -y)], 0.014, c, up=0.003))
        T[nm] = sewn(w, *L)
    if kw.get('collar'):
        c = kw['collar']; g.over += collar(g, sewn(c.get('cloth', w), stitched([(0, -c.get('wide', 0.045) - c.get('stand', 0.022) - 0.002), (0.7, -c.get('wide', 0.045) - c.get('stand', 0.022) - 0.002)], c=st, k=0.5)), c.get('wide', 0.045), c.get('stand', 0.022), fro=c.get('fro', 0.0), point=c.get('point', 0.012), step=0.030, gap=0.005, even=4, tag=tag + 'collar')
    for (y, r, ch) in kw.get('studs', ()):
        x, n = on(g, 'FL' if op else 'F', (0.0, -y), 0.0020); g.over.append(moved(spun([(r, -0.002), (r, 0.0012), (r * 0.8, 0.0022), (0, 0.0014)], 8, ch), x, n))
    b = {k: v * budget for k, v in dict(F=170, FL=95, FR=95, B=150, SL=110, SR=110).items()}; one = np.ones(len(g.x)); L = {'*': kw['lining']} if kw.get('lining') else {'*': dull(w)}; q.bits = cloth_bits(g, tag, T, b, (one, one, one, one), lining=L, near={'in': 0.4}, deep=kw.get('deep', 0.13), hem=0.003) + hanger(q, kw.get('wood', True)); return q
def dull(w): return lambda X, Y: (lambda c, h, g: (c * 0.92, h, g))(*w(X, Y))
def studs(ys, r, ch): return [(y, r, ch) for y in ys]
def rail(id, make, X, size, yaws=None, out=None):
    """hung along the rail at X"""
    bits = []
    for q, x, yw in zip(make, X, yaws or [0] * len(X)):
        for b in q.bits:
            a = math.radians(-90 + yw); M = np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]]); f = b.chart.fine; ch = Chart(b.chart.name, b.chart.paint, b.chart.near, (lambda Q, f=f, M=M: f(Q) @ M) if f and not getattr(f, 'turned', False) else None, b.chart.ao); v = b.v @ M + (x, 0, 0); c = Bit(v, b.n @ M, b.uv, b.t, ch); [setattr(c, k, getattr(b, k)) for k in ('cloth', 'inside', 'bare') if hasattr(b, k)]; bits.append(c)
    ds = ball_of(900); ds = ds[(ds[:, 2] > 0.04) & (np.abs(ds[:, 1]) < 0.75)]; return finish(id, bits, size, ds, sun=(0.0, 0.7, 1.0), ao=0.80)
def nan():
    pink, w = knit('#e8b8c8', 0.0050, 1), cotton('#f4f0e6', 3); rc = melton('#c62828', 6, 0.14, 0.05); mac = cotton('#e0cfa8', 8, 0.07); pl = PLASTIC('#f3dbe2'); cb = PLASTIC('#f7f3ea', 0.005); bb = PLASTIC('#3a0c0e', 0.011); mb = PLASTIC('#7a5a34', 0.009)
    return [lambda: cloth('cardigan', 0.66, 0.192, pink, 'open', 0.50, neck=0.15, seed=1, rib=(0.020, rib('#dfa9ba', 0.005)), cuffs=(0.045, rib('#d8a0b2', 0.005)), hemband=(0.040, rib('#dfa9ba', 0.005)), studs=studs((0.17, 0.27, 0.37, 0.47, 0.56), 0.006, pl), wood=False),
        lambda: cloth('roses', 1.02, 0.190, printed(cotton('#f6ece6', 2), [(0.062, rose(0.0135, '#c62838', '#e8808a', '#3f7a48'), 0.95), (0.034, posy(0.0045, ['#e8a0a8']), 0.35)], 5), 'whole', 0.20, flare=1.38, waist=0.92, seed=2, cuf=0.245, wood=False),
        lambda: cloth('blouse', 0.64, 0.195, w, 'open', 0.52, neck='shirt', seed=3, stiff=0.3, thick=0.005, collar=dict(wide=0.042, point=0.018), studs=studs((0.09, 0.17, 0.25, 0.33, 0.41, 0.49), 0.005, cb), cuffs=(0.045, w), wood=False),
        lambda: cloth('lilac', 0.62, 0.190, knit('#8a6a9a', 0.0046, 4), 'whole', 0.50, seed=4, rib=(0.022, rib('#7e5f8e', 0.005)), cuffs=(0.045, rib('#7e5f8e', 0.005)), hemband=(0.045, rib('#7e5f8e', 0.005)), wood=False),
        lambda: skirt('skirt', 0.72, 0.150, twill('#22304c', 0.0034, 5, 0.14), seed=5),
        lambda: cloth('red coat', 0.98, 0.198, rc, 'open', 0.54, flare=1.10, neck=0.13, seed=6, stiff=0.72, thick=0.008, slot=0.034, collar=dict(wide=0.066, stand=0.026, point=0.016), studs=studs((0.18, 0.33, 0.48), 0.011, bb), pockets=(0.52,), cuffs=(0.075, melton('#a81e20', 7, 0.14, 0.05)), lining=satin('#8a1a1e'), wood=False),
        lambda: cloth('spots', 1.00, 0.190, printed(cotton('#5a7ab0', 7), [(0.026, dot(0.0052, '#f4f6fa'), 1)], 7), 'whole', 0.22, flare=1.38, waist=0.92, seed=7, cuf=0.245, wood=False),
        lambda: cloth('mac', 0.94, 0.194, mac, 'open', 0.54, flare=1.08, neck=0.10, seed=8, stiff=0.55, thick=0.007, slot=0.033, collar=dict(wide=0.062, stand=0.028, point=0.018), studs=studs((0.16, 0.28, 0.40, 0.56), 0.009, mb), pockets=(0.52,), belt=(0.44, cotton('#cbb788', 9)), cuffs=(0.050, cotton('#c8b48a', 10)), st='#a8925e', wood=False)]
def mixed():
    su, oc = twill('#2a3a5a', 0.0030, 11, 0.12), melton('#3a3a3a', 18, 0.16, 0.12); wh, dn = cotton('#f4f2ec', 14, 0.05), denim('#6a8ab8', 17); tw = tweed('#8a6a42', '#3a3426', ('#a8502a', '#d8c89a'), 16); chk = checked('#f2eee4', [(0.25, 0.30, '#c62828', 0.72, 'xy'), (0.75, 0.14, '#2a3a5a', 0.75, 'xy')], 0.032, seed=12); sb, pb, tb, nb = PLASTIC('#141c2e', 0.008), PLASTIC('#f6f4ee', 0.005), PLASTIC('#5a3a20', 0.009), PLASTIC('#1a1a1c', 0.011); dome = Chart('stud', metal('#c8ccd2', 0.8), 1.0)
    return [lambda: cloth('suit', 0.76, 0.200, su, 'open', 0.55, neck=0.24, seed=11, stiff=0.62, thick=0.007, slot=0.033, collar=dict(wide=0.050, stand=0.024, point=0.026), studs=studs((0.36, 0.47), 0.008, sb), pockets=(0.44,), lining=satin('#1e2a44'), deep=0.26, wood=False),
        lambda: cloth('checked', 0.70, 0.192, chk, 'open', 0.54, neck='shirt', seed=12, stiff=0.32, thick=0.005, collar=dict(wide=0.044, point=0.020), studs=studs((0.09, 0.19, 0.29, 0.39, 0.49, 0.58), 0.005, pb), cuffs=(0.050, chk), wood=False),
        lambda: trousers('trousers', 0.62, 0.150, twill('#5a5c62', 0.0030, 13, 0.12), seed=13, wood=False),
        lambda: cloth('white', 0.72, 0.192, wh, 'open', 0.55, neck='shirt', seed=14, stiff=0.32, thick=0.005, collar=dict(wide=0.044, point=0.020), studs=studs((0.09, 0.19, 0.29, 0.39, 0.49, 0.58), 0.005, pb), cuffs=(0.055, cotton('#e2e0da', 15, 0.05)), wood=False),
        lambda: cloth('green', 0.62, 0.195, knit('#2e5a36', 0.0052, 15), 'whole', 0.52, seed=15, rib=(0.022, rib('#274e2f', 0.005)), cuffs=(0.048, rib('#244a2c', 0.005)), hemband=(0.045, rib('#274e2f', 0.005)), wood=False),
        lambda: cloth('tweed', 0.74, 0.200, tw, 'open', 0.55, neck=0.24, seed=16, stiff=0.66, thick=0.008, slot=0.033, collar=dict(wide=0.052, stand=0.024, point=0.026), studs=studs((0.35, 0.47), 0.009, tb), pockets=(0.43,), lining=satin('#5a3a26'), deep=0.26, wood=False),
        lambda: cloth('denim', 0.70, 0.192, dn, 'open', 0.54, neck='shirt', seed=17, stiff=0.45, thick=0.006, collar=dict(wide=0.046, point=0.022), studs=studs((0.09, 0.19, 0.29, 0.39, 0.49, 0.58), 0.0045, dome), patches=(0.13,), cuffs=(0.050, denim('#54729e', 18)), st='#d8b070', wood=False),
        lambda: cloth('overcoat', 1.02, 0.205, oc, 'open', 0.57, flare=1.08, neck=0.22, seed=18, stiff=0.76, thick=0.009, slot=0.036, out=0.236, collar=dict(wide=0.064, stand=0.028, point=0.024), studs=studs((0.32, 0.46, 0.60), 0.011, nb), pockets=(0.54,), lining=satin('#2a2a2e'), deep=0.24, wood=False)]
def robe():
    R = dict(y0=-0.075, out=0.174, slot=0.040); gold = Chart('gold', metal('#d8b45a', 0.86), 1.2); wb, cbn = PLASTIC('#ffffff', 0.005), PLASTIC('#6a4a2a', 0.011); lf = '#8aa37a'
    return [lambda: cloth('red cardigan', 0.675, 0.160, knit('#b3142a', 0.0052, 1), 'open', 0.45, neck=0.12, seed=1, rib=(0.020, rib('#8f0f20')), cuffs=(0.045, rib('#8f0f20')), hemband=(0.040, rib('#8f0f20')), studs=studs((0.14, 0.245, 0.35, 0.455, 0.56), 0.0075, gold), **R),
        lambda: cloth('tunic', 0.915, 0.160, printed(cotton('#efe3d2', 2), [(0.040, posy(0.0085, ['#c8506a', '#6d86b0', '#d98a4a'], lf), 0.85)], 2), 'whole', 0.39, flare=1.12, seed=2, stiff=0.32, collar=dict(cloth=cotton('#f3e9db', 3), wide=0.040, point=0.016), **R),
        lambda: cloth('denim dress', 1.175, 0.158, printed(denim('#56668a', 3), [(0.034, dot(0.0062, '#f2efe6'), 1)], 3), 'whole', 0.19, flare=1.34, waist=0.88, seed=3, cuf=0.24, belt=(0.42, lambda X, Y: (mix('#5b3a22', '#744c2c', 0.5 + 0.5 * noise(X, Y, 0.02, 4)), 0.0004 * noise(X, Y, 0.004, 5), 0.34 + 0 * X)), **R),
        lambda: cloth('pink blouse', 0.695, 0.160, striped('#f3dfe6', '#c87a9a', 0.020, 0.42, 'x', 4), 'open', 0.45, neck='shirt', seed=4, stiff=0.32, thick=0.005, collar=dict(cloth=cotton('#f3dfe6', 5), wide=0.040, point=0.016), studs=studs((0.09, 0.18, 0.27, 0.36, 0.45, 0.54), 0.005, wb), **R),
        lambda: trousers('black trousers', 0.700, 0.150, twill('#2a2a30', 0.0028, 5, 0.12), y0=-0.075, seed=5),
        lambda: cloth('camel', 1.155, 0.160, melton('#c9a878', 6, 0.10, 0.06), 'open', 0.46, flare=1.10, neck=0.12, seed=6, stiff=0.66, thick=0.008, collar=dict(wide=0.060, stand=0.026, point=0.016), studs=studs((0.18, 0.33, 0.48, 0.63), 0.011, cbn), pockets=(0.55,), lining=satin('#a8885c'), y0=-0.075, out=0.174, slot=0.046),
        lambda: cloth('spotted top', 0.675, 0.160, printed(cotton('#a5122a', 7), [(0.027, dot(0.0052, '#fbf4ee'), 1)], 7), 'whole', 0.29, seed=7, rib=(0.012, cotton('#8a0e20', 8)), **R),
        lambda: cloth('cable', 0.895, 0.160, knit('#e8d8c8', 0.0060, 8, cable=0.052), 'whole', 0.45, flare=1.02, seed=8, stiff=0.62, thick=0.009, rib=(0.030, rib('#dccab8', 0.007)), cuffs=(0.060, rib('#dccab8', 0.007)), hemband=(0.055, rib('#dccab8', 0.007)), y0=-0.075, out=0.174, slot=0.046),
        lambda: cloth('best blue', 1.175, 0.172, printed(satin('#3c4d6e', 9), [(0.060, posy(0.0165, ['#c9d4ea', '#8fa3cf', '#e9eef8'], '#7d95ac', '#f4ecc8'), 0.92), (0.030, posy(0.0055, ['#8fa3cf']), 0.45)], 9), 'whole', 0, flare=1.45, waist=0.86, seed=9, rib=(0.007, satin('#33425f', 10)), **R)]
RAILS = dict(nan=(nan, [-0.262 + i * 0.075 for i in range(8)]), mix=(mixed, [-0.262 + i * 0.075 for i in range(8)]), robe=(robe, [-0.548 + i * 0.137 for i in range(9)]))
YAW = dict(nan=(3, -2, 2, -3, 1, 2, -3, -2), mix=(2, -3, 1, 3, -2, -2, 3, -1), robe=(4, -3, 2, -5, 3, -2, 5, -4, 3))
if __name__ == '__main__':
    k = sys.argv[1]; size = int(sys.argv[2]); keep = os.path.join(WORK, f'rail-{k}.pkl'); mk, X = RAILS[k]; P = [f for f in mk()]
    old = pickle.load(open(keep, 'rb')) if len(sys.argv) > 3 and os.path.exists(keep) else {}; Q, raw = [], dict(old)
    for i, f in enumerate(P):      # (4th word: which to hang again; the rest as they were)
        if i in old and str(i) not in sys.argv[3].split(','):
            real = hang; globals()['hang'] = lambda gs, *a, **b: [setattr(z, 'x', np.array(z.X)) for z in gs]; q = f(); globals()['hang'] = real
            if q.g: q.g.X, q.g.x = old[i]; q.g.normals()
        else: q = f()
        if q.g: raw[i] = (q.g.X, q.g.x.copy()); pickle.dump(raw, open(keep, 'wb')); unfold(q.g); arms(q.g, q.y0, q.slot, q.out - 0.003, q.seed + 40); tidy(q.g, 0.011); long(q); trims(q)
        Q.append(q)
    rail('hung-' + k, Q, X, size, YAW[k])
