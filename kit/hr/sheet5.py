import sys,glob,os; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr')
from sheet import sheet
D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/jc/pics/'; L=sorted(glob.glob(D+sys.argv[2]),key=os.path.getmtime); L=[os.path.basename(f) for f in L]; print(len(L)); sheet(L,sys.argv[1],8,250)
