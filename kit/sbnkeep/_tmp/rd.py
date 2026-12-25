import subprocess, sys, os, glob
root, out = sys.argv[1], sys.argv[2]; libs = [d for d in glob.glob('/tmp/**/three-0.170.0', recursive=True) if '/proc' not in d]; L = os.path.dirname(libs[0]); print('[libs]', L, flush=True)
r = subprocess.run(['node', 'tools/ready.mjs', L], cwd=root, capture_output=True, text=True); seen = set()
for x in (r.stdout + r.stderr).split('\n'):
    k = x[:80]; new = 'rr' in x and k not in seen; seen.add(k)
    print('[err] ' + x[:900] if new else '[r] ' + x[:160])
print('[code]', r.returncode)
if os.path.isdir(root + '/assets/ready'): subprocess.run(['tar', 'cf', out + '/ready.tar', 'assets/ready', 'js/ready.js'], cwd=root)
