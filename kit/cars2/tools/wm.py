# wm.py folder size name... : reference pictures from Wikimedia's own picture server (to look at only)
import sys, hashlib, urllib.parse, subprocess, os
d, w = sys.argv[1], sys.argv[2]
for n in sys.argv[3:]:
    f = n.replace(' ', '_'); h = hashlib.md5(f.encode()).hexdigest(); q = urllib.parse.quote(f, safe="_(),'!-.~")
    u = f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}'; o = os.path.join(d, f.rsplit('.', 1)[0][-60:] + '.jpg')
    r = subprocess.run(['curl', '-s', '-m', '40', '-o', o, '-w', '%{http_code} %{size_download} %{content_type}', '-A', 'reference-viewer/1.0 (generic client)', u], capture_output=True, text=True); print(r.stdout, f); 
    if not r.stdout.startswith('200'): os.path.exists(o) and os.remove(o)
