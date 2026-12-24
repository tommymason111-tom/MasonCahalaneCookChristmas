import sys; from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/club/look/'
I=[Image.open(S+n+'.jpg') for n in sys.argv[2:]]; w,h=I[0].size; c=2; r=(len(I)+1)//2; o=Image.new('RGB',(w*c,h*r))
for i,m in enumerate(I): o.paste(m,(i%c*w,i//c*h))
o.save(S+sys.argv[1]+'.png')
