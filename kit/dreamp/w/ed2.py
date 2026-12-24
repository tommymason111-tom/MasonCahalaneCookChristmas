import sys,re; T=sys.argv[1]
def load(n): return open(T+'/'+n).read()
def save(n,s): open(T+'/'+n,'w').write(s)
g=load('geo.py'); p=load('person.py')
i=p.index("def sheet_f(sh):"); j=p.index("# ---- hats:"); f=p[i:j]; p=p[:i]+p[j:]
g=g.replace("def tube(name",f+"def tube(name",1); save('geo.py',g)
# ---- the hair
i=p.index("    def hair(s, line, thick"); j=p.index("    def ring(s, y,")
p=p[:i]+'''    def lined(s, a, y):
        """how far inside the hair line each place is (10 cm; a: degrees round from the front, either side; y: above the eyes): the true distance, so a line running straight down past the ear counts the same as one across"""
        L = np.array(s.o['hair']['line'], float); L = np.stack([np.interp(np.linspace(0, len(L) - 1, 400), np.arange(len(L)), L[:, i]) for i in (0, 1)], 1); a = np.abs(a); d, _ = cKDTree(L * [0.0165, 1]).query(np.stack([a.ravel() * 0.0165, y.ravel()], 1)); return (d * np.where(y.ravel() > np.interp(a.ravel(), L[:, 0], L[:, 1]), 1, -1)).reshape(a.shape)
    def strand(s, D, pole=None):
        """which way the hair lies: out from the crown (or in to a bun): numbers for each direction D from the middle of the head, for paint.py to draw the hairs along"""
        d = unit(np.array(pole if pole is not None else s.o['hair'].get('pole', (0, .86, -.51)), float)); x = unit(np.cross([0, 0, 1.0], d)) if abs(d[2]) < .95 else np.array([1.0, 0, 0]); y = np.cross(d, x); c = np.clip(D @ d, -1, 1); return dict(cx=D @ x, cy=D @ y, rr=0.95 * np.sqrt(1 - c * c), sl=np.arccos(c) * 0.95)
    def hair(s, thick, clump=0.03, fade=0.35, top=None, name='hair', dens=1.7, na=112, ne=46, only=None):
        """the hair, a shell round the skull. thick(a, e, f): how deep it is (10 cm); top: only what's below this height (under a hat)"""
        from paint import noise, step
        a, e, R = s.sk; k = s.k; A = np.linspace(-np.pi, np.pi, na + 1); E = np.radians(np.linspace(-62, 89.5, ne)); from scipy.interpolate import RectBivariateSpline as RB
        aa = np.concatenate([a - 2 * np.pi, a, a + 2 * np.pi]); r = RB(e, aa, np.concatenate([R, R, R], 1), kx=2, ky=2, s=0.02)(E, A); ga, ge = np.meshgrid(A, E); D = np.stack([np.cos(ge) * np.sin(ga), np.sin(ge), np.cos(ge) * np.cos(ga)], -1); P = s.c + D * r[..., None]; f = s.lined(np.degrees(ga), (P[..., 1] - s.ey) / k)
        f = f + 0.022 * noise(P, 0.16, 8, 2); t = thick(np.degrees(ga), np.degrees(ge), f) * k * step(f, -0.02, fade); at = s.strand(D); w = np.arctan2(at['cy'], at['cx']); cl = noise(np.stack([np.cos(w) * 7, np.sin(w) * 7, at['sl'] * 0.9], -1).reshape(-1, 3), 1.0, 21, 3).reshape(t.shape)
        Q = P + D * (t * (1 + cl * clump / 0.1) - 0.012 * k)[..., None]; q = Part(name, Q.reshape(-1, 3), sheet_f(Q.shape), None, None, 'hair', 0, dens, f=f.ravel(), t=t.ravel(), **{n: v.ravel() for n, v in at.items()}); w = f if top is None else np.minimum(f, (top - Q[..., 1]) / k)
        if only is not None: w = np.minimum(w, only(P))
        return clip(q, w.ravel())
'''+p[j:]
p=p.replace('''v = p - s.c; a = np.abs(np.degrees(np.arctan2(v[:, 0], v[:, 2]))); L = s.o['hair']['line']; f = (p[:, 1] - s.ey) / s.k - np.interp(a, [l[0] for l in L], [l[1] for l in L]) + 0.03 * noise(p, 0.16, 8, 2)''','''v = p - s.c; f = s.lined(np.degrees(np.arctan2(v[:, 0], v[:, 2])), (p[:, 1] - s.ey) / s.k) + 0.022 * noise(p, 0.16, 8, 2)''')
# ---- hats
i=p.index("def badge(k, r):"); j=p.index("def bowler(")
p=p[:i]+'''def badge(k, r):
    """a plain silver badge: a pointed star with a round boss (no force's)"""
    n = 48; a = np.arange(n) / n * 2 * np.pi; tri = np.abs(((a / (2 * np.pi) * 8) + 0.5) % 1 - 0.5) * 2; pt = r * k * (1.0 - 0.26 * tri); q = r * k; rows = [np.stack([np.sin(a) * w, np.cos(a) * w, np.full(n, z * k)], -1) for w, z in ((pt, -0.03), (pt, 0.012), (0 * a + q * .60, 0.045), (0 * a + q * .58, 0.075), (0 * a + q * .50, 0.085), (0 * a + q * .46, 0.066), (0 * a, 0.070))]; G = np.stack([np.concatenate([v, v[:1]]) for v in rows]); return sheet('badge', G[:, ::-1], 'silver', dens=1.8)
def band(k, rx, rz, z0, y0, y1, out, n=48):
    """the chequered band round a hat"""
    a = np.arange(n) / n * 2 * np.pi; return sheet('band', grid([ringrow(a, rx, rz, e * k + 0 * a, y * k) for e, y in ((out - 0.02, y0), (out, y0 + 0.01), (out, (y0 + y1) / 2), (out, y1 - 0.01), (out - 0.02, y1))], z0), 'check', dens=1.5, v=np.repeat(np.array([0, 0, .5, 1, 1.0])[:, None], n + 1, 1).ravel())
'''+p[j:]
p=p.replace("p = put(badge(k, 0.24), [0, 0.34 * k, z0 + rz + 0.06 * k], [0, 0.05, 1]); return [m, p]","p = put(badge(k, 0.24), [0, 0.36 * k, z0 + rz + 0.085 * k], [0, 0.05, 1]); return [m, p, band(k, rx, rz, z0, 0.10, 0.40, 0.066)]")
p=p.replace("b = put(badge(k, 0.27), [0, 0.40 * k, z0 + rz + 0.07 * k], [0, 0.1, 1]); return [m, p, cord, b] + bt","b = put(badge(k, 0.27), [0, 0.40 * k, z0 + rz + 0.09 * k], [0, 0.1, 1]); return [m, p, cord, b, band(k, rx, rz, z0, 0.06, 0.40, 0.066)] + bt")
save('person.py',p)
# ---- paint
s=load('paint.py')
i=s.index("def hair(D, P):"); s=s[:i]+'''def strands(c, y, rr, sl, size, seed, run=0.55):
    """hairs (or locks of them) about size wide, side by side round the crown and running out from it: what each dot's one is like (-1 to 1, changing a little along it), where across it the dot is (1 its middle, 0 between two), and a number of its own (0 to 1)"""
    w = np.arctan2(y, c) / (2 * np.pi) + 0.5; N = np.maximum(3, 2 * np.pi * np.maximum(0.03, rr) / size); l = np.log2(N / 3); l0 = np.floor(l); out = []; r = np.random.default_rng(seed).random(65536).astype('f4')
    for q in (l0, l0 + 1): n = np.round(3 * 2 ** q); v = w * n; i = np.floor(v); u = v - i; j = ((i % n) * 7919 + q * 1013).astype(int) % 65536; out.append((r[j] * 2 - 1, 1 - (2 * u - 1) ** 2, r[(j * 31 + 7) % 65536], nd.map_coordinates(lattice(seed + 500), [(r[j] * 64) % 64, (sl / run + r[j] * 40) % 64, (r[(j + 9) % 65536] * 64) % 64], order=1, mode='grid-wrap')))
    k = step(l - l0, 0.35, 0.65); m = lambda i: out[0][i] * (1 - k) + out[1][i] * k; return np.clip(0.75 * m(0) + 0.45 * m(3), -1, 1), m(1), m(2)
def hairs(P, p, D=None):
    """the three sizes of them at these places: hairs, wisps, locks"""
    if D is not None: q = {k: D.at[k] for k in ('cx', 'cy', 'rr', 'sl')}
    else: v = unit(p - P.c); q = P.strand(v)
    b = P.o['hair'].get('wave', 0.02); r = np.maximum(0.08, q['rr']); t = np.arctan2(q['cy'], q['cx']) + b / r * noise(np.stack([q['cx'] * 5, q['cy'] * 5, q['sl'] * 2.2], 1), 1.0, 61, 3); c, s = np.cos(t), np.sin(t); return [strands(c, s, q['rr'], q['sl'], z, e, u) for z, e, u in ((0.0125, 63, 0.35), (0.036, 65, 0.6), (0.115, 67, 0.9))], q['sl']
def atedge(f, H, soft=0.12): return step(f, soft * (H[0][2] * 0.7 + H[1][2] * 0.3) - 0.03, soft * (H[0][2] * 0.7 + H[1][2] * 0.3) + 0.03)      # (each hair starts somewhere of its own: the edge of it is never a line)
def hair(D, P):
    o = P.o['hair']; col = np.asarray(o['col'], float); H, sl = hairs(P, D.p, D); (a, pa, ha), (b, pb, hb), (l, pl, hl) = H; k = P.k; f = D.at['f']; tone = np.asarray(P.o['skin']['tone'], float)
    base = np.repeat(col[None], len(f), 0)
    if o.get('grey'):      # (gone grey hair by hair, the sides first)
        side = step(np.abs(D.p[:, 0]) / k, 0.45, 0.8) * step((D.p[:, 1] - P.ey) / k, 0.75, 0.1); g = np.clip(o['grey'] + 0.35 * side + 0.30 * (hb - 0.5) + 0.22 * (ha - 0.5), 0, 1); base = mix(base, np.asarray(o.get('greycol', (.40, .39, .375)), float)[None], g)
    if o.get('light') is not None: base = mix(base, np.asarray(o['light'], float)[None], np.clip(0.55 * (hl - 0.35) + 0.5 * (hb - 0.4) + 0.2 * (ha - .5), 0, 0.8))
    c = base * np.clip(1 + 0.16 * a + 0.13 * b + 0.12 * l, 0.4, 1.7)[:, None] * (0.80 + 0.20 * pa)[:, None] * (0.80 + 0.20 * np.sqrt(np.clip(pb, 0, 1)))[:, None] * (0.72 + 0.28 * np.clip(pl * 2.2, 0, 1))[:, None]
    sh = np.exp(-((D.n[:, 1] - 0.50) / 0.20) ** 2) * o.get('shine', 0.28) * (0.6 + 0.4 * b) * pa; c = c * (1 + sh)[:, None] + 0.035 * sh[:, None]      # (the light along the top of it)
    root = 1 - step(f, 0.0, 0.22); c = c * (1 - 0.28 * root)[:, None]; under = mix(tone[None] * 0.92, col[None] * 0.8, 0.30 + 0.35 * step(f, 0, 0.10)); c = mix(under, c, atedge(f, H, o.get('soft', 0.12))); return np.clip(c, 0.002, 0.95), 0.0028 * pa + 0.007 * np.sqrt(np.clip(pb, 0, 1)) + 0.016 * np.sqrt(np.clip(pl, 0, 1)), None
'''
i=s.index("    hf = P.hairline(p); g = step(hf"); j=s.index("    # brows: the project's own")
s=s[:i]+'''    hf = P.hairline(p); near = np.nonzero(head & (hf > -0.16))[0]
    if len(near): H, _ = hairs(P, p[near]); sf = P.o['hair'].get('soft', 0.12); e = atedge(hf[near] + 0.07, H, sf + 0.05); q = np.zeros(len(p)); q[near] = e * step(hf[near], -0.16, 0.02) * (0.55 + 0.35 * H[0][1]); hc = mix(bh[None], np.asarray(P.o['hair'].get('greycol', (.40, .39, .375)))[None] * .8, P.o['hair'].get('grey', 0) * .8); c = mix(c, hc * 0.85, np.clip(q, 0, 0.85)); s_ = step(hf, 0.06, 0.16) * head; c = mix(c, tone[None] * 0.55, 0.6 * s_)
'''+s[j:]
save('paint.py',s)
