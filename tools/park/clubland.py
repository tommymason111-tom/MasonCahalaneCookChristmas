# What the ground is round the clubhouse, from the family's photos (in the clubhouse's frame: clubspec.py): for the buildings (builds_club.py) and the map (tools/parkmap/make.py)
import clubspec as cs
XB, XW = -.9, -17.2      # (the clubhouse's back wall; how far its old wing goes back)
g0, g1 = cs.ZC + 2.07, cs.ZC - 2.07
HOUSE = [(XB, cs.SIDE[1]), (cs.FRONT, cs.SIDE[1]), (cs.FRONT, g0), (cs.GABLE, g0), (cs.GABLE, g1), (cs.FRONT, g1), (cs.FRONT, cs.SIDE[0]), (8.9, cs.SIDE[0]), (8.9, -14.5), (-2.3, -14.5), (-2.3, -7.6), (XW, -7.6), (XW, 2.0), (XB, 2.0)]
BACK = [(XB, cs.SIDE[1]), (-.25, cs.SIDE[1]), (-.25, cs.SIDE[0]), (8.9, cs.SIDE[0]), (8.9, -14.5), (-2.3, -14.5), (-2.3, -7.6), (XW, -7.6), (XW, 2.0), (XB, 2.0)]      # (what's solid of it: the room in front is open, and its walls are boxes of the building's own)
WX = 22.8      # (the wall between the terrace and the pool)
TERRACE = [(cs.FRONT - .05, 24.0), (cs.FRONT - .05, cs.SIDE[0] - .05), (8.9, cs.SIDE[0] - .05), (8.9, -16.7), (WX, -16.7), (WX, 18.6), (28.9, 20.9), (28.9, 24.0)]
MATTING = [(WX, 18.6), (28.9, 20.9), (31.1, 22.35), (60.6, 22.1), (60.7, -19), (64.6, -22.6), (61.1, -22.2), (50.8, -20.1), (47.1, -19.6), (36.2, -18.3), (28.9, -17.5), (28.2, -11.4), (WX, -9.5)]
WHITE = [(36.0, -23.4), (42.2, -23.4), (42.2, -28), (46.9, -28), (46.9, -32.8), (47.6, -32.8), (47.6, -43.6), (42.4, -43.6), (42.4, -29.6), (36.0, -29.6)]      # (the pool house by the cars)
SLAB = [(49.9, -20.3), (61.0, -22.6), (60.4, -29.5), (51.4, -31)]
YARD = [(XB, 2.0), (XB, 15.6), (-9.4, 15.6), (-8.3, 12.2), (-19.5, 11.0), (-19.5, -10.6), (-4.6, -17.4), (6.4, -17.4), (8.9, -14.5), (-2.3, -14.5), (-2.3, -7.6), (XW, -7.6), (XW, 2.0)]      # (the tarmac yard round the back, dark in the clubhouse's own shade: the photo from the air)
FENCES = [[(4.5, -45.0), (14.7, -50.4), (22.0, -54.4)]]      # (low posts and a rail along the far side of the car park)
KEEP = [(-12, 27), (-22, 8), (-20, -18), (9, -20), (24, -24), (31, -64), (52, -64), (62, -33), (68, -20), (66, 8), (62, 25), (20, 27), (12, 21), (1, 21)]      # (nothing else grows here)
CARS = [(33.1, -21.2, -1.45, 0x129), (17.3, -20.2, 1.62, 0x116), (17.0, -23.4, 1.55, 0x122), (22.5, -29.8, 1.66, 0x134)]      # (the car park: a blue one, a black one, a silver one behind it, a dark blue-grey one)
# The trees, from the photos: which kind, where (this frame), how big against the model (a poplar's 10 m tall at 1, a weeping willow 8, a sage 3.9), its shade 0-255
TREES = [('pk-poplar', 65.2, -19.4, 1.69, 120), ('pk-poplar', 64.6, -17.2, 1.5, 80),      # (the big pair at the left end, one mass 7.6 m across; then each one along the row as it was measured from the photo)
         ('pk-poplar', 66.9, -15.2, .5, 80), ('pk-poplar', 64.6, -13.7, .65, 120), ('pk-poplar', 64.2, -10.0, .59, 160), ('pk-poplar', 66.7, -7.9, .92, 60), ('pk-poplar', 63.6, -5.3, .56, 200),
         ('pk-poplar', 63.8, -3.4, 1.31, 120), ('pk-poplar', 64.4, -1.3, 1.12, 60), ('pk-poplar', 63.6, 1.1, .55, 90), ('pk-poplar', 63.9, 4.1, 1.09, 150),
         ('pk-weep', -4.2, 20.6, 1.36, 230), ('pk-weep', -7.2, 29.5, 1.45, 214), ('pk-weep', -7.2, 40.5, 1.45, 245), ('pk-weep', 37.2, -62.7, 1.45, 60), ('pk-weep', 46.7, -63.0, 1.77, 130),      # (three paler, yellower ones by the clubhouse: a shade over 200 is one of those, park_trees.js; and two green ones that make one wide mound behind the pool house)
         ('pk-sage', -25.0, -11.3, 1.9, 255), ('pk-birch', 5.6, -19.2, .8, 60), ('pk-willow', 21.6, 18.0, .5, 60), ('pk-willow', 15.4, -55.9, 1.35, 110)]
