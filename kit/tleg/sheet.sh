S=/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad; $S/bl/venv/bin/python - $1 $2 $3 $4 <<'P'
import sys,os; from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; pat,n,cols,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; f=[S+'/thg/out/'+pat%i for i in range(n)]; f=[q for q in f if os.path.exists(q)]; im=[Image.open(q) for q in f]; w,h=im[0].size; W=Image.new('RGB',(w*cols,h*((len(im)+cols-1)//cols)))
for i,q in enumerate(im): W.paste(q,(w*(i%cols),h*(i//cols)))
W.save(S+'/tleg/'+out,quality=88); print(out,len(im))
P
