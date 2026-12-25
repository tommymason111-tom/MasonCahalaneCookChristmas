import sys, gzip, json, struct
for f in sys.argv[1:]:
    b = open(f,'rb').read()
    try: d = gzip.decompress(b)
    except Exception as e: print(f, 'no', e); continue
    n = struct.unpack('<I', d[:4])[0]; j = json.loads(d[4:4+n]); print('==', f.split('/')[-1], type(j).__name__, list(j.keys())[:12] if isinstance(j, dict) else len(j))
    L = j.get('things') or j.get('list') or j if isinstance(j, dict) else j
    ids = list(L.keys()) if isinstance(L, dict) else [x.get('id') for x in L]; print(len(ids), ' '.join(map(str, ids)))
