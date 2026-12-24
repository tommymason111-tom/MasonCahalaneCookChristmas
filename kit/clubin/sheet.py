import glob,sys
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/clubin/pics/'
def sheet(f,n,out):
    a=[Image.open(i).convert('RGB') for i in f]; w,h=a[0].size; s=Image.new('RGB',(w*n,h*((len(a)+n-1)//n)))
    for i,q in enumerate(a): s.paste(q,(i%n*w,i//n*h))
    s.save(out,quality=85); print(s.size,[i.split('/')[-1] for i in f])
sheet(sorted(glob.glob(S+sys.argv[1])),int(sys.argv[2]),S+sys.argv[3])
