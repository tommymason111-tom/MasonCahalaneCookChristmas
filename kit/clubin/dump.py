import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, clubin as C
(h, M), (hf, F) = C.heap(False), C.heap(True); np.savez(sys.argv[2], P1=M['P'], N1=M['N'], P2=F['P'], N2=F['N'])
