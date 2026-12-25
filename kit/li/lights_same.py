import sys, json; root, place, out = sys.argv[1:4]; sys.path.insert(0, root + '/tools/light'); sys.argv = ['x', 'none', place]; import bake; m = bake.load(place)[0]; L = bake.LIGHTS(m); json.dump(L, open(out, 'w'), indent=0)
from collections import Counter; print(place, len(L), Counter(q['lot'] for q in L), {k: round(sum(q['w'] for q in L if q['lot'] == k), 1) for k in ('lamps', 'tables', 'glow')})
if place == 'sandybay': print([(q['p'], q['w']) for q in L if q['lot'] == 'tables'])
