# metrics.py: numbers for each principle from the sheets' joint samples, before vs after
import json, os, math, sys
A = os.path.dirname(os.path.abspath(__file__))
IDS = sys.argv[1].split(',') if len(sys.argv) > 1 else ['joan', 'jimmy', 'michael', 'lisa']
D = math.degrees
def load(tag, act, i):
    p = f'{A}/{tag}/{act}/{i}.json'
    return json.load(open(p)) if os.path.exists(p) else None
def dt(S): return S[1]['t'] - S[0]['t']
def setoff(S):
    x0, z0 = S[0]['x'], S[0]['z']; tm = next((k for k, s in enumerate(S) if math.hypot(s['x'] - x0, s['z'] - z0) > 0.02), len(S) - 1)
    lat = max(abs(s['pel'][0] - S[0]['pel'][0]) for s in S[:tm + 1]); dip = min(s['pel'][1] for s in S[:tm + 1]) - S[0]['pel'][1]
    v = [math.hypot(S[k + 1]['x'] - S[k]['x'], S[k + 1]['z'] - S[k]['z']) / dt(S) for k in range(len(S) - 1)]
    a = [(v[k + 1] - v[k]) / dt(S) for k in range(len(v) - 1)]
    a0 = a[tm] if tm < len(a) else 0; amax = max(a[tm:tm + 15] or [0])
    return {'wind-up before moving (s)': round(tm * dt(S), 3), 'weight shift sideways before moving (cm)': round(lat * 100, 1), 'sink before moving (cm)': round(-dip * 100, 1), 'accel first step / peak': f'{a0:.2f} / {amax:.2f} m/s2'}
def stop(S):
    k = next((k for k, s in enumerate(S) if s['state'] != 'walk'), None)
    if k is None: return {'note': 'did not stop in window'}
    fin = sum(s['cP'] for s in S[-8:]) / 8; post = S[k:]
    cpk = max(range(len(post)), key=lambda j: post[j]['cP']); hpk = max(range(len(post)), key=lambda j: post[j]['hP'] - S[-1]['hP'])
    hz = [ (s['hand'][2] - s['chest'][2]) for s in post ]; hf = sum(hz[-8:]) / 8
    return {'chest carries on past the stop (deg)': round(D(post[cpk]['cP'] - fin), 1), 'rebound back past rest (deg)': round(D(min(s['cP'] for s in post[cpk:]) - fin), 1),
            'chest peak after stop (ms)': round(cpk * dt(S) * 1000), 'head peak after stop (ms)': round(hpk * dt(S) * 1000), 'hand swings on forward (cm)': round((max(hz) - hf) * 100, 1)}
def turn(S):
    y = [s['yaw'] for s in S]; tot = y[-1] - y[0]
    v = [(y[k + 1] - y[k]) / dt(S) for k in range(len(y) - 1)]; vp = max(abs(x) for x in v) or 1
    k25 = next((k for k in range(len(y)) if abs(y[k] - y[0]) > 0.25 * abs(tot)), 0)
    lead = (S[k25]['hY'] - S[k25]['yaw']); lead = (lead + math.pi) % (2 * math.pi) - math.pi
    dip = max(s['hP'] for s in S) - S[0]['hP']
    return {'turn (deg)': round(D(tot)), 'body speed in first 1/30 s, % of peak (slow in)': round(abs(v[0]) / vp * 100), 'head ahead of body at 25% of the turn (deg)': round(D(lead) * (1 if tot > 0 else -1), 1),
            'head dips mid-turn (deg)': round(D(dip), 1), 'peak body turn speed (deg/s)': round(D(vp))}
def sit(S):
    c0 = S[0]['cP']; ps = [s['ps'] for s in S]; mn = min(ps, key=lambda p: p[1])
    return {'trunk hinges forward (deg)': round(D(max(s['cP'] for s in S) - c0), 1), 'hips squash (%)': round((1 - mn[1]) * 100, 1), 'volume kept (product)': round(mn[0] * mn[1] * mn[2], 4)}
