# The clips make.py fetched, made ready: the quiet off both ends, long pauses closed up, everybody as loud as each other, one channel, about 40 kbit (more where there's more to hear); then one pack a person in assets/voices/.
#   python3 tools/voices/pack.py <out> [who ...]      says how each one came out (<out>/clips.txt), and which don't look right for their words
# A pack: 4 bytes (how long the list is), the list as JSON { clips: {line's id: [where, how many bytes, how long in ms]}, swap: [[lines they've no clip of], [what they've got that'll do as well]] }, then the clips, each a whole mp3 of its own (js/xmas/npcvoice.js cuts out the one it wants).
import subprocess, os, sys, json, struct, re, numpy as np
from concurrent.futures import ProcessPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(H)); D = sys.argv[1]; R = 44100; W = 441; LOUD = -17.5; TABLE = os.environ.get('TABLE', 'table.json'); END = '' if TABLE == 'table.json' else '_' + TABLE[:-5]      # (TABLE=rude.json: the swearing, in packs of its own: hettie_rude.bin)
def hs(s):      # (js/voices.js lineHash)
    h = 0x811c9dc5; s = re.sub(r'\s+', ' ', s.strip()).encode('utf-16-le')
    for i in range(0, len(s), 2): h = ((h ^ (s[i] | s[i + 1] << 8)) * 0x01000193) & 0xffffffff
    r = ''
    while h: h, d = divmod(h, 36); r = '0123456789abcdefghijklmnopqrstuvwxyz'[d] + r
    return r or '0'
def ff(a, *x): return subprocess.run(['ffmpeg', '-hide_banner', *x], input=a, capture_output=True)
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
def lufs(a):      # (a short shout's over before the meter's got going, so it's heard several times over)
    a = np.tile(a, int(np.ceil(1.6 * R / len(a)))) if len(a) < 1.6 * R else a; e = ff(a.astype(np.float32).tobytes(), '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-').stderr.decode(); return float(e.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
# (over a walkie-talkie: nothing low, nothing high, squashed flat, a hiss under it, a click as they press the button and a crackle as they let go. Baked in, so it costs the game nothing: js/xmas/hero/radio.js)
RADIO = TABLE == 'squad.json'
def radio(b, seed):
    g = np.random.default_rng(seed); pad = lambda s: np.zeros(int(R * s), np.float32); b = np.concatenate([pad(.075), b, pad(.15)]); n = g.standard_normal(len(b)).astype(np.float32); m = np.full(len(b), .016, np.float32); i, z = int(R * .03), len(b); m[:i] = np.linspace(.34, .05, i); m[i:i * 2] = .03; e = int(R * .115); m[z - e:] = .15 * np.exp(-np.linspace(0, 2.6, e)) + .02; m[z - e:z - e + int(R * .008)] = .5
    c = g.random(z) > .99988; m[np.convolve(c, np.ones(60), 'same') > 0] += .05      # (and a crackle here and there)
    F = 'highpass=f=420,highpass=f=420,lowpass=f=2900,lowpass=f=2900'; f = lambda a, x: np.frombuffer(ff(a.astype(np.float32).tobytes(), '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', x, '-f', 'f32le', '-').stdout, np.float32).copy()
    v = f(b, F + ',acompressor=threshold=-24dB:ratio=7:attack=2:release=70:makeup=5'); v = np.tanh(v[:z] * 2.1) * .5; a = v + f(n, F)[:z][:len(v)] * m[:len(v)] * 1.5; a = a * 10 ** ((LOUD - lufs(a)) / 20); return (np.tanh(a / .8) * .8).astype(np.float32)
def env(a): n = len(a) // W; return np.sqrt((a[:n * W].reshape(n, W) ** 2).mean(1) + 1e-12)
def runs(q):
    i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j] == q[i]: j += 1
        yield i, j, q[i]; i = j
