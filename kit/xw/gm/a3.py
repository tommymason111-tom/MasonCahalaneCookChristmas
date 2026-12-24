from look import *; import coats
from coats import *
gs = [duffle(x) for x in (-1.2, -.4, .4, 1.2)]; Z = WALL + .058
G = [(0, -.03, -.03), (0, -.09, -.042), (0, -.02, .05), None]
for k, w in enumerate((0.40, 0.30, 0.25, 0.215, 0.185, 0.165)):
    for g, x, c in zip(gs, (-1.2, -.4, .4, 1.2), G):
        loop(g, (x, RAIL - .02, Z)); g.box = ((x - w, x + w), (-1, 2), (WALL + .006, .3 if k < 2 else .115))
        if c:
            for i in g.crown: g.pin[i] = (x + c[0], RAIL + c[1], Z + c[2])
    hang(gs, secs=1.6 if k == 0 else .4)
raw(gs, 'a0.jpg', W=1800, look=(0, .7, 0), eye=(0, .8, 2.2), fov=30); raw(gs, 'a0b.jpg', eye=(-1.4, 1.1, 2.0), W=1800, look=(0, .7, 0), fov=30)
