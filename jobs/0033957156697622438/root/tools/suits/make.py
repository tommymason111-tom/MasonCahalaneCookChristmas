# SUITS_WORK=<a folder> python tools/suits/make.py mighty [tinsel snow sunny]: cuts and draws a suit (kit.py), and pack.py puts it in assets/suits/
import sys, os, time, importlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
B = Body()
for id in sys.argv[1:]: t = time.time(); importlib.import_module(id).make(B).finish(); print(id, 'made in', round(time.time() - t, 1), 's')