def stand(S):
    y0 = S[0]['pel'][1]; c0 = S[0]['cP']
    kc = next((k for k, s in enumerate(S) if s['cP'] - c0 > math.radians(8)), None); kp = next((k for k, s in enumerate(S) if s['pel'][1] - y0 > 0.03), None)
    return {'trunk forward 8 deg at (ms)': None if kc is None else round(kc * dt(S) * 1000), 'hips up 3 cm at (ms)': None if kp is None else round(kp * dt(S) * 1000),
            'peak trunk lean (deg)': round(D(max(s['cP'] for s in S) - c0), 1)}
def react(S):
    r = [s['cR'] - S[0]['cR'] for s in S]; pk = max(range(len(r)), key=lambda k: abs(r[k])); sg = 1 if r[pk] > 0 else -1
    reb = min(sg * x for x in r[pk:]); cs = min(s['cs'][1] for s in S)
    return {'recoil (deg)': round(D(abs(r[pk])), 1), 'peak at (ms)': round(pk * dt(S) * 1000), 'rebound past upright (deg)': round(D(-reb), 1) if reb < 0 else 0, 'chest hunch (%)': round((1 - cs) * 100, 1)}
def reach(S):
    h = [s['hand'] for s in S]; top = max(range(len(h)), key=lambda k: h[k][1])
    a, b = h[0], h[top]; L = math.dist(a, b) or 1e-6; u = [(b[j] - a[j]) / L for j in range(3)]
    dev = 0
    for p in h[:top + 1]:
        w = [p[j] - a[j] for j in range(3)]; t = sum(w[j] * u[j] for j in range(3)); dev = max(dev, math.sqrt(max(0, sum(x * x for x in w) - t * t)))
    back = min(sum((p[j] - a[j]) * u[j] for j in range(3)) for p in h[:top + 1])
    return {'hand path bow (sagitta / chord, %)': round(dev / L * 100, 1), 'counter-movement before the reach (cm)': round(-back * 100, 1), 'reach (cm)': round(L * 100, 1)}
def talk(S):
    return {'body turned toward you (deg)': round(D((S[-1]['yaw'] - S[0]['yaw'] + math.pi) % (2 * math.pi) - math.pi), 1)}
def idle(S):
    cz = [s['cs'][2] for s in S]; vol = [s['cs'][0] * s['cs'][1] * s['cs'][2] for s in S]
    up = [k for k in range(1, len(cz)) if cz[k - 1] < (max(cz) + min(cz)) / 2 <= cz[k]]
    per = (up[-1] - up[0]) / (len(up) - 1) * dt(S) if len(up) > 1 else None
    tw = sum(s['twin'] for s in S) / len(S)
    return {'ribcage widening front-back (%)': round((max(cz) - min(cz)) * 100, 2), 'breath period (s)': per and round(per, 2), 'volume drift (max |prod-1|)': round(max(abs(v - 1) for v in vol), 4),
            'L/R arm mirror difference (deg, 0 = twins)': round(D(tw), 1), 'shoulder tilt range (deg)': round(D(max(s['cR'] for s in S) - min(s['cR'] for s in S)), 1),
            'hip tilt range (deg)': round(D(max(s['pR'] for s in S) - min(s['pR'] for s in S)), 1)}
F = dict(setoff=setoff, stop=stop, turn=turn, sit=sit, stand=stand, react=react, reach=reach, talk=talk, idle=idle)
out = {}
for act, f in F.items():
    for i in IDS:
        for tag in ['base', 'new']:
            S = load(tag, act, i)
            if S: out.setdefault(act, {}).setdefault(i, {})[tag] = f(S)
for act in out:
    print('==', act)
    for i in out[act]:
        b, n = out[act][i].get('base', {}), out[act][i].get('new', {})
        for k in (n or b):
            print(f'  {i:8s} {k:52s} {str(b.get(k)):>14s} -> {str(n.get(k)):>14s}')
json.dump(out, open(f'{A}/metrics.json', 'w'), indent=1)
