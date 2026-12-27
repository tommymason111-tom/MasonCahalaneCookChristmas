import sys,glob,os; sys.path.insert(0,'/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/hr')
from sheet import sheet
D='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/jc/pics/'; a,b=sys.argv[2],sys.argv[3]
L=[os.path.relpath(f,D) for f in sorted(glob.glob(D+'cs_keep/*.jpg')) if a<=os.path.basename(f)[:6]<=b]
print(len(L)); sheet(L,sys.argv[1],8,250)
