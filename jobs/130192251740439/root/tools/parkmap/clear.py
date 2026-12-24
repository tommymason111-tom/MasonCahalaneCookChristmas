# SANDY BAY'S ROADS, KEPT CLEAR: the plan's middle line of a road runs through whatever's been stood on it since (the clubhouse's terrace, the family's own parked cars, one side of a
# gate). Here's each stretch that did, and where a car really goes. roads.py does this last of all; on its own it puts right a parkroads.js that's already made:
#   python clear.py ../../js/levels/parkroads.js
# (what says there's nothing left on any of them: the sat nav's own test drives the lot. Every spot's given as the plan has it, so it's an error if the plan's changed under one)
import sys, json, math
# a junction or an end that's to be somewhere else: from, to
MOVE = [
    ((-99.6, 179.0), (-98.4, 179.3)),       # the south gate: the turn for it, straight in front of its middle
    ((-245.4, 45.2), (-247.0, 41.8)),       # in front of the clubhouse: off the bonnet of the car that's parked there
    ((-184.8, 73.9), (-182.2, 71.7)),       # the end of Rivers Edge: short of the car on the drive
    ((-334.3, -44.4), (-332.9, -43.2)),     # the end of Oakside: short of the post
]
# a road from one junction to another: the line between them
LINE = [
    ((-99.6, 179.0), (-98.8, 159.4), [(-98.5, 172.0), (-98.5, 163.0)]),                          # through the middle of the south gate, and square to it
    ((78.5, 9.3), (-93.3, 9.6), [(71.8, 8.9), (66.3, 10.1), (18.0, 11.5), (-10.0, 11.5), (-68.4, 10.4)]),      # Wave Road, past Nan's: round the family's cars, half way between them and the statues over the road (a touch nearer those), so there's room to open a door on either side
    ((-169.4, 137.5), (-155.3, 113.4), [(-156.2, 128.6), (-155.3, 120.5)]),                      # Treeside Way: round the end of the fence, not over it
    ((-221.5, -21.0), (-245.4, 45.2), [(-225.5, 0.2), (-241.7, 28.6), (-242.9, 34.5), (-244.0, 38.5)]),      # down to the clubhouse's car park, and round the bend in it
    ((-245.4, 45.2), (-285.1, 131.8), [(-253.4, 42.4), (-260.1, 43.0), (-278.7, 46.2), (-283.4, 47.6), (-285.6, 51.0), (-289.5, 61.5), (-290.6, 72.0), (-292.9, 98.1), (-292.2, 102.7), (-287.3, 111.7), (-287.7, 125.9)]),      # round the back of the clubhouse: down the middle of the road, not along its wall
]
# a road that isn't one: it stops here
STOP = [((-267.9, 133.6), (-245.4, 45.2), [(-261.0, 126.3), (-259.4, 123.0)], (-256.2, 101.0))]      # the clubhouse's terrace, tables, fences and all. (The way round it's the one above)
# a road that carries on off the edge of the map: from its far end, the junction it comes from, and the last spot a car can be on it. The rest's a road of its own with a 1 after it: it's drawn, and you're never sent along it
AWAY = [((-577.1, 268.6), (-477.8, 106.5), (-552.6, 223.0)), ((-540.8, 78.4), (-477.8, 106.5), (-524.3, 88.7)), ((-463.6, -259.1), (-477.8, 106.5), (-461.0, -239.8))]

def clear(D):
    N, E, was = D['nodes'], D['edges'], [tuple(n) for n in D['nodes']]
    def node(p):
        i = min(range(len(was)), key=lambda i: math.dist(was[i], p)); assert math.dist(was[i], p) < 0.6, f'no junction at {p}: the nearest is {was[i]}'; return i
    def road(a, b):
        a, b = node(a), node(b); r = [e for e in E if {e[0], e[1]} == {a, b}]; assert len(r) == 1, f'{len(r)} roads from {was[a]} to {was[b]}'; return r[0], r[0][0] == a
    flat = lambda P: [round(float(v), 1) for p in P for v in p]
    for a, b, P in LINE: e, on = road(a, b); e[4] = flat(P if on else P[::-1])
    for a, b, P, end in STOP: e, on = road(a, b); N.append(flat([end])); e[0], e[1], e[4] = node(a), len(N) - 1, flat(P)
    for a, b, p in AWAY:
        e, on = road(a, b); L = [N[e[0]]] + [e[4][i:i + 2] for i in range(0, len(e[4]), 2)] + [N[e[1]]]; L = L if on else L[::-1]
        def off(k): (ax, az), (bx, bz) = L[k], L[k + 1]; t = min(1, max(0, ((p[0] - ax) * (bx - ax) + (p[1] - az) * (bz - az)) / math.dist(L[k], L[k + 1]) ** 2)); return math.dist(p, (ax + (bx - ax) * t, az + (bz - az) * t))
        k = min(range(len(L) - 1), key=off); assert off(k) < 1, f'{p} is {off(k):.1f} m off its road'
        N.append(flat([p])); n = len(N) - 1; E.append([node(a), n, e[2], e[3], flat(L[1:k + 1]), 1]); mid = L[k + 1:-1]; e[0], e[1], e[4] = (n, node(b), flat(mid)) if on else (node(b), n, flat(mid[::-1]))
    for a, b in MOVE: N[node(a)] = flat([b])
    return D

if __name__ == '__main__':
    head, js = open(sys.argv[1]).read().split('export default '); D = clear(json.loads(js.rstrip().rstrip(';')))
    open(sys.argv[1] + '.new', 'w').write(head + 'export default ' + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + ';\n'); import os; os.replace(sys.argv[1] + '.new', sys.argv[1]); print(len(D['nodes']), 'junctions and ends,', len(D['edges']), 'roads')
