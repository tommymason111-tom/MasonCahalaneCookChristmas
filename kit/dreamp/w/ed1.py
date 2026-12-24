import sys,re; T=sys.argv[1]
p=T+'/person.py'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)>=1, a[:80]; s=s.replace(a,b,n)
# legs stood straight
sub("""turn['wrist.' + s] = A.T @ R3 @ A
    return turn""","""turn['wrist.' + s] = A.T @ R3 @ A
        # (the legs: the project's people stand with their knees a little bent and their feet wide; stood up straight, the ankle a hand's breadth... a couple of fingers behind the hip, as the family's are)
        h, _ = rig.ends(V, 'upperleg01.' + s); n, _ = rig.ends(V, 'lowerleg01.' + s); k, _ = rig.ends(V, 'foot.' + s); l = (h[1] - k[1]); q = h + [sg * wide * l * 0.5, -(h[1] - n[1]), -0.012 * l]; r = h + [sg * wide * l, -l, -0.050 * l]
        A = mh.between(n - h, q - h); turn['upperleg01.' + s] = A; R2 = mh.between(A @ (k - n), r - q); turn['lowerleg01.' + s] = A.T @ R2 @ A; A = R2 @ A; turn['foot.' + s] = A.T
    return turn""")
sub("def tpose(rig, V, up=9):","def tpose(rig, V, up=9, wide=0.045):")
sub("a hand's breadth... a couple of fingers behind","a couple of fingers behind")
sub("tpose(rig, s.V, spec.get('up', 9))","tpose(rig, s.V, spec.get('up', 9), spec.get('wide', .045))")
# skin
sub("""keep = ~s.gone[T].any(1) & (L != 1) & (L != 3) & (L != 6); P = s.Vt; mid = P[T].mean(1); Nk = s.J['neck01'][0]
        head = mid[:, 1] > Nk[1] - 0.6;""","""keep = (L != 1) & (L != 3) & (L != 6); P = s.Vt; mid = P[T].mean(1); Nk = s.J['neck01'][0]; bare = np.abs(s.J['wrist.L'][0][0]) - 0.45 * s.k if not s.o.get('short') else s.cuff - 0.5 * s.k; keep &= (np.abs(mid[:, 0]) > bare) | (np.abs(mid[:, 0]) < 2.2) & (mid[:, 1] > s.colbase(np.arctan2(mid[:, 0], mid[:, 2] - Nk[2])) - (s.o.get('vee', 0) + 0.12) * s.k)
        head = mid[:, 1] > Nk[1] - 1.6;""")
