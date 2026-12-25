import sys; sys.path.insert(0, sys.argv[1]); import hall; from hall import *; from collections import Counter
G = hall.build(sys.argv[2], sys.argv[3]); dg = bpy.context.evaluated_depsgraph_get()
for g in ('shell', 'back', 'back metal', 'props', 'bits', 'door bits', 'door'):
    c = Counter()
    for o in G[g]: m = o.evaluated_get(dg).to_mesh(); c[o.name.split('.')[0]] += len(m.polygons)
    print(g, sum(c.values()), c.most_common(9))
