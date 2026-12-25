#!/usr/bin/env python3
"""The wood's sounds: each file's fingerprint (the first ten of its SHA-1, the same as tools/stamp.py's and the one sw.js checks a file by before it
keeps it) and how many seconds it lasts, written into js/xmas/extras/wood_sounds.js. Run it whenever a file in assets/sounds/wood/ has changed:
python3 tools/wood/sounds.py   (needs ffprobe)"""
import hashlib, json, os, re, subprocess
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = os.path.join(R, 'assets/sounds/wood'); p = os.path.join(R, 'js/xmas/extras/wood_sounds.js'); s = open(p).read()
secs = lambda f: round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout), 2)
f = {n[:-4]: [hashlib.sha1(open(os.path.join(D, n), 'rb').read()).hexdigest()[:10], secs(os.path.join(D, n))] for n in sorted(os.listdir(D)) if n.endswith('.mp3')}
n = re.sub(r'/\*<files>\*/const FILES = .*?;/\*</files>\*/', lambda _: '/*<files>*/const FILES = ' + json.dumps(f, separators=(',', ':')) + ';/*</files>*/', s, count=1)
open(p, 'w').write(n); print(len(f), 'files', 'changed' if n != s else 'the same')
