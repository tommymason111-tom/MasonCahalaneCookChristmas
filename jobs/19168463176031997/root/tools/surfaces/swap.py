# swap.py <pack> <names>   (with a python that has astc_encoder) puts just these surfaces' pictures (run.py made them in $SURF_WORK) into a pack that's already there, or adds them, leaving every other one in it as it is
import sys, os, gzip, struct, json, tempfile, runpy
here = os.path.dirname(os.path.abspath(__file__)); OUT = here + '/../../assets/surfaces/'; pack, names = sys.argv[1], sys.argv[2:]; EXT = ('.lo.tex', '.hi.tex', '.pic.tex')
was = {e: open(OUT + pack + e, 'rb').read() for e in EXT}; L = json.load(open(here + '/list.json')); keep = json.dumps(L)
def opened(b): b = gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b; n = struct.unpack('<I', b[:4])[0]; return json.loads(b[4:4 + n]), b[4 + n:]
src = open(here + '/pack.py').read(); a = "L = json.load(open(here + '/list.json'))"; assert src.count(a) == 1
sys.argv = ['pack.py', pack]; exec(compile(src.replace(a, a + f"; L = {{{pack!r}: {{n: L[{pack!r}][n] for n in {names!r}}}}}"), here + '/pack.py', 'exec'), {'__file__': here + '/pack.py', '__name__': 'pack'})
def blobs(v):      # (every [where, how long] in a surface's list)
    if isinstance(v, dict): return [x for k in v if k in ('c', 'n') for x in blobs(v[k])] if 'l' not in v else [x[2:] and x for x in v['l']]
    return [v] if isinstance(v, list) and len(v) == 2 and all(isinstance(q, int) for q in v) else []
for e in EXT:
    J, B = opened(was[e]); K, C = opened(open(OUT + pack + e, 'rb').read()); body, at, new = [], 0, {}
    for n in list(J) + [n for n in K if n not in J]:
        S, D = (K[n], C) if n in K else (J[n], B); S = json.loads(json.dumps(S))
        for x in blobs(S): o = 2 if len(x) == 4 else 0; d = D[x[o]:x[o] + x[o + 1]]; x[o] = at; d += b'\0' * ((16 - len(d) % 16) % 16); body.append(d); at += len(d)
        new[n] = S
    h = json.dumps(new, separators=(',', ':')).encode(); h += b' ' * ((12 - len(h) % 16) % 16); d = struct.pack('<I', len(h)) + h + b''.join(body); d = d if e == '.pic.tex' else gzip.compress(d, 9, mtime=0); open(OUT + pack + e, 'wb').write(d); print(pack + e, len(was[e]), '->', len(d))
