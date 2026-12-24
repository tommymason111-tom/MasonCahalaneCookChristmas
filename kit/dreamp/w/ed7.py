import sys; T=sys.argv[1]
def ed(n,L):
    s=open(T+'/'+n).read()
    for a,b in L:
        assert a in s,(n,a[:90]); s=s.replace(a,b,1)
    open(T+'/'+n,'w').write(s)
ed('person.py',[
("s.vrim = cKDTree(v.P[np.unique(rim_edges(v.F))]);","e = rim_edges(v.F); q = np.linspace(0, 1, 6)[None, :, None]; s.vrim = cKDTree((v.P[e[:, 0]][:, None] * (1 - q) + v.P[e[:, 1]][:, None] * q).reshape(-1, 3));"),
("neck=(1.02, 1.32, 0.5), flat=60):","neck=(1.02, 1.32, 0.5), flat=110):"),
("d = smooth(np.maximum(d, 0.05 * k), F, 12, 0.5);","d = smooth(np.maximum(d, 0.05 * k), F, 30, 0.5);"),
("P = smooth(P, F, 14, 0.5); N = normals(P, F)","P = smooth(P, F, 22, 0.5); N = normals(P, F)"),
("return np.where(s.isear(p), -1, f)\n    def browat","d = s.kd['ear'].query(p, distance_upper_bound=0.5)[0] / s.k if 'ear' in s.kd or s.isear(p[:1]) is not None else 9; return f - 0.30 * np.exp(-(np.minimum(d, 9) / 0.07) ** 2)\n    def browat"),
("        s.v = v; return v\n" if False else "hem(v, [(0.045 * k, 0.03 * k), (0.06 * k, 0.09 * k), (0.03 * k, 0.17 * k), (-0.10 * k, 0.22 * k)]); s.v = v; return v","hem(v, [(0.045 * k, 0.03 * k), (0.06 * k, 0.09 * k), (0.03 * k, 0.17 * k), (-0.10 * k, 0.22 * k)]); s.v = v; s.setin(); return v\n    def setin(s):\n        \"\"\"the sleeves' tops drawn in to lie against the shirt all round the armhole (the pattern they're from is a loose one: it stood off, open)\"\"\"\n        from paint import step\n        k = s.k; q = s.sleeves; R = [l for l in loops(q.F) if np.abs(q.P[l][:, 0]).mean() < s.cuff - 0.3 * k]; r = cKDTree(np.concatenate([q.P[l] for l in R])); d = r.query(q.P)[0]; w = step(d, 1.15 * k, 0.12 * k)\n        for i in np.nonzero(w > 0.01)[0]: h, n, _ = s.ubr.near(q.P[i]); q.P[i] = q.P[i] * (1 - w[i]) + (h + n * (0.05 * k * min(1, d[i] / (0.25 * k)) - 0.02 * k)) * w[i]\n        q.P = smooth(q.P, q.F, 2, 0.5, w); q.N = None"),
])
ed('kit.py',[("(s.waist - 0.45 * k)","(s.waist - 0.28 * k)"),
("d * (r + (0.055 + 0.02 * t) * k)[:, None]","d * (r + (0.085 + 0.03 * t) * k)[:, None]"),("d * (r + 0.115 * k)[:, None]","d * (r + 0.150 * k)[:, None]"),("e * (r + 0.15 * k + L * t * slope)","e * (r + 0.185 * k + L * t * slope)")])
ed('paint.py',[("back_ = step(np.abs(np.degrees(np.arctan2(v[:, 0], v[:, 2]))), 66, 88) * head * step(y, -1.55, -1.1)","av = np.abs(np.degrees(np.arctan2(v[:, 0], v[:, 2]))); back_ = np.maximum(step(av, 66, 88), step(av, 40, 56) * step(y, -.02, .16)) * head * step(y, -1.55, -1.1)"),
("c = mix(under, c, atedge(f, H, o.get('soft', 0.12))); return np.clip(c, 0.002, 0.95), 0","e = atedge(f, H, o.get('soft', 0.12)); e = step(f + .07 * noise(D.p, .020, 73, 2) + .04 * noise(D.p, .09, 74, 2), .0, o.get('soft', .12)) if o.get('crop') else e; c = mix(under, c, e)\n    if o.get('crop'): return np.clip(c, 0.002, 0.95), 0.004 * noise(D.p, .022, 71, 2), None\n    return np.clip(c, 0.002, 0.95), 0"),
("e = atedge(hf[near] + 0.07, H, sf + 0.05);","e = atedge(hf[near] + 0.07, H, sf + 0.05); e = step(hf[near] + .06 + .07 * noise(p[near], .020, 73, 2) + .04 * noise(p[near], .09, 74, 2), .0, sf) if P.o['hair'].get('crop') else e;")])
s=open(T+'/cast.py').read()
s=s.replace("detail={'head/head-fat-incr': .35,","detail={'mouth/mouth-angles-up': .35, 'head/head-fat-incr': .35,").replace("detail={'head/head-rectangular': .25,","detail={'mouth/mouth-angles-up': .4, 'head/head-rectangular': .25,").replace("detail={'nose/nose-hump-incr': .25,","detail={'mouth/mouth-angles-up': .35, 'nose/nose-hump-incr': .25,").replace("detail={'head/head-round': .45,","detail={'mouth/mouth-angles-up': .45, 'head/head-round': .45,").replace("detail={'head/head-round': .5,","detail={'mouth/mouth-angles-up': .4, 'head/head-round': .5,")
open(T+'/cast.py','w').write(s)
