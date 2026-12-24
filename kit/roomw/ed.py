# ed.py FILE: pairs of old / new read from a python list in stdin; each must be there exactly once
import sys
f = sys.argv[1]; s = open(f, encoding='utf8').read(); P = eval(sys.stdin.read())
for i, (a, b) in enumerate(P):
    n = s.count(a)
    if n != 1: print('MISS', i, n, a[:90]); sys.exit(1)
    s = s.replace(a, b)
open(f, 'w', encoding='utf8').write(s); print('ok', f, len(P))
