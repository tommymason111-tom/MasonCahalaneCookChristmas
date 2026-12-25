# python3 tools/parkmap/bundle.py SQUARES_FOLDER
# The squares make.py cut, put together for the game: assets/park/near.sqs (the ones round Nan's: fetched as the house is built) and
# assets/park/rest.sqs (all the others: fetched once you're in), and js/levels/parkmap.js (what there is, and the park's odds and ends).
# assets/park/far.sqs: the whole of it plainly drawn, and the land beyond, for whatever's past the squares that are in (far.py).
# A .sqs: u32 how long its list is; the list, JSON { "i,j": [start, length] }; then the squares, each still squeezed (gzip).
import json, os, struct, sys, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); D = sys.argv[1]; P = json.load(open(os.path.join(D, 'park.json')))
OUT = os.path.join(ROOT, 'assets', 'park'); os.makedirs(OUT, exist_ok=True); near, rest = {}, {}
for k, f in P['squares'].items():
    i, j = map(int, k.split(',')); (near if abs(i) <= 2 and abs(j) <= 2 else rest)[k] = open(os.path.join(D, f), 'rb').read()
files = {}
for name, L in (('near', near), ('rest', rest)):
    at = 0; idx = {}
    for k, b in L.items(): idx[k] = [at, len(b)]; at += len(b)
    h = json.dumps(idx, separators=(',', ':')).encode(); b = struct.pack('<I', len(h)) + h + b''.join(L.values()); open(os.path.join(OUT, name + '.sqs'), 'wb').write(b); files[name] = hashlib.sha256(b).hexdigest()[:8]; print(name, len(L), 'squares', round(len(b) / 1024), 'KB')
b = open(os.path.join(D, 'far.bin'), 'rb').read(); open(os.path.join(OUT, 'far.sqs'), 'wb').write(b); files['far'] = hashlib.sha256(b).hexdigest()[:8]; print('far', round(len(b) / 1024), 'KB')
if os.path.exists(os.path.join(D, 'shade.bin')): b = open(os.path.join(D, 'shade.bin'), 'rb').read(); open(os.path.join(OUT, 'shade.bin'), 'wb').write(b); print('shade', round(len(b) / 1024), 'KB')      # (the long shadows: shade.py)
layers = [l if isinstance(l, str) else l.get('name', l.get('n')) if isinstance(l, dict) else l[0] for l in json.load(open(os.path.join(ROOT, 'tools', 'park', 'layers.json')))] if os.path.exists(os.path.join(ROOT, 'tools', 'park', 'layers.json')) else None
have = sorted(P['squares']); M = {k: v for k, v in P.items() if k != 'squares'}; M['files'] = files; M['near'] = sorted(near); M['all'] = have; M['layers'] = P.get('layers') or layers
open(os.path.join(ROOT, 'js', 'levels', 'parkmap.js'), 'w').write('// (written by tools/parkmap/bundle.py: which squares of Sandy Bay there are, its streams and sea, the steps over the wall, its street names)\nexport default ' + json.dumps(M, separators=(',', ':')) + ';\n')