sub("""np.abs(mid[:, 0]) > np.abs(s.J['wrist.L'][0][0]) - 0.55; Lt = L""","""np.abs(mid[:, 0]) > bare; Lt = L""")
sub("""keep & ~head & hand | keep & hand & (np.abs(mid[:, 0]) > 4))""","""keep & hand)""")
# clothes
i=s.index("        if o.get('tie'):\n            e, P = s.cloth('clothes/male_elegantsuit01"); j=s.index("    def vest(s,"); 
s=s[:i]+'''        # (the sleeves end square, just short of the hand: a cuff turned in)
        w = abs(s.J['wrist.L'][0][0]); s.cuff = s.J['upperarm01.L'][0][0] + 1.75 * s.k if o.get('short') else w - 0.06 * s.k; q = clip(s.sleeves, s.cuff - np.abs(s.sleeves.P[:, 0])); e = lambda P_: np.abs(P_[:, 0]).mean() > s.cuff - 0.1
        for _ in range(6):
            for l in loops(q.F):
                l = np.array(l)
                if e(q.P[l]): v = q.P[l]; q.P[l] = v * 0.5 + 0.25 * (np.roll(v, 1, 0) + np.roll(v, -1, 0)); q.P[l, 0] = np.sign(v[:, 0]) * s.cuff
        ch = q.ch; m = len(q.F); q = hem(q, [(0.0, 0.05 * s.k), (-0.12 * s.k, 0.06 * s.k)], only=e); g = np.zeros((len(q.F) - m, 3, 2)); s.sleeves = q; q.ch = None if ch is None else np.concatenate([ch, g]); s.edge(q, m)
    def edge(s, q, m):
        """the turned-in edge's own bits of the picture: next to the triangle each grew from"""
        if q.ch is None: return
        c = dict(zip(map(tuple, np.round(q.P[q.F[:m].ravel()] * 2000).astype(int)), zip(q.ch[:m].reshape(-1, 2), q.uv[:m].reshape(-1, 2)))); t = cKDTree(q.P[q.F[:m].ravel()]); d, i = t.query(q.P[q.F[m:].ravel()]); q.ch[m:] = q.ch[:m].reshape(-1, 2)[i].reshape(-1, 3, 2); q.uv[m:] = q.uv[:m].reshape(-1, 2)[i].reshape(-1, 3, 2)
    def colbase(s, a):
        """how high the bottom of the collar is, all the way round (a: from the front)"""
        return s.J['neck01'][0][1] + (-0.21 - 0.25 * np.cos(a)) * s.k
    def clear(s, rays, P, N, room):
        """how far each point has to be pushed out to stand room clear of what's there"""
        out = np.zeros(len(P)); k = s.k
        for i in range(len(P)): h = rays.hit(P[i] + N[i] * 1.6 * k, -N[i], 3.2 * k); out[i] = 0 if h is None else max(0, 1.6 * k - np.linalg.norm(h[0] - P[i] - N[i] * 1.6 * k) + room)
        return out
    def under(s):
        """the shirt's body as it lies under the vest: the person's own shape, eased, just clear of the skin"""
        k = s.k; S = s.J['upperarm01.L'][0]; ny = s.J['neck01'][0][1] + 0.12 * k; TB = tris(s.F)[0]; m = s.Vt[TB].mean(1); t = tidy(Part('t', s.Vt, TB, None, None), (np.abs(m[:, 0]) < S[0] + 1.25 * k) & (m[:, 1] < ny + 0.7 * k) & (m[:, 1] > s.waist - 1.2 * k)); L = pieces(t.F, len(t.P)); t = tidy(t, L[t.F[:, 0]] == np.bincount(L).argmax()); t = quarter(t, (np.abs(t.P[:, 0]) < S[0] + 0.6 * k) & (t.P[:, 1] > S[1] - 0.9 * k))
        P = smooth(t.P, t.F, 8, 0.5); N = normals(P, t.F); P = P + N * smooth(s.clear(s.skin, P, N, 0.06 * k), t.F, 3, 0.5)[:, None]; P = smooth(P, t.F, 3, 0.4); s.ub = (P, t.F); s.ubr = Rays(P, t.F)
    def outline(s, P, low, arm, neck):
        """how far inside the vest's outline each place is: its hem, its armholes, its neck"""
        k = s.k; S = s.J['upperarm01.L'][0]; ny = s.J['neck01'][0][1] + 0.12 * k; x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2] - S[2]; w = S[0] / (1.88 * k); hem_ = y - (s.waist + low * k - 0.12 * k * np.cos(np.clip(P[:, 0] / (1.7 * k), -1, 1) * np.pi / 2)); ax, ay, rx, ry = arm; el = (np.sqrt(((x - ax * k * w) / (rx * k)) ** 2 + ((y - (S[1] - ay * k)) / (ry * k)) ** 2) - 1) * 0.8 * k; out = np.where(y > S[1] - ay * k, 1.62 * k * w - x, 9); el = np.minimum(el, out)
        f = np.clip((z + 0.25 * k) / (0.7 * k), 0, 1); f = f * f * (3 - 2 * f); nr = neck[2] + (neck[1] - neck[2]) * f; ne = (np.sqrt((x / (neck[0] * k)) ** 2 + ((y - ny) / (nr * k)) ** 2) - 1) * 0.8 * k; return hem_, el, ne
    def vest(s, thick=0.24, low=0.42, arm=(2.12, 0.52, 0.86, 0.98), neck=(1.02, 1.32, 0.5), flat=60):
        """a stab vest: the body's own shape smoothed right out and stood off the shirt, cut to a vest's outline, with a thick turned edge"""
        k = s.k; s.under(); P, F = s.ub; P = smooth(P, F, flat, 0.6); N = normals(P, F); sr = Rays(*(lambda q: (q.P, q.F))(join('w', [Part('u', *s.ub), s.sleeves.copy(uv=None, ch=None), s.legs.copy(uv=None, ch=None)]))); s.cutas = (low, arm, neck)
        fr = np.clip((N[:, 2] - 0.2) / 0.5, 0, 1); bk = np.clip((-N[:, 2] - 0.2) / 0.5, 0, 1); d = s.clear(sr, P, N, thick * k * 0.6); d = smooth(np.maximum(d, 0.05 * k), F, 12, 0.5); P = P + N * (d + thick * k * 0.4 * np.maximum(fr, bk))[:, None]; P = smooth(P, F, 14, 0.5); N = normals(P, F)
        P = P + N * smooth(s.clear(sr, P, N, 0.10 * k), F, 4, 0.5)[:, None]; P = smooth(P, F, 4, 0.4)
        v = clip(Part('vest', P, F, None, None, 'vest', 1, 1.25), np.minimum.reduce(s.outline(P, low, arm, neck))); L = pieces(v.F, len(v.P)); v = plug(tidy(v, L[v.F[:, 0]] == np.bincount(L).argmax()), 2.0 * k)
        # (the cut line eased, so it doesn't follow the body's own squares)
        for _ in range(14):
            for l in loops(v.F): l = np.array(l); v.P[l] = v.P[l] * 0.5 + 0.25 * (np.roll(v.P[l], 1, 0) + np.roll(v.P[l], -1, 0))
        inner = np.ones(len(v.P)); inner[np.unique(rim_edges(v.F))] = 0; v.P = smooth(v.P, v.F, 4, 0.5, inner)
        s.vrays = Rays(v.P, v.F); s.vface = v; s.vrim = cKDTree(v.P[np.unique(rim_edges(v.F))]); v = hem(v, [(0.045 * k, 0.03 * k), (0.06 * k, 0.09 * k), (0.03 * k, 0.17 * k), (-0.10 * k, 0.22 * k)]); s.v = v; return v
'''+s[s.index("    def hidden(s, p,"):]
open(p,'w').write(s)
p=T+'/geo.py'; s=open(p).read()
sub("def hem(p, steps","""def plug(p, most):
    \"\"\"little holes (less than most round) filled in\"\"\"
    q = p.copy(); n = len(q.P); P, F = [q.P], [q.F]
    for l in loops(q.F):
        l = np.array(l); Q = q.P[l]
        if len(l) > 2 and np.linalg.norm(Q - np.roll(Q, 1, 0), axis=1).sum() < most: P.append(Q.mean(0)[None]); F.append(np.stack([np.roll(l, -1), l, np.full(len(l), n)], 1)); n += 1
    q.P, q.F = np.concatenate(P), np.concatenate(F); q.uv = q.ch = q.N = None; q.at = {}; return q
def quarter(p, near):
    \"\"\"every triangle touching the points in near cut into four (its neighbours in two or three, so nothing opens up): a smoother cut line, later\"\"\"
    F = p.F; E = {}; P = list(p.P); hot = near[F].any(1); mid = lambda a, b: E.get((min(a, b), max(a, b)))
    for t in F[hot].tolist():
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            e = (min(a, b), max(a, b))
            if e not in E: E[e] = len(P); P.append((p.P[a] + p.P[b]) / 2)
    out = []
    for a, b, c in F.tolist():
        x, y, z = mid(a, b), mid(b, c), mid(c, a); n = sum(v is not None for v in (x, y, z))
        if n == 0: out.append((a, b, c))
        elif n == 3: out += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]
        else:
            for _ in range(3):      # (turned so its first side's the cut one, and with two, its last side's the whole one)
                if x is not None and z is None: break
                a, b, c, x, y, z = b, c, a, y, z, x
            out += [(a, x, c), (x, b, c)] if y is None else [(a, x, c), (x, y, c), (x, b, y)]
    q = p.copy(); q.P, q.F = np.array(P), np.array(out, int); q.uv = q.ch = q.N = None; q.at = {}; return q
def hem(p, steps""")
open(p,'w').write(s)
p=T+'/kit.py'; s=open(p).read()
i=s.index("def yoke("); j=s.index("def collar(")
s=s[:i]+'''def yoke(s, vee=None):
    """the shirt's front and shoulders where the vest and the collar leave them showing, and a bit way under both and in the sleeves, so there's never a gap. vee: open at the neck, this far down"""
    k = s.k; P, F = s.ub; hem_, el, ne = s.outline(P, *s.cutas); c = s.J['neck01'][0]; a = np.arctan2(P[:, 0], P[:, 2] - c[2]); f = np.minimum(np.minimum(s.colbase(a) + 0.16 * k - P[:, 1], 0.55 * k - np.minimum(el, ne)), s.J['upperarm01.L'][0][0] + 0.55 * k - np.abs(P[:, 0]))
    if vee: f = np.minimum(f, np.where(P[:, 2] > c[2], np.abs(P[:, 0]) - 0.42 * (P[:, 1] - (s.colbase(0.0) - vee * k)), 9))
    y = clip(Part('yoke', P, F, None, None, 'linen', 1, 1.0), f); L = pieces(y.F, len(y.P)); n = np.bincount(L); y = tidy(y, n[L[y.F[:, 0]]] > 0.05 * n.sum()); s.yk = y; s.yrays = s.ubr; return y
'''+s[j:]
s=s.replace('''S_.append(X[i] * 0.42 * (1 - 0.25 * v)); L_.append(v * 0.5 + 0.2 * ax)''','''S_.append(X[i] * wide * (1 - 0.30 * v)); L_.append(v * deep + 0.1 * ax)''')
s=s.replace("f=f_, sa=S_, sl=L_, t=t_)","f=f_, cx=np.cos(S_), cy=np.sin(S_), rr=np.ones(len(G)), sl=L_, t=t_)")
i=s.index("def sheet_f("); s=s[:i]+s[s.index("def disc("):]
open(p,'w').write(s)
