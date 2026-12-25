import subprocess, sys, os, shutil, glob
root, out = sys.argv[1], sys.argv[2]; libs = [d for d in glob.glob('/tmp/**/three-0.170.0', recursive=True) if '/proc' not in d]; print('[libs]', libs[:3], flush=True); L = os.path.dirname(libs[0])
r = subprocess.run(['node', 'tools/ready.mjs', L], cwd=root, capture_output=True, text=True); print('\n'.join('[r] ' + x[:200] for x in (r.stdout + r.stderr).split('\n')[-60:])); print('[code]', r.returncode)
if r.returncode == 0 or os.path.isdir(root + '/assets/ready'): subprocess.run(['tar', 'cf', out + '/ready.tar', 'assets/ready', 'js/ready.js'], cwd=root)
