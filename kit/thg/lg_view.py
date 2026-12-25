import sys, re
L = open(sys.argv[1]).read().split('\n'); most = int(sys.argv[2]) if len(sys.argv) > 2 else 8; pat = sys.argv[3] if len(sys.argv) > 3 else ''
SKIP = re.compile(r'onDeviceFrame|WebGLRenderer.render 3|renderer.render stereo|render look|^\s*$|renderObject|renderScene|onAnimationFrame|hides occlude|^dispatch')
on = True; n = 0
for l in L:
    if re.search(r'PROCESSOR TIME|by shot|down at once', l): on = pat in l; print(l[:1500]) if on else None; n = 0; sect = 'P' ; continue
    if re.match(r'\s+(picture|and side|every piece|garbage):', l): print(l[:300]) if on else None; continue
    if re.match(r'\s+(longest: )?\d+(\.\d)?( \(side\))?( gc [\d.]+ [^ ]+( [^ ]+)*)? ', l) and ';' not in l: n += 1; print('  *', l.strip()[:160]) if on and n <= most else None; continue
    if re.match(r'^        \d', l) and ';' in l:
        if on and n <= most: print('      ', ' ; '.join(p.strip() for p in l.split(';') if not SKIP.search(p))[:1500])
