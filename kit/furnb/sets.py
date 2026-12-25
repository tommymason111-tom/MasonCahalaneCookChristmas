import gzip, json, struct, sys, os
R = sys.argv[1]
for s in sys.argv[2:]:
    b = gzip.decompress(open(f'{R}/assets/things/{s}.geo.tex', 'rb').read()); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4+n]); print(s, h['w'], h['h'], len(h['things']), 'things', sum(t['s']['t'] + t.get('g', {}).get('t', 0) for t in h['things'].values()), 'tris', 'geo MB', round(len(b)/1e6, 2))
    if os.environ.get('L'): print(' '.join(f"{k}:{t['s']['t']}" for k, t in h['things'].items()))
