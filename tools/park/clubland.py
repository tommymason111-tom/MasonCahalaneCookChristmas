# What the ground is round the clubhouse, from the family's photos (in the clubhouse's frame: clubspec.py): for the buildings (builds_club.py) and the map (tools/parkmap/make.py)
import clubspec as cs
XB, XW = -3.4, -16.4      # (the clubhouse's back wall; how far its old wing goes back)
g0, g1 = cs.ZC + 2.07, cs.ZC - 2.07
HOUSE = [(XB, cs.SIDE[1]), (cs.FRONT, cs.SIDE[1]), (cs.FRONT, g0), (cs.GABLE, g0), (cs.GABLE, g1), (cs.FRONT, g1), (cs.FRONT, cs.SIDE[0]), (8.9, cs.SIDE[0]), (8.9, -14.9), (-2.3, -14.9), (-2.3, -8.6), (XW, -8.6), (XW, 2.2), (XB, 2.2)]
BACK = [(XB, cs.SIDE[1]), (-.25, cs.SIDE[1]), (-.25, cs.SIDE[0]), (8.9, cs.SIDE[0]), (8.9, -14.9), (-2.3, -14.9), (-2.3, -8.6), (XW, -8.6), (XW, 2.2), (XB, 2.2)]      # (what's solid of it: the room in front is open, and its walls are boxes of the building's own)
WX = 23.35      # (the wall between the terrace and the pool)
TERRACE = [(cs.FRONT - .05, 24.0), (cs.FRONT - .05, cs.SIDE[0] - .05), (8.9, cs.SIDE[0] - .05), (8.9, -16.7), (WX, -16.7), (WX, 18.6), (28.9, 20.9), (28.9, 24.0)]
MATTING = [(WX, 18.6), (28.9, 20.9), (31.1, 22.35), (60.6, 22.1), (60.7, -19), (64.6, -22.6), (61.1, -22.2), (50.8, -20.1), (47.1, -19.6), (36.2, -18.3), (28.9, -17.5), (28.2, -11.4), (WX, -9.5)]
WHITE = [(36.4, -22.1), (42.4, -22.1), (42.4, -28), (46.9, -28), (46.9, -32.8), (47.6, -32.8), (47.6, -43.6), (42.4, -43.6), (42.4, -32.8), (36.4, -32.8)]      # (the little white building by the cars)
SLAB = [(49.9, -20.3), (61.0, -22.6), (60.4, -29.5), (51.4, -31)]
KEEP = [(-12, 27), (-22, 8), (-20, -18), (9, -20), (30, -24), (36, -46), (48, -46), (64, -33), (68, -20), (66, 8), (62, 25), (20, 27), (12, 21), (1, 21)]      # (nothing else grows here)
CARS = [(33.1, -21.2, -1.45, 0x2), (17.3, -20.2, 1.62, 0x13), (11.4, -29.5, 1.5, 0x35), (22.5, -29.8, 1.66, 0x24)]
