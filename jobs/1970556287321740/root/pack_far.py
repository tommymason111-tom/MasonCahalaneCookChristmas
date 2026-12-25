# pack_far.py <where to leave them> <set>: packs one set, with what it needs fetched first
import subprocess, sys, os, glob, shutil, time
t = time.time(); here = os.path.dirname(os.path.abspath(__file__)); subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'astc-encoder-py==0.1.12'], check=True)
r = subprocess.run([sys.executable, os.path.join(here, 'tools/things/pack.py')], env={**os.environ, 'ONLY': sys.argv[2], 'ASTC': sys.executable, 'THINGS_WORK': os.path.join(here, 'tools/things/work')}, capture_output=True, text=True); print('[pack]', (r.stdout + r.stderr)[-1500:].replace('\n', ' / '), round(time.time() - t), 's')
for f in glob.glob(os.path.join(here, 'assets/things', sys.argv[2] + '*')): shutil.copy(f, sys.argv[1])
