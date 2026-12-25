# A FIR, needle by needle: sprays of it (a twig, the side shoots off it, and every needle on them), which the tree, the garland and the wreath are made up of
from kit import *
def needles(shoots, rng, per=1150, L=0.021, W=0.0019, lift=0.35, flat=0.55):
    """shoots: [(points along it, how new its end is)]. per: how many to a metre. All of them at once: positions, faces, a number each for its colour"""
    base = []; dirs = []; nrm = []; ln = []; age = []
    for pts, new in shoots:
        F = frames(pts); P = np.array([f[0] for f in F]); T = np.array([f[1] for f in F]); S = np.array([f[2] for f in F]); B = np.array([f[3] for f in F]); seg = np.linalg.norm(np.diff(P, axis=0), axis=1); tot = seg.sum(); n = max(4, int(per * tot)); s = np.sort(rng.random(n)); at = s * (len(P) - 1); i = np.minimum(at.astype(int), len(P) - 2); f = (at - i)[:, None]
        p = P[i] * (1 - f) + P[i + 1] * f; t = T[i]; a = rng.random(n) * TAU; c, d = np.cos(a), np.sin(a); r = S[i] * c[:, None] + B[i] * (d * flat)[:, None] + np.array([0, 0, 1.0]) * lift * rng.random(n)[:, None]; r -= t * (r * t).sum(1)[:, None]; r /= np.linalg.norm(r, axis=1)[:, None]
        al = np.radians(rng.normal(52, 9, n)) * (1 - 0.55 * np.clip((s - 0.9) / 0.1, 0, 1)); q = t * np.cos(al)[:, None] + r * np.sin(al)[:, None]; base.append(p + r * 0.0012); dirs.append(q); nn = np.cross(q, np.cross(t, q)); nn /= np.linalg.norm(nn, axis=1)[:, None]; nrm.append(nn); ln.append(L * rng.normal(1, 0.13, n) * (0.55 + 0.45 * np.minimum(1, s / 0.06)) * (1 - 0.35 * np.clip((s - 0.93) / 0.07, 0, 1))); age.append(np.clip(new * (0.25 + 0.75 * s ** 2) + rng.normal(0, 0.13, n), 0, 1))
    b = np.concatenate(base); q = np.concatenate(dirs); nn = np.concatenate(nrm); l = np.concatenate(ln)[:, None]; g = np.concatenate(age); sd = np.cross(q, nn); w = W / 2; bend = -nn * l * 0.10; n = len(b)
    V = np.stack([b - sd * w * 0.5, b + sd * w * 0.5, b + q * l * 0.45 - sd * w - bend * 0.5, b + q * l * 0.45 + sd * w - bend * 0.5, b + q * l * 0.86 - sd * w * 0.8, b + q * l * 0.86 + sd * w * 0.8, b + q * l + bend * 0.4], 1).reshape(-1, 3); o = (np.arange(n) * 7)[:, None]
    quads = np.concatenate([o + [0, 1, 3, 2], o + [2, 3, 5, 4], o + [4, 5, 6, 6]], 1).reshape(-1, 4); return V, quads, np.repeat(g, 3)
def spray(name, length=0.30, rng=None, side=11, ang=48, droop=0.05, fan=0.40, mats=None, per=1150, bushy=0.0, W=0.0019):
    """a flat fan of them, along +y from nought, its top up. bushy: how much its side shoots go all ways round (a garland's), not just flat"""
    rng = rng or np.random.default_rng(1); shoots = []; stems = []; line = lambda u: Vector((0.012 * math.sin(u * 5 + rng0), length * u, -droop * length * u * u + 0.02 * length * u)); rng0 = rng.random() * 6
    main = [line(i / 14) for i in range(15)]; shoots.append((main, 0.8)); stems.append((main, 0.0032))
    for i in range(side):
        u = 0.07 + 0.80 * (i / side) + rng.random() * 0.03; s = 1 if i % 2 else -1; Ls = length * fan * (1 - u * 0.78) * (0.85 + rng.random() * 0.3) * min(1, 0.55 + u * 3); a = math.radians(ang + rng.normal(0, 6)) * s; p0 = line(u); el = rng.normal(0.02, 0.10) + bushy * (rng.random() * 2 - 1) * 1.2; d = Vector((math.sin(a) * math.cos(el), math.cos(a) * math.cos(el), math.sin(el))); pts = []
        for k in range(8): t = k / 7; pts.append(p0 + d * Ls * t + Vector((-s * 0.05 * Ls * t * t, 0.10 * Ls * t * t, -droop * 1.3 * Ls * t * t)))
        shoots.append((pts, 0.55 + rng.random() * 0.45)); stems.append((pts, 0.0019))
        if Ls > 0.075:
            for k in range(int(Ls / 0.034)):
                v = 0.25 + 0.6 * k / max(1, int(Ls / 0.034)) + rng.random() * 0.05; q = -1 if k % 2 else 1; j = min(6, int(v * 7)); b0 = pts[j].lerp(pts[j + 1], v * 7 - j); a2 = a + math.radians(44) * q; L2 = Ls * 0.38 * (1 - v * 0.6); e2 = rng.normal(0, 0.1) + bushy * (rng.random() * 2 - 1); d2 = Vector((math.sin(a2) * math.cos(e2), math.cos(a2) * math.cos(e2), math.sin(e2))); q2 = [b0 + d2 * L2 * t / 4 + Vector((0, 0, -droop * L2 * (t / 4) ** 2)) for t in range(5)]; shoots.append((q2, 0.7 + rng.random() * 0.3)); stems.append((q2, 0.0014))
    V, Q, g = needles(shoots, rng, per, W=W); P = [V]; F = [Q]; G = [g]; mi = [np.zeros(len(Q), int)]; at = len(V)
    for pts, r in stems:
        n = 5; X = []
        for i, (p, t, s, b) in enumerate(frames(pts)): X += [p + (s * math.cos(j / n * TAU) + b * math.sin(j / n * TAU)) * r * (1 - 0.6 * i / len(pts)) for j in range(n)]
        f = np.array([(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(len(pts) - 1) for j in range(n)]) + at; P.append(np.array(X)); F.append(f); G.append(np.zeros(len(f))); mi.append(np.ones(len(f), int)); at += len(X)
    return mesh(name, np.concatenate(P), np.concatenate(F), mats or [M('needle'), M('twig')], mi=np.concatenate(mi), attr={'new': np.concatenate(G)}, smooth=False)
@mat('needle')
def _(n):
    a = n.attr('new'); r = n.new('ShaderNodeNewGeometry'); c = n.ramp(a, [(0, '#16331d'), (0.45, '#24502a'), (0.8, '#3a6d31'), (1, '#5d8a3c')]); c = n.mix(c, '#7f9d86', n.math('MULTIPLY', r.outputs['Backfacing'], 0.35)); c = n.mix(c, '#0d2415', n.map(n.rnd(), 0, 1, 0, 0.35))
    b = n.bsdf(c, 0.36, spec=0.5); t = n.new('ShaderNodeBsdfTranslucent'); n.put(t.inputs[0], n.mix(c, '#6f9a35', 0.4)); x = n.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.16; n.t.links.new(b.outputs[0], x.inputs[1]); n.t.links.new(t.outputs[0], x.inputs[2]); n.t.links.new(x.outputs[0], n.out.inputs[0])
@mat('twig')
def _(n): c = n.mix('#4a321f', '#6b4a2c', n.noise(n.co(), 90, 3)); n.bsdf(c, 0.8, normal=n.bump(n.noise(n.co(), 300, 2), 0.0005))
