import sys, os, subprocess, tarfile
root, out = sys.argv[1], sys.argv[2]; lib = os.environ.get('LIB') or ''
if not lib:
    for base, ds, _ in os.walk('/tmp'):
        if 'three-0.170.0' in ds and 'iwer' in ds: lib = base; break
print('libs', lib, flush=True); M = root + '/tools/ready.mjs'; q = open(M).read(); q = q.replace("m.text().slice(0, 200)", "m.text().slice(0, 900).replace(/\\n/g, ' ~ ')"); open(M, 'w').write(q); r = subprocess.run(['node', 'tools/ready.mjs', lib], cwd=root, capture_output=True, text=True); print(r.stdout[-3000:], flush=True); seen = {}
for l in r.stderr.split('\n'): seen[l] = seen.get(l, 0) + 1
for l, n in list(seen.items())[:14]: print('[err]', n, 'times', l[:1000], flush=True)
with tarfile.open(out + '/ready.tar', 'w') as t: t.add(root + '/assets/ready', 'assets/ready'); t.add(root + '/js/ready.js', 'js/ready.js')
sys.exit(r.returncode)
