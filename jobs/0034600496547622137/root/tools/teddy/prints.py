#!/usr/bin/env python3
"""Teddy's fingerprints (and the oofs and groans everybody makes, js/xmas/ouch.js, and the neighbours' voices, js/xmas/npcvoice.js): the first ten of each file's SHA-1, the same as tools/stamp.py's and the one sw.js checks a file by before it keeps it.
Writes them into js/xmas/teddybody.js (his model and pictures) and js/xmas/teddyvoice.js (his sounds). Run it whenever a file in assets/teddy/ or
assets/sounds/teddy/, assets/sounds/ouch/, assets/sounds/slap/ or assets/voices/ has changed:  python3 tools/teddy/prints.py"""
import hashlib, json, os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for js, d in (('teddybody.js', 'assets/teddy'), ('teddyvoice.js', 'assets/sounds/teddy'), ('ouch.js', 'assets/sounds/ouch'), ('slap.js', 'assets/sounds/slap'), ('npcvoice.js', 'assets/voices')):
    p = os.path.join(R, 'js/xmas', js); s = open(p).read()
    f = {n: hashlib.sha1(open(os.path.join(R, d, n), 'rb').read()).hexdigest()[:10] for n in sorted(os.listdir(os.path.join(R, d)))}
    n = re.sub(r'/\*<files>\*/const FILES = .*?;/\*</files>\*/', lambda _: '/*<files>*/const FILES = ' + json.dumps(f) + ';/*</files>*/', s, count=1)
    open(p, 'w').write(n); print(js, len(f), 'files', 'changed' if n != s else 'the same')
