import sys, os, subprocess, tarfile
root, out = sys.argv[1], sys.argv[2]; lib = os.environ.get('LIB') or ''
if not lib:
    for base, ds, _ in os.walk('/tmp'):
        if 'three-0.170.0' in ds and 'iwer' in ds: lib = base; break
print('libs', lib, flush=True); r = subprocess.run(['node', 'tools/ready.mjs', lib], cwd=root, capture_output=True, text=True); print(r.stdout[-3000:], r.stderr[-2000:], r.returncode, flush=True)
with tarfile.open(out + '/ready.tar', 'w') as t: t.add(root + '/assets/ready', 'assets/ready'); t.add(root + '/js/ready.js', 'js/ready.js')
sys.exit(r.returncode)
