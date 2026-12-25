import sys
def rep(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        n = s.count(a)
        if n != 1: raise SystemExit(f'{p}: {n} of: {a[:110]!r}')
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
