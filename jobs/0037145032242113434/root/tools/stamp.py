#!/usr/bin/env python3
"""Stamp the game's version on every script it loads, so a phone or headset can never mix an old cached file with new
ones (the same as Ronnie Simulator's).

Run after bumping GAME_VERSION in js/xmas/menu.js (and adding its line to GAME_UPDATES / GAME_WHEN):
    python3 tools/stamp.py
  - writes version.json (the page checks it on load and reloads itself once if it's out of date)
  - rewrites the import map in index.html so every module under js/ is loaded as  js/x.js?v=<a hash of that file>
    (each file's own fingerprint, not the version: after an update a phone only downloads the files that changed, and
    keeps the rest from its cache; the service worker (sw.js) keeps them for good)
  - sets window.GAME_BUILD (the version) and the ?v= (the file's hash) on the two page scripts
"""
import hashlib, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
menu = open(os.path.join(ROOT, 'js/xmas/menu.js')).read()
v = re.search(r"GAME_VERSION = '([^']+)'", menu).group(1)

# (the packs of things, by their fingerprints: js/things.js asks for each by its own, so shapes and pictures of two versions can never be mixed)
def fp(rel):
    return hashlib.sha1(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:10]
T = os.path.join(ROOT, 'assets/things')
if os.path.isdir(T):
    open(os.path.join(ROOT, 'js/thingpacks.js'), 'w').write('// (written by tools/stamp.py: the fingerprint of each file in assets/things/)\nexport default ' + json.dumps({f: fp('assets/things/' + f) for f in sorted(os.listdir(T))}) + ';\n')

# (the same for the floors and walls: js/surfaces.js)
U = os.path.join(ROOT, 'assets/surfaces')
if os.path.isdir(U):
    open(os.path.join(ROOT, 'js/surfpacks.js'), 'w').write('// (written by tools/stamp.py: the fingerprint of each file in assets/surfaces/)\nexport default ' + json.dumps({f: fp('assets/surfaces/' + f) for f in sorted(os.listdir(U))}) + ';\n')

# (and for the headset's hallway: js/xmas/vrhall_life.js)
H = os.path.join(ROOT, 'assets/hall')
if os.path.isdir(H):
    open(os.path.join(ROOT, 'js/hallpacks.js'), 'w').write('// (written by tools/stamp.py: the fingerprint of each file in assets/hall/)\nexport default ' + json.dumps({f: fp('assets/hall/' + f) for f in sorted(os.listdir(H))}) + ';\n')

mods = sorted(os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/')
              for d, _, fs in os.walk(os.path.join(ROOT, 'js')) for f in fs if f.endswith('.js'))
imports = {
    'three': 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',
    'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/',
    'cannon-es': 'https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js',
    'meshoptimizer/simplifier': 'https://cdn.jsdelivr.net/npm/meshoptimizer@0.22.0/meshopt_simplifier.module.js',
}
for m in mods:
    imports['./' + m] = './' + m + '?v=' + fp(m)

p = os.path.join(ROOT, 'index.html')
html = open(p).read()
block = '<script type="importmap">\n' + json.dumps({'imports': imports}, indent=2) + '\n  </script>'
html = re.sub(r'<script type="importmap">.*?</script>', lambda _: block, html, count=1, flags=re.S)
# ALL ASKED FOR AT ONCE: a page only finds out what a script needs once it's got that script, and the game's go five deep: five trips to the
# internet one after another before the first line of it runs. So the page lists them all (the menu's own first: it's what you see)
def needs(root):
    seen, line = [], [root]
    while line:
        f = line.pop(0)
        if f in seen: continue
        seen.append(f)
        if not f.startswith('js/'): continue
        s = open(os.path.join(ROOT, f)).read()
        for m in re.finditer(r'''(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*\s{},$]*?from\s*)?['"]([^'"\n]+)['"]''', s):
            w = m.group(1); q = os.path.normpath(os.path.join(os.path.dirname(f), w)).replace(os.sep, '/') if w.startswith('.') else w
            if q in seen or q in line: continue
            if q.startswith('js/') and os.path.isfile(os.path.join(ROOT, q)) or not q.startswith('js/'): line.append(q)
    return seen
def address(m):
    if './' + m in imports: return imports['./' + m]
    if m in imports: return imports[m]
    return imports['three/addons/'] + m[len('three/addons/'):] if m.startswith('three/addons/') else None
first = list(dict.fromkeys(needs('js/xmas/menu.js') + needs('js/xmas/main.js')))
links = ''.join('  <link rel="modulepreload" ' + ('crossorigin ' if a.startswith('http') else '') + 'href="' + a + '">\n' for a in map(address, first) if a)
html = re.sub(r'<!-- scripts -->.*?<!-- /scripts -->', lambda _: '<!-- scripts -->\n' + links + '  <!-- /scripts -->', html, count=1, flags=re.S)
html = re.sub(r"window\.GAME_BUILD = '[^']*'", "window.GAME_BUILD = '" + v + "'", html)
for s in ('menu', 'main'):
    html = re.sub(r'src="\./js/xmas/' + s + r'\.js(\?v=[^"]*)?"', 'src="./js/xmas/' + s + '.js?v=' + fp('js/xmas/' + s + '.js') + '"', html)
open(p, 'w').write(html)
# the models and pictures under assets/ (each one's fingerprint): sw.js keeps each on the device until its fingerprint changes
assets = {}
for d, _, fs in os.walk(os.path.join(ROOT, 'assets')):
    for f in fs:
        if f.rsplit('.', 1)[-1].lower() in ('glb', 'tex', 'png', 'jpg', 'jpeg', 'webp', 'avif'):
            rel = os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/'); assets[rel] = fp(rel)
open(os.path.join(ROOT, 'version.json'), 'w').write(json.dumps({'v': v, 'assets': dict(sorted(assets.items()))}) + '\n')
print('stamped', v, len(mods), 'modules')