def one(a):
    o, src, dst = a; n = f"{o['who']}_{o['id']}"
    a = rd(src)
    if o.get('keep'): a = np.concatenate([np.concatenate([a[int(p * R):int(q * R)], np.zeros(int(.2 * R), np.float32)]) for p, q in o['keep']])      # (just these bits of it, from when to when: some came with a long wait, or a moan on the end)
    a -= a.mean(); e = env(a); k = np.convolve(e, np.ones(3) / 3, 'same'); th = max(k.max() * .025, 2e-4); on = np.where(k > th)[0]
    # a click or a breath a good way before the first word, or after the last, isn't part of it: a bit of sound under 50 ms with a third of a second of nothing round it goes
    q = k > th; S = [(i, j) for i, j, v in runs(q) if v]
    while len(S) > 1 and S[0][1] - S[0][0] < 6 and S[1][0] - S[0][1] > 30: S.pop(0)
    while len(S) > 1 and S[-1][1] - S[-1][0] < 6 and S[-1][0] - S[-2][1] > 30: S.pop()
    i0, i1 = max(0, (S[0][0] - 2) * W), min(len(a), (S[-1][1] + 9) * W); b = a[i0:i1]; e = env(b); out = []; gap = 0
    for i, j, v in runs(np.convolve(e, np.ones(7) / 7, 'same') < e.max() * .055):      # (breath and room between the words counts as quiet)
        s = b[i * W:j * W]
        if v and i > 0 and j < len(e): gap = max(gap, (j - i) * W / R)
        if v and i > 0 and j < len(e) and (j - i) > 48: h = 19 * W; s = np.concatenate([s[:h], s[-h:]])
        out.append(s)
    b = np.concatenate(out + [b[len(e) * W:]]).copy(); fi, fo = int(R * .004), min(int(R * .05), len(b) // 3); b[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)); b[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))
    for _ in range(3): L = lufs(b); b = b * 10 ** ((LOUD - L) / 20); lim = .86; m = np.abs(b) > lim * .75; b = np.where(m, np.sign(b) * (lim * .75 + lim * .25 * np.tanh((np.abs(b) - lim * .75) / (lim * .25))), b).astype(np.float32)
    w = radio(b, int(o['id'], 36) & 0xffffffff) if RADIO else b
    ff(w.tobytes(), '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-ar', '16000' if RADIO else '24000', '-c:a', 'libmp3lame', '-abr', '1', '-b:a', '24k' if RADIO else '34k', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '1', dst)
    P = []
    for i in range(0, len(b) - 2048, 1024):
        x = b[i:i + 2048]
        if np.sqrt(np.mean(x ** 2)) < .05: continue
        x = x - x.mean(); c = np.correlate(x, x, 'full')[2047:]; lo, hi = R // 600, R // 65; z = lo + np.argmax(c[lo:hi])
        if c[z] > .45 * c[0]: P.append(R / z)
    say = o['say']; beats = max(1, sum(max(1, len(re.findall(r'[aeiouy]+', re.sub(r'e\b', '', w)))) for w in re.findall(r"[a-z']+", say.lower()))); t = len(b) / R; rate = beats / t; quiet = float((env(b) < .012).mean())
    bad = [w for w, x in (('fast', rate > 8.2), ('slow', rate < 1.7 and beats > 2 or beats <= 2 and t > 1.9), ('hush', quiet > .4), ('gap', gap > 1.2), ('flat', np.abs(b).max() < .3)) if x]
    return dict(n=n, who=o['who'], id=o['id'], raw=round(len(a) / R, 2), t=round(len(w) / R, 3), start=round(i0 / R, 2), loud=round(lufs(w), 1), peak=round(float(np.abs(w).max()), 2), pitch=round(float(np.median(P))) if P else 0, rate=round(rate, 1), quiet=round(quiet, 2), gap=round(gap, 2), bad=bad, say=say)
if __name__ == '__main__':
    T = json.load(open(H + '/' + TABLE)); who = sys.argv[2:]; os.makedirs(D + '/cut', exist_ok=True); os.makedirs(ROOT + '/assets/voices', exist_ok=True)
    A = []; seen = set()
    for o in T['lines']:
        n = f"{o['who']}_{o['id']}"; f = f'{D}/raw/{n}.mp3'
        if n in seen or not os.path.exists(f) or who and o['who'] not in who: continue
        seen.add(n); A.append((o, f, f'{D}/cut/{n}.mp3'))
    done = {}; f = D + '/clips.txt'      # (what's been cut already isn't cut again: take clips.txt away to do them all)
    if os.path.exists(f): done = {i['n']: i for i in map(json.loads, open(f)) if os.path.exists(f"{D}/cut/{i['n']}.mp3")}
    name = lambda a: f"{a[0]['who']}_{a[0]['id']}"; todo = [a for a in A if name(a) not in done][:int(os.environ.get('MOST', 9999))]
    with ProcessPoolExecutor(3) as P:
        for i in P.map(one, todo, chunksize=4): done[i['n']] = i
    I = [done[name(a)] for a in A if name(a) in done]
    open(f, 'w').write('\n'.join(json.dumps(i) for i in done.values())); by = {}
    for i in I: by.setdefault(i['who'], []).append(i)
    size = 0
    for w, L in by.items():
        ix, body = {}, b''
        for i in L: c = open(f"{D}/cut/{i['n']}.mp3", 'rb').read(); ix[i['id']] = [len(body), len(c), round(i['t'] * 1000)]; body += c
        text = {hs(o['line']): o['line'] for o in T['lines'] if o['who'] == w}; own = lambda k: [o['line'] for o in T['lines'] if o['who'] == w and o['bank'] == T['own'].get(k) and o['id'] in ix]
        swap = [[[h for h in L2 if h not in ix], [text[h] for h in L2 if h in ix] or own(k)] for k, L2 in T['sets'].items()]
        j = json.dumps({'clips': ix, 'swap': [s for s in swap if s[0] and s[1]]}, separators=(',', ':')).encode(); p = struct.pack('<I', len(j)) + j + body; open(f'{ROOT}/assets/voices/{w}{END}.bin', 'wb').write(p); size += len(p); g = lambda k: sorted(i[k] for i in L); z = g('pitch')
        print(f"{w:8s} {len(L):3d} clips {sum(g('t')):6.1f}s {len(p) // 1024:4d} KB  pitch {z[len(z) // 2]}  loud {g('loud')[0]} to {g('loud')[-1]}  peak {g('peak')[-1]}  a second: {sum(i['rate'] for i in L) / len(L):.1f} beats")
    print(len(I), 'clips', round(sum(i['t'] for i in I)), 's', round(size / 1e6, 2), 'MB'); [print('LOOK', *i['bad'], i['n'], i['t'], 's rate', i['rate'], 'gap', i['gap'], 'quiet', i['quiet'], '|', i['say']) for i in I if i['bad']]
