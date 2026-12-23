# THE CLUBHOUSE'S SHAPE, measured from the family's photos of it (the entrance's camera fitted to the picture to a pixel or two) and its
# place on the map. One set of numbers for the outside (tools/park/builds.py) and the inside (js/levels/clubspec.js, the same numbers).
#
# The building's own frame, in metres: its middle on the ground is ORIGIN, turned RY as three.js turns it. x towards the pool (the front faces +x),
# z towards the map's south (on your LEFT as you stand on the terrace facing the doors), y up from the terrace.
import math
ORIGIN, RY = (-269.46, 72.61), -0.187
ZC = 1.8                        # the middle of the front: the entrance's gable and its doors
T = 0.2                         # how thick the outside walls are
FRONT, GABLE = 13.45, 13.98     # the long front's outside face; the gable's, a step nearer
SIDE = (-10.0, 13.6)            # the outside faces of its two ends
# THE ROOM you walk into: inside faces. Everything behind x0 (the kitchen, the toilets, the stores) is shut off and solid
ROOM = dict(x0=0.0, x1=13.25, z0=-9.8, z1=13.4, floor=0.02)
PORCH = dict(x1=13.78, z0=ZC - 1.87, z1=ZC + 1.87)      # the gable's own little step out, part of the room
# overhead: joists front to back over the seating, a big boxed beam on pillars along under the old front wall, a lower ceiling over the bar behind
CEIL = dict(front=2.62, joist=2.46, beam=(7.25, 7.95), beamY=2.2, back=2.5)
# the front's openings, (z of the middle, width, sill, head). The long front's are pairs of glazed doors (shut for the winter: windows, to us)
BAYS = [ZC + s * m for s in (-1, 1) for m in (2.95, 4.845, 6.795, 8.745, 10.695)]; BAYS.sort()
POSTS = sorted([ZC + s * m for s in (-1, 1) for m in (3.87, 5.82, 7.77, 9.72, 11.67)])
WINDOWS = [dict(x=FRONT, z=z, w=1.52 if abs(z - ZC) < 3 else 1.7, sill=0.06, head=2.12, leaves=2) for z in BAYS]
SIDELIGHTS = [dict(x=GABLE, z=ZC + s * 1.465, w=0.8, sill=1.02, head=2.1) for s in (-1, 1)]
DOOR = dict(x=GABLE, z=ZC, w=1.84, head=2.12, leaf=0.915, hinge=[(13.9, ZC - 0.92), (13.9, ZC + 0.92)], opens='out', thick=0.045)
# the roof over the front: from the gutter up to the foot of the old wall. You can't go higher than this inside
EAVE, RIDGE = (13.8, 2.55), (7.6, 4.6)
def roof(x): return RIDGE[1] + (x - RIDGE[0]) * (EAVE[1] - RIDGE[1]) / (EAVE[0] - RIDGE[0])
def world(x, z): c, s = math.cos(RY), math.sin(RY); return ORIGIN[0] + x * c + z * s, ORIGIN[1] - x * s + z * c
