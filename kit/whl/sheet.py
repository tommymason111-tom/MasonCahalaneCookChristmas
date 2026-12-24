import sys; from PIL import Image
S=sys.argv[0].rsplit('/',1)[0]+'/'; I=[Image.open(S+n+'.jpg').resize((910,700)) for n in sys.argv[2:]]; s=Image.new('RGB',(1820,700*((len(I)+1)//2)))
for i,m in enumerate(I): s.paste(m,((i%2)*910,(i//2)*700))
s.save(S+sys.argv[1]+'.jpg',quality=88)
